#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import sys
import pydantic

# Check if we need to bridge v1
if not hasattr(pydantic, "__version__") or pydantic.__version__.startswith("2"):
    import pydantic.v1 as pydantic_v1
else:
    pydantic_v1 = pydantic

# Dynamically inject the missing module path into sys.modules
sys.modules["langchain_core.pydantic_v1"] = pydantic_v1

import os


def main():
    """Run administrative tasks."""
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'omnimemory_project.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()