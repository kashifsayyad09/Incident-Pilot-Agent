# Submission checklist

Legend: **Done** = in the repo and checked here. **You** = needs your action. **Open** = not possible from my environment.

## Deadline

The brief gave **October 23, 2026, 11:59 PM Pacific Time**. That date has passed. Confirm with the organizers whether submissions are still open before spending more time.

## Hackathon requirements

| Requirement | Status | Where / what to do |
|---|---|---|
| Decider 2B makes at least one meaningful decision, paired with Bedrock | **Done in code**; **not verified with the real model** | Tool selection routes the investigation (`backend/app/decision_service.py`, `agent/workflow.py`). Verify: run Decider, then `pytest -m live_decider -s` |
| Public GitHub repo | **You** | Push this repo to `kashifsayyad09/Incident-Pilot-Agent` and make it public. Nothing has been pushed from my environment |
| At least one reusable decision pattern (typed question and option set, wiring, usage note) | **Done** | `backend/decision_patterns/tool_selection/` + its README |
| Article with the required tags | **Draft** | `docs/submission/ARTICLE.md`. Fill the `TODO(you)` markers, then publish on AWS Builder Center with `#strands-decider-2b #tool-selection` |
| Public demo video under 3 minutes | **Not recorded** | Script `DEMO_SCRIPT.md`, storyboard `STORYBOARD.md`. Record, upload publicly, test the link logged out |
| Category | Tool Selection | |

## Project deliverables (build prompt, Phase 7)

| Item | Status |
|---|---|
| Professional README | Done (`README.md`) |
| Architecture diagram | Done (Mermaid in `docs/ARCHITECTURE.md` and README). Your `p1.png`/`p2.png` workflow images are referenced by the README but are **not in the repo**: add them to the repo root or the images stay broken |
| Screenshots | Existing real-UI screenshots in `docs/screenshots/`; no screenshot of a real report exists, because that needs real Decider and Bedrock |
| Deployment guide | Done, **untested** (`docs/DEPLOYMENT.md`) |
| Reusable pattern guide | Done |
| MIT LICENSE | Done |
| Builder Center article draft | Done (draft) |
| Video storyboard and demo script | Done |
| Testing and benchmark results | Tests documented (`docs/TESTING.md`); **benchmark results: none, not run** |
| This checklist | Done |

## Rubric self-assessment (be honest in the write-up)

| Criterion (weight) | What the project offers | Gap |
|---|---|---|
| Creativity (30%) | A decision model gating read-only diagnostics, with evidence-grounded reports | None to fix; the idea is what it is |
| Effective Decider use (30%) | The decision changes behaviour: runs a tool, asks for evidence, or escalates. Confidence passed through unmodified; no fallback | **No measured latency or cost gain exists.** Run the benchmark before claiming any |
| Communication (25%) | README, article, script, pattern guide | Video and published article are still yours to produce |
| Originality (15%) | Typed pattern package + grounding + read-only guard | |

## Before you submit (your actions, in order)

1. Start Decider 2B; enable a Bedrock model; set `.env`.
2. `python scripts/smoke.py http://localhost:8080 --full` must pass.
3. `cd backend && pytest -m live_decider -s && pytest -m live_bedrock -s`.
4. `python backend/scripts/benchmark.py ...` and paste the result into the article and `docs/TESTING.md`, or remove the Results section.
5. Record the video; run `python scripts/check_demo_script.py` first; upload publicly.
6. Add `p1.png` and `p2.png` to the repo root.
7. Push to GitHub, make the repo public, check the README renders (images, Mermaid).
8. Publish the article with the tags, add the video link, then submit the form with both links.
9. Re-run `python scripts/scan_secrets.py` and confirm no `.env` is committed.
