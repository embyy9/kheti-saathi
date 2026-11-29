const Anthropic = require('@anthropic-ai/sdk');
const { SYSTEM_PROMPT } = require('./prompts');
const { getMockResponse, detectIntent } = require('./mock-data');

const hasApiKey = !!process.env.ANTHROPIC_API_KEY;
let client = null;
if (hasApiKey) {
  // baseURL lets the client target an internal proxy (e.g. the SAP HAI proxy
  // at http://localhost:6655/anthropic/). The SDK also auto-reads
  // ANTHROPIC_BASE_URL, but passing it explicitly makes the routing obvious.
  const clientOpts = { apiKey: process.env.ANTHROPIC_API_KEY };
  if (process.env.ANTHROPIC_BASE_URL) {
    clientOpts.baseURL = process.env.ANTHROPIC_BASE_URL;
  }
  client = new Anthropic(clientOpts);
}

async function queryAdvisor(text) {
  if (!hasApiKey) {
    return getMockResponse(text);
  }

  try {
    // Use claude-haiku-4-5 for SAP HAI proxy compatibility (doesn't have 5.x models).
    // Public Anthropic API supports claude-haiku-5-5; override via ANTHROPIC_MODEL env var if needed.
    const model = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5';
    const response = await client.messages.create({
      model,
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: text }],
    });
    const reply = response.content[0].text;
    const intent = detectIntent(text);
    return { reply, intent, mock: false };
  } catch (err) {
    console.error('Claude API error, falling back to mock:', err.message);
    return getMockResponse(text);
  }
}

module.exports = { queryAdvisor, hasApiKey };
