(function attachStorage(global) {
  const DEFAULT_SETTINGS = {
    enabled: true,
    categories: {}
  };

  const DEFAULT_STATS = {
    secrets: 0,
    pii: 0,
    passwords: 0
  };

  async function getSettings() {
    const data = await chrome.storage.sync.get({ settings: DEFAULT_SETTINGS });
    return {
      ...DEFAULT_SETTINGS,
      ...data.settings,
      categories: {
        ...DEFAULT_SETTINGS.categories,
        ...(data.settings && data.settings.categories ? data.settings.categories : {})
      }
    };
  }

  async function setSettings(settings) {
    await chrome.storage.sync.set({ settings });
  }

  async function getStats() {
    const data = await chrome.storage.local.get({ stats: DEFAULT_STATS });
    return { ...DEFAULT_STATS, ...data.stats };
  }

  async function addStats(delta) {
    const current = await getStats();
    const next = {
      secrets: current.secrets + (delta.secrets || 0),
      pii: current.pii + (delta.pii || 0),
      passwords: current.passwords + (delta.passwords || 0)
    };
    await chrome.storage.local.set({ stats: next });
    return next;
  }

  global.AIShieldStorage = {
    DEFAULT_SETTINGS,
    getSettings,
    setSettings,
    getStats,
    addStats
  };
})(globalThis);
