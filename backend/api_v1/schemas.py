# backend/api_v1/schemas.py
"""
Lightweight helpers for API schema generation. We prefer drf-spectacular if available
(better OpenAPI support). If not installed, schema endpoints attempt to use DRF's builtin.
This module only centralizes any helper wiring; actual views are referenced directly
in api_v1/urls.py.
"""

# No runtime action needed here — kept to centralize schema-related helpers.
# Add helpers here later if you want to customize the schema metadata programmatically.
