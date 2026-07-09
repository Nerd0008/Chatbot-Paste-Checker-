const PASSWORD_KNOWLEDGE = {
  credentialKeywords: [
    "password",
    "pass",
    "passwd",
    "pwd",
    "passcode",
    "secret",
    "login password",
    "master password",
    "admin password",
    "root password",
    "database password",
    "db_password",
    "db-password",
    "mysql_password",
    "postgres_password",
    "redis_password",
    "mongodb_password",
    "oracle_password",
    "ftp_password",
    "ssh_password",
    "wifi_password",
    "network_password",
    "credential",
    "credentials"
  ],

  assignmentPatterns: [
    "password:",
    "password =",
    "password is",
    "pwd:",
    "pwd =",
    "passwd:",
    "passcode:",
    "secret:",
    "secret =",
    "token:",
    "access_token:",
    "refresh_token:",
    "client_secret:",
    "clientSecret:",
    "consumer_secret:",
    "private_key:",
    "api_secret:",
    "db_password:",
    "database_password:"
  ],

  environmentVariables: [
    "PASSWORD",
    "DB_PASSWORD",
    "DATABASE_PASSWORD",
    "MYSQL_PASSWORD",
    "POSTGRES_PASSWORD",
    "PGPASSWORD",
    "MONGO_PASSWORD",
    "MONGODB_PASSWORD",
    "REDIS_PASSWORD",
    "ROOT_PASSWORD",
    "ADMIN_PASSWORD",
    "USER_PASSWORD",
    "SSH_PASSWORD",
    "FTP_PASSWORD",
    "API_PASSWORD",
    "JWT_SECRET",
    "CLIENT_SECRET",
    "SECRET_KEY",
    "AWS_SECRET_ACCESS_KEY"
  ],

  configurationFormats: [
    "password:",
    "password =",
    "\"password\":",
    "'password':",
    "password =>",
    "password :=",
    "<password>",
    "<Password>"
  ],

  configurationFiles: [
    ".env",
    "docker-compose.yml",
    "docker-compose.yaml",
    "application.yml",
    "application.yaml",
    "application.properties",
    "config.yml",
    "config.json",
    "settings.json",
    "secrets.json",
    "values.yaml",
    "terraform.tfvars",
    ".env.local",
    ".env.production",
    ".env.development"
  ],

  characteristics: {
    minimumLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecialCharacter: true
  },

  specialCharacters: [
    "!",
    "@",
    "#",
    "$",
    "%",
    "^",
    "&",
    "*",
    "(",
    ")",
    "_",
    "+",
    "-",
    "=",
    "[",
    "]",
    "{",
    "}",
    "|",
    "\\",
    ":",
    ";",
    "\"",
    "'",
    "<",
    ">",
    ",",
    ".",
    "?",
    "/"
  ],

  examplePasswords: [
    "Password123!",
    "Summer2026!",
    "Admin@123",
    "Welcome#2026",
    "Nerddid@1234",
    "Qwerty!234",
    "CorrectHorseBatteryStaple1!"
  ],

  shouldDetect: [
    "Password: Password123!",
    "password=Summer2026!",
    "pwd=Admin@123",
    "DB_PASSWORD=Nerddid@1234",
    "MYSQL_PASSWORD=Password123!",
    "SECRET_KEY=abc123xyz456",
    "JWT_SECRET=SuperSecret123!",
    "client_secret=VerySecretValue",
    "POSTGRES_PASSWORD=MyPassword@1"
  ],

  shouldNotDetect: [
    "Password policy",
    "Password reset",
    "Forgot password",
    "Create a password",
    "Password requirements",
    "Strong passwords are recommended",
    "Password manager",
    "Use a unique password",
    "Change your password"
  ]
};

const ALL_PASSWORD_IDENTIFIERS = [
  ...new Set([
    ...PASSWORD_KNOWLEDGE.credentialKeywords,
    ...PASSWORD_KNOWLEDGE.assignmentPatterns,
    ...PASSWORD_KNOWLEDGE.environmentVariables
  ])
];

function buildCredentialRegex() {
  const escapedKeywords = PASSWORD_KNOWLEDGE.credentialKeywords.map(keyword =>
    keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  const keywordPattern = escapedKeywords.join("|");

  return new RegExp(
    `\\b(?:${keywordPattern})\\s*(?:is|:|=)\\s*["']?[^\\s"']{8,}`,
    "gi"
  );
}

// Expose to detector.js (classic content scripts)
window.PASSWORD_KNOWLEDGE = PASSWORD_KNOWLEDGE;
window.ALL_PASSWORD_IDENTIFIERS = ALL_PASSWORD_IDENTIFIERS;
window.buildCredentialRegex = buildCredentialRegex;