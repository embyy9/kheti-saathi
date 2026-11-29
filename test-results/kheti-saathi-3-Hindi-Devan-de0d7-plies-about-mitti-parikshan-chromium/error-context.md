# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: kheti-saathi.spec.js >> 3. Hindi / Devanagari Input Tests >> TC-021: Devanagari soil testing query → bot replies about mitti parikshan
- Location: tests/kheti-saathi.spec.js:221:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - banner [ref=e2]:
    - generic [ref=e3]:
      - generic [ref=e4]: 🌱
      - generic [ref=e5]:
        - generic [ref=e6]: खेती साथी
        - generic [ref=e7]: आपका खेती सहायक · बोलो या लिखो
    - generic [ref=e8]:
      - button "App ke baare mein" [ref=e9] [cursor=pointer]
      - generic [ref=e12]: हिंदी
  - main [ref=e14]:
    - generic [ref=e15]:
      - paragraph [ref=e16]: खेत से मंडी तक · हमेशा आपके साथ
      - heading "नमस्ते, किसान भाई!" [level=1] [ref=e17]
      - paragraph [ref=e18]: आज क्या जानना चाहते हो?
    - generic [ref=e19]:
      - generic [ref=e20]:
        - button "Sawaalon ke udaaharan ▾" [expanded] [ref=e21] [cursor=pointer]:
          - text: Sawaalon ke udaaharan
          - generic [ref=e22]: ▾
        - generic [ref=e23]: अभी लाइव मार्केट और मौसम डेटा नहीं है
      - generic [ref=e24]:
        - button "🌱 Fasal ki Samasya" [ref=e25] [cursor=pointer]
        - button "📊 Mandi Bhaav" [ref=e26] [cursor=pointer]
        - button "☀️ Kal ka Mausam" [ref=e27] [cursor=pointer]
    - main "Chat conversation" [ref=e29]:
      - generic [ref=e30]:
        - generic [ref=e31]: 🌾
        - generic [ref=e32]:
          - text: Namaste! Main Kheti Saathi hoon — aapka kisan dost. Fasal ki samasya, mandi bhaav, ya mausam — kuch bhi poochho!
          - generic [ref=e33]: 06:18 pm
      - generic [ref=e34]:
        - generic [ref=e35]: 👤
        - generic [ref=e36]:
          - text: मिट्टी परीक्षण कैसे कराएं
          - generic [ref=e37]: 06:18 pm
      - generic [ref=e38]:
        - generic [ref=e39]: 🌾
        - generic [ref=e40]:
          - generic [ref=e41]: Fasal
          - text: मिट्टी जांच बहुत आसान है भाई। खेत के 4-5 जगह से थोड़ी-थोड़ी मिट्टी लो, मिलाओ और नजदीकी कृषि केंद्र पर दे दो — 200-300 रुपए लगते हैं, 15 दिन में रिपोर्ट आ जाती है।तुम्हारे नजदीक कौन सा शहर है?
          - generic [ref=e42]: 06:18 pm
    - generic [ref=e43]:
      - generic [ref=e44]: Bol raha hoon...
      - textbox "यहाँ लिखो या माइक बटन दबाओ..." [ref=e50]
      - generic [ref=e51]:
        - generic [ref=e52]:
          - button "Microphone" [ref=e53] [cursor=pointer]
          - generic [ref=e56]: माइक दबाएं या ऊपर टाइप करें
        - button "Send" [active] [ref=e57] [cursor=pointer]
    - generic [ref=e60]: डेमो ऐप — असली डेटा अभी कनेक्ट नहीं है
```

# Test source

```ts
  127 |     // Bot should reply about crop issue
  128 |     const text = await reply.textContent();
  129 |     expect(text.length).toBeGreaterThan(20);
  130 |   });
  131 | 
  132 |   test('TC-012: Market prices chip sends mandi query and bot replies with "bhaav"', async ({ page }) => {
  133 |     const reply = await clickChipAndWaitReply(page, 'Mandi Bhaav');
  134 |     await expect(reply).toContainText('bhaav');
  135 |   });
  136 | 
  137 |   test('TC-013: Weather chip sends weather query and bot replies with "mausam" content', async ({ page }) => {
  138 |     const reply = await clickChipAndWaitReply(page, 'Kal ka Mausam');
  139 |     await expect(reply).toBeVisible();
  140 |     const text = await reply.textContent();
  141 |     // Weather responses mention days / temperature or baarish
  142 |     const hasWeatherContent = /din|degree|barish|mausam|baarish|sambhawna|dhoop/i.test(text);
  143 |     expect(hasWeatherContent).toBe(true);
  144 |   });
  145 | 
  146 |   test('TC-014: Type sarso crop query → bot replies about crop', async ({ page }) => {
  147 |     await sendTextMessage(page, 'meri sarso ke patte peele ho rahe hain');
  148 |     const reply = await waitForBotReply(page);
  149 |     await expect(reply).toBeVisible();
  150 |     const text = await reply.textContent();
  151 |     // Should match yellow-leaf crop problem keywords
  152 |     const hasCropAdvice = /patte|nitrogen|urea|fungal|mancozeb|peele/i.test(text);
  153 |     expect(hasCropAdvice).toBe(true);
  154 |   });
  155 | 
  156 |   test('TC-015: Type gehun rate query → bot replies with price', async ({ page }) => {
  157 |     await sendTextMessage(page, 'aaj gehun ka rate kya hai');
  158 |     const reply = await waitForBotReply(page);
  159 |     const text = await reply.textContent();
  160 |     // Gehun has multiple mandis (Ludhiana 2420 / Indore 2380 / Azadpur 2340);
  161 |     // assert a real gehun quote rather than one brittle market figure.
  162 |     expect(/gehun/i.test(text)).toBe(true);
  163 |     expect(/\b(2340|2380|2420)\b/.test(text)).toBe(true);
  164 |   });
  165 | 
  166 |   test('TC-016: Type weather query in Hinglish → bot replies about weather', async ({ page }) => {
  167 |     await sendTextMessage(page, 'kal mausam kaisa rahega');
  168 |     const reply = await waitForBotReply(page);
  169 |     await expect(reply).toBeVisible();
  170 |     const text = await reply.textContent();
  171 |     const hasWeatherContent = /din|degree|barish|mausam|baarish|sambhawna|dhoop/i.test(text);
  172 |     expect(hasWeatherContent).toBe(true);
  173 |   });
  174 | });
  175 | 
  176 | // ─── 3. HINDI/DEVANAGARI INPUT TESTS ─────────────────────────────────────────
  177 | 
  178 | test.describe('3. Hindi / Devanagari Input Tests', () => {
  179 |   test.beforeEach(async ({ page }) => {
  180 |     await page.goto(BASE_URL);
  181 |     await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  182 |   });
  183 | 
  184 |   test('TC-017: Devanagari insect query → bot replies about keede', async ({ page }) => {
  185 |     await sendTextMessage(page, 'मेरे खेत में कीड़े लग गए हैं');
  186 |     const reply = await waitForBotReply(page);
  187 |     await expect(reply).toBeVisible();
  188 |     const text = await reply.textContent();
  189 |     const hasInsectContent = /keeda|keede|neem|spray|imidacloprid|aphid|makkhee/i.test(text);
  190 |     expect(hasInsectContent).toBe(true);
  191 |   });
  192 | 
  193 |   test('TC-018: Devanagari gehun mandi query → bot replies with mandi price', async ({ page }) => {
  194 |     await sendTextMessage(page, 'आज मंडी में गेहूं का भाव क्या है');
  195 |     const reply = await waitForBotReply(page);
  196 |     await expect(reply).toBeVisible();
  197 |     const text = await reply.textContent();
  198 |     // Should contain price or mandi reference
  199 |     const hasMandi = /2340|mandi|bhaav|quintal|rupye/i.test(text);
  200 |     expect(hasMandi).toBe(true);
  201 |   });
  202 | 
  203 |   test('TC-019: Devanagari weather query → bot replies about mausam', async ({ page }) => {
  204 |     await sendTextMessage(page, 'कल का मौसम कैसा रहेगा');
  205 |     const reply = await waitForBotReply(page);
  206 |     await expect(reply).toBeVisible();
  207 |     const text = await reply.textContent();
  208 |     const hasWeather = /din|degree|barish|mausam|sambhawna|dhoop/i.test(text);
  209 |     expect(hasWeather).toBe(true);
  210 |   });
  211 | 
  212 |   test('TC-020: Devanagari PM-KISAN query → bot replies about govt scheme', async ({ page }) => {
  213 |     await sendTextMessage(page, 'PM-KISAN योजना के बारे में बताओ');
  214 |     const reply = await waitForBotReply(page);
  215 |     await expect(reply).toBeVisible();
  216 |     const text = await reply.textContent();
  217 |     const hasScheme = /PM-KISAN|6000|yojana|bima|kisan credit|KCC|pmkisan/i.test(text);
  218 |     expect(hasScheme).toBe(true);
  219 |   });
  220 | 
  221 |   test('TC-021: Devanagari soil testing query → bot replies about mitti parikshan', async ({ page }) => {
  222 |     await sendTextMessage(page, 'मिट्टी परीक्षण कैसे कराएं');
  223 |     const reply = await waitForBotReply(page);
  224 |     await expect(reply).toBeVisible();
  225 |     const text = await reply.textContent();
  226 |     const hasSoil = /mitti|KVK|parikshan|soil|pH|NPK|test/i.test(text);
> 227 |     expect(hasSoil).toBe(true);
      |                     ^ Error: expect(received).toBe(expected) // Object.is equality
  228 |   });
  229 | });
  230 | 
  231 | // ─── 4. INFO MODAL TESTS ──────────────────────────────────────────────────────
  232 | 
  233 | test.describe('4. Info Modal Tests', () => {
  234 |   test.beforeEach(async ({ page }) => {
  235 |     await page.goto(BASE_URL);
  236 |   });
  237 | 
  238 |   test('TC-022: Info button (ℹ icon) visible in header', async ({ page }) => {
  239 |     await expect(page.locator('#info-btn')).toBeVisible();
  240 |   });
  241 | 
  242 |   test('TC-023: Clicking info button opens modal', async ({ page }) => {
  243 |     await page.click('#info-btn');
  244 |     const modal = page.locator('#info-modal');
  245 |     await expect(modal).toHaveClass(/open/);
  246 |   });
  247 | 
  248 |   test('TC-024: Modal shows "Kheti Saathi kya kar sakta hai?"', async ({ page }) => {
  249 |     await page.click('#info-btn');
  250 |     await expect(page.locator('.info-modal-title')).toContainText('Kheti Saathi kya kar sakta hai?');
  251 |   });
  252 | 
  253 |   test('TC-025: Modal shows all 5 feature items', async ({ page }) => {
  254 |     await page.click('#info-btn');
  255 |     const items = page.locator('.info-item');
  256 |     await expect(items).toHaveCount(5);
  257 |   });
  258 | 
  259 |   test('TC-026: Modal feature items cover Fasal, Mandi, Mausam, Yojana, Hindi', async ({ page }) => {
  260 |     await page.click('#info-btn');
  261 |     const modalBox = page.locator('.info-modal-box');
  262 |     await expect(modalBox).toContainText('Fasal ki Samasya');
  263 |     await expect(modalBox).toContainText('Mandi Bhaav');
  264 |     await expect(modalBox).toContainText('Mausam Jaankari');
  265 |     await expect(modalBox).toContainText('Sarkari Yojana');
  266 |     await expect(modalBox).toContainText('Hindi aur Hinglish');
  267 |   });
  268 | 
  269 |   test('TC-027: "Shuru Karte Hain" button closes modal', async ({ page }) => {
  270 |     await page.click('#info-btn');
  271 |     await expect(page.locator('#info-modal')).toHaveClass(/open/);
  272 |     await page.click('.info-modal-cta');
  273 |     await expect(page.locator('#info-modal')).not.toHaveClass(/open/);
  274 |   });
  275 | 
  276 |   test('TC-028: Close (✕) button closes modal', async ({ page }) => {
  277 |     await page.click('#info-btn');
  278 |     await expect(page.locator('#info-modal')).toHaveClass(/open/);
  279 |     await page.click('.info-modal-close');
  280 |     await expect(page.locator('#info-modal')).not.toHaveClass(/open/);
  281 |   });
  282 | 
  283 |   test('TC-029: Clicking outside modal (on backdrop) closes modal', async ({ page }) => {
  284 |     await page.click('#info-btn');
  285 |     await expect(page.locator('#info-modal')).toHaveClass(/open/);
  286 |     // Click on the modal overlay itself (not the inner box)
  287 |     await page.locator('#info-modal').dispatchEvent('click');
  288 |     await expect(page.locator('#info-modal')).not.toHaveClass(/open/);
  289 |   });
  290 | 
  291 |   test('TC-030: Body scroll is locked when modal is open', async ({ page }) => {
  292 |     await page.click('#info-btn');
  293 |     const overflow = await page.evaluate(() => document.body.style.overflow);
  294 |     expect(overflow).toBe('hidden');
  295 |   });
  296 | 
  297 |   test('TC-031: Body scroll is restored after modal closes', async ({ page }) => {
  298 |     await page.click('#info-btn');
  299 |     await page.click('.info-modal-cta');
  300 |     const overflow = await page.evaluate(() => document.body.style.overflow);
  301 |     expect(overflow).toBe('');
  302 |   });
  303 | });
  304 | 
  305 | // ─── 5. CHAT UI TESTS ────────────────────────────────────────────────────────
  306 | 
  307 | test.describe('5. Chat UI Tests', () => {
  308 |   test.beforeEach(async ({ page }) => {
  309 |     await page.goto(BASE_URL);
  310 |     await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  311 |   });
  312 | 
  313 |   test('TC-032: User messages appear in right-aligned green bubbles', async ({ page }) => {
  314 |     await sendTextMessage(page, 'test user message');
  315 |     const userRow = page.locator('.user-row').last();
  316 |     await expect(userRow).toBeVisible();
  317 |     // Check the bubble element exists inside the row
  318 |     const userBubble = userRow.locator('.user-bubble');
  319 |     await expect(userBubble).toBeVisible();
  320 |   });
  321 | 
  322 |   test('TC-033: Bot messages appear in left-aligned bot-row with 🌾 avatar', async ({ page }) => {
  323 |     // Greeting is already there
  324 |     const botRow = page.locator('.bot-row').first();
  325 |     await expect(botRow).toBeVisible();
  326 |     const avatar = botRow.locator('.bubble-avatar');
  327 |     await expect(avatar).toContainText('🌾');
```