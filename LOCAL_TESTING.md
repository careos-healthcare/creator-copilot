# Local Testing

This project now supports a real end-to-end strategic snapshot flow using:

- YouTube Data API for channel and recent video metadata
- `youtube-transcript` for captions when available
- OpenAI for the final strategic analysis

The goal of this checklist is to make the first real local test reliable and easy to debug.

## 1. Create `.env.local`

From the project root:

```bash
cp .env.example .env.local
```

If you prefer, create the file manually at:

`./.env.local`

## 2. Add `OPENAI_API_KEY`

In `.env.local`, set:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

Optional:

```bash
OPENAI_MODEL=gpt-4.1-mini
```

Keep the default model unless you have a specific reason to change it.

## 3. Add `YOUTUBE_API_KEY`

In `.env.local`, set:

```bash
YOUTUBE_API_KEY=your_youtube_data_api_key_here
```

Make sure this key has access to the YouTube Data API v3 in Google Cloud.

## 4. Run the app locally

From the project root:

```bash
npm run dev
```

Then open:

`http://localhost:3000`

If you add or change env vars while the dev server is already running, stop it and start it again.

## 5. Test one YouTube channel URL

Use a direct channel or handle URL, for example:

```text
https://www.youtube.com/@aliabdaal
```

or

```text
https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxx
```

Expected flow:

1. Paste the URL into the analyzer input.
2. Click `Analyze channel`.
3. See the loading state.
4. Receive a `Strategic Snapshot` result.

## 6. Test one YouTube video URL

Use a standard video URL, for example:

```text
https://www.youtube.com/watch?v=VIDEO_ID
```

Short URLs should also work:

```text
https://youtu.be/VIDEO_ID
```

Expected flow:

1. Paste the URL into the analyzer input.
2. Click `Analyze channel`.
3. The backend should resolve the parent channel from the video.
4. Receive a `Strategic Snapshot` for that channel.

## 7. Expected success response

When the pipeline succeeds, the app should show:

- channel title
- strongest hook pattern
- weakest pattern
- audience behaviour observations
- pacing observations
- 5 recommended future video ideas
- 3 improved hook rewrites
- one blunt strategic insight

Notes:

- Transcript coverage is best-effort.
- If transcripts are missing for some or all sampled videos, the analysis should still succeed.
- In that case, the UI should show a warning explaining that titles and descriptions were used where transcript data was unavailable.

## 8. Common failure cases

### Missing OpenAI key

Cause:

- `OPENAI_API_KEY` is missing from `.env.local`
- or the dev server was not restarted after adding it

Expected app message:

```text
The server is missing OPENAI_API_KEY. Add it to .env.local and restart dev.
```

### Missing YouTube key

Cause:

- `YOUTUBE_API_KEY` is missing from `.env.local`
- or the dev server was not restarted after adding it

Expected app message:

```text
The server is missing YOUTUBE_API_KEY. Add it to .env.local and restart dev.
```

### Invalid YouTube URL

Cause:

- the pasted URL is not a valid YouTube channel, handle, short, or video URL

Expected app message:

```text
Paste a valid YouTube channel, handle, short, or video URL.
```

or, from client-side validation before submit:

```text
Paste a valid YouTube channel, handle, or video URL so we can generate the snapshot.
```

### Transcript unavailable

Cause:

- captions are disabled
- captions are unavailable
- transcript extraction fails for sampled videos

Expected behavior:

- this should not hard-fail the entire analysis
- the snapshot should still render if titles/descriptions were available
- the UI should show a warning like:

```text
Transcript data was unavailable for the sampled videos. The snapshot used titles and descriptions only.
```

### YouTube quota / API failure

Cause:

- YouTube API quota exhausted
- API key invalid
- YouTube Data API not enabled

Expected app message:

Quota case:

```text
The YouTube Data API quota appears to be exhausted. Try again later or use a different API key.
```

Generic API failure:

```text
The YouTube Data API request failed. Check YOUTUBE_API_KEY and confirm the YouTube Data API is enabled.
```

### OpenAI JSON parsing failure

Cause:

- OpenAI returned malformed JSON
- OpenAI returned incomplete structured fields

Expected app message:

```text
OpenAI returned an unreadable analysis payload. Retry the request.
```

or:

```text
OpenAI returned incomplete analysis data for "fieldName". Retry the request.
```

## Debugging tips

- Watch the terminal running `npm run dev` for server-side errors.
- If env vars change, restart the dev server.
- Test a known public creator first before trying edge-case URLs.
- If a run succeeds but warns about transcript availability, that is expected fallback behavior, not a crash.
