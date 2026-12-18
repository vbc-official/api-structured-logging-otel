#!/usr/bin/env python3
"""Python runner and input validator for api-structured-logging-otel."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "042",
  "slug": "api-structured-logging-otel",
  "title": "Structured JSON Logging, Correlation IDs, and OpenTelemetry Tracing",
  "description": "Instruments backend services with structured JSON logging, W3C Trace Context propagation, OpenTelemetry distributed tracing, RED metrics, and automatic PII redaction.",
  "category": "Backend & API Architecture",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Service Stack",
      "detail": "Node.js (Pino), Python (structlog), or Go (slog) + OpenTelemetry SDK."
    },
    {
      "field": "Telemetry Backend",
      "detail": "OTLP collector endpoint (Grafana Tempo/Loki, Datadog, Honeycomb, Jaeger, CloudWatch)."
    },
    {
      "field": "PII & Secret Fields",
      "detail": "Headers and JSON paths to redact (authorization, cookie, password, token, ssn, card_number)."
    },
    {
      "field": "Sampling Policy",
      "detail": "Head/tail sampling ratio for high-volume endpoints and 100% sampling for errors/slow traces."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure Structured Logger with Redaction",
      "actions": [
        "Initialize a high-performance JSON logger (Pino/structlog/slog) outputting UTC ISO-8601 timestamps and severity levels.",
        "Configure explicit redaction rules for Authorization headers, cookies, API keys, and sensitive body fields."
      ]
    },
    {
      "stepTitle": "Initialize OpenTelemetry SDK and Auto-Instrumentation",
      "actions": [
        "Register OTel TracerProvider and MeterProvider before importing HTTP/DB libraries so auto-instrumentation hooks attach cleanly.",
        "Configure OTLP exporter with batch span processor and resource attributes (service.name, service.version, deployment.environment)."
      ]
    },
    {
      "stepTitle": "Correlate Logs, Traces, and Request IDs",
      "actions": [
        "Inject active trace_id and span_id from OTel context into every log line automatically.",
        "Accept or generate X-Request-ID at the edge, echo it in response headers, and log one canonical summary line per completed HTTP request."
      ]
    },
    {
      "stepTitle": "Instrument RED Metrics and Custom Spans",
      "actions": [
        "Emit Rate, Errors, and Duration (RED) histograms with bounded low-cardinality labels (method, route_template, status_class).",
        "Add custom spans around critical business operations and external API calls, recording errors with span.recordException()."
      ]
    },
    {
      "stepTitle": "Verify Propagation and Cardinality Safety",
      "actions": [
        "Trace a multi-hop flow (API -> Queue -> Worker -> DB) and confirm all spans share one trace_id.",
        "Verify metric labels never use unbounded values like user_id, request_id, or raw URL paths with IDs."
      ]
    }
  ],
  "rules": [
    "Never put high-cardinality IDs (user_id, order_id, raw URL with UUID) into Prometheus/OTel metric labels; put them in traces and logs.",
    "Always log route templates (/orders/:id) rather than raw paths (/orders/12345) in metrics.",
    "Suppress noisy health-check (/healthz, /readyz) access logs at info level to save log ingestion costs."
  ],
  "pitfalls": [
    "Importing Express/Fastify/pg before initializing OpenTelemetry auto-instrumentation, resulting in missing spans.",
    "Logging full req.headers or req.body on error, leaking Bearer tokens and customer PII into log storage.",
    "Creating metric label explosions with unbounded user_id tags, crashing Prometheus/metrics backends."
  ],
  "checklist": [
    "JSON logger configured with PII/secret redaction and OTel trace_id/span_id injection.",
    "OpenTelemetry SDK exporting traces and RED metrics via OTLP.",
    "W3C traceparent propagation verified across HTTP and async jobs.",
    "Canonical request-completion log and healthcheck noise filtering."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
