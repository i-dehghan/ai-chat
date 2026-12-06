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
