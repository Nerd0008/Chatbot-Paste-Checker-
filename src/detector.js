console.log("detector.js started");

try {
  (function attachDetector(global) {
    const CATEGORY_LABELS = {
      email: "Email Addresses",
      phone: "Phone Numbers",
      creditCard: "Credit Cards",
      jwt: "JWT Tokens",
      awsAccessKey: "AWS Access Keys",
      awsSecretKey: "AWS Secret Keys",
      googleApiKey: "Google API Keys",
      privateKey: "Private Keys",
      apiKey: "API Keys",
      password: "Possible Passwords"
    };

    const SECRET_CATEGORIES = new Set([
      "jwt",
      "awsAccessKey",
      "awsSecretKey",
      "googleApiKey",
      "privateKey",
      "apiKey"
    ]);

    const PII_CATEGORIES = new Set(["email", "phone", "creditCard"]);

    const RULES = [
      {
        id: "email",
        label: CATEGORY_LABELS.email,
        regex: window.EMAIL_KNOWLEDGE.regex // <-- Added window.
      },
      {
        id: "phone",
        label: CATEGORY_LABELS.phone,
        regex: /(?:^|[^\w])(\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-])\d{3,4}[\s.-]\d{3,4}(?!\w)/g,
        normalize: (value) => value.trim()
      },
      {
        id: "creditCard",
        label: CATEGORY_LABELS.creditCard,
        regex: /\b(?:\d[ -]*?){13,19}\b/g,
        validate: isLikelyCreditCard
      },
      {
        id: "jwt",
        label: CATEGORY_LABELS.jwt,
        regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g
      },
      {
        id: "awsAccessKey",
        label: CATEGORY_LABELS.awsAccessKey,
        regex: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g
      },
      {
        id: "awsSecretKey",
        label: CATEGORY_LABELS.awsSecretKey,
        regex: /\b(?:aws[_\s-]*(?:secret[_\s-]*)?(?:access[_\s-]*)?key|aws_secret_access_key)\s*[:=]\s*["']?[A-Za-z0-9/+=]{40}\b/gi
      },
      {
        id: "googleApiKey",
        label: CATEGORY_LABELS.googleApiKey,
        regex: /\bAIza[0-9A-Za-z_-]{35}\b/g
      },
      {
        id: "privateKey",
        label: CATEGORY_LABELS.privateKey,
        regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g
      },
      {
        id: "apiKey",
        label: CATEGORY_LABELS.apiKey,
        regex: /\b(?:api[_-]?key|access[_-]?token|secret|client[_-]?secret)\s*[:=]\s*["']?[A-Za-z0-9._\-+/=]{16,}/gi
      },
      {
        id: "password",
        label: CATEGORY_LABELS.password,
        regex: window.buildCredentialRegex(), // <-- Added window.
        extraMatches: findBarePasswordHints
      }
    ];

    function nearbyText(value, text) {
      const index = text.indexOf(value);
      if (index === -1) return "";
      return text.slice(Math.max(0, index - 50), Math.min(text.length, index + value.length + 50));
    }

    function isLikelyCreditCard(value) {
      const digits = value.replace(/\D/g, "");
      if (digits.length < 13 || digits.length > 19) return false;
      if (/^(\d)\1+$/.test(digits)) return false;

      let sum = 0;
      let shouldDouble = false;
      for (let i = digits.length - 1; i >= 0; i -= 1) {
        let digit = Number(digits[i]);
        if (shouldDouble) {
          digit *= 2;
          if (digit > 9) digit -= 9;
        }
        sum += digit;
        shouldDouble = !shouldDouble;
      }
      return sum % 10 === 0;
    }

    function findBarePasswordHints(text) {
      if (!/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text)) return [];

      const hints = [];
      const tokens = text.match(/\b(?=[A-Za-z0-9]{8,32}\b)(?=[A-Za-z0-9]*[A-Za-z])(?=[A-Za-z0-9]*\d)[A-Za-z0-9]+\b/g) || [];
      for (const token of tokens) {
        if (!/^[A-F0-9]{16,}$/i.test(token)) hints.push(token);
      }
      return hints;
    }

    function scanText(text, settings) {
      const enabledCategories = settings && settings.categories ? settings.categories : {};
      const detections = [];

      for (const rule of RULES) {
        if (enabledCategories[rule.id] === false) continue;

        const matches = new Set();
        rule.regex.lastIndex = 0;
        let match = rule.regex.exec(text);
        while (match) {
          const value = rule.normalize ? rule.normalize(match[0]) : match[0];
          if (!rule.validate || rule.validate(value, text)) {
            matches.add(value);
          }
          match = rule.regex.exec(text);
        }

        if (rule.extraMatches) {
          for (const value of rule.extraMatches(text)) {
            matches.add(value);
          }
        }

        if (matches.size > 0) {
          detections.push({
            id: rule.id,
            label: rule.label,
            count: matches.size,
            severity: SECRET_CATEGORIES.has(rule.id) ? "high" : "medium"
          });
        }
      }

      return detections;
    }

    function summarizeDetections(detections) {
      return detections.map((item) => {
        const prefix = item.count > 1 ? `${item.count} ` : "";
        return `${prefix}${item.label}`;
      });
    }

    function classifyCounts(detections) {
      return detections.reduce(
        (totals, item) => {
          if (SECRET_CATEGORIES.has(item.id)) totals.secrets += item.count;
          if (PII_CATEGORIES.has(item.id)) totals.pii += item.count;
          if (item.id === "password") totals.passwords += item.count;
          return totals;
        },
        { secrets: 0, pii: 0, passwords: 0 }
      );
    }

    global.AIShieldDetector = {
      CATEGORY_LABELS,
      RULES,
      scanText,
      summarizeDetections,
      classifyCounts
    };
  })(window);

  console.log("detector.js finished successfully!");
  console.log(window.AIShieldDetector);

} catch (error) {
  alert("🚨 DETECTOR CRASHED ON LOAD: " + error.message);
  console.error("Detector Error:", error);
}