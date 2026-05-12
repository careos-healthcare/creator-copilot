import "server-only";

import OpenAI from "openai";

import { AnalysisError } from "@/lib/analysis-error";
import {
  buildStrategicSnapshotUserPrompt,
  STRATEGIC_SNAPSHOT_SYSTEM_PROMPT,
} from "@/prompts/strategic-snapshot";
import type {
  ConfidenceLabel,
  EvidenceSignal,
  StrategicScore,
  StrategicScorecard,
  StrategicSnapshot,
  ValidatedYouTubeInput,
} from "@/types/strategic-snapshot";
import type { ChannelResearchPayload } from "@/services/youtube-research";

function requiredOpenAiApiKey() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new AnalysisError(
      "MISSING_OPENAI_KEY",
      "The server is missing OPENAI_API_KEY. Add it to .env.local and restart dev.",
      500,
    );
  }

  return apiKey;
}

function jsonFromCompletion(content: string) {
  const trimmed = content.trim();

  try {
    return JSON.parse(trimmed) as StrategicSnapshot;
  } catch {
    const fenced = trimmed.match(/```json\s*([\s\S]*?)```/i)?.[1];
    if (!fenced) {
      throw new AnalysisError(
        "OPENAI_JSON_INVALID",
        "OpenAI returned an unreadable analysis payload. Retry the request.",
        502,
      );
    }

    try {
      return JSON.parse(fenced) as StrategicSnapshot;
    } catch {
      throw new AnalysisError(
        "OPENAI_JSON_INVALID",
        "OpenAI returned an unreadable analysis payload. Retry the request.",
        502,
      );
    }
  }
}

function requireString(value: unknown, fieldName: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      `OpenAI returned incomplete analysis data for "${fieldName}". Retry the request.`,
      502,
    );
  }

  return value.trim();
}

function requireStringArray(value: unknown, fieldName: string, count: number) {
  if (!Array.isArray(value)) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      `OpenAI returned incomplete analysis data for "${fieldName}". Retry the request.`,
      502,
    );
  }

  const cleaned = value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim());

  if (cleaned.length < count) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      `OpenAI returned incomplete analysis data for "${fieldName}". Retry the request.`,
      502,
    );
  }

  return cleaned.slice(0, count);
}

function requireConfidenceLabel(
  value: unknown,
  fieldName: string,
): ConfidenceLabel {
  if (
    value === "High confidence" ||
    value === "Moderate confidence" ||
    value === "Experimental insight"
  ) {
    return value;
  }

  throw new AnalysisError(
    "OPENAI_JSON_INVALID",
    `OpenAI returned an invalid confidence label for "${fieldName}". Retry the request.`,
    502,
  );
}

function requireScore(value: unknown, fieldName: string): StrategicScore {
  if (
    typeof value !== "object" ||
    value === null ||
    !("score" in value) ||
    !("explanation" in value)
  ) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      `OpenAI returned incomplete analysis data for "${fieldName}". Retry the request.`,
      502,
    );
  }

  const scoreValue = (value as { score?: unknown }).score;
  const explanationValue = (value as { explanation?: unknown }).explanation;

  if (
    typeof scoreValue !== "number" ||
    Number.isNaN(scoreValue) ||
    scoreValue < 1 ||
    scoreValue > 10
  ) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      `OpenAI returned an invalid score for "${fieldName}". Retry the request.`,
      502,
    );
  }

  return {
    score: Math.round(scoreValue),
    explanation: requireString(explanationValue, `${fieldName}.explanation`),
  };
}

function requireEvidenceSignals(value: unknown): EvidenceSignal[] {
  if (!Array.isArray(value)) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      "OpenAI returned incomplete analysis data for \"evidenceSignals\". Retry the request.",
      502,
    );
  }

  const cleaned = value.map((item, index) => {
    if (typeof item !== "object" || item === null) {
      throw new AnalysisError(
        "OPENAI_JSON_INVALID",
        `OpenAI returned malformed evidence signal ${index + 1}. Retry the request.`,
        502,
      );
    }

    return {
      signal: requireString(
        (item as { signal?: unknown }).signal,
        `evidenceSignals[${index}].signal`,
      ),
      confidence: requireConfidenceLabel(
        (item as { confidence?: unknown }).confidence,
        `evidenceSignals[${index}].confidence`,
      ),
      reference: requireString(
        (item as { reference?: unknown }).reference,
        `evidenceSignals[${index}].reference`,
      ),
    } satisfies EvidenceSignal;
  });

  if (cleaned.length < 3) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      "OpenAI returned too few evidence signals. Retry the request.",
      502,
    );
  }

  return cleaned.slice(0, 3);
}

function requireScorecard(value: unknown): StrategicScorecard {
  if (typeof value !== "object" || value === null) {
    throw new AnalysisError(
      "OPENAI_JSON_INVALID",
      "OpenAI returned incomplete analysis data for \"strategicScorecard\". Retry the request.",
      502,
    );
  }

  return {
    hookStrength: requireScore(
      (value as { hookStrength?: unknown }).hookStrength,
      "strategicScorecard.hookStrength",
    ),
    audienceClarity: requireScore(
      (value as { audienceClarity?: unknown }).audienceClarity,
      "strategicScorecard.audienceClarity",
    ),
    contentFocus: requireScore(
      (value as { contentFocus?: unknown }).contentFocus,
      "strategicScorecard.contentFocus",
    ),
    retentionRisk: requireScore(
      (value as { retentionRisk?: unknown }).retentionRisk,
      "strategicScorecard.retentionRisk",
    ),
    viralPotential: requireScore(
      (value as { viralPotential?: unknown }).viralPotential,
      "strategicScorecard.viralPotential",
    ),
  };
}

function normalizeSnapshot(snapshot: StrategicSnapshot, channelTitle: string) {
  return {
    channelTitle:
      typeof snapshot.channelTitle === "string" && snapshot.channelTitle.trim()
        ? snapshot.channelTitle.trim()
        : channelTitle,
    strategicScorecard: requireScorecard(snapshot.strategicScorecard),
    mostLikelyGrowthBottleneck: requireString(
      snapshot.mostLikelyGrowthBottleneck,
      "mostLikelyGrowthBottleneck",
    ),
    mostLikelyGrowthBottleneckConfidence: requireConfidenceLabel(
      snapshot.mostLikelyGrowthBottleneckConfidence,
      "mostLikelyGrowthBottleneckConfidence",
    ),
    mostReplicableWinningPattern: requireString(
      snapshot.mostReplicableWinningPattern,
      "mostReplicableWinningPattern",
    ),
    mostReplicableWinningPatternConfidence: requireConfidenceLabel(
      snapshot.mostReplicableWinningPatternConfidence,
      "mostReplicableWinningPatternConfidence",
    ),
    evidenceSignals: requireEvidenceSignals(snapshot.evidenceSignals),
    strongestHookPattern: requireString(
      snapshot.strongestHookPattern,
      "strongestHookPattern",
    ),
    weakestPattern: requireString(snapshot.weakestPattern, "weakestPattern"),
    audienceBehaviourObservations: requireString(
      snapshot.audienceBehaviourObservations,
      "audienceBehaviourObservations",
    ),
    pacingObservations: requireString(
      snapshot.pacingObservations,
      "pacingObservations",
    ),
    recommendedFutureVideoIdeas: requireStringArray(
      snapshot.recommendedFutureVideoIdeas,
      "recommendedFutureVideoIdeas",
      5,
    ),
    improvedHookRewrites: requireStringArray(
      snapshot.improvedHookRewrites,
      "improvedHookRewrites",
      3,
    ),
    bluntStrategicInsight: requireString(
      snapshot.bluntStrategicInsight,
      "bluntStrategicInsight",
    ),
  } satisfies StrategicSnapshot;
}

export async function generateStrategicSnapshot(args: {
  input: ValidatedYouTubeInput;
  research: ChannelResearchPayload;
}) {
  const client = new OpenAI({
    apiKey: requiredOpenAiApiKey(),
  });

  let completion: Awaited<ReturnType<typeof client.chat.completions.create>>;
  try {
    completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: STRATEGIC_SNAPSHOT_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: buildStrategicSnapshotUserPrompt({
            originalUrl: args.input.url,
            channelTitle: args.research.channelTitle,
            sourceType: args.input.kind,
            recentVideos: args.research.recentVideos.map((video) => ({
              title: video.title,
              description: video.description,
              transcript: video.transcript,
            })),
          }),
        },
      ],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    throw new AnalysisError(
      "OPENAI_API_FAILURE",
      "OpenAI analysis failed. Check OPENAI_API_KEY, model access, and network connectivity, then retry.",
      502,
      message,
    );
  }

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new AnalysisError(
      "OPENAI_API_FAILURE",
      "OpenAI returned an empty analysis response. Retry the request.",
      502,
    );
  }

  return normalizeSnapshot(jsonFromCompletion(content), args.research.channelTitle);
}
