"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { MM_FULL, gsap, useGSAP } from "@/lib/motion";
import { ModeBadge } from "./ui";
import { NAV_ITEMS, isActive } from "./nav";

const REPO = "https://github.com/kashifsayyad09/Incident-Pilot-Agent";

function Logo() {
  return (
    <Link href="/" className="font-heading text-2xl tracking-[-0.04em]">
      IncidentPilot
    </Link>
  );
}

function StatusCluster() {
  const health = useApi(api.health);
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      {health.status === "ready" && <ModeBadge mode={health.data.mode} />}
      {health.status === "error" && (
        <span className="inline-flex items-center gap-2 rounded-full bg-crit px-3 py-1 text-sm font-medium text-white">
          <span aria-hidden>✖</span> API offline
        </span>
      )}
    </div>
  );
}

function Footer() {
  return (
    <footer className="mx-[16px] mb-[16px] mt-[45px] rounded-[30px] bg-ink px-[22.5px] py-[45px] text-bg md:mx-[36px] md:rounded-[60px] md:px-[67.5px]">
      <div className="mx-auto flex max-w-[1344px] flex-wrap items-end justify-between gap-[22.5px]">
        <div>
          <p className="font-heading text-4xl tracking-[-0.04em] text-lime">IncidentPilot</p>
          <p className="mt-2 max-w-sm text-bg/80">
            Read-only AWS incident investigation. Advisory output only — a person decides what to do.
          </p>
        </div>
        <p className="text-sm text-bg/80">
          Built for the AWS Strands Decider Agent Hackathon.{" "}
          <a className="text-lime underline underline-offset-4" href={REPO}>
            Source on GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}

/** Floating pill navigation (desktop). A single ink indicator slides to the active link. */
function TopNav({ pathname }: { pathname: string }) {
  const list = useRef<HTMLUListElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const active = list.current
        ?.querySelector<HTMLElement>('[aria-current="page"]')
        ?.closest<HTMLElement>("li");
      const ind = indicator.current;
      if (!ind) return;
      if (!active) {
        gsap.set(ind, { autoAlpha: 0 });
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.to(ind, {
        autoAlpha: 1,
        x: active.offsetLeft,
        width: active.offsetWidth,
        duration: reduce ? 0 : 0.45,
        ease: "power3.out",
      });
    },
    { dependencies: [pathname], scope: list },
  );

  return (
    <nav aria-label="Primary" className="hidden md:block">
      <ul
        ref={list}
        className="relative flex items-center rounded-full bg-surface p-1.5 shadow-[var(--shadow-high)]"
      >
        <span
          ref={indicator}
          aria-hidden
          className="pointer-events-none absolute bottom-1.5 left-0 top-1.5 rounded-full bg-ink opacity-0"
        />
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="relative">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-full px-[18px] text-[15px] transition-colors ${
                  active ? "text-bg" : "text-ink hover:text-accent-deep"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MobileTabs({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-full bg-surface p-1.5 shadow-[var(--shadow-high)] md:hidden"
    >
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center whitespace-nowrap rounded-full px-0.5 text-[11px] ${
              active ? "bg-ink text-bg" : "text-ink"
            }`}
          >
            {item.short}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const landing = pathname === "/";
  const root = useRef<HTMLDivElement>(null);

  // Header entrance, once per browser session.
  useGSAP(
    () => {
      let seen = false;
      try {
        seen = sessionStorage.getItem("ip-header") === "1";
        sessionStorage.setItem("ip-header", "1");
      } catch {
        /* storage unavailable */
      }
      if (seen) return;
      const mm = gsap.matchMedia();
      mm.add(MM_FULL, () => {
        gsap.from("[data-header]", { y: -24, autoAlpha: 0, duration: 0.7, ease: "power3.out" });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <header data-header className="sticky top-0 z-30 px-[16px] pt-[16px] md:px-[36px]">
        <div className="mx-auto grid max-w-[1344px] grid-cols-[1fr_auto] items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
          <Logo />
          <TopNav pathname={pathname} />
          <div className="flex justify-end">
            {landing ? (
              <Link href="/dashboard" className="btn btn-primary">
                Open dashboard
              </Link>
            ) : (
              <StatusCluster />
            )}
          </div>
        </div>
      </header>
      <main
        id="main"
        className={`mx-auto max-w-[1344px] px-[16px] md:px-[36px] ${
          landing ? "" : "pb-[112px] pt-[45px] md:pb-[22.5px]"
        }`}
      >
        {children}
      </main>
      <Footer />
      <MobileTabs pathname={pathname} />
    </div>
  );
}
