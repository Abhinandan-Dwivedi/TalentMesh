import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  Clock,
  Crown,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Subscriptions Coming Soon | TalentMesh",
  description:
    "TalentMesh Pro subscriptions are currently under development and will be available soon.",
};

interface UpcomingFeature {
  title: string;
  description: string;
  icon: typeof Zap;
}

const UPCOMING_FEATURES: UpcomingFeature[] = [
  {
    title: "Priority Placement",
    description: "Surface your profile first on high-demand recruiter shortlists.",
    icon: Zap,
  },
  {
    title: "Deep AI Resume Audits",
    description: "Unlimited ATS diagnostics and tailored role-fit recommendations.",
    icon: Sparkles,
  },
  {
    title: "Verified Pro Badge",
    description: "Signal readiness and unlock direct employer visibility metrics.",
    icon: ShieldCheck,
  },
];

export default function SubscriptionPage() {
  return (
    <main className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8 bg-background">
      {/* Subtle ambient backdrop & glacial grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-112 w-2xl rounded-full bg-sky-500/10 dark:bg-sky-400/10 blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-blue-600/10 dark:bg-blue-500/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <section className="relative z-10 w-full max-w-2xl">
        <Card className="relative overflow-hidden border border-border/70 bg-card/85 backdrop-blur-xl shadow-2xl rounded-2xl p-0">
          {/* Top specular accent line */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-linear-to-r from-transparent via-sky-500/60 to-transparent"
          />

          <div className="p-6 sm:p-10 md:p-12 space-y-8">
            {/* Status Pill & Emblem */}
            <div className="flex flex-col items-center text-center space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-widest uppercase text-sky-700 dark:text-sky-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500" />
                </span>
                Feature Not Live Yet
              </div>

              {/* Layered premium icon */}
              <div className="relative">
                <div className="absolute -inset-3 rounded-3xl bg-sky-500/15 blur-xl" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-border/80 bg-linear-to-b from-secondary to-background shadow-inner">
                  <Crown className="h-9 w-9 text-foreground/90 stroke-[1.75]" />
                  <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-background shadow-md">
                    <Lock className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                  </span>
                </div>
              </div>

              {/* Cold, crisp apology & clear status */}
              <div className="space-y-3 max-w-lg">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                  Sorry, Subscriptions Aren&apos;t Open Yet.
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                  We haven&apos;t added this feature yet, and we apologize for
                  the wait. Subscriptions are still in active development and
                  will be completed soon—no plans or charges are active right
                  now.
                </p>
              </div>
            </div>

            {/* Cold status strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border/70 bg-secondary/50 px-4 py-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2 font-medium text-foreground/85">
                <Clock className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Status: Under Construction — Launching Soon</span>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-wider opacity-75">
                TalentMesh Pro · v1.0
              </span>
            </div>

            {/* Upcoming Capabilities Preview */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center sm:text-left">
                What&apos;s being finalized
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {UPCOMING_FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={feature.title}
                      className="group rounded-xl border border-border/60 bg-background/60 p-4 transition-colors hover:border-sky-500/40"
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-foreground/80">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          Soon
                        </span>
                      </div>
                      <h2 className="text-sm font-semibold text-foreground">
                        {feature.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Primary Navigation Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto h-11 px-7 gap-2 font-medium shadow-md group"
              >
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  Go Back to Home
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto h-11 px-6 gap-2 font-medium"
              >
                <Link href="/jobs">
                  <Briefcase className="h-4 w-4" />
                  Browse Jobs
                </Link>
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </main>
  );
}
