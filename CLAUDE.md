# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

Kheti Saathi is a voice-first farm advisory web app for Indian smallholder farmers. It accepts spoken Hindi/Hinglish queries via Web Speech API and responds with short spoken advice on crops, mandi prices, weather, and government schemes. Built for Scaler "Build for Bharat" Hackathon 2026.

## Running the App

```bash
# Start (Docker — recommended)
docker compose up
# → http://localhost:3000

# Start without Docker
cd server && node server.js
# → http://localhost:3000

# Dev mode (server auto-restart on file change)
cd server && node --watch server.js
```

**Browser requirement**: Chrome or Chromium — Safari/Firefox lack SpeechRecognition support. The app works fully without an API key (mock mode).

## Running Tests

Tests require the server to be running first:

```bash
# Terminal 1 — start server
cd server && node server.js

# Terminal 2 — run Playwright tests (from repo root)
npx playwright test tests/kheti-saathi.spec.js

# Run headed (shows browser)
npx playwright test tests/kheti-saathi.spec.js --headed

# Run a single test by title
npx playwright test -g "TC-018"

# HTML report
npx playwright test tests/kheti-saathi.spec.js --reporter=html
```

First-time Playwright setup: `npx playwright install chromium`

## Generating the Pitch Deck PDF

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --no-sandbox --disable-gpu \
  --print-to-pdf="$(pwd)/demo/pitch-deck.pdf" \
  --print-to-pdf-no-header --no-pdf-header-footer \
  "file://$(pwd)/demo/pitch-deck.html"
```

## Architecture

**Single-container deployment**: The Dockerfile copies `server/` as the app root and `public/` into `server/public/`. Express serves static files and handles API routes — no separate frontend container.

```
server/server.js   — Express entry point; serves /api/query, /api/health, static files
server/ai.js       — Claude API call (claude-haiku-5-5) with automatic mock fallback
server/mock-data.js — All hardcoded responses: mandi prices, crop advice, weather, schemes
server/prompts.js  — Hindi/Hinglish system prompt defining Kheti Saathi's conversational persona
public/app.js      — Voice state machine: IDLE → LISTENING → PROCESSING → SPEAKING → IDLE
public/index.html  — SPA shell
public/style.css   — Mobile-first design system (farm-green palette)
docs/index.html    — Self-contained static fallback (~80KB, all mock data inlined) for GitHub Pages
demo/pitch-deck.html — 12-slide pitch deck (generates pitch-deck.pdf)
```

**Mock mode** activates automatically when `ANTHROPIC_API_KEY` is not set. `server/ai.js` checks the env var at startup; `getMockResponse()` in `mock-data.js` handles all 15+ intents via keyword matching.

**Voice loop** (frontend, `public/app.js`): `SpeechRecognition` captures `hi-IN` audio → POST `/api/query` → `SpeechSynthesis` speaks the reply. Language can be cycled (Hindi/Marathi/Punjabi/Bengali/Odia) via a header button; preference persisted in `localStorage`.

**Intent detection** (`mock-data.js`: `detectIntent()`): keyword-based classification into `crop | mandi | weather | scheme | unknown`. Used by both mock path and Claude path (Claude path attaches the detected intent label to the response after the API call).

## Environment Variables

```
ANTHROPIC_API_KEY=   # Optional. Absent → mock mode. Present → Claude claude-haiku-5-5.
PORT=3000            # Optional. Default 3000.
```

## Key Design Constraints

- **Slide layout**: `demo/pitch-deck.html` slides use `aspect-ratio:16/9; overflow:hidden` on screen and `height:100vh; aspect-ratio:unset` in `@media print`. Content that exceeds the slide height is silently clipped — always verify PDF output after edits.
- **TTS persona**: The system prompt (`server/prompts.js`) is carefully tuned — conversational Hinglish, ≤50 words, specific numbers, ends with a contextual follow-up question. Preserve this voice when editing.
- **Mock prices**: Mandi prices in `mock-data.js` are static demo data, not live. Comments like `# MKT-05` track the rationale for specific values.
