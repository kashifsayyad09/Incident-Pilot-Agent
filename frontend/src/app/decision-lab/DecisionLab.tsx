"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { selectIncident, useDefaultSelection, useIncidentState } from "@/lib/incidentStore";
import { useReveal } from "@/lib/useReveal";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { DecisionResult } from "@/lib/types";
import {
  AvailabilityPill,
  ConfidenceMeter,
  ErrorBanner,
  OptionBars,
  Loading,
  ModeBadge,
  PageHeader,
  Panel,
  SeverityPill,
  UnavailableBanner,
} from "@/components/ui";

type RunState =
  | { status: "idle" }
  | { status: "running" }
  | { status: "unavailable"; reason: string }
  | { status: "error"; error: string }
  | { status: "done"; result: DecisionResult };

export default function DecisionLab() {
  const params = useSearchParams();
  const incidents = useApi(api.incidents);
  const decider = useApi(api.decisionStatus);
  const [run, setRun] = useState<RunState>({ status: "idle" });

  const list = useMemo(
    () => (incidents.status === "ready" ? incidents.data.incidents : []),
    [incidents],
  );
  const wanted = params.get("incident");
  useEffect(() => {
    const hit = list.find((i) => i.id === wanted);
    if (hit) selectIncident(hit);
  }, [list, wanted]);
  useDefaultSelection(list);
  const { selected } = useIncidentState();
  const selectedId = selected?.id ?? null;
  const ref = useReveal<HTMLDivElement>([incidents.status, decider.status]);

  async function trigger() {
    if (!selectedId) return;
    setRun({ status: "running" });
    const r = await api.runDecision(selectedId);
    if (r.ok) setRun({ status: "done", result: r.data });
    else if (r.status === 503) setRun({ status: "unavailable", reason: r.error });
    else setRun({ status: "error", error: r.error });
  }

  return (
    <div ref={ref}>
      <PageHeader
        title="Decision Lab"
        description="Pick an incident, then ask Strands Decider 2B which diagnostic tool to run next. Only real model output is shown."
        right={incidents.status === "ready" ? <ModeBadge mode={incidents.data.mode} /> : undefined}
      />
      <div className="grid gap-[22.5px] lg:grid-cols-12">
        <Panel title="1 · Select incident" className="lg:col-span-5">
          {incidents.status === "loading" && <Loading />}
          {incidents.status === "error" && <ErrorBanner error={incidents.error} />}
          {incidents.status === "ready" && list.length === 0 && (
            <p className="text-text-dim">{incidents.data.notice ?? "No incidents available."}</p>
          )}
          {list.length > 0 && (
            <fieldset>
              <legend className="sr-only">Incident</legend>
              <ul className="space-y-2">
                {list.map((i) => (
                  <li key={i.id}>
                    <label
                      className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-[22.5px] border p-3 ${
                        i.id === selectedId ? "border-ink bg-sage/30" : "border-border hover:bg-surface-2"
                      }`}
                    >
                      <input
                        type="radio"
                        name="incident"
                        className="mt-1 accent-ink"
                        checked={i.id === selectedId}
                        onChange={() => {
                          selectIncident(i);
                          setRun({ status: "idle" });
                        }}
                      />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{i.title}</span>
                          <SeverityPill severity={i.severity} />
                        </span>
                        <span className="mt-1 block text-sm text-text-dim">{i.summary}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}
        </Panel>

        <div className="space-y-6 lg:col-span-7">
          <Panel
            title="2 · Decider 2B"
            meta={decider.status === "ready" ? <AvailabilityPill available={decider.data.available} /> : undefined}
          >
            {decider.status === "loading" && <Loading />}
            {decider.status === "error" && <ErrorBanner error={decider.error} />}
            {decider.status === "ready" && (
              <div className="space-y-4">
                {!decider.data.available && (
                  <UnavailableBanner
                    title="Decider 2B is unavailable"
                    reason={decider.data.reason ?? "No reason reported."}
                  />
                )}
                <div>
                  <p className="text-sm text-text-dim">Typed option set</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {decider.data.options.map((o) => (
                      <li
                        key={o}
                        className="rounded-chip bg-surface-2 px-2.5 py-1 font-mono text-xs text-text-dim"
                      >
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-sm text-text-dim tabular">
                  Escalation threshold:{" "}
                  <span className="font-mono text-text">{decider.data.confidence_threshold.toFixed(2)}</span>
                </p>
                <button
                  type="button"
                  onClick={trigger}
                  disabled={!selected || run.status === "running"}
                  className="btn btn-primary"
                >
                  {run.status === "running" ? "Running…" : "Run Decider 2B inference"}
                </button>
              </div>
            )}
          </Panel>

          <Panel title="3 · Result">
            <div aria-live="polite">
              {run.status === "idle" && (
                <p className="text-text-dim">Select an incident and run inference to see the decision.</p>
              )}
              {run.status === "running" && <Loading label="Waiting for the model…" />}
              {run.status === "unavailable" && (
                <UnavailableBanner title="No decision was produced" reason={run.reason} />
              )}
              {run.status === "error" && <ErrorBanner error={run.error} />}
              {run.status === "done" && <ResultView result={run.result} />}
            </div>
          </Panel>
        </div>
        <Panel title="How the pattern works" className="lg:col-span-12">
          <ol className="grid gap-3 text-sm text-text-dim md:grid-cols-5">
            {[
              ["State", "A typed snapshot of the incident"],
              ["Question", "“Which diagnostic tool should run next?”"],
              ["Options", "Five explicit, typed choices"],
              ["Decide", "Decider 2B selects one and reports confidence"],
              ["Gate", "Below the threshold: collect evidence or ask a human"],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-[22.5px] bg-surface-2 p-3">
                <span className="font-mono text-xs text-text-faint">0{i + 1}</span>
                <p className="font-semibold text-decider">{t}</p>
                <p className="mt-1">{d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-text-faint">
            The reusable recipe ships in <code className="font-mono">backend/decision_patterns/tool_selection/</code>{" "}
            (Phase 2).
          </p>
        </Panel>
      </div>
    </div>
  );
}

const OUTCOME_UI: Record<DecisionResult["outcome"], { label: string; cls: string; glyph: string }> = {
  tool_selected: { label: "Tool selected", cls: "bg-sage text-ink", glyph: "●" },
  evidence_requested: { label: "Collect more evidence", cls: "bg-amber text-ink", glyph: "▲" },
  human_review: { label: "Human review needed", cls: "bg-crit text-white", glyph: "✖" },
};

function ResultView({ result }: { result: DecisionResult }) {
  const o = OUTCOME_UI[result.outcome];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold ${o.cls}`}
        >
          <span aria-hidden>{o.glyph}</span>
          {o.label}
        </span>
        <ModeBadge mode={result.mode} />
        {result.model && (
          <span className="font-mono text-xs text-text-faint">model: {result.model}</span>
        )}
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <Row label="Question" value={result.question} wide />
        <Row label="Selected option" value={result.selected} mono />
        <Row
          label="Decider latency"
          value={result.latency_ms === null ? "— (not reported by server)" : `${result.latency_ms.toFixed(1)} ms`}
          mono
        />
        <Row label="Round trip (API)" value={`${result.roundtrip_ms.toFixed(1)} ms`} mono />
        <Row
          label="Tool invoked"
          value={result.tool_invoked ?? "— (a bare decision runs no tool; use Investigation)"}
          mono
        />
      </dl>
      <div>
        <p className="mb-2 text-sm text-text-faint">Confidence</p>
        <ConfidenceMeter value={result.confidence} threshold={result.confidence_threshold} />
      </div>
      <p className="text-sm text-text-dim">{result.reason}</p>
      <div>
        <p className="mb-2 text-sm text-text-faint">Option probabilities (model output)</p>
        <OptionBars
          options={result.options}
          probabilities={result.probabilities}
          selected={result.selected}
        />
      </div>
      <details className="rounded-[22.5px] bg-surface-2 p-3">
        <summary className="min-h-6 cursor-pointer text-sm text-text-dim">
          Input state sent to the model
        </summary>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-text-dim">
          {result.state_text}
        </pre>
      </details>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  wide,
}: {
  label: string;
  value: string;
  mono?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-text-faint">{label}</dt>
      <dd className={mono ? "font-mono" : undefined}>{value}</dd>
    </div>
  );
}
