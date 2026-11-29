/* Kheti Saathi — Voice + Chat App
 *
 * State machine: IDLE → LISTENING → PROCESSING → SPEAKING → IDLE
 * No wake phrase required — mic button directly starts listening.
 */

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

let appState  = 'IDLE';
let recog     = null;
let lastReply = '';
let voicesReady = false;
let typingRow   = null;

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

  if (!SpeechRec) {
    setStatus('Voice support nahi hai — type karein');
    return;
  }

  // Speak greeting, then wait for user (don't auto-start mic)
  speakText(text, () => setStatus('Mic button dabao ya neeche type karein'));
}

// ── Mic button ────────────────────────────────────────────────────────────
function onMicClick() {
  if (appState === 'LISTENING') {
    // Stop listening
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
  recog.lang            = 'hi-IN';
  recog.continuous      = false;
  recog.interimResults  = true;
  recog.maxAlternatives = 3;

  recog.onstart = () => {
    setState('LISTENING');
    setStatus('Sun raha hoon... boliye');
    setLiveTranscript('');
  };

  recog.onresult = (e) => {
    let interim = '';
    let final   = '';
    for (const result of e.results) {
      if (result.isFinal) final   += result[0].transcript;
      else                interim += result[0].transcript;
    }

    if (interim) setLiveTranscript(interim + '...');
    if (final) {
      setLiveTranscript(final);
      recog.stop();
      processQuery(final);
    }
  };

  recog.onerror = (e) => {
    setLiveTranscript('');
    if (e.error === 'no-speech') {
      setStatus('Kuch sunai nahi diya — phir try karein');
      setState('IDLE');
      return;
    }
    if (e.error === 'not-allowed') {
      setStatus('Mic ki permission nahi hai — browser settings check karein');
      setState('IDLE');
      return;
    }
    setStatus('Kuch gadbad hui — phir try karein');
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
}

// ── Text input ────────────────────────────────────────────────────────────
function onSendClick() {
  const text = textInput.value.trim();
  if (!text) return;
  textInput.value = '';
  autoResizeTextarea();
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
  processQuery(text);
  textInput.value = '';
};

window.toggleSampleReplies = function() {
  const chips = document.querySelector('.chip-pills');
  if (!chips) return;
  chips.style.display = chips.style.display === 'none' ? 'flex' : 'none';
};

// ── Core query flow ───────────────────────────────────────────────────────
async function processQuery(text) {
  if (!text.trim()) return;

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
      body:    JSON.stringify({ text }),
      signal:  AbortSignal.timeout(15000),
    });

    if (!res.ok) throw new Error('server');
    const data = await res.json();

    removeTypingIndicator();
    lastReply = data.reply;
    addBotBubble(data.reply, data.intent || 'unknown');
    speakText(data.reply, () => {
      setState('IDLE');
      setStatus('Mic button dabao ya type karein');
    });
  } catch (err) {
    removeTypingIndicator();
    const msg = 'Network mein dikkat hai. Phir se try karein.';
    addBotBubble(msg, 'unknown');
    speakText(msg, () => setState('IDLE'));
  }
}

// ── Speech synthesis ──────────────────────────────────────────────────────
function speakText(text, onDone) {
  setState('SPEAKING');
  setStatus('Bol raha hoon...');
  synth.cancel();

  // Simplify text for better TTS pronunciation
  const ttsText = text
    .replace(/₹/g, 'rupye')
    .replace(/per quintal/gi, 'per kuintal')
    .replace(/([0-9]+)-([0-9]+)/g, '$1 se $2');

  const u = new SpeechSynthesisUtterance(ttsText);

  const voices = synth.getVoices();

  // Priority order for best-sounding Hindi voice
  const best =
    voices.find(v => v.name === 'Google हिन्दी') ||
    voices.find(v => v.name.includes('Google') && v.lang === 'hi-IN') ||
    voices.find(v => v.name.includes('Lekha')) ||  // iOS/macOS native Hindi
    voices.find(v => v.name.includes('Hemant')) ||  // older Android/Windows
    voices.find(v => v.lang === 'hi-IN' && v.localService) ||  // prefer local
    voices.find(v => v.lang === 'hi-IN') ||
    voices.find(v => v.lang.startsWith('hi')) ||
    voices.find(v => v.lang === 'en-IN');  // fallback: at least Indian accent

  if (best) {
    u.voice = best;
    console.log('[TTS] Using voice:', best.name, best.lang);
  } else {
    console.warn('[TTS] No suitable voice found, using default');
  }

  u.lang  = 'hi-IN';
  u.rate  = 0.82;   // slightly slower for rural listener clarity
  u.pitch = 0.95;   // slightly lower pitch sounds more natural/warm

  u.onend   = () => { setState('IDLE'); if (onDone) onDone(); };
  u.onerror = (e) => {
    console.warn('[TTS] Error:', e.error);
    setState('IDLE');
    if (onDone) onDone();
  };

  // Chrome bug: needs delay; also resume if paused
  setTimeout(() => {
    if (synth.paused) synth.resume();
    synth.speak(u);
  }, 50);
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

// Info modal
window.toggleInfoModal = function() {
  const modal = document.getElementById('info-modal');
  if (!modal) return;
  modal.classList.toggle('open');
  if (modal.classList.contains('open')) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
};
// Close modal on backdrop click
document.addEventListener('click', (e) => {
  const modal = document.getElementById('info-modal');
  if (modal && e.target === modal) toggleInfoModal();
});
