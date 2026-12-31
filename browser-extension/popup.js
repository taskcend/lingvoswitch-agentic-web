'use strict';

/**
 * LingvoSwitch v6.0.2 — Toolbar Popup Controller
 * Communicates strictly via background.js service worker bridge.
 */

(() => {
  const versionTagEl = document.getElementById('versionTag');
  const activePairsBadgeEl = document.getElementById('activePairsBadge');
  const dialectBadgeEl = document.getElementById('dialectBadge');
  const providerStatusEl = document.getElementById('providerStatus');
  const statusPillEl = document.getElementById('statusPill');
  const statusTextEl = document.getElementById('statusText');
  const offlineBannerEl = document.getElementById('offlineBanner');
  const retryBtnEl = document.getElementById('retryBtn');
  const secureInputBannerEl = document.getElementById('secureInputBanner');
  const secureInputHeadlineEl = document.getElementById('secureInputHeadline');
  const secureInputHintEl = document.getElementById('secureInputHint');
  const secureInputRecheckBtnEl = document.getElementById('secureInputRecheckBtn');
  const siteHostLabelEl = document.getElementById('siteHostLabel');
  const sitePauseBtnEl = document.getElementById('sitePauseBtn');
  const toggleUnderlinesEl = document.getElementById('toggleUnderlines');
  const toggleNeuralUnderlinesEl = document.getElementById('toggleNeuralUnderlines');
  const neuralUnderlinesRowEl = document.getElementById('neuralUnderlinesRow');
  const neuralUnderlinesDescEl = document.getElementById('neuralUnderlinesDesc');
  const toggleSynonymsEl = document.getElementById('toggleSynonyms');
  const toggleSelectionQuickBarEl = document.getElementById('toggleSelectionQuickBar');
  const selectionQuickBarRowEl = document.getElementById('selectionQuickBarRow');
  const selectionQuickBarDescEl = document.getElementById('selectionQuickBarDesc');
  const togglePredictionsEl = document.getElementById('togglePredictions');
  const toggleCornerPillEl = document.getElementById('toggleCornerPill');
  const learnedCountTagEl = document.getElementById('learnedCountTag');

  let activeTabId = -1;
  let activeSiteHost = '';
  let currentSitePaused = false;
  let lastHealth = null;
  let lastPauseBrowserOnly = false;
  let currentSettings = {
    enableUnderlines: true,
    enableNeuralUnderlines: true,
    enableSynonyms: true,
    enableSelectionQuickBar: true,
    bridgeEnableSelectionQuickBar: true,
    enablePredictions: true,
    showCornerPill: true,
    enableAutoNeuralUnderlines: true,
    preferredTranslationTarget: 'uk',
    englishDialect: 'auto',
    ollamaModel: 'qwen3:8b',
    activeProvider: '',
    learnedExamplesCount: 0,
    enableAppleIntelligenceFallback: false,
    secureInputBlocked: false,
    secureInputBlockerProcess: '',
    secureInputHeadline: '',
    secureInputHint: '',
    pausedDomains: []
  };

  function sendBg(msg) {
    return new Promise((resolve) => {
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

  function normalizeHostForPause(host) {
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

  function extractHostFromUrl(url) {
    if (!url || typeof url !== 'string') return '';
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return '';
      }
      return (parsed.hostname || '').trim().toLowerCase();
    } catch (_) {
      return '';
    }
  }

  function renderSitePauseButton() {
    if (!activeSiteHost) {
      siteHostLabelEl.textContent = 'Browser page';
      siteHostLabelEl.title = 'Browser internal page';
      sitePauseBtnEl.textContent = 'Unavailable';
      sitePauseBtnEl.setAttribute('aria-label', 'Pause unavailable on internal browser pages');
      sitePauseBtnEl.disabled = true;
      sitePauseBtnEl.classList.remove('is-paused');
      return;
    }

    siteHostLabelEl.textContent = lastPauseBrowserOnly && currentSitePaused
      ? `${activeSiteHost} (browser only)`
      : activeSiteHost;
    siteHostLabelEl.title = lastPauseBrowserOnly && currentSitePaused
      ? `${activeSiteHost} — paused in browser only while Mac app is offline`
      : activeSiteHost;
    sitePauseBtnEl.disabled = false;
    if (currentSitePaused) {
      sitePauseBtnEl.textContent = 'Resume';
      sitePauseBtnEl.title = `Resume LingvoSwitch on ${activeSiteHost}`;
      sitePauseBtnEl.setAttribute('aria-label', `Resume LingvoSwitch on ${activeSiteHost}`);
      sitePauseBtnEl.classList.add('is-paused');
    } else {
      sitePauseBtnEl.textContent = 'Pause';
      sitePauseBtnEl.title = `Pause LingvoSwitch on ${activeSiteHost}`;
      sitePauseBtnEl.setAttribute('aria-label', `Pause LingvoSwitch on ${activeSiteHost}`);
      sitePauseBtnEl.classList.remove('is-paused');
    }
  }

  function formatDialectBadge(raw) {
    const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    if (val === 'us') {
      return { badge: 'EN-US', title: 'American English (US) — synced from LingvoSwitch' };
    }
    if (val === 'uk') {
      return { badge: 'EN-UK', title: 'British English (UK) — synced from LingvoSwitch' };
    }
    return { badge: 'Auto', title: 'Auto English spelling (Keep Consistent) — synced from LingvoSwitch' };
  }

  function renderDialectBadge(dialectRaw) {
    if (!dialectBadgeEl) return;
    const formatted = formatDialectBadge(dialectRaw);
    dialectBadgeEl.textContent = formatted.badge;
    dialectBadgeEl.title = formatted.title;
  }

  function renderLearnedCount(rawCount) {
    if (!learnedCountTagEl) return;
    const count =
      typeof rawCount === 'number' && Number.isFinite(rawCount)
        ? Math.max(0, Math.floor(rawCount))
        : 0;
    learnedCountTagEl.textContent = `${count} learned`;
    learnedCountTagEl.title =
      count === 1
        ? '1 accepted rewrite learned in Personal Voice Memory'
        : `${count} accepted rewrites learned in Personal Voice Memory`;
  }

  function resolveProviderDisplayLabel(health) {
    if (health && typeof health.activeProvider === 'string' && health.activeProvider.trim()) {
      return health.activeProvider.trim();
    }
    const model =
      (health && typeof health.ollamaModel === 'string' && health.ollamaModel.trim()) ||
      (currentSettings && typeof currentSettings.ollamaModel === 'string' && currentSettings.ollamaModel.trim()) ||
      '';
    if (model) {
      return `Ollama (${model})`;
    }
    if (health && health.enableAppleIntelligenceFallback && health.appleIntelligenceAvailable) {
      return 'Apple Intelligence';
    }
    return 'Local Rules Ready';
  }

  function syncDependentToggleStates(health) {
    const underlinesOn = toggleUnderlinesEl ? toggleUnderlinesEl.checked : true;
    const macNeuralOff = Boolean(health && health.enableAutoNeuralUnderlines === false);
    const macQuickOff = Boolean(health && health.enableSelectionQuickBar === false);
    if (toggleNeuralUnderlinesEl) {
      const neuralDisabled = !underlinesOn || macNeuralOff;
      toggleNeuralUnderlinesEl.disabled = neuralDisabled;
      if (neuralUnderlinesRowEl) {
        neuralUnderlinesRowEl.classList.toggle('is-soft-disabled', neuralDisabled);
      }
      if (neuralUnderlinesDescEl) {
        if (!underlinesOn) {
          neuralUnderlinesDescEl.textContent = 'Turn on inline corrections first';
        } else if (macNeuralOff) {
          neuralUnderlinesDescEl.textContent = 'Off in Mac settings';
        } else {
          neuralUnderlinesDescEl.textContent = 'Additional grammar checks';
        }
      }
    }
    if (toggleSelectionQuickBarEl) {
      toggleSelectionQuickBarEl.disabled = macQuickOff;
      if (selectionQuickBarRowEl) {
        selectionQuickBarRowEl.classList.toggle('is-soft-disabled', macQuickOff);
      }
      if (selectionQuickBarDescEl) {
        selectionQuickBarDescEl.textContent = macQuickOff
          ? 'Off in Mac settings'
          : 'Fix, rewrite or translate text';
      }
    }
  }

  function renderSettings(settings) {
    if (!settings) return;
    currentSettings = settings;
    toggleUnderlinesEl.checked = settings.enableUnderlines !== false;
    if (toggleNeuralUnderlinesEl) {
      toggleNeuralUnderlinesEl.checked = settings.enableNeuralUnderlines !== false;
    }
    if (toggleSynonymsEl) {
      toggleSynonymsEl.checked = settings.enableSynonyms !== false;
    }
    if (toggleSelectionQuickBarEl) {
      toggleSelectionQuickBarEl.checked = settings.enableSelectionQuickBar !== false;
    }
    togglePredictionsEl.checked = settings.enablePredictions !== false;
    toggleCornerPillEl.checked = settings.showCornerPill !== false;
    renderDialectBadge(settings.englishDialect);
    renderLearnedCount(settings.learnedExamplesCount);
    const normalizedActiveHost = normalizeHostForPause(activeSiteHost);
    currentSitePaused = Boolean(
      normalizedActiveHost &&
        Array.isArray(settings.pausedDomains) &&
        settings.pausedDomains.some((d) => normalizeHostForPause(d) === normalizedActiveHost)
    );
    renderSitePauseButton();
    syncDependentToggleStates(lastHealth);
  }

  function renderSecureInputBanner(blocked, headline, hint, processName) {
    if (!secureInputBannerEl) return;
    if (!blocked) {
      secureInputBannerEl.classList.add('hidden');
      return;
    }
    const cleanProcess = typeof processName === 'string' ? processName.trim() : '';
    const cleanHeadline = typeof headline === 'string' ? headline.trim() : '';
    const cleanHint = typeof hint === 'string' ? hint.trim() : '';

    if (secureInputHeadlineEl) {
      secureInputHeadlineEl.textContent =
        cleanHeadline ||
        (cleanProcess
          ? `Blocked by ${cleanProcess}`
          : 'Blocked by macOS Secure Event Input');
    }
    if (secureInputHintEl) {
      secureInputHintEl.textContent =
        cleanHint ||
        'Finish any active password field, or press ⌃⌘Q and unlock if stuck.';
    }
    secureInputBannerEl.classList.remove('hidden');
  }

  function renderConnectionState(connected, health) {
    lastHealth = connected && health ? health : null;
    statusPillEl.classList.remove('connected', 'paused', 'offline');

    if (!connected || !health) {
      statusPillEl.classList.add('offline');
      statusTextEl.textContent = 'Offline';
      providerStatusEl.textContent = 'Mac unavailable';
      offlineBannerEl.classList.remove('hidden');
      renderSecureInputBanner(false, '', '', '');
      renderDialectBadge(currentSettings.englishDialect);
      renderLearnedCount(currentSettings.learnedExamplesCount);
      syncDependentToggleStates(null);
      return;
    }

    lastPauseBrowserOnly = false;
    renderSitePauseButton();

    offlineBannerEl.classList.add('hidden');
    renderSecureInputBanner(
      Boolean(health.secureInputBlocked),
      health.secureInputHeadline,
      health.secureInputHint,
      health.secureInputBlockerProcess
    );
    if (health.version) {
      versionTagEl.textContent = `v${health.version}`;
    }
    if (activePairsBadgeEl) {
      const pairCompact =
        typeof health.activePairsSummary === 'string' && health.activePairsSummary.trim()
          ? health.activePairsSummary.trim()
          : 'EN ↔ UK/RU';
      const pairDetail =
        typeof health.activePairsDetail === 'string' && health.activePairsDetail.trim()
          ? health.activePairsDetail.trim()
          : pairCompact;
      activePairsBadgeEl.textContent = health.isAutoSwitchEnabled === false ? `${pairCompact} (off)` : pairCompact;
      activePairsBadgeEl.title =
        health.isAutoSwitchEnabled === false
          ? `Automatic layout switching is paused in LingvoSwitch (${pairDetail})`
          : `Active automatic switch pair(s): ${pairDetail}`;
    }
    renderDialectBadge(health.englishDialect || currentSettings.englishDialect);
    renderLearnedCount(
      typeof health.learnedExamplesCount === 'number'
        ? health.learnedExamplesCount
        : currentSettings.learnedExamplesCount
    );
    syncDependentToggleStates(health);

    const providerLabel = resolveProviderDisplayLabel(health);

    if (health.isPaused) {
      statusPillEl.classList.add('paused');
      statusTextEl.textContent = 'Mac paused';
      providerStatusEl.textContent = 'Paused on Mac';
    } else if (currentSitePaused) {
      statusPillEl.classList.add('paused');
      statusTextEl.textContent = 'Site paused';
      providerStatusEl.textContent = providerLabel;
    } else {
      statusPillEl.classList.add('connected');
      statusTextEl.textContent = 'Connected';
      providerStatusEl.textContent = providerLabel;
    }
  }

  async function refreshStatus(opts) {
    const forceRefresh = Boolean(opts && opts.forceRefresh);
    const res = await sendBg({
      type: 'HEALTH',
      tabId: activeTabId,
      siteHost: activeSiteHost,
      refresh: forceRefresh
    });

    if (res && res.settings) {
      renderSettings(res.settings);
    }
    if (res && typeof res.sitePaused === 'boolean') {
      currentSitePaused = res.sitePaused;
      renderSitePauseButton();
    }

    renderConnectionState(Boolean(res && res.connected), res ? res.health : null);
  }

  async function persistSettings(partial) {
    const res = await sendBg({
      type: 'SET_SETTINGS',
      tabId: activeTabId,
      siteHost: activeSiteHost,
      settings: partial
    });
    if (res && res.settings) {
      renderSettings(res.settings);
    }
  }

  sitePauseBtnEl.addEventListener('click', async () => {
    if (!activeSiteHost) return;
    sitePauseBtnEl.disabled = true;
    const desiredPaused = !currentSitePaused;
    const res = await sendBg({
      type: 'ACTION',
      action: 'toggleSitePause',
      paused: desiredPaused,
      tabId: activeTabId,
      siteHost: activeSiteHost
    });
    sitePauseBtnEl.disabled = false;
    if (res && typeof res.bridgeSynced === 'boolean') {
      lastPauseBrowserOnly = !res.bridgeSynced;
    }
    if (res && res.settings) {
      renderSettings(res.settings);
    }
    if (res && typeof res.sitePaused === 'boolean') {
      currentSitePaused = res.sitePaused;
      renderSitePauseButton();
    }
    await refreshStatus();
  });

  toggleUnderlinesEl.addEventListener('change', () => {
    persistSettings({ enableUnderlines: toggleUnderlinesEl.checked });
  });

  if (toggleNeuralUnderlinesEl) {
    toggleNeuralUnderlinesEl.addEventListener('change', () => {
      persistSettings({ enableNeuralUnderlines: toggleNeuralUnderlinesEl.checked });
    });
  }

  if (toggleSynonymsEl) {
    toggleSynonymsEl.addEventListener('change', () => {
      persistSettings({ enableSynonyms: toggleSynonymsEl.checked });
    });
  }

  if (toggleSelectionQuickBarEl) {
    toggleSelectionQuickBarEl.addEventListener('change', () => {
      persistSettings({ enableSelectionQuickBar: toggleSelectionQuickBarEl.checked });
    });
  }

  togglePredictionsEl.addEventListener('change', () => {
    persistSettings({ enablePredictions: togglePredictionsEl.checked });
  });

  toggleCornerPillEl.addEventListener('change', () => {
    persistSettings({ showCornerPill: toggleCornerPillEl.checked });
  });

  retryBtnEl.addEventListener('click', () => {
    providerStatusEl.textContent = 'Reconnecting...';
    refreshStatus();
  });

  if (secureInputRecheckBtnEl) {
    secureInputRecheckBtnEl.addEventListener('click', async () => {
      secureInputRecheckBtnEl.disabled = true;
      const prevLabel = secureInputRecheckBtnEl.textContent;
      secureInputRecheckBtnEl.textContent = 'Checking...';
      try {
        await refreshStatus({ forceRefresh: true });
      } finally {
        secureInputRecheckBtnEl.textContent = prevLabel || 'Recheck';
        secureInputRecheckBtnEl.disabled = false;
      }
    });
  }

  async function init() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (tab) {
        activeTabId = typeof tab.id === 'number' ? tab.id : -1;
        activeSiteHost = extractHostFromUrl(tab.url || '');
      }
    } catch (_) {
      activeTabId = -1;
      activeSiteHost = '';
    }

    renderSitePauseButton();
    await refreshStatus();
  }

  init();
})();
