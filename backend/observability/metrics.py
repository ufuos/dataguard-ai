from prometheus_client import Counter, Histogram, start_http_server

# Metrics definitions
REQUEST_COUNT = Counter(
    "django_request_count",
    "Total number of HTTP requests",
    ["method", "endpoint", "http_status"]
)

REQUEST_LATENCY = Histogram(
    "django_request_latency_seconds",
    "Latency of HTTP requests in seconds",
    ["method", "endpoint"]
)

def start_metrics_server(port=8001):
    """Start Prometheus metrics server"""
    start_http_server(port)
    print(f"Prometheus metrics available on http://localhost:{port}/")

def record_request(method, endpoint, status, latency):
    REQUEST_COUNT.labels(method=method, endpoint=endpoint, http_status=status).inc()
    REQUEST_LATENCY.labels(method=method, endpoint=endpoint).observe(latency)
