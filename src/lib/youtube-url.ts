import type { ValidatedYouTubeInput, YouTubeInputKind } from "@/types/strategic-snapshot";

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);

function normalizeUrl(input: string) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    return new URL(trimmed);
  } catch {
    return null;
  }
}

export function extractVideoIdFromUrl(input: string) {
  const url = normalizeUrl(input);
  if (!url) return null;

  if (url.hostname.toLowerCase().includes("youtu.be")) {
    return url.pathname.split("/").filter(Boolean)[0] ?? null;
  }

  if (url.pathname.startsWith("/watch")) {
    return url.searchParams.get("v");
  }

  if (url.pathname.startsWith("/shorts/")) {
    return url.pathname.split("/").filter(Boolean)[1] ?? null;
  }

  return null;
}

export function extractChannelHint(input: ValidatedYouTubeInput) {
  const url = normalizeUrl(input.url);
  if (!url) return null;

  const parts = url.pathname.split("/").filter(Boolean);

  if (input.kind === "handle") {
    return parts[0]?.replace(/^@/, "") ?? null;
  }

  if (input.kind === "channel" || input.kind === "custom") {
    return parts[1] ?? null;
  }

  if (input.kind === "video" || input.kind === "short") {
    return extractVideoIdFromUrl(input.url);
  }

  return parts[1] ?? null;
}

function buildLabel(kind: YouTubeInputKind, path: string, searchParams: URLSearchParams) {
  if (kind === "video") {
    return searchParams.get("v") ?? "video";
  }

  if (kind === "short") {
    return path.split("/").filter(Boolean).pop() ?? "short";
  }

  return path.replace(/^\/+/, "") || "channel";
}

export function validateYouTubeUrl(input: string): ValidatedYouTubeInput | null {
  const url = normalizeUrl(input);
  if (!url || !YOUTUBE_HOSTS.has(url.hostname.toLowerCase())) {
    return null;
  }

  const path = url.pathname;
  let kind: YouTubeInputKind | null = null;

  if (url.hostname.toLowerCase().includes("youtu.be") && path.length > 1) {
    kind = "video";
  } else if (path.startsWith("/@")) {
    kind = "handle";
  } else if (path.startsWith("/channel/") || path.startsWith("/user/")) {
    kind = "channel";
  } else if (path.startsWith("/c/")) {
    kind = "custom";
  } else if (path.startsWith("/watch") && url.searchParams.get("v")) {
    kind = "video";
  } else if (path.startsWith("/shorts/")) {
    kind = "short";
  }

  if (!kind) {
    return null;
  }

  return {
    kind,
    raw: input.trim(),
    url: url.toString(),
    label: buildLabel(kind, path, url.searchParams),
  };
}
