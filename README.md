# AI Chat — GapGPT

A local ChatGPT-style coding assistant using Node.js, Express, vanilla JavaScript and the GapGPT Responses API. Supports Markdown rendering, syntax highlighting, code and response copying, drag-and-drop attachments, ZIP and RAR text extraction, and direct image inputs when a compatible vision model is explicitly configured.

## Setup

Use Node.js 24 LTS. Copy `.env.example` to `.env`, set your authorized API key locally, then run:

```sh
npm install
npm start
```

Open http://localhost:3000. TLS verification remains enabled through `--use-system-ca`.

## Limits and safety

Five files per upload, 10 MiB each, 100000 extracted characters per upload, and 30 MiB serialized chat history. RAR support is limited to non-solid, unencrypted, single-volume archives. Images inside archives are not extracted. Never upload secrets or code without authorization. The app is a local prototype; do not expose it publicly without authentication and additional security controls. Image support depends on the selected API model. Dependency installation, RAR extraction and live API requests were not verified in the build environment.

AI assistance was used in development and documentation.

## Deploy to Render (free hosting)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/i-dehghan/ai-chat)

Create a Blueprint from this repository and select the free plan. Enter your authorized GapGPT API key and a unique random DEMO_PASSWORD of at least 16 characters in the Render dashboard, never in Git. The hosted app uses HTTP Basic authentication over HTTPS: username `demo`, password your DEMO_PASSWORD. Local use remains unauthenticated unless a password is configured. The health endpoint is public and does not call GapGPT. The hosted instance limits chat to 6 requests/minute and uploads to 4 requests/minute globally. These in-memory limits reset on restart and do not enforce a monetary budget. Free hosting does not include free GapGPT usage. Do not distribute the demo password publicly; this is a protected prototype, not a multi-user public service. Configure provider spending limits if available. The free instance can sleep and has limited memory; avoid large concurrent uploads. Cloud deployment has not yet been verified.

## GapGPT configuration

The default model is `gapgpt-deepseek-v4.1-flash` via `https://api.gapgpt.ir/v1` and `client.responses.create`. Set `GAPGPT_API_KEY` locally or in the hosting dashboard. `GAPGPT_IMAGE_MODEL` is optional and must be a verified image-capable Responses API model; no image model is assumed. The server translates image attachments into Responses API input parts. The previous DeepSeek environment variables are no longer used. Revoke any previously exposed API keys; removing a key from the latest commit does not erase Git history. API pricing, account eligibility, optional parameter support and live requests have not been verified. This migration does not imply free API usage.

## Troubleshooting HTTP 403

Check the provider dashboard for API key permissions, model availability and service restrictions. The application does not retry or bypass access denials. Server logs include the upstream error message, model, code and request ID with common credential patterns redacted. Keep the output token limit enabled to constrain usage. A live API test is required to establish whether access is restored.
