import { NextResponse } from "next/server";

import { AnalysisError, toAnalysisError } from "@/lib/analysis-error";
import { validateYouTubeUrl } from "@/lib/youtube-url";
import { generateStrategicSnapshot } from "@/services/openai-strategic-analysis";
import { researchYouTubeChannel } from "@/services/youtube-research";

export async function POST(request: Request) {
  try {
    let body: { url?: string };

    try {
      body = (await request.json()) as { url?: string };
    } catch {
      throw new AnalysisError(
        "BAD_REQUEST",
        "The request body could not be parsed. Send JSON with a single \"url\" field.",
        400,
      );
    }

    const url = body.url?.trim();

    if (!url) {
      throw new AnalysisError(
        "BAD_REQUEST",
        "A YouTube channel or video URL is required.",
        400,
      );
    }

    const validatedInput = validateYouTubeUrl(url);
    if (!validatedInput) {
      throw new AnalysisError(
        "INVALID_YOUTUBE_URL",
        "Paste a valid YouTube channel, handle, short, or video URL.",
        400,
      );
    }

    const research = await researchYouTubeChannel(validatedInput);
    const snapshot = await generateStrategicSnapshot({
      input: validatedInput,
      research,
    });

    return NextResponse.json({
      snapshot,
      warnings: research.warnings,
      researchMeta: {
        recentUploadCount: research.recentUploadCount,
        transcriptAttemptCount: research.transcriptAttemptCount,
        transcriptAvailableCount: research.transcriptAvailableCount,
      },
    });
  } catch (error) {
    const analysisError = toAnalysisError(error);

    return NextResponse.json(
      {
        error: analysisError.userMessage,
        code: analysisError.code,
      },
      { status: analysisError.status },
    );
  }
}
