console.log("AI Shield content script loaded");
(function initContentScript() {
  let allowNextSubmit = false;
  let activeModal = null;
  let lastEditable = null;
  let settingsCache = { enabled: true, categories: {} };

  if (!globalThis.AIShieldStorage) {
    const defaultSettings = { enabled: true, categories: {} };
    const defaultStats = { secrets: 0, pii: 0, passwords: 0 };

    globalThis.AIShieldStorage = {
      async getSettings() {
        const data = await chrome.storage.sync.get({ settings: defaultSettings });
        return {
          ...defaultSettings,
          ...data.settings,
          categories: {
            ...defaultSettings.categories,
            ...(data.settings && data.settings.categories ? data.settings.categories : {})
          }
        };
      },
      async addStats(delta) {
        const data = await chrome.storage.local.get({ stats: defaultStats });
        const current = { ...defaultStats, ...data.stats };
        await chrome.storage.local.set({
          stats: {
            secrets: current.secrets + (delta.secrets || 0),
            pii: current.pii + (delta.pii || 0),
            passwords: current.passwords + (delta.passwords || 0)
          }
        });
      }
    };
  }

  globalThis.AIShieldStorage.getSettings().then((settings) => {
    settingsCache = settings;
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "sync" && changes.settings) {
      settingsCache = {
        enabled: true,
        categories: {},
        ...changes.settings.newValue,
        categories: changes.settings.newValue && changes.settings.newValue.categories ? changes.settings.newValue.categories : {}
      };
    }
  });

  function getEditableText(target) {
    if (!target) return "";
    if (target instanceof HTMLTextAreaElement) return target.value;
    if (target instanceof HTMLInputElement) {
      const textTypes = ["text", "search", "email", "url", "tel", "password"];
      return textTypes.includes(target.type) ? target.value : "";
    }
    if (target.isContentEditable) return target.innerText || target.textContent || "";
    return "";
  }

  function isEditableElement(target) {
    return target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement || Boolean(target && target.isContentEditable);
  }

  function findEditableInForm(form) {
    const fields = Array.from(form.querySelectorAll("textarea,input,[contenteditable='true'],[contenteditable='plaintext-only']"));
    return fields.map(getEditableText).filter(Boolean).join("\n");
  }

  function findBestPageEditable() {
    const selectors = [
      "textarea",
      "[contenteditable='true']",
      "[contenteditable='plaintext-only']",
      "input[type='text']",
      "input[type='search']"
    ];
    const fields = Array.from(document.querySelectorAll(selectors.join(",")));
    return fields
      .map((field) => ({ field, text: getEditableText(field).trim() }))
      .filter((item) => item.text.length > 0)
      .sort((a, b) => b.text.length - a.text.length)[0];
  }

  function getCurrentText(event) {
    if (event && event.target instanceof HTMLFormElement) {
      return findEditableInForm(event.target);
    }

    const activeText = getEditableText(document.activeElement);
    if (activeText) return activeText;

    const lastText = getEditableText(lastEditable);
    if (lastText) return lastText;

    const bestEditable = findBestPageEditable();
    return bestEditable ? bestEditable.text : "";
  }

  function isLikelySendButton(target) {
    const button = target && target.closest ? target.closest("button,[role='button']") : null;
    if (!button) return false;
    if (button.closest(".ai-shield-overlay")) return false;

    const label = [
      button.id,
      button.className,
      button.getAttribute("aria-label"),
      button.getAttribute("data-testid"),
      button.getAttribute("data-test-id"),
      button.getAttribute("title"),
      button.getAttribute("type"),
      button.textContent
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (/\b(send|submit|ask|prompt)\b/.test(label)) return true;

    const text = getCurrentText();
    if (!text || text.trim().length < 6) return false;

    const composer = lastEditable || (findBestPageEditable() && findBestPageEditable().field);
    if (!composer) return false;

    const container = composer.closest("form,main,section,div");
    return Boolean(container && container.contains(button));
  }
function evaluateBeforeSend(event, sendAction) {
    console.log("evaluateBeforeSend called");

    if (allowNextSubmit) {
        allowNextSubmit = false;
        return true;
    }

    const settings = settingsCache;
    console.log("Settings:", settings);

    if (!settings.enabled) return true;

    const text = getCurrentText(event);
    console.log("Text:", text);

    if (!text || text.trim().length < 6) return true;

    const detections = globalThis.AIShieldDetector.scanText(text, settings);
    console.log("Detections:", detections);

    if (detections.length === 0) return true;

    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();

    showWarning(detections, async () => {
      await globalThis.AIShieldStorage.addStats(globalThis.AIShieldDetector.classifyCounts(detections));
      allowNextSubmit = true;
      sendAction();
    });

    return false;
  }

  function showWarning(detections, onContinue) {
    closeModal();

    const overlay = document.createElement("div");
    overlay.className = "ai-shield-overlay";
    overlay.setAttribute("role", "presentation");

    const dialog = document.createElement("section");
    dialog.className = "ai-shield-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "ai-shield-title");

    const title = document.createElement("h2");
    title.id = "ai-shield-title";
    title.textContent = "Sensitive information detected";

    const intro = document.createElement("p");
    intro.textContent = "AI Shield found this before it left your device:";

    const list = document.createElement("ul");
    for (const label of globalThis.AIShieldDetector.summarizeDetections(detections)) {
      const item = document.createElement("li");
      item.textContent = label;
      list.appendChild(item);
    }

    const actions = document.createElement("div");
    actions.className = "ai-shield-actions";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "ai-shield-button ai-shield-button--secondary";
    cancel.textContent = "Cancel";
    cancel.addEventListener("click", closeModal);

    const proceed = document.createElement("button");
    proceed.type = "button";
    proceed.className = "ai-shield-button ai-shield-button--primary";
    proceed.textContent = "Continue";
    proceed.addEventListener("click", () => {
      closeModal();
      onContinue();
    });

    actions.append(cancel, proceed);
    dialog.append(title, intro, list, actions);
    overlay.appendChild(dialog);
    document.documentElement.appendChild(overlay);
    activeModal = overlay;
    cancel.focus();
  }

  function closeModal() {
    if (activeModal) {
      activeModal.remove();
      activeModal = null;
    }
  }

  document.addEventListener(
    "submit",
    (event) => {
      evaluateBeforeSend(event, () => event.target.submit());
    },
    true
  );

  document.addEventListener(
    "focusin",
    (event) => {
      if (isEditableElement(event.target)) lastEditable = event.target;
    },
    true
  );

  document.addEventListener(
    "input",
    (event) => {
      if (isEditableElement(event.target)) lastEditable = event.target;
    },
    true
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Enter" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
      const target = event.target;
      if (!isEditableElement(target)) return;
      lastEditable = target;

      evaluateBeforeSend(event, () => {
        const keyboardEvent = new KeyboardEvent("keydown", {
          key: "Enter",
          code: "Enter",
          bubbles: true,
          cancelable: true
        });
        target.dispatchEvent(keyboardEvent);
      });
    },
    true
  );

  document.addEventListener(
    "click",
    (event) => {
      if (!isLikelySendButton(event.target)) return;

      evaluateBeforeSend(event, () => {
        const button = event.target.closest("button,[role='button']");
        if (button) button.click();
      });
    },
    true
  );

  for (const eventName of ["pointerdown", "mousedown"]) {
    document.addEventListener(
      eventName,
      (event) => {
        if (!isLikelySendButton(event.target)) return;

        evaluateBeforeSend(event, () => {
          const button = event.target.closest("button,[role='button']");
          if (button) button.click();
        });
      },
      true
    );
  }
})();
