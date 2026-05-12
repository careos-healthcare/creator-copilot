export type AnalysisErrorCode =
  | "BAD_REQUEST"
  | "INVALID_YOUTUBE_URL"
  | "MISSING_OPENAI_KEY"
  | "MISSING_YOUTUBE_KEY"
  | "YOUTUBE_API_FAILURE"
  | "YOUTUBE_QUOTA_EXCEEDED"
  | "OPENAI_API_FAILURE"
  | "OPENAI_JSON_INVALID"
  | "INTERNAL_ERROR";

export class AnalysisError extends Error {
  constructor(
    public readonly code: AnalysisErrorCode,
    public readonly userMessage: string,
    public readonly status: number,
    message?: string,
  ) {
    super(message ?? userMessage);
    this.name = "AnalysisError";
  }
}

export function toAnalysisError(error: unknown) {
  if (error instanceof AnalysisError) {
    return error;
  }

  if (error instanceof Error) {
    return new AnalysisError(
      "INTERNAL_ERROR",
      "Something unexpected failed while generating the strategic snapshot.",
      500,
      error.message,
    );
  }

  return new AnalysisError(
    "INTERNAL_ERROR",
    "Something unexpected failed while generating the strategic snapshot.",
    500,
  );
}
