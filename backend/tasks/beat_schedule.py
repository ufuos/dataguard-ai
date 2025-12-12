# backend/tasks/beat_schedule.py
from celery.schedules import crontab
from .celery_worker import app

# Example: Schedule tasks every 10 minutes or daily
app.conf.beat_schedule = {
    "run-agent-jobs-every-10-min": {
        "task": "tasks.agent_jobs.run_agent_jobs",
        "schedule": 600.0,  # every 10 minutes
    },
    "long-running-daily-task": {
        "task": "tasks.long_running.daily_task",
        "schedule": crontab(hour=0, minute=0),  # daily at midnight
    },
}
