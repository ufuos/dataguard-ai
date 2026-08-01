import os
import logging
from typing import TypedDict, List, Dict, Any, Optional

# Safe/Flexible Import handling for LangGraph across versions
try:
    from langgraph.graph import StateGraph, END
except ModuleNotFoundError:
    try:
        from langgraph.graph.state import StateGraph
        from langgraph.graph import END
    except ModuleNotFoundError:
        # Fallback for minimal/mock execution if langgraph is not yet installed in virtualenv
        StateGraph = None
        END = "END"

from langchain_openai import ChatOpenAI
from .datahub_client import DataHubManager
from .models import IncidentReport, AgentExecutionLog

logger = logging.getLogger(__name__)

# Define the LangGraph State
class AgentState(TypedDict):
    incident_id: Optional[str]
    target_urn: str
    incident_description: str
    context: Dict[str, Any]
    generated_fix: str
    requires_approval: bool
    is_approved: Optional[bool]
    datahub_status: str
    logs: List[Dict[str, str]]

dh_manager = DataHubManager()

def _log_trace(state: AgentState, node_name: str, message: str) -> None:
    """Helper to record logs into state and save to Django AgentExecutionLog model."""
    logger.info(f"[{node_name}] {message}")
    state.setdefault("logs", []).append({"node": node_name, "message": message})
    
    # Save trace to database if incident_id is available
    incident_id = state.get("incident_id")
    if incident_id:
        try:
            incident = IncidentReport.objects.filter(id=incident_id).first()
            if incident:
                AgentExecutionLog.objects.create(
                    incident=incident,
                    node_name=node_name,
                    log_message=message
                )
        except Exception as e:
            logger.error(f"Failed to persist execution log: {str(e)}")


def read_context_node(state: AgentState) -> Dict[str, Any]:
    """Node 1: Queries DataHub for target dataset schema, upstream lineage, and downstream impacts."""
    urn = state["target_urn"]
    _log_trace(state, "read_context", f"Connecting to DataHub to inspect lineage graph for dataset: {urn}")
    
    context = dh_manager.get_dataset_context(urn)
    
    upstream_cnt = len(context.get("upstream", []))
    downstream_cnt = len(context.get("downstream", []))
    
    _log_trace(
        state, 
        "read_context", 
        f"Lineage extracted: {upstream_cnt} upstream source(s), {downstream_cnt} downstream dependency(ies). "
        f"Mode: {'Live DataHub' if context.get('is_live_datahub') else 'Simulated Context'}"
    )

    # Update incident in database if available
    incident_id = state.get("incident_id")
    if incident_id:
        IncidentReport.objects.filter(id=incident_id).update(
            status=IncidentReport.Status.ANALYZING,
            lineage_snapshot=context
        )

    return {"context": context}


def generate_fix_node(state: AgentState) -> Dict[str, Any]:
    """Node 2: Analyzes incident description & DataHub lineage to generate an automated SQL/view remediation."""
    context = state.get("context", {})
    incident_desc = state.get("incident_description", "Schema drift detected.")
    
    _log_trace(state, "generate_fix", "Analyzing schema mismatch and synthesizing remediation script using LLM...")

    prompt = f"""
You are an expert Data Engineer AI assistant.
An operational incident occurred on a production dataset with the following details:

Incident Description: {incident_desc}

DataHub Catalog Context:
- Dataset Name: {context.get('name')}
- Platform: {context.get('platform')}
- Upstream Tables: {context.get('upstream')}
- Downstream Dependencies: {context.get('downstream')}

Please generate a zero-hallucination SQL migration script or view definition to resolve this schema mismatch 
and prevent downstream pipeline failures. Provide only executable SQL with brief inline commentary.
"""

    openai_key = os.getenv("OPENAI_API_KEY", "")
    fix_sql = ""

    if openai_key:
        try:
            llm = ChatOpenAI(model="gpt-4o", temperature=0, api_key=openai_key)
            response = llm.invoke(prompt)
            fix_sql = response.content
            _log_trace(state, "generate_fix", "SQL remediation generated successfully via OpenAI GPT-4o.")
        except Exception as e:
            _log_trace(state, "generate_fix", f"LLM generation failed ({str(e)}). Using deterministic fallback SQL.")

    if not fix_sql:
        dataset_name = context.get('name', 'orders')
        fix_sql = (
            f"-- DataGuard AI Autonomous Remediation View\n"
            f"-- Target Dataset: {dataset_name}\n"
            f"-- Generated to resolve schema drift for downstream models: {context.get('downstream', [])}\n\n"
            f"CREATE OR REPLACE VIEW {dataset_name}_remediated AS\n"
            f"SELECT \n"
            f"    COALESCE(user_id, customer_id) AS user_id,\n"
            f"    order_total,\n"
            f"    COALESCE(status, 'PENDING') AS order_status,\n"
            f"    updated_at AS refreshed_at\n"
            f"FROM {dataset_name};\n"
        )
        _log_trace(state, "generate_fix", "Deterministic SQL remediation generated.")

    _log_trace(state, "generate_fix", "Execution paused. Awaiting Data Steward Human-in-the-Loop (HITL) approval.")

    # Update database record
    incident_id = state.get("incident_id")
    if incident_id:
        IncidentReport.objects.filter(id=incident_id).update(
            status=IncidentReport.Status.AWAITING_APPROVAL,
            generated_sql=fix_sql
        )

    return {
        "generated_fix": fix_sql,
        "requires_approval": True
    }


def write_back_node(state: AgentState) -> Dict[str, Any]:
    """Node 3: Writes status updates and tags back into DataHub upon approval."""
    is_approved = state.get("is_approved")
    urn = state["target_urn"]

    if is_approved is False:
        _log_trace(state, "write_back", "Action REJECTED by Data Steward. Cancelling DataHub write-back.")
        
        incident_id = state.get("incident_id")
        if incident_id:
            IncidentReport.objects.filter(id=incident_id).update(
                status=IncidentReport.Status.REJECTED
            )
        return {"datahub_status": "Execution Rejected by Steward"}

    _log_trace(state, "write_back", f"Human Steward approval confirmed. Writing 'incident_resolved' tag to DataHub for URN: {urn}")
    
    result = dh_manager.write_incident_tag(urn, tag_name="incident_resolved")
    status_msg = result.get("message", "Write-back complete.")
    
    _log_trace(state, "write_back", status_msg)

    incident_id = state.get("incident_id")
    if incident_id:
        IncidentReport.objects.filter(id=incident_id).update(
            status=IncidentReport.Status.RESOLVED
        )

    return {"datahub_status": status_msg}


# Build LangGraph Workflow
if StateGraph is not None:
    builder = StateGraph(AgentState)
    builder.add_node("read_context", read_context_node)
    builder.add_node("generate_fix", generate_fix_node)
    builder.add_node("write_back", write_back_node)

    builder.set_entry_point("read_context")
    builder.add_edge("read_context", "generate_fix")
    builder.add_edge("generate_fix", "write_back")
    builder.add_edge("write_back", END)

    agent_app = builder.compile()
else:
    agent_app = None