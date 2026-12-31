'use strict';

/**
 * LingvoSwitch v6.0.2 — In-Page Native Proofreading, Underlines & Smart Compose Engine
 * 100% CSP-safe (all loopback HTTP proxied via background.js)
 * Authentic macOS LingvoSwitch UI isolated in Shadow DOM with zero page CSS conflict.
 */

(() => {
  if (window.__lingoSwitchV5Loaded) return;
  window.__lingoSwitchV5Loaded = true;

  const SITE_HOST = (location.hostname || '').trim().toLowerCase();
  const SETTINGS_STORAGE_KEY = 'ls_settings_v5';
  const MAX_ANALYZE_CHARS = 16000;
  const ANALYZE_DEBOUNCE_MS = 240;
  const NEURAL_DEBOUNCE_MS = 950;
  const NEURAL_MIN_CHARS = 16;
  const NEURAL_MAX_CHARS = 900;
  const NEURAL_MIN_WORDS = 4;
  const PREDICT_DEBOUNCE_MS = 110;
  const AI_MATH_DEBOUNCE_MS = 320;
  const HEARTBEAT_INTERVAL_MS = 3500;
  const HEARTBEAT_MIN_GAP_MS = 1800;
  const UNDO_TOAST_MS = 5500;
  const MAX_SYNONYM_PILLS = 5;
  const QUICK_BAR_MIN_CHARS = 6;
  const QUICK_BAR_MAX_CHARS = 1200;
  const QUICK_BAR_DEBOUNCE_MS = 130;

  const QUICK_BAR_ACTIONS = [
    { id: 'fixGrammar', label: 'Fix', loadingLabel: 'Refining…', doneLabel: 'Fixed' },
    { id: 'makeProfessional', label: 'Pro', loadingLabel: 'Refining…', doneLabel: 'Professional' },
    { id: 'shorten', label: 'Shorten', loadingLabel: 'Refining…', doneLabel: 'Shortened' },
    { id: 'translate', label: 'Translate', loadingLabel: 'Translating…', doneLabel: 'Translated' }
  ];

  const ALLOWED_INPUT_TYPES = new Set(['', 'text', 'search']);
  const NON_PROSE_INPUT_TYPES = new Set(['email', 'url', 'tel', 'number', 'password']);
  const NON_PROSE_AUTOCOMPLETE_RE =
    /\b(email|username|one-time-code|current-password|new-password|password|tel|url|cc-[a-z-]+)\b/i;
  const CAMEL_BOUNDARY_RE = /([a-z0-9])([A-Z])/g;
  const ACRONYM_BOUNDARY_RE = /([A-Z]+)([A-Z][a-z])/g;
  const META_SEPARATORS_RE = /[_-]+/g;
  const ZERO_FP_PROSE_INPUT_RE =
    /\b(subject|subjectbox|search|message|messages|compose|comment|comments|chat|reply|note|notes|post|bio)\b/i;
  const EXPLICIT_PROSE_OVERRIDE_RE =
    /\b(email\s+subject|mail\s+subject|subject\s+line|subjectbox|search\s+mail|search\s+email|search\s+messages?)\b/i;
  const NON_PROSE_FIELD_META_RE =
    /\b(e\s*mail|email|emailaddress|mailto|username|user\s+name|user\s+id|userid|login|log\s+in|sign\s+in|signin|account\s+id|promo\s+code|promocode|coupon|card\s+number|credit\s+card|cvc|cvv|verification\s+code|security\s+code|one\s+time\s+code|otp|passcode|pin\s+code|2fa|totp|api\s+key|apikey|access\s+token|hostname|host\s+name|domain\s+name|website\s+url|iban|routing\s+number|account\s+number|recipients?)\b/i;
  const NON_PROSE_RECIPIENT_EMAIL_RE =
    /\b(e\s*mail\s+address|email\s+recipients?|recipients?|add\s+recipients?|enter\s+e\s*mail|to\s+recipients?|cc\s+recipients?|bcc\s+recipients?)\b/i;
  const HELPER_SIBLING_META_RE =
    /\b(hint|help|helper|error|feedback|desc|description|caption|warning|alert|counter|count|status|validation|privacy|policy)\b/i;
  const RECIPIENT_HEADER_EXACT_RE = /^(to|cc|bcc):?$/i;
  const EMAIL_SHAPED_PLACEHOLDER_RE = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
  const EMAIL_LIST_VALUE_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}(?:\s*[,;]\s*[^\s@]+@[^\s@]+\.[a-z]{2,})*$/i;
  const WHITESPACE_RE = /\s/;
  const URL_PREFIX_RE = /^(www\.|mailto:)/i;
  const BLOCK_TAGS = new Set([
    'DIV',
    'P',
    'LI',
    'OL',
    'UL',
    'DT',
    'DD',
    'H1',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
    'TABLE',
    'THEAD',
    'TBODY',
    'TR',
    'PRE',
    'FIGCAPTION',
    'HR',
    'SECTION',
    'ARTICLE',
    'HEADER',
    'FOOTER'
  ]);
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
  const CODE_EDITOR_SELECTOR =
    '.monaco-editor, .CodeMirror, .cm-editor, .ace_editor, .xterm, [data-lingoswitch="false"]';
  const PROTECTED_QUOTED_SELECTOR = [
    'card.react-card',
    '.card__react-wrapper',
    '[itemscope="QuotedReplyCard"]',
    '[data-message-object="quoted-reply"]',
    '[data-tid="quoted-reply-card"]',
    '.ck-widget',
    '.ck-widget__type-around',
    '.ck-blockquote',
    '.gmail_quote',
    '.gmail_quote_container',
    '.gmail_attr',
    '.yahoo_quoted',
    '.moz-cite-prefix',
    '#AppleMailSignature',
    '.AppleMailSignature',
    '#divRplyFwdMsg',
    '#appendonsend',
    '.c-mrkdwn__quote',
    '[data-tid*="quoted"]',
    '[data-tid*="quote"]',
    '[data-tid*="reply-card"]',
    '[data-tid*="reply-preview"]',
    '[data-testid*="quoted"]',
    '[data-testid*="quote"]',
    '[class*="quoted-reply"]',
    '[class*="quoted_reply"]',
    '[class*="reply-card"]',
    '[class*="reply-preview"]',
    '[class*="message-quote"]',
    '[class*="quoted-message"]'
  ].join(', ');

  const PROTECTED_MEDIA_TAGS = new Set([
    'IMG',
    'SVG',
    'VIDEO',
    'AUDIO',
    'CANVAS',
    'IFRAME',
    'HR'
  ]);
  const PROTECTED_CHIP_SELECTOR = [
    '[data-mention]',
    '[data-mention-id]',
    '[data-attachment]',
    '[data-attachment-id]',
    '[data-chip]',
    '[data-lexical-decorator="true"]',
    '.ProseMirror-widget',
    '.mention',
    '.attachment-chip',
    '[class*="mention-chip"]',
    '[class*="attachment-chip"]'
  ].join(', ');
  const RICH_FORMATTING_TAGS = new Set([
    'OL',
    'UL',
    'LI',
    'H1',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
    'STRONG',
    'B',
    'EM',
    'I',
    'U',
    'S',
    'CODE',
    'PRE',
    'A',
    'TABLE',
    'IMG',
    'SVG'
  ]);
  const RICH_INLINE_TAGS = new Set([
    'STRONG',
    'B',
    'EM',
    'I',
    'U',
    'S',
    'CODE',
    'A'
  ]);

  const SUPPORTS_CSS_HIGHLIGHTS =
    typeof CSS !== 'undefined' &&
    typeof CSS.highlights !== 'undefined' &&
    typeof Highlight === 'function';

  const HIGHLIGHT_NAMES = [
    'ls-spelling',
    'ls-grammar',
    'ls-punctuation',
    'ls-fluency',
    'ls-style',
    'ls-active'
  ];

  const TONE_TABS = [
    { key: 'natural', label: 'Natural', apiTone: 'Native & Natural' },
    { key: 'professional', label: 'Professional', apiTone: 'Professional' },
    { key: 'concise', label: 'Concise', apiTone: 'Concise' },
    { key: 'friendly', label: 'Friendly', apiTone: 'Friendly' }
  ];

  const CATEGORY_META = {
    spelling: { label: 'Spelling', colorLight: '#E04B56', colorDark: '#FF95A0', style: 'wavy' },
    grammar: { label: 'Grammar', colorLight: '#E04B56', colorDark: '#FF95A0', style: 'wavy' },
    punctuation: { label: 'Punctuation', colorLight: '#DD881C', colorDark: '#FFCB7F', style: 'wavy' },
    fluency: { label: 'Fluency', colorLight: '#4685F4', colorDark: '#78ABFF', style: 'solid' },
    style: { label: 'Style', colorLight: '#4685F4', colorDark: '#78ABFF', style: 'solid' }
  };

  // =========================================================================
  // Extension State
  // =========================================================================
  let settings = {
    enableUnderlines: true,
    enablePredictions: true,
    showCornerPill: true,
    includeStyleSuggestions: true,
    enableCmdSlashShortcut: true,
    enableGrammarCheck: true,
    enableNeuralUnderlines: true,
    enableSynonyms: true,
    enableAutoNeuralUnderlines: true,
    enableSelectionQuickBar: true,
    bridgeEnableSelectionQuickBar: true,
    preferredTranslationTarget: 'uk',
    englishDialect: 'auto',
    ollamaModel: 'qwen3:8b',
    activeProvider: '',
    learnedExamplesCount: 0,
    enableAppleIntelligenceFallback: false,
    pausedDomains: []
  };
  let isBridgeOffline = false;
  let isGloballyPaused = false;
  let bridgeEnableCmdSlash = true;
  let bridgeEnableGrammar = true;
  let bridgeEnableAutoNeuralUnderlines = true;
  let bridgeEnableSelectionQuickBar = true;
  let bridgePreferredTranslationTarget = 'uk';
  let bridgeEnglishDialect = 'auto';
  let bridgeOllamaModel = 'qwen3:8b';
  let bridgeActiveProvider = '';
  let bridgeLearnedExamplesCount = 0;
  let bridgeEnableAppleIntelligenceFallback = false;

  let activeEl = null;
  let activeElResizeObserver = null;
  let activeElMutationObserver = null;
  let heartbeatTimer = null;
  let lastHeartbeatAt = 0;

  let analyzeTimer = null;
  let neuralTimer = null;
  let predictTimer = null;
  let aiMathTimer = null;
  let quickBarTimer = null;
  let analyzeSeq = 0;
  let neuralSeq = 0;
  let predictSeq = 0;
  let aiMathSeq = 0;
  let aiMathInFlight = false;
  let synonymSeq = 0;
  let quickBarSeq = 0;
  let isAnalyzing = false;

  let lastAnalyzedText = '';
  let lastLanguage = 'en';
  let lastAnalysis = null;
  let currentIssues = [];
  let currentAllFixedText = '';
  let currentVariants = [];
  let currentQualityScore = null;
  let currentCanEnhanceWithAI = false;
  let isEnhancingWithAI = false;
  let selectedToneKey = 'natural';
  let didUserSelectStudioTone = false;
  let isCmdSlashBusy = false;
  let cmdSlashKeyHeldConsumed = false;

  let issueVisualEntries = []; // [{ issue, categoryKey, rects: [{left, top, right, bottom, width, height}], range? }]
  let localIgnoredKeys = new Set();
  let localDictionaryWords = new Set();

  let openIssueIndex = -1;
  let hoverOpenTimer = null;
  let hoverCloseTimer = null;
  let isPointerInsideIssueCard = false;

  let isStudioOpen = false;
  let studioLastShownRewrite = null; // { original, suggestion, tone, language }
  let activePrediction = null; // { matchedPrefix, candidate, caretRect, textSnapshot, caretOffset }
  let activeSynonymState = null; // { el, word, start, end, textSnapshot, synonyms, anchorRect }
  let activeQuickBarState = null; // { el, selectedText, start, end, textSnapshot, anchorRect, mode, ... }
  let lastUndoState = null; // { el, previousText, previousCaret, label }
  let undoTimer = null;

  let syncRafId = 0;
  let hoverRafId = 0;
  let programmaticEditDepth = 0;
  let lastPointerPos = { x: -1, y: -1 };
  let isDarkTheme = false;
  let cachedDarkThemeEl = null;
  let cachedDarkThemeAt = 0;
  const THEME_CACHE_TTL_MS = 15000;
  let hasUserEditableInteraction = false;
  let hasHydratedHealth = false;
  let neuralAnalyzeInFlight = false;
  let lastEditableGestureAt = 0;
  let lastUserGestureAt = 0;

  // Shadow DOM references
  let hostEl = null;
  let shadowRoot = null;
  let rootWrap = null;
  let underlineSvg = null;
  let cornerPillEl = null;
  let issueCardEl = null;
  let studioCardEl = null;
  let predictCapsuleEl = null;
  let synonymBarEl = null;
  let quickActionBarEl = null;
  let undoToastEl = null;
  let mirrorDiv = null;

  // =========================================================================
  // Safe Runtime Messaging
  // =========================================================================
  function isExtensionAlive() {
    try {
      return Boolean(typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id);
    } catch (_) {
      return false;
    }
  }

  function sendBgMessage(msg) {
    return new Promise((resolve) => {
      if (!isExtensionAlive()) {
        resolve({ ok: false, offline: true, error: 'Extension context unavailable' });
        return;
      }
      try {
        chrome.runtime.sendMessage(msg, (response) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, offline: true, error: chrome.runtime.lastError.message });
            return;
          }
          resolve(response || { ok: false, offline: true });
        });
      } catch (err) {
        resolve({ ok: false, offline: true, error: err && err.message });
      }
    });
  }

  function normalizePauseHost(host) {
    if (!host || typeof host !== 'string') return '';
    let h = host.trim().toLowerCase();
    if (h.startsWith('www.') && h.length > 4) {
      h = h.slice(4);
    }
    while (h.endsWith('.')) {
      h = h.slice(0, -1);
    }
    return h;
  }

  function isSitePaused() {
    if (isGloballyPaused) return true;
    const normalizedSelf = normalizePauseHost(SITE_HOST);
    if (!normalizedSelf) return false;
    return (
      Array.isArray(settings.pausedDomains) &&
      settings.pausedDomains.some((d) => normalizePauseHost(d) === normalizedSelf)
    );
  }

  function applyBridgeSyncFlags(source, isRawBridgePayload) {
    if (!source || typeof source !== 'object') return;
    if (typeof source.isPaused === 'boolean') {
      isGloballyPaused = source.isPaused;
    }
    if (typeof source.enableCmdSlashShortcut === 'boolean') {
      bridgeEnableCmdSlash = source.enableCmdSlashShortcut;
    }
    if (typeof source.enableGrammarCheck === 'boolean') {
      bridgeEnableGrammar = source.enableGrammarCheck;
    }
    if (typeof source.enableAutoNeuralUnderlines === 'boolean') {
      bridgeEnableAutoNeuralUnderlines = source.enableAutoNeuralUnderlines;
    }
    if (typeof source.bridgeEnableSelectionQuickBar === 'boolean') {
      bridgeEnableSelectionQuickBar = source.bridgeEnableSelectionQuickBar;
    } else if (isRawBridgePayload && typeof source.enableSelectionQuickBar === 'boolean') {
      bridgeEnableSelectionQuickBar = source.enableSelectionQuickBar;
    }
    if (typeof source.preferredTranslationTarget === 'string') {
      const normalizedTarget = source.preferredTranslationTarget.trim().toLowerCase();
      if (formatLangCodeUpper(normalizedTarget)) {
        bridgePreferredTranslationTarget = normalizedTarget;
      }
    }
    if (typeof source.englishDialect === 'string') {
      const normalized = source.englishDialect.trim().toLowerCase();
      if (normalized === 'auto' || normalized === 'us' || normalized === 'uk') {
        bridgeEnglishDialect = normalized;
      }
    }
    if (typeof source.ollamaModel === 'string' && source.ollamaModel.trim()) {
      bridgeOllamaModel = source.ollamaModel.trim();
    }
    if (typeof source.activeProvider === 'string' && source.activeProvider.trim()) {
      bridgeActiveProvider = source.activeProvider.trim();
    }
    if (typeof source.learnedExamplesCount === 'number' && Number.isFinite(source.learnedExamplesCount)) {
      bridgeLearnedExamplesCount = Math.max(0, Math.floor(source.learnedExamplesCount));
    }
    if (typeof source.enableAppleIntelligenceFallback === 'boolean') {
      bridgeEnableAppleIntelligenceFallback = source.enableAppleIntelligenceFallback;
    }
  }

  function formatOllamaModelBadge(rawTag) {
    const cleaned = String(rawTag || '').trim();
    if (!cleaned) return 'Local Ollama';
    const lower = cleaned.toLowerCase();
    const colonIdx = lower.indexOf(':');
    const family = colonIdx >= 0 ? lower.slice(0, colonIdx) : lower;
    const rawSize = colonIdx >= 0 ? lower.slice(colonIdx + 1) : '';
    const cleanSize = rawSize && rawSize !== 'latest' ? rawSize.toUpperCase() : '';

    let familyDisplay = '';
    if (family === 'qwen3') {
      familyDisplay = 'Qwen3';
    } else if (family === 'qwen2.5') {
      familyDisplay = 'Qwen 2.5';
    } else if (family === 'gemma3') {
      familyDisplay = 'Gemma 3';
    } else if (family === 'gemma2') {
      familyDisplay = 'Gemma 2';
    } else if (family === 'llama3.3') {
      familyDisplay = 'Llama 3.3';
    } else if (family === 'llama3.2') {
      familyDisplay = 'Llama 3.2';
    } else if (family === 'llama3.1') {
      familyDisplay = 'Llama 3.1';
    } else if (family === 'llama3') {
      familyDisplay = 'Llama 3';
    } else if (family === 'mistral') {
      familyDisplay = 'Mistral';
    } else if (family === 'phi4') {
      familyDisplay = 'Phi-4';
    } else {
      familyDisplay = family.charAt(0).toUpperCase() + family.slice(1);
    }

    return cleanSize ? `${familyDisplay} ${cleanSize}` : familyDisplay;
  }

  function formatProviderBadge(rawLabel) {
    const cleaned = String(rawLabel || '').trim();
    const effective = cleaned || bridgeActiveProvider || '';
    if (!effective) {
      return bridgeOllamaModel ? formatOllamaModelBadge(bridgeOllamaModel) : 'Local AI';
    }
    const lower = effective.toLowerCase();
    if (lower.includes('ollama')) {
      const parenMatch = effective.match(/\(([^)]+)\)/);
      const tag =
        (parenMatch && parenMatch[1] && parenMatch[1].trim()) ||
        (effective.includes('·') ? effective.split('·').slice(1).join('·').trim() : '') ||
        bridgeOllamaModel;
      return formatOllamaModelBadge(tag);
    }
    if (lower.includes('gemini')) {
      return 'Gemini';
    }
    if (lower.includes('openai') || lower.includes('gpt')) {
      return 'OpenAI';
    }
    if (lower.includes('apple intelligence') || lower.includes('foundation')) {
      return 'Apple Intelligence';
    }
    if (lower.includes('offline') || lower.includes('built-in')) {
      return 'Offline Fluency Engine';
    }
    if (/^[a-z0-9._-]+:[a-z0-9._-]+$/i.test(effective)) {
      return formatOllamaModelBadge(effective);
    }
    return effective;
  }

  function detectBrowserAppContext() {
    const host = SITE_HOST || '';
    if (!host) return 'browser';
    if (
      host.includes('mail.google') ||
      host.includes('outlook.') ||
      host.includes('fastmail') ||
      host.includes('proton.me') ||
      host.includes('mail.yahoo')
    ) {
      return 'email';
    }
    if (host.includes('slack.com')) {
      return 'slack';
    }
    if (
      host.includes('teams.microsoft') ||
      host.includes('discord.com') ||
      host.includes('web.telegram') ||
      host.includes('web.whatsapp') ||
      host.includes('messenger.com')
    ) {
      return 'chat';
    }
    if (
      host.includes('docs.google') ||
      host.includes('notion.so') ||
      host.includes('confluence') ||
      host.includes('coda.io')
    ) {
      return 'docs';
    }
    if (
      host.includes('github.com') ||
      host.includes('gitlab.com') ||
      host.includes('linear.app') ||
      host.includes('atlassian.net')
    ) {
      return 'code';
    }
    return host;
  }

  function quickActionToneForId(actionId) {
    if (actionId === 'makeProfessional') return 'Professional';
    if (actionId === 'shorten') return 'Concise';
    return 'Native & Natural';
  }

  function sendRewriteFeedback(event, details) {
    if (!details) return;
    const original = typeof details.original === 'string' ? details.original.trim() : '';
    const suggestion = typeof details.suggestion === 'string' ? details.suggestion.trim() : '';
    if (!original || !suggestion || original === suggestion) return;
    sendBgMessage({
      type: 'RULE_FEEDBACK',
      event,
      original,
      suggestion,
      tone:
        typeof details.tone === 'string' && details.tone.trim()
          ? details.tone.trim()
          : 'Native & Natural',
      appContext: detectBrowserAppContext(),
      language:
        typeof details.language === 'string' && details.language.trim()
          ? details.language.trim()
          : lastLanguage || 'en',
      siteHost: SITE_HOST
    });
  }

  function countWords(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).filter(Boolean).length;
  }

  // =========================================================================
  // Category & Tone Normalization
  // =========================================================================
  function normalizeCategory(raw) {
    const s = String(raw || '').toLowerCase();
    if (s.includes('spell')) return 'spelling';
    if (s.includes('punct') || s.includes('typo')) return 'punctuation';
    if (s.includes('fluen')) return 'fluency';
    if (s.includes('style') || s.includes('clarit') || s.includes('concise')) return 'style';
    if (s.includes('gramm') || s.includes('cap')) return 'grammar';
    return 'grammar';
  }

  function normalizeToneKey(raw) {
    const s = String(raw || '').toLowerCase();
    if (s.includes('prof') || s.includes('formal') || s.includes('business')) return 'professional';
    if (s.includes('concise') || s.includes('brief') || s.includes('short')) return 'concise';
    if (s.includes('friend') || s.includes('warm') || s.includes('casual')) return 'friendly';
    return 'natural';
  }

  function getCategoryColor(catKey) {
    const meta = CATEGORY_META[catKey] || CATEGORY_META.grammar;
    return isDarkTheme ? meta.colorDark : meta.colorLight;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // =========================================================================
  // Adaptive Light & Dark Theme Detection (macOS + Page Contrast)
  // =========================================================================
  function parseRgbColor(colorStr) {
    if (!colorStr || colorStr === 'transparent') return null;
    const match = colorStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!match) return null;
    const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
    if (alpha < 0.08) return null;
    return {
      r: parseFloat(match[1]),
      g: parseFloat(match[2]),
      b: parseFloat(match[3]),
      a: alpha
    };
  }

  function detectElementDarkSurface(el) {
    let node = el;
    let depth = 0;
    while (node && node.nodeType === 1 && depth < 14) {
      const bg = parseRgbColor(window.getComputedStyle(node).backgroundColor);
      if (bg && bg.a >= 0.45) {
        const lum = 0.299 * bg.r + 0.587 * bg.g + 0.114 * bg.b;
        return lum < 128;
      }
      node = node.parentElement;
      depth += 1;
    }
    const bodyBg =
      (document.body && parseRgbColor(window.getComputedStyle(document.body).backgroundColor)) ||
      parseRgbColor(window.getComputedStyle(document.documentElement).backgroundColor);
    if (bodyBg) {
      const lum = 0.299 * bodyBg.r + 0.587 * bodyBg.g + 0.114 * bodyBg.b;
      return lum < 128;
    }
    return false;
  }

  function updateAdaptiveTheme(el, forceRefresh) {
    const now = Date.now();
    if (!forceRefresh && el === cachedDarkThemeEl && now - cachedDarkThemeAt < THEME_CACHE_TTL_MS) {
      return;
    }
    const prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const surfaceDark = el ? detectElementDarkSurface(el) : false;
    isDarkTheme = Boolean(prefersDark || surfaceDark);
    cachedDarkThemeEl = el || null;
    cachedDarkThemeAt = now;
    if (rootWrap) {
      rootWrap.classList.toggle('ls-dark', isDarkTheme);
      rootWrap.classList.toggle('ls-light', !isDarkTheme);
    }
  }

  // =========================================================================
  // Shadow DOM Liquid Glass UI Construction
  // =========================================================================
  const SHADOW_STYLES = `
    :host {
      all: initial;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .ls-root {
      --ls-glass-bg: #FFFFFF;
      --ls-glass-bg-elevated: #FFFFFF;
      --ls-glass-subtle: #F6F7F9;
      --ls-glass-hover: rgba(20, 41, 69, 0.055);
      --ls-border: #E1E5EB;
      --ls-border-subtle: #E1E5EB;
      --ls-specular: rgba(255, 255, 255, 0.92);
      --ls-shadow: 0 16px 38px -6px rgba(24, 40, 68, 0.15), 0 3px 10px rgba(28, 41, 88, 0.09), 0 0 0 1px rgba(22, 35, 71, 0.07);
      --ls-shadow-sm: 0 6px 16px -4px rgba(24, 40, 68, 0.12), 0 1px 4px rgba(22, 35, 71, 0.06);
      --ls-text: #1D2535;
      --ls-text-secondary: #606B7C;
      --ls-text-muted: #606B7C;
      --ls-accent: #1760DF;
      --ls-action-fill: #175CD9;
      --ls-accent-tint: #E8F0FF;
      --ls-accent-tint-hover: #DCE8FF;
      --ls-red: #B73345;
      --ls-red-tint: #FCE9ED;
      --ls-orange: #8C5303;
      --ls-green: #15734B;
      --ls-green-tint: #E3F5EB;
      --ls-indigo: #1760DF;
      --ls-keycap-bg: #F6F7F9;
      --ls-keycap-border: #E1E5EB;
      --ls-keycap-shadow: none;
      --ls-seg-bg: #F6F7F9;
      --ls-seg-active: #FFFFFF;
      --ls-seg-shadow: 0 1px 3px rgba(7, 19, 38, 0.15), 0 0 0 0.5px rgba(7, 19, 38, 0.06);
      font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
      color: var(--ls-text);
      font-size: 13px;
      line-height: 1.38;
    }

    .ls-root.ls-dark {
      --ls-glass-bg: #2B3039;
      --ls-glass-bg-elevated: #2B3039;
      --ls-glass-subtle: #20242B;
      --ls-glass-hover: rgba(241, 244, 250, 0.07);
      --ls-border: #434A56;
      --ls-border-subtle: #434A56;
      --ls-specular: rgba(255, 255, 255, 0.08);
      --ls-shadow: 0 16px 38px -6px rgba(4, 9, 20, 0.48), 0 3px 10px rgba(7, 17, 31, 0.30), 0 0 0 1px rgba(255, 255, 255, 0.15);
      --ls-shadow-sm: 0 6px 18px rgba(4, 9, 20, 0.38), 0 1px 4px rgba(7, 17, 31, 0.24);
      --ls-text: #F1F4FA;
      --ls-text-secondary: #A7B2C3;
      --ls-text-muted: #A7B2C3;
      --ls-accent: #78ABFF;
      --ls-action-fill: #245DC3;
      --ls-accent-tint: #263F64;
      --ls-accent-tint-hover: #2E4B76;
      --ls-red: #FF95A0;
      --ls-red-tint: #4F303C;
      --ls-orange: #FFCB7F;
      --ls-green: #78DEAC;
      --ls-green-tint: #1D4638;
      --ls-indigo: #78ABFF;
      --ls-keycap-bg: #20242B;
      --ls-keycap-border: #434A56;
      --ls-keycap-shadow: none;
      --ls-seg-bg: #20242B;
      --ls-seg-active: #2B3039;
      --ls-seg-shadow: 0 1px 3px rgba(0, 0, 0, 0.32);
    }

    .ls-overlay-layer {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      overflow: hidden;
    }

    .ls-underline-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      pointer-events: none;
    }

    .ls-glass-surface {
      background: var(--ls-glass-bg);
      -webkit-backdrop-filter: saturate(180%) blur(24px);
      backdrop-filter: saturate(180%) blur(24px);
      border: 0.5px solid var(--ls-border);
      box-shadow: inset 0 0.5px 0 var(--ls-specular), var(--ls-shadow);
    }

    .ls-hidden {
      display: none !important;
    }

    /* Etched macOS Keycap */
    .ls-keycap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 22px;
      height: 18px;
      padding: 0 5px;
      border-radius: 4.5px;
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.01em;
      color: var(--ls-text-secondary);
      background: var(--ls-keycap-bg);
      border: 0.5px solid var(--ls-keycap-border);
      box-shadow: var(--ls-keycap-shadow);
      line-height: 1;
      white-space: nowrap;
      user-select: none;
    }

    /* Discreet Corner Status Pill */
    .ls-corner-pill {
      position: fixed;
      z-index: 20;
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 24px;
      padding: 0 9px 0 7px;
      border-radius: 12px;
      background: var(--ls-glass-bg-elevated);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      backdrop-filter: saturate(180%) blur(20px);
      border: 0.5px solid var(--ls-border);
      box-shadow: inset 0 0.5px 0 var(--ls-specular), var(--ls-shadow-sm);
      color: var(--ls-text);
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      cursor: pointer;
      user-select: none;
      transition: transform 140ms ease, opacity 140ms ease, background 140ms ease;
    }

    .ls-corner-pill:hover {
      transform: translateY(-0.5px);
      background: var(--ls-glass-bg-elevated);
      border-color: var(--ls-accent);
    }

    .ls-corner-pill:active {
      transform: scale(0.97);
    }

    .ls-pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .ls-pill-dot.ls-pulsing {
      animation: lsPulse 1.1s ease-in-out infinite;
    }

    @keyframes lsPulse {
      0%, 100% { opacity: 0.38; }
      50% { opacity: 1; }
    }

    .ls-pill-label {
      font-variant-numeric: tabular-nums;
      line-height: 1;
    }

    .ls-pill-brand {
      font-size: 10px;
      font-weight: 600;
      color: var(--ls-text-muted);
      letter-spacing: 0.02em;
    }

    /* Compact Issue Hover/Click Popover Card */
    .ls-issue-card {
      position: fixed;
      z-index: 40;
      pointer-events: auto;
      width: 312px;
      max-width: calc(100vw - 24px);
      border-radius: 14px;
      padding: 13px;
      color: var(--ls-text);
      animation: lsFadeIn 150ms cubic-bezier(0.18, 0.84, 0.25, 1);
    }

    @keyframes lsFadeIn {
      from { opacity: 0.25; transform: translateY(3px) scale(0.99); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @media (prefers-reduced-motion: reduce) {
      .ls-issue-card,
      .ls-studio-card,
      .ls-corner-pill,
      .ls-pill-dot,
      .ls-accent-btn,
      .ls-tinted-btn,
      .ls-quiet-btn,
      .ls-pred-capsule,
      .ls-synonym-bar,
      .ls-quick-bar,
      .ls-undo-toast {
        animation: none !important;
        transition: none !important;
      }
    }

    .ls-issue-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }

    .ls-issue-cat {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--ls-text-secondary);
      min-width: 0;
    }

    .ls-neural-badge {
      display: inline-flex;
      align-items: center;
      height: 17px;
      padding: 0 6px;
      border-radius: 8.5px;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--ls-accent);
      background: var(--ls-accent-tint);
      border: 0.5px solid var(--ls-border-subtle);
      white-space: nowrap;
      flex-shrink: 0;
    }

    .ls-cat-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .ls-issue-nav {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--ls-text-muted);
      font-size: 11px;
      font-variant-numeric: tabular-nums;
    }

    .ls-icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border: none;
      border-radius: 5px;
      background: transparent;
      color: var(--ls-text-muted);
      cursor: pointer;
      padding: 0;
      transition: background 120ms ease, color 120ms ease;
    }

    .ls-icon-btn:hover {
      background: var(--ls-glass-subtle);
      color: var(--ls-text);
    }

    .ls-diff-btn {
      width: 100%;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      padding: 8px 10px;
      border-radius: 8px;
      border: 0.5px solid var(--ls-border-subtle);
      background: var(--ls-glass-subtle);
      color: var(--ls-text);
      font-family: inherit;
      font-size: 13px;
      text-align: left;
      cursor: pointer;
      transition: background 120ms ease, border-color 120ms ease;
    }

    .ls-diff-btn:hover {
      background: var(--ls-accent-tint);
      border-color: var(--ls-accent);
    }

    .ls-del {
      color: var(--ls-red);
      text-decoration: line-through;
      text-decoration-thickness: 1.3px;
      background: var(--ls-red-tint);
      padding: 0.5px 4px;
      border-radius: 4px;
      font-weight: 500;
      word-break: break-word;
    }

    .ls-arrow {
      color: var(--ls-text-muted);
      font-size: 12px;
      flex-shrink: 0;
    }

    .ls-ins {
      color: var(--ls-green);
      background: var(--ls-green-tint);
      padding: 0.5px 5px;
      border-radius: 4px;
      font-weight: 600;
      word-break: break-word;
    }

    .ls-remove-tag {
      font-size: 11px;
      font-weight: 600;
      color: var(--ls-red);
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--ls-red-tint);
    }

    .ls-issue-explain {
      margin: 7px 2px 0;
      font-size: 11.5px;
      line-height: 1.4;
      color: var(--ls-text-secondary);
    }

    .ls-issue-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 9px;
      padding-top: 8px;
      border-top: 0.5px solid var(--ls-border-subtle);
    }

    .ls-footer-left {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .ls-quiet-btn {
      border: none;
      background: transparent;
      color: var(--ls-text-secondary);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 500;
      padding: 4px 7px;
      border-radius: 6px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease;
    }

    .ls-quiet-btn:hover {
      background: var(--ls-glass-subtle);
      color: var(--ls-text);
    }

    .ls-accent-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 0.5px solid transparent;
      background: var(--ls-action-fill, var(--ls-accent));
      color: #FFFFFF;
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 8px;
      cursor: pointer;
      transition: filter 120ms ease, transform 120ms ease;
      white-space: nowrap;
    }

    .ls-accent-btn:hover {
      filter: brightness(1.08);
    }

    .ls-accent-btn:active {
      transform: scale(0.97);
    }

    .ls-accent-btn:disabled {
      opacity: 0.5;
      cursor: default;
    }

    .ls-tinted-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 0.5px solid var(--ls-border-subtle);
      background: var(--ls-accent-tint);
      color: var(--ls-accent);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      padding: 4.5px 10px;
      border-radius: 7px;
      cursor: pointer;
      transition: background 120ms ease;
      white-space: nowrap;
    }

    .ls-tinted-btn:hover {
      background: var(--ls-accent-tint-hover);
    }

    .ls-btn-kbd {
      font-size: 10px;
      font-weight: 500;
      opacity: 0.85;
      line-height: 1;
    }

    /* Full In-Page Native Rewrite & Tone Studio Card */
    .ls-studio-card {
      position: fixed;
      z-index: 45;
      pointer-events: auto;
      width: 356px;
      max-width: calc(100vw - 24px);
      max-height: min(520px, calc(100vh - 28px));
      display: flex;
      flex-direction: column;
      border-radius: 14px;
      overflow: hidden;
      color: var(--ls-text);
      animation: lsFadeIn 150ms cubic-bezier(0.18, 0.84, 0.25, 1);
    }

    .ls-studio-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 13px 9px;
      border-bottom: 0.5px solid var(--ls-border-subtle);
    }

    .ls-studio-title-row {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .ls-studio-title {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }

    .ls-tone-badge {
      font-size: 10.5px;
      font-weight: 600;
      color: var(--ls-accent);
      background: var(--ls-accent-tint);
      padding: 2px 7px;
      border-radius: 10px;
      white-space: nowrap;
    }

    .ls-studio-header-right {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .ls-studio-body {
      padding: 11px 13px 13px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }

    /* Score Strip */
    .ls-score-strip {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 9px 11px;
      border-radius: 10px;
      background: var(--ls-glass-subtle);
      border: 0.5px solid var(--ls-border-subtle);
    }

    .ls-score-overall {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-width: 46px;
      padding-right: 10px;
      border-right: 0.5px solid var(--ls-border-subtle);
    }

    .ls-score-num {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
    }

    .ls-score-caption {
      font-size: 9.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--ls-text-muted);
      margin-top: 2px;
    }

    .ls-score-metrics {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .ls-metric {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .ls-metric-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 10.5px;
      color: var(--ls-text-secondary);
    }

    .ls-metric-val {
      font-weight: 600;
      color: var(--ls-text);
      font-variant-numeric: tabular-nums;
    }

    .ls-metric-bar {
      height: 3.5px;
      border-radius: 2px;
      background: var(--ls-border-subtle);
      overflow: hidden;
    }

    .ls-metric-fill {
      height: 100%;
      border-radius: 2px;
    }

    /* Section */
    .ls-section {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .ls-section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .ls-section-label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--ls-text-secondary);
    }

    .ls-unified-diff {
      padding: 9px 10px;
      border-radius: 9px;
      background: var(--ls-glass-subtle);
      border: 0.5px solid var(--ls-border-subtle);
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--ls-text);
      max-height: 106px;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .ls-clean-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 9px;
      background: var(--ls-glass-subtle);
      border: 0.5px solid var(--ls-border-subtle);
      font-size: 12px;
      color: var(--ls-text-secondary);
    }

    /* Segmented Tone Control */
    .ls-segmented {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 2px;
      padding: 2.5px;
      border-radius: 8.5px;
      background: var(--ls-seg-bg);
    }

    .ls-seg-btn {
      border: none;
      background: transparent;
      color: var(--ls-text-secondary);
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      padding: 5px 4px;
      border-radius: 6.5px;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ls-seg-btn.ls-active {
      background: var(--ls-seg-active);
      color: var(--ls-text);
      font-weight: 600;
      box-shadow: var(--ls-seg-shadow);
    }

    .ls-rewrite-box {
      padding: 9px 10px;
      border-radius: 9px;
      background: var(--ls-glass-subtle);
      border: 0.5px solid var(--ls-border-subtle);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .ls-rewrite-text {
      font-size: 12.5px;
      line-height: 1.48;
      color: var(--ls-text);
      max-height: 106px;
      overflow-y: auto;
      word-break: break-word;
      white-space: pre-wrap;
    }

    .ls-rewrite-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 6px;
      border-top: 0.5px solid var(--ls-border-subtle);
    }

    .ls-rewrite-note {
      font-size: 11px;
      color: var(--ls-text-muted);
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Local AI Enhance Row */
    .ls-ai-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 7px 11px;
      border-radius: 9px;
      border: 0.5px solid var(--ls-border);
      background: var(--ls-glass-subtle);
      color: var(--ls-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: background 120ms ease, border-color 120ms ease;
    }

    .ls-ai-btn:hover:not(:disabled) {
      background: var(--ls-accent-tint);
      border-color: var(--ls-accent);
      color: var(--ls-accent);
    }

    .ls-ai-btn:disabled {
      opacity: 0.6;
      cursor: default;
    }

    /* Predictive Typing Capsule */
    .ls-predict-capsule {
      position: fixed;
      z-index: 42;
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 28px;
      max-width: min(380px, calc(100vw - 24px));
      padding: 0 7px 0 10px;
      border-radius: 9px;
      background: var(--ls-glass-bg-elevated);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      backdrop-filter: saturate(180%) blur(20px);
      border: 0.5px solid var(--ls-border);
      box-shadow: inset 0 0.5px 0 var(--ls-specular), var(--ls-shadow-sm);
      color: var(--ls-text);
      font-size: 12.5px;
      cursor: pointer;
      user-select: none;
      animation: lsFadeIn 85ms ease-out;
    }

    .ls-predict-capsule:hover {
      border-color: var(--ls-accent);
    }

    .ls-predict-text {
      display: inline-flex;
      align-items: center;
      gap: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex-shrink: 0;
      max-width: 220px;
    }

    .ls-predict-text .ls-arrow {
      margin: 0 4px;
    }

    .ls-predict-completion {
      display: inline;
      white-space: pre;
      font-variant-numeric: tabular-nums;
    }

    .ls-predict-prefix {
      color: var(--ls-text-muted);
      font-weight: 500;
      font-variant-numeric: tabular-nums;
    }

    .ls-predict-typo {
      color: var(--ls-red);
      text-decoration: line-through;
      font-size: 12px;
      opacity: 0.9;
    }

    .ls-predict-word {
      font-weight: 600;
      color: var(--ls-text);
      font-variant-numeric: tabular-nums;
    }

    .ls-predict-hint {
      font-size: 10.5px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      color: var(--ls-text-secondary);
      background: var(--ls-glass-subtle);
      border: 0.5px solid var(--ls-border-subtle);
      padding: 1.5px 5.5px;
      border-radius: 5px;
      line-height: 1.2;
      white-space: nowrap;
      flex-shrink: 1;
      min-width: 0;
      max-width: 170px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Double-Click Contextual Synonym Bar */
    .ls-synonym-bar {
      position: fixed;
      z-index: 44;
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      flex-wrap: nowrap;
      gap: 4px;
      max-width: calc(100vw - 24px);
      height: 32px;
      padding: 0 5px 0 6px;
      border-radius: 11px;
      background: var(--ls-glass-bg-elevated);
      -webkit-backdrop-filter: saturate(180%) blur(24px);
      backdrop-filter: saturate(180%) blur(24px);
      border: 0.5px solid var(--ls-border);
      box-shadow: inset 0 0.5px 0 var(--ls-specular), var(--ls-shadow-sm);
      color: var(--ls-text);
      user-select: none;
      animation: lsFadeIn 90ms ease-out;
    }

    .ls-synonym-pills {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .ls-synonym-pills::-webkit-scrollbar {
      display: none;
    }

    .ls-synonym-pill {
      border: 0.5px solid transparent;
      background: transparent;
      color: var(--ls-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      line-height: 1;
      height: 22px;
      padding: 0 8px;
      border-radius: 7px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 110ms ease, color 110ms ease, border-color 110ms ease, transform 90ms ease;
    }

    .ls-synonym-pill:hover {
      background: var(--ls-accent-tint);
      color: var(--ls-accent);
      border-color: var(--ls-border-subtle);
    }

    .ls-synonym-pill:active {
      transform: scale(0.97);
    }

    .ls-synonym-sep {
      width: 0.5px;
      height: 14px;
      background: var(--ls-border-subtle);
      flex-shrink: 0;
      margin: 0 1px;
    }

    .ls-synonym-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--ls-text-muted);
      font-family: inherit;
      font-size: 13px;
      line-height: 1;
      cursor: pointer;
      padding: 0;
      flex-shrink: 0;
      transition: background 110ms ease, color 110ms ease;
    }

    .ls-synonym-close:hover {
      background: var(--ls-glass-subtle);
      color: var(--ls-text);
    }

    /* Floating Liquid Glass Selection Quick-Action Bar */
    .ls-quickbar {
      position: fixed;
      z-index: 44;
      pointer-events: auto;
      border-radius: 11px;
      color: var(--ls-text);
      user-select: none;
      animation: lsFadeIn 90ms ease-out;
    }

    .ls-quickbar.ls-quickbar-result {
      width: 332px;
      max-width: calc(100vw - 24px);
      border-radius: 12px;
      padding: 10px 12px;
      user-select: text;
    }

    .ls-quickbar-pill-row {
      display: inline-flex;
      align-items: center;
      flex-wrap: nowrap;
      gap: 3px;
      height: 32px;
      padding: 0 5px 0 6px;
      max-width: calc(100vw - 24px);
    }

    .ls-quickbar-btn {
      border: 0.5px solid transparent;
      background: transparent;
      color: var(--ls-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      line-height: 1;
      height: 22px;
      padding: 0 8px;
      border-radius: 7px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 110ms ease, color 110ms ease, border-color 110ms ease, transform 90ms ease;
    }

    .ls-quickbar-btn:hover {
      background: var(--ls-accent-tint);
      color: var(--ls-accent);
      border-color: var(--ls-border-subtle);
    }

    .ls-quickbar-btn:active {
      transform: scale(0.97);
    }

    .ls-quickbar-loading {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 32px;
      padding: 0 6px 0 10px;
      font-size: 12px;
      font-weight: 500;
      color: var(--ls-text-secondary);
      white-space: nowrap;
    }

    .ls-spinner {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1.5px solid var(--ls-border);
      border-top-color: var(--ls-accent);
      animation: lsSpin 0.72s linear infinite;
      flex-shrink: 0;
    }

    @keyframes lsSpin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .ls-quickbar-result-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 7px;
    }

    .ls-quickbar-result-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      font-size: 11px;
      font-weight: 600;
      color: var(--ls-text-secondary);
    }

    .ls-quickbar-provider {
      font-size: 10px;
      font-weight: 500;
      color: var(--ls-text-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ls-quickbar-result-body {
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--ls-glass-subtle);
      border: 0.5px solid var(--ls-border-subtle);
      font-size: 12.5px;
      line-height: 1.48;
      color: var(--ls-text);
      max-height: 136px;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .ls-quickbar-error {
      padding: 7px 10px;
      border-radius: 8px;
      background: var(--ls-glass-subtle);
      border: 0.5px solid var(--ls-border-subtle);
      font-size: 12px;
      color: var(--ls-text-secondary);
    }

    .ls-quickbar-result-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 9px;
      padding-top: 8px;
      border-top: 0.5px solid var(--ls-border-subtle);
    }

    .ls-quickbar-footer-actions {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    /* 1-Click Undo Toast */
    .ls-undo-toast {
      position: fixed;
      z-index: 50;
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 32px;
      padding: 0 8px 0 11px;
      border-radius: 10px;
      background: var(--ls-glass-bg-elevated);
      -webkit-backdrop-filter: saturate(180%) blur(22px);
      backdrop-filter: saturate(180%) blur(22px);
      border: 0.5px solid var(--ls-border);
      box-shadow: inset 0 0.5px 0 var(--ls-specular), var(--ls-shadow-sm);
      color: var(--ls-text);
      font-size: 12px;
      animation: lsFadeIn 110ms ease-out;
    }

    .ls-undo-msg {
      color: var(--ls-text-secondary);
      white-space: nowrap;
    }

    .ls-undo-btn {
      border: none;
      background: var(--ls-accent-tint);
      color: var(--ls-accent);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 6px;
      cursor: pointer;
    }

    .ls-undo-btn:hover {
      background: var(--ls-accent-tint-hover);
    }
  `;

  function ensureShadowUI() {
    if (hostEl && hostEl.isConnected && shadowRoot) {
      return true;
    }
    const mountTarget = document.documentElement || document.body;
    if (!mountTarget) return false;

    const existing = document.getElementById('lingoswitch-v5-host');
    if (existing) existing.remove();

    hostEl = document.createElement('div');
    hostEl.id = 'lingoswitch-v5-host';
    hostEl.setAttribute('data-lingoswitch-ignore', 'true');
    mountTarget.appendChild(hostEl);

    shadowRoot = hostEl.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = SHADOW_STYLES;
    shadowRoot.appendChild(styleEl);

    rootWrap = document.createElement('div');
    rootWrap.className = 'ls-root';
    shadowRoot.appendChild(rootWrap);

    // Fixed pointer-events-none underline SVG layer
    const overlayLayer = document.createElement('div');
    overlayLayer.className = 'ls-overlay-layer';
    underlineSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    underlineSvg.setAttribute('class', 'ls-underline-svg');
    overlayLayer.appendChild(underlineSvg);
    rootWrap.appendChild(overlayLayer);

    // Discreet Corner Pill
    cornerPillEl = document.createElement('button');
    cornerPillEl.type = 'button';
    cornerPillEl.className = 'ls-corner-pill ls-hidden';
    cornerPillEl.setAttribute('aria-label', 'LingvoSwitch Writing Assistant');
    cornerPillEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    cornerPillEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleStudioCard();
    });
    rootWrap.appendChild(cornerPillEl);

    // Compact Issue Popover Card
    issueCardEl = document.createElement('div');
    issueCardEl.className = 'ls-issue-card ls-glass-surface ls-hidden';
    issueCardEl.setAttribute('role', 'dialog');
    issueCardEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    issueCardEl.addEventListener('mouseenter', () => {
      isPointerInsideIssueCard = true;
      if (hoverCloseTimer) {
        clearTimeout(hoverCloseTimer);
        hoverCloseTimer = null;
      }
    });
    issueCardEl.addEventListener('mouseleave', () => {
      isPointerInsideIssueCard = false;
      scheduleIssueCardClose();
    });
    rootWrap.appendChild(issueCardEl);

    // Full Native Rewrite & Tone Studio Card
    studioCardEl = document.createElement('div');
    studioCardEl.className = 'ls-studio-card ls-glass-surface ls-hidden';
    studioCardEl.setAttribute('role', 'dialog');
    studioCardEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    rootWrap.appendChild(studioCardEl);

    // Inline Predictive Typing Capsule
    predictCapsuleEl = document.createElement('div');
    predictCapsuleEl.className = 'ls-predict-capsule ls-hidden';
    predictCapsuleEl.setAttribute('role', 'status');
    predictCapsuleEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    predictCapsuleEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      acceptActivePrediction();
    });
    rootWrap.appendChild(predictCapsuleEl);

    // Double-Click Contextual Synonym Bar
    synonymBarEl = document.createElement('div');
    synonymBarEl.className = 'ls-synonym-bar ls-glass-surface ls-hidden';
    synonymBarEl.setAttribute('role', 'listbox');
    synonymBarEl.setAttribute('aria-label', 'Contextual synonyms');
    synonymBarEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    rootWrap.appendChild(synonymBarEl);

    // Floating Selection Quick-Action Bar
    quickActionBarEl = document.createElement('div');
    quickActionBarEl.className = 'ls-quickbar ls-glass-surface ls-hidden';
    quickActionBarEl.setAttribute('role', 'dialog');
    quickActionBarEl.setAttribute('aria-label', 'Selection quick actions');
    quickActionBarEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    rootWrap.appendChild(quickActionBarEl);

    // 1-Click Undo Toast
    undoToastEl = document.createElement('div');
    undoToastEl.className = 'ls-undo-toast ls-hidden';
    undoToastEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    undoToastEl.addEventListener('mouseenter', () => {
      if (undoTimer) {
        clearTimeout(undoTimer);
        undoTimer = null;
      }
    });
    undoToastEl.addEventListener('mouseleave', () => {
      scheduleUndoToastDismiss();
    });
    rootWrap.appendChild(undoToastEl);

    updateAdaptiveTheme(activeEl);
    return true;
  }

  // =========================================================================
  // Editable Element Discovery & Safety Filtering (with Open Shadow DOM Support)
  // =========================================================================
  function getEventDeepTarget(e) {
    if (!e) return null;
    try {
      if (typeof e.composedPath === 'function') {
        const path = e.composedPath();
        if (path && path.length > 0) {
          return path[0];
        }
      }
    } catch (_) {}
    return e.target || null;
  }

  function getDeepActiveElement(root) {
    let cur = (root || document).activeElement;
    let guard = 0;
    while (cur && cur.shadowRoot && cur.shadowRoot.activeElement && guard < 16) {
      if (cur.shadowRoot.activeElement === cur) break;
      cur = cur.shadowRoot.activeElement;
      guard += 1;
    }
    return cur || null;
  }

  function isProtectedQuotedOrNonEditableNode(node, root) {
    if (!node || node.nodeType !== 1) return false;
    if (root && node === root) return false;

    const ceAttr = node.getAttribute ? node.getAttribute('contenteditable') : null;
    if (typeof ceAttr === 'string' && ceAttr.trim().toLowerCase() === 'false') {
      return true;
    }
    if (root && root.isContentEditable && node.isContentEditable === false) {
      return true;
    }

    const tag = (node.tagName || '').toUpperCase();
    if (tag === 'BLOCKQUOTE') return true;

    const role = node.getAttribute ? (node.getAttribute('role') || '').trim().toLowerCase() : '';
    if (role === 'blockquote') return true;

    if (
      node.hidden === true ||
      (node.getAttribute &&
        (node.getAttribute('aria-readonly') === 'true' ||
          node.getAttribute('data-cke-ignore-events') === 'true'))
    ) {
      return true;
    }

    if (typeof node.matches === 'function') {
      try {
        if (node.matches(PROTECTED_QUOTED_SELECTOR)) {
          return true;
        }
      } catch (_) {}
    }

    return false;
  }

  function isProtectedInlineMediaOrChipNode(node, root) {
    if (!node || node.nodeType !== 1) return false;
    if (root && node === root) return false;

    const tag = (node.tagName || '').toUpperCase();
    if (PROTECTED_MEDIA_TAGS.has(tag)) {
      return true;
    }

    if (typeof node.matches === 'function') {
      try {
        if (node.matches(PROTECTED_CHIP_SELECTOR)) {
          return true;
        }
      } catch (_) {}
    }

    return false;
  }

  function hasRichInlineAncestor(node, root) {
    let cur = node && node.nodeType === 1 ? node : node && node.parentNode;
    while (cur && cur !== root) {
      if (cur.nodeType === 1 && RICH_INLINE_TAGS.has((cur.tagName || '').toUpperCase())) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function isNodeInsideProtectedSubtree(node, root) {
    if (!node || !root) return false;
    let cur = node.nodeType === 1 ? node : node.parentNode;
    while (cur && cur !== root) {
      if (
        cur.nodeType === 1 &&
        (isProtectedQuotedOrNonEditableNode(cur, root) ||
          isProtectedInlineMediaOrChipNode(cur, root))
      ) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function resolveEditableTarget(node) {
    if (!node) return null;
    let el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return null;
    if (shadowRoot && typeof el.getRootNode === 'function' && el.getRootNode() === shadowRoot) {
      return null;
    }
    if (el.closest && el.closest('#lingoswitch-v5-host')) return null;

    const tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') {
      return isEligibleEditable(el) ? el : null;
    }

    // Walk up to the outermost contenteditable / role="textbox" root
    let candidate = null;
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body && cur !== document.documentElement) {
      const ce = cur.getAttribute('contenteditable');
      const ceLower = typeof ce === 'string' ? ce.trim().toLowerCase() : null;
      const role = cur.getAttribute('role');
      const isEditableRootAttr =
        ceLower === '' ||
        ceLower === 'true' ||
        ceLower === 'plaintext-only' ||
        (role === 'textbox' && cur.isContentEditable);

      if (!candidate) {
        if (ceLower === 'false') {
          return null;
        }
        const isNestedInsideEditable = Boolean(cur.parentElement && cur.parentElement.isContentEditable);
        if ((!isEditableRootAttr || isNestedInsideEditable) && isProtectedQuotedOrNonEditableNode(cur, null)) {
          return null;
        }
      }

      if (isEditableRootAttr) {
        candidate = cur;
      } else if (candidate) {
        // Reached non-contenteditable wrapper above the editable root
        break;
      }
      cur = cur.parentElement;
    }

    if (!candidate && el.isContentEditable) {
      candidate = el;
    }

    return candidate && isEligibleEditable(candidate) ? candidate : null;
  }

  function normalizeInputMetaText(raw) {
    if (!raw) return '';
    return String(raw)
      .replace(ACRONYM_BOUNDARY_RE, '$1 $2')
      .replace(CAMEL_BOUNDARY_RE, '$1 $2')
      .replace(META_SEPARATORS_RE, ' ')
      .trim()
      .toLowerCase();
  }

  function collectAssociatedInputLabels(el) {
    const directLabels = [];
    if (el.labels && el.labels.length > 0) {
      for (let i = 0; i < el.labels.length; i += 1) {
        const txt = (el.labels[i].textContent || '').trim();
        if (txt && txt.length <= 80 && !txt.includes('\n')) {
          directLabels.push(txt);
        }
      }
    }

    const rootNode = typeof el.getRootNode === 'function' ? el.getRootNode() : document;
    const labelledBy = (el.getAttribute('aria-labelledby') || '').trim();
    if (labelledBy) {
      const ids = labelledBy.split(WHITESPACE_RE);
      for (let i = 0; i < ids.length; i += 1) {
        const id = ids[i];
        if (!id) continue;
        const refEl =
          (rootNode && typeof rootNode.getElementById === 'function'
            ? rootNode.getElementById(id)
            : null) || document.getElementById(id);
        const txt = refEl ? (refEl.textContent || '').trim() : '';
        if (txt && txt.length <= 80 && !txt.includes('\n')) {
          directLabels.push(txt);
        }
      }
    }

    const describedBySet = new Set(
      (el.getAttribute('aria-describedby') || '')
        .trim()
        .split(WHITESPACE_RE)
        .filter(Boolean)
    );

    // Tight single-input wrapper sibling floating label (e.g. Stripe / Shop Pay modals)
    // Strictly concise (<= 32 chars, <= 4 words) and excludes hint/help/error/describedby text.
    const siblingLabels = [];
    const parent = el.parentElement;
    if (parent && parent.children && parent.children.length >= 2 && parent.children.length <= 4) {
      let inputCount = 0;
      const candidates = [];
      let seenTarget = false;
      for (let i = 0; i < parent.children.length; i += 1) {
        const child = parent.children[i];
        if (child === el) {
          seenTarget = true;
          inputCount += 1;
          if (inputCount > 1) break;
          continue;
        }
        const cTag = child.tagName;
        if (cTag === 'INPUT' || cTag === 'TEXTAREA' || cTag === 'SELECT') {
          inputCount += 1;
          if (inputCount > 1) break;
          continue;
        }
        if (cTag === 'LABEL' || cTag === 'SPAN' || cTag === 'DIV') {
          const childId = (child.getAttribute('id') || '').trim();
          if (childId && describedBySet.has(childId)) continue;
          const childRole = (child.getAttribute('role') || '').trim().toLowerCase();
          if (childRole === 'alert' || childRole === 'status' || childRole === 'note') continue;
          const childClass = typeof child.className === 'string' ? child.className : '';
          if (childClass && HELPER_SIBLING_META_RE.test(normalizeInputMetaText(childClass))) {
            continue;
          }
          // For trailing non-<label> siblings (typically helper/hint lines under inputs), skip unless <LABEL>
          if (seenTarget && cTag !== 'LABEL') continue;
          const txt = (child.textContent || '').trim();
          if (txt && txt.length <= 32 && !txt.includes('\n')) {
            const wordCount = txt.split(WHITESPACE_RE).filter(Boolean).length;
            if (wordCount >= 1 && wordCount <= 4) {
              candidates.push(txt);
            }
          }
        }
      }
      if (inputCount === 1 && candidates.length > 0) {
        for (let i = 0; i < candidates.length; i += 1) {
          siblingLabels.push(candidates[i]);
        }
      }
    }

    return { directLabels, siblingLabels };
  }

  function isEmailOrNonProseInput(el) {
    if (!el || el.nodeType !== 1) {
      return false;
    }

    const tag = el.tagName;
    const isNativeInput = tag === 'INPUT';
    const isTextarea = tag === 'TEXTAREA';
    const isEditableDiv = !isNativeInput && !isTextarea && Boolean(el.isContentEditable);
    if (!isNativeInput && !isTextarea && !isEditableDiv) {
      return false;
    }

    const autocomplete = (el.getAttribute('autocomplete') || '').trim().toLowerCase();
    if (autocomplete && NON_PROSE_AUTOCOMPLETE_RE.test(autocomplete)) {
      return true;
    }

    const inputMode = (el.getAttribute('inputmode') || '').trim().toLowerCase();
    if (
      inputMode === 'email' ||
      inputMode === 'url' ||
      inputMode === 'tel' ||
      inputMode === 'numeric' ||
      inputMode === 'decimal'
    ) {
      return true;
    }

    const ariaLabel = (el.getAttribute('aria-label') || '').trim();
    const placeholder = (
      el.getAttribute('placeholder') ||
      el.getAttribute('data-placeholder') ||
      ''
    ).trim();
    const titleAttr = (el.getAttribute('title') || '').trim();
    const nameAttr = (el.getAttribute('name') || '').trim();
    const idAttr = (el.getAttribute('id') || '').trim();

    if (!isNativeInput) {
      // Recipient / email field checks for <textarea> and single-line contenteditable
      // (e.g. Outlook Web <div contenteditable="true" aria-label="To"> or <textarea name="to" aria-label="To">)
      const { directLabels } = collectAssociatedInputLabels(el);
      const nonInputFields = [ariaLabel, placeholder, titleAttr, nameAttr, ...directLabels];
      for (let i = 0; i < nonInputFields.length; i += 1) {
        const raw = nonInputFields[i];
        if (!raw) continue;
        const norm = normalizeInputMetaText(raw);
        if (norm && EXPLICIT_PROSE_OVERRIDE_RE.test(norm)) {
          return false;
        }
      }

      if (placeholder && EMAIL_SHAPED_PLACEHOLDER_RE.test(placeholder)) {
        return true;
      }

      const isSingleLineCE =
        isTextarea ||
        el.getAttribute('aria-multiline') === 'false' ||
        (() => {
          const rect = el.getBoundingClientRect();
          return rect.height > 0 && rect.height <= 56 && el.getAttribute('role') !== 'document';
        })();

      if (isSingleLineCE) {
        for (let i = 0; i < nonInputFields.length; i += 1) {
          const raw = nonInputFields[i];
          if (!raw) continue;
          const norm = normalizeInputMetaText(raw);
          if (RECIPIENT_HEADER_EXACT_RE.test(raw.trim()) || (norm && NON_PROSE_RECIPIENT_EMAIL_RE.test(norm))) {
            return true;
          }
        }
      }
      return false;
    }

    const type = (el.getAttribute('type') || '').trim().toLowerCase();
    if (NON_PROSE_INPUT_TYPES.has(type)) {
      return true;
    }

    const { directLabels, siblingLabels } = collectAssociatedInputLabels(el);
    const primaryFields = [ariaLabel, placeholder, titleAttr, nameAttr, idAttr, ...directLabels];
    const normalizedPrimary = [];
    let hasGenericProseSignal = false;

    for (let i = 0; i < primaryFields.length; i += 1) {
      const raw = primaryFields[i];
      if (!raw) continue;
      const norm = normalizeInputMetaText(raw);
      if (!norm) continue;
      // Explicit unambiguous prose overrides (e.g. "Email subject", "Search mail", name="subjectbox")
      if (EXPLICIT_PROSE_OVERRIDE_RE.test(norm)) {
        return false;
      }
      if (ZERO_FP_PROSE_INPUT_RE.test(norm)) {
        hasGenericProseSignal = true;
      }
      normalizedPrimary.push({ raw, norm });
    }

    // Explicit email / recipient / non-prose attributes take precedence over generic prose words
    // (catches name="comment_email", id="compose_to", name="message_recipients", placeholder="Search or enter email")
    for (let i = 0; i < normalizedPrimary.length; i += 1) {
      const { raw, norm } = normalizedPrimary[i];
      if (NON_PROSE_FIELD_META_RE.test(norm) || RECIPIENT_HEADER_EXACT_RE.test(raw.trim())) {
        return true;
      }
    }

    if (placeholder && EMAIL_SHAPED_PLACEHOLDER_RE.test(placeholder)) {
      return true;
    }

    if (hasGenericProseSignal) {
      return false;
    }

    if (siblingLabels.length > 0) {
      let hitShortProseLabel = false;
      const normalizedSiblings = [];
      for (let i = 0; i < siblingLabels.length; i += 1) {
        const raw = siblingLabels[i];
        const norm = normalizeInputMetaText(raw);
        if (!norm) continue;
        const wordCount = norm.split(WHITESPACE_RE).filter(Boolean).length;
        if (wordCount <= 3 && ZERO_FP_PROSE_INPUT_RE.test(norm)) {
          hitShortProseLabel = true;
          break;
        }
        normalizedSiblings.push({ raw, norm });
      }
      if (!hitShortProseLabel) {
        for (let i = 0; i < normalizedSiblings.length; i += 1) {
          const { raw, norm } = normalizedSiblings[i];
          if (
            !ZERO_FP_PROSE_INPUT_RE.test(norm) &&
            (NON_PROSE_FIELD_META_RE.test(norm) || RECIPIENT_HEADER_EXACT_RE.test(raw.trim()))
          ) {
            return true;
          }
        }
      }
    }

    const currentValue = typeof el.value === 'string' ? el.value.trim() : '';
    if (currentValue && !currentValue.includes('\n') && !currentValue.includes('\r')) {
      if (!WHITESPACE_RE.test(currentValue)) {
        if (
          (currentValue.includes('@') && !currentValue.startsWith('@')) ||
          currentValue.includes('://') ||
          URL_PREFIX_RE.test(currentValue)
        ) {
          return true;
        }
      } else if (EMAIL_LIST_VALUE_RE.test(currentValue)) {
        return true;
      }
    }

    return false;
  }

  function isEligibleEditable(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return false;
    if (shadowRoot && typeof el.getRootNode === 'function' && el.getRootNode() === shadowRoot) {
      return false;
    }
    if (el.closest && el.closest('#lingoswitch-v5-host')) return false;
    if (el.closest && el.closest(CODE_EDITOR_SELECTOR)) return false;

    if (el.disabled || el.readOnly || el.getAttribute('aria-readonly') === 'true') {
      return false;
    }

    const tag = el.tagName;
    if (tag === 'INPUT') {
      const type = (el.getAttribute('type') || '').trim().toLowerCase();
      if (!ALLOWED_INPUT_TYPES.has(type)) return false;
      if (isEmailOrNonProseInput(el)) return false;

      const maxLen = parseInt(el.getAttribute('maxlength') || '-1', 10);
      if (maxLen > 0 && maxLen <= 4) return false;
    } else if (tag === 'TEXTAREA') {
      if (isEmailOrNonProseInput(el)) return false;
    } else if (el.isContentEditable) {
      if (isEmailOrNonProseInput(el)) return false;
    } else {
      return false;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width < 90 || rect.height < 18) return false;

    return true;
  }

  function isFormControl(el) {
    return Boolean(el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT'));
  }

  // =========================================================================
  // ContentEditable UTF-16 Offset Map & Caret Extraction (Zero DOM Mutation)
  // =========================================================================
  const INVISIBLE_EDITOR_FILLERS_RE = /[\u200B\uFEFF\u2060]/g;

  function isInvisibleFillerCode(code) {
    return code === 0x200b || code === 0xfeff || code === 0x2060;
  }

  function stripInvisibleEditorFillers(text) {
    if (!text) return '';
    return String(text).replace(INVISIBLE_EDITOR_FILLERS_RE, '');
  }

  function normalizeEditorText(text) {
    if (!text) return '';
    return String(text)
      .replace(/\r\n?/g, '\n')
      .replace(INVISIBLE_EDITOR_FILLERS_RE, '')
      .replace(/\u00a0/g, ' ');
  }

  function normalizeTypographyForMatch(text) {
    return normalizeEditorText(text)
      .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
      .replace(/[\u201C\u201D\u201E\u201F]/g, '"');
  }

  function childIndexOf(node) {
    if (!node || !node.parentNode) return -1;
    let idx = 0;
    let sib = node.previousSibling;
    while (sib) {
      idx += 1;
      sib = sib.previousSibling;
    }
    return idx;
  }

  function cleanOffsetToDomOffset(seg, localCleanOffset) {
    const rawLen = seg && seg.node && seg.node.nodeValue ? seg.node.nodeValue.length : 0;
    if (!seg || !seg.domOffsets) {
      return Math.max(0, Math.min(rawLen, localCleanOffset));
    }
    const offsets = seg.domOffsets;
    if (!offsets.length) return 0;
    if (localCleanOffset <= 0) return offsets[0];
    if (localCleanOffset >= offsets.length) {
      return Math.min(rawLen, offsets[offsets.length - 1] + 1);
    }
    return offsets[localCleanOffset];
  }

  function domOffsetToCleanOffset(seg, rawDomOffset) {
    if (!seg) return 0;
    const cleanLen = Math.max(0, seg.end - seg.start);
    if (!seg.domOffsets) {
      return Math.max(0, Math.min(cleanLen, rawDomOffset));
    }
    const offsets = seg.domOffsets;
    let count = 0;
    while (count < offsets.length && offsets[count] < rawDomOffset) {
      count += 1;
    }
    return count;
  }

  function isTrailingPlaceholderBr(brNode) {
    const parent = brNode.parentNode;
    if (!parent || parent.nodeType !== 1) return false;
    if (!BLOCK_TAGS.has(parent.tagName)) return false;
    if (brNode.nextSibling) return false;
    // If parent has previous non-BR visible content, this BR is a browser caret sentinel.
    let sib = brNode.previousSibling;
    while (sib) {
      if (sib.nodeType === 3 && sib.nodeValue && stripInvisibleEditorFillers(sib.nodeValue).length > 0) {
        return true;
      }
      if (sib.nodeType === 1 && sib.tagName !== 'BR') return true;
      sib = sib.previousSibling;
    }
    return false;
  }

  function buildContentEditableMap(root) {
    const segments = [];
    let fullText = '';
    let hasProtectedSubtree = false;
    let hasRichFormatting = false;
    let currentIslandId = 0;
    let lastEmittedIslandId = -1;
    let currentBlockId = 0;
    let pendingPostBlockBreak = false;
    let pendingPostBlockNode = null;

    function emitBlockNewline(anchorNode, isPostBlock) {
      const start = fullText.length;
      fullText += '\n';
      segments.push({
        kind: 'block',
        node: anchorNode,
        start,
        end: fullText.length,
        domOffsets: null,
        islandId: currentIslandId,
        blockId: currentBlockId,
        isPostBlock: Boolean(isPostBlock),
        isIslandSeparator: lastEmittedIslandId !== -1 && lastEmittedIslandId !== currentIslandId
      });
      currentBlockId += 1;
    }

    function walk(node) {
      if (!node) return;
      if (node.nodeType === 3) {
        const val = node.nodeValue || '';
        if (val.length > 0) {
          let hasFiller = false;
          for (let i = 0; i < val.length; i += 1) {
            if (isInvisibleFillerCode(val.charCodeAt(i))) {
              hasFiller = true;
              break;
            }
          }
          if (!hasFiller) {
            if (
              pendingPostBlockBreak &&
              fullText.length > 0 &&
              !fullText.endsWith('\n') &&
              !val.startsWith('\n')
            ) {
              emitBlockNewline(pendingPostBlockNode || node, true);
            }
            pendingPostBlockBreak = false;
            pendingPostBlockNode = null;

            const start = fullText.length;
            fullText += val;
            segments.push({
              kind: 'text',
              node,
              start,
              end: fullText.length,
              domOffsets: null,
              islandId: currentIslandId,
              blockId: currentBlockId
            });
            lastEmittedIslandId = currentIslandId;
            if (val.includes('\n')) {
              for (let i = 0; i < val.length; i += 1) {
                if (val.charCodeAt(i) === 10) currentBlockId += 1;
              }
            }
          } else {
            let clean = '';
            const domOffsets = [];
            for (let i = 0; i < val.length; i += 1) {
              if (!isInvisibleFillerCode(val.charCodeAt(i))) {
                clean += val.charAt(i);
                domOffsets.push(i);
              }
            }
            if (clean.length > 0) {
              if (
                pendingPostBlockBreak &&
                fullText.length > 0 &&
                !fullText.endsWith('\n') &&
                !clean.startsWith('\n')
              ) {
                emitBlockNewline(pendingPostBlockNode || node, true);
              }
              pendingPostBlockBreak = false;
              pendingPostBlockNode = null;

              const start = fullText.length;
              fullText += clean;
              segments.push({
                kind: 'text',
                node,
                start,
                end: fullText.length,
                domOffsets,
                islandId: currentIslandId,
                blockId: currentBlockId
              });
              lastEmittedIslandId = currentIslandId;
              if (clean.includes('\n')) {
                for (let i = 0; i < clean.length; i += 1) {
                  if (clean.charCodeAt(i) === 10) currentBlockId += 1;
                }
              }
            }
          }
        }
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = (node.tagName || '').toUpperCase();
      if (SKIP_TAGS.has(tag)) return;
      if (node.getAttribute && node.getAttribute('data-lingoswitch-ignore') === 'true') return;
      if (node !== root) {
        const isMediaOrChip = isProtectedInlineMediaOrChipNode(node, root);
        const isProtected = isMediaOrChip || isProtectedQuotedOrNonEditableNode(node, root);
        if (isMediaOrChip || RICH_FORMATTING_TAGS.has(tag)) {
          hasRichFormatting = true;
        }
        if (isProtected) {
          hasProtectedSubtree = true;
          currentIslandId += 1;
          if (tag === 'HR' && fullText.length > 0 && !fullText.endsWith('\n')) {
            pendingPostBlockBreak = true;
            pendingPostBlockNode = node;
          }
          return;
        }
      }

      if (tag === 'BR') {
        if (!isTrailingPlaceholderBr(node)) {
          pendingPostBlockBreak = false;
          pendingPostBlockNode = null;
          const start = fullText.length;
          fullText += '\n';
          segments.push({
            kind: 'br',
            node,
            start,
            end: fullText.length,
            domOffsets: null,
            islandId: currentIslandId,
            blockId: currentBlockId
          });
          lastEmittedIslandId = currentIslandId;
          currentBlockId += 1;
        }
        return;
      }

      const isBlock = node !== root && BLOCK_TAGS.has(tag);
      if (isBlock) {
        if (fullText.length > 0 && !fullText.endsWith('\n')) {
          emitBlockNewline(node, false);
        }
        pendingPostBlockBreak = false;
        pendingPostBlockNode = null;
      }

      const startLen = fullText.length;
      const children = node.childNodes;
      for (let i = 0; i < children.length; i += 1) {
        walk(children[i]);
      }

      if (isBlock && fullText.length > startLen && !fullText.endsWith('\n')) {
        pendingPostBlockBreak = true;
        pendingPostBlockNode = node;
      }
    }

    walk(root);
    return { fullText, segments, root, hasProtectedSubtree, hasRichFormatting };
  }

  function getEditableIslands(map) {
    if (!map || !map.segments || !map.segments.length) return [];
    const islands = [];
    let current = null;
    for (let i = 0; i < map.segments.length; i += 1) {
      const seg = map.segments[i];
      if (seg.isIslandSeparator) continue;
      if (!current || current.islandId !== seg.islandId) {
        current = { islandId: seg.islandId, start: seg.start, end: seg.end };
        islands.push(current);
      } else {
        current.end = seg.end;
      }
    }
    return islands;
  }

  function domPointForOffset(map, targetOffset, bias) {
    if (!map) return null;
    const segs = map.segments || [];
    const pos = Math.max(0, Math.min(map.fullText.length, Number(targetOffset) || 0));

    if (!segs.length) {
      if (bias === 'collapsed' && map.root && !map.hasProtectedSubtree) {
        return { container: map.root, offset: 0, islandId: 0 };
      }
      return null;
    }

    let prevSeg = null;
    let nextSeg = null;
    for (let i = 0; i < segs.length; i += 1) {
      const seg = segs[i];
      if (seg.kind === 'text' && seg.start < pos && pos < seg.end) {
        return {
          container: seg.node,
          offset: cleanOffsetToDomOffset(seg, pos - seg.start),
          islandId: seg.islandId
        };
      }
      if (seg.end === pos) {
        prevSeg = seg;
      }
      if (seg.start === pos && !nextSeg) {
        nextSeg = seg;
      }
    }

    function startOfSeg(seg, fallbackPrev) {
      if (!seg) return null;
      if (seg.kind === 'text') {
        return { container: seg.node, offset: cleanOffsetToDomOffset(seg, 0), islandId: seg.islandId };
      }
      if (seg.kind === 'br') {
        const idx = childIndexOf(seg.node);
        if (idx >= 0 && seg.node.parentNode) {
          return { container: seg.node.parentNode, offset: idx, islandId: seg.islandId };
        }
      }
      if (seg.kind === 'block') {
        if (fallbackPrev && fallbackPrev.kind === 'text' && fallbackPrev.islandId === seg.islandId) {
          return {
            container: fallbackPrev.node,
            offset: cleanOffsetToDomOffset(fallbackPrev, fallbackPrev.end - fallbackPrev.start),
            islandId: seg.islandId
          };
        }
        if (!seg.isIslandSeparator) {
          const idx = childIndexOf(seg.node);
          if (idx >= 0 && seg.node.parentNode) {
            return {
              container: seg.node.parentNode,
              offset: seg.isPostBlock ? idx + 1 : idx,
              islandId: seg.islandId
            };
          }
        }
        return { container: seg.node, offset: 0, islandId: seg.islandId };
      }
      return null;
    }

    function endOfSeg(seg, fallbackNext) {
      if (!seg) return null;
      if (seg.kind === 'text') {
        return {
          container: seg.node,
          offset: cleanOffsetToDomOffset(seg, seg.end - seg.start),
          islandId: seg.islandId
        };
      }
      if (seg.kind === 'br') {
        const idx = childIndexOf(seg.node);
        if (idx >= 0 && seg.node.parentNode) {
          return { container: seg.node.parentNode, offset: idx + 1, islandId: seg.islandId };
        }
      }
      if (seg.kind === 'block') {
        if (fallbackNext && fallbackNext.kind === 'text' && fallbackNext.islandId === seg.islandId) {
          return {
            container: fallbackNext.node,
            offset: cleanOffsetToDomOffset(fallbackNext, 0),
            islandId: seg.islandId
          };
        }
        if (seg.isPostBlock) {
          const idx = childIndexOf(seg.node);
          if (idx >= 0 && seg.node.parentNode) {
            return { container: seg.node.parentNode, offset: idx + 1, islandId: seg.islandId };
          }
        }
        return { container: seg.node, offset: 0, islandId: seg.islandId };
      }
      return null;
    }

    if (bias === 'collapsed') {
      if (prevSeg && prevSeg.kind === 'text' && (!nextSeg || nextSeg.kind !== 'text')) {
        return endOfSeg(prevSeg, nextSeg);
      }
      if (nextSeg && nextSeg.kind === 'text') {
        return startOfSeg(nextSeg, prevSeg);
      }
      if (prevSeg && prevSeg.kind === 'text') {
        return endOfSeg(prevSeg, nextSeg);
      }
      if (prevSeg) {
        return endOfSeg(prevSeg, nextSeg);
      }
      if (nextSeg) {
        return startOfSeg(nextSeg, prevSeg);
      }
    } else if (bias === 'start') {
      if (nextSeg) return startOfSeg(nextSeg, prevSeg);
      if (prevSeg) return endOfSeg(prevSeg, nextSeg);
    } else {
      if (prevSeg) return endOfSeg(prevSeg, nextSeg);
      if (nextSeg) return startOfSeg(nextSeg, prevSeg);
    }

    // Fallback to nearest boundary segment if offset fell outside tracked boundaries
    const lastSeg = segs[segs.length - 1];
    return pos <= segs[0].start ? startOfSeg(segs[0], null) : endOfSeg(lastSeg, null);
  }

  function rangeFromOffsets(map, start, end) {
    if (!map || typeof start !== 'number' || typeof end !== 'number' || end < start) return null;
    const clampedStart = Math.max(0, Math.min(map.fullText.length, start));
    const clampedEnd = Math.max(clampedStart, Math.min(map.fullText.length, end));

    if (clampedStart === clampedEnd) {
      const pt = domPointForOffset(map, clampedStart, 'collapsed');
      if (!pt || !pt.container) return null;
      try {
        const range = document.createRange();
        range.setStart(pt.container, pt.offset);
        range.collapse(true);
        return range;
      } catch (_) {
        return null;
      }
    }

    if (!map.segments || !map.segments.length) return null;
    const startPt = domPointForOffset(map, clampedStart, 'start');
    const endPt = domPointForOffset(map, clampedEnd, 'end');
    if (!startPt || !endPt || !startPt.container || !endPt.container) return null;

    if (map.hasProtectedSubtree) {
      if (startPt.islandId !== endPt.islandId) {
        return null;
      }
      for (let i = 0; i < map.segments.length; i += 1) {
        const seg = map.segments[i];
        if (seg.end <= clampedStart) continue;
        if (seg.start >= clampedEnd) break;
        if (seg.isIslandSeparator || seg.islandId !== startPt.islandId) {
          return null;
        }
      }
    }

    try {
      const range = document.createRange();
      range.setStart(startPt.container, startPt.offset);
      range.setEnd(endPt.container, endPt.offset);
      return range;
    } catch (_) {
      return null;
    }
  }

  function isOffsetRangeInsideSingleBlockAndIsland(map, start, end) {
    if (!map || !map.segments || !map.segments.length) return false;
    const s = Math.max(0, Math.min(map.fullText.length, start));
    const e = Math.max(s, Math.min(map.fullText.length, end));
    if (s === e) {
      const pt = domPointForOffset(map, s, 'collapsed');
      return Boolean(pt && pt.container);
    }
    let expectedBlockId = null;
    let expectedIslandId = null;
    let matchedAny = false;
    for (let i = 0; i < map.segments.length; i += 1) {
      const seg = map.segments[i];
      if (seg.end <= s) continue;
      if (seg.start >= e) break;
      if (seg.kind !== 'text' || seg.isIslandSeparator) {
        return false;
      }
      if (expectedBlockId === null) {
        expectedBlockId = seg.blockId;
        expectedIslandId = seg.islandId;
      } else if (seg.blockId !== expectedBlockId || seg.islandId !== expectedIslandId) {
        return false;
      }
      matchedAny = true;
    }
    return matchedAny;
  }

  function getEditorText(el) {
    if (!el) return '';
    if (isFormControl(el)) return el.value || '';
    return buildContentEditableMap(el).fullText;
  }

  function getCaretInfo(el) {
    if (!el) return null;
    if (isFormControl(el)) {
      const start = typeof el.selectionStart === 'number' ? el.selectionStart : -1;
      const end = typeof el.selectionEnd === 'number' ? el.selectionEnd : -1;
      if (start < 0 || start !== end) return null;
      return { offset: start, text: el.value || '' };
    }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
    const anchorNode = sel.anchorNode;
    if (!anchorNode || !el.contains(anchorNode)) return null;
    if (isNodeInsideProtectedSubtree(anchorNode, el)) return null;

    const map = buildContentEditableMap(el);
    if (anchorNode.nodeType === 3) {
      for (let i = 0; i < map.segments.length; i += 1) {
        const seg = map.segments[i];
        if (seg.kind === 'text' && seg.node === anchorNode) {
          const cleanOffset = domOffsetToCleanOffset(seg, sel.anchorOffset);
          return { offset: seg.start + cleanOffset, text: map.fullText };
        }
      }
    }

    // Element-anchored (or pure-filler text node) selection: measure text before the caret.
    try {
      const caretRange = sel.getRangeAt(0);
      let offset = 0;
      for (let i = 0; i < map.segments.length; i += 1) {
        const seg = map.segments[i];
        const segRange = document.createRange();
        if (seg.kind === 'text') {
          segRange.selectNodeContents(seg.node);
          if (caretRange.compareBoundaryPoints(Range.END_TO_END, segRange) >= 0) {
            offset = seg.end;
          } else {
            break;
          }
        } else if (seg.kind === 'br') {
          segRange.selectNode(seg.node);
          if (caretRange.compareBoundaryPoints(Range.END_TO_END, segRange) >= 0) {
            offset = seg.end;
          } else {
            break;
          }
        } else if (seg.kind === 'block') {
          segRange.setStart(seg.node, 0);
          segRange.collapse(true);
          if (caretRange.compareBoundaryPoints(Range.START_TO_START, segRange) >= 0) {
            offset = seg.end;
          } else {
            break;
          }
        }
      }
      return { offset, text: map.fullText };
    } catch (_) {
      return { offset: map.fullText.length, text: map.fullText };
    }
  }

  function offsetFromDomPoint(map, container, domOffset) {
    if (!map || !container) return -1;
    if (container.nodeType === 3) {
      for (let i = 0; i < map.segments.length; i += 1) {
        const seg = map.segments[i];
        if (seg.kind === 'text' && seg.node === container) {
          const cleanOffset = domOffsetToCleanOffset(seg, domOffset);
          return seg.start + cleanOffset;
        }
      }
    }

    try {
      const probe = document.createRange();
      if (container.nodeType === 3) {
        const rawLen = container.nodeValue ? container.nodeValue.length : 0;
        probe.setStart(container, Math.max(0, Math.min(rawLen, domOffset)));
      } else {
        const childCount = container.childNodes ? container.childNodes.length : 0;
        probe.setStart(container, Math.max(0, Math.min(childCount, domOffset)));
      }
      probe.collapse(true);

      let offset = 0;
      for (let i = 0; i < map.segments.length; i += 1) {
        const seg = map.segments[i];
        const segRange = document.createRange();
        if (seg.kind === 'text') {
          segRange.selectNodeContents(seg.node);
        } else if (seg.kind === 'br') {
          segRange.selectNode(seg.node);
        } else if (seg.kind === 'block') {
          segRange.setStart(seg.node, 0);
          segRange.collapse(true);
          if (probe.compareBoundaryPoints(Range.START_TO_START, segRange) >= 0) {
            offset = seg.end;
            continue;
          }
          break;
        } else {
          continue;
        }

        const cmpStart = probe.compareBoundaryPoints(Range.START_TO_END, segRange);
        if (cmpStart < 0) {
          break;
        }
        if (cmpStart === 0) {
          offset = seg.start;
          break;
        }
        const cmpEnd = probe.compareBoundaryPoints(Range.END_TO_END, segRange);
        if (cmpEnd >= 0) {
          offset = seg.end;
        } else {
          offset = seg.start;
          break;
        }
      }
      return offset;
    } catch (_) {
      return -1;
    }
  }

  function getSelectedRangeInfo(el) {
    if (!el || !el.isConnected) return null;

    if (isFormControl(el)) {
      const text = el.value || '';
      const rawStart = typeof el.selectionStart === 'number' ? el.selectionStart : -1;
      const rawEnd = typeof el.selectionEnd === 'number' ? el.selectionEnd : -1;
      if (rawStart < 0 || rawEnd <= rawStart) return null;
      let start = rawStart;
      let end = rawEnd;
      while (start < end && /\s/.test(text.charAt(start))) start += 1;
      while (end > start && /\s/.test(text.charAt(end - 1))) end -= 1;
      if (end <= start) return null;
      return {
        start,
        end,
        word: text.slice(start, end),
        text,
        range: null
      };
    }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    const selRange = sel.getRangeAt(0);
    if (!el.contains(selRange.startContainer) || !el.contains(selRange.endContainer)) return null;
    if (
      isNodeInsideProtectedSubtree(selRange.startContainer, el) ||
      isNodeInsideProtectedSubtree(selRange.endContainer, el)
    ) {
      return null;
    }

    const map = buildContentEditableMap(el);
    if (!map.segments.length) return null;

    const rawStart = offsetFromDomPoint(map, selRange.startContainer, selRange.startOffset);
    const rawEnd = offsetFromDomPoint(map, selRange.endContainer, selRange.endOffset);
    if (rawStart < 0 || rawEnd <= rawStart) return null;

    let start = rawStart;
    let end = rawEnd;
    while (start < end && /\s/.test(map.fullText.charAt(start))) start += 1;
    while (end > start && /\s/.test(map.fullText.charAt(end - 1))) end -= 1;
    if (end <= start) return null;

    const editableRange = rangeFromOffsets(map, start, end);
    if (map.hasProtectedSubtree && !editableRange) {
      return null;
    }

    return {
      start,
      end,
      word: map.fullText.slice(start, end),
      text: map.fullText,
      range: editableRange
    };
  }

  function extractEnclosingSentence(text, start, end) {
    if (!text) return '';
    let s = Math.max(0, start);
    while (s > 0) {
      const ch = text.charAt(s - 1);
      if (ch === '.' || ch === '!' || ch === '?' || ch === '\n') break;
      s -= 1;
    }
    let e = Math.min(text.length, end);
    while (e < text.length) {
      const ch = text.charAt(e);
      if (ch === '.' || ch === '!' || ch === '?' || ch === '\n') {
        if (ch !== '\n') e += 1;
        break;
      }
      e += 1;
    }
    const sentence = text.slice(s, e).trim();
    if (sentence.length <= 360) return sentence;
    return text.slice(Math.max(0, start - 160), Math.min(text.length, end + 160)).trim();
  }

  // =========================================================================
  // Mirror Div Exact Metrics for <textarea> & <input>
  // =========================================================================
  function ensureMirrorDiv() {
    if (mirrorDiv && mirrorDiv.isConnected) return mirrorDiv;
    mirrorDiv = document.createElement('div');
    mirrorDiv.setAttribute('data-lingoswitch-ignore', 'true');
    mirrorDiv.setAttribute('aria-hidden', 'true');
    Object.assign(mirrorDiv.style, {
      position: 'fixed',
      top: '-99999px',
      left: '-99999px',
      visibility: 'hidden',
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: '-1',
      contain: 'layout style'
    });
    (document.body || document.documentElement).appendChild(mirrorDiv);
    return mirrorDiv;
  }

  function syncMirrorStyles(el, mirror) {
    const cs = window.getComputedStyle(el);
    const isInput = el.tagName === 'INPUT';
    const padTop = parseFloat(cs.paddingTop) || 0;
    const padRight = parseFloat(cs.paddingRight) || 0;
    const padBottom = parseFloat(cs.paddingBottom) || 0;
    const padLeft = parseFloat(cs.paddingLeft) || 0;
    const borderTop = parseFloat(cs.borderTopWidth) || 0;
    const borderRight = parseFloat(cs.borderRightWidth) || 0;
    const borderBottom = parseFloat(cs.borderBottomWidth) || 0;
    const borderLeft = parseFloat(cs.borderLeftWidth) || 0;

    const innerWidth = Math.max(10, el.clientWidth - padLeft - padRight);
    const innerHeight = Math.max(10, el.clientHeight - padTop - padBottom);

    mirror.style.boxSizing = 'content-box';
    mirror.style.width = isInput ? 'auto' : `${innerWidth}px`;
    mirror.style.minWidth = `${innerWidth}px`;
    mirror.style.padding = '0';
    mirror.style.border = '0';
    mirror.style.margin = '0';
    mirror.style.fontFamily = cs.fontFamily;
    mirror.style.fontSize = cs.fontSize;
    mirror.style.fontWeight = cs.fontWeight;
    mirror.style.fontStyle = cs.fontStyle;
    mirror.style.fontVariant = cs.fontVariant;
    mirror.style.fontStretch = cs.fontStretch;
    mirror.style.letterSpacing = cs.letterSpacing;
    mirror.style.wordSpacing = cs.wordSpacing;
    mirror.style.textIndent = cs.textIndent;
    mirror.style.textTransform = cs.textTransform;
    mirror.style.textAlign = cs.textAlign;
    mirror.style.direction = cs.direction;
    mirror.style.tabSize = cs.tabSize;
    mirror.style.whiteSpace = isInput ? 'pre' : 'pre-wrap';
    mirror.style.wordBreak = isInput ? 'normal' : cs.wordBreak;
    mirror.style.overflowWrap = isInput ? 'normal' : 'break-word';
    mirror.style.wordWrap = isInput ? 'normal' : 'break-word';

    if (isInput) {
      const fontSizePx = parseFloat(cs.fontSize) || 14;
      mirror.style.lineHeight = `${Math.max(fontSizePx * 1.2, innerHeight)}px`;
    } else {
      mirror.style.lineHeight = cs.lineHeight;
    }

    return { padTop, padRight, padBottom, padLeft, borderTop, borderRight, borderBottom, borderLeft };
  }

  function computeClippedVisibleBox(el, baseBox) {
    let left = Math.max(0, baseBox.left);
    let top = Math.max(0, baseBox.top);
    let right = Math.min(window.innerWidth, baseBox.right);
    let bottom = Math.min(window.innerHeight, baseBox.bottom);
    let ancestor = el ? el.parentElement : null;
    if (!ancestor && el && typeof el.getRootNode === 'function') {
      const root = el.getRootNode();
      if (root && root.host) ancestor = root.host;
    }
    let depth = 0;
    while (
      ancestor &&
      ancestor !== document.body &&
      ancestor !== document.documentElement &&
      depth < 24
    ) {
      const cs = window.getComputedStyle(ancestor);
      const ox = cs.overflowX || cs.overflow;
      const oy = cs.overflowY || cs.overflow;
      const clipsX = ox === 'hidden' || ox === 'clip' || ox === 'scroll' || ox === 'auto';
      const clipsY = oy === 'hidden' || oy === 'clip' || oy === 'scroll' || oy === 'auto';
      if (clipsX || clipsY) {
        const ar = ancestor.getBoundingClientRect();
        if (clipsX) {
          left = Math.max(left, ar.left);
          right = Math.min(right, ar.right);
        }
        if (clipsY) {
          top = Math.max(top, ar.top);
          bottom = Math.min(bottom, ar.bottom);
        }
      }
      if (ancestor.parentElement) {
        ancestor = ancestor.parentElement;
      } else if (typeof ancestor.getRootNode === 'function') {
        const root = ancestor.getRootNode();
        ancestor = root && root.host ? root.host : null;
      } else {
        ancestor = null;
      }
      depth += 1;
    }
    return { left, top, right, bottom };
  }

  function clipRectToBox(r, box) {
    const left = Math.max(r.left, box.left);
    const right = Math.min(r.right, box.right);
    const top = Math.max(r.top, box.top);
    const bottom = Math.min(r.bottom, box.bottom);
    if (right - left < 2 || bottom - top < 4) return null;
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function measureTextareaIssueRects(el, text, issues) {
    const results = issues.map((issue) => ({
      issue,
      categoryKey: normalizeCategory(issue.category),
      rects: []
    }));

    if (!issues.length) return results;

    const mirror = ensureMirrorDiv();
    const metrics = syncMirrorStyles(el, mirror);
    const editorRect = el.getBoundingClientRect();
    const visibleBox = computeClippedVisibleBox(el, {
      left: editorRect.left + metrics.borderLeft,
      top: editorRect.top + metrics.borderTop,
      right: editorRect.right - metrics.borderRight,
      bottom: editorRect.bottom - metrics.borderBottom
    });

    if (visibleBox.right <= visibleBox.left || visibleBox.bottom <= visibleBox.top) {
      return results;
    }

    // Build non-overlapping sorted index list to populate Mirror Div once
    const indexed = issues
      .map((issue, idx) => ({
        idx,
        start: Math.max(0, Math.min(text.length, Number(issue.start) || 0)),
        end: Math.max(0, Math.min(text.length, (Number(issue.start) || 0) + (Number(issue.length) || 0)))
      }))
      .filter((item) => item.end > item.start)
      .sort((a, b) => a.start - b.start || b.end - a.end);

    mirror.textContent = '';
    const frag = document.createDocumentFragment();
    const spanByIdx = new Map();
    let cursor = 0;

    for (let i = 0; i < indexed.length; i += 1) {
      const item = indexed[i];
      if (item.start < cursor) continue; // skip overlap
      if (item.start > cursor) {
        frag.appendChild(document.createTextNode(text.slice(cursor, item.start)));
      }
      const span = document.createElement('span');
      span.textContent = text.slice(item.start, item.end);
      frag.appendChild(span);
      spanByIdx.set(item.idx, span);
      cursor = item.end;
    }
    if (cursor < text.length) {
      frag.appendChild(document.createTextNode(text.slice(cursor)));
    }
    // Preserve trailing newline layout height
    if (text.endsWith('\n')) {
      frag.appendChild(document.createTextNode(' '));
    }
    mirror.appendChild(frag);

    const mirrorRect = mirror.getBoundingClientRect();
    const originX = editorRect.left + metrics.borderLeft + metrics.padLeft - el.scrollLeft;
    const originY = editorRect.top + metrics.borderTop + metrics.padTop - el.scrollTop;

    for (const [idx, span] of spanByIdx.entries()) {
      const clientRects = span.getClientRects();
      const mapped = [];
      for (let r = 0; r < clientRects.length; r += 1) {
        const cr = clientRects[r];
        if (cr.width < 1 || cr.height < 1) continue;
        const translated = {
          left: originX + (cr.left - mirrorRect.left),
          top: originY + (cr.top - mirrorRect.top),
          right: originX + (cr.right - mirrorRect.left),
          bottom: originY + (cr.bottom - mirrorRect.top)
        };
        const clipped = clipRectToBox(translated, visibleBox);
        if (clipped) mapped.push(clipped);
      }
      results[idx].rects = mapped;
    }

    mirror.textContent = '';
    return results;
  }

  function getCaretViewportRect(el) {
    if (!el || !el.isConnected) return null;

    if (isFormControl(el)) {
      const pos = typeof el.selectionStart === 'number' ? el.selectionStart : (el.value || '').length;
      const text = el.value || '';
      const mirror = ensureMirrorDiv();
      const metrics = syncMirrorStyles(el, mirror);
      const editorRect = el.getBoundingClientRect();

      mirror.textContent = '';
      mirror.appendChild(document.createTextNode(text.slice(0, pos)));
      const marker = document.createElement('span');
      marker.textContent = '\u200b';
      mirror.appendChild(marker);
      if (pos < text.length) {
        mirror.appendChild(document.createTextNode(text.slice(pos, pos + 20)));
      }

      const mirrorRect = mirror.getBoundingClientRect();
      const markerRect = marker.getBoundingClientRect();
      mirror.textContent = '';

      const originX = editorRect.left + metrics.borderLeft + metrics.padLeft - el.scrollLeft;
      const originY = editorRect.top + metrics.borderTop + metrics.padTop - el.scrollTop;
      const fontSize = parseFloat(window.getComputedStyle(el).fontSize) || 14;
      const height = markerRect.height > 4 ? markerRect.height : fontSize * 1.3;
      const left = Math.max(
        editorRect.left + 8,
        Math.min(editorRect.right - 8, originX + (markerRect.left - mirrorRect.left))
      );
      const top = Math.max(
        editorRect.top,
        Math.min(editorRect.bottom - height, originY + (markerRect.top - mirrorRect.top))
      );

      return { left, top, right: left + 2, bottom: top + height, width: 2, height };
    }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const range = sel.getRangeAt(0).cloneRange();
    range.collapse(true);
    const rects = range.getClientRects();
    if (rects.length > 0 && (rects[0].height > 0 || rects[0].width > 0)) {
      const r = rects[0];
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    }
    const br = range.getBoundingClientRect();
    if (br && (br.height > 0 || br.top > 0 || br.left > 0)) {
      return { left: br.left, top: br.top, right: br.right, bottom: br.bottom, width: br.width, height: br.height };
    }
    const fallback = el.getBoundingClientRect();
    return {
      left: fallback.left + 12,
      top: fallback.top + 8,
      right: fallback.left + 14,
      bottom: fallback.top + 28,
      width: 2,
      height: 20
    };
  }

  function getRangeViewportRect(el, start, end, domRange, fallbackPoint) {
    if (!el || !el.isConnected) return null;

    if (isFormControl(el)) {
      const text = el.value || '';
      const measured = measureTextareaIssueRects(el, text, [
        { start, length: Math.max(1, end - start), category: 'style' }
      ]);
      if (measured && measured[0] && measured[0].rects && measured[0].rects.length > 0) {
        return measured[0].rects[0];
      }
    } else {
      const activeRange =
        domRange ||
        (() => {
          const sel = window.getSelection();
          return sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
        })();
      if (activeRange) {
        const rects = activeRange.getClientRects();
        for (let i = 0; i < rects.length; i += 1) {
          const r = rects[i];
          if (r.width > 0 && r.height > 0) {
            return {
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
              width: r.width,
              height: r.height
            };
          }
        }
        const br = activeRange.getBoundingClientRect();
        if (br && (br.width > 0 || br.height > 0)) {
          return {
            left: br.left,
            top: br.top,
            right: br.right,
            bottom: br.bottom,
            width: br.width,
            height: br.height
          };
        }
      }
    }

    if (fallbackPoint && typeof fallbackPoint.x === 'number' && typeof fallbackPoint.y === 'number') {
      return {
        left: fallbackPoint.x - 24,
        top: fallbackPoint.y - 12,
        right: fallbackPoint.x + 24,
        bottom: fallbackPoint.y + 12,
        width: 48,
        height: 24
      };
    }
    return null;
  }

  // =========================================================================
  // Underline Rendering (CSS.highlights + Crisp SVG Vector Underlines)
  // =========================================================================
  function clearCSSHighlights() {
    if (!SUPPORTS_CSS_HIGHLIGHTS) return;
    for (let i = 0; i < HIGHLIGHT_NAMES.length; i += 1) {
      CSS.highlights.delete(HIGHLIGHT_NAMES[i]);
    }
  }

  function clearOverlayUnderlines() {
    if (underlineSvg) {
      underlineSvg.textContent = '';
    }
  }

  function clearAllHighlights() {
    clearCSSHighlights();
    clearOverlayUnderlines();
    issueVisualEntries = [];
  }

  function buildWavyPath(x1, x2, y) {
    const wavelength = 5.2;
    const amp = 1.1;
    const width = x2 - x1;
    if (width <= 3) {
      return `M ${x1.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y.toFixed(1)}`;
    }
    const half = wavelength / 2;
    let d = `M ${x1.toFixed(1)} ${y.toFixed(1)}`;
    let x = x1;
    let up = true;
    while (x < x2 - 0.5) {
      const nextX = Math.min(x2, x + half);
      const midX = (x + nextX) / 2;
      const ctrlY = y + (up ? -amp : amp);
      d += ` Q ${midX.toFixed(1)} ${ctrlY.toFixed(1)} ${nextX.toFixed(1)} ${y.toFixed(1)}`;
      x = nextX;
      up = !up;
    }
    return d;
  }

  function renderUnderlinesAndHitMap() {
    if (
      !activeEl ||
      !activeEl.isConnected ||
      isSitePaused() ||
      !settings.enableUnderlines ||
      bridgeEnableGrammar === false ||
      isBridgeOffline
    ) {
      if (issueVisualEntries.length) clearAllHighlights();
      return;
    }

    if (!currentIssues.length) {
      if (issueVisualEntries.length) clearAllHighlights();
      return;
    }

    ensureShadowUI();
    updateAdaptiveTheme(activeEl, false);

    const isForm = isFormControl(activeEl);
    const ceMap = isForm ? null : buildContentEditableMap(activeEl);
    const text = isForm ? getEditorText(activeEl) : ceMap.fullText;
    if (!text || text !== lastAnalyzedText) {
      if (issueVisualEntries.length) clearAllHighlights();
      return;
    }

    const editorRect = activeEl.getBoundingClientRect();
    const inViewport =
      editorRect.bottom > 0 &&
      editorRect.top < window.innerHeight &&
      editorRect.right > 0 &&
      editorRect.left < window.innerWidth;
    if (!inViewport) {
      clearAllHighlights();
      return;
    }

    if (isForm) {
      clearCSSHighlights();
      issueVisualEntries = measureTextareaIssueRects(activeEl, text, currentIssues);
      paintSvgUnderlines(issueVisualEntries, true);
    } else {
      const map = ceMap;
      const buckets = {
        spelling: [],
        grammar: [],
        punctuation: [],
        fluency: [],
        style: []
      };

      const visibleBox = computeClippedVisibleBox(activeEl, {
        left: editorRect.left,
        top: editorRect.top,
        right: editorRect.right,
        bottom: editorRect.bottom
      });

      const entries = [];
      for (let i = 0; i < currentIssues.length; i += 1) {
        const issue = currentIssues[i];
        const start = Math.max(0, Number(issue.start) || 0);
        const end = start + Math.max(0, Number(issue.length) || 0);
        const catKey = normalizeCategory(issue.category);
        const range = end > start ? rangeFromOffsets(map, start, end) : null;
        const rects = [];

        if (range) {
          if (buckets[catKey]) buckets[catKey].push(range);
          const clientRects = range.getClientRects();
          for (let r = 0; r < clientRects.length; r += 1) {
            const cr = clientRects[r];
            if (cr.width < 1 || cr.height < 1) continue;
            const clipped = clipRectToBox(cr, visibleBox);
            if (clipped) rects.push(clipped);
          }
        }
        entries.push({ issue, categoryKey: catKey, rects, range });
      }

      issueVisualEntries = entries;

      if (SUPPORTS_CSS_HIGHLIGHTS) {
        clearCSSHighlights();
        for (const [catKey, ranges] of Object.entries(buckets)) {
          if (ranges.length > 0) {
            CSS.highlights.set(`ls-${catKey}`, new Highlight(...ranges));
          }
        }
        if (openIssueIndex >= 0 && entries[openIssueIndex] && entries[openIssueIndex].range) {
          CSS.highlights.set('ls-active', new Highlight(entries[openIssueIndex].range));
        }
        // Only paint SVG fallback when CSS.highlights is unavailable
        clearOverlayUnderlines();
      } else {
        paintSvgUnderlines(issueVisualEntries, true);
      }
    }
  }

  function paintSvgUnderlines(entries, drawLines) {
    if (!underlineSvg) return;
    underlineSvg.textContent = '';
    if (!drawLines || !entries.length) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    const frag = document.createDocumentFragment();

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      const meta = CATEGORY_META[entry.categoryKey] || CATEGORY_META.grammar;
      const color = getCategoryColor(entry.categoryKey);
      const isHovered = i === openIssueIndex;

      for (let r = 0; r < entry.rects.length; r += 1) {
        const rect = entry.rects[r];

        if (isHovered) {
          const hl = document.createElementNS(svgNS, 'rect');
          hl.setAttribute('x', (rect.left - 1).toFixed(1));
          hl.setAttribute('y', rect.top.toFixed(1));
          hl.setAttribute('width', (rect.width + 2).toFixed(1));
          hl.setAttribute('height', rect.height.toFixed(1));
          hl.setAttribute('rx', '3');
          hl.setAttribute('fill', isDarkTheme ? 'rgba(10, 132, 255, 0.22)' : 'rgba(0, 122, 255, 0.12)');
          frag.appendChild(hl);
        }

        const y = rect.bottom - 1;
        const path = document.createElementNS(svgNS, 'path');
        const d =
          meta.style === 'wavy'
            ? buildWavyPath(rect.left, rect.right, y)
            : `M ${rect.left.toFixed(1)} ${y.toFixed(1)} L ${rect.right.toFixed(1)} ${y.toFixed(1)}`;
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', color);
        path.setAttribute('stroke-width', '1.6');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        frag.appendChild(path);
      }
    }

    underlineSvg.appendChild(frag);
  }

  // =========================================================================
  // Discreet Corner Status Pill
  // =========================================================================
  function findSafePillPosition(editorRect, pillWidth, pillHeight) {
    const pad = 8;
    const baseTop = Math.min(editorRect.bottom - pillHeight - pad, window.innerHeight - pillHeight - 10);
    const clampedTop = Math.max(editorRect.top + 4, Math.max(10, baseTop));

    const offsets = [0, 38, 76, 114];
    for (let i = 0; i < offsets.length; i += 1) {
      const left = Math.max(
        editorRect.left + pad,
        Math.min(window.innerWidth - pillWidth - 10, editorRect.right - pillWidth - pad - offsets[i])
      );
      const cx = left + pillWidth / 2;
      const cy = clampedTop + pillHeight / 2;
      let collided = false;
      try {
        const stack = document.elementsFromPoint(cx, cy);
        for (let j = 0; j < stack.length; j += 1) {
          const el = stack[j];
          if (el === activeEl || el === hostEl || el.contains(activeEl) || activeEl.contains(el)) {
            if (
              el !== activeEl &&
              (el.tagName === 'BUTTON' ||
                el.tagName === 'A' ||
                el.getAttribute('role') === 'button')
            ) {
              collided = true;
              break;
            }
            continue;
          }
          const tag = el.tagName;
          if (tag === 'BUTTON' || tag === 'A' || tag === 'SVG' || el.getAttribute('role') === 'button') {
            collided = true;
            break;
          }
        }
      } catch (_) {
        collided = false;
      }
      if (!collided) {
        return { left, top: clampedTop };
      }
    }

    return {
      left: Math.max(10, Math.min(window.innerWidth - pillWidth - 10, editorRect.right - pillWidth - pad)),
      top: clampedTop
    };
  }

  function updateCornerPill() {
    if (!cornerPillEl) return;
    if (
      !activeEl ||
      !activeEl.isConnected ||
      isSitePaused() ||
      isBridgeOffline ||
      bridgeEnableGrammar === false ||
      !settings.showCornerPill
    ) {
      cornerPillEl.classList.add('ls-hidden');
      return;
    }

    const text = getEditorText(activeEl).trim();
    const editorRect = activeEl.getBoundingClientRect();
    const visible =
      editorRect.width >= 110 &&
      editorRect.height >= 24 &&
      editorRect.bottom > 18 &&
      editorRect.top < window.innerHeight - 18 &&
      text.length >= 2;

    if (!visible) {
      cornerPillEl.classList.add('ls-hidden');
      return;
    }

    let dotColor = isDarkTheme ? '#30D158' : '#34C759';
    let label = '';

    if (currentIssues.length > 0) {
      const hasSevere = currentIssues.some((iss) => {
        const c = normalizeCategory(iss.category);
        return c === 'spelling' || c === 'grammar';
      });
      const hasPunct = currentIssues.some((iss) => normalizeCategory(iss.category) === 'punctuation');
      dotColor = hasSevere
        ? getCategoryColor('spelling')
        : hasPunct
        ? getCategoryColor('punctuation')
        : getCategoryColor('fluency');
      label = String(currentIssues.length);
    } else if (currentQualityScore && typeof currentQualityScore.overall === 'number') {
      label = String(Math.round(currentQualityScore.overall));
    } else {
      label = 'LS';
    }

    cornerPillEl.innerHTML =
      `<span class="ls-pill-dot${isAnalyzing ? ' ls-pulsing' : ''}" style="background:${dotColor};"></span>` +
      `<span class="ls-pill-label">${escapeHtml(label)}</span>`;

    cornerPillEl.classList.remove('ls-hidden');
    const pillRect = cornerPillEl.getBoundingClientRect();
    const pw = pillRect.width || 44;
    const ph = pillRect.height || 24;
    const pos = findSafePillPosition(editorRect, pw, ph);
    cornerPillEl.style.left = `${Math.round(pos.left)}px`;
    cornerPillEl.style.top = `${Math.round(pos.top)}px`;
  }

  // =========================================================================
  // Compact Issue Hover / Click Liquid Glass Popover Card
  // =========================================================================
  function positionFloatingCard(cardEl, anchorRect, preferAbove) {
    const gap = 8;
    const margin = 12;
    const cardRect = cardEl.getBoundingClientRect();
    const cw = cardRect.width || 304;
    const ch = cardRect.height || 140;

    let top;
    if (preferAbove) {
      if (anchorRect.top - ch - gap >= margin) {
        top = anchorRect.top - ch - gap;
      } else {
        top = Math.min(window.innerHeight - ch - margin, anchorRect.bottom + gap);
      }
    } else {
      if (anchorRect.bottom + ch + gap <= window.innerHeight - margin) {
        top = anchorRect.bottom + gap;
      } else {
        top = Math.max(margin, anchorRect.top - ch - gap);
      }
    }

    const left = Math.max(
      margin,
      Math.min(window.innerWidth - cw - margin, anchorRect.left)
    );

    cardEl.style.left = `${Math.round(left)}px`;
    cardEl.style.top = `${Math.round(top)}px`;
  }

  function hideIssueCard() {
    openIssueIndex = -1;
    isPointerInsideIssueCard = false;
    if (hoverOpenTimer) {
      clearTimeout(hoverOpenTimer);
      hoverOpenTimer = null;
    }
    if (hoverCloseTimer) {
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = null;
    }
    if (issueCardEl) {
      issueCardEl.classList.add('ls-hidden');
    }
    if (SUPPORTS_CSS_HIGHLIGHTS && !isFormControl(activeEl)) {
      CSS.highlights.delete('ls-active');
    } else {
      paintSvgUnderlines(issueVisualEntries, true);
    }
  }

  function scheduleIssueCardClose() {
    if (hoverCloseTimer) clearTimeout(hoverCloseTimer);
    hoverCloseTimer = setTimeout(() => {
      hoverCloseTimer = null;
      if (!isPointerInsideIssueCard) {
        const hitIdx = findIssueIndexAtPoint(lastPointerPos.x, lastPointerPos.y);
        if (hitIdx < 0) {
          hideIssueCard();
        }
      }
    }, 260);
  }

  function showIssueCard(index) {
    if (!issueCardEl || index < 0 || index >= issueVisualEntries.length) {
      hideIssueCard();
      return;
    }
    // Mutually exclusive with predictive typing capsule, studio card, synonym bar, and quick action bar
    hidePredictionCapsule();
    hideSynonymBar();
    hideQuickActionBar();
    if (isStudioOpen) closeStudioCard();

    const entry = issueVisualEntries[index];
    if (!entry || !entry.rects.length) {
      hideIssueCard();
      return;
    }

    openIssueIndex = index;
    const issue = entry.issue;
    const catKey = entry.categoryKey;
    const meta = CATEGORY_META[catKey] || CATEGORY_META.grammar;
    const dotColor = getCategoryColor(catKey);
    const total = currentIssues.length;

    const originalText = String(issue.original || '');
    const replacementText = String(issue.replacement || '');
    const explanation = String(issue.explanation || issue.message || '').trim();
    const rawNeuralProvider =
      (typeof issue.providerLabel === 'string' && issue.providerLabel.trim()) ||
      bridgeActiveProvider ||
      (bridgeOllamaModel ? `Ollama (${bridgeOllamaModel})` : 'Local AI');
    const formattedNeuralBadge = formatProviderBadge(rawNeuralProvider);
    const neuralBadgeMarkup =
      issue.isNeural === true
        ? `<span class="ls-neural-badge" title="${escapeHtml(rawNeuralProvider)}">${escapeHtml(formattedNeuralBadge)}</span>`
        : '';

    const diffMarkup = replacementText
      ? `<span class="ls-del">${escapeHtml(originalText)}</span><span class="ls-arrow">&rarr;</span><span class="ls-ins">${escapeHtml(replacementText)}</span>`
      : `<span class="ls-del">${escapeHtml(originalText)}</span><span class="ls-arrow">&rarr;</span><span class="ls-remove-tag">Remove</span>`;

    const navMarkup =
      total > 1
        ? `<div class="ls-issue-nav">
            <button type="button" class="ls-icon-btn" data-act="prev" title="Previous issue" aria-label="Previous issue">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M7.5 2.5L4 6L7.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <span>${index + 1} / ${total}</span>
            <button type="button" class="ls-icon-btn" data-act="next" title="Next issue" aria-label="Next issue">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>`
        : `<button type="button" class="ls-icon-btn" data-act="close" title="Dismiss" aria-label="Dismiss">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>`;

    const dictBtn =
      catKey === 'spelling' && originalText && !/\s/.test(originalText)
        ? `<button type="button" class="ls-quiet-btn" data-act="dict">Add to Dictionary</button>`
        : '';

    const fixAllBtn =
      total >= 2
        ? `<button type="button" class="ls-tinted-btn" data-act="fix-all">Fix All (${total})</button>`
        : '';

    issueCardEl.innerHTML = `
      <div class="ls-issue-header">
        <div class="ls-issue-cat">
          <span class="ls-cat-dot" style="background:${dotColor};"></span>
          <span>${escapeHtml(meta.label)}</span>
          ${neuralBadgeMarkup}
        </div>
        ${navMarkup}
      </div>
      <button type="button" class="ls-diff-btn" data-act="apply" title="Apply fix (⌘/)">
        ${diffMarkup}
      </button>
      ${explanation ? `<div class="ls-issue-explain">${escapeHtml(explanation)}</div>` : ''}
      <div class="ls-issue-footer">
        <div class="ls-footer-left">
          <button type="button" class="ls-quiet-btn" data-act="ignore">Ignore</button>
          ${dictBtn}
        </div>
        ${fixAllBtn}
      </div>
    `;

    issueCardEl.onclick = (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const act = btn.getAttribute('data-act');
      if (act === 'apply') {
        applySingleIssueFix(index);
      } else if (act === 'ignore') {
        ignoreIssue(index);
      } else if (act === 'dict') {
        addIssueToDictionary(index);
      } else if (act === 'fix-all') {
        applyAllIssueFixes();
      } else if (act === 'prev') {
        showIssueCard((index - 1 + total) % total);
      } else if (act === 'next') {
        showIssueCard((index + 1) % total);
      } else if (act === 'close') {
        hideIssueCard();
      }
    };

    issueCardEl.classList.remove('ls-hidden');
    positionFloatingCard(issueCardEl, entry.rects[0], true);

    // Update active word highlight
    if (SUPPORTS_CSS_HIGHLIGHTS && !isFormControl(activeEl) && entry.range) {
      CSS.highlights.set('ls-active', new Highlight(entry.range));
    } else {
      paintSvgUnderlines(issueVisualEntries, true);
    }
  }

  function findIssueIndexAtPoint(x, y) {
    if (x < 0 || y < 0 || !issueVisualEntries.length) return -1;
    const hitPadY = 4;
    const hitPadX = 2;
    for (let i = 0; i < issueVisualEntries.length; i += 1) {
      const rects = issueVisualEntries[i].rects;
      for (let r = 0; r < rects.length; r += 1) {
        const rect = rects[r];
        if (
          x >= rect.left - hitPadX &&
          x <= rect.right + hitPadX &&
          y >= rect.top - hitPadY &&
          y <= rect.bottom + hitPadY
        ) {
          return i;
        }
      }
    }
    return -1;
  }

  // =========================================================================
  // Full In-Page Native Rewrite & Tone Studio Card
  // =========================================================================
  function computeWordDiffTokens(original, fixed) {
    const a = original.match(/\S+|\s+/g) || [];
    const b = fixed.match(/\S+|\s+/g) || [];
    if (a.length * b.length > 48000) {
      // Fast common prefix / suffix fallback for very long essays
      let p = 0;
      while (p < a.length && p < b.length && a[p] === b[p]) p += 1;
      let s = 0;
      while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) {
        s += 1;
      }
      const ops = [];
      if (p > 0) ops.push({ type: 'eq', text: a.slice(0, p).join('') });
      if (a.length - p - s > 0) ops.push({ type: 'del', text: a.slice(p, a.length - s).join('') });
      if (b.length - p - s > 0) ops.push({ type: 'ins', text: b.slice(p, b.length - s).join('') });
      if (s > 0) ops.push({ type: 'eq', text: a.slice(a.length - s).join('') });
      return ops;
    }

    const n = a.length;
    const m = b.length;
    const dp = new Uint16Array((n + 1) * (m + 1));
    const stride = m + 1;
    for (let i = n - 1; i >= 0; i -= 1) {
      for (let j = m - 1; j >= 0; j -= 1) {
        if (a[i] === b[j]) {
          dp[i * stride + j] = dp[(i + 1) * stride + (j + 1)] + 1;
        } else {
          const down = dp[(i + 1) * stride + j];
          const right = dp[i * stride + (j + 1)];
          dp[i * stride + j] = down >= right ? down : right;
        }
      }
    }

    const ops = [];
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) {
        ops.push({ type: 'eq', text: a[i] });
        i += 1;
        j += 1;
      } else if (j < m && (i === n || dp[i * stride + (j + 1)] >= dp[(i + 1) * stride + j])) {
        ops.push({ type: 'ins', text: b[j] });
        j += 1;
      } else {
        ops.push({ type: 'del', text: a[i] });
        i += 1;
      }
    }

    // Merge consecutive ops of same type
    const merged = [];
    for (let k = 0; k < ops.length; k += 1) {
      const op = ops[k];
      if (merged.length > 0 && merged[merged.length - 1].type === op.type) {
        merged[merged.length - 1].text += op.text;
      } else {
        merged.push({ ...op });
      }
    }
    return merged;
  }

  function renderUnifiedDiffHtml(original, fixed) {
    const ops = computeWordDiffTokens(original, fixed);
    return ops
      .map((op) => {
        if (op.type === 'del') return `<span class="ls-del">${escapeHtml(op.text)}</span>`;
        if (op.type === 'ins') return `<span class="ls-ins">${escapeHtml(op.text)}</span>`;
        return escapeHtml(op.text);
      })
      .join('');
  }

  function getScoreColor(val) {
    if (val >= 85) return isDarkTheme ? '#30D158' : '#34C759';
    if (val >= 65) return isDarkTheme ? '#FF9F0A' : '#FF9500';
    return isDarkTheme ? '#FF453A' : '#FF3B30';
  }

  function findVariantForTone(toneKey) {
    if (!Array.isArray(currentVariants) || !currentVariants.length) return null;
    const exact = currentVariants.find((v) => normalizeToneKey(v.tone) === toneKey);
    return exact || currentVariants[0];
  }

  function closeStudioCard(opts) {
    const shouldRecordDismissal = Boolean(opts && opts.recordDismissal);
    const dismissedCandidate = shouldRecordDismissal && isStudioOpen ? studioLastShownRewrite : null;
    isStudioOpen = false;
    didUserSelectStudioTone = false;
    studioLastShownRewrite = null;
    if (studioCardEl) {
      studioCardEl.classList.add('ls-hidden');
    }
    if (dismissedCandidate) {
      sendRewriteFeedback('rewrite_dismissed', dismissedCandidate);
    }
  }

  function toggleStudioCard() {
    if (isStudioOpen) {
      closeStudioCard({ recordDismissal: true });
      return;
    }
    openStudioCard();
  }

  function openStudioCard() {
    if (!activeEl || !activeEl.isConnected || isSitePaused() || bridgeEnableGrammar === false) return;
    ensureShadowUI();
    updateAdaptiveTheme(activeEl);
    hideIssueCard();
    hidePredictionCapsule();
    hideSynonymBar();
    hideQuickActionBar();

    const currentText = getEditorText(activeEl);
    if (currentIssues.length === 0 && Array.isArray(currentVariants) && currentVariants.length > 0) {
      const curVar = findVariantForTone(selectedToneKey);
      if (!curVar || !curVar.rewrittenText || curVar.rewrittenText === currentText) {
        const alt = currentVariants.find(
          (v) => v && v.rewrittenText && v.rewrittenText.trim() && v.rewrittenText !== currentText
        );
        if (alt) {
          selectedToneKey = normalizeToneKey(alt.tone);
        }
      }
    }

    isStudioOpen = true;
    didUserSelectStudioTone = false;
    studioLastShownRewrite = null;
    renderStudioCard();

    if (currentText.trim().length >= 2 && (currentText !== lastAnalyzedText || currentVariants.length === 0)) {
      runAnalyzeNow(activeEl);
    }
  }

  function applySelectedStudioRewrite(currentText, activeVariant) {
    if (!activeEl || !activeEl.isConnected) return false;
    const variantText =
      (activeVariant && activeVariant.rewrittenText) ||
      currentAllFixedText ||
      currentText;
    if (!variantText || !variantText.trim() || variantText === currentText) {
      return false;
    }
    const tabMeta = TONE_TABS.find((t) => t.key === selectedToneKey) || TONE_TABS[0];
    const ok = applyWholeTextReplacement(variantText, `Applied ${tabMeta.label} rewrite`);
    if (ok) {
      sendBgMessage({
        type: 'ACTION',
        action: 'recordFix',
        text: currentText,
        replacement: variantText,
        language: lastLanguage,
        siteHost: SITE_HOST
      });
      sendRewriteFeedback('rewrite_accepted', {
        original: currentText,
        suggestion: variantText,
        tone: tabMeta.apiTone,
        language: lastLanguage || 'en'
      });
      closeStudioCard({ recordDismissal: false });
    }
    return ok;
  }

  function renderStudioCard() {
    if (!studioCardEl || !isStudioOpen || !activeEl) return;

    const currentText = getEditorText(activeEl);
    const score = currentQualityScore || {
      overall: currentIssues.length === 0 ? 96 : Math.max(45, 95 - currentIssues.length * 10),
      correctness: currentIssues.length === 0 ? 100 : Math.max(40, 100 - currentIssues.length * 14),
      clarity: 90,
      conciseness: 90,
      detectedTone: 'Neutral'
    };

    const overallVal = Math.max(0, Math.min(100, Math.round(score.overall || 0)));
    const corrVal = Math.max(0, Math.min(100, Math.round(score.correctness || 0)));
    const clarVal = Math.max(0, Math.min(100, Math.round(score.clarity || 0)));
    const concVal = Math.max(0, Math.min(100, Math.round(score.conciseness || 0)));
    const toneLabel = String(score.detectedTone || 'Neutral');

    const hasFixes = Boolean(
      currentAllFixedText &&
        currentAllFixedText.trim() &&
        currentAllFixedText !== currentText
    );
    const fixBtnLabel =
      currentIssues.length > 0 ? `Fix All (${currentIssues.length})` : 'Apply Polish';

    const activeVariant = findVariantForTone(selectedToneKey);
    const variantText =
      (activeVariant && activeVariant.rewrittenText) ||
      currentAllFixedText ||
      currentText;
    const variantExplain =
      (activeVariant && (activeVariant.explanation || activeVariant.providerLabel)) ||
      'Native fluency preview';
    const rawProviderBadge =
      activeVariant && activeVariant.providerLabel
        ? activeVariant.providerLabel
        : 'Offline Fluency Engine';
    const providerBadge = formatProviderBadge(rawProviderBadge);
    const variantChanged = Boolean(variantText && variantText.trim() && variantText !== currentText);
    const activeTabMeta = TONE_TABS.find((t) => t.key === selectedToneKey) || TONE_TABS[0];
    if (variantChanged) {
      studioLastShownRewrite = {
        original: currentText,
        suggestion: variantText,
        tone: activeTabMeta.apiTone,
        language: lastLanguage || 'en'
      };
    }

    const cmdSlashTargetsRewrite = Boolean(
      (didUserSelectStudioTone && variantChanged) ||
        ((!hasFixes || currentIssues.length === 0) && variantChanged)
    );
    const cmdSlashTargetsFixAll = Boolean(!cmdSlashTargetsRewrite && hasFixes);
    const headerShortcutTitle = cmdSlashTargetsFixAll
      ? 'Press ⌘/ to Fix All'
      : cmdSlashTargetsRewrite
      ? 'Press ⌘/ to Apply Rewrite'
      : '⌘/';

    const correctSectionHtml = hasFixes
      ? `<div class="ls-section">
          <div class="ls-section-head">
            <span class="ls-section-label">Correct the sentence</span>
            <button type="button" class="ls-accent-btn" data-studio="fix-all" title="${cmdSlashTargetsFixAll ? 'Apply all fixes (⌘/)' : 'Apply all fixes'}">${escapeHtml(fixBtnLabel)}${cmdSlashTargetsFixAll ? '<span class="ls-btn-kbd">&#8984;/</span>' : ''}</button>
          </div>
          <div class="ls-unified-diff">${renderUnifiedDiffHtml(currentText, currentAllFixedText)}</div>
        </div>`
      : `<div class="ls-clean-banner">
          <span class="ls-cat-dot" style="background:${isDarkTheme ? '#30D158' : '#34C759'};"></span>
          <span>${isAnalyzing ? 'Checking grammar and clarity...' : 'No grammar or spelling issues found.'}</span>
        </div>`;

    const tabsHtml = TONE_TABS.map(
      (t) =>
        `<button type="button" class="ls-seg-btn${selectedToneKey === t.key ? ' ls-active' : ''}" data-studio="tone" data-tone="${t.key}">${t.label}</button>`
    ).join('');

    const activeEngineBadge = formatProviderBadge(bridgeActiveProvider);
    const aiBtnEngineName =
      activeEngineBadge && activeEngineBadge !== 'Offline Fluency Engine'
        ? activeEngineBadge
        : 'Local AI';
    const aiRowHtml = currentCanEnhanceWithAI
      ? `<button type="button" class="ls-ai-btn" data-studio="enhance-ai"${isEnhancingWithAI ? ' disabled' : ''}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 2.2V13.8M2.2 8H13.8M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
          <span>${escapeHtml(isEnhancingWithAI ? `Polishing with ${aiBtnEngineName}...` : `Polish with ${aiBtnEngineName}`)}</span>
        </button>`
      : '';

    studioCardEl.innerHTML = `
      <div class="ls-studio-header">
        <div class="ls-studio-title-row">
          <span class="ls-studio-title">LingvoSwitch</span>
          <span class="ls-tone-badge">${escapeHtml(toneLabel)}</span>
        </div>
        <div class="ls-studio-header-right">
          <span class="ls-keycap" title="${escapeHtml(headerShortcutTitle)}">&#8984;/</span>
          <button type="button" class="ls-icon-btn" data-studio="close" aria-label="Close">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>
      <div class="ls-studio-body">
        <div class="ls-score-strip">
          <div class="ls-score-overall">
            <span class="ls-score-num" style="color:${getScoreColor(overallVal)};">${overallVal}</span>
            <span class="ls-score-caption">Score</span>
          </div>
          <div class="ls-score-metrics">
            <div class="ls-metric">
              <div class="ls-metric-top"><span>Correct</span><span class="ls-metric-val">${corrVal}</span></div>
              <div class="ls-metric-bar"><div class="ls-metric-fill" style="width:${corrVal}%;background:${getScoreColor(corrVal)};"></div></div>
            </div>
            <div class="ls-metric">
              <div class="ls-metric-top"><span>Clarity</span><span class="ls-metric-val">${clarVal}</span></div>
              <div class="ls-metric-bar"><div class="ls-metric-fill" style="width:${clarVal}%;background:${getScoreColor(clarVal)};"></div></div>
            </div>
            <div class="ls-metric">
              <div class="ls-metric-top"><span>Concise</span><span class="ls-metric-val">${concVal}</span></div>
              <div class="ls-metric-bar"><div class="ls-metric-fill" style="width:${concVal}%;background:${getScoreColor(concVal)};"></div></div>
            </div>
          </div>
        </div>
        ${correctSectionHtml}
        <div class="ls-section">
          <div class="ls-section-head">
            <span class="ls-section-label">Native Speaker Rewrite</span>
            <span class="ls-rewrite-note">${escapeHtml(providerBadge)}</span>
          </div>
          <div class="ls-segmented">${tabsHtml}</div>
          <div class="ls-rewrite-box">
            <div class="ls-rewrite-text">${escapeHtml(variantText || 'Start typing to preview native rewrites.')}</div>
            <div class="ls-rewrite-meta">
              <span class="ls-rewrite-note" title="${escapeHtml(variantExplain)}">${escapeHtml(variantExplain)}</span>
              <button type="button" class="${cmdSlashTargetsRewrite ? 'ls-accent-btn' : 'ls-tinted-btn'}" data-studio="apply-rewrite"${variantChanged ? '' : ' disabled'} title="${cmdSlashTargetsRewrite ? 'Apply rewrite (⌘/)' : 'Apply rewrite'}">Apply Rewrite${cmdSlashTargetsRewrite ? '<span class="ls-btn-kbd">&#8984;/</span>' : ''}</button>
            </div>
          </div>
        </div>
        ${aiRowHtml}
      </div>
    `;

    studioCardEl.onclick = (e) => {
      const btn = e.target.closest('[data-studio]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const act = btn.getAttribute('data-studio');
      if (act === 'close') {
        closeStudioCard({ recordDismissal: true });
      } else if (act === 'fix-all') {
        applyAllIssueFixes();
      } else if (act === 'tone') {
        selectedToneKey = btn.getAttribute('data-tone') || 'natural';
        didUserSelectStudioTone = true;
        renderStudioCard();
      } else if (act === 'apply-rewrite') {
        if (variantChanged) {
          applySelectedStudioRewrite(currentText, activeVariant);
        }
      } else if (act === 'enhance-ai') {
        triggerLocalAIRewrite();
      }
    };

    studioCardEl.classList.remove('ls-hidden');
    positionStudioCard();
  }

  function positionStudioCard() {
    if (!studioCardEl || !isStudioOpen || !activeEl) return;
    const margin = 12;
    const gap = 8;
    const anchorRect =
      cornerPillEl && !cornerPillEl.classList.contains('ls-hidden')
        ? cornerPillEl.getBoundingClientRect()
        : activeEl.getBoundingClientRect();
    const cardRect = studioCardEl.getBoundingClientRect();
    const cw = cardRect.width || 356;
    const ch = cardRect.height || 360;

    // Anchor right-aligned to the corner pill / editor, flipping above when near bottom (ChatGPT/Slack)
    let left = Math.max(margin, Math.min(window.innerWidth - cw - margin, anchorRect.right - cw));
    let top;
    if (anchorRect.top - ch - gap >= margin) {
      top = anchorRect.top - ch - gap;
    } else if (anchorRect.bottom + ch + gap <= window.innerHeight - margin) {
      top = anchorRect.bottom + gap;
    } else {
      top = Math.max(margin, window.innerHeight - ch - margin);
    }

    studioCardEl.style.left = `${Math.round(left)}px`;
    studioCardEl.style.top = `${Math.round(top)}px`;
  }

  async function triggerLocalAIRewrite() {
    if (!activeEl || isEnhancingWithAI) return;
    const editorRef = activeEl;
    const text = getEditorText(editorRef);
    if (!text.trim()) return;

    const boundedText = text.length > MAX_ANALYZE_CHARS ? text.slice(0, MAX_ANALYZE_CHARS) : text;
    const tail = text.length > MAX_ANALYZE_CHARS ? text.slice(MAX_ANALYZE_CHARS) : '';

    isEnhancingWithAI = true;
    renderStudioCard();

    const tabMeta = TONE_TABS.find((t) => t.key === selectedToneKey) || TONE_TABS[0];
    const res = await sendBgMessage({
      type: 'REWRITE_AI',
      text: boundedText,
      siteHost: SITE_HOST,
      appContext: detectBrowserAppContext(),
      pageTitle: document.title || '',
      preferredTone: tabMeta.apiTone
    });

    isEnhancingWithAI = false;

    if (editorRef !== activeEl || !activeEl.isConnected) {
      if (isStudioOpen) renderStudioCard();
      return;
    }

    const latestText = getEditorText(editorRef);
    const latestBounded =
      latestText.length > MAX_ANALYZE_CHARS ? latestText.slice(0, MAX_ANALYZE_CHARS) : latestText;
    if (latestBounded !== boundedText) {
      if (isStudioOpen) renderStudioCard();
      return;
    }
    const latestTail =
      latestText.length > MAX_ANALYZE_CHARS ? latestText.slice(MAX_ANALYZE_CHARS) : tail;

    if (res && res.ok && res.data && res.data.ok !== false) {
      if (Array.isArray(res.data.variants) && res.data.variants.length > 0) {
        currentVariants = latestTail
          ? res.data.variants.map((v) =>
              v && typeof v.rewrittenText === 'string' && v.rewrittenText
                ? { ...v, rewrittenText: v.rewrittenText + latestTail }
                : v
            )
          : res.data.variants;
      }
      if (typeof res.data.correctedText === 'string' && res.data.correctedText.trim()) {
        currentAllFixedText = latestTail
          ? res.data.correctedText + latestTail
          : res.data.correctedText;
      }
      if (lastAnalysis && lastAnalysis.text === latestText) {
        lastAnalysis = {
          ...lastAnalysis,
          variants: currentVariants,
          allFixedText: currentAllFixedText
        };
      }
    }

    if (isStudioOpen) {
      renderStudioCard();
    }
  }

  // =========================================================================
  // Inline Predictive Typing Capsule (Tab to Accept, Esc to Dismiss)
  // =========================================================================
  function hidePredictionCapsule() {
    activePrediction = null;
    if (predictCapsuleEl) {
      predictCapsuleEl.classList.add('ls-hidden');
    }
  }

  function showPredictionCapsule(payload) {
    if (!predictCapsuleEl || !activeEl || !activeEl.isConnected) return;
    if (
      isStudioOpen ||
      openIssueIndex >= 0 ||
      activeSynonymState ||
      activeQuickBarState ||
      !settings.enablePredictions ||
      isSitePaused()
    ) {
      hidePredictionCapsule();
      return;
    }

    const { matchedPrefix, candidate, caretRect, textSnapshot, caretOffset } = payload;
    if (!candidate || !caretRect) {
      hidePredictionCapsule();
      return;
    }

    // Strict mutual exclusivity: showing prediction dismisses issue popover, synonym bar, and quick action bar
    hideIssueCard();
    hideSynonymBar();
    hideQuickActionBar();
    activePrediction = payload;

    const replacedLen = Math.max(0, Number(candidate.replacedPrefixLength) || 0);
    const displayText = String(candidate.displayText || candidate.insertionText || '').trim();
    if (!displayText) {
      hidePredictionCapsule();
      return;
    }

    const lowerDisplay = displayText.toLowerCase();
    const lowerPrefix = (matchedPrefix || '').toLowerCase();
    const isTypoCorrection =
      replacedLen > 0 && Boolean(lowerPrefix) && !lowerDisplay.startsWith(lowerPrefix);

    let textHtml;
    if (isTypoCorrection) {
      textHtml = `<span class="ls-predict-typo">${escapeHtml(matchedPrefix)}</span><span class="ls-arrow">&rarr;</span><span class="ls-predict-word">${escapeHtml(displayText)}</span>`;
    } else if (lowerPrefix && lowerDisplay.startsWith(lowerPrefix)) {
      const typedPart = displayText.slice(0, matchedPrefix.length);
      const restPart = displayText.slice(matchedPrefix.length);
      textHtml = `<span class="ls-predict-completion"><span class="ls-predict-prefix">${escapeHtml(typedPart)}</span><span class="ls-predict-word">${escapeHtml(restPart)}</span></span>`;
    } else {
      textHtml = `<span class="ls-predict-word">${escapeHtml(displayText)}</span>`;
    }

    const detailHint =
      typeof candidate.detailHint === 'string' ? candidate.detailHint.trim() : '';
    const hintHtml = detailHint
      ? `<span class="ls-predict-hint">${escapeHtml(detailHint)}</span>`
      : '';

    predictCapsuleEl.innerHTML =
      `<span class="ls-predict-text">${textHtml}</span>` +
      hintHtml +
      `<span class="ls-keycap">Tab</span>`;

    predictCapsuleEl.classList.remove('ls-hidden');

    const capRect = predictCapsuleEl.getBoundingClientRect();
    const cw = capRect.width || 140;
    const ch = capRect.height || 28;
    const margin = 10;
    const gap = 8;

    // Strictly avoid overlapping the caret's vertical text line; flip ABOVE for bottom-of-screen chat boxes
    const spaceBelow = window.innerHeight - caretRect.bottom;
    let top;
    if (spaceBelow < 118 && caretRect.top - ch - gap >= margin) {
      top = caretRect.top - ch - gap;
    } else if (caretRect.bottom + ch + gap <= window.innerHeight - margin) {
      top = caretRect.bottom + gap;
    } else {
      top = Math.max(margin, caretRect.top - ch - gap);
    }

    const left = Math.max(
      margin,
      Math.min(window.innerWidth - cw - margin, caretRect.left)
    );

    predictCapsuleEl.style.left = `${Math.round(left)}px`;
    predictCapsuleEl.style.top = `${Math.round(top)}px`;
  }

  function acceptActivePrediction() {
    if (!activePrediction || !activeEl || !activeEl.isConnected) {
      hidePredictionCapsule();
      return false;
    }

    const { matchedPrefix, candidate, caretOffset, textSnapshot } = activePrediction;
    const currentCaret = getCaretInfo(activeEl);
    hidePredictionCapsule();

    if (!currentCaret || currentCaret.text !== textSnapshot || currentCaret.offset !== caretOffset) {
      return false;
    }

    const replacedLen = Math.max(0, Number(candidate.replacedPrefixLength) || 0);
    const insertionText = String(candidate.insertionText || '');
    const replaceStart = Math.max(0, caretOffset - replacedLen);
    const replaceEnd = caretOffset;

    cancelNeuralAnalyze();
    cancelAIMath();
    const ok = runProgrammaticEdit(() =>
      replaceEditorRange(activeEl, replaceStart, replaceEnd, insertionText)
    );
    if (ok) {
      const contextBeforeCaret =
        typeof textSnapshot === 'string'
          ? textSnapshot.slice(Math.max(0, replaceStart - 120), replaceEnd)
          : matchedPrefix || '';
      sendBgMessage({
        type: 'ACTION',
        action: 'recordPrediction',
        text: matchedPrefix || '',
        replacement: insertionText,
        displayText: String(candidate.displayText || insertionText),
        source: String(candidate.source || ''),
        contextBeforeCaret,
        language: lastLanguage,
        siteHost: SITE_HOST,
        replacedPrefixLength: replacedLen
      });
      scheduleAnalyze(activeEl);
    }
    return ok;
  }

  // =========================================================================
  // Double-Click Contextual Synonym Picker (Shadow-DOM Liquid Glass Bar)
  // =========================================================================
  function doesRangeOverlapActiveIssue(start, end) {
    if (!currentIssues.length) return false;
    for (let i = 0; i < currentIssues.length; i += 1) {
      const iss = currentIssues[i];
      const issStart = Math.max(0, Number(iss.start) || 0);
      const issEnd = issStart + Math.max(0, Number(iss.length) || 0);
      if (issEnd > issStart && start < issEnd && issStart < end) {
        return true;
      }
    }
    return false;
  }

  function preserveWordCasing(originalWord, candidate) {
    const clean = String(candidate || '').trim();
    if (!clean || !originalWord) return clean;
    if (originalWord === originalWord.toUpperCase() && originalWord !== originalWord.toLowerCase()) {
      return clean.toUpperCase();
    }
    const first = originalWord.charAt(0);
    if (first === first.toUpperCase() && first !== first.toLowerCase()) {
      return clean.charAt(0).toUpperCase() + clean.slice(1);
    }
    return clean;
  }

  function hideSynonymBar() {
    synonymSeq += 1;
    activeSynonymState = null;
    if (synonymBarEl) {
      synonymBarEl.classList.add('ls-hidden');
    }
  }

  function positionSynonymBar(anchorRect) {
    if (!synonymBarEl || !anchorRect) return;
    const margin = 10;
    const gap = 8;
    const barRect = synonymBarEl.getBoundingClientRect();
    const bw = barRect.width || 240;
    const bh = barRect.height || 32;

    // Position cleanly ABOVE the selected word (strictly avoiding the text line!)
    let top;
    if (anchorRect.top - bh - gap >= margin) {
      top = anchorRect.top - bh - gap;
    } else {
      top = Math.min(window.innerHeight - bh - margin, anchorRect.bottom + gap);
    }

    const anchorCenterX = anchorRect.left + (anchorRect.width || 0) / 2;
    const left = Math.max(
      margin,
      Math.min(window.innerWidth - bw - margin, anchorCenterX - bw / 2)
    );

    synonymBarEl.style.left = `${Math.round(left)}px`;
    synonymBarEl.style.top = `${Math.round(top)}px`;
  }

  function showSynonymBar(payload) {
    if (!payload || !payload.el || payload.el !== activeEl || !payload.el.isConnected) {
      hideSynonymBar();
      return;
    }
    if (settings.enableSynonyms === false || isBridgeOffline || isSitePaused()) {
      hideSynonymBar();
      return;
    }
    if (!Array.isArray(payload.synonyms) || !payload.synonyms.length || !payload.anchorRect) {
      hideSynonymBar();
      return;
    }

    ensureShadowUI();
    updateAdaptiveTheme(payload.el);

    // Strict mutual exclusion: opening Synonym bar closes Issue/Studio/Predictive/QuickAction popovers
    hideIssueCard();
    if (isStudioOpen) closeStudioCard();
    hidePredictionCapsule();
    hideQuickActionBar();

    const items = payload.synonyms.slice(0, MAX_SYNONYM_PILLS);
    activeSynonymState = { ...payload, synonyms: items };

    const pillsMarkup = items
      .map(
        (syn, idx) =>
          `<button type="button" class="ls-synonym-pill" role="option" data-syn-idx="${idx}">${escapeHtml(syn)}</button>`
      )
      .join('');

    synonymBarEl.innerHTML =
      `<div class="ls-synonym-pills">${pillsMarkup}</div>` +
      `<span class="ls-synonym-sep" aria-hidden="true"></span>` +
      `<button type="button" class="ls-synonym-close" data-syn-close="1" title="Dismiss" aria-label="Dismiss">&times;</button>`;

    synonymBarEl.onclick = (e) => {
      const closeBtn = e.target.closest('[data-syn-close]');
      if (closeBtn) {
        e.preventDefault();
        e.stopPropagation();
        hideSynonymBar();
        return;
      }
      const pill = e.target.closest('[data-syn-idx]');
      if (!pill) return;
      e.preventDefault();
      e.stopPropagation();
      const idx = parseInt(pill.getAttribute('data-syn-idx') || '-1', 10);
      if (activeSynonymState && idx >= 0 && idx < activeSynonymState.synonyms.length) {
        applySynonymReplacement(activeSynonymState.synonyms[idx]);
      }
    };

    synonymBarEl.classList.remove('ls-hidden');
    positionSynonymBar(payload.anchorRect);
  }

  function applySynonymReplacement(synonym) {
    const state = activeSynonymState;
    hideSynonymBar();
    if (!state || !state.el || state.el !== activeEl || !state.el.isConnected) return false;

    const currentText = getEditorText(state.el);
    if (currentText !== state.textSnapshot) return false;
    if (currentText.slice(state.start, state.end) !== state.word) return false;

    cancelNeuralAnalyze();
    const ok = runProgrammaticEdit(() =>
      replaceEditorRange(state.el, state.start, state.end, synonym)
    );
    if (ok) {
      showUndoToast(state.el, currentText, state.end, `Replaced with "${synonym}"`);
      runAnalyzeNow(state.el);
    }
    return ok;
  }

  async function handleEditorDoubleClick(e) {
    if (settings.enableSynonyms === false || isBridgeOffline || isSitePaused()) {
      return;
    }
    if (hostEl && (e.target === hostEl || (e.composedPath && e.composedPath().includes(hostEl)))) {
      return;
    }

    const target = resolveEditableTarget(getEventDeepTarget(e));
    if (!target) return;
    if (target !== activeEl) {
      attachActiveEditor(target);
    }
    if (!activeEl || !activeEl.isConnected) return;

    // Do not interrupt if clicking directly on an underlined issue
    if (findIssueIndexAtPoint(e.clientX, e.clientY) >= 0) {
      return;
    }

    const selInfo = getSelectedRangeInfo(activeEl);
    if (!selInfo) return;

    const { start, end, word, text, range } = selInfo;
    // Extract single alphabetic word (3...24 chars)
    if (word.length < 3 || word.length > 24 || !/^[\p{L}]{3,24}$/u.test(word)) {
      return;
    }
    // Verify clean word boundaries
    const prevChar = start > 0 ? text.charAt(start - 1) : '';
    const nextChar = end < text.length ? text.charAt(end) : '';
    if ((prevChar && /[\p{L}\p{N}]/u.test(prevChar)) || (nextChar && /[\p{L}\p{N}]/u.test(nextChar))) {
      return;
    }

    // Do NOT trigger if range overlaps an active grammar/spelling underline
    if (
      settings.enableUnderlines !== false &&
      bridgeEnableGrammar !== false &&
      lastAnalyzedText === text &&
      doesRangeOverlapActiveIssue(start, end)
    ) {
      return;
    }

    const sentence = extractEnclosingSentence(text, start, end);
    const seq = ++synonymSeq;
    const clickPoint = { x: e.clientX, y: e.clientY };

    const res = await sendBgMessage({
      type: 'SYNONYMS',
      word,
      sentence,
      siteHost: SITE_HOST
    });

    if (seq !== synonymSeq || target !== activeEl || !activeEl.isConnected) return;
    if (settings.enableSynonyms === false || isBridgeOffline || isSitePaused()) return;
    if (isStudioOpen || openIssueIndex >= 0) return;
    if (!res || !res.ok || !res.data || res.data.paused) return;

    const rawList = Array.isArray(res.data.synonyms) ? res.data.synonyms : [];
    if (!rawList.length) return;

    // Verify text & selection have not changed while waiting for local bridge
    const latestSel = getSelectedRangeInfo(activeEl);
    if (
      !latestSel ||
      latestSel.text !== text ||
      latestSel.start !== start ||
      latestSel.end !== end ||
      latestSel.word !== word
    ) {
      return;
    }

    // Re-check overlap in case an analysis landed while request was in flight
    if (
      settings.enableUnderlines !== false &&
      bridgeEnableGrammar !== false &&
      lastAnalyzedText === text &&
      doesRangeOverlapActiveIssue(start, end)
    ) {
      return;
    }

    const lowerOrig = word.toLowerCase();
    const seen = new Set([lowerOrig]);
    const formatted = [];
    for (let i = 0; i < rawList.length && formatted.length < MAX_SYNONYM_PILLS; i += 1) {
      const candidate = typeof rawList[i] === 'string' ? rawList[i].trim() : '';
      if (!candidate) continue;
      const lowerCand = candidate.toLowerCase();
      if (seen.has(lowerCand)) continue;
      seen.add(lowerCand);
      formatted.push(preserveWordCasing(word, candidate));
    }
    if (!formatted.length) return;

    const anchorRect = getRangeViewportRect(activeEl, start, end, latestSel.range || range, clickPoint);
    if (!anchorRect) return;

    showSynonymBar({
      el: activeEl,
      word,
      start,
      end,
      textSnapshot: text,
      synonyms: formatted,
      anchorRect
    });
  }

  // =========================================================================
  // Floating Liquid Glass Selection Quick-Action Bar (Fix · Pro · Shorten · Translate)
  // =========================================================================
  function isSelectionQuickBarEnabled() {
    return (
      settings.enableSelectionQuickBar !== false &&
      bridgeEnableSelectionQuickBar !== false &&
      !isBridgeOffline &&
      !isSitePaused()
    );
  }

  function cancelQuickActionBarTimer() {
    if (quickBarTimer) {
      clearTimeout(quickBarTimer);
      quickBarTimer = null;
    }
  }

  function hideQuickActionBar(opts) {
    const shouldRecordDismissal = Boolean(opts && opts.recordDismissal);
    const dismissedState =
      shouldRecordDismissal &&
      activeQuickBarState &&
      activeQuickBarState.mode === 'result' &&
      activeQuickBarState.activeActionId !== 'translate' &&
      activeQuickBarState.resultText &&
      !activeQuickBarState.didCopy
        ? {
            original: activeQuickBarState.selectedText,
            suggestion: activeQuickBarState.resultText,
            tone: quickActionToneForId(activeQuickBarState.activeActionId),
            language: lastLanguage || 'en'
          }
        : null;
    cancelQuickActionBarTimer();
    quickBarSeq += 1;
    activeQuickBarState = null;
    if (quickActionBarEl) {
      quickActionBarEl.classList.add('ls-hidden');
      quickActionBarEl.classList.remove('ls-quickbar-result');
    }
    if (dismissedState) {
      sendRewriteFeedback('rewrite_dismissed', dismissedState);
    }
  }

  function positionQuickActionBar(anchorRect) {
    if (!quickActionBarEl || !anchorRect) return;
    const margin = 10;
    const gap = 8;
    const barRect = quickActionBarEl.getBoundingClientRect();
    const bw = barRect.width || 240;
    const bh = barRect.height || 32;

    // Position cleanly ABOVE the selection (strictly avoiding the selected text line)
    let top;
    if (anchorRect.top - bh - gap >= margin) {
      top = anchorRect.top - bh - gap;
    } else if (anchorRect.bottom + bh + gap <= window.innerHeight - margin) {
      top = anchorRect.bottom + gap;
    } else {
      top = Math.max(margin, window.innerHeight - bh - margin);
    }

    const anchorCenterX = anchorRect.left + (anchorRect.width || 0) / 2;
    const left = Math.max(
      margin,
      Math.min(window.innerWidth - bw - margin, anchorCenterX - bw / 2)
    );

    quickActionBarEl.style.left = `${Math.round(left)}px`;
    quickActionBarEl.style.top = `${Math.round(top)}px`;
  }

  function copyTextToClipboard(text) {
    const value = String(text || '');
    if (!value) return;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(value).catch(() => {
        fallbackCopyText(value);
      });
      return;
    }
    fallbackCopyText(value);
  }

  function fallbackCopyText(value) {
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', 'true');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    } catch (_) {
      // Clipboard blocked by page policy.
    }
  }

  const SUPPORTED_LANG_CODES = new Set([
    'en', 'uk', 'ru', 'he', 'ko', 'ar', 'hi', 'el', 'be', 'bg', 'kk', 'sr', 'de', 'fr', 'es', 'pt', 'pl', 'tr'
  ]);

  function formatLangCodeUpper(code) {
    const val = String(code || '').trim().toLowerCase();
    if (SUPPORTED_LANG_CODES.has(val)) return val.toUpperCase();
    return '';
  }

  function renderQuickActionBar() {
    if (!quickActionBarEl || !activeQuickBarState) {
      hideQuickActionBar();
      return;
    }
    const state = activeQuickBarState;
    if (!state.el || state.el !== activeEl || !state.el.isConnected) {
      hideQuickActionBar();
      return;
    }

    if (state.mode === 'actions') {
      quickActionBarEl.classList.remove('ls-quickbar-result');
      const btnsHtml = QUICK_BAR_ACTIONS.map(
        (act) =>
          `<button type="button" class="ls-quickbar-btn" data-qb-action="${act.id}">${escapeHtml(act.label)}</button>`
      ).join('');

      quickActionBarEl.innerHTML =
        `<div class="ls-quickbar-pill-row">` +
        btnsHtml +
        `<span class="ls-synonym-sep" aria-hidden="true"></span>` +
        `<button type="button" class="ls-synonym-close" data-qb-act="close" title="Dismiss" aria-label="Dismiss">&times;</button>` +
        `</div>`;
    } else if (state.mode === 'loading') {
      quickActionBarEl.classList.remove('ls-quickbar-result');
      const loadingText = state.loadingLabel || 'Refining…';
      quickActionBarEl.innerHTML =
        `<div class="ls-quickbar-loading">` +
        `<span class="ls-spinner" aria-hidden="true"></span>` +
        `<span>${escapeHtml(loadingText)}</span>` +
        `<span class="ls-synonym-sep" aria-hidden="true"></span>` +
        `<button type="button" class="ls-synonym-close" data-qb-act="close" title="Cancel" aria-label="Cancel">&times;</button>` +
        `</div>`;
    } else if (state.mode === 'result') {
      quickActionBarEl.classList.add('ls-quickbar-result');
      const headerLabel = state.directionBadge
        ? `${state.actionLabel} · ${state.directionBadge}`
        : state.actionLabel || 'Result';
      const formattedProvider = state.providerLabel ? formatProviderBadge(state.providerLabel) : '';
      const providerMarkup = formattedProvider
        ? `<span class="ls-quickbar-provider" title="${escapeHtml(state.providerLabel)}">${escapeHtml(formattedProvider)}</span>`
        : '';

      quickActionBarEl.innerHTML = `
        <div class="ls-quickbar-result-head">
          <div class="ls-quickbar-result-title">
            <span>${escapeHtml(headerLabel)}</span>
            ${providerMarkup}
          </div>
          <button type="button" class="ls-icon-btn" data-qb-act="close" title="Dismiss" aria-label="Dismiss">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
        </div>
        <div class="ls-quickbar-result-body">${escapeHtml(state.resultText)}</div>
        <div class="ls-quickbar-result-footer">
          <button type="button" class="ls-quiet-btn" data-qb-act="back">Back</button>
          <div class="ls-quickbar-footer-actions">
            <button type="button" class="ls-tinted-btn" data-qb-act="copy">${state.didCopy ? 'Copied' : 'Copy'}</button>
            <button type="button" class="ls-accent-btn" data-qb-act="replace" title="Replace selected text (⌘/)">Replace<span class="ls-btn-kbd">&#8984;/</span></button>
          </div>
        </div>
      `;
    } else {
      quickActionBarEl.classList.add('ls-quickbar-result');
      quickActionBarEl.innerHTML = `
        <div class="ls-quickbar-result-head">
          <div class="ls-quickbar-result-title">
            <span>${escapeHtml(state.actionLabel || 'Quick Action')}</span>
          </div>
          <button type="button" class="ls-icon-btn" data-qb-act="close" title="Dismiss" aria-label="Dismiss">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
        </div>
        <div class="ls-quickbar-error">${escapeHtml(state.errorText || 'No changes suggested.')}</div>
        <div class="ls-quickbar-result-footer">
          <button type="button" class="ls-quiet-btn" data-qb-act="back">Back</button>
          <button type="button" class="ls-quiet-btn" data-qb-act="close">Dismiss</button>
        </div>
      `;
    }

    quickActionBarEl.onclick = (e) => {
      const actionBtn = e.target.closest('[data-qb-action]');
      if (actionBtn) {
        e.preventDefault();
        e.stopPropagation();
        const actionId = actionBtn.getAttribute('data-qb-action');
        if (actionId) {
          runQuickActionBarCommand(actionId);
        }
        return;
      }

      const actBtn = e.target.closest('[data-qb-act]');
      if (!actBtn) return;
      e.preventDefault();
      e.stopPropagation();
      const act = actBtn.getAttribute('data-qb-act');
      if (act === 'close') {
        hideQuickActionBar({ recordDismissal: true });
      } else if (act === 'back') {
        if (activeQuickBarState) {
          if (
            activeQuickBarState.mode === 'result' &&
            activeQuickBarState.activeActionId !== 'translate' &&
            activeQuickBarState.resultText &&
            !activeQuickBarState.didCopy
          ) {
            sendRewriteFeedback('rewrite_dismissed', {
              original: activeQuickBarState.selectedText,
              suggestion: activeQuickBarState.resultText,
              tone: quickActionToneForId(activeQuickBarState.activeActionId),
              language: lastLanguage || 'en'
            });
          }
          quickBarSeq += 1;
          activeQuickBarState = {
            ...activeQuickBarState,
            mode: 'actions',
            activeActionId: null,
            resultText: '',
            errorText: '',
            didCopy: false
          };
          renderQuickActionBar();
        }
      } else if (act === 'copy') {
        if (activeQuickBarState && activeQuickBarState.resultText) {
          copyTextToClipboard(activeQuickBarState.resultText);
          if (!activeQuickBarState.didCopy && activeQuickBarState.activeActionId !== 'translate') {
            sendRewriteFeedback('rewrite_accepted', {
              original: activeQuickBarState.selectedText,
              suggestion: activeQuickBarState.resultText,
              tone: quickActionToneForId(activeQuickBarState.activeActionId),
              language: lastLanguage || 'en'
            });
          }
          activeQuickBarState = { ...activeQuickBarState, didCopy: true };
          renderQuickActionBar();
        }
      } else if (act === 'replace') {
        applyQuickActionReplacement();
      }
    };

    quickActionBarEl.classList.remove('ls-hidden');
    positionQuickActionBar(state.anchorRect);
  }

  function showQuickActionBar(payload) {
    if (!payload || !payload.el || payload.el !== activeEl || !payload.el.isConnected) {
      hideQuickActionBar();
      return;
    }
    if (!isSelectionQuickBarEnabled() || !payload.anchorRect) {
      hideQuickActionBar();
      return;
    }

    ensureShadowUI();
    updateAdaptiveTheme(payload.el);

    // Strict mutual exclusion: opening Quick-Action Bar closes Issue/Studio/Synonym/Predictive popovers
    hideIssueCard();
    if (isStudioOpen) closeStudioCard();
    hidePredictionCapsule();
    hideSynonymBar();

    activeQuickBarState = {
      el: payload.el,
      selectedText: payload.selectedText,
      start: payload.start,
      end: payload.end,
      textSnapshot: payload.textSnapshot,
      anchorRect: payload.anchorRect,
      mode: 'actions',
      activeActionId: null,
      actionLabel: '',
      loadingLabel: 'Refining…',
      resultText: '',
      providerLabel: '',
      directionBadge: '',
      errorText: '',
      didCopy: false
    };

    renderQuickActionBar();
  }

  async function runQuickActionBarCommand(actionId) {
    const state = activeQuickBarState;
    if (!state || !state.el || state.el !== activeEl || !state.el.isConnected) {
      hideQuickActionBar();
      return;
    }

    const meta = QUICK_BAR_ACTIONS.find((a) => a.id === actionId) || QUICK_BAR_ACTIONS[0];
    const seq = ++quickBarSeq;

    activeQuickBarState = {
      ...state,
      mode: 'loading',
      activeActionId: meta.id,
      actionLabel: meta.doneLabel,
      loadingLabel: meta.loadingLabel,
      resultText: '',
      providerLabel: '',
      directionBadge: '',
      errorText: '',
      didCopy: false
    };
    renderQuickActionBar();

    let res;
    if (meta.id === 'translate') {
      res = await sendBgMessage({
        type: 'TRANSLATE',
        text: state.selectedText,
        siteHost: SITE_HOST,
        appContext: detectBrowserAppContext(),
        pageTitle: document.title || ''
      });
    } else {
      res = await sendBgMessage({
        type: 'QUICK_ACTION',
        action: meta.id,
        text: state.selectedText,
        siteHost: SITE_HOST,
        appContext: detectBrowserAppContext(),
        pageTitle: document.title || ''
      });
    }

    if (seq !== quickBarSeq || !activeQuickBarState || activeQuickBarState.el !== activeEl) {
      return;
    }

    if (!res || !res.ok || res.offline || !res.data || res.data.ok === false) {
      activeQuickBarState = {
        ...activeQuickBarState,
        mode: 'error',
        errorText: (res && res.error) || 'Could not reach LingvoSwitch local engine.'
      };
      renderQuickActionBar();
      return;
    }

    let outputText = '';
    let providerLabel = typeof res.data.providerLabel === 'string' ? res.data.providerLabel.trim() : '';
    let directionBadge = '';

    if (meta.id === 'translate') {
      if (Array.isArray(res.data.candidates) && res.data.candidates.length > 0) {
        const first = res.data.candidates[0];
        if (first && typeof first.rewrittenText === 'string') {
          outputText = first.rewrittenText.trim();
        }
        if (!providerLabel && first && typeof first.providerLabel === 'string') {
          providerLabel = first.providerLabel.trim();
        }
      }
      if (!outputText && typeof res.data.result === 'string') {
        outputText = res.data.result.trim();
      }
      const src = formatLangCodeUpper(res.data.sourceLanguage);
      const dst = formatLangCodeUpper(res.data.targetLanguage);
      if (src && dst && src !== dst) {
        directionBadge = `${src} → ${dst}`;
      }
    } else {
      outputText = typeof res.data.result === 'string' ? res.data.result.trim() : '';
    }

    if (!outputText) {
      activeQuickBarState = {
        ...activeQuickBarState,
        mode: 'error',
        errorText: 'No suggestion returned for this selection.'
      };
      renderQuickActionBar();
      return;
    }

    activeQuickBarState = {
      ...activeQuickBarState,
      mode: 'result',
      resultText: outputText,
      providerLabel,
      directionBadge,
      errorText: '',
      didCopy: false
    };
    renderQuickActionBar();
  }

  function applyQuickActionReplacement() {
    const state = activeQuickBarState;
    if (!state || state.mode !== 'result' || !state.resultText) return false;
    if (!state.el || state.el !== activeEl || !state.el.isConnected) {
      hideQuickActionBar();
      return false;
    }

    const currentText = getEditorText(state.el);
    let targetStart = state.start;
    let targetEnd = state.end;
    if (currentText.slice(targetStart, targetEnd) !== state.selectedText) {
      const searchFrom = Math.max(0, state.start - 24);
      const found = currentText.indexOf(state.selectedText, searchFrom);
      if (found < 0 || found > state.start + 24) {
        hideQuickActionBar();
        return false;
      }
      targetStart = found;
      targetEnd = found + state.selectedText.length;
    }

    const replacement = state.resultText;
    const actionLabel = state.actionLabel || 'Edit';
    const isTranslateAction = state.activeActionId === 'translate';
    const actionTone = quickActionToneForId(state.activeActionId);
    const alreadyCopied = Boolean(state.didCopy);
    hideQuickActionBar({ recordDismissal: false });
    cancelNeuralAnalyze();

    const ok = runProgrammaticEdit(() =>
      replaceEditorRange(state.el, targetStart, targetEnd, replacement)
    );
    if (ok) {
      showUndoToast(
        state.el,
        currentText,
        targetEnd,
        `${actionLabel} applied`
      );
      if (!isTranslateAction) {
        sendBgMessage({
          type: 'ACTION',
          action: 'recordFix',
          text: state.selectedText,
          replacement,
          language: lastLanguage,
          siteHost: SITE_HOST
        });
        if (!alreadyCopied) {
          sendRewriteFeedback('rewrite_accepted', {
            original: state.selectedText,
            suggestion: replacement,
            tone: actionTone,
            language: lastLanguage || 'en'
          });
        }
      }
      runAnalyzeNow(state.el);
    }
    return ok;
  }

  function scheduleQuickActionBarCheck(target, opts) {
    cancelQuickActionBarTimer();
    if (!isSelectionQuickBarEnabled()) return;
    const editor = target && isEligibleEditable(target) ? target : activeEl;
    if (!editor || !editor.isConnected) return;

    const fromDoubleClick = Boolean(opts && opts.fromDoubleClick);
    const fallbackPoint = opts && opts.point ? opts.point : null;

    quickBarTimer = setTimeout(() => {
      quickBarTimer = null;
      if (!isSelectionQuickBarEnabled()) return;
      if (isStudioOpen || openIssueIndex >= 0 || activeSynonymState) return;
      if (!editor.isConnected) return;
      if (editor !== activeEl) {
        attachActiveEditor(editor);
      }
      if (!activeEl || !activeEl.isConnected) return;

      const selInfo = getSelectedRangeInfo(activeEl);
      if (!selInfo || !selInfo.word) {
        if (activeQuickBarState && activeQuickBarState.mode === 'actions') {
          hideQuickActionBar();
        }
        return;
      }

      const selectedText = selInfo.word;
      if (selectedText.length < QUICK_BAR_MIN_CHARS || selectedText.length > QUICK_BAR_MAX_CHARS) {
        if (activeQuickBarState && activeQuickBarState.mode === 'actions') {
          hideQuickActionBar();
        }
        return;
      }

      // Let Double-Click Synonyms handle single-word double-clicks when synonyms are enabled
      if (
        fromDoubleClick &&
        settings.enableSynonyms !== false &&
        selectedText.length <= 24 &&
        /^[\p{L}]{3,24}$/u.test(selectedText)
      ) {
        return;
      }

      // Skip re-rendering if the exact same selection already has an open Quick-Action Bar
      if (
        activeQuickBarState &&
        activeQuickBarState.el === activeEl &&
        activeQuickBarState.start === selInfo.start &&
        activeQuickBarState.end === selInfo.end &&
        activeQuickBarState.selectedText === selectedText
      ) {
        return;
      }

      const anchorRect = getRangeViewportRect(
        activeEl,
        selInfo.start,
        selInfo.end,
        selInfo.range,
        fallbackPoint
      );
      if (!anchorRect) return;

      showQuickActionBar({
        el: activeEl,
        selectedText,
        start: selInfo.start,
        end: selInfo.end,
        textSnapshot: selInfo.text,
        anchorRect
      });
    }, QUICK_BAR_DEBOUNCE_MS);
  }

  // =========================================================================
  // 1-Click Undo Toast
  // =========================================================================
  function hideUndoToast() {
    if (undoTimer) {
      clearTimeout(undoTimer);
      undoTimer = null;
    }
    if (undoToastEl) {
      undoToastEl.classList.add('ls-hidden');
    }
  }

  function scheduleUndoToastDismiss() {
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      undoTimer = null;
      hideUndoToast();
    }, UNDO_TOAST_MS);
  }

  function showUndoToast(el, previousText, previousCaret, label) {
    ensureShadowUI();
    lastUndoState = {
      el,
      previousText,
      previousCaret,
      appliedText: el && el.isConnected ? getEditorText(el) : '',
      label
    };
    if (!undoToastEl) return;

    undoToastEl.innerHTML =
      `<span class="ls-undo-msg">${escapeHtml(label)}</span>` +
      `<button type="button" class="ls-undo-btn" data-undo="run">Undo</button>` +
      `<span class="ls-keycap">&#8984;Z</span>`;

    undoToastEl.onclick = (e) => {
      const btn = e.target.closest('[data-undo="run"]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      performUndo();
    };

    undoToastEl.classList.remove('ls-hidden');
    const toastRect = undoToastEl.getBoundingClientRect();
    const tw = toastRect.width || 190;
    const th = toastRect.height || 32;
    const editorRect = el && el.isConnected ? el.getBoundingClientRect() : null;

    let left = window.innerWidth - tw - 16;
    let top = window.innerHeight - th - 16;
    if (editorRect && editorRect.bottom > 40 && editorRect.top < window.innerHeight) {
      left = Math.max(12, Math.min(window.innerWidth - tw - 12, editorRect.right - tw));
      if (editorRect.bottom + th + 10 <= window.innerHeight - 8) {
        top = editorRect.bottom + 8;
      } else {
        top = Math.max(12, editorRect.top - th - 8);
      }
    }

    undoToastEl.style.left = `${Math.round(left)}px`;
    undoToastEl.style.top = `${Math.round(top)}px`;
    scheduleUndoToastDismiss();
  }

  function performUndo() {
    const snap = lastUndoState;
    lastUndoState = null;
    hideUndoToast();
    hideSynonymBar();
    hideQuickActionBar();
    cancelNeuralAnalyze();
    if (!snap || !snap.el || !snap.el.isConnected) return;

    const targetNorm = normalizeEditorText(snap.previousText);
    const targetTypo = normalizeTypographyForMatch(snap.previousText);
    const matchesPrevious = () => {
      const cur = getEditorText(snap.el);
      return (
        normalizeEditorText(cur) === targetNorm ||
        normalizeTypographyForMatch(cur) === targetTypo
      );
    };

    let revertedNatively = false;
    runProgrammaticEdit(() => {
      try {
        const beforeUndoNorm = normalizeEditorText(getEditorText(snap.el));
        const isClean =
          !snap.appliedText || beforeUndoNorm === normalizeEditorText(snap.appliedText);
        if (isClean) {
          if (document.activeElement !== snap.el && !snap.el.contains(document.activeElement)) {
            snap.el.focus({ preventScroll: true });
          }
          if (document.activeElement === snap.el || snap.el.contains(document.activeElement)) {
            if (matchesPrevious()) {
              revertedNatively = true;
              return;
            }
            document.execCommand('undo', false, null);
            if (matchesPrevious()) {
              revertedNatively = true;
            }
          }
        }
      } catch (_) {}
    });

    if (!revertedNatively && !matchesPrevious()) {
      replaceWholeTextInEditor(snap.el, snap.previousText, snap.previousCaret);
    }
    scheduleAnalyze(snap.el);
  }

  // =========================================================================
  // Native-Safe Text Replacement (React / Vue / Slate / ProseMirror / Lexical)
  // =========================================================================
  function runProgrammaticEdit(fn) {
    programmaticEditDepth += 1;
    try {
      return fn();
    } finally {
      programmaticEditDepth = Math.max(0, programmaticEditDepth - 1);
    }
  }

  function restoreContentEditableCaret(el, caretOffset) {
    if (!el || !el.isConnected || isFormControl(el) || typeof caretOffset !== 'number') return;
    try {
      const map = buildContentEditableMap(el);
      const clamped = Math.max(0, Math.min(map.fullText.length, caretOffset));
      const range = rangeFromOffsets(map, clamped, clamped);
      if (range) {
        selectRangeInEditor(el, range);
      }
    } catch (_) {}
  }

  function setNativeInputValue(el, value) {
    const proto =
      el.tagName === 'TEXTAREA'
        ? window.HTMLTextAreaElement && window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement && window.HTMLInputElement.prototype;
    const descriptor = proto && Object.getOwnPropertyDescriptor(proto, 'value');
    if (descriptor && typeof descriptor.set === 'function') {
      descriptor.set.call(el, value);
    } else {
      el.value = value;
    }
  }

  function dispatchSyntheticBeforeInput(el, replacement, targetRange) {
    try {
      const replacementStr = String(replacement == null ? '' : replacement);
      const isDelete = replacementStr.length === 0;
      const init = {
        bubbles: true,
        cancelable: true,
        inputType: isDelete ? 'deleteContentBackward' : 'insertReplacementText',
        data: isDelete ? null : replacementStr
      };
      if (!isDelete && typeof DataTransfer === 'function') {
        try {
          const dt = new DataTransfer();
          dt.setData('text/plain', replacementStr);
          init.dataTransfer = dt;
        } catch (_) {}
      }
      if (targetRange) {
        init.targetRanges = [targetRange];
      }
      let ev;
      try {
        ev = new InputEvent('beforeinput', init);
      } catch (_) {
        delete init.targetRanges;
        try {
          ev = new InputEvent('beforeinput', init);
        } catch (__) {
          delete init.dataTransfer;
          ev = new InputEvent('beforeinput', init);
        }
      }
      const notCancelled = el.dispatchEvent(ev);
      return {
        dispatched: true,
        defaultPrevented: Boolean(ev.defaultPrevented || notCancelled === false)
      };
    } catch (_) {
      return { dispatched: false, defaultPrevented: false };
    }
  }

  function dispatchSyntheticPaste(el, text) {
    try {
      const dt = new DataTransfer();
      dt.setData('text/plain', text);
      const pasteEvent = new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: dt
      });
      const notCancelled = el.dispatchEvent(pasteEvent);
      return {
        dispatched: true,
        defaultPrevented: Boolean(pasteEvent.defaultPrevented || notCancelled === false)
      };
    } catch (_) {
      return { dispatched: false, defaultPrevented: false };
    }
  }

  function tryRevertPartialMutation(el, normalizedBefore) {
    if (normalizeEditorText(getEditorText(el)) === normalizedBefore) {
      return true;
    }
    try {
      document.execCommand('undo', false, null);
    } catch (_) {}
    return normalizeEditorText(getEditorText(el)) === normalizedBefore;
  }

  function selectRangeInEditor(el, range) {
    if (!el || !range) return null;
    el.focus({ preventScroll: true });
    const sel = window.getSelection();
    if (!sel) return null;
    sel.removeAllRanges();
    sel.addRange(range);
    return sel;
  }

  function selectAllContentsForWholeReplace(el, preferNodeRange) {
    if (!el || !el.isConnected) return null;
    const map = buildContentEditableMap(el);

    if (map.hasRichFormatting || map.hasProtectedSubtree) {
      // HARD-BLOCK execCommand('selectAll') and range.selectNodeContents(el) so rich DOM
      // (<ol><li>, <strong>, links, tables, media) and protected subtrees (quoted cards,
      // non-editable chips) are NEVER overwritten with flat plain text.
      return null;
    }

    el.focus({ preventScroll: true });
    const sel = window.getSelection();
    if (!sel) return null;

    if (!preferNodeRange) {
      try {
        const selected = document.execCommand('selectAll', false, null);
        if (selected && sel.rangeCount > 0) {
          const r = sel.getRangeAt(0);
          if (el.contains(r.startContainer) && el.contains(r.endContainer)) {
            return r;
          }
        }
      } catch (_) {}
    }

    // First-text-node .. last-text-node Range (required by Slate / Lexical / CKEditor5 / Draft.js)
    let range = null;
    if (map.fullText.length > 0) {
      range = rangeFromOffsets(map, 0, map.fullText.length);
    }
    if (!range) {
      range = document.createRange();
      range.selectNodeContents(el);
    }
    sel.removeAllRanges();
    sel.addRange(range);
    return range;
  }

  function replaceEditorRange(el, start, end, replacement) {
    if (!el || !el.isConnected) return false;
    const replacementStr = String(replacement == null ? '' : replacement);
    const isDelete = replacementStr.length === 0;

    if (isFormControl(el)) {
      const before = el.value || '';
      const s = Math.max(0, Math.min(before.length, start));
      const e = Math.max(s, Math.min(before.length, end));
      const expected = before.slice(0, s) + replacementStr + before.slice(e);
      const normalizedExpected = normalizeEditorText(expected);

      el.focus({ preventScroll: true });
      el.setSelectionRange(s, e);

      let execOk = false;
      try {
        execOk = isDelete
          ? document.execCommand('delete', false, null)
          : document.execCommand('insertText', false, replacementStr);
      } catch (_) {
        execOk = false;
      }

      if (!execOk || normalizeEditorText(el.value || '') !== normalizedExpected) {
        setNativeInputValue(el, expected);
        const caret = s + replacementStr.length;
        try {
          el.setSelectionRange(caret, caret);
        } catch (_) {}
        try {
          el.dispatchEvent(
            new InputEvent('input', {
              bubbles: true,
              cancelable: false,
              inputType: isDelete ? 'deleteContentBackward' : 'insertReplacementText',
              data: isDelete ? null : replacementStr
            })
          );
        } catch (_) {
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return normalizeEditorText(el.value || '') === normalizedExpected;
    }

    // ContentEditable / CKEditor5 / ProseMirror / Slate / Lexical / Draft.js / Gmail
    const map = buildContentEditableMap(el);
    const beforeText = map.fullText;
    const s = Math.max(0, Math.min(beforeText.length, start));
    const e = Math.max(s, Math.min(beforeText.length, end));
    const expectedText = beforeText.slice(0, s) + replacementStr + beforeText.slice(e);
    const normalizedBefore = normalizeEditorText(beforeText);
    const normalizedExpected = normalizeEditorText(expectedText);
    const typoExpected = normalizeTypographyForMatch(expectedText);

    if (normalizedBefore === normalizedExpected) {
      return true;
    }

    const matchesExpected = () => {
      const cur = getEditorText(el);
      return (
        normalizeEditorText(cur) === normalizedExpected ||
        normalizeTypographyForMatch(cur) === typoExpected
      );
    };

    const initialRange = rangeFromOffsets(map, s, e);
    if (!initialRange) return false;

    // Strategy 1: Native execCommand('delete' | 'insertText') with exact/smart-quote verification
    if (!selectRangeInEditor(el, initialRange)) return false;
    try {
      if (isDelete) {
        document.execCommand('delete', false, null);
      } else {
        document.execCommand('insertText', false, replacementStr);
      }
    } catch (_) {}
    if (matchesExpected()) return true;

    // If Strategy 1 partially mutated DOM, revert cleanly or abort so caller recovers with whole-text replace
    if (!tryRevertPartialMutation(el, normalizedBefore)) {
      return false;
    }

    // Strategy 2: Synthetic beforeinput ('deleteContentBackward' | 'insertReplacementText' + DataTransfer)
    let freshMap = buildContentEditableMap(el);
    let freshRange = rangeFromOffsets(freshMap, s, e);
    if (freshRange && selectRangeInEditor(el, freshRange)) {
      const biRes = dispatchSyntheticBeforeInput(el, replacementStr, freshRange);
      if (matchesExpected()) return true;
      if (normalizeEditorText(getEditorText(el)) !== normalizedBefore) {
        if (!tryRevertPartialMutation(el, normalizedBefore)) {
          return false;
        }
      } else if (biRes && biRes.defaultPrevented) {
        // Framework claimed beforeinput (e.g. async reconciliation); do not double-mutate DOM
        return false;
      }
    }

    // Strategy 3: Synthetic ClipboardEvent('paste') with DataTransfer (skip for empty deletions)
    if (!isDelete) {
      freshMap = buildContentEditableMap(el);
      freshRange = rangeFromOffsets(freshMap, s, e);
      if (freshRange && selectRangeInEditor(el, freshRange)) {
        const pasteRes = dispatchSyntheticPaste(el, replacementStr);
        if (matchesExpected()) return true;
        if (normalizeEditorText(getEditorText(el)) !== normalizedBefore) {
          if (!tryRevertPartialMutation(el, normalizedBefore)) {
            return false;
          }
        } else if (pasteRes && pasteRes.defaultPrevented) {
          return false;
        }
      }
    }

    // Strategy 4: Raw DOM mutation fallback ONLY when editor remained cleanly at beforeText.
    // NEVER insert a string containing "\n" directly into a TextNode (collapsed HTML whitespace / desyncs Lexical & ProseMirror).
    if (replacementStr.includes('\n')) {
      return false;
    }
    freshMap = buildContentEditableMap(el);
    if (freshMap.hasRichFormatting && beforeText.slice(s, e).includes('\n')) {
      return false;
    }
    freshRange = rangeFromOffsets(freshMap, s, e);
    if (!freshRange) return false;
    const sel = selectRangeInEditor(el, freshRange);
    if (!sel) return false;
    try {
      freshRange.deleteContents();
      if (!isDelete) {
        const textNode = document.createTextNode(replacementStr);
        freshRange.insertNode(textNode);
        freshRange.setStartAfter(textNode);
      }
      freshRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(freshRange);
      try {
        el.dispatchEvent(
          new InputEvent('input', {
            bubbles: true,
            cancelable: false,
            inputType: isDelete ? 'deleteContentBackward' : 'insertReplacementText',
            data: isDelete ? null : replacementStr
          })
        );
      } catch (_) {
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch (_) {
      return false;
    }

    return matchesExpected();
  }

  function computeMinimalTextDiff(oldStr, newStr) {
    let prefix = 0;
    const minLen = Math.min(oldStr.length, newStr.length);
    while (prefix < minLen && oldStr.charCodeAt(prefix) === newStr.charCodeAt(prefix)) {
      prefix += 1;
    }
    if (prefix > 0) {
      const prevCode = oldStr.charCodeAt(prefix - 1);
      if (prevCode >= 0xd800 && prevCode <= 0xdbff) {
        prefix -= 1;
      }
    }

    let suffix = 0;
    while (
      suffix < oldStr.length - prefix &&
      suffix < newStr.length - prefix &&
      oldStr.charCodeAt(oldStr.length - 1 - suffix) ===
        newStr.charCodeAt(newStr.length - 1 - suffix)
    ) {
      suffix += 1;
    }
    if (suffix > 0) {
      const firstSuffixOld = oldStr.charCodeAt(oldStr.length - suffix);
      const firstSuffixNew = newStr.charCodeAt(newStr.length - suffix);
      if (
        (firstSuffixOld >= 0xdc00 && firstSuffixOld <= 0xdfff) ||
        (firstSuffixNew >= 0xdc00 && firstSuffixNew <= 0xdfff)
      ) {
        suffix -= 1;
      }
    }

    return {
      start: prefix,
      end: oldStr.length - suffix,
      replacement: newStr.slice(prefix, newStr.length - suffix)
    };
  }

  function tokenizeLineForWordDiff(line) {
    const tokens = [];
    let i = 0;
    const len = line.length;
    while (i < len) {
      const start = i;
      const c0 = line.charCodeAt(i);
      const isWs = c0 === 32 || c0 === 9 || c0 === 160;
      if (isWs) {
        while (i < len) {
          const c = line.charCodeAt(i);
          if (c !== 32 && c !== 9 && c !== 160) break;
          i += 1;
        }
      } else {
        while (i < len) {
          const c = line.charCodeAt(i);
          if (c === 32 || c === 9 || c === 160) break;
          i += 1;
        }
      }
      tokens.push({ text: line.slice(start, i), start, end: i, isWs });
    }
    return tokens;
  }

  function computeWordLevelDiffHunks(oldLine, newLine) {
    if (oldLine === newLine) return [];
    const oldTokens = tokenizeLineForWordDiff(oldLine);
    const newTokens = tokenizeLineForWordDiff(newLine);
    const n = oldTokens.length;
    const m = newTokens.length;

    if (n === 0 || m === 0 || n * m > 40000) {
      const d = computeMinimalTextDiff(oldLine, newLine);
      if (d.start === d.end && d.replacement === '') return [];
      return [
        {
          start: d.start,
          end: d.end,
          replacement: d.replacement,
          rawStart: d.start,
          rawEnd: d.end,
          rawReplacement: d.replacement
        }
      ];
    }

    const stride = m + 1;
    const dp = new Int32Array((n + 1) * stride);
    for (let i = n - 1; i >= 0; i -= 1) {
      const row = i * stride;
      const nextRow = (i + 1) * stride;
      const oText = oldTokens[i].text;
      for (let j = m - 1; j >= 0; j -= 1) {
        if (oText === newTokens[j].text) {
          dp[row + j] = dp[nextRow + j + 1] + 1;
        } else {
          const down = dp[nextRow + j];
          const right = dp[row + j + 1];
          dp[row + j] = down >= right ? down : right;
        }
      }
    }

    const hunks = [];
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && oldTokens[i].text === newTokens[j].text) {
        i += 1;
        j += 1;
        continue;
      }
      const oldStart = i < n ? oldTokens[i].start : oldLine.length;
      const newStart = j < m ? newTokens[j].start : newLine.length;
      let oldEnd = oldStart;
      let newEnd = newStart;
      while (i < n || j < m) {
        if (i < n && j < m && oldTokens[i].text === newTokens[j].text) {
          break;
        }
        if (i < n && (j === m || dp[(i + 1) * stride + j] >= dp[i * stride + j + 1])) {
          oldEnd = oldTokens[i].end;
          i += 1;
        } else {
          newEnd = newTokens[j].end;
          j += 1;
        }
      }
      const oldSlice = oldLine.slice(oldStart, oldEnd);
      const newSlice = newLine.slice(newStart, newEnd);
      if (oldSlice !== newSlice) {
        const sub = computeMinimalTextDiff(oldSlice, newSlice);
        hunks.push({
          start: oldStart + sub.start,
          end: oldStart + sub.end,
          replacement: sub.replacement,
          rawStart: oldStart,
          rawEnd: oldEnd,
          rawReplacement: newSlice
        });
      }
    }

    return hunks;
  }

  function replaceWholeTextInEditor(el, newText, restoreCaret) {
    return runProgrammaticEdit(() => {
      if (!el || !el.isConnected) return false;
      const targetText = String(newText == null ? '' : newText);
      const isDeleteAll = targetText.length === 0;
      const formControl = isFormControl(el);
      const initialMap = formControl ? null : buildContentEditableMap(el);
      const oldText = initialMap ? initialMap.fullText : el.value || '';
      const hasProtectedSubtree = Boolean(initialMap && initialMap.hasProtectedSubtree);
      const hasRichFormatting = Boolean(initialMap && initialMap.hasRichFormatting);

      // Composer contains ONLY a quoted card / protected widget and no user text yet — do NOT select or replace.
      if (hasProtectedSubtree && oldText.length === 0) {
        return false;
      }

      const normalizedNew = normalizeEditorText(targetText);
      const typoNew = normalizeTypographyForMatch(targetText);
      const matchesTarget = () => {
        const cur = getEditorText(el);
        return (
          normalizeEditorText(cur) === normalizedNew ||
          normalizeTypographyForMatch(cur) === typoNew
        );
      };

      if (matchesTarget()) {
        if (typeof restoreCaret === 'number') {
          if (formControl) {
            const pos = Math.max(0, Math.min(targetText.length, restoreCaret));
            try {
              el.setSelectionRange(pos, pos);
            } catch (_) {}
          } else {
            restoreContentEditableCaret(el, restoreCaret);
          }
        }
        return true;
      }

      if (formControl) {
        const ok = replaceEditorRange(el, 0, oldText.length, targetText);
        if (ok && typeof restoreCaret === 'number') {
          const pos = Math.max(0, Math.min(targetText.length, restoreCaret));
          try {
            el.setSelectionRange(pos, pos);
          } catch (_) {}
        }
        return ok && matchesTarget();
      }

      // Per-block, word-level surgical replacement:
      // Align line-by-line when line count matches and apply reverse-order word-level diff hunks
      // strictly inside each block's islandId/blockId so <ol><li>, <ul><li>, <p>, and untouched
      // <strong>/<em>/<code>/<a> inline markup & inline media/quoted cards stay 100% intact.
      if (oldText.includes('\n') || hasRichFormatting || hasProtectedSubtree) {
        const oldLines = oldText.split('\n');
        const newLines = targetText.split('\n');
        if (oldLines.length === newLines.length) {
          const textSegs = initialMap.segments.filter((seg) => seg.kind === 'text');
          const findAdjacentTextSegsAt = (absPos) => {
            let prevSeg = null;
            let nextSeg = null;
            for (let sIdx = 0; sIdx < textSegs.length; sIdx += 1) {
              const seg = textSegs[sIdx];
              if (seg.end === absPos) prevSeg = seg;
              if (seg.start === absPos && !nextSeg) nextSeg = seg;
            }
            return { prevSeg, nextSeg };
          };

          const plannedHunks = [];
          let lineOffset = 0;
          let prevPlannedEnd = -1;
          let allLinesValid = true;

          for (let lineIdx = 0; lineIdx < oldLines.length; lineIdx += 1) {
            const oldLine = oldLines[lineIdx];
            const newLine = newLines[lineIdx];
            if (oldLine !== newLine) {
              const lineHunks = computeWordLevelDiffHunks(oldLine, newLine);
              for (let hIdx = 0; hIdx < lineHunks.length; hIdx += 1) {
                const h = lineHunks[hIdx];
                let absStart = lineOffset + h.start;
                let absEnd = lineOffset + h.end;
                let replacement = h.replacement;

                if (absStart === absEnd) {
                  const { prevSeg, nextSeg } = findAdjacentTextSegsAt(absStart);
                  const isTextNodeBoundary = Boolean(
                    prevSeg && nextSeg && prevSeg.node !== nextSeg.node
                  );
                  if (h.rawEnd > h.rawStart && isTextNodeBoundary) {
                    // Non-empty word edit narrowed onto a text-node boundary: keep full word span inside its node.
                    absStart = lineOffset + h.rawStart;
                    absEnd = lineOffset + h.rawEnd;
                    replacement = h.rawReplacement;
                  } else if (
                    h.rawStart === h.rawEnd &&
                    isTextNodeBoundary &&
                    prevSeg.islandId === nextSeg.islandId &&
                    prevSeg.blockId === nextSeg.blockId &&
                    hasRichInlineAncestor(nextSeg.node, initialMap.root) &&
                    !hasRichInlineAncestor(prevSeg.node, initialMap.root) &&
                    absStart > prevPlannedEnd &&
                    absStart > prevSeg.start
                  ) {
                    // Pure insertion right before <strong>/<em>/<code>/<a>: anchor 1 char into preceding plain text
                    // so inserted words stay OUTSIDE the inline formatting tag.
                    absStart -= 1;
                    replacement = oldText.charAt(absStart) + replacement;
                  }
                }

                if (
                  oldText.slice(absStart, absEnd).includes('\n') ||
                  replacement.includes('\n') ||
                  !isOffsetRangeInsideSingleBlockAndIsland(initialMap, absStart, absEnd) ||
                  !rangeFromOffsets(initialMap, absStart, absEnd)
                ) {
                  allLinesValid = false;
                  break;
                }

                plannedHunks.push({ start: absStart, end: absEnd, replacement });
                prevPlannedEnd = absEnd;
              }
            }
            if (!allLinesValid) break;
            lineOffset += oldLine.length + 1;
          }

          if (allLinesValid && plannedHunks.length > 0) {
            let allHunksApplied = true;
            for (let i = plannedHunks.length - 1; i >= 0; i -= 1) {
              const plan = plannedHunks[i];
              if (!replaceEditorRange(el, plan.start, plan.end, plan.replacement)) {
                allHunksApplied = false;
                break;
              }
            }
            if (allHunksApplied && matchesTarget()) {
              restoreContentEditableCaret(el, restoreCaret);
              return true;
            }
            if (hasRichFormatting || hasProtectedSubtree) {
              return matchesTarget();
            }
          } else if (hasRichFormatting || hasProtectedSubtree) {
            // Structural mismatch or cross-boundary hunk on rich/protected DOM:
            // NEVER merge blocks or overwrite rich DOM via selectAll.
            return false;
          }
        } else if (hasRichFormatting) {
          // Line count changed on rich-formatted DOM (<ol><li>, headings, inline formatting):
          // NEVER flatten or destroy rich list/block structure!
          return false;
        }
      }

      // Minimal common prefix/suffix slice preserves untouched spans
      // without ever splitting UTF-16 surrogate pairs.
      const diff = computeMinimalTextDiff(oldText, targetText);
      const sliceStart = diff.start;
      const sliceEnd = diff.end;
      const sliceReplacement = diff.replacement;

      if (hasProtectedSubtree) {
        const islands = getEditableIslands(initialMap);
        if (islands.length === 0) {
          return false;
        }
        const matchingIslands = islands.filter(
          (isl) => sliceStart >= isl.start && sliceEnd <= isl.end
        );
        if (
          matchingIslands.length === 1 &&
          replaceEditorRange(el, sliceStart, sliceEnd, sliceReplacement) &&
          matchesTarget()
        ) {
          restoreContentEditableCaret(el, restoreCaret);
          return true;
        }
        return false;
      }

      if (replaceEditorRange(el, sliceStart, sliceEnd, sliceReplacement) && matchesTarget()) {
        restoreContentEditableCaret(el, restoreCaret);
        return true;
      }

      // HARD-BLOCK selectAllContentsForWholeReplace whenever rich formatting or protected subtrees exist.
      if (hasRichFormatting || hasProtectedSubtree) {
        return matchesTarget();
      }

      // Verified whole-editor fallback for plain (non-rich, non-protected) editors only:
      // Stop immediately once DOM mutates (without clean revert) or matches under smart-quote normalization.
      const selectModes = [false, true];
      for (let m = 0; m < selectModes.length; m += 1) {
        const preferNodeRange = selectModes[m];
        const normalizedBefore = normalizeEditorText(getEditorText(el));

        let range = selectAllContentsForWholeReplace(el, preferNodeRange);
        if (range) {
          try {
            if (isDeleteAll) {
              document.execCommand('delete', false, null);
            } else {
              document.execCommand('insertText', false, targetText);
            }
          } catch (_) {}
          if (matchesTarget()) {
            restoreContentEditableCaret(el, restoreCaret);
            return true;
          }
          if (
            normalizeEditorText(getEditorText(el)) !== normalizedBefore &&
            !tryRevertPartialMutation(el, normalizedBefore)
          ) {
            return false;
          }
        }

        range = selectAllContentsForWholeReplace(el, preferNodeRange);
        if (range) {
          const biRes = dispatchSyntheticBeforeInput(el, targetText, range);
          if (matchesTarget()) {
            restoreContentEditableCaret(el, restoreCaret);
            return true;
          }
          if (normalizeEditorText(getEditorText(el)) !== normalizedBefore) {
            if (!tryRevertPartialMutation(el, normalizedBefore)) {
              return false;
            }
          } else if (biRes && biRes.defaultPrevented) {
            return false;
          }
        }

        if (!isDeleteAll) {
          range = selectAllContentsForWholeReplace(el, preferNodeRange);
          if (range) {
            const pasteRes = dispatchSyntheticPaste(el, targetText);
            if (matchesTarget()) {
              restoreContentEditableCaret(el, restoreCaret);
              return true;
            }
            if (normalizeEditorText(getEditorText(el)) !== normalizedBefore) {
              if (!tryRevertPartialMutation(el, normalizedBefore)) {
                return false;
              }
            } else if (pasteRes && pasteRes.defaultPrevented) {
              return false;
            }
          }
        }
      }

      const finalOk = matchesTarget();
      if (finalOk) {
        restoreContentEditableCaret(el, restoreCaret);
      }
      return finalOk;
    });
  }

  // =========================================================================
  // Applying Fixes, Ignore & Dictionary Actions
  // =========================================================================
  function applySingleIssueFix(index) {
    if (!activeEl || index < 0 || index >= currentIssues.length) return;
    const issue = currentIssues[index];
    const currentText = getEditorText(activeEl);
    const caret = getCaretInfo(activeEl);
    const start = Math.max(0, Number(issue.start) || 0);
    const end = start + Math.max(0, Number(issue.length) || 0);
    const original = String(issue.original || '');
    const replacement = String(issue.replacement || '');

    // Guard against text drift before replacing
    let targetStart = start;
    let targetEnd = end;
    if (original && currentText.slice(start, end) !== original) {
      const searchFrom = Math.max(0, start - 24);
      const found = currentText.indexOf(original, searchFrom);
      if (found < 0 || found > start + 24) {
        hideIssueCard();
        runAnalyzeNow(activeEl);
        return;
      }
      targetStart = found;
      targetEnd = found + original.length;
    }

    hideIssueCard();
    hideSynonymBar();
    hideQuickActionBar();
    cancelNeuralAnalyze();
    const ok = runProgrammaticEdit(() =>
      replaceEditorRange(activeEl, targetStart, targetEnd, replacement)
    );
    if (ok) {
      const catKey = normalizeCategory(issue.category);
      const catMeta = CATEGORY_META[catKey] || CATEGORY_META.grammar;
      showUndoToast(activeEl, currentText, caret ? caret.offset : null, `Fixed ${catMeta.label.toLowerCase()}`);
      sendBgMessage({
        type: 'ACTION',
        action: 'recordFix',
        text: original,
        replacement,
        language: lastLanguage,
        siteHost: SITE_HOST
      });
      const ruleID =
        typeof issue.ruleID === 'string' && issue.ruleID.trim() ? issue.ruleID.trim() : '';
      const habitCategory =
        typeof issue.habitCategory === 'string' && issue.habitCategory.trim()
          ? issue.habitCategory.trim()
          : catMeta.label;
      if (ruleID || issue.habitCategory) {
        sendBgMessage({
          type: 'RULE_FEEDBACK',
          event: 'accepted',
          ruleID: ruleID || `${catKey}:${original.toLowerCase()}`,
          habitCategory,
          forceMute: false,
          siteHost: SITE_HOST
        });
      }
      runAnalyzeNow(activeEl);
    }
  }

  function applyAllIssueFixes() {
    if (!activeEl || !activeEl.isConnected) return false;
    const currentText = getEditorText(activeEl);
    const caret = getCaretInfo(activeEl);
    const fixCount = currentIssues.length;
    hideIssueCard();
    hideSynonymBar();
    hideQuickActionBar();
    cancelNeuralAnalyze();

    if (currentAllFixedText && currentAllFixedText !== currentText) {
      // For contenteditable with non-overlapping issues matching allFixedText, apply in reverse order
      // so rich formatting (bold/links/mentions) outside fixed words stays intact!
      let appliedViaReverseIssues = false;
      if (!isFormControl(activeEl) && currentIssues.length > 0) {
        const sorted = [...currentIssues]
          .map((iss) => ({
            start: Math.max(0, Number(iss.start) || 0),
            end: Math.max(0, Number(iss.start) || 0) + Math.max(0, Number(iss.length) || 0),
            original: String(iss.original || ''),
            replacement: String(iss.replacement || '')
          }))
          .sort((a, b) => a.start - b.start);

        let nonOverlapping = true;
        let simulated = currentText;
        for (let i = 1; i < sorted.length; i += 1) {
          if (sorted[i].start < sorted[i - 1].end) {
            nonOverlapping = false;
            break;
          }
        }
        if (nonOverlapping) {
          for (let i = sorted.length - 1; i >= 0; i -= 1) {
            const item = sorted[i];
            simulated = simulated.slice(0, item.start) + item.replacement + simulated.slice(item.end);
          }
          if (
            normalizeEditorText(simulated) === normalizeEditorText(currentAllFixedText) ||
            normalizeTypographyForMatch(simulated) === normalizeTypographyForMatch(currentAllFixedText)
          ) {
            let runningExpected = currentText;
            let allOk = true;
            runProgrammaticEdit(() => {
              for (let i = sorted.length - 1; i >= 0; i -= 1) {
                const item = sorted[i];
                const nextExpected =
                  runningExpected.slice(0, item.start) +
                  item.replacement +
                  runningExpected.slice(item.end);
                const stepOk = replaceEditorRange(activeEl, item.start, item.end, item.replacement);
                const actualText = getEditorText(activeEl);
                if (
                  !stepOk ||
                  (normalizeEditorText(actualText) !== normalizeEditorText(nextExpected) &&
                    normalizeTypographyForMatch(actualText) !== normalizeTypographyForMatch(nextExpected))
                ) {
                  allOk = false;
                  break;
                }
                runningExpected = nextExpected;
              }
            });
            const finalText = getEditorText(activeEl);
            appliedViaReverseIssues =
              allOk &&
              (normalizeEditorText(finalText) === normalizeEditorText(currentAllFixedText) ||
                normalizeTypographyForMatch(finalText) === normalizeTypographyForMatch(currentAllFixedText));
          }
        }
      }

      const replacedOk = appliedViaReverseIssues || replaceWholeTextInEditor(activeEl, currentAllFixedText, null);
      if (!replacedOk) return false;

      showUndoToast(
        activeEl,
        currentText,
        caret ? caret.offset : null,
        fixCount > 0 ? `Applied ${fixCount} ${fixCount === 1 ? 'fix' : 'fixes'}` : 'Applied polish'
      );
      sendBgMessage({
        type: 'ACTION',
        action: 'recordFix',
        text: currentText,
        replacement: currentAllFixedText,
        language: lastLanguage,
        siteHost: SITE_HOST
      });
      if (isStudioOpen) closeStudioCard();
      runAnalyzeNow(activeEl);
      return true;
    }
    return false;
  }

  function applyWholeTextReplacement(newText, toastLabel) {
    if (!activeEl || !activeEl.isConnected) return false;
    const currentText = getEditorText(activeEl);
    const caret = getCaretInfo(activeEl);
    hideSynonymBar();
    hideQuickActionBar();
    cancelNeuralAnalyze();
    if (replaceWholeTextInEditor(activeEl, newText, null)) {
      showUndoToast(activeEl, currentText, caret ? caret.offset : null, toastLabel);
      runAnalyzeNow(activeEl);
      return true;
    }
    return false;
  }

  function ignoreIssue(index) {
    if (index < 0 || index >= currentIssues.length) return;
    const issue = currentIssues[index];
    const orig = String(issue.original || '').trim();
    const catKey = normalizeCategory(issue.category);
    const catMeta = CATEGORY_META[catKey] || CATEGORY_META.grammar;
    const ruleID =
      typeof issue.ruleID === 'string' && issue.ruleID.trim()
        ? issue.ruleID.trim()
        : orig
        ? `${catKey}:${orig.toLowerCase()}`
        : '';
    const habitCategory =
      typeof issue.habitCategory === 'string' && issue.habitCategory.trim()
        ? issue.habitCategory.trim()
        : catMeta.label;
    if (orig) {
      localIgnoredKeys.add(`${catKey}:${orig.toLowerCase()}`);
      sendBgMessage({
        type: 'ACTION',
        action: 'ignore',
        text: orig,
        language: lastLanguage,
        siteHost: SITE_HOST
      });
    }
    if (ruleID) {
      sendBgMessage({
        type: 'RULE_FEEDBACK',
        event: 'dismissed',
        ruleID,
        habitCategory,
        forceMute: false,
        siteHost: SITE_HOST
      });
    }
    currentIssues = currentIssues.filter((_, idx) => idx !== index);
    currentAllFixedText =
      currentIssues.length > 0 && lastAnalyzedText
        ? computeAllFixedText(lastAnalyzedText, currentIssues)
        : '';
    if (lastAnalysis) {
      lastAnalysis = { ...lastAnalysis, issues: currentIssues, allFixedText: currentAllFixedText };
    }
    hideIssueCard();
    renderUnderlinesAndHitMap();
    updateCornerPill();
    if (isStudioOpen) renderStudioCard();
    if (activeEl && activeEl.isConnected) {
      scheduleAnalyze(activeEl);
    }
  }

  function addIssueToDictionary(index) {
    if (index < 0 || index >= currentIssues.length) return;
    const issue = currentIssues[index];
    const word = String(issue.original || '').trim();
    if (word) {
      localDictionaryWords.add(word.toLowerCase());
      sendBgMessage({
        type: 'ACTION',
        action: 'addToDictionary',
        text: word,
        language: lastLanguage,
        siteHost: SITE_HOST
      });
    }
    currentIssues = currentIssues.filter(
      (iss) =>
        !(
          normalizeCategory(iss.category) === 'spelling' &&
          String(iss.original || '').trim().toLowerCase() === word.toLowerCase()
        )
    );
    currentAllFixedText =
      currentIssues.length > 0 && lastAnalyzedText
        ? computeAllFixedText(lastAnalyzedText, currentIssues)
        : '';
    if (lastAnalysis) {
      lastAnalysis = { ...lastAnalysis, issues: currentIssues, allFixedText: currentAllFixedText };
    }
    hideIssueCard();
    renderUnderlinesAndHitMap();
    updateCornerPill();
    if (isStudioOpen) renderStudioCard();
    if (activeEl && activeEl.isConnected) {
      scheduleAnalyze(activeEl);
    }
  }

  // =========================================================================
  // Bridge Calls: Heartbeat, Analyze (240ms), Predict (110ms)
  // =========================================================================
  async function hydrateHealthIfNeeded() {
    if (hasHydratedHealth || window !== window.top) return;
    hasHydratedHealth = true;
    const healthRes = await sendBgMessage({ type: 'HEALTH', siteHost: SITE_HOST });
    if (healthRes && healthRes.ok) {
      isBridgeOffline = Boolean(!healthRes.connected || healthRes.offline);
      if (healthRes.settings) {
        settings = healthRes.settings;
        applyBridgeSyncFlags(healthRes.settings, false);
      }
      if (healthRes.health) {
        applyBridgeSyncFlags(healthRes.health, true);
      }
    }
  }

  function isNonPasswordEditableInputForLayoutRestore(node) {
    if (!node) return false;
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || el.nodeType !== 1) return false;
    if (shadowRoot && typeof el.getRootNode === 'function' && el.getRootNode() === shadowRoot) {
      return false;
    }
    if (el.closest && el.closest('#lingoswitch-v5-host')) return false;
    if (el.disabled || el.readOnly) return false;
    const tag = el.tagName;
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const type = String(el.getAttribute('type') || el.type || 'text').trim().toLowerCase();
      if (
        type === 'password' ||
        type === 'hidden' ||
        type === 'checkbox' ||
        type === 'radio' ||
        type === 'button' ||
        type === 'submit' ||
        type === 'reset' ||
        type === 'file' ||
        type === 'image' ||
        type === 'range' ||
        type === 'color'
      ) {
        return false;
      }
      return true;
    }
    return Boolean(el.isContentEditable);
  }

  function sendOneShotLayoutRestoreHeartbeat() {
    if (document.visibilityState !== 'visible') return;
    sendBgMessage({
      type: 'ACTION',
      action: 'heartbeat',
      siteHost: SITE_HOST,
      editableFocused: true
    });
  }

  async function sendHeartbeat(force, editableFocused) {
    if (!activeEl || !activeEl.isConnected) return;
    if (!hasUserEditableInteraction) return;
    if (document.visibilityState !== 'visible') return;
    // Allow explicit user-gesture `editableFocused: true` pings during a direct cross-app mousedown
    // before `document.hasFocus()` flips, while still requiring focus on background interval ticks.
    if (editableFocused !== true && !document.hasFocus()) return;
    const now = Date.now();
    if (!force && now - lastHeartbeatAt < HEARTBEAT_MIN_GAP_MS) return;
    lastHeartbeatAt = now;

    const res = await sendBgMessage({
      type: 'ACTION',
      action: 'heartbeat',
      siteHost: SITE_HOST,
      editableFocused: editableFocused === true
    });

    if (!res || res.offline) {
      isBridgeOffline = true;
      clearAllHighlights();
      updateCornerPill();
      return;
    }

    const prevEnableGrammar = bridgeEnableGrammar;
    const prevEnableAutoNeural = bridgeEnableAutoNeuralUnderlines;
    isBridgeOffline = false;
    if (res.settings) {
      settings = res.settings;
      applyBridgeSyncFlags(res.settings, false);
    }
    applyBridgeSyncFlags(res, false);
    if (res.data) {
      applyBridgeSyncFlags(res.data, true);
    }
    if (isSitePaused() || bridgeEnableGrammar === false) {
      dismissAllVisuals();
    } else if (!prevEnableGrammar && bridgeEnableGrammar && activeEl && activeEl.isConnected) {
      scheduleAnalyze(activeEl);
    } else if (prevEnableAutoNeural && bridgeEnableAutoNeuralUnderlines === false) {
      cancelNeuralAnalyze();
      stripNeuralIssuesFromCurrentAnalysis();
    } else if (
      !prevEnableAutoNeural &&
      bridgeEnableAutoNeuralUnderlines &&
      activeEl &&
      activeEl.isConnected &&
      lastAnalysis &&
      !lastAnalysis.neuralMerged &&
      lastAnalysis.text === getEditorText(activeEl)
    ) {
      scheduleNeuralAnalyze(activeEl, lastAnalysis.text);
    }
  }

  function startHeartbeatLoop() {
    if (heartbeatTimer) return;
    heartbeatTimer = setInterval(() => {
      if (activeEl && activeEl.isConnected && document.hasFocus() && document.visibilityState === 'visible') {
        sendHeartbeat(false);
      } else {
        stopHeartbeatLoop();
      }
    }, HEARTBEAT_INTERVAL_MS);
  }

  function stopHeartbeatLoop() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  function filterLocalIgnoredIssues(rawIssues) {
    if (!Array.isArray(rawIssues)) return [];
    return rawIssues.filter((iss) => {
      if (!iss || typeof iss !== 'object') return false;
      const len = Number(iss.length) || 0;
      if (len <= 0) return false;
      const orig = String(iss.original || '').trim().toLowerCase();
      const catKey = normalizeCategory(iss.category);
      if (localIgnoredKeys.has(`${catKey}:${orig}`)) return false;
      if (catKey === 'spelling' && localDictionaryWords.has(orig)) return false;
      return true;
    });
  }

  function computeAllFixedText(baseText, issues) {
    if (typeof baseText !== 'string' || !Array.isArray(issues) || issues.length === 0) {
      return baseText || '';
    }
    const spans = issues
      .map((iss) => {
        const start = Math.max(0, Math.min(baseText.length, Number(iss.start) || 0));
        const length = Math.max(0, Number(iss.length) || 0);
        const end = Math.max(start, Math.min(baseText.length, start + length));
        return {
          start,
          end,
          replacement: typeof iss.replacement === 'string' ? iss.replacement : ''
        };
      })
      .filter((s) => s.end > s.start)
      .sort((a, b) => a.start - b.start || b.end - a.end);

    const nonOverlapping = [];
    let lastEnd = 0;
    for (let i = 0; i < spans.length; i += 1) {
      if (spans[i].start < lastEnd) continue;
      nonOverlapping.push(spans[i]);
      lastEnd = spans[i].end;
    }

    let result = baseText;
    for (let i = nonOverlapping.length - 1; i >= 0; i -= 1) {
      const item = nonOverlapping[i];
      result = result.slice(0, item.start) + item.replacement + result.slice(item.end);
    }
    return result;
  }

  function cancelNeuralAnalyze() {
    if (neuralTimer) {
      clearTimeout(neuralTimer);
      neuralTimer = null;
    }
    neuralSeq += 1;
    if (neuralAnalyzeInFlight) {
      neuralAnalyzeInFlight = false;
      sendBgMessage({ type: 'CANCEL_NEURAL', siteHost: SITE_HOST });
    }
  }

  function stripNeuralIssuesFromCurrentAnalysis() {
    if (!currentIssues.some((iss) => iss && iss.isNeural === true)) return;
    const previouslyOpen = openIssueIndex >= 0 ? currentIssues[openIssueIndex] : null;
    currentIssues = currentIssues.filter((iss) => !(iss && iss.isNeural === true));
    currentAllFixedText =
      currentIssues.length > 0 && lastAnalyzedText
        ? computeAllFixedText(lastAnalyzedText, currentIssues)
        : '';
    if (lastAnalysis) {
      lastAnalysis = {
        ...lastAnalysis,
        issues: currentIssues,
        allFixedText: currentAllFixedText,
        neuralMerged: false
      };
    }
    if (previouslyOpen) {
      const nextIdx = currentIssues.indexOf(previouslyOpen);
      if (nextIdx >= 0) {
        openIssueIndex = nextIdx;
      } else {
        hideIssueCard();
      }
    }
    renderUnderlinesAndHitMap();
    updateCornerPill();
    if (openIssueIndex >= 0 && issueCardEl && !issueCardEl.classList.contains('ls-hidden')) {
      showIssueCard(openIssueIndex);
    }
    if (isStudioOpen) renderStudioCard();
  }

  function isEligibleForNeuralUnderlines(text) {
    if (
      !activeEl ||
      !activeEl.isConnected ||
      isSitePaused() ||
      isBridgeOffline ||
      bridgeEnableGrammar === false ||
      settings.enableUnderlines === false ||
      settings.enableNeuralUnderlines === false ||
      bridgeEnableAutoNeuralUnderlines === false
    ) {
      return false;
    }
    if (typeof text !== 'string') return false;
    if (text.length < NEURAL_MIN_CHARS || text.length > NEURAL_MAX_CHARS) return false;
    if (countWords(text) < NEURAL_MIN_WORDS) return false;
    return true;
  }

  function scheduleNeuralAnalyze(el, expectedText) {
    cancelNeuralAnalyze();
    if (!el || el !== activeEl || !isEligibleForNeuralUnderlines(expectedText)) {
      return;
    }
    const scheduledSeq = neuralSeq;
    neuralTimer = setTimeout(() => {
      neuralTimer = null;
      runNeuralAnalyzeNow(el, expectedText, scheduledSeq);
    }, NEURAL_DEBOUNCE_MS);
  }

  async function runNeuralAnalyzeNow(el, expectedText, scheduledSeq) {
    if (scheduledSeq !== neuralSeq) return null;
    if (!el || el !== activeEl || !el.isConnected) return null;
    if (!isEligibleForNeuralUnderlines(expectedText)) return null;
    if (getEditorText(el) !== expectedText) return null;

    const seq = ++neuralSeq;
    neuralAnalyzeInFlight = true;
    let res = null;
    try {
      res = await sendBgMessage({
        type: 'ANALYZE_NEURAL',
        text: expectedText,
        siteHost: SITE_HOST,
        appContext: detectBrowserAppContext(),
        pageTitle: document.title || ''
      });
    } finally {
      if (seq === neuralSeq) {
        neuralAnalyzeInFlight = false;
      }
    }

    if (seq !== neuralSeq || el !== activeEl || !el.isConnected) return null;
    if (!isEligibleForNeuralUnderlines(expectedText)) return null;
    if (!res || !res.ok || res.offline || !res.data || res.data.paused === true) {
      return null;
    }

    // Only merge if activeEl text is still 100% identical to when Stage 2 started
    const latestText = getEditorText(el);
    if (latestText !== expectedText || lastAnalyzedText !== expectedText) {
      return null;
    }

    const rawNeural = filterLocalIgnoredIssues(res.data.neuralIssues);
    if (!rawNeural.length) {
      if (lastAnalysis && lastAnalysis.text === expectedText) {
        lastAnalysis = { ...lastAnalysis, neuralMerged: true };
      }
      return lastAnalysis;
    }

    const providerLabel =
      typeof res.data.providerLabel === 'string' && res.data.providerLabel.trim()
        ? res.data.providerLabel.trim()
        : bridgeActiveProvider || (bridgeOllamaModel ? `Ollama (${bridgeOllamaModel})` : 'Local AI');

    // Track already-occupied spans from Stage 1 deterministic + POS issues
    const occupied = currentIssues
      .map((iss) => {
        const s = Math.max(0, Number(iss.start) || 0);
        const e = s + Math.max(0, Number(iss.length) || 0);
        return { start: s, end: e };
      })
      .filter((sp) => sp.end > sp.start);

    const sortedCandidates = [...rawNeural].sort(
      (a, b) => (Number(a.start) || 0) - (Number(b.start) || 0) || (Number(b.length) || 0) - (Number(a.length) || 0)
    );

    const acceptedNeural = [];
    for (let i = 0; i < sortedCandidates.length; i += 1) {
      const iss = sortedCandidates[i];
      const start = Number(iss.start);
      const length = Number(iss.length);
      if (!Number.isFinite(start) || !Number.isFinite(length) || start < 0 || length <= 0) {
        continue;
      }
      const end = start + length;
      if (end > expectedText.length) continue;

      const original = typeof iss.original === 'string' ? iss.original : expectedText.slice(start, end);
      if (original && expectedText.slice(start, end) !== original) continue;

      const replacement = typeof iss.replacement === 'string' ? iss.replacement : '';
      if (replacement === original) continue;

      let overlaps = false;
      for (let j = 0; j < occupied.length; j += 1) {
        if (start < occupied[j].end && occupied[j].start < end) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      occupied.push({ start, end });
      acceptedNeural.push({
        ...iss,
        start,
        length,
        original,
        replacement,
        isNeural: true,
        providerLabel
      });
    }

    if (!acceptedNeural.length) {
      if (lastAnalysis && lastAnalysis.text === expectedText) {
        lastAnalysis = { ...lastAnalysis, neuralMerged: true };
      }
      return lastAnalysis;
    }

    const previouslyOpen = openIssueIndex >= 0 ? currentIssues[openIssueIndex] : null;
    const mergedIssues = [...currentIssues, ...acceptedNeural].sort(
      (a, b) => (Number(a.start) || 0) - (Number(b.start) || 0)
    );

    currentIssues = mergedIssues;
    currentAllFixedText = computeAllFixedText(expectedText, mergedIssues);
    if (lastAnalysis && lastAnalysis.text === expectedText) {
      lastAnalysis = {
        ...lastAnalysis,
        issues: currentIssues,
        allFixedText: currentAllFixedText,
        neuralMerged: true,
        neuralProviderLabel: providerLabel
      };
    }

    if (previouslyOpen) {
      openIssueIndex = currentIssues.indexOf(previouslyOpen);
    }

    renderUnderlinesAndHitMap();
    updateCornerPill();
    if (openIssueIndex >= 0 && issueCardEl && !issueCardEl.classList.contains('ls-hidden')) {
      showIssueCard(openIssueIndex);
    }
    if (isStudioOpen) {
      renderStudioCard();
    }
    return lastAnalysis;
  }

  function scheduleAnalyze(el) {
    cancelNeuralAnalyze();
    if (analyzeTimer) clearTimeout(analyzeTimer);
    analyzeTimer = setTimeout(() => {
      analyzeTimer = null;
      runAnalyzeNow(el);
    }, ANALYZE_DEBOUNCE_MS);
  }

  async function runAnalyzeNow(el) {
    if (analyzeTimer) {
      clearTimeout(analyzeTimer);
      analyzeTimer = null;
    }
    if (predictTimer) {
      clearTimeout(predictTimer);
      predictTimer = null;
    }
    cancelNeuralAnalyze();
    if (!el || el !== activeEl || !el.isConnected || isSitePaused() || bridgeEnableGrammar === false) {
      return null;
    }
    const text = getEditorText(el);
    if (!text.trim() || text.trim().length < 2) {
      lastAnalyzedText = text;
      lastAnalysis = null;
      currentIssues = [];
      currentAllFixedText = '';
      currentVariants = [];
      currentQualityScore = null;
      clearAllHighlights();
      hideIssueCard();
      updateCornerPill();
      if (isStudioOpen) renderStudioCard();
      return null;
    }

    const boundedText = text.length > MAX_ANALYZE_CHARS ? text.slice(0, MAX_ANALYZE_CHARS) : text;
    const seq = ++analyzeSeq;
    isAnalyzing = true;
    updateCornerPill();

    const res = await sendBgMessage({
      type: 'ANALYZE',
      text: boundedText,
      siteHost: SITE_HOST,
      appContext: detectBrowserAppContext(),
      pageTitle: document.title || '',
      includeStyleSuggestions: Boolean(settings.includeStyleSuggestions),
      includeVariants: Boolean(isStudioOpen)
    });

    if (seq !== analyzeSeq || el !== activeEl || !el.isConnected) return null;
    isAnalyzing = false;

    if (!res || !res.ok || res.offline || !res.data) {
      if (res && res.offline) {
        isBridgeOffline = true;
        lastAnalysis = null;
        dismissAllVisuals();
      }
      return null;
    }

    isBridgeOffline = false;
    if (res.data.paused === true) {
      lastAnalysis = null;
      dismissAllVisuals();
      return null;
    }

    // Reject stale response if text changed while request was in flight
    const latestText = getEditorText(el);
    const latestBounded =
      latestText.length > MAX_ANALYZE_CHARS ? latestText.slice(0, MAX_ANALYZE_CHARS) : latestText;
    if (latestBounded !== boundedText) return null;

    const untouchedTail =
      latestText.length > MAX_ANALYZE_CHARS ? latestText.slice(MAX_ANALYZE_CHARS) : '';
    const rawIssues = Array.isArray(res.data.issues) ? res.data.issues : [];
    const filteredIssues = filterLocalIgnoredIssues(rawIssues);
    const didFilterLocal = filteredIssues.length !== rawIssues.length;

    lastAnalyzedText = latestText;
    lastLanguage = typeof res.data.language === 'string' ? res.data.language : 'en';
    currentIssues = filteredIssues;
    if (didFilterLocal) {
      currentAllFixedText =
        filteredIssues.length > 0 ? computeAllFixedText(latestText, filteredIssues) : '';
    } else {
      const rawFixed = typeof res.data.allFixedText === 'string' ? res.data.allFixedText : '';
      currentAllFixedText = rawFixed ? (untouchedTail ? rawFixed + untouchedTail : rawFixed) : '';
    }
    const rawVariants = Array.isArray(res.data.variants) ? res.data.variants : [];
    currentVariants = untouchedTail
      ? rawVariants.map((v) =>
          v && typeof v.rewrittenText === 'string' && v.rewrittenText
            ? { ...v, rewrittenText: v.rewrittenText + untouchedTail }
            : v
        )
      : rawVariants;
    currentQualityScore =
      res.data.qualityScore && typeof res.data.qualityScore === 'object'
        ? res.data.qualityScore
        : null;
    currentCanEnhanceWithAI = Boolean(res.data.canEnhanceWithAI);
    lastAnalysis = {
      text: latestText,
      language: lastLanguage,
      issues: currentIssues,
      allFixedText: currentAllFixedText,
      variants: currentVariants,
      qualityScore: currentQualityScore,
      canEnhanceWithAI: currentCanEnhanceWithAI,
      neuralMerged: false
    };

    renderUnderlinesAndHitMap();
    updateCornerPill();
    if (isStudioOpen) renderStudioCard();

    // Stage 2: schedule calm 950ms on-device AI underline projection
    scheduleNeuralAnalyze(el, latestText);
    return lastAnalysis;
  }

  function cancelAIMath() {
    if (aiMathTimer) {
      clearTimeout(aiMathTimer);
      aiMathTimer = null;
    }
    aiMathSeq += 1;
    if (aiMathInFlight) {
      aiMathInFlight = false;
      sendBgMessage({ type: 'CANCEL_MATH_AI', siteHost: SITE_HOST });
    }
  }

  function scheduleAIMath(el, contextBeforeCaret, textSnapshot, caretOffset) {
    cancelAIMath();
    if (
      !el ||
      el !== activeEl ||
      !el.isConnected ||
      !settings.enablePredictions ||
      isSitePaused() ||
      isBridgeOffline ||
      isStudioOpen ||
      openIssueIndex >= 0 ||
      activeSynonymState ||
      activeQuickBarState
    ) {
      return;
    }

    const scheduledSeq = aiMathSeq;
    aiMathTimer = setTimeout(async () => {
      aiMathTimer = null;
      if (scheduledSeq !== aiMathSeq || el !== activeEl || !el.isConnected) return;
      const latestCaret = getCaretInfo(el);
      if (!latestCaret || latestCaret.text !== textSnapshot || latestCaret.offset !== caretOffset) {
        return;
      }

      const seq = ++aiMathSeq;
      aiMathInFlight = true;
      const res = await sendBgMessage({
        type: 'PREDICT_MATH_AI',
        contextBeforeCaret,
        siteHost: SITE_HOST
      });
      if (seq === aiMathSeq) {
        aiMathInFlight = false;
      }
      if (seq !== aiMathSeq || el !== activeEl || !el.isConnected) return;
      if (!res || !res.ok || !res.data || res.data.paused) return;

      const verifyCaret = getCaretInfo(el);
      if (!verifyCaret || verifyCaret.text !== textSnapshot || verifyCaret.offset !== caretOffset) {
        return;
      }

      const candidates = Array.isArray(res.data.candidates) ? res.data.candidates : [];
      if (!candidates.length) return;
      const top = candidates[0];
      if (!top || (!top.insertionText && !top.displayText)) return;

      const caretRect = getCaretViewportRect(el);
      if (!caretRect) return;

      showPredictionCapsule({
        matchedPrefix: String(res.data.matchedPrefix || ''),
        candidate: top,
        caretRect,
        textSnapshot,
        caretOffset
      });
    }, AI_MATH_DEBOUNCE_MS);
  }

  function schedulePredict(el) {
    if (predictTimer) clearTimeout(predictTimer);
    cancelAIMath();
    if (
      !settings.enablePredictions ||
      isSitePaused() ||
      isBridgeOffline ||
      isStudioOpen ||
      activeSynonymState ||
      activeQuickBarState
    ) {
      hidePredictionCapsule();
      return;
    }
    predictTimer = setTimeout(() => {
      predictTimer = null;
      runPredictNow(el);
    }, PREDICT_DEBOUNCE_MS);
  }

  async function runPredictNow(el) {
    if (!el || el !== activeEl || !el.isConnected) return;
    if (
      !settings.enablePredictions ||
      isSitePaused() ||
      isBridgeOffline ||
      isStudioOpen ||
      openIssueIndex >= 0 ||
      activeSynonymState ||
      activeQuickBarState
    ) {
      hidePredictionCapsule();
      return;
    }

    const caret = getCaretInfo(el);
    if (!caret || caret.offset < 2) {
      hidePredictionCapsule();
      return;
    }

    // Do not trigger mid-word if the character immediately after caret is a word letter
    const nextChar = caret.text.charAt(caret.offset);
    if (nextChar && /[\p{L}\p{N}]/u.test(nextChar)) {
      hidePredictionCapsule();
      return;
    }

    const contextStart = Math.max(0, caret.offset - 320);
    const contextBeforeCaret = caret.text.slice(contextStart, caret.offset);
    if (contextBeforeCaret.trim().length < 2) {
      hidePredictionCapsule();
      return;
    }

    const seq = ++predictSeq;
    const res = await sendBgMessage({
      type: 'PREDICT',
      contextBeforeCaret,
      siteHost: SITE_HOST,
      maxResults: 2
    });

    if (seq !== predictSeq || el !== activeEl || !el.isConnected) return;
    if (!res || !res.ok || !res.data || res.data.paused) {
      hidePredictionCapsule();
      return;
    }

    const latestCaret = getCaretInfo(el);
    if (!latestCaret || latestCaret.text !== caret.text || latestCaret.offset !== caret.offset) {
      return;
    }

    const candidates = Array.isArray(res.data.candidates) ? res.data.candidates : [];
    const shouldQueryAIMath = res.data.shouldQueryAIMath === true;
    if (!candidates.length) {
      hidePredictionCapsule();
      if (shouldQueryAIMath) {
        scheduleAIMath(el, contextBeforeCaret, caret.text, caret.offset);
      }
      return;
    }

    const top = candidates[0];
    if (!top || (!top.insertionText && !top.displayText)) {
      hidePredictionCapsule();
      if (shouldQueryAIMath) {
        scheduleAIMath(el, contextBeforeCaret, caret.text, caret.offset);
      }
      return;
    }

    const caretRect = getCaretViewportRect(el);
    if (!caretRect) {
      hidePredictionCapsule();
      return;
    }

    showPredictionCapsule({
      matchedPrefix: String(res.data.matchedPrefix || ''),
      candidate: top,
      caretRect,
      textSnapshot: caret.text,
      caretOffset: caret.offset
    });
    if (shouldQueryAIMath) {
      scheduleAIMath(el, contextBeforeCaret, caret.text, caret.offset);
    }
  }

  // =========================================================================
  // Geometry Sync & Lifecycle Management
  // =========================================================================
  function scheduleGeometrySync() {
    if (syncRafId) return;
    syncRafId = requestAnimationFrame(() => {
      syncRafId = 0;
      if (!activeEl || !activeEl.isConnected) {
        detachActiveEditor();
        return;
      }
      renderUnderlinesAndHitMap();
      updateCornerPill();
      if (openIssueIndex >= 0 && issueVisualEntries[openIssueIndex] && issueVisualEntries[openIssueIndex].rects.length) {
        positionFloatingCard(issueCardEl, issueVisualEntries[openIssueIndex].rects[0], true);
      } else if (openIssueIndex >= 0) {
        hideIssueCard();
      }
      if (isStudioOpen) {
        positionStudioCard();
      }
    });
  }

  function dismissAllVisuals() {
    cancelNeuralAnalyze();
    cancelAIMath();
    clearAllHighlights();
    hideIssueCard();
    closeStudioCard();
    hidePredictionCapsule();
    hideSynonymBar();
    hideQuickActionBar();
    if (cornerPillEl) cornerPillEl.classList.add('ls-hidden');
  }

  function attachActiveEditor(el) {
    if (!el || isEmailOrNonProseInput(el)) {
      detachActiveEditor();
      return;
    }
    if (el === activeEl) {
      if (hasUserEditableInteraction && !heartbeatTimer && document.hasFocus() && document.visibilityState === 'visible') {
        sendHeartbeat(true, true);
        startHeartbeatLoop();
      }
      return;
    }
    detachActiveEditor();

    activeEl = el;
    ensureShadowUI();
    updateAdaptiveTheme(el, true);

    el.addEventListener('scroll', onActiveEditorScroll, { passive: true });

    if (typeof ResizeObserver === 'function') {
      activeElResizeObserver = new ResizeObserver(() => scheduleGeometrySync());
      activeElResizeObserver.observe(el);
    }

    if (!isFormControl(el) && typeof MutationObserver === 'function') {
      activeElMutationObserver = new MutationObserver(() => {
        scheduleGeometrySync();
      });
      activeElMutationObserver.observe(el, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }

    if (hasUserEditableInteraction) {
      hydrateHealthIfNeeded();
      sendHeartbeat(true, true);
      startHeartbeatLoop();
    }

    if (!isSitePaused() && bridgeEnableGrammar !== false) {
      scheduleAnalyze(el);
    }
  }

  function detachActiveEditor() {
    stopHeartbeatLoop();
    cancelNeuralAnalyze();
    isPointerInsideIssueCard = false;
    lastUndoState = null;
    hideUndoToast();
    if (analyzeTimer) {
      clearTimeout(analyzeTimer);
      analyzeTimer = null;
    }
    if (predictTimer) {
      clearTimeout(predictTimer);
      predictTimer = null;
    }
    cancelAIMath();
    if (activeEl) {
      activeEl.removeEventListener('scroll', onActiveEditorScroll);
    }
    if (activeElResizeObserver) {
      activeElResizeObserver.disconnect();
      activeElResizeObserver = null;
    }
    if (activeElMutationObserver) {
      activeElMutationObserver.disconnect();
      activeElMutationObserver = null;
    }

    activeEl = null;
    lastAnalyzedText = '';
    lastAnalysis = null;
    currentIssues = [];
    currentAllFixedText = '';
    currentVariants = [];
    currentQualityScore = null;
    didUserSelectStudioTone = false;
    isCmdSlashBusy = false;
    dismissAllVisuals();
  }

  function onActiveEditorScroll() {
    hidePredictionCapsule();
    hideSynonymBar();
    hideQuickActionBar();
    scheduleGeometrySync();
  }

  // =========================================================================
  // Global Event Listeners (Capture Phase for Keyboard Precision)
  // =========================================================================
  document.addEventListener(
    'focusin',
    (e) => {
      const rawTarget = getEventDeepTarget(e);
      const target = resolveEditableTarget(rawTarget);
      const now = Date.now();
      const recentGesture =
        hasUserEditableInteraction ||
        now - lastEditableGestureAt < 650 ||
        now - lastUserGestureAt < 650;
      if (target) {
        if (!recentGesture) {
          return;
        }
        hasUserEditableInteraction = true;
        if (target !== activeEl) {
          cancelNeuralAnalyze();
          hideSynonymBar();
          hideQuickActionBar();
        }
        attachActiveEditor(target);
      } else if (rawTarget && rawTarget.nodeType === 1 && isEmailOrNonProseInput(rawTarget)) {
        detachActiveEditor();
        if (recentGesture && isNonPasswordEditableInputForLayoutRestore(rawTarget)) {
          sendOneShotLayoutRestoreHeartbeat();
        }
      }
    },
    true
  );

  document.addEventListener(
    'focusout',
    () => {
      cancelNeuralAnalyze();
      setTimeout(() => {
        const focused = resolveEditableTarget(getDeepActiveElement());
        if (!focused && !isStudioOpen) {
          detachActiveEditor();
        } else if (focused && focused !== activeEl) {
          attachActiveEditor(focused);
        }
      }, 60);
    },
    true
  );

  document.addEventListener(
    'input',
    (e) => {
      if (programmaticEditDepth > 0) {
        return;
      }
      const rawTarget = getEventDeepTarget(e);
      const target = resolveEditableTarget(rawTarget);
      if (!target) {
        if (
          activeEl &&
          (rawTarget === activeEl || e.target === activeEl || isEmailOrNonProseInput(activeEl))
        ) {
          detachActiveEditor();
        }
        return;
      }
      const hadInteraction = hasUserEditableInteraction;
      hasUserEditableInteraction = true;
      lastEditableGestureAt = Date.now();
      hydrateHealthIfNeeded();
      if (target !== activeEl) {
        attachActiveEditor(target);
      } else if (!hadInteraction || !heartbeatTimer) {
        sendHeartbeat(true, true);
        startHeartbeatLoop();
      }

      cancelNeuralAnalyze();
      hideIssueCard();
      hidePredictionCapsule();
      hideSynonymBar();
      hideQuickActionBar();
      if (isFormControl(target)) {
        clearAllHighlights();
      }
      sendHeartbeat(false);

      if (!isSitePaused()) {
        if (bridgeEnableGrammar !== false) {
          scheduleAnalyze(target);
        }
        // Trigger predictive typing on text insertion (not delete/paste bulk)
        const inputType = e.inputType || '';
        const isTypingInsert =
          !inputType ||
          inputType === 'insertText' ||
          inputType === 'insertCompositionText' ||
          inputType === 'deleteContentBackward';
        if (isTypingInsert) {
          schedulePredict(target);
        }
      }
    },
    true
  );

  async function handleCmdSlashAction(target) {
    if (!target || !target.isConnected) return;
    if (
      isBridgeOffline ||
      isSitePaused() ||
      bridgeEnableCmdSlash === false ||
      bridgeEnableGrammar === false ||
      settings.enableCmdSlashShortcut === false ||
      settings.enableGrammarCheck === false
    ) {
      return;
    }
    if (isCmdSlashBusy) return;

    if (target !== activeEl) {
      attachActiveEditor(target);
    }
    hidePredictionCapsule();
    hideSynonymBar();

    // 0) If Quick-Action Bar result is open: apply replacement in 1 keystroke
    if (activeQuickBarState && activeQuickBarState.mode === 'result' && activeQuickBarState.resultText) {
      applyQuickActionReplacement();
      return;
    }
    hideQuickActionBar();

    // 1) If issueCardEl is open: immediately apply that open issue fix
    const isIssueCardVisible = Boolean(
      openIssueIndex >= 0 &&
        issueCardEl &&
        !issueCardEl.classList.contains('ls-hidden') &&
        lastAnalysis &&
        Array.isArray(lastAnalysis.issues) &&
        lastAnalysis.issues[openIssueIndex] &&
        currentIssues[openIssueIndex]
    );
    if (isIssueCardVisible) {
      applySingleIssueFix(openIssueIndex);
      return;
    }

    const currentText = getEditorText(target);

    // 2) Else if studioCardEl is open: apply currently selected rewrite / Fix All and close cleanly
    if (isStudioOpen) {
      const hasFixes = Boolean(
        currentAllFixedText &&
          currentAllFixedText.trim() &&
          currentAllFixedText !== currentText
      );
      const activeVariant = findVariantForTone(selectedToneKey);
      const variantText =
        (activeVariant && activeVariant.rewrittenText) ||
        currentAllFixedText ||
        currentText;
      const variantChanged = Boolean(
        variantText && variantText.trim() && variantText !== currentText
      );

      if (didUserSelectStudioTone && variantChanged) {
        if (applySelectedStudioRewrite(currentText, activeVariant)) return;
      }
      if (hasFixes && currentIssues.length > 0) {
        if (applyAllIssueFixes()) return;
      }
      if (variantChanged) {
        if (applySelectedStudioRewrite(currentText, activeVariant)) return;
      }
      if (hasFixes) {
        if (applyAllIssueFixes()) return;
      }
      closeStudioCard();
      return;
    }

    // 3) Else if fresh analysis already has issues + allFixedText: immediately apply allFixedText in 1 keystroke
    const analysisIsFresh = Boolean(
      lastAnalysis &&
        lastAnalysis.text === currentText &&
        currentText === lastAnalyzedText
    );
    if (
      analysisIsFresh &&
      Array.isArray(lastAnalysis.issues) &&
      lastAnalysis.issues.length > 0 &&
      lastAnalysis.allFixedText &&
      lastAnalysis.allFixedText.trim() &&
      lastAnalysis.allFixedText !== currentText
    ) {
      applyAllIssueFixes();
      return;
    }

    // 4) Else: run an immediate fresh ANALYZE on target
    if (currentText.trim().length < 2) return;
    if (analyzeTimer) {
      clearTimeout(analyzeTimer);
      analyzeTimer = null;
    }

    isCmdSlashBusy = true;
    try {
      const fresh = await runAnalyzeNow(target);
      if (
        !fresh ||
        target !== activeEl ||
        !target.isConnected ||
        isBridgeOffline ||
        isSitePaused() ||
        bridgeEnableGrammar === false
      ) {
        return;
      }
      if (getEditorText(target) !== currentText) return;

      if (
        Array.isArray(fresh.issues) &&
        fresh.issues.length > 0 &&
        fresh.allFixedText &&
        fresh.allFixedText.trim() &&
        fresh.allFixedText !== currentText
      ) {
        applyAllIssueFixes();
        return;
      }

      if (countWords(currentText) >= 3) {
        openStudioCard();
      }
    } finally {
      isCmdSlashBusy = false;
    }
  }

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.isTrusted && (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ')) {
        lastUserGestureAt = Date.now();
      }
      // Cmd+Z intercepts undo while LingoSwitch's Undo Toast is visible so multi-issue / raw-DOM edits revert atomically
      if (
        e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey &&
        (e.key === 'z' || e.key === 'Z' || e.code === 'KeyZ') &&
        lastUndoState &&
        undoToastEl &&
        !undoToastEl.classList.contains('ls-hidden')
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        performUndo();
        return;
      }

      // Tab accepts active inline prediction cleanly
      if (
        e.key === 'Tab' &&
        !e.shiftKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        activePrediction
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        acceptActivePrediction();
        return;
      }

      // Esc dismisses LingoSwitch overlays WITHOUT bubbling to close web modals
      if (e.key === 'Escape') {
        cancelAIMath();
        if (activeQuickBarState) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          hideQuickActionBar({ recordDismissal: true });
          return;
        }
        if (activeSynonymState) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          hideSynonymBar();
          return;
        }
        if (activePrediction) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          cancelAIMath();
          hidePredictionCapsule();
          return;
        }
        if (openIssueIndex >= 0) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          hideIssueCard();
          return;
        }
        if (isStudioOpen) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          closeStudioCard({ recordDismissal: true });
          return;
        }
      }

      // Cmd+/ (macOS) — 1-keystroke Smart Fix / Apply Active Card / Native Tone Studio
      if (
        e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey &&
        (e.key === '/' || e.code === 'Slash' || e.code === 'NumpadDivide')
      ) {
        if (e.repeat) {
          if (cmdSlashKeyHeldConsumed) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
          }
          return;
        }
        if (
          isBridgeOffline ||
          isSitePaused() ||
          bridgeEnableCmdSlash === false ||
          bridgeEnableGrammar === false ||
          settings.enableCmdSlashShortcut === false ||
          settings.enableGrammarCheck === false
        ) {
          return;
        }
        const focusedEl = getDeepActiveElement();
        const resolvedFocused = resolveEditableTarget(focusedEl);
        const isFocusedOnIneligibleField = Boolean(
          focusedEl &&
            focusedEl !== document.body &&
            focusedEl !== document.documentElement &&
            focusedEl !== hostEl &&
            !resolvedFocused &&
            (focusedEl.tagName === 'INPUT' ||
              focusedEl.tagName === 'TEXTAREA' ||
              focusedEl.isContentEditable)
        );
        const target =
          resolvedFocused ||
          (!isFocusedOnIneligibleField && activeEl && activeEl.isConnected ? activeEl : null);
        if (!target) {
          return;
        }
        const hasOpenCard =
          isStudioOpen ||
          Boolean(
            activeQuickBarState &&
              activeQuickBarState.mode === 'result' &&
              activeQuickBarState.resultText
          ) ||
          Boolean(
            openIssueIndex >= 0 &&
              issueCardEl &&
              !issueCardEl.classList.contains('ls-hidden')
          );
        if (!hasOpenCard && getEditorText(target).trim().length < 2) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        cmdSlashKeyHeldConsumed = true;
        handleCmdSlashAction(target);
        return;
      }

      // Arrow keys or Enter dismiss stale prediction capsule, synonym bar & quick-action bar
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'Enter' ||
        e.key === 'Backspace' ||
        e.key === 'Delete'
      ) {
        if (activeSynonymState) {
          hideSynonymBar();
        }
        if (activeQuickBarState && !e.shiftKey) {
          hideQuickActionBar();
        }
        cancelAIMath();
        if (
          activePrediction &&
          e.key !== 'Backspace' &&
          e.key !== 'Delete'
        ) {
          hidePredictionCapsule();
        }
        if (e.key === 'Enter' && activeEl && activeEl.isConnected) {
          const enteredEl = activeEl;
          setTimeout(() => {
            if (!enteredEl || enteredEl !== activeEl) return;
            if (!enteredEl.isConnected) {
              detachActiveEditor();
              return;
            }
            const postText = getEditorText(enteredEl);
            if (!postText.trim()) {
              cancelNeuralAnalyze();
              lastAnalyzedText = postText;
              lastAnalysis = null;
              currentIssues = [];
              currentAllFixedText = '';
              currentVariants = [];
              currentQualityScore = null;
              clearAllHighlights();
              hideIssueCard();
              if (isStudioOpen) {
                closeStudioCard({ recordDismissal: false });
              }
              updateCornerPill();
            } else if (postText !== lastAnalyzedText) {
              if (isFormControl(enteredEl)) {
                clearAllHighlights();
              }
              if (!isSitePaused() && bridgeEnableGrammar !== false) {
                scheduleAnalyze(enteredEl);
              }
            }
          }, 80);
        }
      }
    },
    true
  );

  // Double-click contextual synonym picker inside active editable element
  document.addEventListener(
    'dblclick',
    (e) => {
      handleEditorDoubleClick(e);
    },
    true
  );

  // Mouseup selection check for Floating Liquid Glass Selection Quick-Action Bar
  document.addEventListener(
    'mouseup',
    (e) => {
      if (hostEl && (e.target === hostEl || (e.composedPath && e.composedPath().includes(hostEl)))) {
        return;
      }
      if (!isSelectionQuickBarEnabled()) return;
      const target =
        resolveEditableTarget(getEventDeepTarget(e)) ||
        resolveEditableTarget(getDeepActiveElement());
      if (!target) return;
      scheduleQuickActionBarCheck(target, {
        fromDoubleClick: e.detail === 2,
        point: { x: e.clientX, y: e.clientY }
      });
    },
    true
  );

  document.addEventListener(
    'keyup',
    (e) => {
      if (
        e.key === 'Meta' ||
        e.key === '/' ||
        e.code === 'Slash' ||
        e.code === 'NumpadDivide'
      ) {
        cmdSlashKeyHeldConsumed = false;
      }
      if (
        isSelectionQuickBarEnabled() &&
        (e.shiftKey ||
          e.key === 'Shift' ||
          ((e.metaKey || e.ctrlKey) && (e.key === 'a' || e.key === 'A')))
      ) {
        const target = resolveEditableTarget(getDeepActiveElement());
        if (target) {
          scheduleQuickActionBarCheck(target, { fromDoubleClick: false, point: null });
        }
      }
    },
    true
  );

  window.addEventListener('blur', () => {
    cmdSlashKeyHeldConsumed = false;
    hasUserEditableInteraction = false;
    stopHeartbeatLoop();
    cancelNeuralAnalyze();
    hideSynonymBar();
    hideQuickActionBar();
  });

  window.addEventListener('focus', () => {
    // Stay strictly passive on window activation / app switching until the user clicks or types in an editable field.
  });

  // Hover & click detection over underlined words
  document.addEventListener(
    'mousemove',
    (e) => {
      lastPointerPos.x = e.clientX;
      lastPointerPos.y = e.clientY;
      if (
        !activeEl ||
        !issueVisualEntries.length ||
        isStudioOpen ||
        activeSynonymState ||
        activeQuickBarState
      ) {
        return;
      }
      if (isPointerInsideIssueCard) return;

      if (hoverRafId) return;
      hoverRafId = requestAnimationFrame(() => {
        hoverRafId = 0;
        const hitIdx = findIssueIndexAtPoint(lastPointerPos.x, lastPointerPos.y);
        if (hitIdx >= 0) {
          if (hoverCloseTimer) {
            clearTimeout(hoverCloseTimer);
            hoverCloseTimer = null;
          }
          if (hitIdx !== openIssueIndex) {
            if (hoverOpenTimer) clearTimeout(hoverOpenTimer);
            hoverOpenTimer = setTimeout(() => {
              hoverOpenTimer = null;
              if (findIssueIndexAtPoint(lastPointerPos.x, lastPointerPos.y) === hitIdx) {
                showIssueCard(hitIdx);
              }
            }, 115);
          }
        } else {
          if (hoverOpenTimer) {
            clearTimeout(hoverOpenTimer);
            hoverOpenTimer = null;
          }
          if (openIssueIndex >= 0 && !isPointerInsideIssueCard) {
            scheduleIssueCardClose();
          }
        }
      });
    },
    { passive: true }
  );

  document.addEventListener(
    'mousedown',
    (e) => {
      if (hostEl && (e.target === hostEl || (e.composedPath && e.composedPath().includes(hostEl)))) {
        return;
      }

      if (activeSynonymState) {
        hideSynonymBar();
      }

      if (activeQuickBarState) {
        hideQuickActionBar({ recordDismissal: true });
      }

      if (activePrediction) {
        hidePredictionCapsule();
      }

      if (isStudioOpen) {
        closeStudioCard({ recordDismissal: true });
      }

      if (activeEl && issueVisualEntries.length) {
        const hitIdx = findIssueIndexAtPoint(e.clientX, e.clientY);
        if (hitIdx >= 0) {
          showIssueCard(hitIdx);
          return;
        }
      }

      if (openIssueIndex >= 0) {
        hideIssueCard();
      }

      if (e.isTrusted) {
        lastUserGestureAt = Date.now();
      }
      const rawClickTarget = getEventDeepTarget(e);
      const clickedEditable = resolveEditableTarget(rawClickTarget);
      if (clickedEditable) {
        const wasInteractive = hasUserEditableInteraction;
        hasUserEditableInteraction = true;
        lastEditableGestureAt = Date.now();
        hydrateHealthIfNeeded();
        if (clickedEditable !== activeEl) {
          attachActiveEditor(clickedEditable);
        } else if (!wasInteractive || !heartbeatTimer) {
          sendHeartbeat(true, true);
          startHeartbeatLoop();
        }
      } else if (isNonPasswordEditableInputForLayoutRestore(rawClickTarget)) {
        sendOneShotLayoutRestoreHeartbeat();
      }
    },
    true
  );

  window.addEventListener(
    'scroll',
    () => {
      if (!activeEl) return;
      hidePredictionCapsule();
      hideSynonymBar();
      hideQuickActionBar();
      scheduleGeometrySync();
    },
    { capture: true, passive: true }
  );

  window.addEventListener(
    'resize',
    () => {
      if (!activeEl) return;
      hidePredictionCapsule();
      hideSynonymBar();
      hideQuickActionBar();
      scheduleGeometrySync();
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') {
      hasUserEditableInteraction = false;
      stopHeartbeatLoop();
      cancelNeuralAnalyze();
      hidePredictionCapsule();
      hideSynonymBar();
      hideQuickActionBar();
    }
    // Returning to a visible tab stays passive until editable click or input.
  });

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', () => {
        updateAdaptiveTheme(activeEl, true);
        if (activeEl && currentIssues.length) renderUnderlinesAndHitMap();
      });
    }
  }

  function applyIncomingSettingsUpdate(nextSettings) {
    if (!nextSettings || typeof nextSettings !== 'object') return;
    const wasSitePaused = isSitePaused();
    const prevEnableUnderlines = settings.enableUnderlines !== false;
    const prevEnableNeural = settings.enableNeuralUnderlines !== false;
    const prevEnableAutoNeural = bridgeEnableAutoNeuralUnderlines !== false;

    settings = nextSettings;
    applyBridgeSyncFlags(nextSettings, false);

    if (isSitePaused() || bridgeEnableGrammar === false) {
      dismissAllVisuals();
    } else if (activeEl && activeEl.isConnected) {
      if (!settings.enableUnderlines) {
        cancelNeuralAnalyze();
        clearAllHighlights();
        hideIssueCard();
      } else if (wasSitePaused || !prevEnableUnderlines || !lastAnalysis) {
        runAnalyzeNow(activeEl);
      } else if (
        settings.enableNeuralUnderlines === false ||
        bridgeEnableAutoNeuralUnderlines === false
      ) {
        cancelNeuralAnalyze();
        stripNeuralIssuesFromCurrentAnalysis();
      } else if (
        (!prevEnableNeural || !prevEnableAutoNeural) &&
        lastAnalysis &&
        !lastAnalysis.neuralMerged &&
        lastAnalysis.text === getEditorText(activeEl)
      ) {
        scheduleNeuralAnalyze(activeEl, lastAnalysis.text);
      }
      if (!settings.enablePredictions) {
        hidePredictionCapsule();
      }
      if (settings.enableSynonyms === false) {
        hideSynonymBar();
      }
      if (settings.enableSelectionQuickBar === false || bridgeEnableSelectionQuickBar === false) {
        hideQuickActionBar();
      }
      updateCornerPill();
    }
  }

  // Live settings sync from popup / background (and cross-tab storage updates)
  if (isExtensionAlive() && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (!msg || msg.type !== 'LS_SETTINGS_UPDATED' || !msg.settings) return;
      applyIncomingSettingsUpdate(msg.settings);
    });
  }
  if (isExtensionAlive() && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local' || !changes || !changes[SETTINGS_STORAGE_KEY]) return;
      const nextSettings = changes[SETTINGS_STORAGE_KEY].newValue;
      if (nextSettings && typeof nextSettings === 'object') {
        applyIncomingSettingsUpdate(nextSettings);
      }
    });
  }

  // Initial settings hydration only — stay passive until user clicks or types in an editable field
  async function init() {
    const res = await sendBgMessage({ type: 'GET_SETTINGS', siteHost: SITE_HOST });
    if (res && res.ok) {
      if (res.settings) {
        settings = res.settings;
        applyBridgeSyncFlags(res.settings, false);
      }
      applyBridgeSyncFlags(res, false);
    }
  }

  init();
})();
