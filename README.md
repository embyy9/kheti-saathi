# Kheti Saathi — किसान मित्र

A voice-first farm advisory and market-price companion for smallholder farmers in rural India. Farmers speak naturally in Hindi or Hinglish and get instant, practical spoken advice on crop problems, local mandi prices, and weather.

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/kheti-saathi
cd kheti-saathi

# 2. (Optional) Add your Anthropic API key for real AI responses
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY=your_key_here

# 3. Start
docker compose up

# 4. Open in Chrome (required for Web Speech API)
open http://localhost:3000
```

The app works **without an API key** — it uses pre-written Hindi advisory responses in demo mode.

## How to Use

1. Open `http://localhost:3000` in **Chrome** (Chrome/Android Chrome required for Web Speech API)
2. The app greets you in Hindi and starts listening
3. Say "Kheti Saathi" or tap **🎙️ Naya Sawal** to ask a question
4. Speak naturally — examples:
   - *"Mere dhaan ke patte peele ho rahe hain"* (crop problem)
   - *"Aaj Cuttack mandi mein dhan ka bhaav kya hai?"* (market price)
   - *"Kal baarish hogi kya?"* (weather)
5. App replies in Hindi with practical advice

**Three big buttons:**
- 🎙️ **Naya Sawal** — ask a new question
- 🔁 **Phir se suno** — replay the last answer
- 🛑 **Band karo** — stop

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Voice Input | Web Speech API (`hi-IN`) |
| Voice Output | Web Speech Synthesis API |
| Backend | Node.js + Express |
| AI | Claude API (`claude-haiku-5-5`) with mock fallback |
| Container | Docker Compose (single container) |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | No | Claude API key. App runs in demo mode without it |
| `PORT` | No | Server port (default: 3000) |
| `ANTHROPIC_BASE_URL` | No | Custom API proxy URL |

## Browser Compatibility

| Browser | Voice Input | Voice Output |
|---------|-------------|--------------|
| Chrome (desktop) | ✅ | ✅ |
| Chrome (Android) | ✅ | ✅ |
| Edge | ✅ | ✅ |
| Safari | ❌ | ✅ |
| Firefox | ❌ | ✅ |

For Safari/Firefox users, the app shows a text input fallback automatically.

## Project Structure

```
kheti-saathi/
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── server/
│   ├── server.js      — Express server, /api/query endpoint
│   ├── ai.js          — Claude API integration + mock fallback
│   ├── mock-data.js   — Hardcoded mandi prices, crop advice, weather
│   ├── prompts.js     — System prompt (Hindi/Hinglish persona)
│   └── package.json
└── public/
    ├── index.html     — Single-page app
    ├── style.css      — Mobile-first farm-green design
    └── app.js         — Voice loop (Web Speech API state machine)
```

## Demo

[YouTube Demo Link]

## Hackathon

Built for Scaler "Build for Bharat" Hackathon, Round 2 — Theme: Livelihoods and small business.
