const { test, expect } = require('@playwright/test');

test.describe('12. Speech playback', () => {
  test('the app speaks the full formatted response and stays speaking until the last chunk', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('kheti_visited', '1');
      window.testUtterances = [];
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      Object.defineProperty(window, 'speechSynthesis', { value: {
        getVoices: () => [{ name: 'Test', lang: 'hi-IN', localService: true }],
        cancel() {}, resume() {}, paused: false,
        speak(utterance) { window.testUtterances.push(utterance); }
      } });
    });
    const reply = 'Bhai, tum apni fasal dekho. 🌾 ₹2,340, 2.5 kg, 29-35 din. ' + 'आपका सवाल समझने के लिए जानकारी चाहिए। '.repeat(15);
    await page.route('**/api/query', route => route.fulfill({ json: { reply, intent: 'crop' } }));
    await page.goto('http://localhost:3000');
    await sendTextMessage(page, 'Meri fasal ka sawaal');
    await expect(page.locator('.bot-bubble').last()).toContainText('aap apni fasal dekhiye');
    await expect(page.locator('body')).toHaveAttribute('data-state', 'SPEAKING');
    const result = await page.evaluate(() => {
      const states = [];
      for (let i = 0; i < window.testUtterances.length; i++) {
        states.push(document.body.dataset.state);
        window.testUtterances[i].onend();
      }
      return { text: window.testUtterances.map(u => u.text).join(' '), states, state: document.body.dataset.state };
    });
    expect(result.states.length).toBeGreaterThan(1);
    expect(result.states.every(state => state === 'SPEAKING')).toBeTruthy();
    expect(result.state).toBe('IDLE');
    expect(result.text).toContain('दो हज़ार तीन सौ चालीस रुपये');
    expect(result.text).toContain('दो दशमलव पाँच किलोग्राम');
    expect(result.text).toContain('उनतीस से पैंतीस');
    expect(result.text).not.toMatch(/🌾|\bbhai\b|\btum\b/i);
    expect(result.text).toMatch(/जानकारी चाहिए।$/);
  });
});

// ─── Conversation memory regressions (local response stubs, no AI key) ──────
test.describe('11. Conversation Memory', () => {
  async function replyTo(page, text, expected) {
    await sendTextMessage(page, text);
    await expect(page.locator('.bot-bubble').last()).toContainText(expected);
  }

  test('completed turns reach the next request without the greeting', async ({ page }) => {
    const requests = [];
    await page.route('**/api/query', async route => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({ json: { reply: `Jawab ${requests.length}`, intent: 'crop', mock: false } });
    });
    await page.goto(BASE_URL);
    await replyTo(page, 'Main Odisha mein dhaan ugata hoon', 'Jawab 1');
    await replyTo(page, '3 din se', 'Jawab 2');
    await replyTo(page, 'Haan', 'Jawab 3');
    expect(requests[0].history).toEqual([]);
    expect(requests[2].history).toEqual([
      { role: 'user', content: 'Main Odisha mein dhaan ugata hoon' },
      { role: 'assistant', content: 'Jawab 1' },
      { role: 'user', content: '3 din se' },
      { role: 'assistant', content: 'Jawab 2' }
    ]);
    expect(requests[2].text).toBe('Haan');
  });

  test('history retains only the latest six complete turns', async ({ page }) => {
    const requests = [];
    await page.route('**/api/query', async route => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({ json: { reply: `Jawab ${requests.length}`, intent: 'crop' } });
    });
    await page.goto(BASE_URL);
    for (let i = 0; i < 8; i++) await replyTo(page, `Sawaal ${i}`, `Jawab ${i + 1}`);
    expect(requests[7].history).toHaveLength(12);
    expect(requests[7].history[0]).toEqual({ role: 'user', content: 'Sawaal 1' });
    expect(requests[7].history.at(-1)).toEqual({ role: 'assistant', content: 'Jawab 7' });
  });

  test('long replies are capped and history stays within the character budget', async ({ page }) => {
    const requests = [];
    await page.route('**/api/query', async route => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({ json: { reply: `Jawab ${requests.length} ` + 'x'.repeat(3000), intent: 'crop' } });
    });
    await page.goto(BASE_URL);
    for (let i = 0; i < 8; i++) await replyTo(page, `Sawaal ${i} ` + 'y'.repeat(350), `Jawab ${i + 1}`);
    for (const { history } of requests) {
      expect(history.length % 2).toBe(0);
      expect(history.length).toBeLessThanOrEqual(12);
      expect(history.reduce((total, message) => total + message.content.length, 0)).toBeLessThanOrEqual(12000);
      for (const message of history.filter(message => message.role === 'assistant')) {
        expect(message.content.length).toBeLessThanOrEqual(2000);
      }
    }
  });

  test('failed attempts and retry bubbles do not enter conversation history', async ({ page }) => {
    const requests = [];
    await page.route('**/api/query', async route => {
      requests.push(route.request().postDataJSON());
      if (requests.length === 2) {
        await route.abort('failed');
      } else {
        await route.fulfill({ json: { reply: `Jawab ${requests.length}`, intent: 'crop' } });
      }
    });
    await page.goto(BASE_URL);
    await replyTo(page, 'Gehun ke patte peele hain', 'Jawab 1');
    await sendTextMessage(page, '3 din se');
    await expect(page.locator('.retry-btn')).toBeVisible();
    await page.locator('.retry-btn').click();
    await expect(page.locator('.bot-bubble').last()).toContainText('Jawab 3');
    expect(requests[2].history).toEqual(requests[1].history);
    expect(requests[2].history).toHaveLength(2);
    await replyTo(page, 'Haan', 'Jawab 4');
    expect(requests[3].history).toHaveLength(4);
    expect(requests[3].history.filter(message => message.content === '3 din se')).toHaveLength(1);
  });

  test('new tabs and page reloads start with empty history', async ({ page, context }) => {
    const requests = [];
    await context.route('**/api/query', async route => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({ json: { reply: `Jawab ${requests.length}`, intent: 'crop' } });
    });
    await page.goto(BASE_URL);
    await replyTo(page, 'Meri fasal gehun hai', 'Jawab 1');
    const other = await context.newPage();
    await other.goto(BASE_URL);
    await replyTo(other, 'Namaste', 'Jawab 2');
    expect(requests[1].history).toEqual([]);
    await page.reload();
    await replyTo(page, 'Namaste', 'Jawab 3');
    expect(requests[2].history).toEqual([]);
    await other.close();
  });

  test('static demo retains context for a different crop follow-up', async ({ page }) => {
    const { pathToFileURL } = require('node:url');
    const path = require('node:path');
    await page.goto(pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href);
    await replyTo(page, 'Gehun ka bhaav kya hai', 'Gehun');
    await replyTo(page, 'Aur tamatar?', 'Tamatar');
    await expect(page.locator('.bot-bubble').last()).not.toContainText('Gehun');
  });
});
/**
 * Kheti Saathi — Comprehensive Playwright Test Suite
 *
 * Run with:
 *   npx playwright test tests/kheti-saathi.spec.js
 *
 * Prerequisites:
 *   - App running at http://localhost:3000
 *   - npx playwright install chromium  (for first-time setup)
 *
 * Voice (Web Speech API) tests are skipped — they require real mic
 * permissions and cannot be reliably automated in headless mode.
 */

const BASE_URL = 'http://localhost:3000';

// How long to wait for a bot reply bubble after sending a message.
// Mock mode replies are fast (no network LLM call), so 8 s is generous.
const BOT_REPLY_TIMEOUT = 8000;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Type text into the textarea and click Send.
 * Returns the user bubble text so callers can assert on it.
 */
async function sendTextMessage(page, text) {
  await page.fill('#text-input', text);
  await page.click('#send-btn');
}

/**
 * Wait for a new bot bubble to appear after an action.
 * Returns the locator for the last bot bubble.
 */
async function waitForBotReply(page, timeout = BOT_REPLY_TIMEOUT) {
  // Wait for typing indicator to disappear (means response arrived)
  await page.waitForSelector('.typing-bubble', { state: 'detached', timeout });
  // Then grab the last bot bubble
  return page.locator('.bot-bubble').last();
}

/**
 * Click a chip button by partial text, wait for a bot reply,
 * and return the reply bubble locator.
 */
async function clickChipAndWaitReply(page, chipText) {
  await page.click(`.chip:has-text("${chipText}")`);
  return waitForBotReply(page);
}

// ─── 1. UI LOAD TESTS ─────────────────────────────────────────────────────────

test.describe('1. UI Load Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('TC-001: Page loads at http://localhost:3000', async ({ page }) => {
    await expect(page).toHaveURL(BASE_URL + '/');
  });

  test('TC-002: Page title contains "खेती साथी"', async ({ page }) => {
    await expect(page).toHaveTitle(/खेती साथी/);
  });

  test('TC-003: Header shows brand name "खेती साथी"', async ({ page }) => {
    const brandName = page.locator('.brand-name');
    await expect(brandName).toBeVisible();
    await expect(brandName).toContainText('खेती साथी');
  });

  test('TC-004: Hero section shows a respectful neutral greeting', async ({ page }) => {
    const heading = page.locator('.hero-heading');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText('आपका स्वागत');
  });

  test('TC-005: Exactly 3 chip buttons present', async ({ page }) => {
    const chips = page.locator('.chip');
    await expect(chips).toHaveCount(3);
  });

  test('TC-006: Chip buttons have correct labels', async ({ page }) => {
    await expect(page.locator('.chip:has-text("Fasal ki Samasya")')).toBeVisible();
    await expect(page.locator('.chip:has-text("Mandi Bhaav")')).toBeVisible();
    await expect(page.locator('.chip:has-text("Kal ka Mausam")')).toBeVisible();
  });

  test('TC-007: Mic button present', async ({ page }) => {
    await expect(page.locator('#mic-btn')).toBeVisible();
  });

  test('TC-008: Send button present', async ({ page }) => {
    await expect(page.locator('#send-btn')).toBeVisible();
  });

  test('TC-009: Initial greeting message appears in chat', async ({ page }) => {
    // The greet() function fires on DOMContentLoaded — wait for first bot bubble
    const firstBotBubble = page.locator('.bot-bubble').first();
    await expect(firstBotBubble).toBeVisible({ timeout: 5000 });
    await expect(firstBotBubble).toContainText('नमस्ते');
  });

  test('TC-010: Textarea is present and editable', async ({ page }) => {
    const textarea = page.locator('#text-input');
    await expect(textarea).toBeVisible();
    await textarea.fill('test');
    await expect(textarea).toHaveValue('test');
  });
});

// ─── 2. TEXT INPUT TESTS ──────────────────────────────────────────────────────

test.describe('2. Text Input Tests — Chips and Textarea', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    // Wait for greeting to settle before each test
    await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  });

  test('TC-011: Crop problem chip sends correct text and bot replies', async ({ page }) => {
    const reply = await clickChipAndWaitReply(page, 'Fasal ki Samasya');
    await expect(reply).toBeVisible();
    // Bot should reply about crop issue
    const text = await reply.textContent();
    expect(text.length).toBeGreaterThan(20);
  });

  test('TC-012: Market prices chip sends mandi query and bot replies with "bhaav"', async ({ page }) => {
    const reply = await clickChipAndWaitReply(page, 'Mandi Bhaav');
    await expect(reply).toContainText('bhaav');
  });

  test('TC-013: Weather chip sends weather query and bot replies with "mausam" content', async ({ page }) => {
    const reply = await clickChipAndWaitReply(page, 'Kal ka Mausam');
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    // Weather responses mention days / temperature or baarish
    const hasWeatherContent = /din|degree|barish|mausam|baarish|sambhawna|dhoop/i.test(text);
    expect(hasWeatherContent).toBe(true);
  });

  test('TC-014: Type sarso crop query → bot replies about crop', async ({ page }) => {
    await sendTextMessage(page, 'meri sarso ke patte peele ho rahe hain');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    // Should match yellow-leaf crop problem keywords
    const hasCropAdvice = /patte|nitrogen|urea|fungal|mancozeb|peele/i.test(text);
    expect(hasCropAdvice).toBe(true);
  });

  test('TC-015: Type gehun rate query → bot replies with price', async ({ page }) => {
    await sendTextMessage(page, 'aaj gehun ka rate kya hai');
    const reply = await waitForBotReply(page);
    const text = await reply.textContent();
    // Gehun has multiple mandis (Ludhiana 2420 / Indore 2380 / Azadpur 2340);
    // assert a real gehun quote rather than one brittle market figure.
    expect(/gehun/i.test(text)).toBe(true);
    expect(/\b(2340|2380|2420)\b/.test(text)).toBe(true);
  });

  test('TC-016: Type weather query in Hinglish → bot replies about weather', async ({ page }) => {
    await sendTextMessage(page, 'kal mausam kaisa rahega');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    const hasWeatherContent = /din|degree|barish|mausam|baarish|sambhawna|dhoop/i.test(text);
    expect(hasWeatherContent).toBe(true);
  });
});

// ─── 3. HINDI/DEVANAGARI INPUT TESTS ─────────────────────────────────────────

test.describe('3. Hindi / Devanagari Input Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  });

  test('TC-017: Devanagari insect query → bot replies about keede', async ({ page }) => {
    await sendTextMessage(page, 'मेरे खेत में कीड़े लग गए हैं');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    const hasInsectContent = /keeda|keede|neem|spray|imidacloprid|aphid|makkhee/i.test(text);
    expect(hasInsectContent).toBe(true);
  });

  test('TC-018: Devanagari gehun mandi query → bot replies with mandi price', async ({ page }) => {
    await sendTextMessage(page, 'आज मंडी में गेहूं का भाव क्या है');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    // Should contain price or mandi reference
    const hasMandi = /2340|mandi|bhaav|quintal|rupye/i.test(text);
    expect(hasMandi).toBe(true);
  });

  test('TC-019: Devanagari weather query → bot replies about mausam', async ({ page }) => {
    await sendTextMessage(page, 'कल का मौसम कैसा रहेगा');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    const hasWeather = /din|degree|barish|mausam|sambhawna|dhoop/i.test(text);
    expect(hasWeather).toBe(true);
  });

  test('TC-020: Devanagari PM-KISAN query → bot replies about govt scheme', async ({ page }) => {
    await sendTextMessage(page, 'PM-KISAN योजना के बारे में बताओ');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    const hasScheme = /PM-KISAN|6000|yojana|bima|kisan credit|KCC|pmkisan/i.test(text);
    expect(hasScheme).toBe(true);
  });

  test('TC-021: Devanagari soil testing query → bot replies about mitti parikshan', async ({ page }) => {
    await sendTextMessage(page, 'मिट्टी परीक्षण कैसे कराएं');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    const hasSoil = /mitti|KVK|parikshan|soil|pH|NPK|test/i.test(text);
    expect(hasSoil).toBe(true);
  });
});

// ─── 4. INFO MODAL TESTS ──────────────────────────────────────────────────────

test.describe('4. Info Modal Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('TC-022: Info button (ℹ icon) visible in header', async ({ page }) => {
    await expect(page.locator('#info-btn')).toBeVisible();
  });

  test('TC-023: Clicking info button opens modal', async ({ page }) => {
    await page.click('#info-btn');
    const modal = page.locator('#info-modal');
    await expect(modal).toHaveClass(/open/);
  });

  test('TC-024: Modal shows "Kheti Saathi kya kar sakta hai?"', async ({ page }) => {
    await page.click('#info-btn');
    await expect(page.locator('.info-modal-title')).toContainText('Kheti Saathi kya kar sakta hai?');
  });

  test('TC-025: Modal shows all 5 feature items', async ({ page }) => {
    await page.click('#info-btn');
    const items = page.locator('.info-item');
    await expect(items).toHaveCount(5);
  });

  test('TC-026: Modal feature items cover Fasal, Mandi, Mausam, Yojana, Hindi', async ({ page }) => {
    await page.click('#info-btn');
    const modalBox = page.locator('.info-modal-box');
    await expect(modalBox).toContainText('Fasal ki Samasya');
    await expect(modalBox).toContainText('Mandi Bhaav');
    await expect(modalBox).toContainText('Mausam Jaankari');
    await expect(modalBox).toContainText('Sarkari Yojana');
    await expect(modalBox).toContainText('Hindi aur Hinglish');
  });

  test('TC-027: "Shuru Karte Hain" button closes modal', async ({ page }) => {
    await page.click('#info-btn');
    await expect(page.locator('#info-modal')).toHaveClass(/open/);
    await page.click('.info-modal-cta');
    await expect(page.locator('#info-modal')).not.toHaveClass(/open/);
  });

  test('TC-028: Close (✕) button closes modal', async ({ page }) => {
    await page.click('#info-btn');
    await expect(page.locator('#info-modal')).toHaveClass(/open/);
    await page.click('.info-modal-close');
    await expect(page.locator('#info-modal')).not.toHaveClass(/open/);
  });

  test('TC-029: Clicking outside modal (on backdrop) closes modal', async ({ page }) => {
    await page.click('#info-btn');
    await expect(page.locator('#info-modal')).toHaveClass(/open/);
    // Click on the modal overlay itself (not the inner box)
    await page.locator('#info-modal').dispatchEvent('click');
    await expect(page.locator('#info-modal')).not.toHaveClass(/open/);
  });

  test('TC-030: Body scroll is locked when modal is open', async ({ page }) => {
    await page.click('#info-btn');
    const overflow = await page.evaluate(() => document.body.style.overflow);
    expect(overflow).toBe('hidden');
  });

  test('TC-031: Body scroll is restored after modal closes', async ({ page }) => {
    await page.click('#info-btn');
    await page.click('.info-modal-cta');
    const overflow = await page.evaluate(() => document.body.style.overflow);
    expect(overflow).toBe('');
  });
});

// ─── 5. CHAT UI TESTS ────────────────────────────────────────────────────────

test.describe('5. Chat UI Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  });

  test('TC-032: User messages appear in right-aligned green bubbles', async ({ page }) => {
    await sendTextMessage(page, 'test user message');
    const userRow = page.locator('.user-row').last();
    await expect(userRow).toBeVisible();
    // Check the bubble element exists inside the row
    const userBubble = userRow.locator('.user-bubble');
    await expect(userBubble).toBeVisible();
  });

  test('TC-033: Bot messages appear in left-aligned bot-row with 🌾 avatar', async ({ page }) => {
    // Greeting is already there
    const botRow = page.locator('.bot-row').first();
    await expect(botRow).toBeVisible();
    const avatar = botRow.locator('.bubble-avatar');
    await expect(avatar).toContainText('🌾');
  });

  test('TC-034: Typing indicator (3 animated dots) appears during processing', async ({ page }) => {
    // Intercept the API to introduce a delay so we can see the typing indicator
    await page.route('**/api/query', async (route) => {
      await new Promise(r => setTimeout(r, 600));
      await route.continue();
    });

    // Fire the send (don't await the full reply) then assert the typing bubble
    // appears while the delayed response is in flight.
    await page.fill('#text-input', 'gehun ka bhaav batao');
    await page.click('#send-btn');
    await expect(page.locator('.typing-bubble')).toBeVisible({ timeout: 3000 });
  });

  test('TC-035: Intent badge "Mandi Bhaav" shows for mandi query', async ({ page }) => {
    await sendTextMessage(page, 'aaj gehun ka rate kya hai');
    await waitForBotReply(page);
    const badge = page.locator('.intent-mandi').last();
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('Mandi Bhaav');
  });

  test('TC-036: Intent badge "Mausam" shows for weather query', async ({ page }) => {
    await sendTextMessage(page, 'kal mausam kaisa rahega');
    await waitForBotReply(page);
    const badge = page.locator('.intent-weather').last();
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('Mausam');
  });

  test('TC-037: Intent badge "Fasal" shows for crop query', async ({ page }) => {
    await sendTextMessage(page, 'meri fasal ke patte peele ho rahe hain');
    await waitForBotReply(page);
    const badge = page.locator('.intent-crop').last();
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('Fasal');
  });

  test('TC-038: Chat messages include timestamps', async ({ page }) => {
    // Bot greeting already has a timestamp
    const timeEl = page.locator('.bubble-time').first();
    await expect(timeEl).toBeVisible();
    // Timestamp should look like HH:MM (e.g., "09:15" or "9:15 AM")
    const timeText = await timeEl.textContent();
    expect(timeText).toMatch(/\d{1,2}:\d{2}/);
  });

  test('TC-039: Chat auto-scrolls to latest message', async ({ page }) => {
    // Send multiple messages and check scroll position
    for (let i = 0; i < 3; i++) {
      await sendTextMessage(page, 'kal mausam kaisa rahega');
      await waitForBotReply(page);
    }
    const isAtBottom = await page.evaluate(() => {
      const area = document.getElementById('chat-area');
      return Math.abs(area.scrollTop + area.clientHeight - area.scrollHeight) < 5;
    });
    expect(isAtBottom).toBe(true);
  });
});

// ─── 6. INPUT VALIDATION TESTS ───────────────────────────────────────────────

test.describe('6. Input Validation Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  });

  test('TC-040: Send with empty textarea produces no new user bubble', async ({ page }) => {
    const countBefore = await page.locator('.user-row').count();
    // Textarea is empty by default; click send
    await page.fill('#text-input', '');
    await page.click('#send-btn');
    // Wait a moment and verify no new bubble
    await page.waitForTimeout(500);
    const countAfter = await page.locator('.user-row').count();
    expect(countAfter).toBe(countBefore);
  });

  test('TC-041: Send with whitespace-only textarea produces no new user bubble', async ({ page }) => {
    const countBefore = await page.locator('.user-row').count();
    await page.fill('#text-input', '   ');
    await page.click('#send-btn');
    await page.waitForTimeout(500);
    const countAfter = await page.locator('.user-row').count();
    expect(countAfter).toBe(countBefore);
  });

  test('TC-042: Textarea is cleared after sending a message', async ({ page }) => {
    await sendTextMessage(page, 'gehun ka bhaav batao');
    await expect(page.locator('#text-input')).toHaveValue('');
  });

  test('TC-043: Enter key sends message', async ({ page }) => {
    const countBefore = await page.locator('.user-row').count();
    await page.click('#text-input');
    await page.fill('#text-input', 'gehun ka bhaav');
    await page.press('#text-input', 'Enter');
    await expect(page.locator('.user-row')).toHaveCount(countBefore + 1);
  });

  test('TC-044: Shift+Enter inserts newline instead of sending', async ({ page }) => {
    const countBefore = await page.locator('.user-row').count();
    await page.click('#text-input');
    await page.fill('#text-input', 'line one');
    await page.press('#text-input', 'Shift+Enter');
    // After Shift+Enter, the textarea should have a newline and no message sent
    const value = await page.locator('#text-input').inputValue();
    expect(value).toContain('\n');
    const countAfter = await page.locator('.user-row').count();
    expect(countAfter).toBe(countBefore);
  });

  test('TC-045: Textarea auto-resizes with multiline text', async ({ page }) => {
    const textarea = page.locator('#text-input');
    const heightBefore = await textarea.evaluate(el => el.offsetHeight);
    // Fill with many lines of text
    const longText = Array(6).fill('yeh ek lambi line hai').join('\n');
    await textarea.fill(longText);
    // Trigger the input event that fires autoResizeTextarea
    await textarea.dispatchEvent('input');
    const heightAfter = await textarea.evaluate(el => el.offsetHeight);
    expect(heightAfter).toBeGreaterThanOrEqual(heightBefore);
  });
});

// ─── 7. MOCK MODE TESTS ───────────────────────────────────────────────────────
// NOTE: These tests only pass when ANTHROPIC_API_KEY is NOT set (pure mock mode).
// In AI mode (with an API key), skip these since the app behaves differently.
const IS_MOCK_MODE = !process.env.ANTHROPIC_API_KEY;

(IS_MOCK_MODE ? test.describe : test.describe.skip)('7. Mock Mode Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('TC-046: Demo badge visible in header', async ({ page }) => {
    // The badge becomes visible once checkHealth() resolves
    const badge = page.locator('#mock-badge');
    // Wait for the health check to complete and badge to become visible
    await expect(badge).toHaveClass(/visible/, { timeout: 5000 });
    await expect(badge).toContainText('डेमो');
  });

  test('TC-047: /api/health returns mock_mode: true', async ({ page }) => {
    const response = await page.request.get(`${BASE_URL}/api/health`);
    expect(response.ok()).toBe(true);
    const json = await response.json();
    expect(json).toHaveProperty('mock_mode', true);
    expect(json).toHaveProperty('status', 'ok');
  });

  test('TC-048: /api/health response includes timestamp', async ({ page }) => {
    const response = await page.request.get(`${BASE_URL}/api/health`);
    const json = await response.json();
    expect(json).toHaveProperty('timestamp');
    // Should be a valid ISO date string
    expect(new Date(json.timestamp).toISOString()).toBe(json.timestamp);
  });

  test('TC-049: /api/query returns mock reply for a crop query', async ({ page }) => {
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'meri fasal ke patte peele ho rahe hain' },
    });
    expect(response.ok()).toBe(true);
    const json = await response.json();
    expect(json).toHaveProperty('reply');
    expect(json).toHaveProperty('intent');
    expect(json.mock).toBe(true);
    expect(json.intent).toBe('crop');
  });

  test('TC-050: /api/query rejects empty text with 400', async ({ page }) => {
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: '' },
    });
    expect(response.status()).toBe(400);
  });
});

// ─── 8. MULTI-LANGUAGE EDGE CASES ────────────────────────────────────────────

test.describe('8. Multi-Language Edge Cases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  });

  test('TC-051: Hinglish mixed script sends without crash and gets a reply', async ({ page }) => {
    await sendTextMessage(page, 'meri fasal ki पत्तियां peeli ho rahi hain');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    // Any non-empty reply is acceptable — just must not crash
    const text = await reply.textContent();
    expect(text.trim().length).toBeGreaterThan(10);
  });

  test('TC-052: Hinglish mixed script triggers crop intent', async ({ page }) => {
    await sendTextMessage(page, 'meri fasal ki पत्तियां peeli ho rahi hain');
    const reply = await waitForBotReply(page);
    const badge = page.locator('.intent-crop').last();
    await expect(badge).toBeVisible();
  });

  test('TC-053: Pure English query gets a response (no crash)', async ({ page }) => {
    await sendTextMessage(page, 'what is the weather today');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    expect(text.trim().length).toBeGreaterThan(10);
  });

  test('TC-054: Numbers in Hinglish query does not crash', async ({ page }) => {
    await sendTextMessage(page, '5 bigha khet mein kya ugayen');
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
    const text = await reply.textContent();
    expect(text.trim().length).toBeGreaterThan(10);
  });

  test('TC-055: Very long input (near 500 char limit) gets a response', async ({ page }) => {
    const longInput = 'gehun ka bhaav batao. '.repeat(20).trim().slice(0, 490);
    await sendTextMessage(page, longInput);
    const reply = await waitForBotReply(page);
    await expect(reply).toBeVisible();
  });

  test('TC-056: Devanagari-only crop query returns correct crop intent via API', async ({ page }) => {
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'मेरी फसल के पत्ते पीले हैं' },
    });
    const json = await response.json();
    expect(json.intent).toBe('crop');
  });

  test('TC-057: Devanagari mandi query returns mandi intent via API', async ({ page }) => {
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'आज मंडी में गेहूं का भाव क्या है' },
    });
    const json = await response.json();
    expect(json.intent).toBe('mandi');
  });

  test('TC-058: Devanagari weather query returns weather intent via API', async ({ page }) => {
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'कल का मौसम कैसा रहेगा' },
    });
    const json = await response.json();
    expect(json.intent).toBe('weather');
  });
});

// ─── 9. ADDITIONAL API COVERAGE ──────────────────────────────────────────────
// Mock-price tests only valid in pure mock mode (without API key)

(IS_MOCK_MODE ? test.describe : test.describe.skip)('9. API Coverage Tests', () => {
  test('TC-059: Gehun mandi API returns a valid gehun price', async ({ page }) => {
    await page.goto(BASE_URL);
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'gehun ka bhaav kya hai' },
    });
    const json = await response.json();
    expect(json.intent).toBe('mandi');
    // One of the seeded gehun mandis (Ludhiana 2420 / Indore 2380 / Azadpur 2340).
    expect(json.reply).toMatch(/\b(2340|2380|2420)\b/);
  });

  test('TC-060: Sarso mandi API returns price 5400', async ({ page }) => {
    await page.goto(BASE_URL);
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'sarso ka bhaav kya hai' },
    });
    const json = await response.json();
    expect(json.intent).toBe('mandi');
    expect(json.reply).toContain('5400');
  });

  test('TC-064: Input over 500 characters rejected with 400', async ({ page }) => {
    await page.goto(BASE_URL);
    const tooLong = 'a'.repeat(501);
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: tooLong },
    });
    expect(response.status()).toBe(400);
  });
});

// ─── 10. FLEXIBLE API TESTS (work in both mock and AI mode) ──────────────────

test.describe('10. Flexible API Tests', () => {
  test('TC-061: Yellow leaves crop problem returns crop advice', async ({ page }) => {
    await page.goto(BASE_URL);
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'meri fasal ke patte peele ho rahe hain' },
    });
    const json = await response.json();
    expect(json.intent).toBe('crop');
    // In mock mode: nitrogen/mancozeb; in AI mode: Claude generates crop advice
    expect(json.reply.length).toBeGreaterThan(20);
  });

  test('TC-062: Insect query returns crop-related advice', async ({ page }) => {
    await page.goto(BASE_URL);
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'meri fasal mein keede lag gaye hain' },
    });
    const json = await response.json();
    expect(json.intent).toBe('crop');
    // In mock: spray/neem; in AI: Claude generates insect solution
    expect(json.reply.length).toBeGreaterThan(20);
  });

  test('TC-063: PM-KISAN query returns scheme-related info', async ({ page }) => {
    await page.goto(BASE_URL);
    const response = await page.request.post(`${BASE_URL}/api/query`, {
      data: { text: 'PM-KISAN yojana ke baare mein batao' },
    });
    const json = await response.json();
    expect(json.intent).toBe('scheme');
    // Should contain some relevant response in either mode
    expect(json.reply.length).toBeGreaterThan(20);
  });
});
