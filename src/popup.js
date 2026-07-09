(async function initPopup() {
  const settings = await globalThis.AIShieldStorage.getSettings();
  const stats = await globalThis.AIShieldStorage.getStats();

  const statusText = document.getElementById("statusText");
  const toggleEnabled = document.getElementById("toggleEnabled");

  document.getElementById("secretsCount").textContent = String(stats.secrets);
  document.getElementById("piiCount").textContent = String(stats.pii);
  document.getElementById("passwordCount").textContent = String(stats.passwords);

  function renderEnabledState() {
    statusText.textContent = settings.enabled ? "On" : "Off";
    statusText.classList.toggle("is-off", !settings.enabled);
    toggleEnabled.textContent = settings.enabled ? "Disable protection" : "Enable protection";
  }

  toggleEnabled.addEventListener("click", async () => {
    settings.enabled = !settings.enabled;
    await globalThis.AIShieldStorage.setSettings(settings);
    renderEnabledState();
  });

  document.getElementById("openOptions").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  renderEnabledState();
})();
