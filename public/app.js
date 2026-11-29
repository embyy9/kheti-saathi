/* Kheti Saathi — Voice + Chat App
 *
 * State machine: IDLE → LISTENING → PROCESSING → SPEAKING → IDLE
 * No wake phrase required — mic button directly starts listening.
 */

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;
const speaker = KhetiSpeech.createSpeaker(synth, SpeechSynthesisUtterance, {
  onStart: () => { setState('SPEAKING'); setStatus('Jawab sunaiye...'); },
  onEnd: () => setState('IDLE'),
  onError: error => {
    setState('IDLE');
    setStatus(error === 'hindi-voice-unavailable'
      ? 'Hindi voice nahi mili. Chrome mein kholiye ya device settings mein Hindi voice install karein.'
      : 'Awaaz poori nahi ho paayi — kripya upar jawab padhein.');
  }
});

let appState    = 'IDLE';
let recog       = null;
let lastReply   = '';
let lastIntent  = 'unknown';
let lastQuery   = '';          // FIX UX-10: store for retry button
// Tab-local memory: completed turns only, never greetings or network errors.
let conversationHistory = [];
const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_CHARACTERS = 12000;
let voicesReady = false;
let typingRow   = null;
let sessionIsVoice = false;    // FIX VOICE-06: track voice vs text session

// Speech recognition language. The advisory content (mock + Claude prompt)
// is Hindi/Hinglish, so recognition is fixed to hi-IN.
const RECOG_LANG = 'hi-IN';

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
  const text = 'नमस्ते! मैं खेती साथी हूँ। फसल, मंडी भाव या मौसम के बारे में अपना सवाल बताइए।';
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

  // Skip TTS on subsequent visits (use localStorage to remember)
  const hasVisited = localStorage.getItem('kheti_visited');
  if (hasVisited) {
    setStatus('Mic button dabao ya neeche type karein');
  } else {
    localStorage.setItem('kheti_visited', '1');
    // Speak greeting only on first visit
    speaker.speak(text, () => setStatus('Mic button dabao ya neeche type karein'));
  }
}

// ── Mic button ────────────────────────────────────────────────────────────
function onMicClick() {
  if (appState === 'LISTENING') {
    stopListening();
    return;
  }
  if (appState === 'SPEAKING') {
    speaker.cancel();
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
  recog.lang            = RECOG_LANG;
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
  if (appState === 'PROCESSING') return;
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
  if (appState === 'PROCESSING') return;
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
  if (!text.trim() || appState === 'PROCESSING') return;
  text = text.trim();

  lastQuery = text;   // FIX UX-10: store for retry button

  if (appState === 'SPEAKING') speaker.cancel();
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
      body:    JSON.stringify({ text, history: conversationHistory }),
      signal:  AbortSignal.timeout(15000),
    });

    if (!res.ok) throw new Error('server');
    const data = await res.json();
    if (typeof data.reply !== 'string' || !data.reply.trim() || data.intent === 'error') {
      throw new Error('invalid reply');
    }
    data.reply = KhetiSpeech.respectfulReply(data.reply);
    conversationHistory.push(
      { role: 'user', content: text },
      { role: 'assistant', content: data.reply.trim().slice(0, 2000) }
    );
    while (conversationHistory.length > MAX_HISTORY_MESSAGES ||
      conversationHistory.reduce((total, message) => total + message.content.length, 0) > MAX_HISTORY_CHARACTERS) {
      conversationHistory.splice(0, 2);
    }

    removeTypingIndicator();
    lastReply  = data.reply;
    lastIntent = data.intent || 'unknown';
    addBotBubble(data.reply, data.intent || 'unknown');

    // FIX VOICE-06: Auto-restart mic after TTS if voice session
    speaker.speak(data.reply, () => {
      if (sessionIsVoice) {
        setTimeout(() => {
          if (!sessionIsVoice || appState !== 'IDLE') return;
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

    speaker.speak(msg, () => setState('IDLE'));
  }
}

// ── Hindi Number-to-Words (FIX VOICE-01) ─────────────────────────────────
function hindiNumToWords(n) {
  return KhetiSpeech.numberWords(n);
}

// ── TTS Preprocessing (FIX VOICE-01, VOICE-04, VOICE-07) ─────────────────
function preprocessForTTS(text) {
  return KhetiSpeech.preprocess(text);
}

// ── Speech synthesis (FIX VOICE-01/04/05/06/07/08/09) ────────────────────
function speakText(text, onDone) {
  speaker.speak(text, onDone);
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
