#!/usr/bin/env bash
# Run one load profile in JMeter's non-GUI mode, build the HTML dashboard
# and check the results against the performance goals.
#
#   scripts/run-test.sh <profile> [extra JMeter args]
#
#   profile: baseline | load | peak | stress | endurance  (see jmeter/profiles/)
#   example: scripts/run-test.sh baseline -Jbaseline.duration=120
#
# Environment:
#   JMETER       path to the jmeter launcher (default: jmeter on PATH)
#   HEAP         JVM heap for JMeter (default: -Xms1g -Xmx2g)
#   REPORT_ONLY  set to 1 to report missed goals without failing
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROFILE="${1:-}"
PROFILE_FILE="$ROOT/jmeter/profiles/$PROFILE.properties"

if [[ -z "$PROFILE" || ! -f "$PROFILE_FILE" ]]; then
  echo "Usage: $0 <profile> [extra JMeter args]" >&2
  echo "Profiles: $(cd "$ROOT/jmeter/profiles" && ls ./*.properties | xargs -n1 basename | sed 's/.properties//' | tr '\n' ' ')" >&2
  exit 2
fi
shift

JMETER="${JMETER:-jmeter}"
RESULTS="$ROOT/results/$PROFILE"
REPORT="$ROOT/reports/$PROFILE"

# JMeter refuses to write a dashboard into a folder that is not empty
rm -rf "$RESULTS" "$REPORT"
mkdir -p "$RESULTS" "$(dirname "$REPORT")"

echo "Running profile '$PROFILE' (settings: jmeter/profiles/$PROFILE.properties, overrides: ${*:-none})"
HEAP="${HEAP:--Xms1g -Xmx2g}" "$JMETER" -n \
  -t "$ROOT/jmeter/swag-labs.jmx" \
  -q "$ROOT/jmeter/report.properties" \
  -q "$PROFILE_FILE" \
  -l "$RESULTS/results.jtl" \
  -j "$RESULTS/jmeter.log" \
  -e -o "$REPORT" \
  "$@"

echo "Dashboard: $REPORT/index.html"

SLA_ARGS=(--profile "$PROFILE")
[[ "${REPORT_ONLY:-0}" == "1" ]] && SLA_ARGS+=(--report-only)
python3 "$ROOT/scripts/check_sla.py" "$RESULTS/results.jtl" "${SLA_ARGS[@]}" | tee "$RESULTS/sla-summary.md"
