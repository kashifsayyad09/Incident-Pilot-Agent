# Demo script (target 2:45, hard limit under 3:00)

**Status: script only. The video is NOT recorded or published.** See the actions at the end.

## Before you record

- Decider 2B server running and healthy, `INCIDENTPILOT_DECIDER_URL` set.
- Bedrock model enabled in your account, `INCIDENTPILOT_BEDROCK_MODEL_ID` and region set, AWS credentials via role or SSO.
- App at `http://localhost:8080` (or `npm run dev` + `uvicorn`). Top-bar status shows Decider and Bedrock **available**. If either shows unavailable, stop: the demo would not show real inference.
- Dry-run both scenarios once (below) and note what Decider actually returns. **Narrate what is on screen, not what you expect.** The conditional lines marked IF cover both outcomes.
- 1920x1080, browser zoom 110%, notifications off. Record the browser only. No terminal secrets or AWS console visible.

## Voiceover (about 245 words, roughly 1:40 of speech; the rest is on-screen waiting and pauses)

**[0:00-0:15] Hook** (landing page)
"When an alarm fires, the first question is what to check first. IncidentPilot AI uses Strands Decider 2B to make that one choice, then Amazon Bedrock to explain what it finds."

**[0:15-0:30] Honesty** (dashboard, point at the mode badge)
"Everything here is a simulation, and the badge says so. Read-only AWS is supported in live mode, but nothing in this demo touches an account."

**[0:30-0:55] The incident** (Investigation page, select "sim-alb-503")
"This incident: the load balancer is returning mostly 5xx, and the alarms are firing. Here is the state that Decider receives."

**[0:55-1:30] The decision** (click Run full investigation; when the report appears, scroll to the Decider section)
"Decider answers one typed question: which diagnostic should run next, out of five options. It selected [READ THE OPTION ON SCREEN] with confidence [READ THE VALUE], and the server reported [READ LATENCY] milliseconds. These numbers come straight from the model; the app never changes them."

**[1:30-1:55] The tool** (timeline, then Diagnostic tool section)
"Because the confidence cleared the threshold, that one read-only tool ran, and its findings became numbered evidence. Nothing else ran."

**[1:55-2:20] The report** (Confirmed facts, Hypotheses, Grounding)
"Bedrock wrote the analysis. Confirmed facts cite evidence and are checked against it. Anything unsupported is demoted to a hypothesis, and the grounding check shows how many were demoted. The report is labelled AI-generated and advisory."

**[2:20-2:42] Uncertainty** (select "sim-conflicting-signals", run)
IF the report says needs more evidence or needs human review:
"With conflicting signals, Decider does not commit. No tool runs and the report says why."
IF a tool was selected:
"Here Decider still committed, with confidence [READ THE VALUE]. The threshold is configurable, and low confidence sends the case to more evidence, then to a person."

**[2:42-2:55] Close** (repo page or README pattern section)
"The decision part is a small reusable package. Copy it, give it your own options, and let a small model route your agent's tools."

## Do not say

- Any latency, cost or accuracy figure you did not read off the screen or from a benchmark you ran.
- That it was tested against a real AWS account, unless you did that.
- That the video or article is published until it is.

## Timing check

Run `python scripts/check_demo_script.py` (worst-case word count, estimated speech time at 150 words/minute, last timestamp). Your real recording also includes waiting for the report: time it.

## Actions only you can do

1. Start Decider and set up Bedrock access (see README).
2. Record the video (screen recorder of your choice), edit to under 3:00.
3. Upload it somewhere public (for example YouTube, unlisted is not enough if the rules say public) and test the link while logged out.
4. Put the link in the article and in the submission form.
