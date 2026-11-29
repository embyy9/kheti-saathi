const MANDI_PRICES = {
  wheat: [
    { market: "Azadpur Mandi, Delhi", price: 2340, unit: "quintal", trend: "stable" },
    { market: "Vashi APMC, Mumbai",   price: 2280, unit: "quintal", trend: "girta" },
  ],
  gehun: [
    { market: "Ludhiana Mandi, Punjab", price: 2420, unit: "quintal", trend: "badhta" },
    { market: "Indore Mandi, MP",     price: 2380, unit: "quintal", trend: "stable" },
    { market: "Azadpur Mandi, Delhi", price: 2340, unit: "quintal", trend: "stable" },
  ],
  rice: [
    { market: "Azadpur Mandi, Delhi", price: 3200, unit: "quintal", trend: "stable" },
  ],
  dhaan: [
    { market: "Cuttack Mandi, Odisha",    price: 2075, unit: "quintal", trend: "stable" },
    { market: "Thanjavur Mandi, TN",      price: 2050, unit: "quintal", trend: "stable" },
    { market: "Patna Mandi, Bihar",       price: 2100, unit: "quintal", trend: "badhta" },
  ],
  chawal: [
    { market: "Cuttack Mandi, Odisha", price: 2075, unit: "quintal", trend: "stable" },
  ],
  tamatar: [
    { market: "Azadpur Mandi, Delhi", price: 1800, unit: "quintal", trend: "badhta" },
    { market: "Koyambedu, Chennai",   price: 2100, unit: "quintal", trend: "badhta" },
    { market: "Nashik APMC",          price: 1650, unit: "quintal", trend: "girta" },
    { market: "Kolkata Mandi",        price: 2200, unit: "quintal", trend: "stable" },
  ],
  tomato: [
    { market: "Azadpur Mandi, Delhi", price: 1800, unit: "quintal", trend: "badhta" },
  ],
  pyaaz: [
    { market: "Lasalgaon APMC",        price: 2600, unit: "quintal", trend: "girta" },
    { market: "Pune APMC",             price: 2800, unit: "quintal", trend: "stable" },
    { market: "Azadpur Mandi, Delhi",  price: 3100, unit: "quintal", trend: "badhta" },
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
  // MKT-05: Ganna FRP fixed to 2024-25 Central FRP of 340, UP SAP 370 noted separately
  ganna: [
    { market: "Central FRP 2024-25", price: 340, unit: "quintal", trend: "stable" },
    { market: "UP SAP (State Advised Price)", price: 370, unit: "quintal", trend: "stable" },
  ],
  makka: [
    { market: "Davangere Mandi, Karnataka", price: 1950, unit: "quintal", trend: "stable" },
  ],
  makkai: [
    { market: "Davangere Mandi, Karnataka", price: 1950, unit: "quintal", trend: "stable" },
  ],
  maize: [
    { market: "Davangere Mandi, Karnataka", price: 1950, unit: "quintal", trend: "stable" },
  ],
  // MKT-05: Cotton price fixed to 2024-25 MSP of 7121
  kapas: [
    { market: "Akola APMC, Maharashtra", price: 7121, unit: "quintal", trend: "badhta" },
    { market: "Yavatmal APMC, Maharashtra", price: 7050, unit: "quintal", trend: "stable" },
    { market: "Wardha APMC, Maharashtra", price: 7000, unit: "quintal", trend: "stable" },
    { market: "Hingoli APMC, Maharashtra", price: 6950, unit: "quintal", trend: "girta" },
  ],
  cotton: [
    { market: "Akola APMC, Maharashtra", price: 7121, unit: "quintal", trend: "badhta" },
    { market: "Yavatmal APMC, Maharashtra", price: 7050, unit: "quintal", trend: "stable" },
  ],
  narma: [
    { market: "Akola APMC, Maharashtra", price: 7121, unit: "quintal", trend: "badhta" },
  ],
  chana: [
    { market: "Bikaner Mandi, Rajasthan", price: 5200, unit: "quintal", trend: "stable" },
  ],
  gram: [
    { market: "Bikaner Mandi, Rajasthan", price: 5200, unit: "quintal", trend: "stable" },
  ],
  soybean: [
    { market: "Indore Mandi, MP", price: 4500, unit: "quintal", trend: "girta" },
  ],
  bajra: [
    { market: "Jaipur Mandi, Rajasthan", price: 2100, unit: "quintal", trend: "stable" },
  ],
  jowar: [
    { market: "Latur APMC, Maharashtra", price: 2800, unit: "quintal", trend: "stable" },
  ],
  gur: [
    { market: "Muzaffarnagar Mandi, UP", price: 3800, unit: "quintal", trend: "stable" },
  ],
  jaggery: [
    { market: "Muzaffarnagar Mandi, UP", price: 3800, unit: "quintal", trend: "stable" },
  ],
  mirchi: [
    { market: "Guntur Mandi, AP", price: 8500, unit: "quintal", trend: "badhta" },
    { market: "Khammam Mandi, Telangana", price: 8800, unit: "quintal", trend: "badhta" },
    { market: "Warangal Mandi, Telangana", price: 8700, unit: "quintal", trend: "stable" },
  ],
  chilli: [
    { market: "Guntur Mandi, AP", price: 8500, unit: "quintal", trend: "badhta" },
  ],
  // MKT-05: Groundnut added
  moongfali: [
    { market: "Rajkot APMC, Gujarat", price: 6200, unit: "quintal", trend: "badhta" },
    { market: "Kurnool Mandi, AP", price: 5800, unit: "quintal", trend: "stable" },
  ],
  mungfali: [
    { market: "Rajkot APMC, Gujarat", price: 6200, unit: "quintal", trend: "badhta" },
    { market: "Kurnool Mandi, AP", price: 5800, unit: "quintal", trend: "stable" },
  ],
  groundnut: [
    { market: "Rajkot APMC, Gujarat", price: 6200, unit: "quintal", trend: "badhta" },
    { market: "Kurnool Mandi, AP", price: 5800, unit: "quintal", trend: "stable" },
  ],
  // MKT-05: Turmeric added
  haldi: [
    { market: "Nizamabad Mandi, Telangana", price: 14000, unit: "quintal", trend: "badhta" },
  ],
  turmeric: [
    { market: "Nizamabad Mandi, Telangana", price: 14000, unit: "quintal", trend: "badhta" },
  ],
  // LANG-08: masoor and arhar added
  masoor: [
    { market: "Kanpur Mandi, UP", price: 5800, unit: "quintal", trend: "stable" },
  ],
  lentil: [
    { market: "Kanpur Mandi, UP", price: 5800, unit: "quintal", trend: "stable" },
  ],
  arhar: [
    { market: "Latur APMC, Maharashtra", price: 7200, unit: "quintal", trend: "badhta" },
  ],
  tur: [
    { market: "Latur APMC, Maharashtra", price: 7200, unit: "quintal", trend: "badhta" },
  ],
  toor: [
    { market: "Latur APMC, Maharashtra", price: 7200, unit: "quintal", trend: "badhta" },
  ],
};

const REGIONAL_CROP_ADVICE = {
  north: { // UP, Bihar, Haryana, Punjab
    mainCrops: ["gehun", "dhaan", "ganna", "sarso"],
    tip: "Rabi mein gehun, kharif mein dhaan — North India ka main pattern hai.",
    stateKeywords: ["up", "uttar pradesh", "bihar", "haryana", "punjab", "hp", "himachal", "uttarakhand", "j&k", "jammu"]
  },
  west: { // Maharashtra, Gujarat, Rajasthan
    mainCrops: ["cotton", "soybean", "bajra", "chana"],
    tip: "Cotton aur soybean Maharashtra mein, bajra Rajasthan mein zyada hota hai.",
    stateKeywords: ["maharashtra", "gujarat", "rajasthan", "mp", "madhya pradesh", "goa"]
  },
  south: { // AP, Telangana, Karnataka, TN
    mainCrops: ["dhaan", "cotton", "maize", "mirchi"],
    tip: "Guntur ki mirchi, Thanjavur ka dhaan — South India ke premium crops. December mein Tamil Nadu/AP mein Samba paddy season chal raha hota hai — seedha state bataao.",
    stateKeywords: ["tamil nadu", "tamilnadu", "tn", "andhra", "ap", "telangana", "karnataka", "kerala", "thanjavur", "guntur", "hyderabad", "bangalore", "bengaluru", "chennai"]
  },
  east: { // Bengal, Odisha, Jharkhand
    mainCrops: ["dhaan", "jute", "maize"],
    tip: "East India mein dhaan sabse zyada — Cuttack aur Durgapur main mandis.",
    stateKeywords: ["west bengal", "bengal", "odisha", "odisa", "orissa", "jharkhand", "assam", "chhattisgarh", "tripura", "meghalaya", "manipur", "mizoram", "nagaland", "arunachal", "sikkim", "cuttack", "bhubaneswar", "kolkata"]
  }
};

// MKT-07: Helper to detect region from text
function getRegionFromText(text) {
  const lower = text.toLowerCase();
  for (const [regionKey, regionData] of Object.entries(REGIONAL_CROP_ADVICE)) {
    if (regionData.stateKeywords.some(k => lower.includes(k))) {
      return regionKey;
    }
  }
  return null;
}

const SEASONAL_TIPS = {
  kharif: "June-July mein bawai: dhaan, cotton, bajra, maize. Barish ke baad khet taiyaar karo.",
  rabi: "October-November mein bawai: gehun, sarso, chana, masoor. Timing bahut zaroori hai.",
  zaid: "February-March: watermelon, cucumber, vegetables. Short season — jaldi lagao."
};

const CROP_PROBLEMS = [
  // TXT-01: Yellow leaves — diagnostic-first, no immediate Urea prescription
  // TXT-07, MKT-01: 1551 added; TXT-05: KVK expanded; TXT-11: reply array for variety
  {
    keywords: ["peele", "yellow", "pile", "patta", "पीले", "पत्ता", "पत्ते"],
    reply: [
      "Patte peele hain — kaafi karan ho sakte hain. Pehle bata do: patte oopar se peele hain ya neeche se? Daag bhi hain? Paani zyada diya hai haal mein? Agar sirf rang peela hai bina daag ke toh Urea 5 kilo per bigha try karo. Nahi sudhre toh nazdiki Krishi Vigyan Kendra (KVK) ya Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?",
      "Patte peele kyun hain — pehle poochhte hain: paani zyada diya kya? Agar nahi, toh nitrogen ki kami ho sakti hai. Urea 5 kilo per bigha jad ke paas daalo. Daag bhi hain toh Mancozeb 2 gram per liter spray karo. Teen din mein sudhaar na aye toh nazdiki Krishi Kendra ya government lab mein mitti test karwaao — 100 se 200 rupye mein hota hai. Ya Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
  // TXT-07/MKT-01: 1551 added; TXT-11: reply array; MKT-04: wheat rust keywords added
  {
    keywords: ["fungus", "phaphoond", "rust", "jang", "blight", "sadna", "daag", "dhabbe", "dab", "kariya", "gehun jang", "peel ki bimari", "wheat rust", "gehun rust", "gehun ka dab", "फफूंद", "दाग", "धब्बे", "दाब", "करिया"],
    reply: [
      "Phaphoond ya jang lag gayi — Mancozeb 2 gram per liter spray karo. 10 din baad dobara karo. Naali saaf rakho, khet mein paani mat rukte do. Gehun mein agar 20% patte par daag hain toh turant spray zaroori hai — Tebuconazole 250 EC ya Propiconazole 25 EC 1 ml per liter, 7 din baad dobara. Agle season mein beej ko bawai se pehle fungicide se treat karo. Kisan Call Center 1551 pe call karo — free hain. Aur kuch?",
      "Gehun mein dab ya kariya lag gayi hai — yeh yellow/brown/black rust hai. Tebuconazole 250 EC ya Propiconazole 25 EC 1 ml per liter spray karo. 7 din ka interval rakho. Agar 20% se zyada patta prabhavit ho toh emergency spray karo. Rust wali fasal mandi mein quality deduction pe bik sakti hai — dhyan rakho. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
  // MKT-02: Cotton pests — BEFORE generic keeda entry to ensure specific match first
  // TXT-04: Spinosad explained; TXT-07/MKT-01: 1551 added; TXT-11: reply array
  {
    keywords: ["bollworm", "kapas keeda", "boll", "ghulaniya", "pink bollworm", "gulabi", "kapas ka keeda", "anda deta", "गुलाबी इल्ली"],
    reply: [
      "Cotton bollworm — Spinosad keetnashak (dukan par maanglo) 0.3 ml per liter spray karo, subah ya shaam. Yellow sticky traps lagao, 5 per acre. Bt cotton variety lagaate raho toh 80% attack kam hota hai. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?",
      "Kapas mein ghulaniya keeda (pink bollworm/gulabi illi) lag gayi — yeh Pectinophora gossypiella hai, Maharashtra mein Bt resistance ki wajah se bahut nuksan karta hai. Bt cotton rotation karo, Emamectin Benzoate 5 SG 0.4 gram per liter spray karo. Yellow traps lagao. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
  // MKT-02: Cotton whitefly — BEFORE generic keeda
  {
    keywords: ["safed makhi cotton", "kapas safed", "cotton whitefly", "kapas mein safed", "कपास सफेद", "cotton virus"],
    reply: [
      "Cotton mein safed makhi (whitefly) se CLCuV virus ho sakta hai — patta muda-teda hoga. Neem oil 5 ml per liter pehle try karo. Zyada attack mein Spiromesifen ya Pyriproxyfen dukan se lo — dukandar ko batao safed makhi cotton mein hai. Prabhavit paudhon ko nikal do. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
  // MKT-02: Soybean aphid — BEFORE generic keeda
  {
    keywords: ["soybean keeda", "soybean mein chota keeda", "msp soybean", "सोयाबीन कीड़ा", "soybean aphid", "soybean insect"],
    reply: [
      "Soybean mein chote keede (aphid) hain toh neem oil 5 ml per liter spray karo. Zyada attack ho toh Dimethoate ya Thiamethoxam dukan se lo — dukandar ko keeda bataao. Spray subah ya shaam karo. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
  // TXT-02: Generic insects — after specific pest entries; imidacloprid removed; TXT-07/MKT-01: 1551 added; TXT-11: reply array
  {
    keywords: ["keeda", "keede", "keet", "insect", "sundi", "illees", "bug", "samasya", "takleef", "bimari", "ilaaj", "ilaj", "dawai", "dawa", "treatment", "problem", "कीड़ा", "कीड़े", "कीट"],
    reply: [
      "Saphed makkhi ho toh neem oil 5 ml per liter — zyada safe hai. Ya koi bhi systemic keetnashak lo dukan se, dukandar ko batao kaun sa keeda dikhaa. Spray subah ya shaam karo, dhoop mein nahi. Aphid ho toh bhi neem oil kaam karta hai. Kisan Call Center 1551 pe poochh sakte ho — free salah milti hai. Aur kuch?",
      "Keeda kaisa dikhta hai — ek baar bata do, pakka salah de sakta hoon. Neem oil 5 ml per liter sabse pehle try karo — safe aur sasta hai. Spray subah 6 ya shaam 6 baje karo. Ya Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
  // TXT-07/MKT-01: 1551 added; TXT-11: reply array
  {
    keywords: ["paani", "sookha", "sinchai", "seenchna", "drought", "पानी", "सूखा", "सिंचाई"],
    reply: [
      "Sinchai subah 6 ya shaam 6 baje karo — dopahar mein nahi. Drip laga lo toh 40% paani bachega. Gehun: 4-6 baar, tamatar: chhota-chhota roz. Aapki fasal kya hai? Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?",
      "Paani ki kami hai toh: subah ya shaam sinchai karo, dhoop mein nahi. Drip irrigation lagao toh 40 se 70% paani bachega. Aapka state kya hai — subsidy milti hai drip par. Kisan Call Center 1551 pe poochho — free hain. Aur kuch?"
    ]
  },
  // TXT-07/MKT-01: 1551 added; TXT-11: reply array
  {
    keywords: ["khaad", "fertilizer", "urea", "dap", "potash", "खाद", "उर्वरक", "यूरिया"],
    reply: [
      "Urea nitrogen ke liye, DAP phosphorus + nitrogen ke liye, Potash potassium ke liye. Gehun: bawai par DAP 50 kg, Urea teen baar mein. Pehle nazdiki Krishi Kendra ya government lab mein mitti test karwaao — 100 se 200 rupye mein hota hai, tab sahi dose pata chalega. Kisan Call Center 1551 pe call karo — free hain. Aur kuch?",
      "Mitti test ke bina khaad waste hota hai — nazdiki Krishi Vigyan Kendra (KVK) ya government lab mein test karwaao. DAP phosphorus deta hai, Urea nitrogen, Potash potassium. 1551 pe call karo, free mein expert batayenge. Aur kuch poochna hai?"
    ]
  },
  // TXT-04: FYM/vermi compost fixed; TXT-05: KVK expanded; TXT-07/MKT-01: 1551 added; TXT-11: reply array
  {
    keywords: ["mitti", "soil", "pH", "NPK", "mitti parikshan", "मिट्टी", "soil test"],
    reply: [
      "Mitti test karo — 100 se 200 rupye mein nazdiki Krishi Kendra ya government lab mein hota hai. pH 6.5 se 7.5 ke beech rakhna. Gobar ki khaad ya kechua khaad daalo, crop rotation karo. Bina test khaad waste hota hai. Kisan Call Center 1551 pe call karo — free hain. Aur kuch?",
      "Mitti ki sehat ke liye: gobar ki khaad (FYM) ya kechua khaad (vermi compost) daalo. Nazdiki Krishi Vigyan Kendra (KVK) ya government lab mein mitti test karo — 100-200 rupye mein. pH 6.5-7.5 ideal hai. Kisan Call Center 1551 — free mein expert se poochho. Aur kuch poochna hai?"
    ]
  },
  // TXT-14: Removed duplicate scheme entry from CROP_PROBLEMS — scheme intent handles these
  // MKT-06: Input dealer / pesticide availability query; MKT-01: 1551 added
  {
    keywords: ["kahan milega", "dukan", "agri shop", "krishi kendra", "khad ki dukan", "कृषि केंद्र", "खाद की दुकान", "pesticide kahan", "keetnashak kahan", "dap kahan", "neem oil kahan", "imidacloprid kahan"],
    reply: [
      "Naazdiki Krishi Vigyan Kendra ya government agri shop se lo — wahan naqli maal kam milta hai. DAP sarkari fair price pe milni chahiye — 1350 rupye per bag. Agar dealer zyada maang raha ho toh 1551 pe call karo ya district agriculture officer ko batao. Seedhi salah: government ya cooperative society ki dukan prefer karo. Aur kuch poochna hai?"
    ]
  },
  // TXT-04: Drip NABARD fixed; TXT-07/MKT-01: 1551 added; TXT-11: reply array
  {
    keywords: ["drip", "sprinkler", "trickle", "drip irrigation", "sinchai yojana", "ड्रिप", "बूंद"],
    reply: [
      "Drip lagao — 40 se 70% paani bachta hai. Maharashtra mein 90% subsidy milti hai! UP, MP, Rajasthan mein 50-80%. Tomato, cotton, anar ke liye best hai. Sarkar ki horticulture yojana ya bank (NABARD ke zariye) se subsidy milti hai — nazdiki bank mein poochho. Kisan Call Center 1551 pe call karo — free hain. Aur kuch?",
      "Drip irrigation ke liye PM Krishi Sinchai Yojana (PMKSY) ke tahat subsidy milti hai. Maharashtra 90%, UP-MP-Rajasthan 50-80%. Nazdiki bank ya jan seva kendra (CSC) mein jaao. Kisan Call Center 1551 pe poochho — free hain. Aur kuch poochna hai?"
    ]
  },
  // MKT-08: KVK locator query; MKT-01: 1551 added
  {
    keywords: ["kvk", "krishi vigyan kendra", "nearest kvk", "kvk kahan", "kvk number", "कृषि विज्ञान केंद्र", "krishi kendra kahan"],
    reply: [
      "KVK dhoondne ke liye: kvk.icar.gov.in ya 1551 pe call karo — woh nearest KVK ka number denge. Har district mein ek KVK hota hai, free mein mitti test aur khet visit karte hain. Yeh government ki free service hai — zaroor lo. Aur kuch poochna hai?"
    ]
  },
  // MKT-12: Harvest timing advisory; MKT-01: 1551 added
  {
    keywords: ["kab kaaten", "harvesting", "pakki fasal", "cutting time", "fasal kataai", "फसल कटाई", "kab katni hai", "fasal ready"],
    reply: [
      "Fasal pakne ke sanket: gehun — patta sookha hoga, daana sakht. Dhaan — 80% daane bhoore hone par kato. Tamatar — rang poora aane par, dabaane par thoda strong lage. Sarso — 75% phaliyaan peeli ho jaayein tab kato. Jaldi kaatoge toh nuksaan, der se kaatoge toh jhad jayegi. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
  // MKT-12: Storage advisory; MKT-01: 1551 added
  {
    keywords: ["store karna", "ghun", "storage", "anaaj mein keeda", "bhandaran", "भंडारण", "घुन", "gehun mein ghun", "storage mein keeda", "anaaj store", "kab bechna chahiye"],
    reply: [
      "Anaaj mein ghun (weevil) lage hain toh: Aluminium Phosphide tablet istemal karo — 2 tablet per tonne, store band karo 7 din. Gehun 12% se kum moisture par rakhna — zyada moisture mein fungi lagti hai. Dhoop mein sookha ke phir store karo. Jaldi bechna ho ya wait karna — mandi ke trend dekho. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
    ]
  },
];



const WEATHER_RESPONSES = [
  "Agle 2 din: aaj dhoop, kal se baarish. Spray ya bawai ka kaam aaj nipta lo. Naali saaf karo. Zyada jaankari ke liye Kisan Call Center 1551 pe call karo. Aur kuch poochna hai?",
  "Is hafte saaf mausam — 22 se 36 degree. Khushk hai toh sinchai karo subah ya shaam. Dopahar 11 se 3 baje khet mein kam karo. Kisan Call Center 1551 pe call karo — free hain. Aur kuch?",
  "Teen din: do din saaf, teesre din aandhi-baarish aa sakti hai. Fasal ko bamboo se sahara do. Harvesting nikalni ho toh do din mein nipta lo. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?",
  "Aaj badal chhaye hain, baarish ho sakti hai shaam tak. Khule mein rakha anaaj ya khad cover kar lo. Spray plan ho toh kal kar lena. Kisan Call Center 1551 pe call karo — free hain. Aur kuch?",
];

const CROP_RECOMMENDATIONS = [
  {
    // Odisha/East India specifically mentioned — TXT-03: dhaan as primary crop
    keywords: ["odisha", "odisa", "orissa", "उड़ीसा", "ओडिशा", "cuttack", "bhubaneswar", "puri"],
    reply: "Odisha ke liye: Kharif mein dhaan main crop hai (Cuttack mandi ~2075 rupye per quintal). Rabi mein gehun, chana, sarso lagao December-January mein. Clayey mitti ke liye rabi dhaan bhi try kar sakte ho. Specific district batao — toh aur sahi salah deta hoon. Kisan Call Center 1551 — free mein expert se poochho. Aur kuch?"
  },
  {
    // MKT-07: December — South India caveat added
    keywords: ["december", "disember", "disanbar", "daisanbar", "दिसंबर", "january", "जनवरी", "february", "फरवरी"],
    reply: "December mein rabi season chal raha hai — gehun, chana, sarso, masoor. Lekin sahi salah ke liye aapka state bataao: UP/Punjab mein gehun best hai, Rajasthan mein sarso, Maharashtra mein chana. Tamil Nadu/AP mein December mein Samba paddy season chal raha hota hai — seedha state bataao. Aapka khet kahan hai? Kisan Call Center 1551 — free hain. Aur kuch poochna hai?"
  },
  {
    // Rabi/winter season (generic, no month)
    keywords: ["rabi", "november", "navanbar", "winter", "sardi", "नवंबर", "रबी", "सर्दी"],
    reply: "Rabi season (October-March) mein: gehun, sarso, chana, masoor, jau. October-November mein bawai karni chahiye. Gehun ke liye 4-6 bar sinchai zaroori hai. Aapka state kya hai — uspe depend karta hai kaunsa variety best rahega. Kisan Call Center 1551 — free hain. Aur kuch poochna hai?"
  },
  {
    // Kharif/summer season
    keywords: ["kharif", "june", "july", "august", "barsat", "barsaat", "जून", "जुलाई", "खरीफ", "बारसात"],
    reply: "Kharif season mein (June-September): dhaan, cotton, bajra, maize, moong, udad. Barish pe depend karta hai — agar bore pump hai toh cotton ya soybean try karo. Aapki mitti kaisi hai, sandy ya clay? Kisan Call Center 1551 — free hain. Aur kuch poochna hai?"
  },
  {
    // General crop recommendation / suggestion
    keywords: ["recommend", "suggestion", "batao kaun sa", "kaun si fasal", "konsi fasal", "which crop", "कौन सी फसल", "कौन सा फसल", "रिकमेंडेशन", "सुझाव", "कौन सा लगाएं", "fasal suggest", "fasal batao", "best fasal", "acchi fasal"],
    reply: "Acchi fasal ke liye teen cheez zaroori hain: mausam, mitti, aur paani. Seedha batao — aapka state kya hai aur abhi kaunsa mahina hai? Jaise December mein UP mein gehun, Rajasthan mein sarso, Odisha mein dhaan. Kisan Call Center 1551 — free hain. Aur kuch poochna hai?"
  },
];

const GENERAL_FALLBACK = [
  "Samjha nahi bilkul. Yeh try karo: 'gehun ka bhaav batao', 'patte peele kyun', ya 'kal barish hogi kya'. Ya Kisan Call Center 1551 pe call karo — free hai, Hindi mein baat karo. Kuch bhi boliye!",
  "Thoda clear bolo bhai. Fasal ki takleef hai, mandi rate chahiye, ya mausam poochhna hai? Ya 1551 pe call karo — free hai, Hindi mein baat karo.",
  "Arey, main seedha samjhta hoon — boliye: 'tamatar ka bhaav', 'keede lag gaye', ya 'baarish kab hogi'. Ya Kisan Call Center 1551 pe call karo — free hai. Phir se try karo!",
  "Haan bolo! Teen kaam aata hoon — mandi bhaav, mausam, aur fasal ki samasya. Ya Kisan Call Center 1551 pe call karo — free hai, Hindi mein baat karo. Kya jaanna hai?",
];

const GREETINGS = [
  "Namaste! Main Kheti Saathi hoon. Mandi bhaav, mausam, ya fasal ki samasya — teeno mein kaam aata hoon. Bolo, kya jaanna hai?",
  "Jai Kisan! Kheti Saathi mein aapka swagat hai. Gehun ka bhaav, keede ki dawai, ya baarish ka haal — kuch bhi poochho!",
  "Haan bhaiya, boliye! Mandi rate, khet ki takleef, ya mausam — seedha kaam ki baat karo, main hoon na.",
];

const GOVERNMENT_SCHEME_RESPONSES = [
  {
    keywords: ["pm-kisan", "pmkisan", "pm kisan", "6000"],
    reply: "PM-KISAN: saal mein 6000 rupye, teen kisht mein seedha bank mein. pmkisan.gov.in pe naam check karo. Register nahi ho toh jan seva kendra (CSC) ya naazdiki bank jaao, Aadhaar aur khet ka kagaz leke. Kisan Call Center 1551 ya nazdiki bank se bhi pooch sakte ho. Aur kuch poochna hai?"
  },
  // MKT-03: e-NAM added — before PMFBY to avoid broad keyword collision
  {
    keywords: ["enam", "e-nam", "e nam", "online mandi", "दूसरे राज्य बेचना", "1551", "kisan call center"],
    reply: "e-NAM — online mandi platform jahan aap doosre state mein bhi fasal bech sakte ho. Register karne ke liye apni naazdiki mandi secretary se milo ya enam.gov.in dekho. Aadhaar aur bank account chahiye. Kisan Call Center 1551 pe call karo — free hai, Hindi mein baat karo, woh nearest e-NAM mandi bhi batayenge. Aur kuch poochna hai?"
  },
  // MKT-03: Soil Health Card — before PMFBY to avoid broad keyword collision
  {
    keywords: ["soil health card", "mitti card", "swasthya card", "मिट्टी कार्ड", "shc", "mitti ka swasthya card", "soil health"],
    reply: "Mitti ka Swasthya Card (Soil Health Card) — sarkar ne 23 crore se zyada cards baante hain. Iske liye soilhealth.dac.gov.in ya nazdiki Krishi Kendra mein jaao. Card mein aapki mitti ka NPK level, pH, aur recommended khaad sab likha hota hai — free mein milta hai. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
  },
  // MKT-03: PMKSY — before PMFBY
  {
    keywords: ["pmksy", "krishi sinchai", "drip subsidy", "sinchai yojana", "pm krishi sinchai"],
    reply: "PM Krishi Sinchai Yojana (PMKSY) — drip aur sprinkler irrigation par subsidy milti hai. Maharashtra mein 90%, UP-MP-Rajasthan mein 50-80%. Nazdiki bank ya jan seva kendra (CSC) mein jaao ya state horticulture department se apply karo. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?"
  },
  {
    // MKT-10: Expanded with form-filling, documents, deadline
    keywords: ["pmfby", "fasal bima", "bima", "insurance", "crop insurance", "pmfby form", "bima apply", "bima kaise", "bima deadline", "bima last date", "fasal bima form"],
    reply: "PMFBY — Pradhan Mantri Fasal Bima Yojana. Baarish, keeda ya aandhi se fasal kharab ho toh muaavza milta hai. Premium bahut kam — Rabi ke liye 1.5%, Kharif ke liye 2%. Documents chahiye: Aadhaar, khet ka patta, bank passbook, bawai proof. Last date: Rabi ke liye usually December 31, Kharif ke liye July end. Naazdiki bank ya jan seva kendra (CSC) mein jaao. Kisan Call Center 1551 pe call karke bhi pooch sakte ho — free hain. Aur kuch?"
  },
  {
    keywords: ["kcc", "kisan credit", "loan", "udhar"],
    reply: "KCC — Kisan Credit Card. 3 lakh tak loan sirf 4% interest par. SBI, PNB, ya cooperative bank mein apply karo. Documents: Aadhaar, khet ka patta, photo. 7-14 din mein card milta hai. Kisan Call Center 1551 ya nazdiki bank se bhi pooch sakte ho. Aur kuch poochna hai?"
  },
];

function detectIntent(text) {
  // LANG-01: Unicode NFC normalization to handle nukta variants (फ़सल → फसल)
  text = text.normalize('NFC');
  // LANG-05: Devanagari numeral normalization (०–९ → 0–9)
  text = text.replace(/[०-९]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x0966 + 48));

  const lower = text.toLowerCase();

  // LANG-09: Extended greeting detection (Ram Ram, Jai Ramji, Bhojpuri, Punjabi, etc.)
  // Pattern allows optional trailing words like "bhai", "ji", "dost" after the greeting word
  const greetingPattern = /^\s*(namaste|namaskar|hello|hi|helo|sat sri akal|jai kisan|hanji|haan bolo|bolo bhai|kheti saathi|ram ram|ramram|jai ramji|pairi pauna|suprabhat|kaise ho|kai ho|haan ji|arey|bolo)(\s+(bhai|ji|dost|sir|madam|bhaiya|anna|da|saar))?\s*[!?.]*\s*$/i;
  if (greetingPattern.test(lower)) return 'greeting';

  // Government scheme detection — MKT-03: added enam, soil health card, pmksy, 1551
  const schemePattern = /pm.?kisan|pmkisan|pmfby|fasal bima|kisan credit|kcc|sarkari yojana|subsidy|6000 rupye|crop insurance|enam|e.?nam|online mandi|soil health card|mitti card|swasthya card|pmksy|krishi sinchai|drip subsidy|1551|kisan call center/i;
  const schemeDevanagari = /पीएम किसान|फसल बीमा|किसान क्रेडिट|सरकारी योजना|मिट्टी कार्ड|दूसरे राज्य बेचना/;
  if (schemePattern.test(lower) || schemeDevanagari.test(text)) return 'scheme';

  // Crop recommendation queries must be checked BEFORE generic mandi/crop patterns
  // Added ugao/ugaoon/ugayen/ugaen variants for queries like "UP mein kya ugaoon"
  const devanagariRecommend = /कौन सी फसल|कौन सा फसल|रिकमेंडेशन|सुझाव|कौन सा लगाएं|दिसंबर|नवंबर|जनवरी|फरवरी|खरीफ|रबी|उड़ीसा|ओडिशा|क्या उगाएं|क्या लगाएं/;
  const latinRecommend = /recommend|suggest|which crop|kaun si fasal|kaun sa fasal|konsi fasal|best fasal|acchi fasal|fasal suggest|fasal batao|kharif|rabi|december|november|january|february|odisha|odisa|orissa|ugao|ugaoon|ugaen|ugayen|ugao|lagaoon|lagaen|lagayen|kya boun|kya boon|kya ugaun/;
  if (devanagariRecommend.test(text) || latinRecommend.test(lower)) return 'recommend';

  // Seasonal query detection (kharif / rabi / zaid)
  const seasonPattern = /kharif|rabi|zaid|season|bawai|buvai|when to sow|कब बोएं|खरीफ|रबी/i;
  if (seasonPattern.test(text)) return 'season';

  // Devanagari patterns (speech-to-text in Hindi returns Unicode)
  const devanagariMandi   = /मंडी|भाव|दाम|बेचना|रेट|कीमत|मक्का|कपास|चना|सोयाबीन/;
  const devanagariWeather = /मौसम|बारिश|धूप|ठंड|गर्मी|तापमान|बादल|आंधी/;
  const devanagariCrop    = /फसल|खेत|खेती|पत्ता|पत्ते|कीड़ा|कीड़े|खाद|बीज|पीले|दाग|सूखा|सिंचाई|फफूंद|राइस|गेहूं|धान|सरसों|मिट्टी|कपास|योजना|बीमा|डीएपी|पानी|कमी|स्वास्थ्य|कृषि विज्ञान केंद्र/;

  if (devanagariMandi.test(text))   return 'mandi';
  if (devanagariWeather.test(text)) return 'weather';
  if (devanagariCrop.test(text))    return 'crop';

  // Hinglish / Latin fallback
  // LANG-03: Added bechoon, bechu, kahan bech to mandi regex
  // LANG-05: Added quintal/kuintal
  if (/mandi|bhaav|bhav|rate|price|bechna|bechoon|bechu|kahan bech|daam|quintal|kuintal/.test(lower)) return 'mandi';
  if (/mausam|weather|barish|dhoop|thand|garmi|baarish/.test(lower)) return 'weather';
  // LANG-01/LANG-03/LANG-10: Added crop, crops, samasya, takleef, bimari, ilaaj, ilaj, dawai, dawa, treatment, problem
  // MKT-08: Added kvk to crop regex
  if (/fasal|khet|kheti|patta|patte|keeda|keede|khaad|beej|fertilizer|fungus|peele|daag|sookha|sinchai|mitti|soil|paani|pani|parikshan|bollworm|health|drip|sprinkler|trickle|phaphoond|fungal|drought|crop|crops|samasya|takleef|bimari|ilaaj|ilaj|dawai|dawa|treatment|problem|kvk|krishi vigyan|ghulaniya|dab|kariya|ghun|storage|bhandaran|harvesting|kab kaaten|kahan milega|dukan|agri shop|chahiye/.test(lower)) return 'crop';
  return 'unknown';
}

function getMockResponse(text, history = []) {
  // LANG-01: NFC normalization also done here for consistency
  text = text.normalize('NFC');
  // LANG-05: Devanagari numeral normalization
  text = text.replace(/[०-९]/g, d => String.fromCharCode(d.charCodeAt(0) - 0x0966 + 48));

  // Resolve simple demo follow-ups; do not pretend to diagnose from short answers.
  const previous = [...history].reverse().find(message =>
    message.role === 'user' && !['unknown', 'greeting'].includes(detectIntent(message.content))
  );
  const currentIntent = detectIntent(text);
  const followUp = /\b(aur|iska|uska|wahi|what about|and|its)\b|और|इसका|उसका|वही/i.test(text);
  if (previous) {
    const previousIntent = detectIntent(previous.content);
    if (previousIntent === 'mandi' && followUp && ['unknown', 'mandi'].includes(currentIntent)) {
      const namesNewCrop = Object.keys(MANDI_PRICES).some(crop =>
        new RegExp(String.raw`\b${crop}\b`, 'i').test(text)
      );
      text = namesNewCrop ? `${text} mandi bhaav` : `${text} ${previous.content}`;
    } else if (currentIntent === 'unknown' && (followUp || /^(haan|han|nahi|nahin|yes|no|ha|\d+\s*(din|days)|हाँ|हां|नहीं)(?:\s|[?.!]|$)/i.test(text))) {
      return {
        reply: `Pehle aapne "${previous.content.slice(0, 160)}" bataya tha; ab "${text}" kaha. Demo mein is follow-up ka pakka jawab nahi de sakta. Apni fasal ya sawaal ki thodi aur detail bataiye.`,
        intent: previousIntent,
        mock: true
      };
    }
  }

  const lower = text.toLowerCase();
  const intent = detectIntent(text);

  if (intent === 'greeting') {
    const r = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
    return { reply: r, intent: 'greeting', mock: true };
  }

  if (intent === 'scheme') {
    for (const scheme of GOVERNMENT_SCHEME_RESPONSES) {
      if (scheme.keywords.some(k => lower.includes(k))) {
        return { reply: scheme.reply, intent: 'scheme', mock: true };
      }
    }
    return {
      reply: "Teen badi yojanaein hain: PM-KISAN (6000 rupye saal mein), PMFBY fasal bima, aur KCC 4% loan. Kaunsi ke baare mein jaanna hai? Kisan Call Center 1551 ya nazdiki bank se bhi pooch sakte ho. Aur kuch poochna hai?",
      intent: 'scheme',
      mock: true
    };
  }

  if (intent === 'recommend') {
    // MKT-07: Wire REGIONAL_CROP_ADVICE into recommend path
    const region = getRegionFromText(text);
    if (region) {
      const regionData = REGIONAL_CROP_ADVICE[region];
      // Try to find a specific CROP_RECOMMENDATIONS match first
      for (const rec of CROP_RECOMMENDATIONS) {
        if (rec.keywords.some(k => lower.includes(k.toLowerCase()) || text.includes(k))) {
          return { reply: rec.reply, intent: 'crop', mock: true };
        }
      }
      return {
        reply: `${regionData.tip} Main crops: ${regionData.mainCrops.join(', ')}. Specific mahina batao toh aur sahi salah deta hoon. Kisan Call Center 1551 — free hain. Aur kuch poochna hai?`,
        intent: 'crop',
        mock: true
      };
    }
    for (const rec of CROP_RECOMMENDATIONS) {
      if (rec.keywords.some(k => lower.includes(k.toLowerCase()) || text.includes(k))) {
        return { reply: rec.reply, intent: 'crop', mock: true };
      }
    }
    return {
      reply: "Fasal ki recommendation ke liye batao: aapka state kya hai, kaunsa mahina hai, aur khet mein paani ki suvidhaa hai? Jaise — 'Odisha mein December mein kya ugayen' — toh seedha sahi salah de sakta hoon. Kisan Call Center 1551 — free hain. Aur kuch poochna hai?",
      intent: 'crop',
      mock: true
    };
  }

  if (intent === 'season') {
    // Identify which season is being asked about
    if (/kharif|खरीफ/i.test(text)) {
      return { reply: SEASONAL_TIPS.kharif + " Kisan Call Center 1551 — free hain. Aur kuch poochna hai?", intent: 'season', mock: true };
    }
    if (/zaid/i.test(text)) {
      return { reply: SEASONAL_TIPS.zaid + " Kisan Call Center 1551 — free hain. Aur kuch poochna hai?", intent: 'season', mock: true };
    }
    // rabi, bawai, buvai, when to sow, season generic
    if (/rabi|रबी/i.test(text)) {
      return { reply: SEASONAL_TIPS.rabi + " Kisan Call Center 1551 — free hain. Aur kuch poochna hai?", intent: 'season', mock: true };
    }
    return {
      reply: `Teen mukhy mausam hain:\n• Kharif: ${SEASONAL_TIPS.kharif}\n• Rabi: ${SEASONAL_TIPS.rabi}\n• Zaid: ${SEASONAL_TIPS.zaid}\nKisan Call Center 1551 — free hain. Aur kuch poochna hai?`,
      intent: 'season',
      mock: true
    };
  }

  if (intent === 'mandi') {
    // Normalize common spelling variants
    // LANG-02: gahu→gehun for Marathi; LANG-08: makkai→makka for Punjabi/Bhojpuri
    let normalized = lower
      .replace(/\bdhan\b/g, 'dhaan')
      .replace(/\bchaawal\b/g, 'chawal')
      .replace(/\bgehu\b/g, 'gehun')
      .replace(/\bgahu\b/g, 'gehun')
      .replace(/\bmakkai\b/g, 'makka');

    // Map Devanagari crop names to latin keys — LANG-02: added गहू for Marathi
    const devnagariToCrop = {
      'गेहूं': 'gehun', 'गहू': 'gehun', 'धान': 'dhaan', 'टमाटर': 'tamatar',
      'प्याज': 'pyaaz', 'आलू': 'aalu', 'सरसों': 'sarso',
      'गन्ना': 'ganna', 'मक्का': 'makka', 'कपास': 'kapas',
      'चना': 'chana', 'सोयाबीन': 'soybean', 'मिर्च': 'mirchi',
      'बाजरा': 'bajra', 'ज्वार': 'jowar', 'गुड़': 'gur',
      'चावल': 'chawal', 'मूंगफली': 'moongfali', 'हल्दी': 'haldi',
      'मसूर': 'masoor', 'अरहर': 'arhar',
    };

    // Build lookup text: normalized latin + resolved devanagari crops
    let lookupText = normalized;
    for (const [deva, latin] of Object.entries(devnagariToCrop)) {
      if (text.includes(deva)) normalized = normalized.replace(deva, latin);
    }
    lookupText = normalized;

    for (const [crop, entries] of Object.entries(MANDI_PRICES)) {
      if (lookupText.includes(crop)) {
        // MKT-11: Updated MSP table with cotton, soybean, groundnut
        const MSP = {
          gehun: 2275, wheat: 2275, dhaan: 2300, rice: 2300, chawal: 2300,
          sarso: 5650, mustard: 5650, chana: 5440, gram: 5440,
          makka: 2225, makkai: 2225, maize: 2225, bajra: 2625, jowar: 3371,
          kapas: 7121, cotton: 7121, narma: 7121,
          soybean: 4892,
          moongfali: 6783, mungfali: 6783, groundnut: 6783,
        };
        const msp = MSP[crop];

        // MKT-13: Show top 2 entries when price spread > 100 and multiple mandis exist
        if (entries.length >= 2) {
          const prices = entries.map(e => e.price);
          const maxPrice = Math.max(...prices);
          const minPrice = Math.min(...prices);
          const spread = maxPrice - minPrice;

          if (spread > 100) {
            const best = entries.find(e => e.price === maxPrice);
            const second = entries.find(e => e.price !== maxPrice) || entries[1];
            const mspNote = msp ? (best.price >= msp ? '' : ` DHYAN DO: MSP ${msp} hai lekin mandi rate kum hai — 1800-270-0224 pe call karo ya district collector se miliye.`) : '';
            return {
              reply: `${crop.charAt(0).toUpperCase() + crop.slice(1)}: ${best.market} mein ${best.price} rupye (best), ${second.market} mein ${second.price} rupye. ${best.market} mein aaj zyada mil raha hai — agar paas mein hai toh consider karo. Seedha agent se confirm karo.${mspNote} Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?`,
              intent: 'mandi',
              mock: true
            };
          }
        }

        const top = entries[0];
        const mspNote = msp ? ` Sarkari MSP ${msp} hai — mandi rate ${top.price >= msp ? 'theek hai' : `MSP se kum hai, dhyan rakho — 1800-270-0224 pe call karo`}.` : '';
        return {
          reply: `${crop.charAt(0).toUpperCase() + crop.slice(1)} ka aaj ${top.market} mein bhaav ${top.price} rupye per ${top.unit} hai. Trend ${top.trend} chal raha hai.${mspNote} Seedha agent se confirm zaroor karo. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?`,
          intent: 'mandi',
          mock: true
        };
      }
    }
    // MKT-11: Generic mandi fallback with MSP awareness line
    return {
      reply: "Mandi bhaav ke liye: Azadpur Delhi mandi sabse badi hai. Gehun 2340 (MSP 2275), tamatar 1800, aalu 1350 rupye per quintal chal raha hai aaj. Fasal ka naam batao toh seedha sahi rate dunga. MSP se kum rate mila toh 1800-270-0224 pe call karo. Kisan Call Center 1551 — free hain. Aur kuch poochna hai?",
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
        // TXT-11: Support reply arrays — pick randomly
        const replySource = Array.isArray(problem.reply) ? problem.reply : [problem.reply];
        const reply = replySource[Math.floor(Math.random() * replySource.length)];
        return { reply, intent: 'crop', mock: true };
      }
    }
    return { reply: "Fasal ki samasya samajh aa gayi. Thoda aur detail batao — patte ka rang kya hai, keede dikh rahe hain, ya paani ki kami lag rahi hai? Jitna describe karoge, utni achhi salah de sakta hoon. Kisan Call Center 1551 pe call karo — free hain. Aur kuch poochna hai?", intent: 'crop', mock: true };
  }

  const r = GENERAL_FALLBACK[Math.floor(Math.random() * GENERAL_FALLBACK.length)];
  return { reply: r, intent: 'unknown', mock: true };
}

module.exports = { getMockResponse, detectIntent, getRegionFromText, GREETINGS, GOVERNMENT_SCHEME_RESPONSES, REGIONAL_CROP_ADVICE, SEASONAL_TIPS };
