import type { ReactNode } from "react";
import type { Mode, Severity } from "@/lib/types";

export function Panel({
  title,
  meta,
  children,
  className = "",
}: {
  title?: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section data-reveal className={`card min-w-0 p-[22.5px] md:p-[30px] ${className}`}>
      {(title || meta) && (
        <header className="mb-[22.5px] flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="t-4">{title}</h2>}
          {meta}
        </header>
      )}
      {children}
    </section>
  );
}

export function ModeBadge({ mode }: { mode: Mode }) {
  const live = mode === "live";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium text-ink ${
        live ? "bg-sage" : "bg-amber"
      }`}
      aria-label={live ? "Mode: live AWS" : "Mode: simulation"}
    >
      <span aria-hidden className="h-2 w-2 rounded-full bg-ink" />
      {live ? "Live AWS" : "Simulation"}
    </span>
  );
}

const SEVERITY_STYLE: Record<Severity, { cls: string; glyph: string; label: string }> = {
  info: { cls: "bg-surface-2 text-ink", glyph: "ℹ", label: "INFO" },
  warning: { cls: "bg-amber text-ink", glyph: "▲", label: "WARNING" },
  critical: { cls: "bg-crit text-white", glyph: "✖", label: "CRITICAL" },
};

export function SeverityPill({ severity }: { severity: Severity }) {
  const s = SEVERITY_STYLE[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold ${s.cls}`}
    >
      <span aria-hidden>{s.glyph}</span>
      {s.label}
    </span>
  );
}

export function AvailabilityPill({ available }: { available: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold text-ink ${
        available ? "bg-sage" : "bg-amber"
      }`}
    >
      <span aria-hidden>{available ? "●" : "○"}</span>
      {available ? "AVAILABLE" : "UNAVAILABLE"}
    </span>
  );
}

export function UnavailableBanner({ title, reason }: { title: string; reason: string }) {
  return (
    <div role="status" className="rounded-[22.5px] border border-amber bg-amber/20 p-[22.5px]">
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-text-dim">{reason}</p>
    </div>
  );
}

export function ErrorBanner({ error }: { error: string }) {
  return (
    <div role="alert" className="rounded-[22.5px] border border-crit/60 bg-crit/10 p-[22.5px]">
      <p className="font-semibold text-crit">Request failed</p>
      <p className="mt-1 text-sm text-text-dim">{error}</p>
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p className="text-sm text-text-dim" role="status">
      {label}
    </p>
  );
}

export function PageHeader({
  title,
  description,
  right,
}: {
  title: string;
  description: string;
  right?: ReactNode;
}) {
  return (
    <div data-reveal className="mb-[45px] flex flex-wrap items-end justify-between gap-[22.5px]">
      <div>
        <h1 className="t-1">{title}</h1>
        <p className="mt-3 max-w-xl text-lg text-text-dim">{description}</p>
      </div>
      {right}
    </div>
  );
}

export function MetricCard({ label, value, caption }: { label: string; value: string; caption: string }) {
  return (
    <div data-reveal className="rounded-[22.5px] bg-surface-2 p-[22.5px]">
      <p className="text-sm text-text-dim">{label}</p>
      <p className="tabular mt-1 font-heading text-4xl tracking-tight text-text-dim" title="Not available">
        {value}
      </p>
      <p className="mt-1 text-xs text-text-faint">{caption}</p>
    </div>
  );
}

/** Confidence bar with the escalation threshold marked. `value` is null when not reported. */
export function ConfidenceMeter({ value, threshold }: { value: number | null; threshold: number }) {
  const pct = value === null ? 0 : Math.round(value * 1000) / 10;
  const meets = value !== null && value >= threshold;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="tabular font-heading text-4xl tracking-tight">{value === null ? "—" : value.toFixed(3)}</span>
        <span className={`font-mono text-xs ${meets ? "text-ok" : "text-warn"}`}>
          {value === null ? "not reported" : meets ? "✓ meets threshold" : "▲ below threshold"}
        </span>
      </div>
      <div
        role="meter"
        aria-label="Model confidence"
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={value ?? undefined}
        aria-valuetext={value === null ? "not reported" : `${value.toFixed(3)}, threshold ${threshold.toFixed(2)}`}
        className="relative mt-3 h-3 rounded-full bg-surface-2"
      >
        <div
          className={`h-full rounded-full ${meets ? "bg-ok" : "bg-amber"}`}
          style={{ width: `${pct}%` }}
        />
        <span
          aria-hidden
          className="absolute -top-1.5 h-6 w-0.5 rounded bg-ink"
          style={{ left: `${threshold * 100}%` }}
          title={`Threshold ${threshold.toFixed(2)}`}
        />
      </div>
      <p className="mt-1 text-xs text-text-faint">Marker = escalation threshold {threshold.toFixed(2)}</p>
    </div>
  );
}

/** Per-option probabilities as reported by the model; the selected option is highlighted. */
export function OptionBars({
  options,
  probabilities,
  selected,
}: {
  options: string[];
  probabilities: Record<string, number>;
  selected: string;
}) {
  return (
    <ul className="space-y-2">
      {options.map((o) => {
        const p = probabilities[o];
        const isSel = o === selected;
        return (
          <li key={o}>
            <div className="flex items-center justify-between gap-3 font-mono text-xs">
              <span className={isSel ? "text-decider" : "text-text-dim"}>
                {isSel ? "● " : "○ "}
                {o}
              </span>
              <span className="tabular text-text-dim">{p === undefined ? "—" : p.toFixed(3)}</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full ${isSel ? "bg-decider" : "bg-text-faint/40"}`}
                style={{ width: `${(p ?? 0) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
