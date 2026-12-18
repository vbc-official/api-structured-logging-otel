<#
.SYNOPSIS
PowerShell runner for standalone skill repository api-structured-logging-otel.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/api-structured-logging-otel'
)

$ErrorActionPreference = 'Stop'
$SkillId = '042'
$SkillSlug = 'api-structured-logging-otel'
$RepoUrl = 'https://github.com/vbc-official/api-structured-logging-otel.git'

$RequiredInputs = @(
    @{ Field = 'Service Stack'; Detail = 'Node.js (Pino), Python (structlog), or Go (slog) + OpenTelemetry SDK.' },
    @{ Field = 'Telemetry Backend'; Detail = 'OTLP collector endpoint (Grafana Tempo/Loki, Datadog, Honeycomb, Jaeger, CloudWatch).' },
    @{ Field = 'PII & Secret Fields'; Detail = 'Headers and JSON paths to redact (authorization, cookie, password, token, ssn, card_number).' },
    @{ Field = 'Sampling Policy'; Detail = 'Head/tail sampling ratio for high-volume endpoints and 100% sampling for errors/slow traces.' }
)
$Checklist = @(
    'JSON logger configured with PII/secret redaction and OTel trace_id/span_id injection.',
    'OpenTelemetry SDK exporting traces and RED metrics via OTLP.',
    'W3C traceparent propagation verified across HTTP and async jobs.',
    'Canonical request-completion log and healthcheck noise filtering.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Structured JSON Logging, Correlation IDs, and OpenTelemetry Tracing'
            Category = 'Backend & API Architecture'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
