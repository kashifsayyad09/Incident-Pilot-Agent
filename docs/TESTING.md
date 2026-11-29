# Testing and benchmark results

Numbers below were produced by running the commands shown, in the development container on 2026-11-23.

## Automated checks

| Suite | Command | Result |
|---|---|---|
| Backend lint | `cd backend && ruff check .` | all checks passed |
| Backend tests | `cd backend && pytest -q` | **170 passed, 6 skipped** |
| Frontend tests | `cd frontend && npm test` | **17 passed** (4 files) |
| Secret scan | `python scripts/scan_secrets.py` | run in CI and as a test |
| Dependency audit | `pip-audit`, `npm audit --omit=dev` | no known vulnerabilities when last run (2026-11-12); re-run in CI |

The 6 skipped tests need real endpoints: 5 `live_decider` tests (skipped without `INCIDENTPILOT_DECIDER_URL`) and 1 `live_bedrock` test (skipped without a model id and AWS credentials).

### What the backend tests cover

| Area | File(s) | Test doubles used |
|---|---|---|
| Decider client + confidence gate | `tests/decision_patterns/` | HTTP MockTransport using the vendored real wire schema |
| Decision API (503/502/404/validation) | `tests/test_decision_api.py` | Scripted Decider server |
| Grounding, evidence ids | `tests/agent/test_grounding_evidence.py` | none |
| Bedrock analysis path, error mapping, offline failure | `tests/agent/test_analyzer.py` | botocore Stubber for Bedrock's reply; the no-credentials test uses the real stack |
| Investigation workflow, tool execution | `tests/test_investigations_api.py` | Scripted analyzer, fake live backend |
| Read-only guard, IAM policy equals allowlist | `tests/tools/test_guard_and_iam.py` | none |
| AWS diagnostics | `tests/tools/test_aws_backend.py` | botocore Stubber for AWS replies |
| Security controls | `tests/test_security.py` | scripted analyzer |
| Benchmark arithmetic | `tests/test_benchmark.py` | fake arms; never writes result files |

**These tests check our code against stand-ins for the services. They do not show how Decider 2B, Bedrock or AWS behave.**

## Browser checks (performed in Phase 5, not re-run today)

axe-core WCAG 2.0/2.1/2.2 A and AA plus best-practice: no violations on the five pages or on the Investigation page with a report; no console errors; no horizontal scroll at 360 px; keyboard path to run an investigation with a visible focus ring; reduced motion shows content immediately; no canvas with WebGL disabled. The report screens in that run were rendered from test doubles, so no screenshots of them are committed.

## Not tested

Real Decider 2B inference; real Bedrock calls; a real AWS account (live mode); `docker compose` and the nginx config; screen readers; browsers other than Chromium; real phones; load.

## Benchmark results

**None. No benchmark has been run**, so this repository contains no latency, cost or accuracy comparison between Decider 2B and a Bedrock-only router.

The harness is ready: `backend/scripts/benchmark.py` (see `benchmark/README.md`). It refuses to run without real endpoints, and writes `benchmark/results/<time>.{json,md}` only after a real run. When you have a result, paste the generated table here with its caveats, and do not quote a figure outside that context.

Smoke check that does exist: `python scripts/eval_decider.py <url>` prints each sample scenario's choice and whether it matches the authors' reference label. Five hand-written scenarios make that a smoke check, not an accuracy measure.
