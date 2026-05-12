import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { ModeToggle } from "@/components/mode-toggle";
import { YouTubeChannelAnalyzer } from "@/components/youtube-channel-analyzer";
import { WaitlistForm } from "@/components/waitlist-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const painPoints = [
  "I don’t know what to post next",
  "I don’t know why one video worked.",
  "I’m guessing hooks and titles.",
  "My audience feels unpredictable.",
];

const howItWorks = [
  "Paste your channel",
  "AI studies your recent uploads",
  "Get a strategic snapshot",
  "Turn it into your next content move",
];

const snapshotIncludes = [
  "Strategic scorecard",
  "Growth bottleneck",
  "Replicable winning pattern",
  "Evidence signals",
  "Hook rewrites",
  "Next video ideas",
  "Shareable snapshot card",
];

const whoItsFor = [
  "YouTubers",
  "TikTok creators",
  "Shorts creators",
  "Agencies",
  "Founder-led content teams",
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.22),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.16),_transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,_rgba(255,255,255,0.02),_transparent_25%,_rgba(255,255,255,0.02))] dark:bg-[linear-gradient(to_bottom,_rgba(255,255,255,0.04),_transparent_25%,_rgba(255,255,255,0.02))]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur">
              <Sparkles className="size-5 text-violet-300" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.24em] text-muted-foreground uppercase">
                Creator Copilot
              </p>
              <p className="text-sm text-muted-foreground">
                Strategic signal for fast-moving creator businesses
              </p>
            </div>
          </div>

          <ModeToggle />
        </header>

        <section className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="max-w-4xl">
            <div className="mb-6 inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-muted-foreground backdrop-blur">
              Public validation build for creator strategy
            </div>

            <h1 className="max-w-5xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Stop guessing what your audience wants.
            </h1>

            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground sm:text-xl">
              Paste your YouTube channel and get an AI strategic snapshot of your
              hooks, audience patterns, growth bottlenecks, and next content
              moves.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="#product-demo"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 rounded-full px-7 text-sm",
                )}
              >
                Analyze your channel
                <ArrowRight className="ml-2 size-4" />
              </Link>
              <p className="text-sm text-muted-foreground">
                No account needed for the first snapshot.
              </p>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-violet-950/20 backdrop-blur-xl">
            <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Strategic read, not analytics overload
              </p>
              <div className="mt-6 space-y-4">
                {[
                  "Find the real growth bottleneck.",
                  "Spot the pattern worth repeating.",
                  "Turn the analysis into your next upload.",
                ].map((line) => (
                  <div
                    key={line}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <p className="text-base font-medium text-foreground">{line}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-4">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] px-6 py-5 text-center">
            <p className="text-sm font-medium text-foreground sm:text-base">
              Built for YouTubers, Shorts creators, TikTok creators, and
              creator-led businesses.
            </p>
          </div>
        </section>

        <section className="py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Creators do not need more analytics
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Creators do not need more analytics. They need clarity.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {painPoints.map((point) => (
              <div
                key={point}
                className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6"
              >
                <p className="text-lg font-medium leading-8 text-foreground">
                  {point}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              A fast diagnosis loop for creators who need the next move fast.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {howItWorks.map((step, index) => (
              <div
                key={step}
                className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6"
              >
                <div className="flex size-10 items-center justify-center rounded-full border border-violet-400/20 bg-violet-400/10 text-sm font-semibold text-violet-100">
                  {index + 1}
                </div>
                <p className="mt-5 text-lg font-medium leading-8 text-foreground">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="product-demo" className="py-14">
          <div className="mb-8 max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Product demo
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Paste a channel. Get a strategic snapshot.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              This is the core experience: one channel in, one sharp strategic
              read out.
            </p>
          </div>
          <YouTubeChannelAnalyzer />
        </section>

        <section className="py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              What the snapshot includes
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Enough strategic depth to change the next content decision.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {snapshotIncludes.map((item) => (
              <div
                key={item}
                className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6"
              >
                <p className="text-base font-medium leading-8 text-foreground">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Who it is for
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Built for creators and teams that need sharper content decisions.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {whoItsFor.map((item) => (
              <div
                key={item}
                className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6 text-center"
              >
                <p className="text-base font-medium text-foreground">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="waitlist" className="py-14">
          <WaitlistForm
            eyebrow="Waitlist"
            title="Join the waitlist for deeper creator intelligence."
            description="If the first snapshot feels sharp, the next layer will go deeper on pattern recognition, creator positioning, and repeatable growth strategy."
          />
        </section>

        <footer className="border-t border-white/10 py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-base font-semibold text-foreground">
                Creator Copilot
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                AI strategic intelligence for creators.
              </p>
            </div>
            <p className="max-w-md text-sm text-muted-foreground sm:text-right">
              Insights are directional and intended for strategic inspiration.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
