# Kheti Saathi — Test Cases

**App:** Kheti Saathi — Voice + Chat Farming Assistant  
**URL:** http://localhost:3000  
**Mode:** Mock (no live API key required)  
**Last updated:** 2026-11-29  

Run tests with:
```
npx playwright test tests/kheti-saathi.spec.js
```

---

## Category 1 — UI Load Tests

| Test ID | Category | Input / Action | Expected Output | Pass/Fail |
|---------|----------|----------------|-----------------|-----------|
| TC-001 | UI Load | Navigate to http://localhost:3000 | Page loads, URL is `http://localhost:3000/` | |
| TC-002 | UI Load | Check page title | Title contains "खेती साथी" (Devanagari) | |
| TC-003 | UI Load | Inspect header `.brand-name` | Text reads "खेती साथी" | |
| TC-004 | UI Load | Inspect `.hero-heading` | Text reads "नमस्ते, किसान भाई!" (Devanagari) | |
| TC-005 | UI Load | Count `.chip` buttons | Exactly 3 chip buttons present | |
| TC-006 | UI Load | Read chip button labels | "🌱 Fasal ki Samasya", "📊 Mandi Bhaav", "☀️ Kal ka Mausam" | |
| TC-007 | UI Load | Inspect `#mic-btn` | Mic button is visible | |
| TC-008 | UI Load | Inspect `#send-btn` | Send button is visible | |
| TC-009 | UI Load | Wait for first `.bot-bubble` | Greeting appears: "Namaste! Main Kheti Saathi hoon..." | |
| TC-010 | UI Load | Inspect `#text-input` | Textarea visible and accepts typed input | |

---

## Category 2 — Text Input Tests (Chips + Textarea)

| Test ID | Category | Input / Action | Expected Output | Pass/Fail |
|---------|----------|----------------|-----------------|-----------|
| TC-011 | Chips | Click "🌱 Fasal ki Samasya" chip | Bot replies about crop problem (patte, nitrogen, etc.) | |
| TC-012 | Chips | Click "📊 Mandi Bhaav" chip | Bot reply contains "bhaav" | |
| TC-013 | Chips | Click "☀️ Kal ka Mausam" chip | Bot reply mentions weather terms (din, degree, barish, dhoop) | |
| TC-014 | Textarea | Type: `meri sarso ke patte peele ho rahe hain` → Send | Bot replies with yellow-leaf crop advice (nitrogen, urea, Mancozeb) | |
| TC-015 | Textarea | Type: `aaj gehun ka rate kya hai` → Send | Bot reply contains a gehun mandi price (2340/2380/2420) | |
| TC-016 | Textarea | Type: `kal mausam kaisa rahega` → Send | Bot replies about weather forecast | |

---

## Category 3 — Hindi / Devanagari Input Tests

| Test ID | Category | Input (Hindi/Devanagari) | Expected Output | Pass/Fail |
|---------|----------|--------------------------|-----------------|-----------|
| TC-017 | Devanagari | `मेरे खेत में कीड़े लग गए हैं` | Bot replies about insects: neem oil, imidacloprid, spray advice | |
| TC-018 | Devanagari | `आज मंडी में गेहूं का भाव क्या है` | Bot replies with mandi price: 2340, quintal, Azadpur | |
| TC-019 | Devanagari | `कल का मौसम कैसा रहेगा` | Bot replies with weather forecast (temperature, barish, din) | |
| TC-020 | Devanagari | `PM-KISAN योजना के बारे में बताओ` | Bot replies about PM-KISAN ₹6000, PMFBY, KCC details | |
| TC-021 | Devanagari | `मिट्टी परीक्षण कैसे कराएं` | Bot replies about soil testing at KVK, pH, NPK, 100-200 rupye | |

---

## Category 4 — Info Modal Tests

| Test ID | Category | Input / Action | Expected Output | Pass/Fail |
|---------|----------|----------------|-----------------|-----------|
| TC-022 | Info Modal | Inspect `#info-btn` in header | Info button (ℹ icon) is visible | |
| TC-023 | Info Modal | Click `#info-btn` | Modal `#info-modal` gets `.open` class | |
| TC-024 | Info Modal | Click info button, inspect modal title | Modal shows "Kheti Saathi kya kar sakta hai?" | |
| TC-025 | Info Modal | Click info button, count `.info-item` elements | Exactly 5 feature items present | |
| TC-026 | Info Modal | Click info button, inspect modal content | Contains: Fasal ki Samasya, Mandi Bhaav, Mausam Jaankari, Sarkari Yojana, Hindi aur Hinglish | |
| TC-027 | Info Modal | Click info button → click "Shuru Karte Hain →" button | Modal closes (`.open` class removed) | |
| TC-028 | Info Modal | Click info button → click ✕ close button | Modal closes | |
| TC-029 | Info Modal | Click info button → click backdrop (outside box) | Modal closes on outside click | |
| TC-030 | Info Modal | Click info button → check body style | `document.body.style.overflow === 'hidden'` | |
| TC-031 | Info Modal | Open then close modal → check body style | `document.body.style.overflow === ''` (scroll restored) | |

---

## Category 5 — Chat UI Tests

| Test ID | Category | Input / Action | Expected Output | Pass/Fail |
|---------|----------|----------------|-----------------|-----------|
| TC-032 | Chat UI | Send a message via textarea | User message appears in `.user-row` with `.user-bubble` (right-aligned) | |
| TC-033 | Chat UI | Inspect first `.bot-row` | Bot row has `.bubble-avatar` showing 🌾 emoji | |
| TC-034 | Chat UI | Send message; inspect briefly during processing | `.typing-bubble` with 3 `<span>` dots visible before reply | |
| TC-035 | Chat UI | Type: `aaj gehun ka rate kya hai` → Send | `.intent-mandi` badge shows "Mandi Bhaav" | |
| TC-036 | Chat UI | Type: `kal mausam kaisa rahega` → Send | `.intent-weather` badge shows "Mausam" | |
| TC-037 | Chat UI | Type: `meri fasal ke patte peele ho rahe hain` → Send | `.intent-crop` badge shows "Fasal" | |
| TC-038 | Chat UI | Inspect `.bubble-time` in first bot bubble | Timestamp visible, matches `HH:MM` format | |
| TC-039 | Chat UI | Send 3 messages in sequence → check scroll | `chat-area.scrollTop + clientHeight ≈ scrollHeight` (auto-scrolled to bottom) | |

---

## Category 6 — Input Validation Tests

| Test ID | Category | Input / Action | Expected Output | Pass/Fail |
|---------|----------|----------------|-----------------|-----------|
| TC-040 | Validation | Leave textarea empty → click Send | No new `.user-row` added; no API call made | |
| TC-041 | Validation | Type `   ` (spaces only) → click Send | No new `.user-row` added; whitespace trimmed | |
| TC-042 | Validation | Type a message → click Send | Textarea cleared to `""` after send | |
| TC-043 | Validation | Type a message → press Enter | Message sent; new `.user-row` appears | |
| TC-044 | Validation | Type text → press Shift+Enter | Newline inserted in textarea; no message sent | |
| TC-045 | Validation | Type 6-line text → trigger `input` event | Textarea height increases (auto-resize, capped at 120 px) | |

---

## Category 7 — Mock Mode Tests

| Test ID | Category | Input / Action | Expected Output | Pass/Fail |
|---------|----------|----------------|-----------------|-----------|
| TC-046 | Mock Mode | Load page; inspect `#mock-badge` | Badge has `.visible` class; text reads "डेमो · असली डेटा नहीं" | |
| TC-047 | Mock Mode | GET `/api/health` | JSON: `{ status: "ok", mock_mode: true, timestamp: "..." }` | |
| TC-048 | Mock Mode | GET `/api/health` | `timestamp` field is a valid ISO 8601 date string | |
| TC-049 | Mock Mode | POST `/api/query` with crop text | JSON has `reply`, `intent: "crop"`, `mock: true` | |
| TC-050 | Mock Mode | POST `/api/query` with `text: ""` | HTTP 400 response | |

---

## Category 8 — Multi-Language Edge Cases

| Test ID | Category | Input (Mixed Script) | Expected Output | Pass/Fail |
|---------|----------|----------------------|-----------------|-----------|
| TC-051 | Edge Case | `meri fasal ki पत्तियां peeli ho rahi hain` (Hinglish+Devanagari) | Bot replies without crash; reply length > 10 chars | |
| TC-052 | Edge Case | `meri fasal ki पत्तियां peeli ho rahi hain` | `.intent-crop` badge appears | |
| TC-053 | Edge Case | `what is the weather today` (pure English) | Bot replies without crash; reply length > 10 chars | |
| TC-054 | Edge Case | `5 bigha khet mein kya ugayen` (numbers in Hinglish) | Bot replies without crash | |
| TC-055 | Edge Case | Input near 500-char limit (490 chars of valid text) | Bot replies without crash | |
| TC-056 | Edge Case | POST `/api/query` with `मेरी फसल के पत्ते पीले हैं` | `intent === "crop"` | |
| TC-057 | Edge Case | POST `/api/query` with `आज मंडी में गेहूं का भाव क्या है` | `intent === "mandi"` | |
| TC-058 | Edge Case | POST `/api/query` with `कल का मौसम कैसा रहेगा` | `intent === "weather"` | |

---

## Category 9 — Additional API Coverage

| Test ID | Category | Input / Action | Expected Output | Pass/Fail |
|---------|----------|----------------|-----------------|-----------|
| TC-059 | API | POST `/api/query`: `gehun ka bhaav kya hai` | `intent: "mandi"`, reply contains a gehun price (2340/2380/2420) | |
| TC-060 | API | POST `/api/query`: `sarso ka bhaav kya hai` | `intent: "mandi"`, reply contains "5400" | |
| TC-061 | API | POST `/api/query`: `meri fasal ke patte peele ho rahe hain` | `intent: "crop"`, reply matches `/nitrogen|urea|fungal|mancozeb/i` | |
| TC-062 | API | POST `/api/query`: `meri fasal mein keede lag gaye hain` | `intent: "crop"`, reply mentions spray/neem/imidacloprid | |
| TC-063 | API | POST `/api/query`: `PM-KISAN yojana ke baare mein batao` | `intent: "scheme"`, reply mentions PM-KISAN/6000/pmkisan | |
| TC-064 | API | POST `/api/query` with 501-character text | HTTP 400 response | |

---

## Notes for Test Runners

- **Voice tests** (SpeechRecognition, SpeechSynthesis) are intentionally excluded from automated tests as they require real microphone access and cannot run headlessly.
- **TTS wait**: Tests do not wait for speech synthesis to finish — they only wait for the bot bubble to appear in the DOM.
- **Timing**: `BOT_REPLY_TIMEOUT` is set to 8000 ms. In slow environments, increase this value in the spec file.
- **Browser**: All tests target Chromium. Safari/Firefox may behave differently for Web Speech API (manual testing recommended).
- **Server must be running**: Start the server with `cd /Users/I356162/kheti-saathi/server && node server.js` before running tests.

---

## Playwright Setup

```bash
# Install Playwright (if not already installed)
npm install -D @playwright/test

# Install Chromium browser
npx playwright install chromium

# Run all tests
npx playwright test tests/kheti-saathi.spec.js

# Run with UI (headed mode for debugging)
npx playwright test tests/kheti-saathi.spec.js --headed

# Run a specific test by title
npx playwright test -g "TC-018"

# Generate HTML report
npx playwright test tests/kheti-saathi.spec.js --reporter=html
```
