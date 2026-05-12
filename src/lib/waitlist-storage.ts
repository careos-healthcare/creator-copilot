import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type { WaitlistSubmission } from "@/types/waitlist";

function getWaitlistFilePath() {
  if (process.env.NODE_ENV === "development") {
    return path.join(process.cwd(), "data", "waitlist-submissions.local.json");
  }

  return path.join(tmpdir(), "creator-copilot-waitlist-submissions.json");
}

async function ensureWaitlistFile() {
  const filePath = getWaitlistFilePath();
  await mkdir(path.dirname(filePath), { recursive: true });

  try {
    await readFile(filePath, "utf8");
  } catch {
    await writeFile(filePath, "[]", "utf8");
  }

  return filePath;
}

async function readWaitlistFile(): Promise<WaitlistSubmission[]> {
  const filePath = await ensureWaitlistFile();
  const raw = await readFile(filePath, "utf8");

  try {
    const parsed = JSON.parse(raw) as WaitlistSubmission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveWaitlistSubmission(submission: WaitlistSubmission) {
  const filePath = await ensureWaitlistFile();
  const existing = await readWaitlistFile();
  const normalizedEmail = submission.email.toLowerCase();

  const next = existing.filter(
    (entry) => entry.email.toLowerCase() !== normalizedEmail,
  );
  next.unshift({
    ...submission,
    email: normalizedEmail,
  });

  await writeFile(filePath, JSON.stringify(next, null, 2), "utf8");

  return {
    count: next.length,
    filePath,
  };
}
