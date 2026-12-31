'use strict';

/**
 * LingvoSwitch v6.0.2 — Manifest V3 Background Service Worker
 * 100% local loopback HTTP bridge proxy to http://127.0.0.1:47621
 * Guarantees strict-CSP compatibility on every HTTPS site.
 */

const BRIDGE_BASE = 'http://127.0.0.1:47621';
const SETTINGS_KEY = 'ls_settings_v5';

const TIMEOUTS = {
  HEALTH: 800,
  HEALTH_REFRESH: 1800,
  ANALYZE: 2500,
  ANALYZE_NEURAL: 8000,
  SYNONYMS: 1000,
  PREDICT: 2500,
  PREDICT_MATH_AI: 8500,
  ACTION: 2500,
  REWRITE_AI: 15000,
  TRANSLATE: 15000,
  QUICK_ACTION: 15000,
  RULE_FEEDBACK: 1500
};

const DEFAULT_SETTINGS = {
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
  learnedTonesCount: 0,
  enableAppleIntelligenceFallback: false,
  secureInputBlocked: false,
  secureInputBlockerProcess: '',
  secureInputHeadline: '',
  secureInputHint: '',
  pausedDomains: []
};

let cachedSettings = null;
let lastKnownGlobalPaused = false;
let lastKnownEnableCmdSlashShortcut = true;
let lastKnownEnableGrammarCheck = true;
let lastKnownEnableAutoNeuralUnderlines = true;
let lastKnownBridgeEnableSelectionQuickBar = true;
let lastKnownPreferredTranslationTarget = 'uk';
let lastKnownEnglishDialect = 'auto';
let lastKnownOllamaModel = 'qwen3:8b';
let lastKnownActiveProvider = '';
let lastKnownLearnedExamplesCount = 0;
let lastKnownLearnedTonesCount = 0;
let lastKnownEnableAppleIntelligenceFallback = false;
let lastKnownSecureInputBlocked = false;
let lastKnownSecureInputBlockerProcess = '';
let lastKnownSecureInputHeadline = '';
let lastKnownSecureInputHint = '';

function normalizeHost(host) {
  if (!host || typeof host !== 'string') return '';
  let normalized = host.trim().toLowerCase();
  if (normalized.startsWith('www.') && normalized.length > 4) {
    normalized = normalized.slice(4);
  }
  while (normalized.endsWith('.')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

function normalizeDomainList(list) {
  if (!Array.isArray(list)) return [];
  return Array.from(new Set(list.map(normalizeHost).filter(Boolean))).sort();
}

function areStringArraysEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function normalizeEnglishDialect(raw) {
  if (typeof raw !== 'string') return null;
  const val = raw.trim().toLowerCase();
  if (val === 'auto' || val === 'us' || val === 'uk') return val;
  return null;
}

const SUPPORTED_LANG_CODES = new Set([
  'en', 'uk', 'ru', 'he', 'ko', 'ar', 'hi', 'el', 'be', 'bg', 'kk', 'sr', 'de', 'fr', 'es', 'pt', 'pl', 'tr'
]);

function normalizeTranslationTarget(raw) {
  if (typeof raw !== 'string') return null;
  const val = raw.trim().toLowerCase();
  if (SUPPORTED_LANG_CODES.has(val)) return val;
  return null;
}

function syncSecureInputFields(data, settings, bridgeUpdates) {
  if (!data || typeof data !== 'object') return;
  if (typeof data.secureInputBlocked === 'boolean') {
    lastKnownSecureInputBlocked = data.secureInputBlocked;
    if (settings.secureInputBlocked !== data.secureInputBlocked) {
      bridgeUpdates.secureInputBlocked = data.secureInputBlocked;
    }
    if (!data.secureInputBlocked) {
      if (typeof data.secureInputBlockerProcess !== 'string') {
        lastKnownSecureInputBlockerProcess = '';
        if (settings.secureInputBlockerProcess !== '') {
          bridgeUpdates.secureInputBlockerProcess = '';
        }
      }
      if (typeof data.secureInputHeadline !== 'string') {
        lastKnownSecureInputHeadline = '';
        if (settings.secureInputHeadline !== '') {
          bridgeUpdates.secureInputHeadline = '';
        }
      }
      if (typeof data.secureInputHint !== 'string') {
        lastKnownSecureInputHint = '';
        if (settings.secureInputHint !== '') {
          bridgeUpdates.secureInputHint = '';
        }
      }
    }
  }
  if (typeof data.secureInputBlockerProcess === 'string') {
    const syncedProcess = data.secureInputBlockerProcess.trim();
    lastKnownSecureInputBlockerProcess = syncedProcess;
    if (settings.secureInputBlockerProcess !== syncedProcess) {
      bridgeUpdates.secureInputBlockerProcess = syncedProcess;
    }
  }
  if (typeof data.secureInputHeadline === 'string') {
    const syncedHeadline = data.secureInputHeadline.trim();
    lastKnownSecureInputHeadline = syncedHeadline;
    if (settings.secureInputHeadline !== syncedHeadline) {
      bridgeUpdates.secureInputHeadline = syncedHeadline;
    }
  }
  if (typeof data.secureInputHint === 'string') {
    const syncedHint = data.secureInputHint.trim();
    lastKnownSecureInputHint = syncedHint;
    if (settings.secureInputHint !== syncedHint) {
      bridgeUpdates.secureInputHint = syncedHint;
    }
  }
}

async function getSettings() {
  if (cachedSettings) {
    return {
      ...DEFAULT_SETTINGS,
      ...cachedSettings,
      pausedDomains: Array.isArray(cachedSettings.pausedDomains)
        ? [...cachedSettings.pausedDomains]
        : []
    };
  }
  try {
    const stored = await chrome.storage.local.get(SETTINGS_KEY);
    const raw = stored && stored[SETTINGS_KEY] ? stored[SETTINGS_KEY] : {};
    const merged = {
      ...DEFAULT_SETTINGS,
      ...raw,
      pausedDomains: Array.isArray(raw.pausedDomains)
        ? Array.from(new Set(raw.pausedDomains.map(normalizeHost).filter(Boolean)))
        : []
    };
    cachedSettings = merged;
    return {
      ...merged,
      pausedDomains: [...merged.pausedDomains]
    };
  } catch (_) {
    return { ...DEFAULT_SETTINGS, pausedDomains: [] };
  }
}

async function saveSettings(partial) {
  const current = await getSettings();
  const next = {
    ...current,
    ...partial
  };
  if (Array.isArray(next.pausedDomains)) {
    next.pausedDomains = Array.from(
      new Set(next.pausedDomains.map(normalizeHost).filter(Boolean))
    );
  } else {
    next.pausedDomains = [];
  }
  cachedSettings = next;
  try {
    await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  } catch (_) {
    // Storage quota or transient error; keep in-memory cache intact.
  }
  return { ...next, pausedDomains: [...next.pausedDomains] };
}

function isDomainPaused(settings, siteHost) {
  const normalized = normalizeHost(siteHost);
  if (!normalized) return false;
  return Array.isArray(settings.pausedDomains) && settings.pausedDomains.includes(normalized);
}

async function setDomainPausedState(siteHost, paused) {
  const normalized = normalizeHost(siteHost);
  if (!normalized) return getSettings();
  const current = await getSettings();
  const set = new Set(current.pausedDomains || []);
  if (paused) {
    set.add(normalized);
  } else {
    set.delete(normalized);
  }
  return saveSettings({ pausedDomains: Array.from(set) });
}

async function updateTabBadge(tabId, siteHost, settings, globalPaused) {
  if (typeof tabId !== 'number' || tabId < 0) return;
  const effectiveSettings = settings || (await getSettings());
  const pausedHere = Boolean(globalPaused) || isDomainPaused(effectiveSettings, siteHost);

  try {
    if (pausedHere) {
      await chrome.action.setBadgeText({ text: 'OFF', tabId });
      await chrome.action.setBadgeBackgroundColor({ color: '#8E8E93', tabId });
      if (typeof chrome.action.setBadgeTextColor === 'function') {
        await chrome.action.setBadgeTextColor({ color: '#FFFFFF', tabId });
      }
    } else {
      await chrome.action.setBadgeText({ text: '', tabId });
    }
  } catch (_) {
    // Tab may have closed while async work was in flight.
  }
}

async function notifyTabSettings(tabId, settings) {
  const notified = new Set();
  try {
    const tabs = await chrome.tabs.query({});
    if (Array.isArray(tabs)) {
      for (let i = 0; i < tabs.length; i += 1) {
        const t = tabs[i];
        if (!t || typeof t.id !== 'number' || t.id < 0) continue;
        notified.add(t.id);
        chrome.tabs
          .sendMessage(t.id, {
            type: 'LS_SETTINGS_UPDATED',
            settings
          })
          .catch(() => {});
      }
    }
  } catch (_) {
    // Fallback to direct active tab notification below
  }

  if (typeof tabId === 'number' && tabId >= 0 && !notified.has(tabId)) {
    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'LS_SETTINGS_UPDATED',
        settings
      });
    } catch (_) {
      // Content script may not be injected on privileged tabs (chrome://, etc.).
    }
  }
}

const activeNeuralControllersByTab = new Map();
const activeAIMathControllersByTab = new Map();

async function fetchBridge(path, method, payload, timeoutMs, externalController) {
  const controller = externalController || new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const init = {
    method,
    signal: controller.signal,
    headers: {
      Accept: 'application/json'
    }
  };

  if (method === 'POST') {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(payload || {});
  }

  try {
    const response = await fetch(`${BRIDGE_BASE}${path}`, init);
    clearTimeout(timer);

    let data = null;
    try {
      data = await response.json();
    } catch (_) {
      data = null;
    }

    if (!response.ok) {
      return {
        ok: false,
        offline: false,
        status: response.status,
        data,
        error: (data && data.error) || `HTTP ${response.status}`
      };
    }

    return {
      ok: true,
      offline: false,
      status: response.status,
      data: data || { ok: true }
    };
  } catch (err) {
    clearTimeout(timer);
    const isAbort = err && err.name === 'AbortError';
    return {
      ok: false,
      offline: !isAbort,
      timedOut: isAbort,
      status: 0,
      data: null,
      error: isAbort ? 'Local bridge request timed out' : 'LingoSwitch.app is not running'
    };
  }
}

async function handleMessage(msg, sender) {
  if (!msg || typeof msg !== 'object') {
    return { ok: false, error: 'Invalid message' };
  }

  const tabId =
    typeof msg.tabId === 'number'
      ? msg.tabId
      : sender && sender.tab && typeof sender.tab.id === 'number'
      ? sender.tab.id
      : -1;

  const siteHost = normalizeHost(msg.siteHost || (msg.payload && msg.payload.siteHost) || '');

  switch (msg.type) {
    case 'GET_SETTINGS': {
      const settings = await getSettings();
      const sitePaused = isDomainPaused(settings, siteHost);
      await updateTabBadge(tabId, siteHost, settings, lastKnownGlobalPaused);
      return {
        ok: true,
        settings,
        sitePaused,
        isPaused: lastKnownGlobalPaused,
        enableCmdSlashShortcut:
          typeof settings.enableCmdSlashShortcut === 'boolean'
            ? settings.enableCmdSlashShortcut
            : lastKnownEnableCmdSlashShortcut,
        enableGrammarCheck:
          typeof settings.enableGrammarCheck === 'boolean'
            ? settings.enableGrammarCheck
            : lastKnownEnableGrammarCheck,
        enableAutoNeuralUnderlines:
          typeof settings.enableAutoNeuralUnderlines === 'boolean'
            ? settings.enableAutoNeuralUnderlines
            : lastKnownEnableAutoNeuralUnderlines,
        enableSelectionQuickBar: settings.enableSelectionQuickBar !== false,
        bridgeEnableSelectionQuickBar:
          typeof settings.bridgeEnableSelectionQuickBar === 'boolean'
            ? settings.bridgeEnableSelectionQuickBar
            : lastKnownBridgeEnableSelectionQuickBar,
        preferredTranslationTarget:
          normalizeTranslationTarget(settings.preferredTranslationTarget) ||
          lastKnownPreferredTranslationTarget,
        englishDialect:
          normalizeEnglishDialect(settings.englishDialect) || lastKnownEnglishDialect,
        ollamaModel:
          typeof settings.ollamaModel === 'string' && settings.ollamaModel.trim()
            ? settings.ollamaModel.trim()
            : lastKnownOllamaModel,
        activeProvider:
          typeof settings.activeProvider === 'string' && settings.activeProvider.trim()
            ? settings.activeProvider.trim()
            : lastKnownActiveProvider,
        learnedExamplesCount:
          typeof settings.learnedExamplesCount === 'number'
            ? Math.max(0, Math.floor(settings.learnedExamplesCount))
            : lastKnownLearnedExamplesCount,
        learnedTonesCount:
          typeof settings.learnedTonesCount === 'number'
            ? Math.max(0, Math.floor(settings.learnedTonesCount))
            : lastKnownLearnedTonesCount,
        enableAppleIntelligenceFallback:
          typeof settings.enableAppleIntelligenceFallback === 'boolean'
            ? settings.enableAppleIntelligenceFallback
            : lastKnownEnableAppleIntelligenceFallback,
        secureInputBlocked:
          typeof settings.secureInputBlocked === 'boolean'
            ? settings.secureInputBlocked
            : lastKnownSecureInputBlocked,
        secureInputBlockerProcess:
          typeof settings.secureInputBlockerProcess === 'string'
            ? settings.secureInputBlockerProcess
            : lastKnownSecureInputBlockerProcess,
        secureInputHeadline:
          typeof settings.secureInputHeadline === 'string'
            ? settings.secureInputHeadline
            : lastKnownSecureInputHeadline,
        secureInputHint:
          typeof settings.secureInputHint === 'string'
            ? settings.secureInputHint
            : lastKnownSecureInputHint
      };
    }

    case 'SET_SETTINGS': {
      const updates = msg.settings && typeof msg.settings === 'object' ? msg.settings : {};
      const next = await saveSettings(updates);
      await updateTabBadge(tabId, siteHost, next, lastKnownGlobalPaused);
      await notifyTabSettings(tabId, next);
      return {
        ok: true,
        settings: next,
        sitePaused: isDomainPaused(next, siteHost)
      };
    }

    case 'HEALTH': {
      let settings = await getSettings();
      const forceRefresh = msg.refresh === true;
      const healthPath = forceRefresh ? '/health?refresh=1' : '/health';
      const healthTimeout = forceRefresh ? TIMEOUTS.HEALTH_REFRESH : TIMEOUTS.HEALTH;
      const res = await fetchBridge(healthPath, 'GET', null, healthTimeout);
      const connected = Boolean(res.ok && res.data && res.data.ok !== false);
      if (connected && res.data) {
        lastKnownGlobalPaused = Boolean(res.data.isPaused);
        const bridgeUpdates = {};
        if (typeof res.data.enableCmdSlashShortcut === 'boolean') {
          lastKnownEnableCmdSlashShortcut = res.data.enableCmdSlashShortcut;
          if (settings.enableCmdSlashShortcut !== res.data.enableCmdSlashShortcut) {
            bridgeUpdates.enableCmdSlashShortcut = res.data.enableCmdSlashShortcut;
          }
        }
        if (typeof res.data.enableGrammarCheck === 'boolean') {
          lastKnownEnableGrammarCheck = res.data.enableGrammarCheck;
          if (settings.enableGrammarCheck !== res.data.enableGrammarCheck) {
            bridgeUpdates.enableGrammarCheck = res.data.enableGrammarCheck;
          }
        }
        if (typeof res.data.enableAutoNeuralUnderlines === 'boolean') {
          lastKnownEnableAutoNeuralUnderlines = res.data.enableAutoNeuralUnderlines;
          if (settings.enableAutoNeuralUnderlines !== res.data.enableAutoNeuralUnderlines) {
            bridgeUpdates.enableAutoNeuralUnderlines = res.data.enableAutoNeuralUnderlines;
          }
        }
        if (typeof res.data.enableSelectionQuickBar === 'boolean') {
          lastKnownBridgeEnableSelectionQuickBar = res.data.enableSelectionQuickBar;
          if (settings.bridgeEnableSelectionQuickBar !== res.data.enableSelectionQuickBar) {
            bridgeUpdates.bridgeEnableSelectionQuickBar = res.data.enableSelectionQuickBar;
          }
        }
        if (Array.isArray(res.data.ignoredWebDomains)) {
          const syncedDomains = normalizeDomainList(res.data.ignoredWebDomains);
          const currentDomains = normalizeDomainList(settings.pausedDomains);
          if (!areStringArraysEqual(syncedDomains, currentDomains)) {
            bridgeUpdates.pausedDomains = syncedDomains;
          }
        }
        const syncedTranslateTarget = normalizeTranslationTarget(res.data.preferredTranslationTarget);
        if (syncedTranslateTarget) {
          lastKnownPreferredTranslationTarget = syncedTranslateTarget;
          if (settings.preferredTranslationTarget !== syncedTranslateTarget) {
            bridgeUpdates.preferredTranslationTarget = syncedTranslateTarget;
          }
        }
        const syncedDialect = normalizeEnglishDialect(res.data.englishDialect);
        if (syncedDialect) {
          lastKnownEnglishDialect = syncedDialect;
          if (settings.englishDialect !== syncedDialect) {
            bridgeUpdates.englishDialect = syncedDialect;
          }
        }
        if (typeof res.data.ollamaModel === 'string' && res.data.ollamaModel.trim()) {
          const syncedModel = res.data.ollamaModel.trim();
          lastKnownOllamaModel = syncedModel;
          if (settings.ollamaModel !== syncedModel) {
            bridgeUpdates.ollamaModel = syncedModel;
          }
        }
        if (typeof res.data.activeProvider === 'string' && res.data.activeProvider.trim()) {
          const syncedProvider = res.data.activeProvider.trim();
          lastKnownActiveProvider = syncedProvider;
          if (settings.activeProvider !== syncedProvider) {
            bridgeUpdates.activeProvider = syncedProvider;
          }
        }
        if (typeof res.data.learnedExamplesCount === 'number' && Number.isFinite(res.data.learnedExamplesCount)) {
          const syncedExamples = Math.max(0, Math.floor(res.data.learnedExamplesCount));
          lastKnownLearnedExamplesCount = syncedExamples;
          if (settings.learnedExamplesCount !== syncedExamples) {
            bridgeUpdates.learnedExamplesCount = syncedExamples;
          }
        }
        if (typeof res.data.learnedTonesCount === 'number' && Number.isFinite(res.data.learnedTonesCount)) {
          const syncedTones = Math.max(0, Math.floor(res.data.learnedTonesCount));
          lastKnownLearnedTonesCount = syncedTones;
          if (settings.learnedTonesCount !== syncedTones) {
            bridgeUpdates.learnedTonesCount = syncedTones;
          }
        }
        if (typeof res.data.enableAppleIntelligenceFallback === 'boolean') {
          lastKnownEnableAppleIntelligenceFallback = res.data.enableAppleIntelligenceFallback;
          if (settings.enableAppleIntelligenceFallback !== res.data.enableAppleIntelligenceFallback) {
            bridgeUpdates.enableAppleIntelligenceFallback = res.data.enableAppleIntelligenceFallback;
          }
        }
        syncSecureInputFields(res.data, settings, bridgeUpdates);
        if (Object.keys(bridgeUpdates).length > 0) {
          settings = await saveSettings(bridgeUpdates);
          await notifyTabSettings(tabId, settings);
        }
      }
      await updateTabBadge(tabId, siteHost, settings, connected ? lastKnownGlobalPaused : false);
      return {
        ok: true,
        connected,
        offline: !connected,
        health: connected ? res.data : null,
        settings,
        enableCmdSlashShortcut: settings.enableCmdSlashShortcut !== false,
        enableGrammarCheck: settings.enableGrammarCheck !== false,
        enableAutoNeuralUnderlines: settings.enableAutoNeuralUnderlines !== false,
        enableSelectionQuickBar: settings.enableSelectionQuickBar !== false,
        bridgeEnableSelectionQuickBar:
          typeof settings.bridgeEnableSelectionQuickBar === 'boolean'
            ? settings.bridgeEnableSelectionQuickBar
            : lastKnownBridgeEnableSelectionQuickBar,
        preferredTranslationTarget:
          normalizeTranslationTarget(settings.preferredTranslationTarget) ||
          lastKnownPreferredTranslationTarget,
        englishDialect:
          normalizeEnglishDialect(settings.englishDialect) || lastKnownEnglishDialect,
        ollamaModel:
          typeof settings.ollamaModel === 'string' && settings.ollamaModel.trim()
            ? settings.ollamaModel.trim()
            : lastKnownOllamaModel,
        activeProvider:
          typeof settings.activeProvider === 'string' && settings.activeProvider.trim()
            ? settings.activeProvider.trim()
            : lastKnownActiveProvider,
        learnedExamplesCount:
          typeof settings.learnedExamplesCount === 'number'
            ? Math.max(0, Math.floor(settings.learnedExamplesCount))
            : lastKnownLearnedExamplesCount,
        learnedTonesCount:
          typeof settings.learnedTonesCount === 'number'
            ? Math.max(0, Math.floor(settings.learnedTonesCount))
            : lastKnownLearnedTonesCount,
        enableAppleIntelligenceFallback:
          typeof settings.enableAppleIntelligenceFallback === 'boolean'
            ? settings.enableAppleIntelligenceFallback
            : lastKnownEnableAppleIntelligenceFallback,
        secureInputBlocked: connected
          ? (typeof settings.secureInputBlocked === 'boolean'
              ? settings.secureInputBlocked
              : lastKnownSecureInputBlocked)
          : false,
        secureInputBlockerProcess: connected
          ? (typeof settings.secureInputBlockerProcess === 'string'
              ? settings.secureInputBlockerProcess
              : lastKnownSecureInputBlockerProcess)
          : '',
        secureInputHeadline: connected
          ? (typeof settings.secureInputHeadline === 'string'
              ? settings.secureInputHeadline
              : lastKnownSecureInputHeadline)
          : '',
        secureInputHint: connected
          ? (typeof settings.secureInputHint === 'string'
              ? settings.secureInputHint
              : lastKnownSecureInputHint)
          : '',
        sitePaused: isDomainPaused(settings, siteHost),
        error: connected ? null : res.error
      };
    }

    case 'ANALYZE': {
      const settings = await getSettings();
      if (isDomainPaused(settings, siteHost)) {
        await updateTabBadge(tabId, siteHost, settings, lastKnownGlobalPaused);
        return {
          ok: true,
          data: { ok: true, paused: true, issues: [], variants: [] }
        };
      }

      const payload = {
        text: typeof msg.text === 'string' ? msg.text : '',
        siteHost: siteHost || undefined,
        appContext:
          typeof msg.appContext === 'string' && msg.appContext.trim()
            ? msg.appContext.trim()
            : undefined,
        pageTitle: typeof msg.pageTitle === 'string' ? msg.pageTitle : undefined,
        includeStyleSuggestions:
          typeof msg.includeStyleSuggestions === 'boolean'
            ? msg.includeStyleSuggestions
            : Boolean(settings.includeStyleSuggestions),
        includeVariants: msg.includeVariants !== false
      };

      const res = await fetchBridge('/analyze', 'POST', payload, TIMEOUTS.ANALYZE);
      if (res.ok && res.data) {
        if (res.data.paused === true) {
          await updateTabBadge(tabId, siteHost, settings, true);
        } else {
          lastKnownGlobalPaused = false;
          await updateTabBadge(tabId, siteHost, settings, false);
        }
      }
      return res;
    }

    case 'ANALYZE_NEURAL': {
      const settings = await getSettings();
      if (settings.enableNeuralUnderlines === false || isDomainPaused(settings, siteHost)) {
        return {
          ok: true,
          data: { ok: true, paused: true, neuralIssues: [] }
        };
      }

      const tabKey = typeof tabId === 'number' && tabId >= 0 ? tabId : 0;
      const priorCtrl = activeNeuralControllersByTab.get(tabKey);
      if (priorCtrl) {
        try {
          priorCtrl.abort();
        } catch (_) {}
      }
      const ctrl = new AbortController();
      activeNeuralControllersByTab.set(tabKey, ctrl);

      const payload = {
        text: typeof msg.text === 'string' ? msg.text : '',
        siteHost: siteHost || undefined,
        appContext:
          typeof msg.appContext === 'string' && msg.appContext.trim()
            ? msg.appContext.trim()
            : undefined,
        pageTitle: typeof msg.pageTitle === 'string' ? msg.pageTitle : undefined
      };
      try {
        return await fetchBridge('/analyze-neural', 'POST', payload, TIMEOUTS.ANALYZE_NEURAL, ctrl);
      } finally {
        if (activeNeuralControllersByTab.get(tabKey) === ctrl) {
          activeNeuralControllersByTab.delete(tabKey);
        }
      }
    }

    case 'CANCEL_NEURAL': {
      const tabKey = typeof tabId === 'number' && tabId >= 0 ? tabId : 0;
      const priorCtrl = activeNeuralControllersByTab.get(tabKey);
      if (priorCtrl) {
        activeNeuralControllersByTab.delete(tabKey);
        try {
          priorCtrl.abort();
        } catch (_) {}
      }
      return { ok: true, cancelled: true };
    }

    case 'SYNONYMS': {
      const settings = await getSettings();
      if (settings.enableSynonyms === false || isDomainPaused(settings, siteHost)) {
        return {
          ok: true,
          data: { ok: true, paused: true, word: '', synonyms: [] }
        };
      }

      const payload = {
        word: typeof msg.word === 'string' ? msg.word : '',
        sentence: typeof msg.sentence === 'string' ? msg.sentence : ''
      };
      return fetchBridge('/synonyms', 'POST', payload, TIMEOUTS.SYNONYMS);
    }

    case 'REWRITE_AI': {
      const payload = {
        text: typeof msg.text === 'string' ? msg.text : '',
        siteHost: siteHost || undefined,
        appContext:
          typeof msg.appContext === 'string' && msg.appContext.trim()
            ? msg.appContext.trim()
            : undefined,
        pageTitle: typeof msg.pageTitle === 'string' ? msg.pageTitle : undefined,
        preferredTone: typeof msg.preferredTone === 'string' ? msg.preferredTone : undefined
      };
      return fetchBridge('/rewrite-ai', 'POST', payload, TIMEOUTS.REWRITE_AI);
    }

    case 'TRANSLATE': {
      const payload = {
        text: typeof msg.text === 'string' ? msg.text : '',
        targetLanguage:
          typeof msg.targetLanguage === 'string' && msg.targetLanguage.trim()
            ? msg.targetLanguage.trim().toLowerCase()
            : undefined,
        siteHost: siteHost || undefined,
        appContext:
          typeof msg.appContext === 'string' && msg.appContext.trim()
            ? msg.appContext.trim()
            : undefined,
        pageTitle: typeof msg.pageTitle === 'string' ? msg.pageTitle : undefined
      };
      return fetchBridge('/translate', 'POST', payload, TIMEOUTS.TRANSLATE);
    }

    case 'QUICK_ACTION': {
      const payload = {
        action: typeof msg.action === 'string' ? msg.action : '',
        text: typeof msg.text === 'string' ? msg.text : '',
        siteHost: siteHost || undefined,
        appContext:
          typeof msg.appContext === 'string' && msg.appContext.trim()
            ? msg.appContext.trim()
            : undefined,
        pageTitle: typeof msg.pageTitle === 'string' ? msg.pageTitle : undefined
      };
      return fetchBridge('/quick-action', 'POST', payload, TIMEOUTS.QUICK_ACTION);
    }

    case 'RULE_FEEDBACK': {
      const rawEvent = typeof msg.event === 'string' ? msg.event.trim().toLowerCase() : '';
      const event =
        rawEvent === 'accepted' ||
        rawEvent === 'dismissed' ||
        rawEvent === 'rewrite_accepted' ||
        rawEvent === 'rewrite_dismissed'
          ? rawEvent
          : 'dismissed';
      const payload = {
        event,
        siteHost: siteHost || undefined
      };
      if (event === 'rewrite_accepted' || event === 'rewrite_dismissed') {
        payload.original = typeof msg.original === 'string' ? msg.original : '';
        payload.suggestion = typeof msg.suggestion === 'string' ? msg.suggestion : '';
        if (typeof msg.tone === 'string' && msg.tone.trim()) {
          payload.tone = msg.tone.trim();
        }
        if (typeof msg.appContext === 'string' && msg.appContext.trim()) {
          payload.appContext = msg.appContext.trim();
        }
        if (typeof msg.language === 'string' && msg.language.trim()) {
          payload.language = msg.language.trim();
        }
        if (typeof msg.appBundleID === 'string' && msg.appBundleID.trim()) {
          payload.appBundleID = msg.appBundleID.trim();
        }
      } else {
        payload.ruleID = typeof msg.ruleID === 'string' ? msg.ruleID : '';
        payload.habitCategory = typeof msg.habitCategory === 'string' ? msg.habitCategory : '';
        payload.forceMute = Boolean(msg.forceMute);
      }
      return fetchBridge('/feedback', 'POST', payload, TIMEOUTS.RULE_FEEDBACK);
    }

    case 'PREDICT': {
      const settings = await getSettings();
      if (!settings.enablePredictions || isDomainPaused(settings, siteHost)) {
        return {
          ok: true,
          data: { ok: true, paused: true, matchedPrefix: '', candidates: [] }
        };
      }

      const payload = {
        contextBeforeCaret:
          typeof msg.contextBeforeCaret === 'string' ? msg.contextBeforeCaret : '',
        siteHost: siteHost || undefined,
        maxResults: typeof msg.maxResults === 'number' ? msg.maxResults : 2
      };
      return fetchBridge('/predict', 'POST', payload, TIMEOUTS.PREDICT);
    }

    case 'PREDICT_MATH_AI': {
      const settings = await getSettings();
      if (!settings.enablePredictions || isDomainPaused(settings, siteHost)) {
        return {
          ok: true,
          data: { ok: true, paused: true, matchedPrefix: '', candidates: [] }
        };
      }

      const tabKey = typeof tabId === 'number' && tabId >= 0 ? tabId : 0;
      const priorCtrl = activeAIMathControllersByTab.get(tabKey);
      if (priorCtrl) {
        try {
          priorCtrl.abort();
        } catch (_) {}
      }
      const ctrl = new AbortController();
      activeAIMathControllersByTab.set(tabKey, ctrl);

      const payload = {
        contextBeforeCaret:
          typeof msg.contextBeforeCaret === 'string' ? msg.contextBeforeCaret : '',
        siteHost: siteHost || undefined
      };
      try {
        return await fetchBridge('/predict-math-ai', 'POST', payload, TIMEOUTS.PREDICT_MATH_AI, ctrl);
      } finally {
        if (activeAIMathControllersByTab.get(tabKey) === ctrl) {
          activeAIMathControllersByTab.delete(tabKey);
        }
      }
    }

    case 'CANCEL_MATH_AI': {
      const tabKey = typeof tabId === 'number' && tabId >= 0 ? tabId : 0;
      const priorCtrl = activeAIMathControllersByTab.get(tabKey);
      if (priorCtrl) {
        activeAIMathControllersByTab.delete(tabKey);
        try {
          priorCtrl.abort();
        } catch (_) {}
      }
      return { ok: true };
    }

    case 'ACTION': {
      const action = typeof msg.action === 'string' ? msg.action : '';
      const payload = {
        action,
        text: typeof msg.text === 'string' ? msg.text : undefined,
        replacement: typeof msg.replacement === 'string' ? msg.replacement : undefined,
        language: typeof msg.language === 'string' ? msg.language : undefined,
        source: typeof msg.source === 'string' ? msg.source : undefined,
        siteHost: siteHost || undefined,
        editableFocused: msg.editableFocused === true ? true : undefined,
        contextBeforeCaret:
          typeof msg.contextBeforeCaret === 'string' ? msg.contextBeforeCaret : undefined,
        displayText: typeof msg.displayText === 'string' ? msg.displayText : undefined,
        replacedPrefixLength:
          typeof msg.replacedPrefixLength === 'number'
            ? Math.max(0, Math.floor(msg.replacedPrefixLength))
            : undefined
      };

      if (action === 'toggleSitePause' && siteHost) {
        const beforeSettings = await getSettings();
        const desiredPaused =
          typeof msg.paused === 'boolean' ? msg.paused : !isDomainPaused(beforeSettings, siteHost);
        payload.paused = desiredPaused;
        let nextSettings = await setDomainPausedState(siteHost, desiredPaused);

        const res = await fetchBridge('/action', 'POST', payload, TIMEOUTS.ACTION);
        let finalPaused = desiredPaused;
        if (res.ok && res.data) {
          if (Array.isArray(res.data.ignoredWebDomains)) {
            const syncedDomains = normalizeDomainList(res.data.ignoredWebDomains);
            nextSettings = await saveSettings({ pausedDomains: syncedDomains });
            finalPaused = isDomainPaused(nextSettings, siteHost);
          } else if (typeof res.data.sitePaused === 'boolean') {
            finalPaused = res.data.sitePaused;
            nextSettings = await setDomainPausedState(siteHost, finalPaused);
          }
        }

        await updateTabBadge(tabId, siteHost, nextSettings, lastKnownGlobalPaused);
        await notifyTabSettings(tabId, nextSettings);

        return {
          ok: true,
          sitePaused: finalPaused,
          settings: nextSettings,
          bridgeSynced: Boolean(res.ok),
          data: res.data || { ok: true, sitePaused: finalPaused }
        };
      }

      const res = await fetchBridge('/action', 'POST', payload, TIMEOUTS.ACTION);

      if (action === 'heartbeat' && res.ok && res.data) {
        let settings = await getSettings();
        const bridgeUpdates = {};
        if (typeof res.data.isPaused === 'boolean') {
          lastKnownGlobalPaused = res.data.isPaused;
        }
        if (typeof res.data.enableCmdSlashShortcut === 'boolean') {
          lastKnownEnableCmdSlashShortcut = res.data.enableCmdSlashShortcut;
          if (settings.enableCmdSlashShortcut !== res.data.enableCmdSlashShortcut) {
            bridgeUpdates.enableCmdSlashShortcut = res.data.enableCmdSlashShortcut;
          }
        }
        if (typeof res.data.enableGrammarCheck === 'boolean') {
          lastKnownEnableGrammarCheck = res.data.enableGrammarCheck;
          if (settings.enableGrammarCheck !== res.data.enableGrammarCheck) {
            bridgeUpdates.enableGrammarCheck = res.data.enableGrammarCheck;
          }
        }
        if (typeof res.data.enableAutoNeuralUnderlines === 'boolean') {
          lastKnownEnableAutoNeuralUnderlines = res.data.enableAutoNeuralUnderlines;
          if (settings.enableAutoNeuralUnderlines !== res.data.enableAutoNeuralUnderlines) {
            bridgeUpdates.enableAutoNeuralUnderlines = res.data.enableAutoNeuralUnderlines;
          }
        }
        if (typeof res.data.enableSelectionQuickBar === 'boolean') {
          lastKnownBridgeEnableSelectionQuickBar = res.data.enableSelectionQuickBar;
          if (settings.bridgeEnableSelectionQuickBar !== res.data.enableSelectionQuickBar) {
            bridgeUpdates.bridgeEnableSelectionQuickBar = res.data.enableSelectionQuickBar;
          }
        }
        if (Array.isArray(res.data.ignoredWebDomains)) {
          const syncedDomains = normalizeDomainList(res.data.ignoredWebDomains);
          const currentDomains = normalizeDomainList(settings.pausedDomains);
          if (!areStringArraysEqual(syncedDomains, currentDomains)) {
            bridgeUpdates.pausedDomains = syncedDomains;
          }
        }
        const syncedTranslateTarget = normalizeTranslationTarget(res.data.preferredTranslationTarget);
        if (syncedTranslateTarget) {
          lastKnownPreferredTranslationTarget = syncedTranslateTarget;
          if (settings.preferredTranslationTarget !== syncedTranslateTarget) {
            bridgeUpdates.preferredTranslationTarget = syncedTranslateTarget;
          }
        }
        const syncedDialect = normalizeEnglishDialect(res.data.englishDialect);
        if (syncedDialect) {
          lastKnownEnglishDialect = syncedDialect;
          if (settings.englishDialect !== syncedDialect) {
            bridgeUpdates.englishDialect = syncedDialect;
          }
        }
        if (typeof res.data.ollamaModel === 'string' && res.data.ollamaModel.trim()) {
          const syncedModel = res.data.ollamaModel.trim();
          lastKnownOllamaModel = syncedModel;
          if (settings.ollamaModel !== syncedModel) {
            bridgeUpdates.ollamaModel = syncedModel;
          }
        }
        if (typeof res.data.activeProvider === 'string' && res.data.activeProvider.trim()) {
          const syncedProvider = res.data.activeProvider.trim();
          lastKnownActiveProvider = syncedProvider;
          if (settings.activeProvider !== syncedProvider) {
            bridgeUpdates.activeProvider = syncedProvider;
          }
        }
        if (typeof res.data.learnedExamplesCount === 'number' && Number.isFinite(res.data.learnedExamplesCount)) {
          const syncedExamples = Math.max(0, Math.floor(res.data.learnedExamplesCount));
          lastKnownLearnedExamplesCount = syncedExamples;
          if (settings.learnedExamplesCount !== syncedExamples) {
            bridgeUpdates.learnedExamplesCount = syncedExamples;
          }
        }
        if (typeof res.data.learnedTonesCount === 'number' && Number.isFinite(res.data.learnedTonesCount)) {
          const syncedTones = Math.max(0, Math.floor(res.data.learnedTonesCount));
          lastKnownLearnedTonesCount = syncedTones;
          if (settings.learnedTonesCount !== syncedTones) {
            bridgeUpdates.learnedTonesCount = syncedTones;
          }
        }
        if (typeof res.data.enableAppleIntelligenceFallback === 'boolean') {
          lastKnownEnableAppleIntelligenceFallback = res.data.enableAppleIntelligenceFallback;
          if (settings.enableAppleIntelligenceFallback !== res.data.enableAppleIntelligenceFallback) {
            bridgeUpdates.enableAppleIntelligenceFallback = res.data.enableAppleIntelligenceFallback;
          }
        }
        syncSecureInputFields(res.data, settings, bridgeUpdates);
        if (Object.keys(bridgeUpdates).length > 0) {
          settings = await saveSettings(bridgeUpdates);
          await notifyTabSettings(tabId, settings);
        }
        if (siteHost && typeof res.data.sitePaused === 'boolean') {
          const localPaused = isDomainPaused(settings, siteHost);
          if (localPaused !== res.data.sitePaused) {
            settings = await setDomainPausedState(siteHost, res.data.sitePaused);
            await notifyTabSettings(tabId, settings);
          }
        }
        await updateTabBadge(tabId, siteHost, settings, lastKnownGlobalPaused);
        return {
          ...res,
          settings,
          enableCmdSlashShortcut: settings.enableCmdSlashShortcut !== false,
          enableGrammarCheck: settings.enableGrammarCheck !== false,
          enableAutoNeuralUnderlines: settings.enableAutoNeuralUnderlines !== false,
          enableSelectionQuickBar: settings.enableSelectionQuickBar !== false,
          bridgeEnableSelectionQuickBar:
            typeof settings.bridgeEnableSelectionQuickBar === 'boolean'
              ? settings.bridgeEnableSelectionQuickBar
              : lastKnownBridgeEnableSelectionQuickBar,
          preferredTranslationTarget:
            normalizeTranslationTarget(settings.preferredTranslationTarget) ||
            lastKnownPreferredTranslationTarget,
          englishDialect:
            normalizeEnglishDialect(settings.englishDialect) || lastKnownEnglishDialect,
          ollamaModel:
            typeof settings.ollamaModel === 'string' && settings.ollamaModel.trim()
              ? settings.ollamaModel.trim()
              : lastKnownOllamaModel,
          activeProvider:
            typeof settings.activeProvider === 'string' && settings.activeProvider.trim()
              ? settings.activeProvider.trim()
              : lastKnownActiveProvider,
          learnedExamplesCount:
            typeof settings.learnedExamplesCount === 'number'
              ? Math.max(0, Math.floor(settings.learnedExamplesCount))
              : lastKnownLearnedExamplesCount,
          learnedTonesCount:
            typeof settings.learnedTonesCount === 'number'
              ? Math.max(0, Math.floor(settings.learnedTonesCount))
              : lastKnownLearnedTonesCount,
          enableAppleIntelligenceFallback:
            typeof settings.enableAppleIntelligenceFallback === 'boolean'
              ? settings.enableAppleIntelligenceFallback
              : lastKnownEnableAppleIntelligenceFallback,
          secureInputBlocked:
            typeof settings.secureInputBlocked === 'boolean'
              ? settings.secureInputBlocked
              : lastKnownSecureInputBlocked,
          secureInputBlockerProcess:
            typeof settings.secureInputBlockerProcess === 'string'
              ? settings.secureInputBlockerProcess
              : lastKnownSecureInputBlockerProcess,
          secureInputHeadline:
            typeof settings.secureInputHeadline === 'string'
              ? settings.secureInputHeadline
              : lastKnownSecureInputHeadline,
          secureInputHint:
            typeof settings.secureInputHint === 'string'
              ? settings.secureInputHint
              : lastKnownSecureInputHint,
          sitePaused: isDomainPaused(settings, siteHost)
        };
      }

      return res;
    }

    default:
      return { ok: false, error: `Unknown message type: ${msg.type}` };
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  handleMessage(msg, sender)
    .then((result) => sendResponse(result))
    .catch((err) => {
      sendResponse({
        ok: false,
        offline: false,
        error: err && err.message ? err.message : 'Unexpected background bridge error'
      });
    });
  return true;
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes[SETTINGS_KEY]) {
    cachedSettings = changes[SETTINGS_KEY].newValue || null;
  }
});
