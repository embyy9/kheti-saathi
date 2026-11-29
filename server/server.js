require('dotenv').config();
const express = require('express');
const path = require('path');
const { queryAdvisor, hasApiKey } = require('./ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/query', async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ error: 'text required' });
  if (text.length > 500) return res.status(400).json({ error: 'too long' });

  try {
    const result = await queryAdvisor(text);
    res.json(result);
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
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  const mode = hasApiKey ? 'Claude AI mode' : 'Mock mode (no API key)';
  console.log(`Kheti Saathi backend running on port ${PORT} — ${mode}`);
});
