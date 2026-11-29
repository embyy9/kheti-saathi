/**
 * Kheti Saathi — YouTube demo recorder
 *
 * Uses Playwright's built-in video recording (no ffmpeg needed).
 * Output: demo/kheti-saathi-demo.webm  (re-encode to mp4 with ffmpeg at the end)
 *
 * Usage:  node demo/record-demo.js
 */

const path = require('path');
const { chromium } = require(path.join(__dirname, '../node_modules/playwright'));
const { execSync, spawn } = require('child_process');
const fs   = require('fs');

const OUT_DIR  = path.join(__dirname);
const OUT_MP4  = path.join(OUT_DIR, 'kheti-saathi-demo.mp4');
const APP_URL  = 'http://localhost:3000';

const SCRIPT = [
  { type: 'title',    text: 'खेती साथी',    sub: 'आपका खेती सहायक — बोलो या लिखो', wait: 2800 },
  { type: 'title',    text: 'Problem',       sub: '86% Indian farmers have no expert\nnearby when crops fail', wait: 2800 },
  { type: 'title',    text: 'Solution',      sub: 'Ask in Hindi or Hinglish\nGet instant advice by voice', wait: 2600 },
  { type: 'wait',     ms: 1000 },

  { type: 'subtitle', text: 'A farmer notices yellowing leaves...', wait: 1600 },
  { type: 'send',     text: 'Meri fasal ke patte peele ho rahe hain — kya karoon?', wait: 3600 },

  { type: 'subtitle', text: 'Checking market prices before selling...', wait: 1600 },
  { type: 'send',     text: 'Aaj gehun ka mandi bhaav kya hai', wait: 3200 },

  { type: 'subtitle', text: 'Planning spray schedule — checking weather...', wait: 1600 },
  { type: 'send',     text: 'Kal mausam kaisa rahega, baarish hogi kya', wait: 3200 },

  { type: 'subtitle', text: 'Asking about government support...', wait: 1600 },
  { type: 'send',     text: 'PM-KISAN yojana kya hai aur kaise milega', wait: 3200 },

  { type: 'subtitle', text: 'Hindi script works too...', wait: 1600 },
  { type: 'send',     text: 'दिसंबर में कौन सा फसल करना अच्छा रहेगा', wait: 3400 },

  { type: 'subtitle', text: 'Specific pest control advice...', wait: 1600 },
  { type: 'send',     text: 'Cotton bollworm ka ilaj batao', wait: 3400 },

  { type: 'wait',     ms: 1200 },
  { type: 'title',    text: 'खेती साथी',    sub: 'Voice · Hindi · Hinglish\ngithub.com/embyy9/kheti-saathi', wait: 4000 },
];

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function injectSubtitle(page, text) {
  await page.evaluate((t) => {
    let el = document.getElementById('__ds__');
    if (!el) {
      el = document.createElement('div');
      el.id = '__ds__';
      el.style.cssText = [
        'position:fixed', 'bottom:20px', 'left:50%', 'transform:translateX(-50%)',
        'background:rgba(0,0,0,0.75)', 'color:#fff', 'padding:10px 20px',
        'border-radius:30px', 'font-size:14px', 'font-family:sans-serif',
        'font-weight:600', 'z-index:9999', 'max-width:85%', 'text-align:center',
        'line-height:1.4', 'display:none',
      ].join(';');
      document.body.appendChild(el);
    }
    el.textContent = t;
    el.style.display = t ? 'block' : 'none';
  }, text);
}

async function showTitleCard(page, title, sub) {
  await page.evaluate(({ title, sub }) => {
    let el = document.getElementById('__tc__');
    if (!el) {
      el = document.createElement('div');
      el.id = '__tc__';
      el.style.cssText = [
        'position:fixed', 'inset:0', 'background:#1a3a1a',
        'display:flex', 'flex-direction:column', 'align-items:center',
        'justify-content:center', 'z-index:99999', 'padding:28px',
      ].join(';');
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div style="font-size:2.2rem;font-weight:900;color:#fff;font-family:sans-serif;text-align:center;line-height:1.15;margin-bottom:14px;">${title}</div>
      <div style="font-size:1rem;color:rgba(255,255,255,0.78);font-family:sans-serif;text-align:center;line-height:1.5;white-space:pre-line;">${sub}</div>
    `;
    el.style.display = 'flex';
  }, { title, sub });
}

async function hideTitleCard(page) {
  await page.evaluate(() => {
    const el = document.getElementById('__tc__');
    if (el) el.style.display = 'none';
  });
}

async function sendMessage(page, text) {
  const ta = page.locator('#text-input');
  await ta.fill(text);
  await sleep(400);
  await page.locator('#send-btn').click();
}

async function waitForBotReply(page) {
  try {
    await page.waitForSelector('.typing-bubble', { timeout: 3000 });
    await page.waitForSelector('.typing-bubble', { state: 'hidden', timeout: 8000 });
  } catch {}
  await sleep(500);
}

async function main() {
  console.log('Launching browser with video recording...');

  const browser = await chromium.launch({
    headless: false,
    args: ['--window-size=430,900', '--window-position=100,40'],
  });

  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 390, height: 844 },
    },
  });

  const page = await ctx.newPage();

  await page.goto(APP_URL, { waitUntil: 'networkidle' });
  await sleep(2000);

  await page.waitForSelector('.bot-bubble', { timeout: 8000 });
  await sleep(600);

  // Run the demo
  for (const step of SCRIPT) {
    if (step.type === 'title') {
      await showTitleCard(page, step.text, step.sub);
      await sleep(step.wait || 2500);
      await hideTitleCard(page);
      await sleep(400);

    } else if (step.type === 'subtitle') {
      await injectSubtitle(page, step.text);
      await sleep(step.wait || 1600);
      await injectSubtitle(page, '');

    } else if (step.type === 'send') {
      await injectSubtitle(page, `🎙 "${step.text}"`);
      await sleep(900);
      await sendMessage(page, step.text);
      await waitForBotReply(page);
      await sleep(step.wait || 2800);
      await injectSubtitle(page, '');
      await sleep(400);

    } else if (step.type === 'wait') {
      await sleep(step.ms || 1000);
    }
  }

  await sleep(1500);

  // Close — this flushes the video
  const videoPath = await page.video().path();
  await ctx.close();
  await browser.close();

  console.log(`\nVideo recorded: ${videoPath}`);
  console.log('Converting to MP4...');

  execSync(`ffmpeg -y -i "${videoPath}" -vcodec libx264 -crf 20 -preset fast -pix_fmt yuv420p "${OUT_MP4}"`, {
    stdio: 'inherit',
  });

  fs.unlinkSync(videoPath);

  const stat = fs.statSync(OUT_MP4);
  console.log(`\n✓ Demo saved: ${OUT_MP4} (${(stat.size / 1024 / 1024).toFixed(1)} MB)`);
  console.log('\nNext steps:');
  console.log('  1. Upload to YouTube');
  console.log('  2. Update README.md with the YouTube URL');
}

main().catch(err => { console.error(err); process.exit(1); });
