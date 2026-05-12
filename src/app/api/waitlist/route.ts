import { NextResponse } from "next/server";

import { saveWaitlistSubmission } from "@/lib/waitlist-storage";
import { validateYouTubeUrl } from "@/lib/youtube-url";
import {
  WAITLIST_CREATOR_TYPES,
  type WaitlistCreatorType,
} from "@/types/waitlist";

function emailLooksValid(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      creatorType?: string;
      channelUrl?: string;
    };

    const email = body.email?.trim().toLowerCase();
    const creatorType = body.creatorType?.trim();
    const channelUrl = body.channelUrl?.trim();

    if (!email || !emailLooksValid(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 },
      );
    }

    if (
      !creatorType ||
      !WAITLIST_CREATOR_TYPES.includes(creatorType as WaitlistCreatorType)
    ) {
      return NextResponse.json(
        { error: "Choose the creator type that fits you best." },
        { status: 400 },
      );
    }

    if (channelUrl && !validateYouTubeUrl(channelUrl)) {
      return NextResponse.json(
        {
          error:
            "If you add a channel URL, use a valid YouTube channel, handle, or video URL.",
        },
        { status: 400 },
      );
    }

    await saveWaitlistSubmission({
      email,
      creatorType: creatorType as WaitlistCreatorType,
      channelUrl: channelUrl || undefined,
      submittedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "You’re on the waitlist.",
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not save the waitlist submission right now. Try again in a moment.",
      },
      { status: 500 },
    );
  }
}
