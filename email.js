const EMAIL_KNOWLEDGE = {
regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
  genericTLDs: [
    ".com",
    ".org",
    ".net",
    ".info",
    ".biz",
    ".name",
    ".xyz",
    ".online",
    ".site",
    ".store",
    ".tech",
    ".dev",
    ".app",
    ".ai",
    ".io",
    ".co"
  ],

  countryCodeTLDs: [
    ".uk",
    ".us",
    ".in",
    ".de",
    ".fr",
    ".jp",
    ".cn",
    ".au",
    ".ca",
    ".it",
    ".es",
    ".nl",
    ".ch",
    ".se",
    ".no",
    ".br"
  ],

  secondLevelDomains: [
    ".co.uk",
    ".org.uk",
    ".ac.uk",
    ".gov.uk",

    ".com.au",
    ".net.au",
    ".org.au",

    ".co.in",
    ".org.in",
    ".ac.in",
    ".gov.in",

    ".co.jp",
    ".ne.jp",
    ".or.jp",

    ".com.br",
    ".com.mx",
    ".co.nz"
  ],

  educationDomains: [
    ".edu",
    ".ac.uk",
    ".ac.in",
    ".edu.au"
  ],

  governmentDomains: [
    ".gov",
    ".gov.uk",
    ".gov.in",
    ".gov.au"
  ],

  militaryDomains: [
    ".mil",
    ".mil.uk"
  ],

  internationalDomains: [
    ".int"
  ],

  modernTLDs: [
    ".ai",
    ".dev",
    ".app",
    ".cloud",
    ".tech",
    ".security",
    ".email",
    ".solutions",
    ".digital"
  ]
};

const ALL_EMAIL_TLDS = [
  ...new Set([
    ...EMAIL_KNOWLEDGE.genericTLDs,
    ...EMAIL_KNOWLEDGE.countryCodeTLDs,
    ...EMAIL_KNOWLEDGE.secondLevelDomains,
    ...EMAIL_KNOWLEDGE.educationDomains,
    ...EMAIL_KNOWLEDGE.governmentDomains,
    ...EMAIL_KNOWLEDGE.militaryDomains,
    ...EMAIL_KNOWLEDGE.internationalDomains,
    ...EMAIL_KNOWLEDGE.modernTLDs
  ])
];
window.EMAIL_KNOWLEDGE = EMAIL_KNOWLEDGE;
window.ALL_EMAIL_TLDS = ALL_EMAIL_TLDS;