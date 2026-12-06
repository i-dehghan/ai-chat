# DeepSeek Chat V4

A local ChatGPT-style coding assistant using Node.js, Express, vanilla JavaScript and the DeepSeek API. Supports Markdown rendering, syntax highlighting, code and response copying, drag-and-drop attachments, ZIP and RAR text extraction, and direct image inputs (subject to model API support).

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

Create a Blueprint from this repository and select the free plan. Enter your authorized DeepSeek API key and a unique random DEMO_PASSWORD of at least 16 characters in the Render dashboard, never in Git. The hosted app uses HTTP Basic authentication over HTTPS: username `demo`, password your DEMO_PASSWORD. Local use remains unauthenticated unless a password is configured. The health endpoint is public and does not call DeepSeek. The hosted instance limits chat to 6 requests/minute and uploads to 4 requests/minute globally. These in-memory limits reset on restart and do not enforce a monetary budget. Free hosting does not include free DeepSeek usage. Do not distribute the demo password publicly; this is a protected prototype, not a multi-user public service. Configure provider spending limits if available. The free instance can sleep and has limited memory; avoid large concurrent uploads. Cloud deployment has not yet been verified.
