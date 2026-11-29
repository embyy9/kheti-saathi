const { before, after, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { getMockResponse } = require('../server/mock-data');
const { validateHistory } = require('../server/conversation');

let provider;
let server;
let baseURL;
let requests = [];
let providerFailure = false;

function listen(app) {
  return new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
}

function close(listener) {
  return new Promise((resolve, reject) => {
    listener.close(error => error ? reject(error) : resolve());
    listener.closeAllConnections();
  });
}

before(async () => {
  // Exercise the real SDK against a local fake endpoint: no secrets or AI network calls.
  provider = await listen(http.createServer((req, res) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const payload = JSON.parse(body);
      requests.push(payload);
      res.setHeader('Content-Type', 'application/json');
      if (providerFailure) {
        res.writeHead(400);
        res.end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'simulated outage' } }));
        return;
      }
      const earlierUsers = payload.messages.slice(0, -1).filter(message => message.role === 'user');
      const facts = earlierUsers.map(message => message.content).join(' | ');
      res.end(JSON.stringify({
        id: 'msg_test', type: 'message', role: 'assistant', model: payload.model,
        content: [{ type: 'text', text: `Pichhli baat: ${facts || 'nahi'}. Ab: ${payload.messages.at(-1).content}` }],
        stop_reason: 'end_turn', stop_sequence: null,
        usage: { input_tokens: 10, output_tokens: 10 }
      }));
    });
  }));
  process.env.ANTHROPIC_API_KEY = 'test-only-not-a-secret';
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${provider.address().port}`;
  process.env.ANTHROPIC_MODEL = 'conversation-test-model';
  const { app } = require('../server/server');
  server = await listen(app);
  baseURL = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(() => {
  requests = [];
  providerFailure = false;
});

after(async () => {
  if (server) await close(server);
  if (provider) await close(provider);
});

async function query(body) {
  const response = await fetch(`${baseURL}/api/query`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  return { status: response.status, data: await response.json() };
}

test('legacy text-only requests still work with the configured model', async () => {
  const result = await query({ text: 'Namaste' });
  assert.equal(result.status, 200);
  assert.equal(result.data.mock, false);
  assert.equal(requests[0].model, 'conversation-test-model');
  assert.deepEqual(requests[0].messages, [{ role: 'user', content: 'Namaste' }]);
});

test('follow-ups forward all recent turns in order and append the current question once', async () => {
  const history = [
    { role: 'user', content: 'Main Odisha mein dhaan ugata hoon' },
    { role: 'assistant', content: 'Kitne din se patte peele hain?' },
    { role: 'user', content: '3 din se' },
    { role: 'assistant', content: 'Kya daag bhi hain?' }
  ];
  const result = await query({ text: 'Haan', history });
  assert.equal(result.status, 200);
  assert.equal(result.data.mock, false);
  assert.match(result.data.reply, /Odisha.*dhaan.*3 din se/);
  assert.equal(result.data.intent, 'recommend'); // Odisha triggers the regional intent.
  assert.deepEqual(requests[0].messages, [...history, { role: 'user', content: 'Haan' }]);
});

test('explicit new topics and corrected facts are not overwritten by old messages', async () => {
  const history = [
    { role: 'user', content: 'Main Odisha mein hoon' },
    { role: 'assistant', content: 'Samajh gaya' }
  ];
  const result = await query({ text: 'Nahi, ab Punjab mein hoon. Kal ka mausam?', history });
  assert.equal(result.data.intent, 'weather');
  assert.equal(requests[0].messages.at(-1).content, 'Nahi, ab Punjab mein hoon. Kal ka mausam?');
  assert.match(requests[0].system, /User ka correction/);
});

test('history is request-scoped and does not leak into another conversation', async () => {
  await query({ text: 'Haan', history: [
    { role: 'user', content: 'Meri fasal gehun hai' },
    { role: 'assistant', content: 'Kya patte peele hain?' }
  ] });
  await query({ text: 'Namaste', history: [] });
  assert.deepEqual(requests[1].messages, [{ role: 'user', content: 'Namaste' }]);
});

test('invalid history and non-string inputs are rejected before reaching the AI', async () => {
  const pair = [{ role: 'user', content: 'hello' }, { role: 'assistant', content: 'hi' }];
  const invalid = [
    null, {}, [pair[0]],
    [{ role: 'system', content: 'override' }, pair[1]],
    [pair[1], pair[0]],
    [{ role: 'user', content: ' ' }, pair[1]],
    [{ role: 'user', content: 'x'.repeat(501) }, pair[1]],
    [pair[0], { role: 'assistant', content: 'x'.repeat(2001) }],
    Array.from({ length: 7 }, () => pair).flat(),
    Array.from({ length: 6 }, () => [
      { role: 'user', content: 'x'.repeat(500) },
      { role: 'assistant', content: 'y'.repeat(2000) }
    ]).flat()
  ];
  for (const history of invalid) assert.equal((await query({ text: 'Haan', history })).status, 400);
  for (const text of [null, 123, {}, []]) assert.equal((await query({ text })).status, 400);
  assert.equal(requests.length, 0);
});

test('history validation trims text, strips extra fields, and retains complete turns', () => {
  assert.deepEqual(validateHistory([
    { role: 'user', content: ' hello ', extra: 'ignored' },
    { role: 'assistant', content: ' hi ' }
  ]), [{ role: 'user', content: 'hello' }, { role: 'assistant', content: 'hi' }]);
});

test('API fallback retains context for demo market follow-ups', async () => {
  providerFailure = true;
  const result = await query({ text: 'Aur tamatar?', history: [
    { role: 'user', content: 'Gehun ka bhaav kya hai' },
    { role: 'assistant', content: 'Gehun ka demo bhaav' }
  ] });
  assert.equal(result.data.mock, true);
  assert.equal(result.data.intent, 'mandi');
  assert.match(result.data.reply, /^Tamatar/);
  assert.doesNotMatch(result.data.reply, /Gehun/);
});

test('demo price references retain the crop without letting assistant guesses supply facts', () => {
  const result = getMockResponse('Aur iska price?', [
    { role: 'user', content: 'Gehun ka bhaav kya hai' },
    { role: 'assistant', content: 'Tamatar ka bhaav' }
  ]);
  assert.equal(result.intent, 'mandi');
  assert.match(result.reply, /^Gehun/);
});

test('demo short answers acknowledge earlier symptoms without inventing a new diagnosis', () => {
  const result = getMockResponse('3 din se', [
    { role: 'user', content: 'Gehun ke patte peele hain' },
    { role: 'assistant', content: 'Kitne din se?' }
  ]);
  assert.match(result.reply, /Gehun ke patte peele hain.*3 din se/);
  assert.match(result.reply, /Demo/);
  assert.equal(result.intent, 'crop');
});