"""Celery application. Workers must carry tenant context or fail closed (shared.jobs)."""

import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.local")

app = Celery("growthos")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()


@app.task(bind=True)
def debug_task(self) -> str:  # pragma: no cover - operational smoke task
    return f"ok:{self.request.id}"
