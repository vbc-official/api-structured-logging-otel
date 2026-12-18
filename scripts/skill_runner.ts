import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
