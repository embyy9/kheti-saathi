# Kheti Saathi — किसान मित्र

A voice-first farm advisory companion for smallholder farmers in rural India. Farmers speak naturally in **Hindi or Hinglish** and get instant, practical spoken advice on crop problems, local mandi prices, weather, and government schemes.

Built for **Scaler "Build for Bharat" Hackathon 2026** — Theme: Livelihoods and small business.

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/embyy9/kheti-saathi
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

---

## How to Use

1. Open `http://localhost:3000` in **Chrome** on desktop or Android
2. The app greets you in Hindi
3. Tap **🎙 mic button** to speak, or type in the text box
4. Try the quick-start chips: **Fasal ki Samasya · Mandi Bhaav · Kal ka Mausam**

**Example queries (voice or text):**

| Query | What you get |
|-------|-------------|
| `Mere patte peele ho rahe hain` | Crop diagnosis — nitrogen/fungal advice |
| `Aaj gehun ka bhaav kya hai` | Live-style mandi price (Azadpur ₹2340/qtl) |
| `Kal mausam kaisa rahega` | 2-day weather forecast |
| `PM-KISAN yojana kya hai` | ₹6000/year scheme details |
| `Cotton bollworm ka ilaj` | Spinosad spray + sticky trap advice |
| `KCC loan kaise milega` | Kisan Credit Card 4% loan guide |
| `Drip irrigation ke baare mein batao` | State-wise subsidy info |
| `दिसंबर में कौन सा फसल करना अच्छा रहेगा` | Rabi season crop guide (asks your state) |

---

## Features

- **Voice-first**: Web Speech API (`hi-IN`) — works in Chrome/Android Chrome
- **Bilingual**: Devanagari Hindi + Hinglish both understood
- **Natural TTS**: Google हिन्दी neural voice priority chain; rate 0.82, pitch 0.95 for rural listener clarity
- **15+ intents**: crop problems, mandi prices (gehun/dhaan/tamatar/sarso/pyaaz), weather, 4 government schemes, cotton bollworm, drip irrigation, water/drought, soil testing, KCC loan
- **Mock mode**: runs fully offline — no API key needed
- **Mobile-first**: 44px touch targets, farm-green design, bottom-sheet info modal

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Voice Input | Web Speech API (`hi-IN`) |
| Voice Output | Web Speech Synthesis API |
| Backend | Node.js + Express |
| AI | Claude API (`claude-haiku-5-5`) with mock fallback |
| Container | Docker Compose (single container) |

---

## Browser Compatibility

| Browser | Voice Input | Voice Output |
|---------|-------------|--------------|
| Chrome (desktop) | ✅ | ✅ |
| Chrome (Android) | ✅ | ✅ |
| Edge | ✅ | ✅ |
| Safari | ❌ | ✅ |
| Firefox | ❌ | ✅ |

Safari/Firefox users get a text input fallback automatically.

---

## Project Structure

```
kheti-saathi/
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── server/
│   ├── server.js      — Express server, /api/query + /api/health endpoints
│   ├── ai.js          — Claude API integration + mock fallback
│   ├── mock-data.js   — Mandi prices, crop advice, weather, scheme responses
│   └── prompts.js     — System prompt (Hindi/Hinglish persona)
└── public/
    ├── index.html     — Single-page app
    ├── style.css      — Mobile-first farm-green design system
    └── app.js         — Voice loop (Web Speech API state machine)
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | No | Claude API key. App runs in demo mode without it |
| `PORT` | No | Server port (default: 3000) |

---

## Demo

[YouTube Demo](https://youtube.com/shorts/fqEiDJA3bc8?feature=share)

---

## Acknowledgements

Emergency farm helpline for farmers: **Kisan Call Center 1551** (free, 7am–10pm)
