# Kheti Saathi — किसान मित्र

A voice-first farm advisory **prototype** for smallholder farmers in rural India. Farmers ask questions in **Hindi or Hinglish** and hear short, conversational responses about crop problems, mandi prices, weather, and government schemes.

**Current status:** The app demonstrates a focused farmer experience using pre-written demo responses or optional Claude-generated answers. It does **not** currently provide live mandi prices, real weather forecasts, or verified crop diagnoses. Do not use its responses alone to make spraying, fertilizer, selling, or planting decisions.

Built for **Scaler "Build for Bharat" Hackathon 2026** — Theme: Livelihoods and small business.

---

## Why Kheti Saathi? Why Not ChatGPT?

**Farmers can use ChatGPT for many of the same questions.** Hindi conversations, voice interaction, and agricultural explanations are not unique to this app. A farming-specific prompt alone is not a defensible advantage.

Kheti Saathi's current differentiation is its **focused user experience**:

- **Less setup:** Open a browser link without an app-level account or separate app installation.
- **Voice-first interaction:** A prominent mic button reduces typing and reading effort on supported browsers.
- **Clear starting points:** Crop, mandi, and weather shortcuts help users begin without composing a prompt.
- **Short, familiar language:** The AI prompt targets Hindi/Hinglish replies of at most 50 words, with a specific follow-up question.

These are useful accessibility and onboarding choices, but they are easy to reproduce. Whether they work better than ChatGPT for farmers must be tested with farmers, not assumed.

**The longer-term opportunity:** A companion that knows the farmer's crop and location, checks trusted local information, and helps complete the next action. Farm context, reliable data integrations, human support, and demonstrated outcomes—not access to an LLM—would create stronger differentiation. Those capabilities are planned, not implemented today.

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/embyy9/kheti-saathi
cd kheti-saathi

# 2. (Optional) Create an environment file for Claude mode
cp .env.example .env
# Optionally set ANTHROPIC_API_KEY for Claude-generated responses

# 3. Start
docker compose up

# 4. Open in Chrome (required for Web Speech API)
open http://localhost:3000
```

The app starts **without an API key or a .env file** — skip step 2 for the default demo mode. Docker Compose **2.24.0 or newer** is required for optional environment-file support. The container serves the app on port **3000**.

Demo mode uses pre-written Hindi advisory responses. This is not an offline-voice guarantee: browser speech recognition may require internet access. Claude mode also requires connectivity, and enabling it does not connect live agricultural data sources.

---

## How to Use

1. Open `http://localhost:3000` in **Chrome** on desktop or Android
2. The app greets you in Hindi
3. Tap **🎙 mic button** to speak, or type in the text box
4. Try the quick-start chips: **Fasal ki Samasya · Mandi Bhaav · Kal ka Mausam**

**Example queries (voice or text):**

| Query | What you get |
|-------|-------------|
| `Mere patte peele ho rahe hain` | Example crop-problem guidance, not a verified diagnosis |
| `Aaj gehun ka bhaav kya hai` | Illustrative mandi prices in demo mode, not current quotes |
| `Kal mausam kaisa rahega` | A sample weather response, not a real forecast |
| `PM-KISAN yojana kya hai` | General scheme explanation; confirm current rules with official sources |
| `Cotton bollworm ka ilaj` | Example pest-management guidance; treatment needs local validation |
| `KCC loan kaise milega` | General loan guidance, not verified eligibility or an interest-rate offer |
| `Drip irrigation ke baare mein batao` | General subsidy guidance; availability and rules vary |
| `दिसंबर में कौन सा फसल करना अच्छा रहेगा` | Seasonal crop suggestions with a follow-up question |

These examples describe the demo experience. Claude-generated wording may differ and is not independently verified.

---

## Features

- **Voice-first**: Web Speech API (`hi-IN`) — works in Chrome/Android Chrome
- **Hindi/Hinglish input**: Supports Devanagari Hindi and Roman-script Hinglish; recognition is fixed to `hi-IN`, not a multilingual advisory system
- **Browser TTS**: Prefers a Hindi voice, speaks complete replies in short chunks, uses Hindi words for numbers and omits emojis; pronunciation and voice quality still depend on the browser and device
- **Demo topic coverage**: Crop problems, illustrative mandi prices, sample weather, government schemes, cotton bollworm, drip irrigation, water/drought, soil testing, and KCC loans
- **Mock mode**: Pre-written responses without an AI API key; not a guarantee of offline speech recognition
- **Optional AI mode**: Claude-generated responses with automatic demo fallback on API errors
- **Conversation memory**: Sends up to six completed turns to the AI, within a 12,000-character history budget. Memory stays in the current tab and clears on reload; demo mode supports limited keyword-based follow-ups
- **Mobile-first**: 44px touch targets, farm-green design, bottom-sheet info modal

---

## Current Limitations and Safety

| Area | What is implemented today | What is missing |
|------|---------------------------|-----------------|
| Mandi prices | Hardcoded example prices and trends in demo mode | Live feeds, timestamps, source attribution, and reliable local comparisons |
| Weather | Randomly selected sample responses in demo mode | Location-based forecasts and weather-backed farm recommendations |
| Crop advice | Pre-written guidance or LLM-generated answers | Validated diagnosis, sufficient farm context, and treatment safety checks |
| Conversation | Bounded tab-local history sent to the AI; limited demo follow-ups | Long-term memory across reloads, a persistent farm profile, and full conversational understanding in demo mode |
| Personalization | Some keyword-based regional demo guidance | A persistent farm profile, crop-stage tracking, and reminders |
| Schemes | General explanations | Current eligibility checks, verified deadlines, and application assistance |

**AI-generated does not mean verified.** Claude mode receives the current question, recent conversation history, and system prompt, without retrieved agricultural sources or live weather/market tools. The prompt uses respectful, gender-neutral “aap” language and instructs the AI not to invent diagnoses, treatment quantities, prices, or forecasts. Expert review and validation remain necessary.

Use this app as a demonstration and a starting point for questions. Confirm consequential advice with a local agricultural expert/KVK, official scheme information, and applicable product labels. Demo data must not be treated as current market or weather information.

---

## Roadmap: From Chatbot to Farm Companion

The following are **planned improvements**, not current features:

1. **Start narrow:** Choose one district, one crop, and one recurring decision rather than claiming comprehensive farm advisory coverage.
2. **Remember farm context with consent:** District, crop, sowing date, acreage, irrigation, and relevant conversation history.
3. **Integrate trusted local data:** Mandi observations and weather forecasts with sources, timestamps, and explicit stale/unavailable states. Distinguish MSP from observed market prices.
4. **Make advice safer:** Ask diagnostic questions before treatment recommendations, avoid unsupported certainty, and offer human escalation.
5. **Help complete actions:** Scheme document checklists, reminders, and nearby KVK contacts.
6. **Validate with farmers:** Compare against ChatGPT on the same tasks; measure comprehension, task completion, repeat use, and avoidable expenses before claiming superiority.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Voice Input | Web Speech API (`hi-IN`) |
| Voice Output | Web Speech Synthesis API |
| Backend | Node.js + Express |
| AI | Claude API (default: `claude-haiku-4-5`, configurable) with mock fallback |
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

Safari/Firefox users get a text input fallback automatically. Actual speech support and Hindi voice availability vary by browser version and device; speech recognition may require internet access.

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
| `ANTHROPIC_MODEL` | No | Model identifier (default: `claude-haiku-4-5`); availability depends on the API endpoint |
| `ANTHROPIC_BASE_URL` | No | Optional Anthropic-compatible proxy endpoint |
| `PORT` | No | Server port (default: 3000) |

---

## Demo

[YouTube Demo](https://youtube.com/shorts/fqEiDJA3bc8?feature=share)

## Pitch Deck

[Download the pitch deck PDF](demo/pitch-deck.pdf) · [HTML source](demo/pitch-deck.html)

The deck covers the problem and solution, target users and a clearly labelled potential-reach scenario, configurable AI and dependency fallbacks, and a phased launch plan. Current prototype capabilities are separated from finale plans; pilot sizes, distribution reach, and business models are assumptions to validate, not proven traction.

---

## Acknowledgements

The demo references **Kisan Call Center 1551** and local **Krishi Vigyan Kendras (KVKs)** for agricultural support. Verify current contact details and operating hours through official sources; these are not emergency services.
