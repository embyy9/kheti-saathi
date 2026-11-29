(function (root) {
  'use strict';
  const SMALL = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ',
    'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
    'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
    'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
    'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
    'पचास', 'इक्यावन', 'बावन', 'तिरपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
    'साठ', 'इकसठ', 'बासठ', 'तिरसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
    'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
    'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी',
    'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे'];

  function integerWords(n) {
    if (n < 100) return SMALL[n];
    for (const [value, name] of [[10000000, 'करोड़'], [100000, 'लाख'], [1000, 'हज़ार'], [100, 'सौ']]) {
      if (n >= value) return integerWords(Math.floor(n / value)) + ' ' + name + (n % value ? ' ' + integerWords(n % value) : '');
    }
    return '';
  }

  function numberWords(value) {
    const raw = String(value).replaceAll(',', '');
    const [whole, fraction] = raw.split('.');
    const n = Number(whole);
    if (!Number.isSafeInteger(n) || n < 0) return raw;
    // Phone numbers and identifiers are spoken digit by digit.
    const words = whole.length >= 9 || (whole.length > 1 && whole.startsWith('0'))
      ? [...whole].map(digit => SMALL[Number(digit)]).join(' ')
      : integerWords(n);
    return words + (fraction ? ' दशमलव ' + [...fraction].map(digit => SMALL[Number(digit)]).join(' ') : '');
  }

  function respectfulReply(text) {
    return text
      .replace(/\b(?:bhaiya|bhai|behen|didi)\b[ ,!]*/gi, '')
      .replace(/भैया|भाई|बहन|दीदी/gu, '')
      .replace(/\b(?:tu|tum)\b/gi, 'aap')
      .replace(/\b(?:tera|tumhara)\b/gi, 'aapka')
      .replace(/\b(?:teri|tumhari)\b/gi, 'aapki')
      .replace(/\b(?:tere|tumhare)\b/gi, 'aapke')
      .replace(/\b(?:tujhe|tumhe|tumko)\b/gi, 'aapko')
      .replace(/तुम्हारा|तेरा/gu, 'आपका').replace(/तुम्हारी|तेरी/gu, 'आपकी')
      .replace(/तुम्हारे|तेरे/gu, 'आपके').replace(/तुम्हें|तुमको|तुझे/gu, 'आपको')
      .replace(/(^|[\s,।!?])(?:तुम|तू)(?=$|[\s,।!?])/gu, '$1आप')
      .replace(/\bdaalo\b/gi, 'daaliye').replace(/\bdekho\b/gi, 'dekhiye')
      .replace(/\bkaro\b/gi, 'karein').replace(/\bbolo\b/gi, 'batayiye')
      .replace(/\bbatao\b/gi, 'batayiye').replace(/\bpoochho\b/gi, 'poochhiye')
      .replace(/(^|[\s,।!?])डालो(?=$|[\s,।!?])/gu, '$1डालिए')
      .replace(/(^|[\s,।!?])देखो(?=$|[\s,।!?])/gu, '$1देखिए')
      .replace(/(^|[\s,।!?])करो(?=$|[\s,।!?])/gu, '$1करें')
      .replace(/(^|[\s,।!?])बताओ(?=$|[\s,।!?])/gu, '$1बताइए')
      .replace(/(^|[\s,।!?])बोलो(?=$|[\s,।!?])/gu, '$1बताइए')
      .replace(/\s{2,}/g, ' ').trim();
  }

  function preprocess(text) {
    return respectfulReply(text)
      .replace(/[०-९]/gu, digit => String(digit.codePointAt(0) - 0x0966))
      .replace(/\[[^\]]*\]\(([^)]+)\)/g, match => match.slice(1, match.indexOf(']')))
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u200D\u20E3]/gu, '')
      .replace(/\b\d(?:[\d -]{7,}\d)\b/g, match => {
        const digits = match.replace(/\D/g, '');
        return digits.length >= 9 ? [...digits].map(digit => SMALL[Number(digit)]).join(' ') : match;
      })
      .replace(/\b1551\b/g, 'एक पाँच पाँच एक')
      .replace(/₹\s*(\d+(?:,\d+)*(?:\.\d+)?)/g, '$1 रुपये')
      .replace(/(\d[\d,.]*)\s*[-–]\s*(\d[\d,.]*)/g, '$1 से $2')
      .replace(/\d+(?:,\d+)*(?:\.\d+)?/g, numberWords)
      .replaceAll('%', ' प्रतिशत ').replaceAll('/', ' प्रति ')
      .replace(/\bPMFBY\b/gi, 'प्रधानमंत्री फसल बीमा योजना')
      .replace(/\bPM-?KISAN\b/gi, 'प्रधानमंत्री किसान')
      .replace(/\bMSP\b/gi, 'न्यूनतम समर्थन मूल्य')
      .replace(/\bKVK\b/gi, 'कृषि विज्ञान केंद्र')
      .replace(/\bKCC\b/gi, 'किसान क्रेडिट कार्ड')
      .replace(/\bDAP\b/gi, 'डी ए पी').replace(/\bNPK\b/gi, 'एन पी के')
      .replace(/\bCSC\b/gi, 'कॉमन सर्विस सेंटर')
      .replace(/\bquintal\b/gi, 'क्विंटल')
      .replace(/\bgram(?:s)?\b|\bgm\b/gi, 'ग्राम')
      .replace(/\bper\b/gi, 'प्रति')
      .replace(/\bkilo(?:gram)?s?\b|\bkg\b/gi, 'किलोग्राम')
      .replace(/\blit(?:er|re)s?\b/gi, 'लीटर')
      .replace(/\bdin\b/gi, 'दिन')
      .replace(/[•*#_`]/g, ' ').replace(/[!！]+/gu, '। ')
      .replace(/[—\n]+/g, '. ')
      .replace(/\s{2,}/g, ' ').trim();
  }

  function chunks(text, maxLength = 160) {
    const result = [];
    let current = '';
    for (const word of text.split(/\s+/)) {
      if (current && current.length + word.length + 1 > maxLength) {
        result.push(current);
        current = '';
      }
      current += (current ? ' ' : '') + word;
    }
    if (current) result.push(current);
    return result;
  }

  function createSpeaker(synth, Utterance, hooks = {}) {
    let generation = 0;
    let timer;
    let voiceTimer;
    let activeUtterance;
    let voicesListener;
    function selectVoice() {
      const voices = synth.getVoices().filter(v => /^hi(?:[-_]|$)/i.test(v.lang));
      return voices.find(v => /Google/i.test(v.name))
        || voices.find(v => v.localService) || voices[0];
    }
    function stopWaiting() {
      clearTimeout(voiceTimer);
      if (voicesListener) synth.removeEventListener?.('voiceschanged', voicesListener);
      voicesListener = null;
    }
    function cancel() {
      generation++;
      clearTimeout(timer);
      stopWaiting();
      activeUtterance = null;
      synth.cancel();
    }
    function speak(text, onDone) {
      cancel();
      const id = generation;
      const queue = chunks(preprocess(text));
      let voice;
      let finished = false;
      function fail(error) {
        if (id !== generation || finished) return;
        finished = true;
        cancel();
        hooks.onError?.(error);
      }
      function next() {
        if (id !== generation || finished) return;
        clearTimeout(timer);
        if (!queue.length) {
          finished = true;
          activeUtterance = null;
          hooks.onEnd?.();
          onDone?.();
          return;
        }
        const u = new Utterance(queue.shift());
        activeUtterance = u; // Retain the object until its end event.
        u.lang = 'hi-IN';
        u.rate = 0.85;
        u.pitch = 1;
        // Never let the browser fall back to an English default for Hindi text.
        u.voice = voice;
        u.lang = voice.lang;
        u.onend = () => { if (activeUtterance === u) next(); };
        u.onerror = event => { if (activeUtterance === u) fail(event.error); };
        // Stalls are errors, not successful completion. Never cut speech based
        // on a guessed characters-per-second duration or reopen the mic early.
        timer = setTimeout(() => fail('speech-timeout'), 120000);
        try {
          if (synth.paused) synth.resume();
          synth.speak(u);
        } catch (error) { fail(error.message); }
      }
      hooks.onStart?.();
      function startWhenReady() {
        if (id !== generation || finished) return;
        voice = selectVoice();
        if (!voice) return;
        stopWaiting();
        next();
      }
      voice = selectVoice();
      if (voice) next();
      else {
        voicesListener = startWhenReady;
        synth.addEventListener?.('voiceschanged', voicesListener);
        voiceTimer = setTimeout(() => {
          voice = selectVoice();
          if (voice) { stopWaiting(); next(); }
          else fail('hindi-voice-unavailable');
        }, 3000);
      }
    }
    return { speak, cancel };
  }

  const api = { numberWords, respectfulReply, preprocess, chunks, createSpeaker };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KhetiSpeech = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);