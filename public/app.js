/* Kheti Saathi — Voice Loop
 *
 * State machine: IDLE → LISTENING → PROCESSING → SPEAKING → IDLE
 * Wake phrase detection runs during IDLE.
 */

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

let appState = 'IDLE';
let recognition = null;
let lastReply = '';
let wakeActive = false;

// --- DOM refs ---
let statusEl, replyEl, transcriptEl, micBtn, btnReplay, btnNew, btnStop, mockBadge, fallbackEl;

// --- Boot ---
document.addEventListener('DOMContentLoaded', () => {
  statusEl    = document.getElementById('status');
  replyEl     = document.getElementById('reply-text');
  transcriptEl = document.getElementById('transcript');
  micBtn      = document.getElementById('mic-btn');
  btnReplay   = document.getElementById('btn-replay');
  btnNew      = document.getElementById('btn-new');
  btnStop     = document.getElementById('btn-stop');
  mockBadge   = document.getElementById('mock-badge');
  fallbackEl  = document.getElementById('text-fallback');

  micBtn.addEventListener('click', onMicClick);
  btnReplay.addEventListener('click', replayCurrent);
  btnNew.addEventListener('click', startNewQuery);
  btnStop.addEventListener('click', stopAll);

  // Trigger voice list load (Chrome async quirk)
  if (synth.onvoiceschanged !== undefined) synth.onvoiceschanged = () => {};

  checkHealth();

  if (!SpeechRecognition) {
    setStatus('Voice support nahi hai. Neeche type karein.');
    fallbackEl.classList.add('visible');
    return;
  }

  greet();
});

// --- Health check (shows mock badge if no API key) ---
async function checkHealth() {
  try {
    const r = await fetch('/api/health');
    const data = await r.json();
    if (data.mock_mode) mockBadge.classList.add('visible');
  } catch (e) { /* silent */ }
}

// --- Greeting on load ---
function greet() {
  const text = 'Namaste, main Kheti Saathi hoon. Aaj kya madad chahiye? Fasal ki samasya, mandi bhaav, ya mausam?';
  setReply(text, 'answer');
  speak(text, () => startListeningForWake());
}

// --- Mic button handler ---
function onMicClick() {
  if (appState === 'SPEAKING') {
    synth.cancel();
    setState('IDLE');
    startNewQuery();
    return;
  }
  if (appState === 'LISTENING') return;
  startNewQuery();
}

function startNewQuery() {
  if (appState === 'SPEAKING') synth.cancel();
  wakeActive = true;
  startListening();
}

// --- Speech Recognition ---
function setupRecognition() {
  // Fresh instance each time — Chrome bug workaround
  if (recognition) { try { recognition.stop(); } catch (e) {} }
  recognition = new SpeechRecognition();
  recognition.lang = 'hi-IN';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

  recognition.onresult = handleResult;
  recognition.onerror  = handleError;
  recognition.onend    = handleEnd;
}

function startListeningForWake() {
  if (appState === 'SPEAKING' || appState === 'PROCESSING') return;
  wakeActive = false;
  setStatus("'Kheti Saathi' bolo ya Naya Sawal button dabao");
  startListening();
}

function startListening() {
  if (appState === 'SPEAKING' || appState === 'PROCESSING') return;
  setupRecognition();
  try {
    recognition.start();
    setState('LISTENING');
    setStatus(wakeActive ? 'Sunn raha hoon — bolo...' : "'Kheti Saathi' bolo...");
  } catch (e) {
    setTimeout(startListening, 400);
  }
}

function handleResult(event) {
  const results = Array.from(event.results);
  const interim = results.filter(r => !r.isFinal).map(r => r[0].transcript).join('');
  const final   = results.filter(r => r.isFinal).map(r => r[0].transcript).join('');

  if (interim && transcriptEl) transcriptEl.textContent = interim;

  if (!final) return;
  if (transcriptEl) transcriptEl.textContent = '';

  if (!wakeActive) {
    // Check for wake phrase
    if (/kheti saathi|hey saathi|saathi/i.test(final)) {
      wakeActive = true;
      speak('Haan bolo, kya chahiye?', () => {
        wakeActive = true;
        startListening();
      });
      return;
    }
    // Not woken — keep listening quietly
    return;
  }

  // Active query
  wakeActive = false;
  if (recognition) try { recognition.stop(); } catch (e) {}
  processQuery(final);
}

function handleError(event) {
  const ignorable = ['no-speech', 'audio-capture', 'aborted'];
  if (ignorable.includes(event.error)) {
    if (appState === 'LISTENING') setTimeout(startListening, 300);
    return;
  }
  setStatus('Awaaz samajh nahi aayi. Phir bolo.');
  setTimeout(startListeningForWake, 2000);
}

function handleEnd() {
  if (appState === 'LISTENING') {
    // Auto-restart to keep listening
    setTimeout(startListening, 200);
  }
}

// --- Core query flow ---
async function processQuery(text) {
  setState('PROCESSING');
  setStatus('Soch raha hoon...');
  setReply(text, 'question');

  try {
    const res = await fetch('/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) throw new Error('Server error');
    const data = await res.json();
    setReply(data.reply, 'answer');
    speak(data.reply, () => startListeningForWake());
  } catch (err) {
    const fallback = 'Network mein dikkat hai. Phir se try karein.';
    setReply(fallback, 'answer');
    speak(fallback, () => startListeningForWake());
  }
}

// Text fallback (for non-Chrome browsers)
window.submitTextQuery = async function() {
  const input = document.getElementById('text-input');
  const text = (input.value || '').trim();
  if (text) {
    input.value = '';
    await processQuery(text);
  }
};

// --- Speech Synthesis ---
function speak(text, onDone) {
  setState('SPEAKING');
  lastReply = text;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Pick best available voice
  const voices = synth.getVoices();
  const best =
    voices.find(v => v.lang === 'hi-IN') ||
    voices.find(v => v.lang.startsWith('hi')) ||
    voices.find(v => v.lang === 'en-IN') ||
    voices[0];
  if (best) utterance.voice = best;

  utterance.lang  = 'hi-IN';
  utterance.rate  = 0.85;
  utterance.pitch = 1.0;

  utterance.onend = () => {
    setState('IDLE');
    if (onDone) onDone();
  };
  utterance.onerror = () => {
    setState('IDLE');
    if (onDone) onDone();
  };

  synth.speak(utterance);
  setStatus('Bol raha hoon...');
}

function replayCurrent() {
  if (lastReply) speak(lastReply, () => startListeningForWake());
}

function stopAll() {
  synth.cancel();
  if (recognition) try { recognition.stop(); } catch (e) {}
  wakeActive = false;
  setState('IDLE');
  setStatus("Ruk gaya. 'Kheti Saathi' bolo ya Naya Sawal dabao.");
}

// --- UI helpers ---
function setState(s) {
  appState = s;
  document.body.dataset.state = s;
}

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function setReply(text, type) {
  if (replyEl) {
    replyEl.textContent = text;
    replyEl.dataset.type = type;
  }
}
