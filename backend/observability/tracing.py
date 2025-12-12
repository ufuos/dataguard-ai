from opentelemetry import trace
from opentelemetry.exporter.jaeger.thrift import JaegerExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.instrumentation.django import DjangoInstrumentor

def setup_tracing(service_name="wealthwise-backend"):
    # Set tracer provider
    provider = TracerProvider(
        resource=Resource.create({"service.name": service_name})
    )
    trace.set_tracer_provider(provider)

    # Jaeger exporter
    jaeger_exporter = JaegerExporter(
        agent_host_name="localhost",  # or .env
        agent_port=6831,
    )

    # Span processor
    span_processor = BatchSpanProcessor(jaeger_exporter)
    provider.add_span_processor(span_processor)

    # Instrument Django
    DjangoInstrumentor().instrument()

# Example usage:
# setup_tracing()
