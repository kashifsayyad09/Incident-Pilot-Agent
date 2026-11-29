import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import SceneBackground from "@/components/SceneBackground";
import Shell from "@/components/Shell";

export const metadata: Metadata = {
  title: "IncidentPilot AI — From Cloud Chaos to Clarity",
  description:
    "Read-only AWS incident investigation. Strands Decider 2B selects the next diagnostic tool; Amazon Bedrock explains the evidence.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-btn focus:bg-accent focus:px-5 focus:py-3 focus:text-ink"
        >
          Skip to content
        </a>
        <SceneBackground />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
