export const WAITLIST_CREATOR_TYPES = [
  "YouTuber",
  "TikToker",
  "Shorts creator",
  "Agency",
  "Other",
] as const;

export type WaitlistCreatorType = (typeof WAITLIST_CREATOR_TYPES)[number];

export interface WaitlistSubmission {
  email: string;
  creatorType: WaitlistCreatorType;
  channelUrl?: string;
  submittedAt: string;
}
