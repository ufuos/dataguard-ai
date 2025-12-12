# agents/tasks.py
import asyncio
import traceback
from celery import shared_task
from django.utils import timezone
from django.db import transaction

from .models import Agent
from integrations import OpenAIClient, HuggingFaceClient, LangChainProvider, SlackWebhookClient


@shared_task(bind=True)
def run_agent_task(self, agent_id: int, user_id: int, input_text: str | None = None, max_steps: int | None = None) -> dict:
    """
    Celery task that executes an Agent's workflow using async clients.
    """
    try:
        agent = Agent.objects.select_for_update().get(pk=agent_id)
    except Agent.DoesNotExist:
        return {"status": "error", "detail": "Agent not found", "agent_id": agent_id}

    with transaction.atomic():
        agent.mark_running()
        agent.last_run_at = timezone.now()
        agent.save(update_fields=["status", "last_run_at"])

    start_time = timezone.now()
    logs: list[str] = []

    async def run_clients(prompt: str) -> dict:
        results = {}
        try:
            openai_client = OpenAIClient()
            hf_client = HuggingFaceClient(model="gpt2")
            lc_client = LangChainProvider()
            slack_client = SlackWebhookClient()

            # Run all async clients concurrently
            tasks = [
                openai_client.generate_text(prompt),
                hf_client.generate_text(prompt),
                lc_client.ask(prompt),
                slack_client.send_message(f"Agent {agent.name} running with input: {prompt}"),
            ]
            openai_res, hf_res, lc_res, slack_res = await asyncio.gather(*tasks, return_exceptions=True)

            results.update({
                "openai": openai_res,
                "huggingface": hf_res,
                "langchain": lc_res,
                "slack": str(slack_res),
            })
        except Exception as e:
            results["error"] = str(e)
        return results

    try:
        steps = int(max_steps or (agent.config or {}).get("max_steps", 3))
        logs.append(f"Starting agent '{agent.name}' for user={user_id} with {steps} steps.")

        result_output: list[str] = []
        for step in range(1, steps + 1):
            logs.append(f"Step {step}/{steps}: processing.")

            # Run all clients asynchronously
            client_results = asyncio.run(run_clients(input_text or f"Step {step} prompt"))
            step_result = f"[Step {step} results: {client_results}]"
            result_output.append(step_result)
            logs.append(step_result)

            if (agent.config or {}).get("stop_on_first", False):
                logs.append("stop_on_first enabled. Ending early.")
                break

        final_output = "\n".join(result_output)
        duration = (timezone.now() - start_time).total_seconds()
        logs.append(f"Completed in {duration:.2f}s.")

        with transaction.atomic():
            agent.last_run_at = timezone.now()
            agent.mark_completed(final_output)

        return {"status": "completed", "agent_id": agent.id, "duration_s": duration, "result": final_output, "logs": logs}

    except Exception as exc:
        tb = traceback.format_exc()
        logs.append("Agent failed:\n" + tb)
        with transaction.atomic():
            agent.last_run_at = timezone.now()
            agent.mark_error(f"{exc}\n\n{tb}")
        return {"status": "error", "agent_id": agent.id, "detail": str(exc), "traceback": tb, "logs": logs}
