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

async function queryAdvisor(text, history = []) {
  if (!hasApiKey) {
    return getMockResponse(text, history);
  }

  try {
    // Use claude-haiku-4-5 for SAP HAI proxy compatibility (doesn't have 5.x models).
    // Public Anthropic API supports claude-haiku-5-5; override via ANTHROPIC_MODEL env var if needed.
    const model = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5';
    const response = await client.messages.create({
      model,
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [...history, { role: 'user', content: text }],
    });
    const reply = response.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n');
    if (!reply.trim()) throw new Error('AI returned an empty reply');
    let intent = detectIntent(text);
    if (intent === 'unknown') {
      const previous = [...history].reverse().find(message =>
        message.role === 'user' && !['unknown', 'greeting'].includes(detectIntent(message.content))
      );
      if (previous) intent = detectIntent(previous.content);
    }
    return { reply, intent, mock: false };
  } catch (err) {
    console.error('Claude API error, falling back to mock:', err.message);
    return getMockResponse(text, history);
  }
}

module.exports = { queryAdvisor, hasApiKey };
