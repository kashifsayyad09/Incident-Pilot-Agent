# Deployment guide

**Status: nothing in this guide was executed against a real AWS account, and Docker Compose / nginx were never run by the authors.** Treat it as a reviewed plan, and verify each step. Cost figures are deliberately absent: check current AWS pricing for your region.

## What has to run

| Component | Needs | Notes |
|---|---|---|
| nginx | tiny | Single entry point; routes `/` to the frontend and `/api`, `/health`, `/docs` to the backend |
| Frontend (Next.js) | tiny | Standalone build; no env vars, no secrets |
| Backend (FastAPI) | small | Needs an AWS role for Bedrock (and read-only diagnostics in live mode); writes reports to `/data` |
| Decider 2B | most of the cost | `strands-decider serve`; pulls PyTorch and the model from Hugging Face. The model card reports a median of about 115 ms on an RTX 3090 (a GPU figure from the model card, not measured here). A CPU host will be slower; measure it with `scripts/benchmark.py` |
| Amazon Bedrock | model access | The model must be enabled in your account and region |

## Option 1: local or single VM (recommended first step)

```bash
cp .env.example .env     # set DECIDER_URL, BEDROCK_MODEL_ID, AWS_REGION; never put keys here
docker compose up --build                       # app on http://localhost:8080
docker compose --profile decider up --build     # also builds the optional decider service
python scripts/smoke.py http://localhost:8080   # reads; add --full for a real investigation
```

On a VM, attach an **instance profile** carrying `infra/iam/bedrock-invoke-policy.json` (and the read-only policy if you use live mode). Do not use access keys.

Do **not** open port 8080 to the internet: the compose file publishes it with no authentication. Reach it over SSM port forwarding or a VPN:

```bash
aws ssm start-session --target <instance-id> \
  --document-name AWS-StartPortForwardingSession \
  --parameters '{"portNumber":["8080"],"localPortNumber":["8080"]}'
```

## Option 2: ECS on Fargate behind an ALB (if you need a shared URL)

A reasonable shape, not a tested template:

1. Images for `backend` and `frontend` in ECR. Run both in one task (or two services) behind an ALB with path rules: `/api/*`, `/health`, `/docs`, `/openapi.json` to the backend target group, everything else to the frontend. This replaces nginx.
2. Task role: the Bedrock invoke policy, plus the read-only policy only if you set `INCIDENTPILOT_MODE=live`. Scope `logs:FilterLogEvents` to one log group.
3. Decider 2B on its own host (EC2 with a GPU, or CPU if you accept the latency), in a private subnet. Security group: inbound 9000 only from the backend task. Set `INCIDENTPILOT_DECIDER_URL` to its private address.
4. Reports: `INCIDENTPILOT_DATA_DIR` must point at persistent storage (EFS), or reports vanish when a task restarts.
5. Authentication: **the UI cannot send `X-API-Key`.** Put the ALB behind OIDC authentication (for example Cognito or your identity provider) and terminate TLS with an ACM certificate. Do not expose the ALB unauthenticated: anyone reaching it can trigger paid Bedrock calls (the rate limit only slows this down).
6. Rate limit: it is per process. With several tasks, each has its own budget.

## Configuration checklist

| Variable | Purpose |
|---|---|
| `INCIDENTPILOT_MODE` | `simulation` (default) or `live` |
| `INCIDENTPILOT_DECIDER_URL` | Decider 2B server base URL; empty = reported unavailable |
| `INCIDENTPILOT_BEDROCK_MODEL_ID`, `AWS_REGION` | Bedrock model or inference profile enabled in your account |
| `INCIDENTPILOT_LIVE_*` | Targets for live mode (target group ARN, DB instance id, log group) |
| `INCIDENTPILOT_CORS_ORIGINS` | Only needed if the browser origin differs from the API origin |
| `INCIDENTPILOT_API_KEY` | Protects direct API use; see the UI caveat above |
| `INCIDENTPILOT_DATA_DIR` | Where reports are stored (`/data` in the container) |

## After deploying

1. `python scripts/smoke.py <base-url> --full` must pass with real Decider and Bedrock.
2. `cd backend && pytest -m live_decider -s` and `pytest -m live_bedrock -s` against your endpoints.
3. In live mode, confirm in CloudTrail that the role made only the nine read-only calls in `infra/iam/incidentpilot-readonly-policy.json`.
4. Run `python scripts/benchmark.py ...` and keep the generated report with your submission notes.
