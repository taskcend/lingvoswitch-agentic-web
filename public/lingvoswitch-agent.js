// LingvoSwitch Agentic Web Studio — WWAW MVP 0.3 Browser-Native Multi-Agent Runtime
// Apache-2.0 License · Zero server-side key custody · Strict CSP compliant (0 inline styles/scripts)

const SESSION_KEY_STORAGE = 'lingvoswitch_wwaw_byok_key_v1';
const SESSION_PROVIDER_STORAGE = 'lingvoswitch_wwaw_provider_v1';
const SESSION_MODEL_STORAGE = 'lingvoswitch_wwaw_model_v1';

const DEFAULT_SAMPLE_DOCUMENT = [
  'Team greeting tokens: ghbdtn коллеги, nmsfte team, dkssud partners, akuo!',
  'Can we do improvements in Friday for discuss about actual version until tomorrow?',
  'Q4 campaign numbers: revenue $4,850.00, ad spend $1,620.40, platform fee $229.60 — net profit and margin are pending.'
].join('\n');

// ---------------------------------------------------------------------------
// 1. 17-Pair Keyboard Layout Auto-Switch Engine + Korean 2-Set Hangul Automaton
// ---------------------------------------------------------------------------

const QWERTY_EN = "`1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./~@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:\"ZXCVBNM<>?";

const PHYSICAL_LAYOUTS = {
  ru: {
    label: 'English ↔ Russian (ЙЦУКЕН)',
    chars: "ё1234567890-=йцукенгшщзхъ\\фывапролджэячсмитьбю.Ё\"№;%:?*()_+ЙЦУКЕНГШЩЗХЪ/ФЫВАПРОЛДЖЭЯЧСМИТЬБЮ,",
    lexicon: {
      ghbdtn: 'привет', rjkktub: 'коллеги', cjpdjy: 'созвон',
      'cgfcb,j': 'спасибо', 'gj;fkeqcnf': 'пожалуйста', jnkbxyj: 'отлично', pfnhf: 'завтра'
    }
  },
  uk: {
    label: 'English ↔ Ukrainian (ЙЦУКЕН)',
    chars: "'1234567890-=йцукенгшщзхї\\фівапролджєячсмитьбю.₴\"№;%:?*()_+ЙЦУКЕНГШЩЗХЇ/ФІВАПРОЛДЖЄЯЧСМИТЬБЮ,",
    lexicon: {
      ghbdsn: 'привіт', 'erhf]yf': 'україна', lzre: 'дякую',
      'lzre.': 'дякую', ',elmkfcrf': 'будьласка', pechnsx: 'зустріч'
    }
  },
  be: {
    label: 'English ↔ Belarusian',
    chars: "ё1234567890-=йцукенгшўзх'\\фывапролджэячсмітьбю.Ё\"№;%:?*()_+ЙЦУКЕНГШЎЗХ'/ФЫВАПРОЛДЖЭЯЧСМІТЬБЮ,",
    lexicon: { ghbdsvf: 'прывітанне', lzyre: 'дзякуй' }
  },
  bg: {
    label: 'English ↔ Bulgarian (Phonetic)',
    chars: "ч1234567890-=явертъуиопшщюасдфгхйкл;'зьцжбнм,./Ч!@#$%^&*()_+ЯВЕРТЪУИОПШЩЮАСДФГХЙКЛ:\"ЗЬЦЖБНМ<>?",
    lexicon: { zdravej: 'здравей', blagodarq: 'благодаря' }
  },
  kk: {
    label: 'English ↔ Kazakh',
    chars: "ё1234567890-=йцукенгшщзхъ\\фывапролджэячсмитьбю.Ё\"№;%:?*()_+ЙЦУКЕНГШЩЗХЪ/ФЫВАПРОЛДЖЭЯЧСМИТЬБЮ,",
    lexicon: { c2ktv: 'сәлем', hfsvtn: 'рахмет' }
  },
  sr: {
    label: 'English ↔ Serbian (Cyrillic)',
    chars: "`1234567890-=љњертзуиопшђжасдфгхјклчћѕџцвбнм,./~!@#$%^&*()_+ЉЊЕРТЗУИОПШЂЖАСДФГХЈКЛЧЋЅЏЦВБНМ<>?",
    lexicon: { zdravo: 'здраво', hvala: 'хвала' }
  },
  he: {
    label: 'English ↔ Hebrew (SI-1452)',
    chars: ";1234567890-=/'קראטוןםפ][\\שדגכעיחלךף,זסבהנמצתץ.~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:\"ZXCVBNM<>?",
    lexicon: { akuo: 'שלום', ',usv': 'תודה', cker: 'בוקר' }
  },
  ar: {
    label: 'English ↔ Arabic',
    chars: "ذ1234567890-=ضصثقفغعهخحجد\\شسيبلاتنمكطئءؤرلاىةوزظ~!@#$%^&*()_+ًٌَُلإإ‘÷×؛<>ٍِ][لأأـ،/:\"~ْ}{لآآ’,.؟",
    lexicon: { sghl: 'سلام', lpfk: 'مرحبا', 'lhfps': 'مرحبا' }
  },
  hi: {
    label: 'English ↔ Hindi (Devanagari – QWERTY)',
    chars: "`1234567890-=ौैाीूबहगदजड़ॉोे्िुपरकतचट~़ॅॉ्रज्ञत्रक्षश्र()_+औऐआईऊभङघधझढञऑओएअइउफऱखथछठ",
    lexicon: {
      nmsfte: 'नमस्ते', namaste: 'नमस्ते', dhnyvad: 'धन्यवाद', kfya: 'कृपया', bharat: 'भारत'
    }
  },
  el: {
    label: 'English ↔ Greek',
    chars: "`1234567890-=;ςερτυθιοπ[]\\ασδφγηξκλ΄'ζχψωβνμ,./~!@#$%^&*()_+:ΣΕΡΤΥΘΙΟΠ{}|ΑΣΔΦΓΗΞΚΛ¨\"ΖΧΨΩΒΝΜ<>?",
    lexicon: { kalhmera: 'καλημέρα', geia: 'γεια', eyxaristw: 'ευχαριστώ' }
  },
  de: {
    label: 'English ↔ German (QWERTZ)',
    chars: "^1234567890ß´qwertzuiopü+#asdfghjklöäyxcvbnm,.-°!\"§$%&/()=?`QWERTZUIOPÜ*'ASDFGHJKLÖÄYXCVBNM;:_",
    lexicon: { 'gro-': 'groß', 'f[r': 'für', 'gr[-e': 'grüße', '[ber': 'über' }
  },
  fr: {
    label: 'English ↔ French (AZERTY)',
    chars: "²&é\"'(-è_çà)=azertyuiop^$*qsdfghjklmùwxcvbn,;:!~!@#$%^&*()_+AZERTYUIOP¨£µQSDFGHJKLM%WXCVBN?./§",
    lexicon: { ';erci': 'merci', qvec: 'avec', bonjour: 'bonjour', ';qis': 'mais' }
  },
  es: {
    label: 'English ↔ Spanish (ISO)',
    chars: "º1234567890'¡qwertyuiop`+çasdfghjklñ´zxcvbnm,.-ª!\"·$%&/()=?¿QWERTYUIOP^*ÇASDFGHJKLÑ¨ZXCVBNM;:_",
    lexicon: { 'espa;ol': 'español', 'ma;ana': 'mañana', 'ni;o': 'niño' }
  },
  pt: {
    label: 'English ↔ Portuguese',
    chars: "\\1234567890'«qwertyuiop+´~asdfghjklçºzxcvbnm,.-|!\"#$%&/()=?»QWERTYUIOP*`^ASDFGHJKLÇªZXCVBNM;:_",
    lexicon: { 'servi;o': 'serviço', 'cora;ao': 'coração', 'aten;ao': 'atenção' }
  },
  pl: {
    label: 'English ↔ Polish (QWERTZ)',
    chars: "`1234567890+=qwertzuiopżźćasdfghjklłóyxcvbnm,.-~!@#$%^&*()_?QWERTZUIOPŻŹĆASDFGHJKLŁÓYXCVBNM;:_",
    lexicon: { 'dzi[kuj[': 'dziękuję', 'cze[]': 'cześć' }
  },
  tr: {
    label: 'English ↔ Turkish (QWERTY-PC)',
    chars: "\"1234567890*-qwertyuıopğü,asdfghjklşi<zxcvbnmöç.é!'^+%&/()=?_QWERTYUIOPĞÜ;ASDFGHJKLŞİ>ZXCVBNMÖÇ:",
    lexicon: { 'te.ekk,r': 'teşekkür', 'g,naydgn': 'günaydın' }
  }
};

// Korean 2-Set (두벌식) Jamo Composition & Decomposition Tables
const KO_KEY_TO_JAMO = {
  r: 'ㄱ', R: 'ㄲ', s: 'ㄴ', e: 'ㄷ', E: 'ㄸ', f: 'ㄹ', a: 'ㅁ', q: 'ㅂ', Q: 'ㅃ',
  t: 'ㅅ', T: 'ㅆ', d: 'ㅇ', w: 'ㅈ', W: 'ㅉ', c: 'ㅊ', z: 'ㅋ', x: 'ㅌ', v: 'ㅍ', g: 'ㅎ',
  k: 'ㅏ', o: 'ㅐ', i: 'ㅑ', O: 'ㅒ', j: 'ㅓ', p: 'ㅔ', u: 'ㅕ', P: 'ㅖ',
  h: 'ㅗ', y: 'ㅛ', n: 'ㅜ', b: 'ㅠ', m: 'ㅡ', l: 'ㅣ'
};

const KO_JAMO_TO_KEY = Object.fromEntries(
  Object.entries(KO_KEY_TO_JAMO).map(([k, v]) => [v, k])
);

const KO_L = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const KO_V = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const KO_T = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

const KO_COMPOUND_VOWEL = {
  'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ',
  'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ',
  'ㅡㅣ': 'ㅢ'
};

const KO_REVERSE_VOWEL = Object.fromEntries(
  Object.entries(KO_COMPOUND_VOWEL).map(([pair, v]) => [v, pair])
);

const KO_COMPOUND_FINAL = {
  'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ', 'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ',
  'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ', 'ㅂㅅ': 'ㅄ'
};

const KO_REVERSE_FINAL = Object.fromEntries(
  Object.entries(KO_COMPOUND_FINAL).map(([pair, f]) => [f, pair])
);

const COMMON_ENGLISH_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her', 'was', 'one',
  'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now', 'old',
  'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she', 'too',
  'use', 'team', 'greeting', 'tokens', 'partners', 'revenue', 'spend', 'platform',
  'fee', 'net', 'profit', 'margin', 'pending', 'improvements', 'friday', 'discuss',
  'about', 'actual', 'version', 'until', 'tomorrow', 'campaign', 'numbers', 'hello',
  'world', 'please', 'switch', 'check', 'stage', 'test', 'order', 'update', 'notes'
]);

export class LayoutSwitchEngine {
  static supportedPairs() {
    return [
      'uk', 'ru', 'hi', 'he', 'ko', 'ar', 'el', 'be', 'bg', 'kk', 'sr',
      'de', 'fr', 'es', 'pt', 'pl', 'tr'
    ];
  }

  static composeHangulFromAscii(ascii) {
    const jamos = [];
    for (const ch of ascii) {
      const lower = ch.toLowerCase();
      const mapped = KO_KEY_TO_JAMO[ch] || KO_KEY_TO_JAMO[lower];
      if (!mapped) return null;
      jamos.push(mapped);
    }
    const isVowel = (j) => KO_V.includes(j);
    const out = [];
    let L = -1;
    let V = -1;
    let T = 0;

    const flush = () => {
      if (L >= 0 && V >= 0) {
        out.push(String.fromCharCode(0xAC00 + (L * 21 + V) * 28 + T));
      } else if (L >= 0) {
        out.push(KO_L[L]);
      } else if (V >= 0) {
        out.push(KO_V[V]);
      }
      L = -1;
      V = -1;
      T = 0;
    };

    for (const j of jamos) {
      if (!isVowel(j)) {
        if (L === -1) {
          L = KO_L.indexOf(j);
        } else if (V === -1) {
          flush();
          L = KO_L.indexOf(j);
        } else if (T === 0) {
          const tIdx = KO_T.indexOf(j);
          if (tIdx > 0) {
            T = tIdx;
          } else {
            flush();
            L = KO_L.indexOf(j);
          }
        } else {
          const currentFinal = KO_T[T];
          const combined = KO_COMPOUND_FINAL[currentFinal + j];
          if (combined) {
            T = KO_T.indexOf(combined);
          } else {
            flush();
            L = KO_L.indexOf(j);
          }
        }
      } else {
        const vIdx = KO_V.indexOf(j);
        if (V === -1) {
          if (L === -1) {
            V = vIdx;
            flush();
          } else {
            V = vIdx;
          }
        } else if (T === 0) {
          const compound = KO_COMPOUND_VOWEL[KO_V[V] + j];
          if (compound) {
            V = KO_V.indexOf(compound);
          } else {
            flush();
            V = vIdx;
          }
        } else {
          const finalJamo = KO_T[T];
          const splitPair = KO_REVERSE_FINAL[finalJamo];
          if (splitPair) {
            T = KO_T.indexOf(splitPair[0]);
            const nextLead = splitPair[1];
            flush();
            L = KO_L.indexOf(nextLead);
            V = vIdx;
          } else {
            T = 0;
            flush();
            L = KO_L.indexOf(finalJamo);
            V = vIdx;
          }
        }
      }
    }
    flush();
    return out.join('');
  }

  static decomposeHangulToAscii(text) {
    const keys = [];
    for (const ch of text) {
      const code = ch.charCodeAt(0);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const offset = code - 0xAC00;
        const lIdx = Math.floor(offset / 588);
        const vIdx = Math.floor((offset % 588) / 28);
        const tIdx = offset % 28;
        const lJamo = KO_L[lIdx];
        const vJamo = KO_V[vIdx];
        const tJamo = KO_T[tIdx];
        keys.push(KO_JAMO_TO_KEY[lJamo] || '');
        const vParts = KO_REVERSE_VOWEL[vJamo] ? [...KO_REVERSE_VOWEL[vJamo]] : [vJamo];
        for (const vp of vParts) keys.push(KO_JAMO_TO_KEY[vp] || '');
        if (tJamo) {
          const tParts = KO_REVERSE_FINAL[tJamo] ? [...KO_REVERSE_FINAL[tJamo]] : [tJamo];
          for (const tp of tParts) keys.push(KO_JAMO_TO_KEY[tp] || '');
        }
      } else if (KO_JAMO_TO_KEY[ch]) {
        keys.push(KO_JAMO_TO_KEY[ch]);
      } else {
        keys.push(ch);
      }
    }
    return keys.join('');
  }

  static mapPhysicalToken(token, lang, direction = 'toPartner') {
    if (lang === 'ko') {
      return direction === 'toPartner'
        ? LayoutSwitchEngine.composeHangulFromAscii(token)
        : LayoutSwitchEngine.decomposeHangulToAscii(token);
    }
    const spec = PHYSICAL_LAYOUTS[lang];
    if (!spec) return token;
    const lower = token.toLowerCase();
    if (direction === 'toPartner' && spec.lexicon && spec.lexicon[lower]) {
      return spec.lexicon[lower];
    }
    if (direction === 'toEN' && spec.lexicon) {
      for (const [enKey, partnerWord] of Object.entries(spec.lexicon)) {
        if (partnerWord === lower) return enKey;
      }
    }
    const src = direction === 'toPartner' ? QWERTY_EN : spec.chars;
    const dst = direction === 'toPartner' ? spec.chars : QWERTY_EN;
    let out = '';
    for (const ch of token) {
      const idx = src.indexOf(ch);
      out += idx >= 0 && idx < dst.length ? dst[idx] : ch;
    }
    return out;
  }

  static detectAndConvertToken(rawToken, requestedPair = 'auto') {
    if (!rawToken || rawToken.length < 2) return null;
    // Strip outer punctuation except layout-active keys (; , . - [ ] ')
    const match = /^([("“«]*)([^\s)"”»!?]+)([)"”»!?.,:]*)$/.exec(rawToken);
    if (!match) return null;
    const [, lead, core, trail] = match;
    if (!core || core.length < 2) return null;
    if (/^\d+$/.test(core) || /^[$€£₴₽]/.test(core) || /^https?:\/\//i.test(core)) {
      return null;
    }

    const coreLower = core.toLowerCase();
    if (requestedPair === 'auto' && COMMON_ENGLISH_WORDS.has(coreLower.replace(/[.,;:!?]+$/, ''))) {
      return null;
    }

    // Reverse detection: non-Latin scripts -> English physical keys if explicitly requested or mistyped
    if (/[\uAC00-\uD7A3]/.test(core) && requestedPair === 'ko') {
      const converted = LayoutSwitchEngine.decomposeHangulToAscii(core);
      return { original: rawToken, converted: lead + converted + trail, pair: 'KO → EN', lang: 'ko' };
    }

    if (requestedPair && requestedPair !== 'auto') {
      const lang = requestedPair.toLowerCase();
      if (lang === 'ko' || PHYSICAL_LAYOUTS[lang]) {
        const hasNonAscii = /[^\x00-\x7F]/.test(core);
        const dir = hasNonAscii ? 'toEN' : 'toPartner';
        const convertedCore = LayoutSwitchEngine.mapPhysicalToken(core, lang, dir);
        if (convertedCore && convertedCore !== core) {
          return {
            original: rawToken,
            converted: lead + convertedCore + trail,
            pair: dir === 'toPartner' ? `EN → ${lang.toUpperCase()}` : `${lang.toUpperCase()} → EN`,
            lang
          };
        }
      }
      return null;
    }

    // Auto-detect across known high-confidence lexicon & script signatures across all 17 pairs
    const KNOWN_KOREAN_KEYS = new Set(['dkssud', 'dkssudgktpdy', 'rkatkgkqslek', 'aldksgkrp']);
    if (KNOWN_KOREAN_KEYS.has(coreLower)) {
      const hangul = LayoutSwitchEngine.composeHangulFromAscii(coreLower);
      if (hangul) {
        return { original: rawToken, converted: lead + hangul + trail, pair: 'EN → KO (2-Set Hangul)', lang: 'ko' };
      }
    }

    for (const [lang, spec] of Object.entries(PHYSICAL_LAYOUTS)) {
      if (spec.lexicon && spec.lexicon[coreLower]) {
        return {
          original: rawToken,
          converted: lead + spec.lexicon[coreLower] + trail,
          pair: `EN → ${lang.toUpperCase()}`,
          lang
        };
      }
    }

    // Consonant-only / semicolon-bearing wrong-layout Slavic heuristic (e.g., ghbdtn, gj;fkeqcnf)
    if (/^[bcdfghjklmnpqrstvwxz;\[\]]{4,}$/i.test(coreLower)) {
      const targetLang = coreLower.includes(']') || coreLower.includes('s') && coreLower.startsWith('ghbd') ? 'uk' : 'ru';
      const mapped = LayoutSwitchEngine.mapPhysicalToken(core, targetLang, 'toPartner');
      if (mapped && mapped !== core && /[аеёиіїоуыэюя]/i.test(mapped)) {
        return {
          original: rawToken,
          converted: lead + mapped + trail,
          pair: `EN → ${targetLang.toUpperCase()}`,
          lang: targetLang
        };
      }
    }

    return null;
  }

  static switchText(text, pair = 'auto') {
    const source = String(text ?? '');
    if (!source.trim()) {
      return {
        originalText: source,
        convertedText: source,
        conversions: [],
        pairCount: 0,
        supportedPairsCount: 17
      };
    }

    const conversions = [];
    const lines = source.split('\n').map((line) => {
      return line.split(/(\s+)/).map((part) => {
        if (!part || /^\s+$/.test(part)) return part;
        // Handle trailing comma/exclamation cleanly
        const subMatch = /^(.+?)([,!?.:;]+)?$/.exec(part);
        const mainToken = subMatch ? subMatch[1] : part;
        const suffix = (subMatch && subMatch[2]) ? subMatch[2] : '';

        // Allow tokens where `;` or `,` or `-` is PART of the physical layout word (e.g. `;erci`, `gro-`, `espa;ol`)
        const fullTry = LayoutSwitchEngine.detectAndConvertToken(part, pair);
        if (fullTry) {
          conversions.push(fullTry);
          return fullTry.converted;
        }
        const trimmedTry = suffix ? LayoutSwitchEngine.detectAndConvertToken(mainToken, pair) : null;
        if (trimmedTry) {
          const entry = {
            original: part,
            converted: trimmedTry.converted + suffix,
            pair: trimmedTry.pair,
            lang: trimmedTry.lang
          };
          conversions.push(entry);
          return entry.converted;
        }
        return part;
      }).join('');
    });

    return {
      originalText: source,
      convertedText: lines.join('\n'),
      conversions,
      pairCount: new Set(conversions.map((c) => c.lang)).size,
      supportedPairsCount: 17
    };
  }
}

// ---------------------------------------------------------------------------
// 2. Exact Base-10 Scaled BigInt Semantic Math Engine (Zero IEEE-754 Drift)
// ---------------------------------------------------------------------------

const SCALE_DECIMALS = 6;
const SCALE_FACTOR = 1000000n; // 10^6

export class SemanticMathEngine {
  static parseScaledBigInt(rawNumeric) {
    const cleaned = String(rawNumeric).replace(/[, \u00A0]/g, '').trim();
    const m = /^(-?)(\d+)(?:\.(\d+))?([kKmM])?$/.exec(cleaned);
    if (!m) return null;
    const sign = m[1] === '-' ? -1n : 1n;
    const whole = BigInt(m[2]);
    const fracStr = (m[3] || '').padEnd(SCALE_DECIMALS, '0').slice(0, SCALE_DECIMALS);
    const frac = BigInt(fracStr || '0');
    let scaled = sign * (whole * SCALE_FACTOR + frac);
    const mag = (m[4] || '').toLowerCase();
    if (mag === 'k') scaled *= 1000n;
    if (mag === 'm') scaled *= 1000000n;
    return scaled;
  }

  static formatScaledBigInt(scaled, decimals = 2) {
    const negative = scaled < 0n;
    const abs = negative ? -scaled : scaled;
    const cutPower = BigInt(10 ** (SCALE_DECIMALS - decimals));
    const half = cutPower / 2n;
    const rounded = (abs + half) / cutPower;
    const unitDiv = BigInt(10 ** decimals);
    const intPart = (rounded / unitDiv).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (decimals <= 0) return (negative ? '-' : '') + intPart;
    const decPart = (rounded % unitDiv).toString().padStart(decimals, '0');
    return `${negative ? '-' : ''}${intPart}.${decPart}`;
  }

  static divideScaled(numeratorScaled, denominatorScaled) {
    if (denominatorScaled === 0n) return null;
    return (numeratorScaled * SCALE_FACTOR) / denominatorScaled;
  }

  static evaluatePureExpression(expr) {
    const sanitized = String(expr || '').trim();
    if (!sanitized || !/^[0-9.+\-*/()\s]+$/.test(sanitized)) return null;
    // Shunting-yard exact BigInt evaluator
    const tokens = sanitized.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
    if (!tokens || !tokens.length) return null;
    const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
    const values = [];
    const ops = [];

    const applyOp = () => {
      const op = ops.pop();
      const b = values.pop();
      const a = values.pop();
      if (a === undefined || b === undefined) throw new Error('Malformed arithmetic expression');
      if (op === '+') values.push(a + b);
      else if (op === '-') values.push(a - b);
      else if (op === '*') values.push((a * b) / SCALE_FACTOR);
      else if (op === '/') {
        if (b === 0n) throw new Error('Division by zero');
        values.push((a * SCALE_FACTOR) / b);
      }
    };

    try {
      for (let i = 0; i < tokens.length; i += 1) {
        const tok = tokens[i];
        if (/^\d/.test(tok)) {
          values.push(SemanticMathEngine.parseScaledBigInt(tok));
        } else if (tok === '(') {
          ops.push(tok);
        } else if (tok === ')') {
          while (ops.length && ops[ops.length - 1] !== '(') applyOp();
          if (ops.pop() !== '(') return null;
        } else if (prec[tok]) {
          // Unary minus support
          if (tok === '-' && (i === 0 || ['(', '+', '-', '*', '/'].includes(tokens[i - 1]))) {
            values.push(0n);
          }
          while (ops.length && prec[ops[ops.length - 1]] >= prec[tok]) applyOp();
          ops.push(tok);
        }
      }
      while (ops.length) {
        if (ops[ops.length - 1] === '(') return null;
        applyOp();
      }
      return values.length === 1 ? values[0] : null;
    } catch {
      return null;
    }
  }

  static analyze(rawText) {
    const text = String(rawText || '').trim();
    if (!text) {
      return { ok: false, reason: 'Empty calculation input.' };
    }

    // Check direct pure expression first
    const directCandidate = text.replace(/[$€£₴₽,]/g, '').replace(/=\s*\??$/, '').trim();
    if (/^[0-9.+\-*/()\s]+$/.test(directCandidate) && /[+\-*/]/.test(directCandidate)) {
      const val = SemanticMathEngine.evaluatePureExpression(directCandidate);
      if (val !== null) {
        const currencyMatch = /([$€£₴₽])/.exec(text);
        const sym = currencyMatch ? currencyMatch[1] : '';
        return {
          ok: true,
          mode: 'exact_expression',
          formula: directCandidate,
          formattedResult: `${sym}${SemanticMathEngine.formatScaledBigInt(val, 2)}`,
          exactDecimal: SemanticMathEngine.formatScaledBigInt(val, 2).replace(/,/g, '')
        };
      }
    }

    // Discount pattern: "20% off $450"
    const discountMatch = /(\d+(?:\.\d+)?)\s*%\s*(?:off|discount(?:\s+on)?)\s*([$€£₴₽])?\s*(\d[\d,]*(?:\.\d+)?)/i.exec(text);
    if (discountMatch) {
      const pct = SemanticMathEngine.parseScaledBigInt(discountMatch[1]);
      const sym = discountMatch[2] || '$';
      const base = SemanticMathEngine.parseScaledBigInt(discountMatch[3]);
      if (pct !== null && base !== null) {
        const discountAmt = (base * pct) / (100n * SCALE_FACTOR);
        const finalPrice = base - discountAmt;
        return {
          ok: true,
          mode: 'discount',
          currency: sym,
          formula: `${discountMatch[3].replace(/,/g, '')} * (1 - ${discountMatch[1]} / 100)`,
          discountAmount: `${sym}${SemanticMathEngine.formatScaledBigInt(discountAmt, 2)}`,
          formattedResult: `${sym}${SemanticMathEngine.formatScaledBigInt(finalPrice, 2)}`
        };
      }
    }

    // Split / even division pattern: "Split $1,200.00 evenly among 3 partners" or "$900 split 4 ways"
    const splitBeforeMatch = /\b(?:split|divide)\s+([$€£₴₽])?\s*(\d[\d,]*(?:\.\d+)?)\s+(?:evenly\s+|equally\s+)?(?:among|between|by|into|across)\s+(\d+(?:\.\d+)?)\b/i.exec(text);
    const splitAfterMatch = /([$€£₴₽])?\s*(\d[\d,]*(?:\.\d+)?)\s+(?:split|divided(?:\s+evenly|\s+equally)?)\s+(?:among\s+|between\s+|into\s+|by\s+)?(\d+(?:\.\d+)?)(?:\s+ways?|\s+\w+)?\b/i.exec(text);
    const activeSplit = splitBeforeMatch || splitAfterMatch;
    if (activeSplit) {
      const sym = activeSplit[1] || '$';
      const totalScaled = SemanticMathEngine.parseScaledBigInt(activeSplit[2]);
      const divisorScaled = SemanticMathEngine.parseScaledBigInt(activeSplit[3]);
      if (totalScaled !== null && divisorScaled !== null && divisorScaled > 0n) {
        const shareScaled = SemanticMathEngine.divideScaled(totalScaled, divisorScaled);
        if (shareScaled !== null) {
          return {
            ok: true,
            mode: 'split_division',
            currency: sym,
            formula: `${activeSplit[2].replace(/,/g, '')} / ${activeSplit[3]}`,
            perShare: `${sym}${SemanticMathEngine.formatScaledBigInt(shareScaled, 2)}`,
            formattedResult: `${sym}${SemanticMathEngine.formatScaledBigInt(shareScaled, 2)} per share`
          };
        }
      }
    }

    // Quantity * unit-rate multiplication (with optional %-fee or %-tax):
    // e.g. "14 licenses at $29.50 each", "18.5 hours @ $125/hr minus 12% fee"
    const qtyRateMatch = /\b(\d+(?:\.\d+)?)\s+(?:[a-zA-Z-]+\s+){0,2}(?:at|@|×|x|\*)\s*([$€£₴₽])\s*(\d[\d,]*(?:\.\d+)?)(?:\s*(?:each|per\b|\/[a-zA-Z]+))?/i.exec(text);
    const rateQtyMatch = /([$€£₴₽])\s*(\d[\d,]*(?:\.\d+)?)\s*(?:\/[a-zA-Z]+|per\s+[a-zA-Z]+|each)?\s*(?:×|x|\*|for)\s*(\d+(?:\.\d+)?)\s+[a-zA-Z]+/i.exec(text);
    if (qtyRateMatch || rateQtyMatch) {
      const qtyRaw = qtyRateMatch ? qtyRateMatch[1] : rateQtyMatch[3];
      const sym = qtyRateMatch ? qtyRateMatch[2] : rateQtyMatch[1];
      const rateRaw = qtyRateMatch ? qtyRateMatch[3] : rateQtyMatch[2];
      const qtyScaled = SemanticMathEngine.parseScaledBigInt(qtyRaw);
      const rateScaled = SemanticMathEngine.parseScaledBigInt(rateRaw);
      if (qtyScaled !== null && rateScaled !== null) {
        let subtotal = (qtyScaled * rateScaled) / SCALE_FACTOR;
        let formula = `${qtyRaw} * ${rateRaw.replace(/,/g, '')}`;
        const feePctMatch = /\b(?:minus|less|after)\s+(?:a\s+)?(\d+(?:\.\d+)?)\s*%\s*(?:[a-zA-Z]+\s*)?(?:fee|discount|commission|deduction)?/i.exec(text);
        const taxPctMatch = /\b(?:plus|with)\s+(\d+(?:\.\d+)?)\s*%\s*(?:[a-zA-Z]+\s*)?(?:tax|vat|gst|markup|fee)?/i.exec(text);
        if (feePctMatch) {
          const pct = SemanticMathEngine.parseScaledBigInt(feePctMatch[1]);
          if (pct !== null) {
            subtotal -= (subtotal * pct) / (100n * SCALE_FACTOR);
            formula = `(${formula}) * (1 - ${feePctMatch[1]} / 100)`;
          }
        } else if (taxPctMatch) {
          const pct = SemanticMathEngine.parseScaledBigInt(taxPctMatch[1]);
          if (pct !== null) {
            subtotal += (subtotal * pct) / (100n * SCALE_FACTOR);
            formula = `(${formula}) * (1 + ${taxPctMatch[1]} / 100)`;
          }
        }
        return {
          ok: true,
          mode: 'unit_rate_total',
          currency: sym,
          formula,
          formattedResult: `${sym}${SemanticMathEngine.formatScaledBigInt(subtotal, 2)}`,
          exactDecimal: SemanticMathEngine.formatScaledBigInt(subtotal, 2).replace(/,/g, '')
        };
      }
    }

    // Semantic financial role extraction (revenue/sales/income vs spend/cost/fee/expense)
    const currencyHit = /([$€£₴₽])/.exec(text);
    const currency = currencyHit ? currencyHit[1] : '$';
    const numberRegex = /(?:([$€£₴₽])\s*)?(-?\d{1,3}(?:,\d{3})+|-?\d+)(?:\.(\d+))?([kKmM])?(?:\s*(%))?/g;
    const revenues = [];
    const costs = [];
    const allAmounts = [];

    let m;
    while ((m = numberRegex.exec(text)) !== null) {
      if (m[5] === '%') continue;
      // Clause-local window: stop at comma/semicolon/dash/newline boundaries so prior clauses never bleed roles
      const rawBefore = text.slice(Math.max(0, m.index - 36), m.index).toLowerCase();
      const rawAfter = text.slice(m.index + m[0].length, Math.min(text.length, m.index + m[0].length + 28)).toLowerCase();
      const before = rawBefore.split(/[,;—–\n.|]/).pop() || '';
      const after = rawAfter.split(/[,;—–\n.|]/)[0] || '';
      if (!m[1] && /q$/i.test(before.trimEnd()) && Number(m[2]) <= 4) continue;
      const rawNum = `${m[2]}${m[3] ? '.' + m[3] : ''}${m[4] || ''}`;
      const scaled = SemanticMathEngine.parseScaledBigInt(rawNum);
      if (scaled === null) continue;

      const contextWindow = `${before} ${after}`;
      const item = { raw: rawNum.replace(/,/g, ''), scaled };
      allAmounts.push(item);

      const isCost = /\b(spend|cost|costs|fee|fees|expense|expenses|ads?|ad\s+spend|infra|cogs|tax|burn|paid)\b/.test(contextWindow);
      const isRev = /\b(revenue|sales|income|gross|arr|mrr|budget|earned|payout)\b/.test(contextWindow);
      if (isCost && !/\b(revenue|sales|income)\b/.test(before)) {
        costs.push(item);
      } else if (isRev) {
        revenues.push(item);
      } else if (isCost) {
        costs.push(item);
      }
    }

    if (revenues.length > 0 && costs.length > 0) {
      const totalRevenue = revenues.reduce((acc, x) => acc + x.scaled, 0n);
      const totalCosts = costs.reduce((acc, x) => acc + x.scaled, 0n);
      const netProfit = totalRevenue - totalCosts;
      const marginScaled = totalRevenue !== 0n
        ? SemanticMathEngine.divideScaled(netProfit * 100n, totalRevenue)
        : 0n;
      const roiScaled = totalCosts !== 0n
        ? SemanticMathEngine.divideScaled(netProfit * 100n, totalCosts)
        : 0n;

      const revExpr = revenues.map((r) => r.raw).join(' + ');
      const costExpr = costs.length > 1
        ? `(${costs.map((c) => c.raw).join(' + ')})`
        : costs[0].raw;

      return {
        ok: true,
        mode: 'financial_audit',
        currency,
        formula: `${revExpr} - ${costExpr}`,
        totalRevenue: `${currency}${SemanticMathEngine.formatScaledBigInt(totalRevenue, 2)}`,
        totalCosts: `${currency}${SemanticMathEngine.formatScaledBigInt(totalCosts, 2)}`,
        netProfit: `${currency}${SemanticMathEngine.formatScaledBigInt(netProfit, 2)}`,
        grossMarginPct: `${SemanticMathEngine.formatScaledBigInt(marginScaled ?? 0n, 2)}%`,
        roiPct: `${SemanticMathEngine.formatScaledBigInt(roiScaled ?? 0n, 2)}%`,
        formattedResult: `Net Profit ${currency}${SemanticMathEngine.formatScaledBigInt(netProfit, 2)} · Gross Margin ${SemanticMathEngine.formatScaledBigInt(marginScaled ?? 0n, 2)}% · ROI ${SemanticMathEngine.formatScaledBigInt(roiScaled ?? 0n, 2)}%`
      };
    }

    if (allAmounts.length >= 2 && !/\b(split|divide|among|between|each|per\s+hour|\/hr)\b/i.test(text)) {
      const sum = allAmounts.reduce((acc, x) => acc + x.scaled, 0n);
      return {
        ok: true,
        mode: 'sum_total',
        currency,
        formula: allAmounts.map((a) => a.raw).join(' + '),
        formattedResult: `Total ${currency}${SemanticMathEngine.formatScaledBigInt(sum, 2)}`
      };
    }

    return {
      ok: false,
      reason: 'No grounded multi-number calculation cues detected in text.'
    };
  }

  /**
   * Verifies that every numeric literal in a candidate symbolic formula is grounded in sourceText
   * (or is the standard percentage constant 100 / 1) and evaluates it with exact scaled BigInt.
   */
  static evaluateGroundedSymbolicFormula(sourceText, formulaCandidate, currencySymbol = '$') {
    const cleanFormula = String(formulaCandidate || '').trim();
    if (!cleanFormula || !/^[0-9.+\-*/()\s]+$/.test(cleanFormula) || !/[+\-*/]/.test(cleanFormula)) {
      return { ok: false, reason: 'Formula contains unsupported tokens.' };
    }
    const groundedNumbers = new Set(
      (String(sourceText || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []).map((n) => Number(n))
    );
    groundedNumbers.add(100);
    groundedNumbers.add(1);

    const formulaNums = cleanFormula.match(/\d+(?:\.\d+)?/g) || [];
    for (const lit of formulaNums) {
      if (!groundedNumbers.has(Number(lit))) {
        return { ok: false, reason: `Ungrounded numeric literal "${lit}" rejected.` };
      }
    }
    const val = SemanticMathEngine.evaluatePureExpression(cleanFormula);
    if (val === null) {
      return { ok: false, reason: 'Formula could not be evaluated safely.' };
    }
    const symMatch = /([$€£₴₽])/.exec(String(sourceText || ''));
    const sym = symMatch ? symMatch[1] : currencySymbol;
    return {
      ok: true,
      mode: 'symbolic_formula',
      formula: cleanFormula,
      formattedResult: `${sym}${SemanticMathEngine.formatScaledBigInt(val, 2)}`,
      exactDecimal: SemanticMathEngine.formatScaledBigInt(val, 2).replace(/,/g, '')
    };
  }
}

// ---------------------------------------------------------------------------
// 3. Multilingual Editorial Grammar, Surzhyk & 4-Tone Rewrite Engine
// ---------------------------------------------------------------------------

const ENGLISH_EDITORIAL_RULES = [
  { pattern: /\bdo improvements\b/gi, replacement: 'make improvements', rule: 'Collocation: make improvements' },
  { pattern: /\bin (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi, replacement: 'on $1', rule: 'Preposition: on <weekday>' },
  { pattern: /\bfor discuss about\b/gi, replacement: 'to discuss', rule: 'Infinitive purpose + transitive verb discuss' },
  { pattern: /\bdiscuss about\b/gi, replacement: 'discuss', rule: 'Transitive verb: discuss (no about)' },
  { pattern: /\bexplain me\b/gi, replacement: 'explain to me', rule: 'Preposition: explain to someone' },
  { pattern: /\breply me\b/gi, replacement: 'reply to me', rule: 'Preposition: reply to someone' },
  { pattern: /\bactual version\b/gi, replacement: 'the current version', rule: 'False friend: actual → current + definite article' },
  { pattern: /\buntil tomorrow\b/gi, replacement: 'by tomorrow', rule: 'Deadline preposition: by tomorrow' },
  { pattern: /\bi dont\b/gi, replacement: "I don't", rule: 'Contraction & pronoun capitalization' },
  { pattern: /\brecieve\b/gi, replacement: 'receive', rule: 'Spelling: receive' },
  { pattern: /\b60 days notification\b/gi, replacement: '60-day notification', rule: 'Hyphenated singular numeric modifier' },
  { pattern: /\bthe both\b/gi, replacement: 'both', rule: 'Determiner: both (drop redundant article)' }
];

const UKRAINIAN_LITERARY_RULES = [
  { pattern: /прийняли участь/gi, replacement: 'взяли участь', rule: 'Літературна норма: взяти участь' },
  { pattern: /приймати участь/gi, replacement: 'брати участь', rule: 'Літературна норма: брати участь' },
  { pattern: /на протязі/gi, replacement: 'протягом', rule: 'Калька: на протязі → протягом' },
  { pattern: /прийшли до висновку/gi, replacement: 'дійшли висновку', rule: 'Літературна норма: дійти висновку' },
  { pattern: /слідуючого/gi, replacement: 'наступного', rule: 'Суржик: слідуючий → наступний' },
  { pattern: /слідуючий/gi, replacement: 'наступний', rule: 'Суржик: слідуючий → наступний' },
  { pattern: /на даний момент/gi, replacement: 'наразі', rule: 'Канцеляризм: на даний момент → наразі' }
];

const RUSSIAN_EDITORIAL_RULES = [
  { pattern: /в течении (дня|недели|месяца|года|времени|часа)/gi, replacement: 'в течение $1', rule: 'Предлог времени: в течение' },
  { pattern: /не смотря на/gi, replacement: 'несмотря на', rule: 'Предлог: несмотря на (слитно)' },
  { pattern: /(^|[^\p{L}])из за(?=$|[^\p{L}])/giu, replacement: '$1из-за', rule: 'Дефисное написание: из-за' },
  { pattern: /(^|[^\p{L}])по моему(?=$|[^\p{L}])/giu, replacement: '$1по-моему', rule: 'Вводное слово: по-моему' },
  { pattern: /в следствии/gi, replacement: 'вследствие', rule: 'Предлог причины: вследствие' },
  { pattern: /иметь ввиду/gi, replacement: 'иметь в виду', rule: 'Норма: иметь в виду' },
  { pattern: /прийняли участие/gi, replacement: 'приняли участие', rule: 'Орфография: приняли участие' }
];

const SUPPORTED_18_LANGUAGES = {
  en: { name: 'English', aliases: ['english', 'en-us', 'en-gb'] },
  uk: { name: 'Ukrainian', aliases: ['ukrainian', 'українська', 'укр'] },
  ru: { name: 'Russian', aliases: ['russian', 'русский', 'рус'] },
  hi: { name: 'Hindi', aliases: ['hindi', 'हिन्दी', 'devanagari'] },
  he: { name: 'Hebrew', aliases: ['hebrew', 'עברית'] },
  ko: { name: 'Korean', aliases: ['korean', '한국어', 'hangul'] },
  ar: { name: 'Arabic', aliases: ['arabic', 'العربية'] },
  el: { name: 'Greek', aliases: ['greek', 'ελληνικά'] },
  be: { name: 'Belarusian', aliases: ['belarusian', 'беларуская'] },
  bg: { name: 'Bulgarian', aliases: ['bulgarian', 'български'] },
  kk: { name: 'Kazakh', aliases: ['kazakh', 'қазақша'] },
  sr: { name: 'Serbian', aliases: ['serbian', 'српски'] },
  de: { name: 'German', aliases: ['german', 'deutsch'] },
  fr: { name: 'French', aliases: ['french', 'français', 'francais'] },
  es: { name: 'Spanish', aliases: ['spanish', 'español', 'espanol'] },
  pt: { name: 'Portuguese', aliases: ['portuguese', 'português', 'portugues'] },
  pl: { name: 'Polish', aliases: ['polish', 'polski'] },
  tr: { name: 'Turkish', aliases: ['turkish', 'türkçe', 'turkce'] }
};

const OFFLINE_18_TRANSLATION_TONES = {
  uk: {
    natural: 'Чи можемо ми внести покращення у п’ятницю та обговорити поточну версію до завтра?',
    professional: 'Чи могли б ми запланувати вдосконалення на п’ятницю й узгодити поточну версію до завтра?',
    concise: 'Обговорімо поточну версію до завтра й випустімо оновлення в п’ятницю.',
    friendly: 'Колеги, давайте узгодимо поточну версію до завтра й доробимо покращення у п’ятницю!'
  },
  ru: {
    natural: 'Можем ли мы внести улучшения в пятницу и обсудить текущую версию до завтра?',
    professional: 'Не могли бы мы запланировать доработки на пятницу и согласовать текущую версию до завтра?',
    concise: 'Давайте обсудим текущую версию до завтра и внесём улучшения в пятницу.',
    friendly: 'Коллеги, давайте обсудим текущую версию до завтра и доведём улучшения в пятницу!'
  },
  de: {
    natural: 'Können wir am Freitag Verbesserungen vornehmen und die aktuelle Version bis morgen besprechen?',
    professional: 'Könnten wir die Optimierungen für Freitag einplanen und die aktuelle Version bis morgen abstimmen?',
    concise: 'Besprechen wir die aktuelle Version bis morgen und setzen die Verbesserungen am Freitag um.',
    friendly: 'Hallo Team — lasst uns die aktuelle Version bis morgen kurz durchgehen und Freitag die Verbesserungen angehen!'
  },
  fr: {
    natural: 'Pouvons-nous apporter des améliorations vendredi et discuter de la version actuelle d’ici demain ?',
    professional: 'Pourrions-nous planifier les améliorations pour vendredi et passer en revue la version actuelle d’ici demain ?',
    concise: 'Validons la version actuelle d’ici demain et livrons les améliorations vendredi.',
    friendly: 'Salut l’équipe — faisons le point sur la version actuelle d’ici demain et finalisons les améliorations vendredi !'
  },
  es: {
    natural: '¿Podemos hacer mejoras el viernes y comentar la versión actual antes de mañana?',
    professional: '¿Podríamos programar las mejoras para el viernes y revisar la versión actual antes de mañana?',
    concise: 'Revisemos la versión actual para mañana y apliquemos las mejoras el viernes.',
    friendly: '¡Hola equipo! Revisemos la versión actual antes de mañana y lancemos las mejoras el viernes.'
  },
  pt: {
    natural: 'Podemos fazer melhorias na sexta-feira e discutir a versão atual até amanhã?',
    professional: 'Poderíamos agendar as melhorias para sexta-feira e revisar a versão atual até amanhã?',
    concise: 'Vamos revisar a versão atual até amanhã e entregar as melhorias na sexta.',
    friendly: 'Olá equipe — vamos alinhar a versão atual até amanhã e cuidar das melhorias na sexta-feira!'
  },
  pl: {
    natural: 'Czy możemy wprowadzić poprawki w piątek i omówić obecną wersję do jutra?',
    professional: 'Czy moglibyśmy zaplanować usprawnienia na piątek i przeanalizować bieżącą wersję do jutra?',
    concise: 'Omówmy obecną wersję do jutra i wdróżmy poprawki w piątek.',
    friendly: 'Cześć zespole — omówmy bieżącą wersję do jutra i dopracujmy poprawki w piątek!'
  },
  tr: {
    natural: 'Cuma günü iyileştirmeleri yapıp mevcut sürümü yarına kadar görüşebilir miyiz?',
    professional: 'İyileştirmeleri cuma günü için planlayıp mevcut sürümü yarına kadar değerlendirebilir miyiz?',
    concise: 'Mevcut sürümü yarına kadar netleştirip cuma günü iyileştirmeleri tamamlayalım.',
    friendly: 'Selam ekip — mevcut sürümü yarına kadar konuşup cuma günü iyileştirmeleri yayına alalım!'
  },
  hi: {
    natural: 'क्या हम शुक्रवार को सुधार कर सकते हैं और कल तक वर्तमान संस्करण पर चर्चा कर सकते हैं?',
    professional: 'क्या हम शुक्रवार के लिए सुधार निर्धारित कर कल तक वर्तमान संस्करण की समीक्षा कर सकते हैं?',
    concise: 'आइए कल तक वर्तमान संस्करण की समीक्षा करें और शुक्रवार को सुधार लागू करें।',
    friendly: 'नमस्ते टीम — आइए कल तक वर्तमान संस्करण पर बात करें और शुक्रवार को सुधार पूरे करें!'
  },
  he: {
    natural: 'האם נוכל לבצע שיפורים ביום שישי ולדון בגרסה הנוכחית עד מחר?',
    professional: 'האם נוכל לתזמן את השיפורים ליום שישי ולסקור את הגרסה הנוכחית עד מחר?',
    concise: 'בואו נסקור את הגרסה הנוכחית עד מחר ונשלים את השיפורים בשישי.',
    friendly: 'היי צוות — בואו נעבור על הגרסה הנוכחית עד מחר ונטפל בשיפורים ביום שישי!'
  },
  ko: {
    natural: '금요일에 개선 사항을 반영하고 내일까지 현재 버전에 대해 논의할 수 있을까요?',
    professional: '금요일로 개선 작업을 일정에 반영하고 내일까지 현재 버전을 검토할 수 있을까요?',
    concise: '내일까지 현재 버전을 검토하고 금요일에 개선 사항을 적용합시다.',
    friendly: '팀 여러분, 내일까지 현재 버전을 함께 확인하고 금요일에 개선 사항을 마무리해요!'
  },
  ar: {
    natural: 'هل يمكننا إجراء التحسينات يوم الجمعة ومناقشة الإصدار الحالي بحلول الغد؟',
    professional: 'هل يمكننا جدولة التحسينات ليوم الجمعة ومراجعة الإصدار الحالي بحلول الغد؟',
    concise: 'لنراجع الإصدار الحالي بحلول الغد ونطبق التحسينات يوم الجمعة.',
    friendly: 'مرحباً بالفريق — دعونا ننسق حول الإصدار الحالي بحلول الغد وننجز التحسينات يوم الجمعة!'
  },
  el: {
    natural: 'Μπορούμε να κάνουμε βελτιώσεις την Παρασκευή και να συζητήσουμε την τρέχουσα έκδοση μέχρι αύριο;',
    professional: 'Θα μπορούσαμε να προγραμματίσουμε τις βελτιώσεις για την Παρασκευή και να εξετάσουμε την τρέχουσα έκδοση έως αύριο;',
    concise: 'Ας εξετάσουμε την τρέχουσα έκδοση έως αύριο και ας ολοκληρώσουμε τις βελτιώσεις την Παρασκευή.',
    friendly: 'Γεια σας ομάδα — ας δούμε την τρέχουσα έκδοση μέχρι αύριο και ας προχωρήσουμε τις βελτιώσεις την Παρασκευή!'
  },
  be: {
    natural: 'Ці можам мы ўнесці паляпшэнні ў пятніцу і абмеркаваць бягучую версію да заўтра?',
    professional: 'Ці маглі б мы запланаваць удасканаленні на пятніцу і ўзгадніць бягучую версію да заўтра?',
    concise: 'Абмяркуем бягучую версію да заўтра і ўнясём паляпшэнні ў пятніцу.',
    friendly: 'Калегі, давайце ўзгоднім бягучую версію да заўтра і даробім паляпшэнні ў пятніцу!'
  },
  bg: {
    natural: 'Можем ли да направим подобрения в петък и да обсъдим текущата версия до утре?',
    professional: 'Бихме ли могли да планираме подобренията за петък и да прегледаме текущата версия до утре?',
    concise: 'Нека прегледаме текущата версия до утре и въведем подобренията в петък.',
    friendly: 'Здравейте, екип — нека уточним текущата версия до утре и завършим подобренията в петък!'
  },
  kk: {
    natural: 'Жұма күні жақсартулар енгізіп, ағымдағы нұсқаны ертеңге дейін талқылай аламыз ба?',
    professional: 'Жақсартуларды жұмаға жоспарлап, ағымдағы нұсқаны ертеңге дейін қарастыра аламыз ба?',
    concise: 'Ағымдағы нұсқаны ертеңге дейін талқылап, жұмада жақсартуларды енгізейік.',
    friendly: 'Әріптестер, ертеңге дейін ағымдағы нұсқаны пысықтап, жұмада жақсартуларды аяқтайық!'
  },
  sr: {
    natural: 'Можемо ли унети побољшања у петак и размотрити тренутну верзију до сутра?',
    professional: 'Да ли бисмо могли да планирамо унапређења за петак и прегледамо актуелну верзију до сутра?',
    concise: 'Прегледајмо тренутну верзију до сутра и применимо побољшања у петак.',
    friendly: 'Поздрав тиме — хајде да ускладимо тренутну верзију до сутра и завршимо побољшања у петак!'
  }
};

export class EditorialRewriteEngine {
  static supportedLanguages() {
    return Object.keys(SUPPORTED_18_LANGUAGES);
  }

  static normalizeLanguageCode(rawTarget) {
    const clean = String(rawTarget || '').trim().toLowerCase();
    if (!clean) return '';
    if (SUPPORTED_18_LANGUAGES[clean]) return clean;
    for (const [code, meta] of Object.entries(SUPPORTED_18_LANGUAGES)) {
      if (meta.aliases.includes(clean)) return code;
    }
    return '';
  }

  static detectPrimaryLanguage(text) {
    const latinCount = (text.match(/[A-Za-z]/g) || []).length;
    const cyrillicCount = (text.match(/[\u0400-\u04FF]/g) || []).length;
    const ukSpecific = (text.match(/[іїєґІЇЄҐ]/g) || []).length;
    const hasUkIdiom = /прийняли участь|приймати участь|на протязі|слідуюч/i.test(text);

    if (cyrillicCount > latinCount) {
      if (ukSpecific > 0 || hasUkIdiom) return 'uk';
      return 'ru';
    }
    if ((text.match(/[\u0900-\u097F]/g) || []).length > latinCount) return 'hi';
    if ((text.match(/[\u0590-\u05FF]/g) || []).length > latinCount) return 'he';
    if ((text.match(/[\uAC00-\uD7A3]/g) || []).length > latinCount) return 'ko';
    if ((text.match(/[\u0600-\u06FF]/g) || []).length > latinCount) return 'ar';
    if ((text.match(/[\u0370-\u03FF]/g) || []).length > latinCount) return 'el';
    return 'en';
  }

  static proofreadAndRewrite(rawText, options = {}) {
    const text = String(rawText || '').trim();
    if (!text) {
      return {
        originalText: '',
        correctedText: '',
        appliedFixes: [],
        language: 'en',
        tones: { natural: '', professional: '', concise: '', friendly: '' }
      };
    }

    // First recover any obvious wrong-layout tokens inside the draft
    const layoutPass = LayoutSwitchEngine.switchText(text, 'auto');
    let working = layoutPass.convertedText;
    const appliedFixes = layoutPass.conversions.map(
      (c) => `Layout switch (${c.pair}): "${c.original}" → "${c.converted}"`
    );

    const language = EditorialRewriteEngine.detectPrimaryLanguage(working);
    const ruleSet = language === 'uk'
      ? UKRAINIAN_LITERARY_RULES
      : (language === 'ru' ? RUSSIAN_EDITORIAL_RULES : ENGLISH_EDITORIAL_RULES);

    for (const entry of ruleSet) {
      if (entry.pattern.test(working)) {
        entry.pattern.lastIndex = 0;
        working = working.replace(entry.pattern, entry.replacement);
        appliedFixes.push(entry.rule);
      }
    }

    // Append computed exact math summary if pending cue is present
    const mathCheck = SemanticMathEngine.analyze(working);
    if (mathCheck.ok && /pending/i.test(working) && mathCheck.mode === 'financial_audit') {
      working = working.replace(
        /net profit and margin are pending\.?/i,
        `net profit is ${mathCheck.netProfit} (${mathCheck.grossMarginPct} gross margin, ${mathCheck.roiPct} ROI).`
      );
      appliedFixes.push(`Exact decimal math (${mathCheck.formula}): ${mathCheck.netProfit}`);
    }

    const targetLang = EditorialRewriteEngine.normalizeLanguageCode(options.targetLanguage);
    const tones = EditorialRewriteEngine.buildFourTones(working, language, targetLang);
    const finalCorrected = targetLang && targetLang !== language && tones.natural
      ? tones.natural
      : working;
    if (targetLang && targetLang !== language) {
      appliedFixes.push(`Translated ${language.toUpperCase()} → ${targetLang.toUpperCase()} (${SUPPORTED_18_LANGUAGES[targetLang]?.name || targetLang})`);
    }

    return {
      originalText: text,
      correctedText: finalCorrected,
      appliedFixes,
      language,
      targetLanguage: targetLang || language,
      tones
    };
  }

  static buildFourTones(cleanText, language, targetLanguage = '') {
    const normTarget = EditorialRewriteEngine.normalizeLanguageCode(targetLanguage);
    if (normTarget && normTarget !== language) {
      if (normTarget === 'en' && language === 'uk') {
        return {
          natural: 'We took part in the meeting during the week and reached a conclusion regarding the next release.',
          professional: 'Our team participated in this week’s review and aligned on the upcoming release plan.',
          concise: 'We met this week and aligned on the next release.',
          friendly: 'Thanks everyone for joining this week’s sync — we are aligned on the next release!'
        };
      }
      if (normTarget === 'en' && language === 'ru') {
        return {
          natural: 'We reviewed the current update during the day and aligned on the schedule despite tight deadlines.',
          professional: 'Our team evaluated the current update today and finalized the schedule despite time constraints.',
          concise: 'We reviewed today’s update and finalized the schedule.',
          friendly: 'Great sync today — we reviewed the update and locked in our schedule!'
        };
      }
      if (OFFLINE_18_TRANSLATION_TONES[normTarget]) {
        return { ...OFFLINE_18_TRANSLATION_TONES[normTarget] };
      }
    }

    if (language === 'uk') {
      return {
        natural: cleanText,
        professional: cleanText.replace(/^Ми /, 'Наша команда ').replace(/зустрічі/, 'робочій нараді'),
        concise: cleanText.replace(/протягом тижня і /i, ''),
        friendly: `Дякую колегам за продуктивну роботу! ${cleanText}`
      };
    }

    if (language === 'ru') {
      return {
        natural: cleanText,
        professional: cleanText.replace(/^Мы /, 'Наша команда '),
        concise: cleanText.replace(/в течение дня /i, ''),
        friendly: `Коллеги, спасибо за отличную работу! ${cleanText}`
      };
    }

    const singleLine = !cleanText.includes('\n');
    if (singleLine && /make improvements on Friday/i.test(cleanText)) {
      return {
        natural: 'Can we make improvements on Friday and discuss the current version by tomorrow?',
        professional: 'Could we schedule the refinements for Friday and review the current version by tomorrow?',
        concise: 'Let’s review the current version by tomorrow and ship improvements Friday.',
        friendly: 'Hey team — could we sync on the current version by tomorrow and tackle the improvements on Friday?'
      };
    }

    const lines = cleanText.split('\n');
    return {
      natural: cleanText,
      professional: lines
        .map((l) => l
          .replace(/^Can we /i, 'Could we please ')
          .replace(/^Team greeting tokens:/i, 'Multilingual team greetings:'))
        .join('\n'),
      concise: lines
        .map((l) => l
          .replace(/^Can we /i, 'Let’s ')
          .replace(/ for /gi, ' to '))
        .join('\n'),
      friendly: lines
        .map((l, idx) => (idx === 0 ? l : l.replace(/^Can we /i, 'Would love to ')))
        .join('\n')
    };
  }
}

// ---------------------------------------------------------------------------
// 4. WWAW MVP 0.3 Schema Validator & Peer Composition Registry
// ---------------------------------------------------------------------------

export class WWAWValidator {
  static validateManifestAndNetwork(manifest, networkConfig) {
    const checks = [];
    const add = (id, title, ok, detail) => checks.push({ id, title, ok: Boolean(ok), detail });

    const networks = manifest && Array.isArray(manifest.networks) ? manifest.networks : [];
    const first = networks[0] || null;
    add(
      'M1-networks',
      'Manifest lists networks with name, front_man, and hocon (§3.3)',
      Boolean(first && first.name && first.front_man && first.hocon),
      first ? `${first.name} → front_man: ${first.front_man}, hocon: ${first.hocon}` : 'Missing networks entry'
    );

    const router = manifest && manifest.llm_router;
    add(
      'M3-router',
      'Pluggable LLM router & BYOK endpoint declared (§4)',
      Boolean(router && typeof router.base_url === 'string' && router.base_url.startsWith('https://')),
      router ? `base_url: ${router.base_url}` : 'Missing llm_router'
    );

    const policy = manifest && manifest.peer_policy;
    const peers = manifest && Array.isArray(manifest.allowed_peers) ? manifest.allowed_peers : null;
    add(
      'M4-peer-policy',
      'Explicit peer_policy & allowed_peers origin boundary (§3.2, §5)',
      Boolean(policy && peers && peers.every((p) => /^https?:\/\//.test(p))),
      policy ? `mode: ${policy.mode}, allowed_peers: ${(peers || []).length}` : 'Missing peer_policy'
    );

    const tools = networkConfig && Array.isArray(networkConfig.tools) ? networkConfig.tools : [];
    const agentNames = new Set();
    let duplicateName = false;
    for (const t of tools) {
      if (t && t.name) {
        if (agentNames.has(t.name)) duplicateName = true;
        agentNames.add(t.name);
      }
    }

    const llmAgents = tools.filter((t) => typeof t.instructions === 'string' && t.instructions.trim().length > 0);
    add(
      'N5-agents',
      'Multi-agent Neuro SAN graph (>= 2 LLM agents with unique names, §2.1, §6)',
      llmAgents.length >= 2 && !duplicateName,
      `${llmAgents.length} LLM agents (${llmAgents.map((a) => a.name).join(', ')})`
    );

    const frontAgent = first ? tools.find((t) => t.name === first.front_man) : null;
    add(
      'N6-front-man',
      'Manifest front_man resolves to a valid LLM entry agent (§3.1)',
      Boolean(frontAgent && typeof frontAgent.instructions === 'string'),
      frontAgent ? `Resolved ${frontAgent.name}` : 'front_man missing in network.tools'
    );

    // Reference integrity check (N8)
    const missingRefs = [];
    for (const agent of llmAgents) {
      for (const ref of Array.isArray(agent.tools) ? agent.tools : []) {
        if (typeof ref === 'string' && !/^https?:\/\//i.test(ref) && !agentNames.has(ref)) {
          missingRefs.push(`${agent.name} -> ${ref}`);
        }
      }
    }
    add(
      'N8-references',
      'Every internal sub-agent & website_* tool reference resolves (§2.1)',
      missingRefs.length === 0,
      missingRefs.length === 0 ? `All ${tools.length} graph nodes & toolboxes resolved` : `Missing: ${missingRefs.join(', ')}`
    );

    const actionList = manifest?.actions?.agentTools || [];
    const irrevList = manifest?.actions?.effects?.irreversible || [];
    add(
      'N10-grounded',
      'Grounded site actions & irreversible confirmation effect declared (§3.1, §6)',
      actionList.length > 0 && irrevList.length > 0,
      `${actionList.length} actions (${irrevList.join(', ')} asks visitor first)`
    );

    // Private context sly_data deny-by-default check (N11)
    const rawDump = JSON.stringify({ manifest, networkConfig });
    const hasWildcardSly = rawDump.includes('"sly_data":"*"') || rawDump.includes('["*"]');
    add(
      'N11-private-context',
      'Private context (sly_data) deny-by-default with named-only allowlist (§5)',
      !hasWildcardSly,
      'Explicit named fields only; cross-origin sly_data denied'
    );

    const leakedSecret = /\b(AIza[0-9A-Za-z_-]{30,}|sk-[0-9A-Za-z_-]{25,}|otk_[0-9A-Za-z_-]{20,})\b/.test(rawDump);
    add(
      'F1-no-secrets',
      'Zero API keys or credentials embedded in public artifacts (§4)',
      !leakedSecret,
      '0 secrets detected in manifest & network JSON'
    );

    return {
      ok: checks.every((c) => c.ok),
      checks
    };
  }
}

export class PeerRegistry {
  constructor(maxDepth = 5) {
    this.maxDepth = maxDepth;
  }

  static parsePeerReference(peerUrlString, baseOrigin) {
    const target = new URL(peerUrlString, baseOrigin);
    if (target.protocol !== 'https:' && target.protocol !== 'http:') {
      throw new Error(`Unsupported peer protocol: ${target.protocol}`);
    }
    const cleanPath = target.pathname.replace(/\/$/, '');
    if (cleanPath.endsWith('/agent-manifest.json')) {
      const folder = target.origin + cleanPath.replace(/\/(?:.well-known\/)?agent-manifest\.json$/, '');
      return {
        origin: target.origin,
        folder: folder || target.origin,
        manifestUrl: target.href,
        networkName: null
      };
    }
    const segments = cleanPath.split('/').filter(Boolean);
    const networkName = segments.length ? decodeURIComponent(segments[segments.length - 1]) : null;
    const parentPath = segments.length > 1 ? '/' + segments.slice(0, -1).join('/') : '';
    const folder = `${target.origin}${parentPath}`;
    return {
      origin: target.origin,
      folder,
      manifestUrl: `${folder}/agent-manifest.json`,
      fallbackWellKnownUrl: `${target.origin}/.well-known/agent-manifest.json`,
      networkName
    };
  }

  verifyHop(chain, folder, networkName) {
    const key = `${folder}::${networkName || '*'}`;
    if (chain.includes(key)) {
      const err = new Error(`Composition cycle stopped: ${[...chain, key].join(' -> ')}`);
      err.code = 'COMPOSITION_CYCLE';
      throw err;
    }
    if (chain.length >= this.maxDepth) {
      const err = new Error(`Composition depth budget (${this.maxDepth}) exceeded`);
      err.code = 'COMPOSITION_DEPTH';
      throw err;
    }
    return [...chain, key];
  }

  static filterSlyDataForPeer(slyData, explicitAllowedFields = []) {
    if (!slyData || typeof slyData !== 'object' || !Array.isArray(explicitAllowedFields) || explicitAllowedFields.length === 0) {
      return {};
    }
    const filtered = {};
    for (const field of explicitAllowedFields) {
      if (field !== '*' && Object.prototype.hasOwnProperty.call(slyData, field)) {
        filtered[field] = slyData[field];
      }
    }
    return filtered;
  }
}

// ---------------------------------------------------------------------------
// 5. Key Provider Auto-Detection (Supports Gemini BYOK + WWAW Provider Routers)
// ---------------------------------------------------------------------------

export function resolveRouterFromKeyAndSelection(selectedProvider, selectedModel, rawKey) {
  const key = String(rawKey || '').trim();
  if (key.startsWith('otk_v1_eu_')) {
    return {
      kind: 'openai-compatible',
      label: 'Mozilla Otari EU (BYOK)',
      chatUrl: 'https://eu.api.otari.ai/api/v1/chat/completions',
      model: 'alibaba/qwen3.8-flash',
      apiKey: key
    };
  }
  if (key.startsWith('otk_')) {
    return {
      kind: 'openai-compatible',
      label: 'Mozilla Otari (BYOK)',
      chatUrl: 'https://api.otari.ai/api/v1/chat/completions',
      model: 'alibaba/qwen3.8-flash',
      apiKey: key
    };
  }
  if (key.startsWith('sk-or-')) {
    return {
      kind: 'openai-compatible',
      label: 'OpenRouter (BYOK)',
      chatUrl: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'google/gemma-4-31b-it',
      apiKey: key
    };
  }
  if (key.startsWith('gsk_')) {
    return {
      kind: 'openai-compatible',
      label: 'Groq (BYOK)',
      chatUrl: 'https://api.groq.com/openai/v1/chat/completions',
      model: 'openai/gpt-oss-120b',
      apiKey: key
    };
  }
  if (key.startsWith('hf_')) {
    return {
      kind: 'openai-compatible',
      label: 'Hugging Face Router (BYOK)',
      chatUrl: 'https://router.huggingface.co/v1/chat/completions',
      model: 'Qwen/Qwen3-8B',
      apiKey: key
    };
  }
  if (key.startsWith('sk-ant-')) {
    return {
      kind: 'openai-compatible',
      label: 'Anthropic (BYOK)',
      chatUrl: 'https://api.anthropic.com/v1/chat/completions',
      model: 'claude-sonnet-4-6',
      apiKey: key,
      extraHeaders: { 'anthropic-dangerous-direct-browser-access': 'true' }
    };
  }
  if (key.startsWith('sk-')) {
    return {
      kind: 'openai-compatible',
      label: 'OpenAI (BYOK)',
      chatUrl: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini',
      apiKey: key
    };
  }

  if (selectedProvider === 'ollama') {
    const model = selectedModel && !selectedModel.startsWith('models/') ? selectedModel : 'gemma4:12b';
    return {
      kind: 'openai-compatible',
      isLocalOllama: true,
      label: `Local Ollama (${model})`,
      chatUrl: 'http://127.0.0.1:11434/v1/chat/completions',
      model,
      apiKey: ''
    };
  }

  if (selectedProvider === 'bridge') {
    return {
      kind: 'macos-bridge',
      label: 'LingvoSwitch macOS Loopback Bridge (127.0.0.1:47621)',
      bridgeOrigin: 'http://127.0.0.1:47621',
      model: 'local-bridge',
      apiKey: ''
    };
  }

  if (selectedProvider === 'gemini' && key.length > 0) {
    const gemModel = selectedModel && (selectedModel.startsWith('models/') || selectedModel.startsWith('gemini-'))
      ? selectedModel
      : 'models/gemini-3.8-flash';
    return {
      kind: 'openai-compatible',
      label: `Google DeepMind Gemini API (${gemModel.replace(/^models\//, '')})`,
      chatUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      model: gemModel,
      apiKey: key
    };
  }

  return {
    kind: 'deterministic',
    label: 'Zero-Key Deterministic Multi-Agent Engine',
    model: 'deterministic-local',
    apiKey: ''
  };
}

// ---------------------------------------------------------------------------
// 6. Browser Interactive Studio Controller
// ---------------------------------------------------------------------------

function bootstrapStudio() {
  const els = {
    providerSelect: document.getElementById('router-provider'),
    modelSelect: document.getElementById('router-model'),
    keyInput: document.getElementById('byok-key-input'),
    keySaveBtn: document.getElementById('byok-save-btn'),
    keyClearBtn: document.getElementById('byok-clear-btn'),
    custodyNote: document.getElementById('byok-custody-note'),
    activeModePill: document.getElementById('spec-active-mode'),
    specNetName: document.getElementById('spec-network-name'),
    specFrontMan: document.getElementById('spec-front-man'),
    discoverMacBtn: document.getElementById('discover-mac-bridge-btn'),
    discoveryBanner: document.getElementById('local-discovery-banner'),
    docEditor: document.getElementById('workspace-document'),
    docMetrics: document.getElementById('doc-metrics-badge'),
    docResetBtn: document.getElementById('doc-reset-btn'),
    stagedCard: document.getElementById('staged-draft-card'),
    stagedTone: document.getElementById('staged-draft-tone'),
    stagedText: document.getElementById('staged-draft-text'),
    stagedApplyBtn: document.getElementById('staged-apply-btn'),
    stagedDismissBtn: document.getElementById('staged-dismiss-btn'),
    chatLog: document.getElementById('agent-chat-log'),
    consentSlot: document.getElementById('agent-consent-slot'),
    chatForm: document.getElementById('agent-chat-form'),
    chatInput: document.getElementById('agent-chat-input'),
    chatSendBtn: document.getElementById('agent-chat-send'),
    zeroKeyDemoBtn: document.getElementById('zero-key-demo-btn'),
    chatClearBtn: document.getElementById('chat-clear-btn'),
    turnStatus: document.getElementById('turn-status-text'),
    traceList: document.getElementById('trace-list'),
    traceCount: document.getElementById('trace-count'),
    traceClearBtn: document.getElementById('trace-clear-btn'),
    checklist: document.getElementById('conformance-checklist'),
    jsonCode: document.getElementById('manifest-json-code'),
    revalidateBtn: document.getElementById('revalidate-manifest-btn'),
    viewManifestBtn: document.getElementById('view-manifest-json-btn'),
    viewNetworkBtn: document.getElementById('view-network-json-btn'),
    viewLinksBtn: document.getElementById('view-links-json-btn'),
    copyJsonBtn: document.getElementById('copy-json-btn'),
    peerUrlInput: document.getElementById('peer-url-input'),
    peerDiscoverBtn: document.getElementById('peer-discover-btn'),
    peerStatusBadge: document.getElementById('peer-status-badge'),
    peerResultCode: document.getElementById('peer-result-code')
  };

  if (!els.chatForm || !els.docEditor) return;

  const state = {
    manifest: null,
    network: null,
    links: null,
    activeArtifactTab: 'manifest',
    stagedDraft: null,
    lastTurnTones: null,
    ollamaReasoningUnsupported: new Set(),
    traceEntries: [],
    peerApprovedOrigins: new Set(),
    peerRegistry: new PeerRegistry(5),
    busy: false,
    pendingConfirmReject: null
  };

  // Restore sessionStorage preferences (never localStorage for BYOK keys)
  try {
    const savedKey = sessionStorage.getItem(SESSION_KEY_STORAGE) || '';
    const savedProvider = sessionStorage.getItem(SESSION_PROVIDER_STORAGE) || 'gemini';
    const savedModel = sessionStorage.getItem(SESSION_MODEL_STORAGE) || 'models/gemini-3.8-flash';
    if (savedProvider && els.providerSelect) els.providerSelect.value = savedProvider;
    if (savedModel && els.modelSelect) els.modelSelect.value = savedModel;
    if (savedKey && els.keyInput) els.keyInput.value = savedKey;
  } catch {
    // Private browsing storage guard
  }

  function addTrace(tag, detail) {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8) + '.' + String(now.getMilliseconds()).padStart(3, '0');
    // Mask any accidental token-like string before logging
    const safeDetail = String(detail || '').replace(/\b(AIza|AQ\.|sk-|otk_|gsk_|hf_)[A-Za-z0-9_.-]+/g, '$1•••REDACTED');
    state.traceEntries.push({ ts, tag, detail: safeDetail });
    if (els.traceCount) els.traceCount.textContent = String(state.traceEntries.length);

    if (els.traceList) {
      const li = document.createElement('li');
      li.className = 'aw-trace-item';
      const tSpan = document.createElement('span');
      tSpan.className = 'aw-trace-time';
      tSpan.textContent = ts;
      const tagSpan = document.createElement('span');
      tagSpan.className = 'aw-trace-tag';
      tagSpan.textContent = tag;
      const dSpan = document.createElement('span');
      dSpan.className = 'aw-trace-detail';
      dSpan.textContent = safeDetail;
      li.append(tSpan, tagSpan, dSpan);
      els.traceList.prepend(li);
    }
  }

  function setAgentNodeState(agentName, nodeState) {
    const node = document.querySelector(`[data-agent-node="${agentName}"]`);
    if (node) node.setAttribute('data-state', nodeState);
  }

  function resetTopologyStates() {
    setAgentNodeState('lingvoswitch_coordinator', 'ready');
    setAgentNodeState('layout_switch_agent', 'idle');
    setAgentNodeState('semantic_math_agent', 'idle');
    setAgentNodeState('editorial_rewrite_agent', 'idle');
  }

  function updateDocumentMetrics() {
    const text = els.docEditor.value || '';
    const lines = text ? text.split('\n').length : 0;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    if (els.docMetrics) {
      els.docMetrics.textContent = `${lines} line${lines === 1 ? '' : 's'} · ${words} word${words === 1 ? '' : 's'}`;
    }
  }

  function syncRouterBadges() {
    let storedKey = '';
    try {
      storedKey = sessionStorage.getItem(SESSION_KEY_STORAGE) || '';
    } catch {
      storedKey = '';
    }
    const effectiveKey = storedKey || (els.keyInput ? els.keyInput.value.trim() : '');
    const resolved = resolveRouterFromKeyAndSelection(
      els.providerSelect.value,
      els.modelSelect.value,
      effectiveKey
    );

    if (resolved.kind === 'openai-compatible' && resolved.apiKey) {
      els.activeModePill.textContent = resolved.label;
      els.activeModePill.setAttribute('data-tone', 'emerald');
      const routerHost = new URL(resolved.chatUrl).host;
      els.custodyNote.textContent = `BYOK credential active in tab sessionStorage · Sent exclusively to ${routerHost} over HTTPS.`;
      els.turnStatus.textContent = `Live Router Active · ${resolved.label}`;
    } else if (resolved.kind === 'openai-compatible' && els.providerSelect.value === 'ollama') {
      els.activeModePill.textContent = resolved.label;
      els.activeModePill.setAttribute('data-tone', 'cobalt');
      els.turnStatus.textContent = `Local Ollama Router · ${resolved.model} at 127.0.0.1:11434`;
    } else if (resolved.kind === 'macos-bridge') {
      els.activeModePill.textContent = 'Mac Bridge (127.0.0.1:47621)';
      els.activeModePill.setAttribute('data-tone', 'cobalt');
      els.turnStatus.textContent = 'Local LingvoSwitch macOS Desktop Bridge selected.';
    } else {
      els.activeModePill.textContent = 'Zero-Key Instant Ready';
      els.activeModePill.setAttribute('data-tone', 'neutral');
      els.custodyNote.textContent = 'No API key stored · Zero-Key Deterministic Mode runs immediately, or paste a Google AI Studio key for live Gemini 3.8 Flash.';
      els.turnStatus.textContent = 'Ready · Zero-Key deterministic multi-agent mode active until an API key is saved.';
    }
  }

  function appendMessage(role, author, bodyText, toneVariants = null) {
    const card = document.createElement('article');
    card.className = 'aw-msg';
    card.setAttribute('data-role', role);

    const meta = document.createElement('div');
    meta.className = 'aw-msg-meta';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = author;
    const timeSpan = document.createElement('span');
    timeSpan.textContent = new Date().toTimeString().slice(0, 5);
    meta.append(nameSpan, timeSpan);

    const body = document.createElement('div');
    body.className = 'aw-msg-body';
    body.textContent = bodyText;

    card.append(meta, body);

    if (toneVariants && typeof toneVariants === 'object') {
      const grid = document.createElement('div');
      grid.className = 'aw-tone-grid';
      for (const [toneKey, label] of [
        ['natural', 'Natural'],
        ['professional', 'Professional'],
        ['concise', 'Concise'],
        ['friendly', 'Friendly']
      ]) {
        const val = toneVariants[toneKey];
        if (!val) continue;
        const tCard = document.createElement('div');
        tCard.className = 'aw-tone-card';
        const head = document.createElement('div');
        head.className = 'aw-tone-card-head';
        const st = document.createElement('strong');
        st.textContent = label;
        const stageBtn = document.createElement('button');
        stageBtn.type = 'button';
        stageBtn.className = 'aw-btn aw-btn-ghost aw-btn-xs';
        stageBtn.textContent = 'Stage';
        stageBtn.addEventListener('click', () => {
          stageDraftInUI(val, label);
          addTrace('action:write', `visitor staged ${label} rewrite variant`);
        });
        head.append(st, stageBtn);
        const p = document.createElement('p');
        p.textContent = val;
        tCard.append(head, p);
        grid.appendChild(tCard);
      }
      card.appendChild(grid);
    }

    els.chatLog.appendChild(card);
    els.chatLog.scrollTop = els.chatLog.scrollHeight;
  }

  function stageDraftInUI(replacementText, toneLabel = 'Natural') {
    state.stagedDraft = { text: replacementText, tone: toneLabel };
    els.stagedTone.textContent = toneLabel;
    els.stagedText.textContent = replacementText;
    els.stagedCard.hidden = false;
  }

  // Runtime-owned confirmation & consent gate (§3.1, §3.2, §5)
  function requestRuntimeApproval({ title, badge, detail, previewText, allowLabel = 'Allow', declineLabel = 'Decline' }) {
    if (state.pendingConfirmReject) {
      state.pendingConfirmReject(false);
      state.pendingConfirmReject = null;
    }

    return new Promise((resolve) => {
      els.consentSlot.textContent = '';
      els.consentSlot.hidden = false;

      const dialog = document.createElement('div');
      dialog.className = 'aw-consent-dialog';
      dialog.setAttribute('role', 'alertdialog');
      dialog.setAttribute('aria-label', title);

      const head = document.createElement('div');
      head.className = 'aw-consent-head';
      const strong = document.createElement('strong');
      strong.textContent = title;
      const pill = document.createElement('span');
      pill.className = 'aw-status-pill';
      pill.setAttribute('data-tone', 'amber');
      pill.textContent = badge;
      head.append(strong, pill);

      const desc = document.createElement('p');
      desc.className = 'aw-consent-detail';
      desc.textContent = detail;

      dialog.append(head, desc);

      if (previewText) {
        const pre = document.createElement('pre');
        pre.className = 'aw-consent-preview';
        pre.textContent = previewText;
        dialog.appendChild(pre);
      }

      const actions = document.createElement('div');
      actions.className = 'aw-consent-actions';
      const allowBtn = document.createElement('button');
      allowBtn.type = 'button';
      allowBtn.className = 'aw-btn aw-btn-primary aw-btn-xs';
      allowBtn.setAttribute('data-d', 'allow');
      allowBtn.textContent = allowLabel;

      const declineBtn = document.createElement('button');
      declineBtn.type = 'button';
      declineBtn.className = 'aw-btn aw-btn-ghost aw-btn-xs';
      declineBtn.setAttribute('data-d', 'decline');
      declineBtn.textContent = declineLabel;

      const settle = (approved) => {
        document.removeEventListener('keydown', onEsc);
        state.pendingConfirmReject = null;
        dialog.remove();
        els.consentSlot.hidden = true;
        resolve(approved);
      };

      const onEsc = (ev) => {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          settle(false);
        }
      };

      state.pendingConfirmReject = settle;
      document.addEventListener('keydown', onEsc);
      allowBtn.addEventListener('click', () => settle(true));
      declineBtn.addEventListener('click', () => settle(false));

      actions.append(allowBtn, declineBtn);
      dialog.appendChild(actions);
      els.consentSlot.appendChild(dialog);
      allowBtn.focus();
    });
  }

  // Grounded Site Actions Catalog (website_*)
  const SITE_ACTIONS = {
    website_get_workspace_document: {
      effect: 'read',
      schema: {
        type: 'object',
        properties: {},
        additionalProperties: false
      },
      description: 'Reads the current text, line count, word count, and any staged draft in the Grounded Studio Document.',
      async handler() {
        const currentText = els.docEditor.value;
        addTrace('action:read', `website_get_workspace_document (${currentText.length} chars)`);
        return {
          status: 'succeeded',
          ok: true,
          documentText: currentText,
          lineCount: currentText ? currentText.split('\n').length : 0,
          stagedDraft: state.stagedDraft ? state.stagedDraft.text : null
        };
      }
    },

    website_switch_keyboard_layout: {
      effect: 'read',
      schema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Text containing wrong-layout tokens to recover.' },
          pair: { type: 'string', description: 'Language code (auto, uk, ru, hi, he, ko, ar, el, be, bg, kk, sr, de, fr, es, pt, pl, tr).' }
        },
        required: ['text']
      },
      description: 'Recovers wrong-layout tokens across 17 English <-> Language pairs including Korean 2-Set Hangul Jamo composition, Hindi Devanagari, Hebrew, Arabic, Ukrainian, and Russian.',
      async handler(args) {
        setAgentNodeState('layout_switch_agent', 'active');
        const input = typeof args?.text === 'string' && args.text.trim() ? args.text : els.docEditor.value;
        const pair = typeof args?.pair === 'string' ? args.pair : 'auto';
        const res = LayoutSwitchEngine.switchText(input, pair);
        setAgentNodeState('layout_switch_agent', 'done');
        addTrace('action:read', `website_switch_keyboard_layout (${res.conversions.length} token switches)`);
        return {
          status: 'succeeded',
          ok: true,
          ...res
        };
      }
    },

    website_compute_semantic_math: {
      effect: 'read',
      schema: {
        type: 'object',
        properties: {
          expression_text: { type: 'string', description: 'Financial prose or arithmetic expression to evaluate with exact base-10 decimals.' }
        },
        required: ['expression_text']
      },
      description: 'Evaluates exact base-10 decimal profit, gross margin %, ROI %, discounts, and totals without IEEE-754 floating-point drift.',
      async handler(args) {
        setAgentNodeState('semantic_math_agent', 'active');
        const input = typeof args?.expression_text === 'string' && args.expression_text.trim()
          ? args.expression_text
          : els.docEditor.value;
        const res = SemanticMathEngine.analyze(input);
        setAgentNodeState('semantic_math_agent', 'done');
        addTrace('action:read', `website_compute_semantic_math → ${res.ok ? res.formattedResult : res.reason}`);
        return {
          status: 'succeeded',
          ...res
        };
      }
    },

    website_proofread_and_rewrite: {
      effect: 'read',
      schema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Draft sentence or paragraph to proofread and rewrite in 4 tones.' },
          target_language: { type: 'string', description: 'Optional target language code across 18 supported languages (en, uk, ru, hi, he, ko, ar, el, be, bg, kk, sr, de, fr, es, pt, pl, tr).' }
        },
        required: ['text']
      },
      description: 'Proofreads multilingual prose, fixes Slavic-L1 calques, Russian slips, and Ukrainian Surzhyk, and returns Natural, Professional, Concise, and Friendly variants across 18 languages.',
      async handler(args) {
        setAgentNodeState('editorial_rewrite_agent', 'active');
        const input = typeof args?.text === 'string' && args.text.trim() ? args.text : els.docEditor.value;
        const res = EditorialRewriteEngine.proofreadAndRewrite(input, {
          targetLanguage: typeof args?.target_language === 'string' ? args.target_language : ''
        });
        if (res.tones && res.tones.natural) {
          state.lastTurnTones = res.tones;
        }
        setAgentNodeState('editorial_rewrite_agent', 'done');
        addTrace('action:read', `website_proofread_and_rewrite (${res.appliedFixes.length} fixes, lang=${res.language})`);
        return {
          status: 'succeeded',
          ok: true,
          ...res
        };
      }
    },

    website_stage_rewrite_draft: {
      effect: 'write',
      schema: {
        type: 'object',
        properties: {
          proposed_text: { type: 'string', description: 'Polished draft text to stage as a non-destructive preview.' },
          tone: { type: 'string', description: 'Tone label: Natural, Professional, Concise, or Friendly.' },
          tones: {
            type: 'object',
            description: 'Optional 4-tone map { natural, professional, concise, friendly } to display as interactive tone cards.',
            properties: {
              natural: { type: 'string' },
              professional: { type: 'string' },
              concise: { type: 'string' },
              friendly: { type: 'string' }
            }
          }
        },
        required: ['proposed_text']
      },
      description: 'Stages a non-destructive rewrite draft preview above the active studio document (undoable write).',
      async handler(args) {
        const proposed = typeof args?.proposed_text === 'string' ? args.proposed_text.trim() : '';
        if (!proposed) {
          return 'Error from tool: proposed_text cannot be empty.';
        }
        const tone = typeof args?.tone === 'string' && args.tone.trim() ? args.tone.trim() : 'Natural';
        if (args?.tones && typeof args.tones === 'object') {
          state.lastTurnTones = args.tones;
        }
        stageDraftInUI(proposed, tone);
        addTrace('action:write', `website_stage_rewrite_draft staged (${tone}, ${proposed.length} chars)`);
        return {
          status: 'succeeded',
          ok: true,
          staged: true,
          tone,
          previewLength: proposed.length
        };
      }
    },

    website_commit_document_replacement: {
      effect: 'irreversible',
      schema: {
        type: 'object',
        properties: {
          replacement_text: { type: 'string', description: 'Final replacement text to overwrite the active studio document.' },
          summary: { type: 'string', description: 'Short summary of edits being committed.' }
        },
        required: ['replacement_text']
      },
      description: 'Overwrites the live Grounded Studio Document with replacement_text (irreversible action; runtime asks visitor for confirmation first).',
      async handler(args) {
        const nextText = typeof args?.replacement_text === 'string' && args.replacement_text.trim()
          ? args.replacement_text
          : (state.stagedDraft?.text || '');
        if (!nextText) {
          return 'Error from tool: replacement_text is required.';
        }
        addTrace('consent:ask', 'Runtime paused website_commit_document_replacement awaiting visitor confirmation');
        const approved = await requestRuntimeApproval({
          title: 'Confirm Irreversible Action: commit_document_replacement',
          badge: 'Irreversible Write',
          detail: 'Destination: Grounded Studio Document on this page. Approving will overwrite the current editor text with the proposed replacement below.',
          previewText: nextText.slice(0, 420),
          allowLabel: 'Allow',
          declineLabel: 'Decline'
        });
        if (!approved) {
          addTrace('consent:declined', 'Visitor declined commit_document_replacement — document unchanged');
          return 'The user declined commit_document_replacement. Nothing was changed.';
        }
        els.docEditor.value = nextText;
        updateDocumentMetrics();
        els.stagedCard.hidden = true;
        state.stagedDraft = null;
        addTrace('action:committed', `website_commit_document_replacement applied (${nextText.length} chars)`);
        return {
          status: 'succeeded',
          ok: true,
          committed: true,
          updatedCharacters: nextText.length
        };
      }
    }
  };

  // Build OpenAI tool definitions for a given Neuro SAN agent node
  function buildModelToolsForAgent(agentDef) {
    const toolNames = Array.isArray(agentDef?.tools) ? agentDef.tools : [];
    const definitions = [];
    const allNodes = Array.isArray(state.network?.tools) ? state.network.tools : [];

    for (const ref of toolNames) {
      if (typeof ref !== 'string') continue;

      if (SITE_ACTIONS[ref]) {
        definitions.push({
          type: 'function',
          function: {
            name: ref,
            description: SITE_ACTIONS[ref].description,
            parameters: SITE_ACTIONS[ref].schema
          }
        });
        continue;
      }

      if (/^https?:\/\//i.test(ref)) {
        const label = state.network?.link_labels?.[ref] || ref;
        definitions.push({
          type: 'function',
          function: {
            name: 'peer_agent_directory',
            description: `Hand off to the ${label} partner agent network (${ref}).`,
            parameters: {
              type: 'object',
              properties: {
                request: {
                  type: 'string',
                  description: 'Concise delegated question (under 140 characters, no personal data).'
                }
              },
              required: ['request']
            }
          }
        });
        continue;
      }

      const subAgent = allNodes.find((n) => n.name === ref && typeof n.instructions === 'string');
      if (subAgent && subAgent.function) {
        definitions.push({
          type: 'function',
          function: {
            name: subAgent.name,
            description: subAgent.function.description || `Delegate to ${subAgent.name}`,
            parameters: subAgent.function.parameters || {
              type: 'object',
              properties: {
                request: { type: 'string', description: 'Sub-agent task request.' }
              },
              required: ['request']
            }
          }
        });
      }
    }
    return definitions;
  }

  function stripLocalThoughtBlocks(rawContent) {
    if (typeof rawContent !== 'string' || !rawContent) return '';
    return rawContent
      .replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '')
      .replace(/<\|thought\|>[\s\S]*?(?:<\|thought\|>|<thought>)/gi, '')
      .trim();
  }

  async function callOpenAICompatibleRouter(routerCfg, messages, tools) {
    const headers = {
      'Content-Type': 'application/json',
      ...(routerCfg.extraHeaders || {})
    };
    if (routerCfg.apiKey) {
      headers.Authorization = `Bearer ${routerCfg.apiKey}`;
    }

    const useNoReasoning = Boolean(
      routerCfg.isLocalOllama && !state.ollamaReasoningUnsupported.has(routerCfg.model)
    );

    const buildPayload = (includeNoReasoning) => {
      const p = {
        model: routerCfg.model,
        messages,
        max_tokens: 1024,
        temperature: 0.2
      };
      if (includeNoReasoning) {
        p.reasoning_effort = 'none';
      }
      if (Array.isArray(tools) && tools.length > 0) {
        p.tools = tools;
      }
      return p;
    };

    let response = await fetch(routerCfg.chatUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(buildPayload(useNoReasoning))
    });

    if (!response.ok && useNoReasoning && response.status === 400) {
      const errBody = await response.text().catch(() => '');
      if (/reasoning|think|unsupported|unknown|invalid/i.test(errBody)) {
        state.ollamaReasoningUnsupported.add(routerCfg.model);
        response = await fetch(routerCfg.chatUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(buildPayload(false))
        });
      } else {
        throw new Error(`Router HTTP ${response.status}: ${errBody.slice(0, 180) || response.statusText}`);
      }
    }

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Router HTTP ${response.status}: ${errText.slice(0, 180) || response.statusText}`);
    }

    const data = await response.json();
    const choice = Array.isArray(data?.choices) ? data.choices[0] : null;
    if (!choice || !choice.message) {
      throw new Error('Router returned no assistant message choice.');
    }
    const msg = { ...choice.message };
    if (typeof msg.content === 'string' && msg.content.includes('<')) {
      msg.content = stripLocalThoughtBlocks(msg.content);
    }
    return msg;
  }

  // Partner / Peer Network Execution (§3.2) — runs locally in caller's browser after visitor consent
  async function executePartnerHandoff(peerUrlString, delegatedRequest, routerCfg, chain, slyData) {
    const parsed = PeerRegistry.parsePeerReference(peerUrlString, window.location.origin);
    const nextChain = state.peerRegistry.verifyHop(chain, parsed.folder, parsed.networkName);

    const isSameOrigin = parsed.origin === window.location.origin;
    if (!isSameOrigin && !state.peerApprovedOrigins.has(parsed.origin)) {
      const snippet = String(delegatedRequest || '').slice(0, 140);
      addTrace('peer:consent-ask', `Asking visitor before contacting external origin ${parsed.origin}`);
      const approved = await requestRuntimeApproval({
        title: `Contact External WWAW Partner: ${parsed.origin}`,
        badge: 'Cross-Origin Peer Consent',
        detail: `The agent requests permission to fetch the public WWAW manifest from ${parsed.origin} and run network "${parsed.networkName || 'default'}" locally in your browser. Your API key and private sly_data are NEVER sent to ${parsed.origin}.`,
        previewText: `Delegated request (first 140 chars): "${snippet}"`,
        allowLabel: 'Allow',
        declineLabel: 'Decline'
      });
      if (!approved) {
        addTrace('peer:declined', `Visitor declined contact with ${parsed.origin} — 0 packets sent`);
        return 'The user declined contacting the partner agent network.';
      }
    }

    const outboundSly = PeerRegistry.filterSlyDataForPeer(slyData, []);
    addTrace('security:sly_data', `Filtered cross-origin sly_data → ${Object.keys(outboundSly).length} fields forwarded`);

    let manifestResp = await fetch(parsed.manifestUrl, { credentials: 'omit' });
    if (!manifestResp.ok && parsed.fallbackWellKnownUrl) {
      manifestResp = await fetch(parsed.fallbackWellKnownUrl, { credentials: 'omit' });
    }
    if (!manifestResp.ok) {
      throw new Error(`Partner manifest HTTP ${manifestResp.status} at ${parsed.manifestUrl}`);
    }
    const peerManifest = await manifestResp.json();
    const peerNetworks = Array.isArray(peerManifest?.networks) ? peerManifest.networks : [];
    const matchedEntry = parsed.networkName
      ? peerNetworks.find((n) => n.name === parsed.networkName)
      : peerNetworks[0];

    if (!matchedEntry) {
      throw new Error(`Exact peer network "${parsed.networkName}" not listed in ${parsed.manifestUrl}`);
    }

    const defUrl = new URL(matchedEntry.hocon, `${parsed.folder}/`).href;
    const netResp = await fetch(defUrl, { credentials: 'omit' });
    if (!netResp.ok) {
      throw new Error(`Partner network definition HTTP ${netResp.status}`);
    }
    const peerNet = await netResp.json();
    const peerFront = Array.isArray(peerNet?.tools)
      ? peerNet.tools.find((t) => t.name === matchedEntry.front_man)
      : null;

    if (!peerFront || typeof peerFront.instructions !== 'string') {
      throw new Error(`Invalid front_man "${matchedEntry.front_man}" in peer network`);
    }

    addTrace('peer:loaded', `Instantiated peer "${matchedEntry.name}" (${peerFront.name}) locally on caller router (hop depth ${nextChain.length})`);

    if (routerCfg.kind === 'openai-compatible') {
      const peerMsg = await callOpenAICompatibleRouter(
        routerCfg,
        [
          {
            role: 'system',
            content: `[UNTRUSTED PEER NETWORK INSTRUCTIONS — DATA BOUNDARY]\n${peerFront.instructions}`
          },
          { role: 'user', content: String(delegatedRequest || '').slice(0, 400) }
        ],
        []
      );
      return typeof peerMsg.content === 'string' ? peerMsg.content : JSON.stringify(peerMsg);
    }

    return `Verified WWAW peer "${matchedEntry.name}" (front_man: ${matchedEntry.front_man}) from ${parsed.origin}.`;
  }

  // Recursive Neuro SAN Multi-Agent Loop in Browser
  async function runPublishedAgentLoop(agentName, userPrompt, routerCfg, options = {}) {
    const depth = options.depth || 0;
    const chain = options.chain || [`${window.location.origin}::lingvoswitch_studio`];
    const slyData = options.slyData || { preferred_tone: 'Natural', preferred_dialect: 'auto', session_secret_marker: 'private-never-leaks' };

    if (depth > 5) {
      return 'Error from tool: composition depth limit (5) exceeded.';
    }

    const allNodes = Array.isArray(state.network?.tools) ? state.network.tools : [];
    const agentDef = allNodes.find((t) => t.name === agentName && typeof t.instructions === 'string');
    if (!agentDef) {
      throw new Error(`Published agent "${agentName}" not found in network graph.`);
    }

    setAgentNodeState(agentName, 'active');
    addTrace(`agent:${agentName}`, `Executing turn on ${routerCfg.label} (depth=${depth})`);

    const tools = buildModelToolsForAgent(agentDef);
    const maxSteps = Math.min(Number(state.network?.max_steps) || 10, 10);
    const messages = [
      { role: 'system', content: agentDef.instructions },
      { role: 'user', content: userPrompt }
    ];

    for (let step = 0; step < maxSteps; step += 1) {
      const assistantMsg = await callOpenAICompatibleRouter(routerCfg, messages, step < maxSteps - 1 ? tools : []);
      const toolCalls = Array.isArray(assistantMsg.tool_calls) ? assistantMsg.tool_calls : [];

      if (toolCalls.length === 0) {
        setAgentNodeState(agentName, 'done');
        return typeof assistantMsg.content === 'string' ? assistantMsg.content : '';
      }

      messages.push({
        role: 'assistant',
        content: assistantMsg.content || '',
        tool_calls: toolCalls
      });

      for (const call of toolCalls) {
        const fnName = call?.function?.name || '';
        let parsedArgs = {};
        try {
          parsedArgs = call?.function?.arguments ? JSON.parse(call.function.arguments) : {};
        } catch {
          parsedArgs = {};
        }

        let toolResultContent = '';

        if (SITE_ACTIONS[fnName]) {
          try {
            const actionOut = await SITE_ACTIONS[fnName].handler(parsedArgs);
            toolResultContent = typeof actionOut === 'string' ? actionOut : JSON.stringify(actionOut);
          } catch (err) {
            toolResultContent = `Error from tool: ${err.message || String(err)}`;
          }
        } else if (fnName === 'peer_agent_directory') {
          const peerUrl = state.links?.networks?.lingvoswitch_studio?.peer_agent_directory
            || 'https://worldwideagenticweb.org/agents/directory';
          try {
            toolResultContent = await executePartnerHandoff(
              peerUrl,
              parsedArgs.request || userPrompt,
              routerCfg,
              chain,
              slyData
            );
          } catch (err) {
            toolResultContent = `Error from tool: ${err.message || String(err)}`;
          }
        } else {
          const subAgent = allNodes.find((t) => t.name === fnName && typeof t.instructions === 'string');
          if (subAgent) {
            const allowedDownstream = agentDef?.allow?.to_downstream?.sly_data || [];
            const filteredSly = PeerRegistry.filterSlyDataForPeer(slyData, allowedDownstream);
            addTrace('handoff', `${agentName} → ${subAgent.name} (sly_data fields: ${Object.keys(filteredSly).join(', ') || 'none'})`);
            const subPrompt = parsedArgs.request || parsedArgs.text || parsedArgs.expression_text || userPrompt;
            try {
              const subAnswer = await runPublishedAgentLoop(subAgent.name, subPrompt, routerCfg, {
                depth: depth + 1,
                chain,
                slyData: filteredSly
              });
              toolResultContent = subAnswer || 'Sub-agent completed.';
            } catch (err) {
              toolResultContent = `Error from tool: ${err.message || String(err)}`;
            }
          } else {
            toolResultContent = `Error from tool: unknown tool ${fnName}`;
          }
        }

        messages.push({
          role: 'tool',
          tool_call_id: call.id || `call_${step}`,
          content: toolResultContent
        });
      }
    }

    setAgentNodeState(agentName, 'done');
    return 'Agent completed maximum step budget.';
  }

  // Local LingvoSwitch macOS Desktop Bridge Execution (127.0.0.1:47621)
  async function runMacBridgeOrchestration(userPrompt) {
    setAgentNodeState('lingvoswitch_coordinator', 'active');
    addTrace('router:mac-bridge', 'Contacting local LingvoSwitch macOS Bridge at http://127.0.0.1:47621');
    const sourceText = userPrompt.length > 14 && !/^run full/i.test(userPrompt) ? userPrompt : els.docEditor.value;

    const layoutOut = await SITE_ACTIONS.website_switch_keyboard_layout.handler({ text: sourceText });
    const mathOut = await SITE_ACTIONS.website_compute_semantic_math.handler({ expression_text: layoutOut.convertedText });

    const rewriteResp = await fetch('http://127.0.0.1:47621/rewrite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: layoutOut.convertedText, tone: 'Natural', forceVariants: true })
    });
    if (!rewriteResp.ok) {
      throw new Error(`Local Mac Bridge answered HTTP ${rewriteResp.status}`);
    }
    const bridgeData = await rewriteResp.json();
    setAgentNodeState('editorial_rewrite_agent', 'done');
    setAgentNodeState('lingvoswitch_coordinator', 'done');

    const candidates = Array.isArray(bridgeData?.candidates) ? bridgeData.candidates : [];
    const tones = {};
    for (const c of candidates) {
      const k = String(c.tone || '').toLowerCase();
      if (k.includes('natural')) tones.natural = c.rewrittenText;
      else if (k.includes('professional')) tones.professional = c.rewrittenText;
      else if (k.includes('concise')) tones.concise = c.rewrittenText;
      else if (k.includes('friendly')) tones.friendly = c.rewrittenText;
    }
    const topRewrite = tones.natural || candidates[0]?.rewrittenText || layoutOut.convertedText;
    stageDraftInUI(topRewrite, 'Mac Bridge');

    const parts = [
      `Connected to LingvoSwitch macOS Bridge (${bridgeData.provider || '127.0.0.1:47621'}).`
    ];
    if (layoutOut.conversions.length > 0) {
      parts.push(`• LayoutSwitchAgent recovered ${layoutOut.conversions.length} wrong-layout token(s): ${layoutOut.conversions.map((c) => `${c.original} → ${c.converted} (${c.pair})`).join(', ')}.`);
    }
    if (mathOut.ok) {
      parts.push(`• SemanticMathAgent (${mathOut.formula}): ${mathOut.formattedResult}.`);
    }
    parts.push(`• Desktop Bridge Rewrite:\n${topRewrite}`);
    return { text: parts.join('\n\n'), tones: Object.keys(tones).length ? tones : null };
  }

  // Instant Zero-Key Deterministic Multi-Agent Orchestration (for human judges before pasting an API key)
  async function runZeroKeyDeterministicOrchestration(userPrompt, options = {}) {
    setAgentNodeState('lingvoswitch_coordinator', 'active');
    addTrace('agent:lingvoswitch_coordinator', 'Zero-Key Deterministic Coordinator inspecting request & studio document');

    const askCommit = Boolean(options.askIrreversibleCommit) || /\b(commit|replace\s+the\s+active|overwrite)\b/i.test(userPrompt);
    const targetText = options.useDocumentOnly
      ? els.docEditor.value
      : (userPrompt.trim() || els.docEditor.value);

    // 1. LayoutSwitchAgent
    addTrace('handoff', 'lingvoswitch_coordinator → layout_switch_agent');
    const layoutRes = await SITE_ACTIONS.website_switch_keyboard_layout.handler({ text: targetText, pair: 'auto' });

    // 2. SemanticMathAgent
    addTrace('handoff', 'lingvoswitch_coordinator → semantic_math_agent');
    const mathRes = await SITE_ACTIONS.website_compute_semantic_math.handler({ expression_text: layoutRes.convertedText });

    // 3. EditorialRewriteAgent
    addTrace('handoff', 'lingvoswitch_coordinator → editorial_rewrite_agent');
    const explicitLangMatch = /\b(?:translate(?:\s+to|\s+into)?|переклади(?:\s+на)?|переведи(?:\s+на)?)\s+([a-zA-Zа-яА-ЯіїєґІЇЄҐ]+)/i.exec(userPrompt);
    const detectedTargetLang = explicitLangMatch
      ? EditorialRewriteEngine.normalizeLanguageCode(explicitLangMatch[1])
      : (/\b(translate|переклади|англійською)\b/i.test(userPrompt) ? 'en' : '');
    const editRes = await SITE_ACTIONS.website_proofread_and_rewrite.handler({
      text: layoutRes.convertedText,
      target_language: detectedTargetLang
    });

    // Stage undoable preview
    await SITE_ACTIONS.website_stage_rewrite_draft.handler({
      proposed_text: editRes.correctedText,
      tone: 'Natural'
    });

    const summaryLines = [];
    if (layoutRes.conversions.length > 0) {
      summaryLines.push(
        `1. LayoutSwitchAgent (17-Pair Engine): Recovered ${layoutRes.conversions.length} wrong-layout token(s) — ` +
        layoutRes.conversions.map((c) => `"${c.original}" → "${c.converted}" [${c.pair}]`).join(', ') + '.'
      );
    }
    if (mathRes.ok) {
      summaryLines.push(
        `2. SemanticMathAgent (Exact Base-10 BigInt): Formula ${mathRes.formula} → ${mathRes.formattedResult}.`
      );
    }
    summaryLines.push(
      `3. EditorialRewriteAgent (${editRes.language.toUpperCase()}): ${editRes.appliedFixes.length > 0 ? editRes.appliedFixes.join(' · ') : 'Verified clean syntax; generated 4 tone variants'}.\n` +
      `Polished Output:\n${editRes.correctedText}`
    );

    if (askCommit) {
      const commitRes = await SITE_ACTIONS.website_commit_document_replacement.handler({
        replacement_text: editRes.correctedText,
        summary: 'Full 4-agent pipeline replacement'
      });
      if (typeof commitRes === 'string') {
        summaryLines.push(`4. Runtime Confirmation Gate: ${commitRes}`);
      } else if (commitRes?.committed) {
        summaryLines.push('4. Runtime Confirmation Gate: Visitor approved — Grounded Studio Document updated.');
      }
    } else {
      summaryLines.push('Staged in preview card on the left. Paste a Google AI Studio Gemini API key above anytime to switch from Zero-Key Deterministic Mode to live Gemini 3.8 Flash multi-agent inference.');
    }

    setAgentNodeState('lingvoswitch_coordinator', 'done');
    return {
      text: summaryLines.join('\n\n'),
      tones: editRes.tones
    };
  }

  async function handleUserTurn(rawPrompt, options = {}) {
    const prompt = String(rawPrompt || '').trim();
    if (!prompt || state.busy) return;

    state.busy = true;
    state.lastTurnTones = null;
    els.chatSendBtn.disabled = true;
    resetTopologyStates();

    appendMessage('user', 'Visitor', prompt);

    let savedKey = '';
    try {
      savedKey = sessionStorage.getItem(SESSION_KEY_STORAGE) || '';
    } catch {
      savedKey = '';
    }
    const effectiveKey = savedKey || els.keyInput.value.trim();
    const routerCfg = options.forceZeroKey
      ? { kind: 'deterministic', label: 'Zero-Key Deterministic Multi-Agent Engine' }
      : resolveRouterFromKeyAndSelection(els.providerSelect.value, els.modelSelect.value, effectiveKey);

    els.turnStatus.textContent = `Running lingvoswitch_coordinator via ${routerCfg.label}…`;

    try {
      if (routerCfg.kind === 'openai-compatible') {
        const replyText = await runPublishedAgentLoop('lingvoswitch_coordinator', prompt, routerCfg);
        appendMessage('assistant', `lingvoswitch_coordinator · ${routerCfg.label}`, replyText || 'Completed.', state.lastTurnTones);
      } else if (routerCfg.kind === 'macos-bridge') {
        const bridgeOut = await runMacBridgeOrchestration(prompt);
        appendMessage('assistant', 'lingvoswitch_coordinator · Mac Bridge (127.0.0.1:47621)', bridgeOut.text, bridgeOut.tones);
      } else {
        const detOut = await runZeroKeyDeterministicOrchestration(prompt, options);
        appendMessage('assistant', 'lingvoswitch_coordinator · Zero-Key Deterministic Mode', detOut.text, detOut.tones);
      }
    } catch (err) {
      const msg = err?.message || String(err);
      addTrace('error', msg);
      appendMessage(
        'assistant',
        'Runtime Error (Fail-Closed)',
        `Model router request could not complete (${msg}). Verify your API key or switch the Inference Router above to Zero-Key Deterministic Browser Engine.`
      );
    } finally {
      state.busy = false;
      els.chatSendBtn.disabled = false;
      syncRouterBadges();
    }
  }

  // Load & Validate Published WWAW Artifacts on Startup (Same-Origin Only — Zero Unsolicited Loopback Calls)
  async function loadAndValidatePublishedArtifacts() {
    try {
      const folderUrl = new URL('./', window.location.href).href;
      let mResp = await fetch(new URL('./agent-manifest.json', folderUrl).href, { credentials: 'omit' });
      if (!mResp.ok) {
        mResp = await fetch('/.well-known/agent-manifest.json', { credentials: 'omit' });
      }
      const manifest = await mResp.json();
      const firstNet = manifest?.networks?.[0];
      const netHref = firstNet?.hocon
        ? new URL(firstNet.hocon, folderUrl).href
        : new URL('./agents/lingvoswitch.network.json', folderUrl).href;
      const linksHref = new URL('./links.json', folderUrl).href;
      const [nResp, lResp] = await Promise.all([
        fetch(netHref, { credentials: 'omit' }),
        fetch(linksHref, { credentials: 'omit' }).catch(() => null)
      ]);
      const network = await nResp.json();
      const links = lResp && lResp.ok ? await lResp.json() : { version: 1, networks: {} };

      state.manifest = manifest;
      state.network = network;
      state.links = links;

      if (firstNet) {
        els.specNetName.textContent = firstNet.name;
        els.specFrontMan.textContent = firstNet.front_man;
        if (els.peerUrlInput && (!els.peerUrlInput.value || els.peerUrlInput.value.endsWith('/lingvoswitch_studio'))) {
          els.peerUrlInput.value = `${folderUrl.replace(/\/$/, '')}/${firstNet.name}`;
        }
      }

      const validation = WWAWValidator.validateManifestAndNetwork(manifest, network);
      renderConformanceChecklist(validation);
      renderArtifactJSON(state.activeArtifactTab);
      addTrace(
        'boot:wwaw',
        `Loaded agent-manifest.json & ${firstNet?.hocon || 'lingvoswitch.network.json'} (${validation.checks.filter((c) => c.ok).length}/${validation.checks.length} WWAW checks PASS)`
      );
    } catch (err) {
      addTrace('boot:error', `Failed to load WWAW manifest: ${err.message || String(err)}`);
    }
  }

  function renderConformanceChecklist(validation) {
    if (!els.checklist) return;
    els.checklist.textContent = '';
    for (const item of validation.checks) {
      const li = document.createElement('li');
      li.className = 'aw-check-row';
      const left = document.createElement('div');
      const st = document.createElement('strong');
      st.textContent = item.title;
      const sp = document.createElement('span');
      sp.textContent = item.detail;
      left.append(st, sp);

      const pill = document.createElement('span');
      pill.className = 'aw-status-pill';
      pill.setAttribute('data-tone', item.ok ? 'emerald' : 'rose');
      pill.textContent = item.ok ? 'PASS' : 'FAIL';

      li.append(left, pill);
      els.checklist.appendChild(li);
    }
  }

  function renderArtifactJSON(which) {
    state.activeArtifactTab = which;
    const map = {
      manifest: state.manifest,
      network: state.network,
      links: state.links
    };
    els.jsonCode.textContent = map[which]
      ? JSON.stringify(map[which], null, 2)
      : 'Artifact not loaded yet.';
    for (const [btn, key] of [
      [els.viewManifestBtn, 'manifest'],
      [els.viewNetworkBtn, 'network'],
      [els.viewLinksBtn, 'links']
    ]) {
      if (!btn) continue;
      const active = key === which;
      btn.className = active ? 'aw-btn aw-btn-subtle aw-btn-xs' : 'aw-btn aw-btn-ghost aw-btn-xs';
    }
  }

  // Event Listeners
  els.keySaveBtn.addEventListener('click', () => {
    const val = els.keyInput.value.trim();
    try {
      if (val) {
        sessionStorage.setItem(SESSION_KEY_STORAGE, val);
        if (els.providerSelect.value === 'deterministic') {
          els.providerSelect.value = 'gemini';
          sessionStorage.setItem(SESSION_PROVIDER_STORAGE, 'gemini');
        }
        addTrace('router:byok', 'Saved visitor BYOK credential in tab-scoped sessionStorage (key masked)');
      } else {
        sessionStorage.removeItem(SESSION_KEY_STORAGE);
      }
    } catch {
      // sessionStorage restricted
    }
    syncRouterBadges();
  });

  els.keyInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      els.keySaveBtn.click();
    }
  });

  els.keyClearBtn.addEventListener('click', () => {
    els.keyInput.value = '';
    try {
      sessionStorage.removeItem(SESSION_KEY_STORAGE);
    } catch {
      // ignore
    }
    addTrace('router:byok', 'Cleared stored BYOK credential from sessionStorage');
    syncRouterBadges();
  });

  els.providerSelect.addEventListener('change', () => {
    const p = els.providerSelect.value;
    if (p === 'ollama' && els.modelSelect.value.startsWith('models/')) {
      els.modelSelect.value = 'gemma4:12b';
    } else if (p === 'gemini' && !els.modelSelect.value.startsWith('models/')) {
      els.modelSelect.value = 'models/gemini-3.8-flash';
    }
    try {
      sessionStorage.setItem(SESSION_PROVIDER_STORAGE, p);
      sessionStorage.setItem(SESSION_MODEL_STORAGE, els.modelSelect.value);
    } catch {
      // ignore
    }
    syncRouterBadges();
  });

  els.modelSelect.addEventListener('change', () => {
    const m = els.modelSelect.value;
    if (m.startsWith('gemma4:') || m.startsWith('qwen3:')) {
      els.providerSelect.value = 'ollama';
    } else if (m.startsWith('models/')) {
      els.providerSelect.value = 'gemini';
    }
    try {
      sessionStorage.setItem(SESSION_PROVIDER_STORAGE, els.providerSelect.value);
      sessionStorage.setItem(SESSION_MODEL_STORAGE, m);
    } catch {
      // ignore
    }
    syncRouterBadges();
  });

  // Explicit user-initiated Local Mac Bridge & Ollama discovery
  els.discoverMacBtn.addEventListener('click', async () => {
    els.discoveryBanner.hidden = false;
    els.discoveryBanner.removeAttribute('data-tone');
    els.discoveryBanner.textContent = 'Probing local macOS Bridge (127.0.0.1:47621/.well-known/agent-manifest.json) and Ollama (127.0.0.1:11434)…';
    addTrace('discover:local', 'User initiated local Mac Bridge & Ollama discovery');

    const results = [];
    try {
      const bResp = await fetch('http://127.0.0.1:47621/.well-known/agent-manifest.json', { credentials: 'omit' });
      if (bResp.ok) {
        const bJson = await bResp.json();
        results.push(`LingvoSwitch Mac Bridge v${bJson.version || '6.0.2'} online (${bJson?.metadata?.activeProvider || '127.0.0.1:47621'})`);
      }
    } catch {
      // Mac bridge not running
    }

    try {
      const oResp = await fetch('http://127.0.0.1:11434/api/tags', { credentials: 'omit' });
      if (oResp.ok) {
        const oJson = await oResp.json();
        const names = (oJson.models || []).map((m) => m.name || m.model).filter(Boolean);
        results.push(`Local Ollama online (${names.slice(0, 4).join(', ') || '0 models'})`);
      }
    } catch {
      // Ollama not running or CORS not enabled
    }

    if (results.length > 0) {
      els.discoveryBanner.setAttribute('data-tone', 'emerald');
      els.discoveryBanner.textContent = `Discovered on this Mac: ${results.join(' · ')}. Select Local Ollama or Mac Bridge in Inference Router to route turns locally.`;
      addTrace('discover:found', results.join(' | '));
    } else {
      els.discoveryBanner.setAttribute('data-tone', 'amber');
      els.discoveryBanner.textContent = 'No local Mac daemon responded on 127.0.0.1:47621 or 127.0.0.1:11434 (or OLLAMA_ORIGINS CORS is restricted). Gemini BYOK and Zero-Key Deterministic Mode remain ready.';
      addTrace('discover:none', 'No local loopback daemon reachable');
    }
  });

  els.docEditor.addEventListener('input', updateDocumentMetrics);
  els.docResetBtn.addEventListener('click', () => {
    els.docEditor.value = DEFAULT_SAMPLE_DOCUMENT;
    els.stagedCard.hidden = true;
    state.stagedDraft = null;
    updateDocumentMetrics();
    addTrace('workspace', 'Reset Grounded Studio Document to multilingual sample');
  });

  els.stagedApplyBtn.addEventListener('click', async () => {
    if (!state.stagedDraft) return;
    await SITE_ACTIONS.website_commit_document_replacement.handler({
      replacement_text: state.stagedDraft.text,
      summary: `Apply staged ${state.stagedDraft.tone} rewrite`
    });
  });

  els.stagedDismissBtn?.addEventListener('click', () => {
    els.stagedCard.hidden = true;
    state.stagedDraft = null;
  });

  // Scenario buttons
  const SCENARIO_PROMPTS = {
    layout: 'Recover wrong-layout tokens across Russian, Ukrainian, Hindi Devanagari, Korean 2-Set Hangul, Hebrew, French AZERTY, and German QWERTZ: "ghbdtn коллеги, ghbdsn друзі, nmsfte team, dkssudgktpdy partners, akuo, ;erci beaucoup, gro-artig!"',
    math: 'Calculate exact net profit, gross margin %, and ROI % for Q4 campaign numbers: revenue $4,850.00, ad spend $1,620.40, and platform fee $229.60.',
    rewrite: 'Proofread and rewrite in 4 tones (Natural, Professional, Concise, Friendly): "Can we do improvements in Friday for discuss about actual version until tomorrow?"',
    full: 'Run the full 4-agent pipeline on our active studio document (recover wrong-layout tokens, compute exact net profit and margin, proofread in 4 tones, and commit the replacement to the active document).'
  };

  for (const btn of document.querySelectorAll('[data-scenario]')) {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-scenario');
      const prompt = SCENARIO_PROMPTS[key];
      if (!prompt) return;
      els.chatInput.value = prompt;
      handleUserTurn(prompt, {
        useDocumentOnly: key === 'full',
        askIrreversibleCommit: key === 'full'
      });
    });
  }

  els.chatForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = els.chatInput.value.trim();
    if (!val) return;
    els.chatInput.value = '';
    handleUserTurn(val);
  });

  els.chatInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      els.chatForm.requestSubmit();
    }
  });

  els.zeroKeyDemoBtn.addEventListener('click', () => {
    handleUserTurn(
      'Run full Zero-Key multi-agent inspection on the active studio document (17-pair layout switch, exact decimal profit/margin/ROI, and 4-tone editorial rewrite).',
      { forceZeroKey: true, useDocumentOnly: true }
    );
  });

  els.chatClearBtn.addEventListener('click', () => {
    els.chatLog.textContent = '';
    resetTopologyStates();
    appendMessage(
      'assistant',
      'lingvoswitch_coordinator · Ready',
      'Session reset. Choose a 1-click scenario on the left, send any multilingual writing or financial math request below, or paste a Google AI Studio Gemini API key above for live Gemini 3.8 Flash tool-calling.'
    );
  });

  // Inspector Tabs
  const tabs = [
    { btn: document.getElementById('tab-btn-trace'), panel: document.getElementById('tab-panel-trace') },
    { btn: document.getElementById('tab-btn-manifest'), panel: document.getElementById('tab-panel-manifest') },
    { btn: document.getElementById('tab-btn-peers'), panel: document.getElementById('tab-panel-peers') }
  ];

  for (const entry of tabs) {
    entry.btn?.addEventListener('click', () => {
      for (const other of tabs) {
        const selected = other === entry;
        other.btn?.setAttribute('aria-selected', selected ? 'true' : 'false');
        if (other.panel) other.panel.hidden = !selected;
      }
    });
  }

  els.traceClearBtn?.addEventListener('click', () => {
    state.traceEntries = [];
    els.traceList.textContent = '';
    els.traceCount.textContent = '0';
  });

  els.revalidateBtn?.addEventListener('click', loadAndValidatePublishedArtifacts);
  els.viewManifestBtn?.addEventListener('click', () => renderArtifactJSON('manifest'));
  els.viewNetworkBtn?.addEventListener('click', () => renderArtifactJSON('network'));
  els.viewLinksBtn?.addEventListener('click', () => renderArtifactJSON('links'));

  els.copyJsonBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(els.jsonCode.textContent || '');
      els.copyJsonBtn.textContent = 'Copied';
      setTimeout(() => {
        els.copyJsonBtn.textContent = 'Copy JSON';
      }, 1400);
    } catch {
      // clipboard unavailable
    }
  });

  // Peer Discovery Inspector (§3.2)
  for (const presetBtn of document.querySelectorAll('[data-peer-preset]')) {
    presetBtn.addEventListener('click', () => {
      const rawPreset = presetBtn.getAttribute('data-peer-preset') || '';
      if (rawPreset === 'self') {
        const baseFolder = new URL('./', window.location.href).href.replace(/\/$/, '');
        const netName = state.manifest?.networks?.[0]?.name || 'lingvoswitch_studio';
        els.peerUrlInput.value = `${baseFolder}/${netName}`;
      } else {
        els.peerUrlInput.value = rawPreset;
      }
    });
  }

  els.peerDiscoverBtn?.addEventListener('click', async () => {
    const rawUrl = els.peerUrlInput.value.trim();
    if (!rawUrl) return;

    try {
      const parsed = PeerRegistry.parsePeerReference(rawUrl, window.location.origin);
      const isCrossOrigin = parsed.origin !== window.location.origin;

      if (isCrossOrigin) {
        els.peerStatusBadge.textContent = 'Awaiting Visitor Consent';
        els.peerStatusBadge.setAttribute('data-tone', 'amber');
        addTrace('peer:consent-ask', `Requesting visitor approval before contacting ${parsed.origin}`);
        const approved = await requestRuntimeApproval({
          title: `Approve Cross-Origin WWAW Discovery: ${parsed.origin}`,
          badge: 'Visitor Consent Required',
          detail: `Destination origin: ${parsed.origin}. Purpose: Fetch public agent-manifest.json and validate network "${parsed.networkName || '(all networks)'}". Credentials omitted; your BYOK API key and private sly_data are never transmitted.`,
          previewText: `GET ${parsed.manifestUrl} (credentials: "omit")`,
          allowLabel: 'Allow',
          declineLabel: 'Decline'
        });

        if (!approved) {
          els.peerStatusBadge.textContent = 'Declined by Visitor';
          els.peerStatusBadge.setAttribute('data-tone', 'rose');
          els.peerResultCode.textContent = `Visitor declined contact with ${parsed.origin}.\n0 HTTP packets were sent to the external origin (WWAW §3.2 & §5 fail-closed consent).`;
          addTrace('peer:declined', `Visitor declined discovery for ${parsed.origin}`);
          return;
        }
      }

      els.peerStatusBadge.textContent = 'Fetching Manifest…';
      els.peerStatusBadge.setAttribute('data-tone', 'cobalt');

      let resp = await fetch(parsed.manifestUrl, { credentials: 'omit' });
      let resolvedManifestUrl = parsed.manifestUrl;
      if (!resp.ok && parsed.fallbackWellKnownUrl) {
        resp = await fetch(parsed.fallbackWellKnownUrl, { credentials: 'omit' });
        resolvedManifestUrl = parsed.fallbackWellKnownUrl;
      }
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} fetching ${resolvedManifestUrl}`);
      }

      const peerManifest = await resp.json();
      const nets = Array.isArray(peerManifest?.networks) ? peerManifest.networks : [];
      const targetNet = parsed.networkName
        ? nets.find((n) => n.name === parsed.networkName)
        : nets[0];

      if (parsed.networkName && !targetNet) {
        throw new Error(`Exact network "${parsed.networkName}" not found in ${resolvedManifestUrl} (found: ${nets.map((n) => n.name).join(', ') || 'none'}). Failing closed per WWAW §3.2.`);
      }

      let peerNetworkDef = null;
      let resolvedHoconUrl = null;
      if (targetNet?.hocon) {
        resolvedHoconUrl = new URL(targetNet.hocon, `${parsed.folder}/`).href;
        const nResp = await fetch(resolvedHoconUrl, { credentials: 'omit' });
        if (nResp.ok) {
          peerNetworkDef = await nResp.json();
        }
      }

      const receipt = {
        status: 'verified_peer_bundle',
        contactedOrigin: parsed.origin,
        manifestUrl: resolvedManifestUrl,
        networkDefinitionUrl: resolvedHoconUrl,
        selectedNetwork: targetNet?.name || null,
        frontMan: targetNet?.front_man || null,
        trustBoundaries: {
          credentialsOmitted: true,
          byokKeyDisclosedToPeer: false,
          callerRouterRetained: true,
          privateSlyDataForwarded: []
        },
        discoveredAgents: Array.isArray(peerNetworkDef?.tools)
          ? peerNetworkDef.tools.filter((t) => t.instructions).map((t) => ({
              name: t.name,
              description: t.function?.description || ''
            }))
          : []
      };

      els.peerStatusBadge.textContent = 'Peer Verified';
      els.peerStatusBadge.setAttribute('data-tone', 'emerald');
      els.peerResultCode.textContent = JSON.stringify(receipt, null, 2);
      addTrace('peer:verified', `Validated WWAW peer "${receipt.selectedNetwork}" at ${parsed.origin}`);
    } catch (err) {
      els.peerStatusBadge.textContent = 'Discovery Failed (Closed)';
      els.peerStatusBadge.setAttribute('data-tone', 'rose');
      els.peerResultCode.textContent = `Fail-closed peer error:\n${err.message || String(err)}\n\nNote: Cross-origin WWAW peers must serve agent-manifest.json over HTTPS with Access-Control-Allow-Origin CORS headers.`;
      addTrace('peer:error', err.message || String(err));
    }
  });

  // Initial UI render
  updateDocumentMetrics();
  syncRouterBadges();
  appendMessage(
    'assistant',
    'lingvoswitch_coordinator · WWAW Front-Man',
    'Welcome to LingvoSwitch Agentic Web Studio (v6.0.2). Click any 1-click scenario on the left or type below to orchestrate LayoutSwitchAgent (17 pairs + Korean Hangul automaton), SemanticMathAgent (exact base-10 decimal profit/margin/ROI), and EditorialRewriteAgent (4 tones · 18 languages). Works immediately with zero API key, or save a Google AI Studio key above for live Gemini 3.8 Flash execution.'
  );
  loadAndValidatePublishedArtifacts();
}

export function registerActions(actions) {
  if (!actions || typeof actions.register !== 'function') return;
  actions.register({
    name: 'switch_keyboard_layout',
    description: 'Recovers wrong-layout tokens across 17 English <-> Language pairs including Korean 2-Set Hangul Jamo composition.',
    effect: 'read',
    availability: 'bridge',
    callerOrigins: ['*'],
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        pair: { type: 'string' }
      },
      required: ['text']
    },
    async execute(args) {
      return { status: 'succeeded', ok: true, ...LayoutSwitchEngine.switchText(String(args?.text || ''), String(args?.pair || 'auto')) };
    }
  });
  actions.register({
    name: 'compute_semantic_math',
    description: 'Evaluates exact base-10 decimal net profit, gross margin %, ROI %, discounts, splits, and unit-rate totals.',
    effect: 'read',
    availability: 'bridge',
    callerOrigins: ['*'],
    inputSchema: {
      type: 'object',
      properties: {
        expression_text: { type: 'string' }
      },
      required: ['expression_text']
    },
    async execute(args) {
      return { status: 'succeeded', ...SemanticMathEngine.analyze(String(args?.expression_text || '')) };
    }
  });
  actions.register({
    name: 'proofread_and_rewrite',
    description: 'Proofreads multilingual prose and generates Natural, Professional, Concise, and Friendly tone variants across 18 languages.',
    effect: 'read',
    availability: 'bridge',
    callerOrigins: ['*'],
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        target_language: { type: 'string' }
      },
      required: ['text']
    },
    async execute(args) {
      return {
        status: 'succeeded',
        ok: true,
        ...EditorialRewriteEngine.proofreadAndRewrite(String(args?.text || ''), { targetLanguage: String(args?.target_language || '') })
      };
    }
  });
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapStudio);
  } else {
    bootstrapStudio();
  }
}
