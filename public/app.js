/* Kheti Saathi — Voice + Chat App
 *
 * State machine: IDLE → LISTENING → PROCESSING → SPEAKING → IDLE
 * No wake phrase required — mic button directly starts listening.
 */

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

let appState    = 'IDLE';
let recog       = null;
let lastReply   = '';
let lastIntent  = 'unknown';
let lastQuery   = '';          // FIX UX-10: store for retry button
let voicesReady = false;
let typingRow   = null;
let sessionIsVoice = false;    // FIX VOICE-06: track voice vs text session

// Language state (FIX LANG-07)
const LANG_CYCLE = ['hi-IN', 'mr-IN', 'pa-IN', 'bn-IN', 'or-IN'];
const LANG_LABELS = { 'hi-IN': 'हिं', 'mr-IN': 'मर', 'pa-IN': 'ਪੰ', 'bn-IN': 'বাং', 'or-IN': 'ଓ' };
let currentLang = localStorage.getItem('ks-lang') || 'hi-IN';

// DOM refs
let chatArea, statusEl, liveTranscript, micBtn, micIcon, stopIcon, textInput, sendBtn;

// ── Boot ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  chatArea       = document.getElementById('chat-area');
  statusEl       = document.getElementById('status');
  liveTranscript = document.getElementById('live-transcript');
  micBtn         = document.getElementById('mic-btn');
  micIcon        = document.getElementById('mic-icon');
  stopIcon       = document.getElementById('stop-icon');
  textInput      = document.getElementById('text-input');
  sendBtn        = document.getElementById('send-btn');

  micBtn.addEventListener('click', onMicClick);
  sendBtn.addEventListener('click', onSendClick);
  textInput.addEventListener('keydown', onTextKeydown);
  textInput.addEventListener('input', autoResizeTextarea);

  // Prime voice list (Chrome loads voices async)
  synth.getVoices();
  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = () => { voicesReady = true; };
  } else {
    voicesReady = true;
  }

  // FIX LANG-07: Wire up language pill
  const langPill = document.querySelector('.lang-pill');
  if (langPill) {
    langPill.textContent = LANG_LABELS[currentLang] || 'हिं';
    langPill.style.cursor = 'pointer';
    langPill.title = 'Bhasha badlein — Click to change language';
    langPill.addEventListener('click', cycleLang);
  }

  // FIX UX-14: Escape key closes info modal
  document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('info-modal');
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      toggleInfoModal();
    }
  });

  checkHealth();
  greet();
});

// ── Health ────────────────────────────────────────────────────────────────
async function checkHealth() {
  try {
    const r    = await fetch('/api/health');
    const data = await r.json();
    if (data.mock_mode) {
      document.getElementById('mock-badge').classList.add('visible');
    }
  } catch (_) {}
}

// ── Greeting ──────────────────────────────────────────────────────────────
function greet() {
  const text = 'Namaste! Main Kheti Saathi hoon — aapka kisan dost. Fasal ki samasya, mandi bhaav, ya mausam — kuch bhi poochho!';
  addBotBubble(text, 'unknown');

  // FIX VOICE-02: Handle no-SpeechRec case with in-chat bubble + disabled mic
  if (!SpeechRec) {
    addBotBubble('Aapka browser voice (mic) support nahi karta. Chrome ya Android browser use karein, ya neeche type karein.', 'unknown');
    // Visually disable mic button
    if (micBtn) {
      micBtn.style.opacity = '0.35';
      micBtn.style.pointerEvents = 'none';
      micBtn.setAttribute('title', 'Voice is not supported in this browser');
    }
    // One-time banner at top of chat
    const banner = document.createElement('div');
    banner.className = 'browser-warn-banner';
    banner.textContent = 'Chrome ya Android browser mein kholen — voice ke liye';
    if (chatArea) chatArea.prepend(banner);
    return;
  }

  // Speak greeting, then wait for user (don't auto-start mic)
  speakText(text, () => setStatus('Mic button dabao ya neeche type karein'));
}

// ── Language cycling (FIX LANG-07) ───────────────────────────────────────
function cycleLang() {
  const idx = LANG_CYCLE.indexOf(currentLang);
  currentLang = LANG_CYCLE[(idx + 1) % LANG_CYCLE.length];
  localStorage.setItem('ks-lang', currentLang);

  const langPill = document.querySelector('.lang-pill');
  if (langPill) langPill.textContent = LANG_LABELS[currentLang] || currentLang;

  // Update live recog if active
  if (recog) {
    try { recog.abort(); } catch (_) {}
  }
  addBotBubble(`Bhasha badal gayi: ${LANG_LABELS[currentLang]}`, 'unknown');
}

// ── Mic button ────────────────────────────────────────────────────────────
function onMicClick() {
  if (appState === 'LISTENING') {
    stopListening();
    return;
  }
  if (appState === 'SPEAKING') {
    synth.cancel();
    setState('IDLE');
  }
  if (appState === 'PROCESSING') return; // ignore during processing

  startListening();
}

function startListening() {
  if (!SpeechRec) {
    setStatus('Voice support nahi hai — type karein');
    textInput.focus();
    return;
  }
  if (appState === 'LISTENING') return;

  if (recog) { try { recog.abort(); } catch (_) {} }

  recog = new SpeechRec();
  recog.lang            = currentLang;   // FIX LANG-07: use selected language
  recog.continuous      = false;
  recog.interimResults  = true;
  recog.maxAlternatives = 3;

  // FIX VOICE-06: Mark session as voice-initiated
  sessionIsVoice = true;

  recog.onstart = () => {
    setState('LISTENING');
    setStatus('Sun raha hoon... boliye');
    setLiveTranscript('');
  };

  recog.onresult = (e) => {
    let interim = '';
    let final   = '';

    for (const result of e.results) {
      if (result.isFinal) {
        // FIX LANG-04: Try alternatives — pick best non-trivial transcript
        let bestTranscript = result[0].transcript;
        // Collect all alternatives for ASR correction
        const alts = [];
        for (let i = 0; i < result.length; i++) {
          alts.push(normalizeASR(result[i].transcript));
        }
        // Use first alternative; pass all as context for future intent detection
        bestTranscript = alts[0] || bestTranscript;
        final += bestTranscript;
      } else {
        interim += result[0].transcript;
      }
    }

    if (interim) setLiveTranscript(interim + '...');
    if (final) {
      setLiveTranscript(final);
      recog.stop();
      processQuery(final);
    }
  };

  // FIX VOICE-03 + UX-09 + VOICE-10: Full error handler with all codes
  recog.onerror = (e) => {
    setLiveTranscript('');

    if (e.error === 'not-allowed') {
      // FIX VOICE-10: Don't immediately go IDLE — keep status visible briefly
      // FIX UX-09: Show actionable persistent bubble
      addBotBubble(
        'Mic ki permission nahi mili. Browser mein address bar ke paas lock icon dabaao → Microphone → Allow karein, phir page refresh karein.',
        'unknown'
      );
      setStatus('Mic block hai — permission den upar bataye tarike se');
      if (textInput) textInput.focus();
      setTimeout(() => setState('IDLE'), 4000);
      return;
    }

    const msgs = {
      'no-speech':            'Kuch sunai nahi diya — thoda jorase bolein aur phir try karein',
      'audio-capture':        'Mic nahi mili — koi aur app to mic use nahi kar raha?',
      'network':              'Net kam hai — voice ke liye internet chahiye. Type karein.',
      'aborted':              'Aawaz rok di gayi — dobara mic dabayen',
      'service-not-allowed':  'Is page par voice allow nahi hai — HTTPS chahiye',
      'language-not-supported': 'Hindi voice support nahi hai is browser mein — type karein',
    };
    setStatus(msgs[e.error] || 'Kuch gadbad hui (' + e.error + ') — phir try karein');
    setState('IDLE');
  };

  recog.onend = () => {
    setLiveTranscript('');
    if (appState === 'LISTENING') {
      setState('IDLE');
      setStatus('Mic button dabao ya type karein');
    }
  };

  try {
    recog.start();
  } catch (e) {
    setState('IDLE');
    setStatus('Mic shuru nahi hua — phir try karein');
  }
}

function stopListening() {
  if (recog) { try { recog.stop(); } catch (_) {} }
  setState('IDLE');
  setStatus('Ruk gaya');
  setLiveTranscript('');
  sessionIsVoice = false;
}

// FIX LANG-04: ASR error normalization
function normalizeASR(text) {
  return text
    .replace(/pattte/g, 'patte')
    .replace(/keede{2,}/g, 'keede')
    .replace(/bhaab/g, 'bhaav')
    .replace(/tomat/g, 'tamatar');
}

// ── Text input ────────────────────────────────────────────────────────────
function onSendClick() {
  const text = textInput.value.trim();
  if (!text) return;
  textInput.value = '';
  autoResizeTextarea();
  sessionIsVoice = false; // FIX VOICE-06: text session, don't auto-reopen mic
  processQuery(text);
}

function onTextKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    onSendClick();
  }
}

function autoResizeTextarea() {
  textInput.style.height = 'auto';
  textInput.style.height = Math.min(textInput.scrollHeight, 120) + 'px';
}

// Chip shortcuts
window.submitChip = function(text) {
  textInput.value = text;
  sessionIsVoice = false; // FIX VOICE-06: chip = text session
  processQuery(text);
  textInput.value = '';
};

// FIX UX-04: Toggle sample replies — chips visible by default; toggle only hides/shows
window.toggleSampleReplies = function() {
  const chips = document.querySelector('.chip-pills');
  const btn   = document.querySelector('.sample-pill');
  if (!chips) return;

  const isOpen = chips.style.display !== 'none';
  chips.style.display = isOpen ? 'none' : 'flex';

  // Update aria-expanded and chevron
  if (btn) {
    btn.setAttribute('aria-expanded', String(!isOpen));
    // Update chevron direction
    const chevron = btn.querySelector('.chevron');
    if (chevron) chevron.textContent = isOpen ? '▸' : '▾';
  }
};

// ── Core query flow ───────────────────────────────────────────────────────
async function processQuery(text) {
  if (!text.trim()) return;

  lastQuery = text;   // FIX UX-10: store for retry button

  if (appState === 'SPEAKING') synth.cancel();
  setState('PROCESSING');
  setStatus('Jawab dhundh raha hoon...');
  setLiveTranscript('');

  // Show user bubble
  addUserBubble(text);

  // Show typing indicator
  typingRow = addTypingIndicator();

  try {
    const res = await fetch('/api/query', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      // FIX TXT-12: Send context for conversation memory
      body:    JSON.stringify({ text, context: { lastReply, lastIntent } }),
      signal:  AbortSignal.timeout(15000),
    });

    if (!res.ok) throw new Error('server');
    const data = await res.json();

    removeTypingIndicator();
    lastReply  = data.reply;
    lastIntent = data.intent || 'unknown';
    addBotBubble(data.reply, data.intent || 'unknown');

    // FIX VOICE-06: Auto-restart mic after TTS if voice session
    speakText(data.reply, () => {
      if (sessionIsVoice) {
        setTimeout(() => {
          setStatus('Phir se boliye...');
          startListening();
        }, 600);
      } else {
        setState('IDLE');
        setStatus('Mic button dabao ya type karein');
      }
    });
  } catch (err) {
    removeTypingIndicator();
    const msg = 'Network mein dikkat hai. Phir se try karo.';

    // FIX UX-10: Add retry button inside error bubble
    const row = document.createElement('div');
    row.className = 'bubble-row bot-row';
    row.innerHTML = `
      <div class="bubble-avatar">🌾</div>
      <div class="bubble bot-bubble">
        ${escHtml(msg)}
        <br>
        <button class="retry-btn" onclick="processQuery(lastQuery)">🔄 Phir try karo</button>
        <span class="bubble-time">${timeNow()}</span>
      </div>`;
    chatArea.appendChild(row);
    scrollToBottom();

    speakText(msg, () => setState('IDLE'));
  }
}

// ── Hindi Number-to-Words (FIX VOICE-01) ─────────────────────────────────
function hindiNumToWords(n) {
  if (isNaN(n)) return String(n);
  n = Math.round(n);
  const ones = [
    '', 'ek', 'do', 'teen', 'chaar', 'paanch', 'chhah', 'saat', 'aath', 'nau', 'das',
    'gyarah', 'barah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'atharah', 'unees', 'bees'
  ];
  if (n === 0) return 'shunya';
  if (n <= 20) return ones[n];
  if (n < 100) {
    const tens = ['', '', 'bees', 'tees', 'chaalees', 'pachaas', 'saath', 'sattar', 'assee', 'nabbe'];
    return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  }
  if (n < 1000) {
    const h = ones[Math.floor(n / 100)] + ' sau';
    return h + (n % 100 ? ' ' + hindiNumToWords(n % 100) : '');
  }
  if (n < 100000) {
    const th = hindiNumToWords(Math.floor(n / 1000)) + ' hazaar';
    return th + (n % 1000 ? ' ' + hindiNumToWords(n % 1000) : '');
  }
  const l = hindiNumToWords(Math.floor(n / 100000)) + ' lakh';
  return l + (n % 100000 ? ' ' + hindiNumToWords(n % 100000) : '');
}

// ── TTS Preprocessing (FIX VOICE-01, VOICE-04, VOICE-07) ─────────────────
// Crop name map for TTS
const CROP_TTS_MAP = {
  'cotton':  'kapas',
  'maize':   'makka',
  'wheat':   'gehun',
  'rice':    'chawal',
  'tomato':  'tamatar',
  'potato':  'aalu',
  'onion':   'pyaaz',
  'mustard': 'sarso',
  'soybean': 'soyabean',
  'jaggery': 'gur',
  'gram':    'chana',
};

function preprocessForTTS(text) {
  return text
    // Numbers first — convert to Hindi words
    .replace(/\b(\d+)\b/g, (_, n) => hindiNumToWords(parseInt(n, 10)))
    .replace(/₹/g, 'rupye')
    .replace(/per quintal/gi, 'per kuintal')
    .replace(/([0-9]+)-([0-9]+)/g, '$1 se $2')
    // Abbreviations — expand to speakable form
    .replace(/\bPMFBY\b/g, 'pradhan mantri fasal bima yojana')
    .replace(/\bPM-?KISAN\b/gi, 'pradhan mantri kisan')
    .replace(/\bKCC\b/g, 'kisan credit card')
    .replace(/\bDAP\b/g, 'dee-ei-pee')
    .replace(/\bNPK\b/g, 'en-pee-kay')
    .replace(/\bMSP\b/g, 'minimum support price')
    .replace(/\bKVK\b/g, 'krishi vigyan kendra')
    .replace(/\bCSC\b/g, 'common service centre')
    // Crop name normalization (FIX VOICE-07)
    .replace(/\b(cotton|maize|wheat|rice|tomato|potato|onion|mustard|soybean|jaggery|gram)\b/gi,
      (_, w) => CROP_TTS_MAP[w.toLowerCase()] || w)
    // Structural cleanup (FIX VOICE-04)
    .replace(/•/g, ' ')
    .replace(/—/g, ', ')
    .replace(/\*/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// ── Voice selection helper (FIX VOICE-05) ────────────────────────────────
function pickHindiVoice() {
  const voices = synth.getVoices();
  return (
    voices.find(v => v.name === 'Google हिन्दी') ||
    voices.find(v => v.name.includes('Google') && v.lang === 'hi-IN') ||
    voices.find(v => v.name.includes('Lekha')) ||
    voices.find(v => v.name.includes('Hemant')) ||
    voices.find(v => v.lang === 'hi-IN' && v.localService) ||
    voices.find(v => v.lang === 'hi-IN') ||
    voices.find(v => v.lang.startsWith('hi')) ||
    voices.find(v => v.lang === 'en-IN')
  );
}

// ── Speech synthesis (FIX VOICE-01/04/05/06/07/08/09) ────────────────────
function speakText(text, onDone) {
  setState('SPEAKING');
  setStatus('Bol raha hoon...');
  synth.cancel();

  const ttsText = preprocessForTTS(text);  // FIX VOICE-01/04/07: full preprocessing

  const u = new SpeechSynthesisUtterance(ttsText);
  u.lang  = 'hi-IN';
  u.rate  = 0.82;
  u.pitch = 0.95;

  // FIX VOICE-08: keepalive interval and safety timeout
  let keepAliveInterval = null;
  let safetyTimeout     = null;

  u.onstart = () => {
    keepAliveInterval = setInterval(() => {
      if (synth.speaking) {
        synth.pause();
        setTimeout(() => { if (synth.speaking || synth.paused) synth.resume(); }, 50);
      }
    }, 10000);
    // Max speaking time: estimate 20 chars/sec at rate 0.82
    const maxMs = Math.max(15000, (ttsText.length / 20) * 1000 + 5000);
    safetyTimeout = setTimeout(() => {
      console.warn('[TTS] Safety timeout — forcing onDone');
      clearInterval(keepAliveInterval);
      synth.cancel();
      setState('IDLE');
      if (onDone) onDone();
    }, maxMs);
  };

  u.onend = () => {
    clearInterval(keepAliveInterval);
    clearTimeout(safetyTimeout);
    setState('IDLE');
    if (onDone) onDone();
  };

  // FIX VOICE-09: Show Hindi notification on TTS error (not for interrupted/canceled)
  u.onerror = (e) => {
    clearInterval(keepAliveInterval);
    clearTimeout(safetyTimeout);
    console.warn('[TTS] Error:', e.error);
    if (e.error !== 'interrupted' && e.error !== 'canceled') {
      setStatus('Awaaz nahi aayi — upar jawab padh sakate ho');
    }
    setState('IDLE');
    if (onDone) onDone();
  };

  // FIX VOICE-05: Wait for voices to load before speaking
  function doSpeak() {
    const best = pickHindiVoice();
    if (best) {
      u.voice = best;
      console.log('[TTS] Using voice:', best.name, best.lang);
    } else {
      console.warn('[TTS] No suitable voice found, using default');
    }
    if (synth.paused) synth.resume();
    synth.speak(u);
  }

  if (synth.getVoices().length > 0) {
    setTimeout(doSpeak, 50);
  } else {
    // Wait for voices to load, max 2s
    const prevHandler = synth.onvoiceschanged;
    synth.onvoiceschanged = () => {
      synth.onvoiceschanged = prevHandler || null;
      voicesReady = true;
      setTimeout(doSpeak, 50);
    };
    setTimeout(() => { if (!voicesReady) doSpeak(); }, 2000); // hard fallback
  }
}

// ── Chat bubble builders ──────────────────────────────────────────────────
function addUserBubble(text) {
  const row = document.createElement('div');
  row.className = 'bubble-row user-row';
  row.innerHTML = `
    <div class="bubble-avatar">👤</div>
    <div class="bubble user-bubble">
      ${escHtml(text)}
      <span class="bubble-time">${timeNow()}</span>
    </div>`;
  chatArea.appendChild(row);
  scrollToBottom();
}

function addBotBubble(text, intent) {
  // Remove static welcome-hint placeholder once real content arrives
  const hint = document.getElementById('welcome-hint');
  if (hint) hint.remove();

  const intentLabel = { mandi: 'Mandi Bhaav', weather: 'Mausam', crop: 'Fasal', unknown: '' }[intent] || '';
  const intentClass = `intent-${intent}`;
  const badge = intentLabel
    ? `<span class="intent-badge ${intentClass}">${intentLabel}</span><br>`
    : '';

  const row = document.createElement('div');
  row.className = 'bubble-row bot-row';
  row.innerHTML = `
    <div class="bubble-avatar">🌾</div>
    <div class="bubble bot-bubble">
      ${badge}${escHtml(text)}
      <span class="bubble-time">${timeNow()}</span>
    </div>`;
  chatArea.appendChild(row);
  scrollToBottom();
  return row;
}

function addTypingIndicator() {
  const row = document.createElement('div');
  row.className = 'bubble-row bot-row';
  row.innerHTML = `
    <div class="bubble-avatar">🌾</div>
    <div class="typing-bubble">
      <span></span><span></span><span></span>
    </div>`;
  chatArea.appendChild(row);
  scrollToBottom();
  return row;
}

function removeTypingIndicator() {
  if (typingRow && typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
  typingRow = null;
}

// ── UI helpers ────────────────────────────────────────────────────────────
function setState(s) {
  appState = s;
  document.body.dataset.state = s;

  // Toggle mic vs stop icon
  if (micIcon && stopIcon) {
    micIcon.style.display  = (s === 'LISTENING') ? 'none' : 'block';
    stopIcon.style.display = (s === 'LISTENING') ? 'block' : 'none';
  }
}

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function setLiveTranscript(msg) {
  if (liveTranscript) liveTranscript.textContent = msg;
}

function scrollToBottom() {
  chatArea.scrollTop = chatArea.scrollHeight;
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

function timeNow() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// FIX UX-14: Info modal — focus management, keyboard trap, Escape handling
window.toggleInfoModal = function() {
  const modal = document.getElementById('info-modal');
  if (!modal) return;
  const infoBtn = document.getElementById('info-btn');

  modal.classList.toggle('open');
  if (modal.classList.contains('open')) {
    document.body.style.overflow = 'hidden';
    // Move focus into modal on open
    const closeBtn = modal.querySelector('.info-modal-close');
    if (closeBtn) {
      closeBtn.setAttribute('tabindex', '0');
      setTimeout(() => closeBtn.focus(), 50);
    }
    // Add tabindex to all focusable modal elements
    modal.querySelectorAll('a, button, [tabindex]').forEach(el => {
      if (!el.getAttribute('tabindex')) el.setAttribute('tabindex', '0');
    });
    // Keyboard trap inside modal
    modal._trapHandler = (e) => {
      if (e.key !== 'Tab') return;
      const focusable = Array.from(
        modal.querySelectorAll('a, button, [tabindex="0"], input, select, textarea')
      ).filter(el => !el.disabled);
      if (!focusable.length) return;
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    modal.addEventListener('keydown', modal._trapHandler);
  } else {
    document.body.style.overflow = '';
    // Restore focus to info button on close
    if (infoBtn) setTimeout(() => infoBtn.focus(), 50);
    if (modal._trapHandler) {
      modal.removeEventListener('keydown', modal._trapHandler);
      modal._trapHandler = null;
    }
  }
};

// Close modal on backdrop click
document.addEventListener('click', (e) => {
  const modal = document.getElementById('info-modal');
  if (modal && e.target === modal) toggleInfoModal();
});

// FIX UX-04: Initialise chips as visible on first load (chips shown by default)
document.addEventListener('DOMContentLoaded', () => {
  const chips = document.querySelector('.chip-pills');
  const btn   = document.querySelector('.sample-pill');
  if (chips) {
    chips.style.display = 'flex';
  }
  if (btn) {
    // Update label to Hindi with chevron
    if (!btn.querySelector('.chevron')) {
      btn.innerHTML = 'Sawaalon ke udaaharan <span class="chevron">▾</span>';
    }
    btn.setAttribute('aria-expanded', 'true');
  }
});
