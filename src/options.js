(async function initOptions() {
  const settings = await globalThis.AIShieldStorage.getSettings();
  const enabled = document.getElementById("enabled");
  const categoryList = document.getElementById("categoryList");
  const saveState = document.getElementById("saveState");
  const testInput = document.getElementById("testInput");
  const testResult = document.getElementById("testResult");

  enabled.checked = settings.enabled;

  function showSaved() {
    saveState.textContent = "Saved locally.";
    window.setTimeout(() => {
      saveState.textContent = "";
    }, 1400);
  }

  async function save() {
    await globalThis.AIShieldStorage.setSettings(settings);
    showSaved();
  }

  enabled.addEventListener("change", async () => {
    settings.enabled = enabled.checked;
    await save();
  });

  for (const rule of globalThis.AIShieldDetector.RULES) {
    const label = document.createElement("label");
    const text = document.createElement("span");
    const checkbox = document.createElement("input");

    text.textContent = rule.label;
    checkbox.type = "checkbox";
    checkbox.checked = settings.categories[rule.id] !== false;
    checkbox.addEventListener("change", async () => {
      settings.categories[rule.id] = checkbox.checked;
      await save();
    });

    label.append(text, checkbox);
    categoryList.appendChild(label);
  }

  document.getElementById("runTest").addEventListener("click", () => {
    const detections = globalThis.AIShieldDetector.scanText(testInput.value, settings);
    if (detections.length === 0) {
      testResult.textContent = "No sensitive information detected.";
      testResult.classList.remove("has-warning");
      return;
    }

    testResult.textContent = `Detected: ${globalThis.AIShieldDetector.summarizeDetections(detections).join(", ")}`;
    testResult.classList.add("has-warning");
  });
})();
