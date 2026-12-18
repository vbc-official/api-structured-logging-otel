---
name: api-structured-logging-otel
description: >-
  Use when: Making microservices debuggable in production across HTTP, gRPC, database, and async queue boundaries. Instruments backend services with structured JSON logging, W3C Trace Context propagation, OpenTelemetry distributed tracing, RED metrics, and automatic PII redaction. Produces: JSON logger configured with PII/secret redaction and OTel trace_id/span_id injection. | Kích hoạt khi cần: Structured JSON Logging, Correlation IDs và OpenTelemetry Tracing - Gắn giám sát cho dịch vụ backend bằng structured JSON logging, truyền ngữ cảnh W3C Trace Context, distributed tracing OpenTelemetry, chỉ số RED và tự động che giấu PII..
---

# Structured JSON Logging, Correlation IDs, and OpenTelemetry Tracing (Structured JSON Logging, Correlation IDs và OpenTelemetry Tracing)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-structured-logging-otel`
> **VI Summary:** Gắn giám sát cho dịch vụ backend bằng structured JSON logging, truyền ngữ cảnh W3C Trace Context, distributed tracing OpenTelemetry, chỉ số RED và tự động che giấu PII.

## 1. When to Use / Khi nào kích hoạt
- Making microservices debuggable in production across HTTP, gRPC, database, and async queue boundaries.
- Replacing unstructured console.log / print statements with queryable JSON logs correlated to distributed traces.
- Eliminating sensitive data (passwords, tokens, credit cards, PII) from log pipelines.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Logs as structured events: emit single-line JSON with consistent fields (timestamp, level, service, trace_id, span_id, request_id, tenant_id, duration_ms).
- Context propagation everywhere: propagate W3C traceparent headers across HTTP, gRPC metadata, and queue/outbox messages.
- Redact at the logger: configure central redaction paths so secrets and PII never leave the process.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Service Stack** | Node.js (Pino), Python (structlog), or Go (slog) + OpenTelemetry SDK. |
| **Telemetry Backend** | OTLP collector endpoint (Grafana Tempo/Loki, Datadog, Honeycomb, Jaeger, CloudWatch). |
| **PII & Secret Fields** | Headers and JSON paths to redact (authorization, cookie, password, token, ssn, card_number). |
| **Sampling Policy** | Head/tail sampling ratio for high-volume endpoints and 100% sampling for errors/slow traces. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Configure Structured Logger with Redaction
  - Initialize a high-performance JSON logger (Pino/structlog/slog) outputting UTC ISO-8601 timestamps and severity levels.
  - Configure explicit redaction rules for Authorization headers, cookies, API keys, and sensitive body fields.

### Step 2: Initialize OpenTelemetry SDK and Auto-Instrumentation
  - Register OTel TracerProvider and MeterProvider before importing HTTP/DB libraries so auto-instrumentation hooks attach cleanly.
  - Configure OTLP exporter with batch span processor and resource attributes (service.name, service.version, deployment.environment).

### Step 3: Correlate Logs, Traces, and Request IDs
  - Inject active trace_id and span_id from OTel context into every log line automatically.
  - Accept or generate X-Request-ID at the edge, echo it in response headers, and log one canonical summary line per completed HTTP request.

### Step 4: Instrument RED Metrics and Custom Spans
  - Emit Rate, Errors, and Duration (RED) histograms with bounded low-cardinality labels (method, route_template, status_class).
  - Add custom spans around critical business operations and external API calls, recording errors with span.recordException().

### Step 5: Verify Propagation and Cardinality Safety
  - Trace a multi-hop flow (API -> Queue -> Worker -> DB) and confirm all spans share one trace_id.
  - Verify metric labels never use unbounded values like user_id, request_id, or raw URL paths with IDs.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Never put high-cardinality IDs (user_id, order_id, raw URL with UUID) into Prometheus/OTel metric labels; put them in traces and logs.
- Always log route templates (/orders/:id) rather than raw paths (/orders/12345) in metrics.
- Suppress noisy health-check (/healthz, /readyz) access logs at info level to save log ingestion costs.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Importing Express/Fastify/pg before initializing OpenTelemetry auto-instrumentation, resulting in missing spans.
- [!] Logging full req.headers or req.body on error, leaking Bearer tokens and customer PII into log storage.
- [!] Creating metric label explosions with unbounded user_id tags, crashing Prometheus/metrics backends.

### Verification Checklist
- [ ] JSON logger configured with PII/secret redaction and OTel trace_id/span_id injection.
- [ ] OpenTelemetry SDK exporting traces and RED metrics via OTLP.
- [ ] W3C traceparent propagation verified across HTTP and async jobs.
- [ ] Canonical request-completion log and healthcheck noise filtering.
