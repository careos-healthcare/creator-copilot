"use client";

import * as React from "react";
import { toPng } from "html-to-image";
import {
  Download,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { WaitlistForm } from "@/components/waitlist-form";
import { validateYouTubeUrl } from "@/lib/youtube-url";
import { cn } from "@/lib/utils";
import type {
  AnalysisResearchMeta,
  ConfidenceLabel,
  StrategicSnapshot,
} from "@/types/strategic-snapshot";

type AnalyzerState = "idle" | "loading" | "success" | "error";
type FeedbackTone = "neutral" | "success" | "error";

const demoChannels = [
  {
    label: "High performer",
    name: "MrBeast",
    url: "https://www.youtube.com/@MrBeast",
  },
  {
    label: "Mid-tier operator",
    name: "Ali Abdaal",
    url: "https://www.youtube.com/@aliabdaal",
  },
  {
    label: "Smaller niche creator",
    name: "Channel Makers",
    url: "https://www.youtube.com/@ChannelMakers",
  },
] as const;

const exampleUrl = demoChannels[1].url;

const loadingStages = [
  "Analyzing hook structures...",
  "Detecting audience retention patterns...",
  "Comparing emotional pacing...",
  "Looking for repeatable winning mechanics...",
  "Turning evidence into strategic pressure points...",
] as const;

function ResultSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.12)]">
      <h3 className="text-xs font-semibold tracking-[0.22em] text-muted-foreground uppercase">
        {title}
      </h3>
      <div className="mt-4 text-sm leading-7 text-foreground/95 sm:text-base">
        {children}
      </div>
    </section>
  );
}

function DemoChannelButton({
  label,
  name,
  disabled,
  onClick,
}: {
  label: string;
  name: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-foreground">{name}</p>
    </button>
  );
}

function ScorecardMetric({
  title,
  score,
  explanation,
  accentClassName,
}: {
  title: string;
  score: number;
  explanation: string;
  accentClassName: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            {title}
          </p>
          <p className="mt-3 text-sm leading-6 text-foreground/85">{explanation}</p>
        </div>
        <div
          className={cn(
            "flex h-14 min-w-14 items-center justify-center rounded-2xl border text-lg font-semibold",
            accentClassName,
          )}
        >
          {score}
        </div>
      </div>
    </div>
  );
}

function SpotlightCard({
  eyebrow,
  title,
  body,
  confidence,
  className,
}: {
  eyebrow: string;
  title: string;
  body: string;
  confidence: ConfidenceLabel;
  className?: string;
}) {
  return (
    <section className={cn("rounded-3xl border p-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground">
          {eyebrow}
        </p>
        <ConfidenceBadge label={confidence} />
      </div>
      <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-7 text-foreground/90 sm:text-base">
        {body}
      </p>
    </section>
  );
}

function ConfidenceBadge({ label }: { label: ConfidenceLabel }) {
  const className =
    label === "High confidence"
      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
      : label === "Moderate confidence"
        ? "border-sky-400/20 bg-sky-400/10 text-sky-100"
        : "border-fuchsia-400/20 bg-fuchsia-400/10 text-fuchsia-100";

  return (
    <span
      className={cn(
        "rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase",
        className,
      )}
    >
      {label}
    </span>
  );
}

function PremiumShareCard({
  snapshot,
  warnings,
}: {
  snapshot: StrategicSnapshot;
  warnings: string[];
}) {
  return (
    <div
      className="flex h-[630px] w-[1200px] flex-col justify-between overflow-hidden rounded-[40px] border border-white/10 bg-[#090b13] p-12 text-white"
      style={{
        backgroundImage:
          "radial-gradient(circle at top, rgba(124,58,237,0.28), transparent 35%), radial-gradient(circle at bottom right, rgba(59,130,246,0.18), transparent 28%)",
      }}
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2">
            <Sparkles className="size-4 text-violet-300" />
            <span className="text-sm font-medium text-white/80">
              Creator Copilot Strategic Snapshot
            </span>
          </div>
          <span className="text-sm text-white/50">
            Powered by AI strategic analysis
          </span>
        </div>

        <h2 className="mt-8 max-w-4xl text-5xl font-semibold leading-tight tracking-tight">
          {snapshot.channelTitle}
        </h2>

        <p className="mt-4 max-w-4xl text-2xl leading-10 text-white/78">
          {snapshot.bluntStrategicInsight}
        </p>

        <div className="mt-8 grid grid-cols-5 gap-4">
          <ScorePill
            title="Hook"
            score={snapshot.strategicScorecard.hookStrength.score}
          />
          <ScorePill
            title="Audience"
            score={snapshot.strategicScorecard.audienceClarity.score}
          />
          <ScorePill
            title="Focus"
            score={snapshot.strategicScorecard.contentFocus.score}
          />
          <ScorePill
            title="Retention"
            score={snapshot.strategicScorecard.retentionRisk.score}
          />
          <ScorePill
            title="Viral"
            score={snapshot.strategicScorecard.viralPotential.score}
          />
        </div>
      </div>

      <div className="grid grid-cols-[1.1fr_0.9fr] gap-6">
        <div className="rounded-[28px] border border-amber-400/20 bg-amber-400/10 p-6">
          <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
            Most Likely Growth Bottleneck
          </p>
          <p className="mt-3 text-2xl leading-9 text-white/92">
            {snapshot.mostLikelyGrowthBottleneck}
          </p>
        </div>

        <div className="rounded-[28px] border border-emerald-400/20 bg-emerald-400/10 p-6">
          <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
            Most Replicable Winning Pattern
          </p>
          <p className="mt-3 text-2xl leading-9 text-white/92">
            {snapshot.mostReplicableWinningPattern}
          </p>
        </div>
      </div>

      <div className="flex items-end justify-between text-sm text-white/50">
        <span>{warnings[0] ?? "Built from titles, descriptions, and transcripts where available."}</span>
        <span>creator-copilot</span>
      </div>
    </div>
  );
}

function ScorePill({ title, score }: { title: string; score: number }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
      <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
        {title}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{score}/10</p>
    </div>
  );
}

function feedbackClassName(tone: FeedbackTone) {
  if (tone === "success") {
    return "border-emerald-400/20 bg-emerald-400/10 text-emerald-100";
  }

  if (tone === "error") {
    return "border-amber-500/20 bg-amber-500/10 text-amber-100";
  }

  return "border-white/10 bg-white/[0.04] text-muted-foreground";
}

function downloadDataUrl(dataUrl: string, fileName: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  link.click();
}

function fileSafeName(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function YouTubeChannelAnalyzer() {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const shareCardRef = React.useRef<HTMLDivElement>(null);
  const [url, setUrl] = React.useState<string>(exampleUrl);
  const [status, setStatus] = React.useState<AnalyzerState>("idle");
  const [error, setError] = React.useState("");
  const [warnings, setWarnings] = React.useState<string[]>([]);
  const [snapshot, setSnapshot] = React.useState<StrategicSnapshot | null>(null);
  const [researchMeta, setResearchMeta] =
    React.useState<AnalysisResearchMeta | null>(null);
  const [shareFeedback, setShareFeedback] = React.useState("");
  const [shareFeedbackTone, setShareFeedbackTone] =
    React.useState<FeedbackTone>("neutral");
  const [loadingStageIndex, setLoadingStageIndex] = React.useState(0);

  React.useEffect(() => {
    if (status !== "loading") {
      setLoadingStageIndex(0);
      return;
    }

    const interval = window.setInterval(() => {
      setLoadingStageIndex((current) => (current + 1) % loadingStages.length);
    }, 1400);

    return () => window.clearInterval(interval);
  }, [status]);

  const runAnalysis = React.useCallback(async (rawUrl: string) => {
    const validated = validateYouTubeUrl(rawUrl);
    if (!validated) {
      setStatus("error");
      setError(
        "Paste a valid YouTube channel, handle, or video URL so we can generate the snapshot.",
      );
      setWarnings([]);
      setSnapshot(null);
      setResearchMeta(null);
      return;
    }

    setStatus("loading");
    setError("");
    setWarnings([]);
    setSnapshot(null);
    setResearchMeta(null);
    setShareFeedback("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: validated.url,
        }),
      });

      let data: {
        error?: string;
        code?: string;
        snapshot?: StrategicSnapshot;
        warnings?: string[];
        researchMeta?: AnalysisResearchMeta;
      };

      try {
        data = (await response.json()) as {
          error?: string;
          code?: string;
          snapshot?: StrategicSnapshot;
          warnings?: string[];
          researchMeta?: AnalysisResearchMeta;
        };
      } catch {
        throw new Error(
          "The server returned an unreadable response. Check the dev server logs and retry.",
        );
      }

      if (!response.ok || !data.snapshot) {
        throw new Error(
          data.error || "The analysis route did not return a usable snapshot.",
        );
      }

      setWarnings(data.warnings ?? []);
      setResearchMeta(data.researchMeta ?? null);
      setSnapshot(data.snapshot);
      setStatus("success");
    } catch (submitError) {
      setWarnings([]);
      setResearchMeta(null);
      setStatus("error");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while analyzing the channel.",
      );
    }
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runAnalysis(url);
  }

  function handleDemoAnalyze(demoUrl: string) {
    setUrl(demoUrl);
    void runAnalysis(demoUrl);
  }

  function handleReset() {
    setUrl("");
    setStatus("idle");
    setError("");
    setWarnings([]);
    setSnapshot(null);
    setResearchMeta(null);
    setShareFeedback("");

    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  async function handleShareSnapshot() {
    if (!snapshot || !shareCardRef.current) {
      return;
    }

    setShareFeedbackTone("neutral");
    setShareFeedback("Generating share image...");

    try {
      const dataUrl = await toPng(shareCardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });

      downloadDataUrl(
        dataUrl,
        `${fileSafeName(snapshot.channelTitle)}-creator-copilot-snapshot.png`,
      );
      setShareFeedbackTone("success");
      setShareFeedback("Share image downloaded. Ready for X or LinkedIn.");
    } catch {
      setShareFeedbackTone("error");
      setShareFeedback(
        "Could not generate the share image. Try again after the snapshot fully renders.",
      );
    }
  }

  const hasResult = status === "success" && snapshot;

  return (
    <div
      id="analyzer"
      className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur-xl"
    >
      <div className="rounded-[1.5rem] border border-white/10 bg-background/80 p-6 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-200">
              YouTube Channel Analyzer v1
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
              Paste a channel. Get strategic clarity.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Real YouTube evidence in, one useful strategic snapshot out. Still
              no auth, no dashboard, and no product sprawl.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="youtube-url">
              YouTube URL
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                id="youtube-url"
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://www.youtube.com/@yourchannel"
                className="h-12 w-full rounded-full border border-white/10 bg-black/20 pl-11 pr-4 text-sm text-foreground outline-none transition focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 min-w-[168px] rounded-full bg-foreground px-6 text-background hover:bg-foreground/90"
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Thinking
                </>
              ) : (
                "Analyze channel"
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Accepts YouTube channel, handle, and video URLs.
          </p>

          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Try an instant demo
            </p>
            <div className="flex flex-wrap gap-3">
              {demoChannels.map((demo) => (
                <DemoChannelButton
                  key={demo.url}
                  label={demo.label}
                  name={demo.name}
                  disabled={status === "loading"}
                  onClick={() => handleDemoAnalyze(demo.url)}
                />
              ))}
            </div>
          </div>

          {status === "error" ? (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              <p>{error}</p>
            </div>
          ) : null}
        </form>

        <div className="mt-8">
          {status === "loading" ? (
            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                {loadingStages[loadingStageIndex]}
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {loadingStages.map((stage, index) => {
                  const isActive = index === loadingStageIndex;
                  const isComplete = index < loadingStageIndex;

                  return (
                    <div
                      key={stage}
                      className={cn(
                        "rounded-2xl border p-4 transition",
                        isActive
                          ? "border-violet-400/20 bg-violet-400/10"
                          : "border-white/10 bg-white/[0.03]",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "size-2 rounded-full",
                            isActive || isComplete
                              ? "bg-violet-300"
                              : "bg-white/20",
                          )}
                        />
                        <p
                          className={cn(
                            "text-sm",
                            isActive || isComplete
                              ? "text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {stage}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {hasResult ? (
            <div className="space-y-6">
              <div className="rounded-[1.75rem] border border-violet-400/15 bg-[linear-gradient(135deg,rgba(124,58,237,0.14),rgba(59,130,246,0.08))] p-6">
                <p className="text-xs font-semibold tracking-[0.22em] text-violet-200 uppercase">
                  Strategic Snapshot
                </p>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  This is what is actually going on with {snapshot.channelTitle}.
                </h3>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-foreground/80 sm:text-base">
                  Generated from recent titles, descriptions, and transcripts
                  where available, then turned into one opinionated strategic
                  read designed to feel specific, useful, and uncomfortably true.
                </p>

                {researchMeta ? (
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-foreground/80">
                      Based on {researchMeta.recentUploadCount} recent uploads
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-foreground/80">
                      {researchMeta.transcriptAvailableCount > 0
                        ? `Transcript patterns detected in ${researchMeta.transcriptAvailableCount}/${researchMeta.transcriptAttemptCount} sampled videos`
                        : "Transcript coverage unavailable in sampled videos"}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-foreground/80">
                      Titles and descriptions analyzed
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  onClick={handleShareSnapshot}
                  size="lg"
                  className="h-11 rounded-full bg-white px-6 text-black hover:bg-white/90"
                >
                  <Download className="mr-2 size-4" />
                  Share Snapshot
                </Button>
                <Button
                  type="button"
                  onClick={handleReset}
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-full border-white/10 bg-white/[0.03] px-6"
                >
                  <RotateCcw className="mr-2 size-4" />
                  Analyze Another Channel
                </Button>
              </div>

              {shareFeedback ? (
                <div
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-sm",
                    feedbackClassName(shareFeedbackTone),
                  )}
                >
                  {shareFeedback}
                </div>
              ) : null}

              {warnings.length > 0 ? (
                <div className="space-y-3">
                  {warnings.map((warning) => (
                    <div
                      key={warning}
                      className="flex items-start gap-3 rounded-2xl border border-sky-400/20 bg-sky-400/10 p-4 text-sm text-sky-100"
                    >
                      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                      <p>{warning}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              <section className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6">
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Strategic Scorecard
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                      The fast read
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Scores out of 10
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                  <ScorecardMetric
                    title="Hook Strength"
                    score={snapshot.strategicScorecard.hookStrength.score}
                    explanation={snapshot.strategicScorecard.hookStrength.explanation}
                    accentClassName="border-violet-400/20 bg-violet-400/10 text-violet-100"
                  />
                  <ScorecardMetric
                    title="Audience Clarity"
                    score={snapshot.strategicScorecard.audienceClarity.score}
                    explanation={snapshot.strategicScorecard.audienceClarity.explanation}
                    accentClassName="border-sky-400/20 bg-sky-400/10 text-sky-100"
                  />
                  <ScorecardMetric
                    title="Content Focus"
                    score={snapshot.strategicScorecard.contentFocus.score}
                    explanation={snapshot.strategicScorecard.contentFocus.explanation}
                    accentClassName="border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
                  />
                  <ScorecardMetric
                    title="Retention Risk"
                    score={snapshot.strategicScorecard.retentionRisk.score}
                    explanation={snapshot.strategicScorecard.retentionRisk.explanation}
                    accentClassName="border-amber-400/20 bg-amber-400/10 text-amber-100"
                  />
                  <ScorecardMetric
                    title="Viral Potential"
                    score={snapshot.strategicScorecard.viralPotential.score}
                    explanation={snapshot.strategicScorecard.viralPotential.explanation}
                    accentClassName="border-fuchsia-400/20 bg-fuchsia-400/10 text-fuchsia-100"
                  />
                </div>
              </section>

              <div className="grid gap-5 lg:grid-cols-2">
                <SpotlightCard
                  eyebrow="Most Likely Growth Bottleneck"
                  title="The main thing slowing this channel down"
                  body={snapshot.mostLikelyGrowthBottleneck}
                  confidence={snapshot.mostLikelyGrowthBottleneckConfidence}
                  className="border-amber-400/15 bg-amber-400/10"
                />

                <SpotlightCard
                  eyebrow="Most Replicable Winning Pattern"
                  title="The pattern worth deliberately repeating"
                  body={snapshot.mostReplicableWinningPattern}
                  confidence={snapshot.mostReplicableWinningPatternConfidence}
                  className="border-emerald-400/15 bg-emerald-400/10"
                />
              </div>

              <ResultSection title="Evidence Signals">
                <div className="space-y-4">
                  {snapshot.evidenceSignals.map((signal) => (
                    <div
                      key={`${signal.signal}-${signal.reference}`}
                      className="rounded-2xl border border-white/10 bg-black/20 p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-base font-medium text-foreground">
                          {signal.signal}
                        </p>
                        <ConfidenceBadge label={signal.confidence} />
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {signal.reference}
                      </p>
                    </div>
                  ))}
                </div>
              </ResultSection>

              <ResultSection title="Strongest hook pattern">
                <p>{snapshot.strongestHookPattern}</p>
              </ResultSection>

              <ResultSection title="Weakest pattern">
                <p>{snapshot.weakestPattern}</p>
              </ResultSection>

              <ResultSection title="Audience behaviour observations">
                <p>{snapshot.audienceBehaviourObservations}</p>
              </ResultSection>

              <ResultSection title="Pacing observations">
                <p>{snapshot.pacingObservations}</p>
              </ResultSection>

              <ResultSection title="5 recommended future video ideas">
                <ul className="space-y-3">
                  {snapshot.recommendedFutureVideoIdeas.map((idea) => (
                    <li key={idea} className="flex gap-3">
                      <span className="mt-2 size-1.5 rounded-full bg-violet-300" />
                      <span>{idea}</span>
                    </li>
                  ))}
                </ul>
              </ResultSection>

              <ResultSection title="3 improved hook rewrites">
                <ul className="space-y-3">
                  {snapshot.improvedHookRewrites.map((hook) => (
                    <li
                      key={hook}
                      className="rounded-2xl border border-white/10 bg-black/20 px-4 py-4 text-foreground"
                    >
                      {hook}
                    </li>
                  ))}
                </ul>
              </ResultSection>

              <ResultSection title="One blunt strategic insight">
                <p className="text-lg font-medium leading-8 text-orange-100">
                  {snapshot.bluntStrategicInsight}
                </p>
              </ResultSection>

              <WaitlistForm
                eyebrow="Want deeper creator intelligence?"
                title="Join the waitlist."
                description="If this snapshot hit a nerve, the next layer is deeper pattern recognition, sharper packaging diagnosis, and stronger strategic direction."
              />

              <p className="text-center text-xs tracking-[0.18em] text-muted-foreground uppercase">
                Powered by AI strategic analysis
              </p>
              <p className="text-center text-xs text-muted-foreground/80">
                Insights are directional and intended for strategic inspiration.
              </p>
            </div>
          ) : null}

          {status === "idle" ? (
            <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-white/[0.03] p-6">
              <p className="text-sm font-medium text-foreground">
                What appears after analysis
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                A clear snapshot of what is working, what is weak, what the
                audience probably wants next, and where the creator is drifting.
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {snapshot ? (
        <div className="fixed left-[-200vw] top-0">
          <div ref={shareCardRef}>
            <PremiumShareCard snapshot={snapshot} warnings={warnings} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
