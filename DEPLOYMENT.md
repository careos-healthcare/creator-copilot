# Deployment

This is a validation build, not a full SaaS. Keep the deployment simple.

## Deploy to Vercel

1. Push the project to a Git provider supported by Vercel.
2. In Vercel, click `Add New Project`.
3. Import the `creator-copilot` repository.
4. Leave the framework as `Next.js`.
5. Set the required environment variables before the first deploy.
6. Deploy.

## Required environment variables

Set these in Vercel Project Settings -> Environment Variables:

```bash
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
YOUTUBE_API_KEY=your_youtube_data_api_key
```

`OPENAI_MODEL` is optional if you want to keep the default, but setting it explicitly makes production easier to reason about.

## Build command

Use the default Next.js build command:

```bash
npm run build
```

## Output / runtime notes

- The app uses a Next.js route handler for `/api/analyze`
- The waitlist uses `/api/waitlist`
- Waitlist submissions are stored locally in development and in a server-safe temporary file in production
- Temporary file storage is fine for validation, but it is not durable storage

## Common deployment errors

### Missing `OPENAI_API_KEY`

Symptom:

- analysis requests fail in production

Fix:

- add `OPENAI_API_KEY` in Vercel env vars
- redeploy or trigger a new production deployment

### Missing `YOUTUBE_API_KEY`

Symptom:

- YouTube analysis fails before the model step

Fix:

- add `YOUTUBE_API_KEY` in Vercel env vars
- confirm the YouTube Data API v3 is enabled for that key

### YouTube quota exceeded

Symptom:

- analysis fails with a quota-style YouTube API message

Fix:

- wait for quota reset
- or use a different API key/project with available quota

### OpenAI model access failure

Symptom:

- build succeeds, but runtime analysis requests fail at the OpenAI step

Fix:

- confirm the API key has access to the configured model
- if needed, keep `OPENAI_MODEL=gpt-4.1-mini`

### Waitlist data not persisting reliably

Symptom:

- submissions appear to work but do not behave like durable storage

Fix:

- this is expected for a temporary validation setup on serverless infrastructure
- move to a real database only after demand is proven

## How to test production

After deployment:

1. Open the production URL.
2. Paste one known public YouTube channel URL.
3. Confirm the strategic snapshot renders.
4. Confirm the waitlist form submits successfully.
5. Test one invalid channel URL and confirm the error state is understandable.
6. Test `Share Snapshot` and confirm the image downloads correctly.
7. Test one demo channel to confirm the public demo path works immediately.

## Recommended first production test URLs

```text
https://www.youtube.com/@aliabdaal
https://www.youtube.com/@MrBeast
```

## Validation reminder

This deployment is meant to answer:

- do creators care?
- do they feel the diagnosis is accurate?
- do they share it?
- do they join the waitlist?

Only add heavier product infrastructure after those signals are real.
