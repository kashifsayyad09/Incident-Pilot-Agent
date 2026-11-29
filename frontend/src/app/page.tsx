"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { MM_FULL, gsap, useGSAP } from "@/lib/motion";

const REPO = "https://github.com/kashifsayyad09/Incident-Pilot-Agent";

const STAGES = [
  {
    id: "incident",
    label: "Incident",
    tone: "text-accent-deep",
    title: "Structured incident state",
    body: "HTTP 5xx rate, load balancer health, EC2 CPU, RDS connections, CloudWatch alarms and relevant log lines are packaged into one typed state object.",
  },
  {
    id: "decider",
    label: "Decider 2B",
    tone: "text-decider",
    title: "One meaningful decision",
    body: "Strands Decider 2B receives a typed question and picks the next diagnostic tool from five options. Its confidence is passed through unmodified. Below the threshold, the agent collects more evidence or asks a human.",
  },
  {
    id: "tool",
    label: "Diagnostic tool",
    tone: "text-accent-deep",
    title: "Read-only AWS diagnostics",
    body: "The chosen tool queries CloudWatch, ALB target health, EC2 or RDS using scoped read-only IAM permissions. Nothing is restarted, scaled or deleted.",
  },
  {
    id: "bedrock",
    label: "Bedrock",
    tone: "text-bedrock",
    title: "Grounded analysis",
    body: "Amazon Bedrock, through the Strands Agents SDK, separates confirmed facts from hypotheses and drafts advisory recovery steps from the evidence collected.",
  },
  {
    id: "report",
    label: "Report",
    tone: "text-accent-deep",
    title: "Structured incident report",
    body: "Root-cause hypotheses, impact, recommended actions and the full decision trail, clearly labeled Simulation or Live AWS.",
  },
] as const;

const OPTIONS = [
  "investigate_load_balancer",
  "investigate_ec2",
  "investigate_database",
  "investigate_cloudwatch_logs",
  "collect_more_evidence",
];

const FEATURES = [
  { t: "Typed tool selection", d: "A reusable decision pattern: state, typed question, option set, confidence gate." },
  { t: "Confidence-aware", d: "Low confidence never forces a guess. It escalates to more evidence or a human." },
  { t: "Read-only by design", d: "Scoped IAM policies. Recommendations are advisory and never auto-applied." },
  { t: "Simulation and Live", d: "Five realistic sample incidents, always labeled, strictly separated from live AWS." },
  { t: "Decision timeline", d: "Every step of the path from incident to report is inspectable." },
  { t: "No fabricated output", d: "If a component is unavailable, the UI says so instead of faking a result." },
];

export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<(typeof STAGES)[number]["id"]>("decider");
  const current = STAGES.find((s) => s.id === stage) ?? STAGES[1];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MM_FULL, () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-hero-line]", { yPercent: 105, duration: 1, stagger: 0.12 })
          .from("[data-hero-copy]", { autoAlpha: 0, y: 16, duration: 0.6 }, "-=0.5")
          .from("[data-hero-cta]", { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.1 }, "-=0.3")
          .from("[data-hero-preview]", { autoAlpha: 0, y: 40, duration: 0.9 }, "-=0.5")
          .from("[data-preview-step]", { autoAlpha: 0, x: -12, duration: 0.45, stagger: 0.12 }, "-=0.4");

        gsap.utils.toArray<HTMLElement>("[data-scroll]").forEach((el) => {
          gsap.from(el.querySelectorAll("[data-item]"), {
            autoAlpha: 0,
            y: 28,
            duration: 0.7,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 82%", once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="space-y-[90px] pb-[45px] pt-[67.5px] md:space-y-[135px] md:pt-[112px]">
      {/* HERO */}
      <section aria-labelledby="hero-title" className="grid items-end gap-[45px] lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h1 id="hero-title" className="h-display">
            {["From cloud chaos", "to clarity."].map((line) => (
              <span key={line} className="block overflow-hidden pb-[0.08em]">
                <span data-hero-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p data-hero-copy className="mt-[22.5px] max-w-xl text-lg text-text-dim">
            IncidentPilot investigates AWS incidents without touching anything.{" "}
            <strong className="font-semibold text-decider">Strands Decider 2B</strong> picks which diagnostic to
            run next, and <strong className="font-semibold text-bedrock">Amazon Bedrock</strong> explains the
            evidence it finds.
          </p>
          <div className="mt-[45px] flex flex-wrap gap-3">
            <Link data-hero-cta href="/decision-lab" className="btn btn-primary">
              Open Decision Lab
            </Link>
            <a data-hero-cta href={REPO} className="btn btn-ghost">
              View on GitHub
            </a>
          </div>
        </div>

        <aside
          data-hero-preview
          aria-label="Pipeline preview (layout only, no live data)"
          className="rounded-[30px] bg-surface p-[22.5px] shadow-[var(--shadow-deep)] md:rounded-[60px] md:p-[45px]"
        >
          <h2 className="t-4">The path of one incident</h2>
          <ol className="mt-[22.5px] space-y-2">
            {STAGES.map((s, i) => (
              <li
                key={s.id}
                data-preview-step
                className="flex items-center gap-4 rounded-[15px] bg-surface-2 px-4 py-3"
              >
                <span className="tabular w-5 font-heading text-xl text-text-dim">{i + 1}</span>
                <span className={`font-medium ${s.tone}`}>{s.label}</span>
              </li>
            ))}
          </ol>
          <p className="mt-[22.5px] text-sm text-text-dim">
            Layout only. The live version of this path runs in the Decision Lab.
          </p>
        </aside>
      </section>

      {/* PIPELINE */}
      <section aria-labelledby="arch" data-scroll>
        <h2 id="arch" data-item className="t-2 max-w-3xl">
          One pipeline, from alarm to report
        </h2>
        <p data-item className="mt-4 max-w-xl text-lg text-text-dim">
          Pick a stage to see what happens there.
        </p>
        <div
          data-item
          className="mt-[45px] rounded-[30px] bg-surface p-[22.5px] md:rounded-[60px] md:p-[67.5px]"
        >
          <div role="tablist" aria-label="Pipeline stages" className="flex flex-wrap gap-2">
            {STAGES.map((s) => (
              <button
                key={s.id}
                role="tab"
                id={`tab-${s.id}`}
                aria-selected={stage === s.id}
                aria-controls="stage-panel"
                onClick={() => setStage(s.id)}
                className={`min-h-11 rounded-btn px-5 text-[15px] transition-colors ${
                  stage === s.id ? "bg-ink text-bg" : "bg-surface-2 text-ink hover:bg-sage"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div id="stage-panel" role="tabpanel" aria-labelledby={`tab-${current.id}`} className="mt-[45px] min-h-40">
            <h3 className={`t-3 ${current.tone}`}>{current.title}</h3>
            <p className="mt-4 max-w-2xl text-lg text-text-dim">{current.body}</p>
            {current.id === "decider" && (
              <ul className="mt-[22.5px] flex flex-wrap gap-2" aria-label="Decision options">
                {OPTIONS.map((o) => (
                  <li key={o} className="rounded-chip bg-slate px-3 py-1.5 font-mono text-xs text-bg">
                    {o}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section aria-labelledby="features" data-scroll>
        <h2 id="features" data-item className="t-2 max-w-3xl">
          Built to be trusted at 3 a.m.
        </h2>
        <ul className="mt-[45px] grid gap-[22.5px] sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.t} data-item>
              <div className="card h-full p-[22.5px] md:p-[30px]">
                <h3 className="t-4">{f.t}</h3>
                <p className="mt-3 text-text-dim">{f.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section
        data-scroll
        className="rounded-[30px] bg-accent p-[30px] md:rounded-[60px] md:p-[90px]"
        aria-labelledby="cta"
      >
        <h2 id="cta" data-item className="t-1 max-w-3xl">
          See the decision, not just the dashboard.
        </h2>
        <p data-item className="mt-4 max-w-xl text-lg">
          Walk an incident through the Decision Lab and read exactly why a tool was chosen.
        </p>
        <div data-item className="mt-[45px] flex flex-wrap gap-3">
          <Link href="/decision-lab" className="btn bg-ink text-bg hover:bg-slate">
            Open Decision Lab
          </Link>
          <Link href="/dashboard" className="btn border border-ink text-ink hover:bg-ink/10">
            Operations dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
