# Chatbot Paste Checker

Paste Checker is a local-only Chrome extension MVP that warns before sensitive information is submitted into AI assistants or other text boxes.

## Version 1 Scope

- Detects emails, phone numbers, credit cards, JWTs, AWS keys, Google API keys, private keys, API-token-like strings, and password phrases.
- Runs entirely in the browser with no accounts, no internet calls, and no AI.
- Shows an explainable warning before form submission or Enter-to-send actions.
- Includes a popup summary and an options page for toggling categories.

## Load in Chrome

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click **Load unpacked**.
4. Select this folder: `C:\Users\mukun\Documents\Paste Checker`.

## Notes

The MVP is build-free so it can be loaded immediately. A TypeScript/React build can be added in a later version without changing the core detector behavior.
Currently on V1 therefore credit cards, JWTs, AWS keys, Google API keys, private keys, API-token-like strings may not be accurate 
Next step is to improve detection accuracy for existing and upcoming features
