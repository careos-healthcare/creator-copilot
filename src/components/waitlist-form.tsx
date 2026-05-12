"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { validateYouTubeUrl } from "@/lib/youtube-url";
import {
  WAITLIST_CREATOR_TYPES,
  type WaitlistCreatorType,
} from "@/types/waitlist";

type FeedbackTone = "neutral" | "success" | "error";

function emailLooksValid(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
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

export function WaitlistForm({
  eyebrow = "Join the waitlist",
  title = "Join the waitlist for deeper creator intelligence.",
  description = "Get updates when Creator Copilot expands beyond the first strategic snapshot into deeper creator diagnosis.",
  className,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  className?: string;
}) {
  const [email, setEmail] = React.useState("");
  const [creatorType, setCreatorType] =
    React.useState<WaitlistCreatorType>("YouTuber");
  const [channelUrl, setChannelUrl] = React.useState("");
  const [feedback, setFeedback] = React.useState("");
  const [feedbackTone, setFeedbackTone] =
    React.useState<FeedbackTone>("neutral");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();
    if (!emailLooksValid(trimmedEmail)) {
      setFeedbackTone("error");
      setFeedback("Enter a valid email address to join the waitlist.");
      return;
    }

    const trimmedChannelUrl = channelUrl.trim();
    if (trimmedChannelUrl && !validateYouTubeUrl(trimmedChannelUrl)) {
      setFeedbackTone("error");
      setFeedback(
        "If you include a channel URL, use a valid YouTube channel, handle, or video URL.",
      );
      return;
    }

    setSubmitting(true);
    setFeedback("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          creatorType,
          channelUrl: trimmedChannelUrl || undefined,
        }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not join the waitlist.");
      }

      setEmail("");
      setChannelUrl("");
      setFeedbackTone("success");
      setFeedback(data.message || "You’re on the waitlist.");
    } catch (error) {
      setFeedbackTone("error");
      setFeedback(
        error instanceof Error
          ? error.message
          : "Could not save the waitlist submission right now. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className={cn(
        "rounded-[1.75rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] p-6",
        className,
      )}
    >
      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {eyebrow}
      </p>
      <h3 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
        {description}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@channel.com"
            className="h-12 rounded-full border border-white/10 bg-black/20 px-5 text-sm text-foreground outline-none transition focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
          />
          <select
            value={creatorType}
            onChange={(event) =>
              setCreatorType(event.target.value as WaitlistCreatorType)
            }
            className="h-12 rounded-full border border-white/10 bg-black/20 px-5 text-sm text-foreground outline-none transition focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
          >
            {WAITLIST_CREATOR_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            value={channelUrl}
            onChange={(event) => setChannelUrl(event.target.value)}
            placeholder="Optional channel URL"
            className="h-12 flex-1 rounded-full border border-white/10 bg-black/20 px-5 text-sm text-foreground outline-none transition focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
          />
          <Button
            type="submit"
            size="lg"
            className="h-12 rounded-full px-6"
            disabled={submitting}
          >
            {submitting ? "Joining..." : "Join the waitlist"}
          </Button>
        </div>
      </form>

      {feedback ? (
        <div
          className={cn(
            "mt-4 rounded-2xl border px-4 py-3 text-sm",
            feedbackClassName(feedbackTone),
          )}
        >
          {feedback}
        </div>
      ) : null}
    </section>
  );
}
