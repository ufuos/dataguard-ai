# agents/tasks.py
import time
import traceback

from celery import shared_task
from django.utils import timezone
from django.db import transaction

from .models import Agent


@shared_task(bind=True)
def run_agent_task(
    self,
    agent_id: int,
    user_id: int,
    input_text: str | None = None,
    max_steps: int | None = None,
) -> dict:
    """
    Celery task that executes an Agent's configured workflow.
    """

    # --------------------------------------------------
    # Load agent
    # --------------------------------------------------
    try:
        agent = Agent.objects.select_for_update().get(pk=agent_id)
    except Agent.DoesNotExist:
        return {
            "status": "error",
            "detail": "Agent not found",
            "agent_id": agent_id,
        }

    # --------------------------------------------------
    # Mark agent as running
    # --------------------------------------------------
    with transaction.atomic():
        agent.mark_running()
        agent.last_run_at = timezone.now()
        agent.save(update_fields=["status", "last_run_at"])

    start_time = timezone.now()
    logs: list[str] = []

    try:
        # --------------------------------------------------
        # Prepare runtime config
        # --------------------------------------------------
        config = agent.config or {}

        if input_text:
            config["runtime_input"] = input_text

        steps = int(max_steps or config.get("max_steps", 3))

        logs.append(
            f"Starting agent '{agent.name}' "
            f"for user={user_id} with {steps} steps."
        )

        # --------------------------------------------------
        # Simulated execution loop
        # --------------------------------------------------
        result_output: list[str] = []

        for step in range(1, steps + 1):
            logs.append(f"Step {step}/{steps}: processing.")
            time.sleep(0.5)

            step_result = f"[simulated output for step {step}]"
            result_output.append(step_result)
            logs.append(f"Step {step} result: {step_result}")

            if config.get("stop_on_first", False):
                logs.append("stop_on_first enabled. Ending early.")
                break

        final_output = "\n".join(result_output)

        duration = (timezone.now() - start_time).total_seconds()
        logs.append(f"Completed in {duration:.2f}s.")

        # --------------------------------------------------
        # Mark completion
        # --------------------------------------------------
        with transaction.atomic():
            agent.last_run_at = timezone.now()
            agent.mark_completed(final_output)

        return {
            "status": "completed",
            "agent_id": agent.id,
            "duration_s": duration,
            "result": final_output,
            "logs": logs,
        }

    except Exception as exc:
        tb = traceback.format_exc()
        logs.append("Agent failed:\n" + tb)

        # --------------------------------------------------
        # Mark error
        # --------------------------------------------------
        with transaction.atomic():
            agent.last_run_at = timezone.now()
            agent.mark_error(f"{exc}\n\n{tb}")

        return {
            "status": "error",
            "agent_id": agent.id,
            "detail": str(exc),
            "traceback": tb,
            "logs": logs,
        }


# --------------------------------------------------
# Optional synchronous helper
# --------------------------------------------------
def run_agent_sync(
    agent_id: int,
    user_id: int,
    input_text: str | None = None,
    max_steps: int | None = None,
) -> dict:
    """
    Run agent synchronously (use only for short tasks).
    """
    return run_agent_task.run(
        agent_id=agent_id,
        user_id=user_id,
        input_text=input_text,
        max_steps=max_steps,
    )

