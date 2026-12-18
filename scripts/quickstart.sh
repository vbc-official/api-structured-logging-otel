#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="042"
SKILL_SLUG="api-structured-logging-otel"
REPO_URL="https://github.com/vbc-official/api-structured-logging-otel.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Service Stack" "Node.js (Pino), Python (structlog), or Go (slog) + OpenTelemetry SDK."
  printf '  - %s: %s\n' "Telemetry Backend" "OTLP collector endpoint (Grafana Tempo/Loki, Datadog, Honeycomb, Jaeger, CloudWatch)."
  printf '  - %s: %s\n' "PII & Secret Fields" "Headers and JSON paths to redact (authorization, cookie, password, token, ssn, card_number)."
  printf '  - %s: %s\n' "Sampling Policy" "Head/tail sampling ratio for high-volume endpoints and 100% sampling for errors/slow traces."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] JSON logger configured with PII/secret redaction and OTel trace_id/span_id injection."
  printf '%s\n' "2. [ ] OpenTelemetry SDK exporting traces and RED metrics via OTLP."
  printf '%s\n' "3. [ ] W3C traceparent propagation verified across HTTP and async jobs."
  printf '%s\n' "4. [ ] Canonical request-completion log and healthcheck noise filtering."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
