const Anthropic = require('@anthropic-ai/sdk');
const { SYSTEM_PROMPT } = require('./prompts');
const { getMockResponse, detectIntent } = require('./mock-data');

const hasApiKey = !!process.env.ANTHROPIC_API_KEY;
let client = null;
if (hasApiKey) {
  client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

async function queryAdvisor(text) {
  if (!hasApiKey) {
    return getMockResponse(text);
  }

  try {
    const response = await client.messages.create({
      model: 'claude-haiku-5-5',
      max_tokens: 300,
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
