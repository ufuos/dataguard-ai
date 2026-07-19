import json
from openai import OpenAI
from django.conf import settings
from langgraph.graph import StateGraph, END
from langchain_core.messages import HumanMessage, AIMessage
from api.agent.state import AgentMemoryState
from api.agent.prompts import MEMORY_CONSOLIDATION_PROMPT, CORE_RESPONSE_PROMPT

# NOTE: The import for UserProfileMemory has been moved inside 
# retrieve_and_filter_context_node to prevent Django circular import errors.

# Initialize the OpenAI-compatible Qwen client
def get_qwen_client():
    if not settings.QWEN_API_KEY:
        raise ValueError("QWEN_API_KEY is missing from environment variables.")
        
    return OpenAI(
        api_key=settings.QWEN_API_KEY,
        base_url=settings.QWEN_BASE_URL,
    )

def generate_agent_response(prompt_text: str, system_instruction: str = "You are a helpful assistant."):
    """
    Sends a prompt to the Qwen LLM using our configured Model Studio settings.
    """
    client = get_qwen_client()
    
    response = client.chat.completions.create(
        model=settings.QWEN_MODEL,
        messages=[
            {"role": "system", "content": system_instruction},
            {"role": "user", "content": prompt_text}
        ],
        temperature=0.7,
    )
    
    return response.choices[0].message.content


def retrieve_and_filter_context_node(state: AgentMemoryState) -> dict:
    """Step 1: Efficient retrieval & loading of cross-session profiles."""
    # Deferred import to break Django circular dependency loop
    from api.models import UserProfileMemory
    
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
    
    # Format the message history into a clean string conversation for the prompt_text
    conversation_history = ""
    for msg in state["messages"]:
        sender = "User" if isinstance(msg, HumanMessage) else "Assistant"
        conversation_history += f"{sender}: {msg.content}\n"
    
    # Fallback to a placeholder if no history exists yet
    if not conversation_history.strip():
        conversation_history = "Hello!"

    # Call your newly defined client function
    response_text = generate_agent_response(
        prompt_text=conversation_history,
        system_instruction=system_instruction
    )
    
    return {
        "messages": [AIMessage(content=response_text)],
        "response": response_text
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
    
    # Use the custom helper function to consolidate memory
    raw_output = generate_agent_response(
        prompt_text=consolidation_query,
        system_instruction="You are a JSON-only response assistant tasked with consolidating memory."
    )
    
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
builder.add_node("call_qwen", call_qwen_inference_node)
builder.add_node("evict_and_consolidate", evict_and_consolidate_memory_node)

builder.set_entry_point("retrieve_and_filter")
builder.add_edge("retrieve_and_filter", "call_qwen")
builder.add_edge("call_qwen", "evict_and_consolidate")
builder.add_edge("evict_and_consolidate", END)

memory_agent_graph = builder.compile()