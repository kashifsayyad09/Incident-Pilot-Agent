# Storyboard

Eight shots, 2:55 total. Voiceover is in `DEMO_SCRIPT.md`. Values in [brackets] are read off the screen during recording, not written in advance.

| # | Time | Screen | Action | On-screen emphasis | Pre-requisite |
|---|---|---|---|---|---|
| 1 | 0:00-0:15 | Landing page with the 3D network | Slow scroll to the pipeline line | Pipeline: Incident, Decider 2B, tool, Bedrock, report | None |
| 2 | 0:15-0:30 | Dashboard | Cursor circles the SIMULATION mode badge, then the Decider and Bedrock status pills | Mode badge, both pills "available" | Both components configured |
| 3 | 0:30-0:55 | Investigation, incident list | Select `sim-alb-503`; the evidence panel and the scene highlight the load balancer | Selected incident, state values | None |
| 4 | 0:55-1:30 | Investigation, run panel then report | Click "Run full investigation"; wait for the report; scroll to "Decider 2B decision" | Selected option [ ], confidence meter with threshold tick [ ], latency [ ] | Real Decider and Bedrock |
| 5 | 1:30-1:55 | Timeline and "Diagnostic tool" section | Timeline steps show real outcomes; the 3D node for the chosen service glows indigo | Tool name, findings list, "simulation data, no AWS calls" | None |
| 6 | 1:55-2:20 | Report: facts, hypotheses, grounding | Scroll slowly; pause on "Grounding check" | Confirmed facts with [E#] ids, hypotheses, AI-GENERATED badge | None |
| 7 | 2:20-2:42 | Investigation with `sim-conflicting-signals` | Run it; show the outcome pill | Outcome pill and the "No tool ran" text, if that is what happens | Real Decider |
| 8 | 2:42-2:55 | README on GitHub, pattern section | Scroll to the code snippet; end on repo name and tags | `#strands-decider-2b #tool-selection`, repo URL | Repo public |

## Rules for the edit

- No fabricated overlays: any number on screen comes from the app.
- Keep the SIMULATION badge visible in shots 2 to 7.
- If a run fails (503), either fix the setup and re-record, or cut the shot. Do not stage a success.
- Captions: add them. The narration is the only audio; no music that would hide it.
