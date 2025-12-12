# backend/api_v1/pagination.py
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from math import ceil


class StandardResultsSetPagination(PageNumberPagination):
    """
    Standardized pagination used across API v1 endpoints.
    - page query param -> page
    - page_size_query_param -> page_size (optional client override)
    Response envelope:
    {
        "data": [...],
        "pagination": {
            "page": 1,
            "page_size": 25,
            "total_pages": 10,
            "total_items": 250
        }
    }
    """
    page_size = 25
    page_size_query_param = "page_size"
    max_page_size = 200

    def get_paginated_response(self, data):
        total_items = self.page.paginator.count
        page_size = self.get_page_size(self.request)
        if page_size in (None, 0):
            total_pages = 1 if total_items > 0 else 0
        else:
            total_pages = ceil(total_items / page_size)

        return Response({
            "data": data,
            "pagination": {
                "page": self.page.number,
                "page_size": page_size,
                "total_pages": total_pages,
                "total_items": total_items,
            }
        })
