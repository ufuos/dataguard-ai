import json
from langgraph.graph import StateGraph, END
from langchain_dashscope import ChatDashScope  # Fixed import
from langchain_core.messages import HumanMessage, AIMessage
from api.agent.state import AgentMemoryState
from api.agent.prompts import MEMORY_CONSOLIDATION_PROMPT, CORE_RESPONSE_PROMPT
from api.models import UserProfileMemory

# Initialized using the correct Chat class
llm = ChatDashScope(model_name="qwen-max")

def retrieve_and_filter_context_node(state: AgentMemoryState) -> dict:
    """Step 1: Efficient retrieval & loading of cross-session profiles."""
    profile, _ = UserProfileMemory.objects.get_or_create(user_id=state["user_id"])
    
    # Focus context windows by providing key indicators
    return {
        "existing_preferences": profile.preferences,
        "existing_facts": profile.accumulated_facts
    }

def call_qwen_inference_node(state: AgentMemoryState) -> dict:
    """Step 2: Generation using the exact context window constraints."""
    preferences_str = json.dumps(state["existing_preferences"])
    facts_str = ", ".join(state["existing_facts"]) if state["existing_facts"] else "No historical traits accumulated yet."
    
    system_instruction = CORE_RESPONSE_PROMPT.format(
        preferences=preferences_str,
        facts=facts_str
    )
    
    # Inject memory constraints at the front of the conversation sequence
    execution_messages = [HumanMessage(content=system_instruction)] + list(state["messages"])
    response = llm.invoke(execution_messages)
    
    return {
        "messages": [AIMessage(content=response.content if hasattr(response, 'content') else response)],
        "response": response
    }

def evict_and_consolidate_memory_node(state: AgentMemoryState) -> dict:
    """Step 3: Autonomous experience accumulation & timely forgetting of stale telemetry."""
    history = ""
    for msg in state["messages"]:
        sender = "User" if isinstance(msg, HumanMessage) else "Assistant"
        history += f"{sender}: {msg.content}\n"
        
    consolidation_query = MEMORY_CONSOLIDATION_PROMPT.format(
        existing_preferences=json.dumps(state["existing_preferences"]),
        existing_facts=json.dumps(state["existing_facts"]),
        new_messages=history
    )
    
    response = llm.invoke(consolidation_query)
    raw_output = response.content if hasattr(response, 'content') else response
    
    try:
        cleaned_json = raw_output.strip().replace("```json", "").replace("```", "").strip()
        parsed_data = json.loads(cleaned_json)
        return {
            "updated_preferences": parsed_data.get("preferences", state["existing_preferences"]),
            "updated_facts": parsed_data.get("accumulated_facts", state["existing_facts"])
        }
    except Exception:
        # Graceful fallback: change nothing if parsing breaks
        return {
            "updated_preferences": state["existing_preferences"],
            "updated_facts": state["existing_facts"]
        }

# Workflow Configuration
builder = StateGraph(AgentMemoryState)

builder.add_node("retrieve_and_filter", retrieve_and_filter_context_node)
builder.add_node("call_qwen", call_qwen_inference_node)  # Fixed NameError here
builder.add_node("evict_and_consolidate", evict_and_consolidate_memory_node)

builder.set_entry_point("retrieve_and_filter")
builder.add_edge("retrieve_and_filter", "call_qwen")
builder.add_edge("call_qwen", "evict_and_consolidate")
builder.add_edge("evict_and_consolidate", END)

memory_agent_graph = builder.compile()