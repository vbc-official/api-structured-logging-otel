# Structured JSON Logging, Correlation IDs, and OpenTelemetry Tracing (Structured JSON Logging, Correlation IDs và OpenTelemetry Tracing)

> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-structured-logging-otel` | **License:** MIT

- **EN:** Instruments backend services with structured JSON logging, W3C Trace Context propagation, OpenTelemetry distributed tracing, RED metrics, and automatic PII redaction.
- **VI:** **Structured JSON Logging, Correlation IDs và OpenTelemetry Tracing** - Gắn giám sát cho dịch vụ backend bằng structured JSON logging, truyền ngữ cảnh W3C Trace Context, distributed tracing OpenTelemetry, chỉ số RED và tự động che giấu PII.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Structured JSON Logging, Correlation IDs, and OpenTelemetry Tracing** (**Structured JSON Logging, Correlation IDs và OpenTelemetry Tracing**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Making microservices debuggable in production across HTTP, gRPC, database, and async queue boundaries.
- Replacing unstructured console.log / print statements with queryable JSON logs correlated to distributed traces.
- Eliminating sensitive data (passwords, tokens, credit cards, PII) from log pipelines.

**Sample Prompts (EN / VI):**
- *"Use `api-structured-logging-otel` to execute Structured JSON Logging, Correlation IDs, and OpenTelemetry Tracing for my current project."*
- *"Áp dụng skill `api-structured-logging-otel` (Structured JSON Logging, Correlation IDs và OpenTelemetry Tracing) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Structured JSON Logging, Correlation IDs, and OpenTelemetry Tracing."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Logs as structured events: emit single-line JSON with consistent fields (timestamp, level, service, trace_id, span_id, request_id, tenant_id, duration_ms).
- Context propagation everywhere: propagate W3C traceparent headers across HTTP, gRPC metadata, and queue/outbox messages.
- Redact at the logger: configure central redaction paths so secrets and PII never leave the process.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Service Stack** | Node.js (Pino), Python (structlog), or Go (slog) + OpenTelemetry SDK. |
| **Telemetry Backend** | OTLP collector endpoint (Grafana Tempo/Loki, Datadog, Honeycomb, Jaeger, CloudWatch). |
| **PII & Secret Fields** | Headers and JSON paths to redact (authorization, cookie, password, token, ssn, card_number). |
| **Sampling Policy** | Head/tail sampling ratio for high-volume endpoints and 100% sampling for errors/slow traces. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Service Stack": "<Node.js (Pino), Python (structlog), or Go (slog)>",
  "Telemetry Backend": "<OTLP collector endpoint (Grafana Tempo/Loki, Dat>",
  "PII & Secret Fields": "<Headers and JSON paths to redact (authorization,>",
  "Sampling Policy": "<Head/tail sampling ratio for high-volume endpoin>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Never put high-cardinality IDs (user_id, order_id, raw URL with UUID) into Prometheus/OTel metric labels; put them in traces and logs.
- Always log route templates (/orders/:id) rather than raw paths (/orders/12345) in metrics.
- Suppress noisy health-check (/healthz, /readyz) access logs at info level to save log ingestion costs.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Importing Express/Fastify/pg before initializing OpenTelemetry auto-instrumentation, resulting in missing spans.
- [!] Logging full req.headers or req.body on error, leaking Bearer tokens and customer PII into log storage.
- [!] Creating metric label explosions with unbounded user_id tags, crashing Prometheus/metrics backends.

### Verification Checklist
- [ ] JSON logger configured with PII/secret redaction and OTel trace_id/span_id injection.
- [ ] OpenTelemetry SDK exporting traces and RED metrics via OTLP.
- [ ] W3C traceparent propagation verified across HTTP and async jobs.
- [ ] Canonical request-completion log and healthcheck noise filtering.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/api-structured-logging-otel.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\api-structured-logging-otel` (Windows) or `~/.gemini/config/plugins/api-structured-logging-otel` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/api-structured-logging-otel/` into `.agents/skills/api-structured-logging-otel` or `.claude/skills/api-structured-logging-otel`.

### Repository Layout / Cấu trúc tệp
```text
api-structured-logging-otel/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/api-structured-logging-otel/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
