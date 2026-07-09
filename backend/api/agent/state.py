from typing import Annotated, Sequence, TypedDict
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages

class AgentMemoryState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]
    user_id: int
    session_id: str
    
    # Primitives for context window injection & compression
    existing_preferences: dict
    existing_facts: list[str]
    
    # Eviction & mutation outcomes
    updated_preferences: dict
    updated_facts: list[str]
    
    response: str