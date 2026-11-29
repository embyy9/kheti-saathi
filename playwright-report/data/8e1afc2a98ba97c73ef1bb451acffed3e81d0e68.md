# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: kheti-saathi.spec.js >> 9. API Coverage Tests >> TC-060: Sarso mandi API returns price 5400
- Location: tests/kheti-saathi.spec.js:594:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "5400"
Received string:    "Abhi sarso ka bhav 5000 se 5500 rupay quintal chal raha hai mandion mein — thoda upar neeche rehta hai.·
Aap kahan bechte ho — local mandi ya seedha trader ko?"
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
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
          - generic [ref=e33]: 06:16 pm
    - generic [ref=e34]:
      - textbox "यहाँ लिखो या माइक बटन दबाओ..." [ref=e35]
      - generic [ref=e36]:
        - generic [ref=e37]:
          - button "Microphone" [ref=e38] [cursor=pointer]
          - generic [ref=e41]: माइक दबाएं या ऊपर टाइप करें
        - button "Send" [ref=e42] [cursor=pointer]
    - generic [ref=e45]: डेमो ऐप — असली डेटा अभी कनेक्ट नहीं है
```

# Test source

```ts
  501 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  502 |       data: { text: '' },
  503 |     });
  504 |     expect(response.status()).toBe(400);
  505 |   });
  506 | });
  507 | 
  508 | // ─── 8. MULTI-LANGUAGE EDGE CASES ────────────────────────────────────────────
  509 | 
  510 | test.describe('8. Multi-Language Edge Cases', () => {
  511 |   test.beforeEach(async ({ page }) => {
  512 |     await page.goto(BASE_URL);
  513 |     await page.locator('.bot-bubble').first().waitFor({ timeout: 5000 });
  514 |   });
  515 | 
  516 |   test('TC-051: Hinglish mixed script sends without crash and gets a reply', async ({ page }) => {
  517 |     await sendTextMessage(page, 'meri fasal ki पत्तियां peeli ho rahi hain');
  518 |     const reply = await waitForBotReply(page);
  519 |     await expect(reply).toBeVisible();
  520 |     // Any non-empty reply is acceptable — just must not crash
  521 |     const text = await reply.textContent();
  522 |     expect(text.trim().length).toBeGreaterThan(10);
  523 |   });
  524 | 
  525 |   test('TC-052: Hinglish mixed script triggers crop intent', async ({ page }) => {
  526 |     await sendTextMessage(page, 'meri fasal ki पत्तियां peeli ho rahi hain');
  527 |     const reply = await waitForBotReply(page);
  528 |     const badge = page.locator('.intent-crop').last();
  529 |     await expect(badge).toBeVisible();
  530 |   });
  531 | 
  532 |   test('TC-053: Pure English query gets a response (no crash)', async ({ page }) => {
  533 |     await sendTextMessage(page, 'what is the weather today');
  534 |     const reply = await waitForBotReply(page);
  535 |     await expect(reply).toBeVisible();
  536 |     const text = await reply.textContent();
  537 |     expect(text.trim().length).toBeGreaterThan(10);
  538 |   });
  539 | 
  540 |   test('TC-054: Numbers in Hinglish query does not crash', async ({ page }) => {
  541 |     await sendTextMessage(page, '5 bigha khet mein kya ugayen');
  542 |     const reply = await waitForBotReply(page);
  543 |     await expect(reply).toBeVisible();
  544 |     const text = await reply.textContent();
  545 |     expect(text.trim().length).toBeGreaterThan(10);
  546 |   });
  547 | 
  548 |   test('TC-055: Very long input (near 500 char limit) gets a response', async ({ page }) => {
  549 |     const longInput = 'gehun ka bhaav batao. '.repeat(20).trim().slice(0, 490);
  550 |     await sendTextMessage(page, longInput);
  551 |     const reply = await waitForBotReply(page);
  552 |     await expect(reply).toBeVisible();
  553 |   });
  554 | 
  555 |   test('TC-056: Devanagari-only crop query returns correct crop intent via API', async ({ page }) => {
  556 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  557 |       data: { text: 'मेरी फसल के पत्ते पीले हैं' },
  558 |     });
  559 |     const json = await response.json();
  560 |     expect(json.intent).toBe('crop');
  561 |   });
  562 | 
  563 |   test('TC-057: Devanagari mandi query returns mandi intent via API', async ({ page }) => {
  564 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  565 |       data: { text: 'आज मंडी में गेहूं का भाव क्या है' },
  566 |     });
  567 |     const json = await response.json();
  568 |     expect(json.intent).toBe('mandi');
  569 |   });
  570 | 
  571 |   test('TC-058: Devanagari weather query returns weather intent via API', async ({ page }) => {
  572 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  573 |       data: { text: 'कल का मौसम कैसा रहेगा' },
  574 |     });
  575 |     const json = await response.json();
  576 |     expect(json.intent).toBe('weather');
  577 |   });
  578 | });
  579 | 
  580 | // ─── 9. ADDITIONAL API COVERAGE ──────────────────────────────────────────────
  581 | 
  582 | test.describe('9. API Coverage Tests', () => {
  583 |   test('TC-059: Gehun mandi API returns a valid gehun price', async ({ page }) => {
  584 |     await page.goto(BASE_URL);
  585 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  586 |       data: { text: 'gehun ka bhaav kya hai' },
  587 |     });
  588 |     const json = await response.json();
  589 |     expect(json.intent).toBe('mandi');
  590 |     // One of the seeded gehun mandis (Ludhiana 2420 / Indore 2380 / Azadpur 2340).
  591 |     expect(json.reply).toMatch(/\b(2340|2380|2420)\b/);
  592 |   });
  593 | 
  594 |   test('TC-060: Sarso mandi API returns price 5400', async ({ page }) => {
  595 |     await page.goto(BASE_URL);
  596 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  597 |       data: { text: 'sarso ka bhaav kya hai' },
  598 |     });
  599 |     const json = await response.json();
  600 |     expect(json.intent).toBe('mandi');
> 601 |     expect(json.reply).toContain('5400');
      |                        ^ Error: expect(received).toContain(expected) // indexOf
  602 |   });
  603 | 
  604 |   test('TC-061: Yellow leaves crop problem returns nitrogen/fungal advice', async ({ page }) => {
  605 |     await page.goto(BASE_URL);
  606 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  607 |       data: { text: 'meri fasal ke patte peele ho rahe hain' },
  608 |     });
  609 |     const json = await response.json();
  610 |     expect(json.intent).toBe('crop');
  611 |     expect(json.reply).toMatch(/nitrogen|urea|fungal|mancozeb/i);
  612 |   });
  613 | 
  614 |   test('TC-062: Insect query returns spray advice', async ({ page }) => {
  615 |     await page.goto(BASE_URL);
  616 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  617 |       data: { text: 'meri fasal mein keede lag gaye hain' },
  618 |     });
  619 |     const json = await response.json();
  620 |     expect(json.intent).toBe('crop');
  621 |     expect(json.reply).toMatch(/spray|neem|imidacloprid/i);
  622 |   });
  623 | 
  624 |   test('TC-063: PM-KISAN query returns scheme info', async ({ page }) => {
  625 |     await page.goto(BASE_URL);
  626 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  627 |       data: { text: 'PM-KISAN yojana ke baare mein batao' },
  628 |     });
  629 |     const json = await response.json();
  630 |     expect(json.intent).toBe('scheme');
  631 |     expect(json.reply).toMatch(/PM-KISAN|6000|pmkisan/i);
  632 |   });
  633 | 
  634 |   test('TC-064: Input over 500 characters rejected with 400', async ({ page }) => {
  635 |     await page.goto(BASE_URL);
  636 |     const tooLong = 'a'.repeat(501);
  637 |     const response = await page.request.post(`${BASE_URL}/api/query`, {
  638 |       data: { text: tooLong },
  639 |     });
  640 |     expect(response.status()).toBe(400);
  641 |   });
  642 | });
  643 | 
```