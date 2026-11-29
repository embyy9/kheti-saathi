const MANDI_PRICES = {
  wheat: [
    { market: "Azadpur Mandi, Delhi", price: 2340, unit: "quintal", trend: "stable" },
    { market: "Vashi APMC, Mumbai",   price: 2280, unit: "quintal", trend: "girta" },
  ],
  gehun: [
    { market: "Azadpur Mandi, Delhi", price: 2340, unit: "quintal", trend: "stable" },
  ],
  rice: [
    { market: "Azadpur Mandi, Delhi", price: 3200, unit: "quintal", trend: "stable" },
  ],
  dhaan: [
    { market: "Cuttack Mandi, Odisha", price: 2075, unit: "quintal", trend: "stable" },
    { market: "Azadpur Mandi, Delhi",  price: 3200, unit: "quintal", trend: "badhta" },
  ],
  chawal: [
    { market: "Cuttack Mandi, Odisha", price: 2075, unit: "quintal", trend: "stable" },
  ],
  tamatar: [
    { market: "Azadpur Mandi, Delhi", price: 1800, unit: "quintal", trend: "badhta" },
    { market: "Koyambedu, Chennai",   price: 2100, unit: "quintal", trend: "badhta" },
  ],
  tomato: [
    { market: "Azadpur Mandi, Delhi", price: 1800, unit: "quintal", trend: "badhta" },
  ],
  pyaaz: [
    { market: "Lasalgaon APMC", price: 2600, unit: "quintal", trend: "girta" },
  ],
  onion: [
    { market: "Lasalgaon APMC", price: 2600, unit: "quintal", trend: "girta" },
  ],
  aalu: [
    { market: "Agra Mandi",           price: 1200, unit: "quintal", trend: "stable" },
    { market: "Azadpur Mandi, Delhi", price: 1350, unit: "quintal", trend: "stable" },
  ],
  potato: [
    { market: "Agra Mandi",           price: 1200, unit: "quintal", trend: "stable" },
  ],
  sarso: [
    { market: "Alwar Mandi, Rajasthan", price: 5400, unit: "quintal", trend: "badhta" },
  ],
  mustard: [
    { market: "Alwar Mandi, Rajasthan", price: 5400, unit: "quintal", trend: "badhta" },
  ],
  ganna: [
    { market: "UP State Rate", price: 370, unit: "quintal", trend: "stable" },
  ],
};

const CROP_PROBLEMS = [
  {
    keywords: ["peele", "yellow", "pile", "patta"],
    reply: "Samajh gaya — patte peele hone ke do main kaaran hain. Pehla: nitrogen ki kami. Urea 10 kilo per bigha daalo seedhe jad ke paas. Doosra: agar daag bhi hain toh fungal infection hai — Mancozeb 2 gram per liter paani mein ghol ke spray karo. Agar 3 din mein fark na aye toh krishi kendra se mitti test karwaao. Aur kuch poochna hai?"
  },
  {
    keywords: ["keeda", "keet", "insect", "sundi", "illees", "bug"],
    reply: "Keede ki samasya mein pehle keede ki pehchaan zaroori hai. Agar saphed makkhee hai — imidacloprid spray karo. Agar green aphid hai — neem oil 5 ml per liter paani mein ghol ke dalo. Spray hamesha subah ya shaam ko karo, dhoop mein nahi. Kya aap bata sakte ho keeda kaise dikhta hai? Aur kuch poochna hai?"
  },
  {
    keywords: ["fungus", "phaphoond", "rust", "jang", "blight", "sadna", "daag", "dhabbe"],
    reply: "Phaphoond ki beemari lagti hai. Mancozeb 2 gram per liter paani mein ghol kar spray karo. 10 se 15 din mein dobaara spray karo. Khet mein zyada naam rakhne se bachao — naali saaf rakho. Agle season mein beej ko bawai se pehle fungicide se upchar karo. Aur kuch poochna hai?"
  },
  {
    keywords: ["paani", "sookha", "sinchai", "seenchna", "drought"],
    reply: "Sinchai ke liye subah 6 baje aur sham 6 baje ka waqt sabse achha hai, dopahar mein nahi. Agar bore pump hai toh drip irrigation laga lo — 40% paani bachta hai. Fasal ke hisaab se: gehun ko 4-6 baar, tamatar ko regular chhota paani, aur dhaan ko zyada paani chahiye. Aapki fasal kya hai? Aur kuch poochna hai?"
  },
  {
    keywords: ["khaad", "fertilizer", "urea", "dap", "potash"],
    reply: "Khaad ke baare mein: Urea nitrogen ke liye, DAP phosphorus aur nitrogen dono ke liye, Potash potassium ke liye. Gehun ke liye: bawai par DAP 50 kilo, Urea teen baar mein dena — bawai, kushi, aur baali aate waqt. Organic khaad ke liye vermi compost bahut acha hai — 2 ton per acre. Mitti parikshan zaroor karwayen pehle. Aur kuch poochna hai?"
  },
];

const WEATHER_RESPONSES = [
  "Agle 2 din ke liye: aaj dhoop rahegi, temperature 28-34 degree. Kal se barish ki sambhawna 60% hai. Spray ya bawai ka kaam aaj subah tak nipta lo. Barish se pehle khet ki naali saaf karo taaki paani ruk na jaaye. Aur kuch poochna hai?",
  "Is hafte mausam saaf rahega — minimum 22, maximum 36 degree. Khushk mausam mein sinchai ka dhyaan rakhna. Teez dhoop mein dopahar 11 se 3 baje kam kaam karo. Aur kuch poochna hai?",
  "Agle 3 din: pehle do din saaf, teesre din aandhi-barish ki sambhawna hai. Dhaan ya gehun ki fasal ko support do, girne ka darr hai. Harvesting ho sakti hai toh do din mein karo. Aur kuch poochna hai?",
];

const GENERAL_FALLBACK = [
  "Main samajh nahi paya bhai. Kya aap fasal ki samasya, mandi bhaav, ya mausam ke baare mein poochh rahe ho? Phir se bolo.",
  "Thoda clear bolo. Fasal ki baat hai, ya mandi ka bhaav chahiye, ya mausam ka haal?",
];

function detectIntent(text) {
  const lower = text.toLowerCase();
  if (/mandi|bhaav|bhav|rate|price|bechna|daam/.test(lower)) return 'mandi';
  if (/mausam|weather|barish|dhoop|thand|garmi|baarish/.test(lower)) return 'weather';
  if (/fasal|khet|kheti|patta|patte|keeda|khaad|beej|fertilizer|fungus|peele|daag|sookha|sinchai/.test(lower)) return 'crop';
  return 'unknown';
}

function getMockResponse(text) {
  const lower = text.toLowerCase();
  const intent = detectIntent(text);

  if (intent === 'mandi') {
    // Normalize common spelling variants
    const normalized = lower
      .replace(/\bdhan\b/, 'dhaan')
      .replace(/\bchaawal\b/, 'chawal')
      .replace(/\bgehu\b/, 'gehun');
    for (const [crop, entries] of Object.entries(MANDI_PRICES)) {
      if (normalized.includes(crop)) {
        const top = entries[0];
        return {
          reply: `${crop} ka aaj ${top.market} mein bhaav ${top.price} rupye per ${top.unit} hai. Trend ${top.trend} chal raha hai. Seedha mandi agent se confirm karo. Aur kuch poochna hai?`,
          intent: 'mandi',
          mock: true
        };
      }
    }
    return {
      reply: "Mandi bhaav ke liye: Azadpur Delhi mandi sabse badi hai. Gehun 2340, tamatar 1800, aalu 1350 rupye per quintal chal raha hai aaj. Seedha apni local mandi se confirm zaroor karo. Aur kuch poochna hai?",
      intent: 'mandi',
      mock: true
    };
  }

  if (intent === 'weather') {
    const r = WEATHER_RESPONSES[Math.floor(Math.random() * WEATHER_RESPONSES.length)];
    return { reply: r, intent: 'weather', mock: true };
  }

  if (intent === 'crop') {
    for (const problem of CROP_PROBLEMS) {
      if (problem.keywords.some(k => lower.includes(k))) {
        return { reply: problem.reply, intent: 'crop', mock: true };
      }
    }
    return { reply: CROP_PROBLEMS[0].reply, intent: 'crop', mock: true };
  }

  const r = GENERAL_FALLBACK[Math.floor(Math.random() * GENERAL_FALLBACK.length)];
  return { reply: r, intent: 'unknown', mock: true };
}

module.exports = { getMockResponse, detectIntent };
