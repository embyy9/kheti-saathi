const { test } = require('node:test');
const assert = require('node:assert/strict');
const { numberWords, preprocess, respectfulReply, chunks, createSpeaker } = require('../public/speech');
const { SYSTEM_PROMPT } = require('../server/prompts');

test('Hindi numbers use actual words, not concatenated tens and ones', () => {
  const examples = {
    0: 'शून्य', 21: 'इक्कीस', 29: 'उनतीस', 35: 'पैंतीस', 49: 'उनचास',
    59: 'उनसठ', 69: 'उनहत्तर', 79: 'उनासी', 89: 'नवासी', 99: 'निन्यानवे',
    1551: 'एक हज़ार पाँच सौ इक्यावन', 2340: 'दो हज़ार तीन सौ चालीस',
    6000: 'छह हज़ार', 100000: 'एक लाख', 10000000: 'एक करोड़'
  };
  for (const [value, words] of Object.entries(examples)) assert.equal(numberWords(value), words);
});

test('commas, decimal doses, percentages, Devanagari digits and ranges survive speech formatting', () => {
  assert.equal(preprocess('₹2,340'), 'दो हज़ार तीन सौ चालीस रुपये');
  assert.equal(preprocess('₹2,340, 2.5 kg'), 'दो हज़ार तीन सौ चालीस रुपये, दो दशमलव पाँच किलोग्राम');
  assert.equal(preprocess('2.5 kg'), 'दो दशमलव पाँच किलोग्राम');
  assert.equal(preprocess('1.50%'), 'एक दशमलव पाँच शून्य प्रतिशत');
  assert.equal(preprocess('२९-३५ दिन'), 'उनतीस से पैंतीस दिन');
  assert.equal(preprocess('6000/साल'), 'छह हज़ार प्रति साल');
});

test('telephone numbers are spoken digit by digit and not mistaken for ranges', () => {
  assert.equal(preprocess('1551'), 'एक पाँच पाँच एक');
  assert.equal(preprocess('1800-270-0224'), 'एक आठ शून्य शून्य दो सात शून्य शून्य दो दो चार');
  assert.equal(preprocess('9876543210'), 'नौ आठ सात छह पाँच चार तीन दो एक शून्य');
});

test('speech omits emojis and decorative markdown while preserving text', () => {
  const output = preprocess('🌾 **आपका सवाल** 👩🏽‍🌾 🇮🇳 ✅\n₹2,340');
  assert.equal(output, 'आपका सवाल . दो हज़ार तीन सौ चालीस रुपये');
  assert.doesNotMatch(output, /[\p{Extended_Pictographic}\p{Regional_Indicator}\u200D\uFE0F]/u);
  assert.equal(preprocess('[जानकारी](https://example.com)'), 'जानकारी');
});

test('responses use respectful pronouns and avoid gendered address', () => {
  assert.equal(respectfulReply('Haan bhai, tum apni fasal dekho. Tumhara khet?'), 'Haan aap apni fasal dekhiye. aapka khet?');
  assert.equal(respectfulReply('तू बताओ, तुम्हारा खेत कहाँ है?'), 'आप बताइए, आपका खेत कहाँ है?');
  assert.match(SYSTEM_PROMPT, /Har user ko "aap"/);
  assert.match(SYSTEM_PROMPT, /Emoji.*nahi/);
  assert.match(SYSTEM_PROMPT, /Numbers tabhi dein jab bharosemand/);
  assert.equal(respectfulReply('एक करोड़'), 'एक करोड़');
});

function fakeSpeech() {
  const spoken = [];
  let cancellations = 0;
  class Utterance { constructor(text) { this.text = text; } }
  const synth = {
    paused: false,
    getVoices: () => [{ lang: 'hi-IN', localService: true, name: 'Test Hindi' }],
    cancel: () => { cancellations++; },
    speak: utterance => spoken.push(utterance),
    resume: () => {}
  };
  return { synth, Utterance, spoken, cancellations: () => cancellations };
}

test('long replies play every chunk and complete only after the final end event', () => {
  const fake = fakeSpeech();
  let completed = 0;
  const speaker = createSpeaker(fake.synth, fake.Utterance);
  const input = 'आपके खेत के बारे में कुछ और जानकारी चाहिए। '.repeat(20);
  speaker.speak(input, () => { completed++; });
  assert.equal(fake.spoken.length, 1);
  assert.equal(completed, 0);
  for (let i = 0; i < fake.spoken.length; i++) {
    assert.ok(fake.spoken[i].text.length <= 160);
    fake.spoken[i].onend();
  }
  assert.equal(fake.spoken.map(u => u.text).join(' '), preprocess(input));
  assert.equal(completed, 1);
  fake.spoken.at(-1).onend();
  assert.equal(completed, 1);
});

test('cancelled speech never completes or starts the remaining chunks', () => {
  const fake = fakeSpeech();
  let completed = 0;
  const speaker = createSpeaker(fake.synth, fake.Utterance);
  speaker.speak('आपका सवाल '.repeat(100), () => { completed++; });
  const old = fake.spoken[0];
  speaker.cancel();
  old.onend();
  old.onerror({ error: 'canceled' });
  assert.equal(completed, 0);
  assert.equal(fake.spoken.length, 1);
});

test('speech errors do not pretend to complete or reopen the microphone', () => {
  const fake = fakeSpeech();
  const errors = [];
  let completed = 0;
  const speaker = createSpeaker(fake.synth, fake.Utterance, { onError: error => errors.push(error) });
  speaker.speak('आपका सवाल '.repeat(100), () => { completed++; });
  fake.spoken[0].onerror({ error: 'network' });
  fake.spoken[0].onend();
  assert.deepEqual(errors, ['network']);
  assert.equal(completed, 0);
  assert.equal(fake.spoken.length, 1);
});

test('replacing a reply ignores stale completion events from the old one', () => {
  const fake = fakeSpeech();
  const done = [];
  const speaker = createSpeaker(fake.synth, fake.Utterance);
  speaker.speak('पुराना जवाब', () => done.push('old'));
  const old = fake.spoken[0];
  speaker.speak('नया जवाब', () => done.push('new'));
  old.onend();
  fake.spoken[1].onend();
  assert.deepEqual(done, ['new']);
});

test('chunking preserves all words and punctuation', () => {
  const text = preprocess('फसल के बारे में जानकारी।\nमंडी के बारे में जानकारी। '.repeat(30));
  assert.equal(chunks(text).join(' '), text);
});

test('Hindi speech prefers Google Hindi over local and default English voices', () => {
  const fake = fakeSpeech();
  fake.synth.getVoices = () => [
    { name: 'Rishi', lang: 'en-IN', default: true },
    { name: 'Lekha', lang: 'hi-IN', localService: true },
    { name: 'Google हिन्दी', lang: 'hi-IN', localService: false }
  ];
  const speaker = createSpeaker(fake.synth, fake.Utterance);
  speaker.speak('नमस्ते!');
  assert.equal(fake.spoken[0].voice.name, 'Google हिन्दी');
  assert.equal(fake.spoken[0].text, 'नमस्ते।');
  speaker.cancel();
});

test('an English-only initial voice list waits for Hindi rather than speaking punctuation', () => {
  const fake = fakeSpeech();
  let voices = [{ name: 'Rishi', lang: 'en-IN' }];
  let changed;
  fake.synth.getVoices = () => voices;
  fake.synth.addEventListener = (name, listener) => { changed = listener; };
  fake.synth.removeEventListener = () => {};
  const speaker = createSpeaker(fake.synth, fake.Utterance);
  speaker.speak('नमस्ते! आपका सवाल बताइए।');
  assert.equal(fake.spoken.length, 0);
  voices = [{ name: 'Google हिन्दी', lang: 'hi-IN' }];
  changed();
  assert.equal(fake.spoken.length, 1);
  assert.equal(fake.spoken[0].lang, 'hi-IN');
  speaker.cancel();
});