# Let a 2B model choose the next diagnostic: Tool Selection with Strands Decider in an AWS incident agent

> **DRAFT for AWS Builder Center. Not published.** Before you post it:
> 1. Fill the two `TODO(you)` markers (measured results, demo video link) or delete those paragraphs. Do not publish numbers that you did not measure.
> 2. Add the tags `#strands-decider-2b` and `#tool-selection`.
> 3. Check every claim in "What I verified" against the state of the repo on the day you publish.

*Project: IncidentPilot AI. Category: Tool Selection. Repo: https://github.com/kashifsayyad09/Incident-Pilot-Agent*

## The problem

When an alarm fires, the first minutes go to one question: which thing do I look at first? Load balancer targets, EC2 CPU, database connections, or the application logs? Pick wrong and you lose time. An agent that always runs every diagnostic is slow and costs tokens. An agent that asks a large language model "what should I check?" pays for a full generation, with its latency and cost, just to pick one of five options.

That choice is small, typed and frequent. It is a good fit for a dedicated decision model.

## The decision Decider 2B makes

IncidentPilot gives Strands Decider 2B one structured incident state (ALB 5xx rate and target health, EC2 CPU, RDS connections, CloudWatch alarms, recent changes, log excerpts) and one typed `choice` question:

> **Which diagnostic tool should the incident agent run next?**
> `investigate_load_balancer` · `investigate_ec2` · `investigate_database` · `investigate_cloudwatch_logs` · `collect_more_evidence`

Each option carries a description of the evidence that points to it ("connections near the limit, connection errors..." for the database). Those descriptions are part of the prompt. Decider returns the chosen option, a probability per option, and a calibrated confidence. IncidentPilot passes these through unmodified. It never recomputes them and never overrides the model's choice.

The decision is meaningful because it changes what happens next:

| Decider's answer | What the agent does |
|---|---|
| A tool, confidence at or above the threshold (default 0.60) | Runs that one read-only diagnostic and adds its findings to the evidence |
| Confidence below the threshold | Asks for more evidence once, then sends the case to human review |
| `collect_more_evidence` (conflicting or thin signals) | Runs no tool; the report says the signals were not enough to commit |

Only the decision routes the work. Amazon Bedrock then does the part a decision model is not for: reading the evidence and writing the incident analysis.

## Architecture

```
incident state ─► Decider 2B (choice + confidence) ─► read-only tool ─► evidence E1..En
                                                                              │
                              incident report ◄─ grounding check ◄─ Bedrock via Strands Agents SDK
```

- **Decider 2B** runs as a local server (`strands-decider serve StrandsAgents/strands-decider-2B-hobson-v19`) and is called over its System One API.
- **Diagnostics** are read-only Boto3 calls (ALB target health, CloudWatch metrics and logs, EC2, RDS). Two layers keep them read-only: a least-privilege IAM policy, and an in-process allowlist of nine operations that refuses everything else before a request is built.
- **Bedrock** is called through the Strands Agents SDK with structured output. The analysis agent has no tools, so text in a log line cannot make it act.
- **Grounding.** Model output is treated as untrusted. Every "confirmed fact" must cite numbered evidence (E1, E2...) and any number it states must appear in the cited evidence. Otherwise it is demoted to a hypothesis. The report keeps facts, hypotheses and recommended actions in separate fields and is labelled AI-generated and advisory.

## A reusable pattern

The Decider part is a small, copyable package: `backend/decision_patterns/tool_selection/`. It depends only on `httpx`.

```python
pattern = ToolSelectionPattern(
    question="Which tool should the agent call next?",
    options={
        "search_orders": "The user asks about an existing order, delivery or refund.",
        "search_docs": "The user asks how a product or policy works.",
        "collect_more_evidence": "The request is too vague to pick a tool.",
    },
    client=HttpDeciderClient("http://localhost:9000"),
    confidence_threshold=0.6,
)
d = pattern.decide("Where is my package? It was due on Tuesday.")
d.selected, d.confidence, d.action   # invoke_tool | collect_more_evidence | human_review
```

Design rules baked into it:

- Unreachable or invalid Decider means an explicit `DeciderUnavailable` or `DeciderProtocolError`. There is no fallback decision, because a fallback shown as a decision would be a lie.
- Always include an "I don't have enough information" option, so the model can decline to pick.
- The confidence threshold is a starting point. The model card reports that confidence bands were calibrated on short classification tasks, so measure calibration on your own traffic.

The guide in the repo covers writing good option descriptions and wiring the call into a Strands intervention.

## Results

TODO(you): Run `python backend/scripts/benchmark.py` against your Decider server and a Bedrock model and paste the generated table here, together with its "Read this first" notes. The repo ships the harness and no results, because none have been measured. If you cannot run it, delete this section and say plainly that the latency and cost comparison is future work.

The benchmark compares two ways to answer the same routing question over the same five options: Decider 2B, and a Bedrock model with structured output. It records latency percentiles, token use and, if you supply prices, cost per call.

## What I verified, and what I did not

Verified in my development environment:

- Request and response handling against the real System One wire schema, the confidence gate, error paths, grounding, the read-only guard, the API and the UI, using test doubles for the network (170 backend and 17 frontend tests at the time of writing).
- The IAM policy and the allowlist list exactly the same nine actions, and no write call can be made through the app's clients.
- Accessibility with axe-core (no violations on all pages), keyboard path, reduced motion, no-WebGL fallback.

Not verified, because I could not reach them from my sandbox:

- Inference with the real Decider 2B model.
- A real Amazon Bedrock call.
- A real AWS account in live mode.
- The Docker Compose and nginx path.

Run the live tests (`pytest -m live_decider`, `pytest -m live_bedrock`) and `scripts/smoke.py --full` against your own endpoints before relying on any of it.

## What the demo shows

TODO(you): add the video link after you have recorded and uploaded it. The script and storyboard are in `docs/submission/`.

The demo walks one simulated incident through the pipeline and shows the typed question, the options, the selected option, its confidence and latency, the tool that ran, and the report with facts separated from hypotheses. A second scenario with conflicting signals shows what happens when the router is not sure. Simulation data is labelled `SIMULATION` everywhere it appears.

## Takeaways

1. Small typed decisions deserve a small typed model. Keep the large model for the work only it can do.
2. Make the decision change behaviour. A router whose answer is logged but never acted on is decoration.
3. Never present a fallback as the model's decision, and never invent a confidence number.
4. Treat model output as untrusted: require evidence for claims, and give the analysis agent no tools.

## Try it

```bash
git clone https://github.com/kashifsayyad09/Incident-Pilot-Agent
cd Incident-Pilot-Agent && cp .env.example .env
docker compose up --build        # http://localhost:8080
```

Set `INCIDENTPILOT_DECIDER_URL` and `INCIDENTPILOT_BEDROCK_MODEL_ID` in `.env` to enable the real decision and analysis steps. Without them the app says so and does not fake a result.

#strands-decider-2b #tool-selection
