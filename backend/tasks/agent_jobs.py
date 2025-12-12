# backend/tasks/agent_jobs.py
from celery import shared_task
from agents.models import Agent
from agents.tasks import run_agent_task
import logging

logger = logging.getLogger(__name__)

@shared_task(bind=True)
def run_agent_jobs(self):
    """
    Loop through all active agents and run their tasks.
    """
    agents = Agent.objects.filter(status=Agent.STATUS_IDLE)
    logger.info(f"Found {agents.count()} idle agents to run tasks.")

    for agent in agents:
        try:
            logger.info(f"Running task for agent {agent.name} (ID: {agent.id})")
            run_agent_task(agent.id)  # triggers agent-specific logic
            agent.status = Agent.STATUS_COMPLETED
            agent.save()
        except Exception as e:
            logger.error(f"Error running task for agent {agent.id}: {e}")
            agent.status = Agent.STATUS_ERROR
            agent.save()
