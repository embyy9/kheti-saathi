const path = require('path');
const fs = require('fs');

// Load .env explicitly so it works regardless of the process working dir.
// Docker runs from /app (.env mounted there); local dev runs from server/
// with .env one level up at the repo root. Try cwd first, then ../.env.
const dotenv = require('dotenv');
const rootEnv = path.join(__dirname, '..', '.env');
if (fs.existsSync(path.join(process.cwd(), '.env'))) {
  dotenv.config();
} else if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
} else {
  dotenv.config();
}

const express = require('express');
const { queryAdvisor, hasApiKey } = require('./ai');
const { validateHistory } = require('./conversation');

const app = express();
const PORT = process.env.PORT || 3000;

// Resolve the static dir for both layouts: Docker copies public/ next to
// server.js (/app/public); running locally from server/ it sits one level up
// at the repo root (../public).
const PUBLIC_DIR = fs.existsSync(path.join(__dirname, 'public'))
  ? path.join(__dirname, 'public')
  : path.join(__dirname, '..', 'public');
const { respectfulReply } = require(path.join(PUBLIC_DIR, 'speech.js'));

app.use(express.json({ limit: '64kb' }));
app.use(express.static(PUBLIC_DIR));

app.post('/api/query', async (req, res) => {
  if (typeof req.body?.text !== 'string') {
    return res.status(400).json({ error: 'text must be a string' });
  }
  const text = req.body.text.trim();
  if (!text) return res.status(400).json({ error: 'text required' });
  if (text.length > 500) return res.status(400).json({ error: 'too long' });

  let history;
  try {
    history = validateHistory(req.body.history);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  try {
    const result = await queryAdvisor(text, history);
    res.json({ ...result, reply: respectfulReply(result.reply) });
  } catch (err) {
    console.error('Query handler error:', err);
    res.json({
      reply: 'Thoda dikkat aa rahi hai. Phir se try karein.',
      intent: 'error',
      mock: true
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mock_mode: !hasApiKey,
    timestamp: new Date().toISOString()
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    const mode = hasApiKey ? 'Claude AI mode' : 'Mock mode (no API key)';
    console.log(`Kheti Saathi backend running on port ${PORT} — ${mode}`);
  });
}

module.exports = { app };
