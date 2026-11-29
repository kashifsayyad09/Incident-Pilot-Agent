# Architecture

```mermaid
flowchart LR
  B[Browser] --> N[nginx :8080]
  N -->|/| F[Next.js frontend]
  N -->|/api /health /docs| A[FastAPI backend]
  A --> D["Decider 2B server<br/>(strands-decider serve)"]
  A --> T["Diagnostic tools<br/>simulation or read-only Boto3"]
  A --> G["Bedrock via Strands Agents SDK<br/>(no tools)"]
  T -. read-only API calls .-> AWS[(AWS account)]
  G --> BR[(Amazon Bedrock)]
  A --> R[("Reports<br/>/data JSON")]
```

Investigation sequence:

```mermaid
sequenceDiagram
  participant U as UI
  participant A as Backend
  participant D as Decider 2B
  participant T as Diagnostic tool
  participant M as Bedrock
  U->>A: POST /api/v1/investigations
  A->>A: load incident state (simulation or live)
  A->>D: typed question + options + state
  D-->>A: choice, probabilities, confidence
  alt confidence >= threshold
    A->>T: run selected read-only tool
    T-->>A: findings (numbered evidence)
  else below threshold or collect_more_evidence
    A->>A: run no tool
  end
  A->>M: evidence E1..En (structured output)
  M-->>A: analysis
  A->>A: grounding check, save report
  A-->>U: IncidentReport
```

Plain-text layout:

```
Browser ──► nginx :8080 (single origin)
              ├─ /            ─► Next.js frontend :3000
              └─ /api /health /docs ─► FastAPI backend :8000
Next.js (TS, Tailwind, GSAP, R3F)  ·  JSON over same-origin /api
        ▼
FastAPI backend ── routers: health · incidents · decision · investigations
        │
        ├── simulation/   sample incidents (labeled SIMULATION)
        ├── decision_patterns/tool_selection  → HTTP → strands-decider serve :9000 (Phase 2)
        ├── agent/  Strands Agent (no tools) → Amazon Bedrock, evidence ids, grounding, report store (Phase 3)
        └── tools/  simulation backend · Boto3 read-only backend behind an operation allowlist (Phase 4)
```

Principles: read-only AWS, explicit simulation/live separation, no fabricated
Decider output, secrets only via environment / IAM roles.

Status: API, simulation evidence, the Decider 2B tool-selection pattern, the Bedrock analysis
agent with grounding and report storage, the diagnostic tools (simulation + live read-only AWS)
and the UI exist.

Investigation flow (`app/agent/workflow.py`): load incident from the backend → Decider 2B decision
(`decision_service.py`) → evidence bundle (E1..En) → read-only diagnostic tool on a confident
selection (findings appended as further items) → `StrandsBedrockAnalyzer` (structured
output `IncidentAnalysis`) → `ground()` demotes unsupported claims → `IncidentReport` saved
under `INCIDENTPILOT_DATA_DIR/reports/`. The analysis agent has no tools, so it cannot act.

### Bedrock IAM (least privilege)

```json
{"Version": "2012-10-17", "Statement": [{
  "Effect": "Allow",
  "Action": ["bedrock:InvokeModel", "bedrock:InvokeModelWithResponseStream"],
  "Resource": ["arn:aws:bedrock:<region>::foundation-model/<model-id>",
               "arn:aws:bedrock:<region>:<account>:inference-profile/<profile-id>"]
}]}
```

Use the resource(s) matching `INCIDENTPILOT_BEDROCK_MODEL_ID`; the model must be enabled in
your account.
