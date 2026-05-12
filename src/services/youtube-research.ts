import "server-only";

import { fetchTranscript } from "youtube-transcript";

import { AnalysisError } from "@/lib/analysis-error";
import {
  extractChannelHint,
  extractVideoIdFromUrl,
} from "@/lib/youtube-url";
import type { ValidatedYouTubeInput } from "@/types/strategic-snapshot";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";
const MAX_RECENT_VIDEOS = 6;
const MAX_TRANSCRIPTS = 4;
const MAX_TRANSCRIPT_CHARS = 3000;
const MAX_DESCRIPTION_CHARS = 1200;

interface ChannelResearchVideo {
  id: string;
  title: string;
  description: string;
  transcript?: string;
}

export interface ChannelResearchPayload {
  channelTitle: string;
  recentVideos: ChannelResearchVideo[];
  warnings: string[];
  recentUploadCount: number;
  transcriptAttemptCount: number;
  transcriptAvailableCount: number;
}

interface YouTubeApiListResponse<T> {
  items: T[];
}

interface YouTubeChannelItem {
  id: string;
  snippet: {
    title: string;
  };
}

interface YouTubeSearchItem {
  id: {
    videoId?: string;
    channelId?: string;
  };
}

interface YouTubeVideoItem {
  id: string;
  snippet: {
    title: string;
    description: string;
    channelId: string;
    channelTitle: string;
  };
}

function requiredYouTubeApiKey() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new AnalysisError(
      "MISSING_YOUTUBE_KEY",
      "The server is missing YOUTUBE_API_KEY. Add it to .env.local and restart dev.",
      500,
    );
  }

  return apiKey;
}

async function youtubeFetch<T>(
  path: string,
  params: Record<string, string>,
) {
  const apiKey = requiredYouTubeApiKey();
  const searchParams = new URLSearchParams({ ...params, key: apiKey });
  const response = await fetch(
    `${YOUTUBE_API_BASE}/${path}?${searchParams.toString()}`,
    {
      next: { revalidate: 0 },
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    const lowerDetail = detail.toLowerCase();

    if (
      response.status === 403 &&
      (lowerDetail.includes("quota") || lowerDetail.includes("daily limit"))
    ) {
      throw new AnalysisError(
        "YOUTUBE_QUOTA_EXCEEDED",
        "The YouTube Data API quota appears to be exhausted. Try again later or use a different API key.",
        502,
        detail,
      );
    }

    throw new AnalysisError(
      "YOUTUBE_API_FAILURE",
      "The YouTube Data API request failed. Check YOUTUBE_API_KEY and confirm the YouTube Data API is enabled.",
      502,
      detail,
    );
  }

  return (await response.json()) as T;
}

function trimText(text: string, maxChars: number) {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trim()}...`;
}

async function fetchChannelById(channelId: string) {
  const data = await youtubeFetch<YouTubeApiListResponse<YouTubeChannelItem>>(
    "channels",
    {
      part: "snippet",
      id: channelId,
      maxResults: "1",
    },
  );

  const channel = data.items[0];
  if (!channel) {
    throw new AnalysisError(
      "INVALID_YOUTUBE_URL",
      "We could not resolve a channel from that YouTube URL. Try a direct channel, handle, or video URL.",
      400,
    );
  }

  return channel;
}

async function resolveChannelFromVideo(videoId: string) {
  const data = await youtubeFetch<YouTubeApiListResponse<YouTubeVideoItem>>(
    "videos",
    {
      part: "snippet",
      id: videoId,
      maxResults: "1",
    },
  );

  const video = data.items[0];
  if (!video) {
    throw new AnalysisError(
      "INVALID_YOUTUBE_URL",
      "We could not resolve that YouTube video. Try another video or a direct channel URL.",
      400,
    );
  }

  return {
    channelId: video.snippet.channelId,
    channelTitle: video.snippet.channelTitle,
  };
}

async function searchChannelId(query: string) {
  const data = await youtubeFetch<YouTubeApiListResponse<YouTubeSearchItem>>(
    "search",
    {
      part: "snippet",
      q: query,
      type: "channel",
      maxResults: "1",
    },
  );

  const channelId = data.items[0]?.id.channelId;
  if (!channelId) {
    throw new AnalysisError(
      "INVALID_YOUTUBE_URL",
      "We could not find a matching YouTube channel from that URL.",
      400,
    );
  }

  return channelId;
}

async function resolveChannelId(input: ValidatedYouTubeInput) {
  const url = new URL(input.url);
  const parts = url.pathname.split("/").filter(Boolean);

  if (input.kind === "video" || input.kind === "short") {
    const videoId = extractVideoIdFromUrl(input.url);
    if (!videoId) {
      throw new AnalysisError(
        "INVALID_YOUTUBE_URL",
        "That YouTube video URL could not be parsed. Try a standard watch, short, or youtu.be link.",
        400,
      );
    }

    return resolveChannelFromVideo(videoId);
  }

  if (input.kind === "handle") {
    const handle = extractChannelHint(input);
    if (!handle) {
      throw new AnalysisError(
        "INVALID_YOUTUBE_URL",
        "That YouTube handle URL could not be parsed. Try a direct @handle URL.",
        400,
      );
    }

    try {
      const data = await youtubeFetch<YouTubeApiListResponse<YouTubeChannelItem>>(
        "channels",
        {
          part: "snippet",
          forHandle: handle,
          maxResults: "1",
        },
      );

      const channel = data.items[0];
      if (channel) {
        return {
          channelId: channel.id,
          channelTitle: channel.snippet.title,
        };
      }
    } catch {
      // Fall through to search-based resolution.
    }

    const channelId = await searchChannelId(handle);
    const channel = await fetchChannelById(channelId);
    return { channelId: channel.id, channelTitle: channel.snippet.title };
  }

  if (parts[0] === "channel" && parts[1]) {
    const channel = await fetchChannelById(parts[1]);
    return { channelId: channel.id, channelTitle: channel.snippet.title };
  }

  if (parts[0] === "user" && parts[1]) {
    const data = await youtubeFetch<YouTubeApiListResponse<YouTubeChannelItem>>(
      "channels",
      {
        part: "snippet",
        forUsername: parts[1],
        maxResults: "1",
      },
    );

    const channel = data.items[0];
    if (channel) {
      return { channelId: channel.id, channelTitle: channel.snippet.title };
    }
  }

  const hint = extractChannelHint(input);
  if (!hint) {
    throw new AnalysisError(
      "INVALID_YOUTUBE_URL",
      "We could not resolve that YouTube channel from the provided URL.",
      400,
    );
  }

  const channelId = await searchChannelId(hint);
  const channel = await fetchChannelById(channelId);
  return { channelId: channel.id, channelTitle: channel.snippet.title };
}

async function fetchRecentVideoDetails(channelId: string) {
  const searchData = await youtubeFetch<YouTubeApiListResponse<YouTubeSearchItem>>(
    "search",
    {
      part: "snippet",
      channelId,
      type: "video",
      order: "date",
      maxResults: String(MAX_RECENT_VIDEOS),
    },
  );

  const videoIds = searchData.items
    .map((item) => item.id.videoId)
    .filter((value): value is string => Boolean(value));

  if (videoIds.length === 0) {
    throw new AnalysisError(
      "YOUTUBE_API_FAILURE",
      "We found the channel, but could not fetch recent videos for it.",
      502,
    );
  }

  const videosData = await youtubeFetch<YouTubeApiListResponse<YouTubeVideoItem>>(
    "videos",
    {
      part: "snippet",
      id: videoIds.join(","),
      maxResults: String(videoIds.length),
    },
  );

  return videosData.items;
}

async function fetchVideoTranscript(videoId: string) {
  try {
    const transcript = await fetchTranscript(videoId);
    const merged = transcript.map((entry) => entry.text.trim()).join(" ");
    if (!merged) {
      return undefined;
    }

    return trimText(merged, MAX_TRANSCRIPT_CHARS);
  } catch {
    return undefined;
  }
}

export async function researchYouTubeChannel(
  input: ValidatedYouTubeInput,
): Promise<ChannelResearchPayload> {
  const { channelId, channelTitle } = await resolveChannelId(input);
  const recentVideos = await fetchRecentVideoDetails(channelId);

  const transcriptMap = new Map<string, string | undefined>();

  await Promise.all(
    recentVideos.slice(0, MAX_TRANSCRIPTS).map(async (video) => {
      transcriptMap.set(video.id, await fetchVideoTranscript(video.id));
    }),
  );

  const transcriptAttemptCount = Math.min(recentVideos.length, MAX_TRANSCRIPTS);
  const transcriptAvailableCount = recentVideos
    .slice(0, MAX_TRANSCRIPTS)
    .filter((video) => Boolean(transcriptMap.get(video.id)))
    .length;
  const transcriptUnavailableCount =
    transcriptAttemptCount - transcriptAvailableCount;

  const warnings: string[] = [];
  if (transcriptAttemptCount > 0 && transcriptUnavailableCount > 0) {
    if (transcriptAvailableCount === 0) {
      warnings.push(
        "Transcript data was unavailable for the sampled videos. The snapshot used titles and descriptions only.",
      );
    } else {
      warnings.push(
        `Transcript data was unavailable for ${transcriptUnavailableCount} sampled video${transcriptUnavailableCount === 1 ? "" : "s"}. The snapshot used the transcript coverage that was available.`,
      );
    }
  }

  return {
    channelTitle,
    warnings,
    recentUploadCount: recentVideos.length,
    transcriptAttemptCount,
    transcriptAvailableCount,
    recentVideos: recentVideos.map((video) => ({
      id: video.id,
      title: video.snippet.title,
      description: trimText(video.snippet.description ?? "", MAX_DESCRIPTION_CHARS),
      transcript: transcriptMap.get(video.id),
    })),
  };
}
