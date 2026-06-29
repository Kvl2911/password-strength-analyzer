// ============================================
// PassGuard – app.js
// Password Strength Analyzer
// ============================================

"use strict";

// ── Common Passwords List (top 50 most used) ──
const COMMON_PASSWORDS = new Set([
  "password", "123456", "password1", "12345678", "qwerty", "abc123",
  "monkey", "1234567", "letmein", "trustno1", "dragon", "baseball",
  "iloveyou", "master", "sunshine", "ashley", "bailey", "passw0rd",
  "shadow", "123123", "654321", "superman", "qazwsx", "michael",
  "football", "baseball", "welcome", "jesus", "ninja", "mustang",
  "password123", "admin", "login", "welcome1", "solo", "princess",
  "starwars", "whatever", "qwerty123", "ihateyou", "666666", "hello",
  "charlie", "donald", "password2", "qwertyuiop", "blahblah",
  "superman1", "1q2w3e4r", "654321", "555555"
]);

// ── Character Sets ──
const CHARS = {
  lower:   "abcdefghijklmnopqrstuvwxyz",
  upper:   "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits:  "0123456789",
  special: "!@#$%^&*()_+-=[]{}|;':\",./<>?"
};

// ── State ──
let passwordHistory = JSON.parse(localStorage.getItem("pg_history") || "[]");
let currentPassword = "";

// ── DOM References ──
const input         = document.getElementById("password-input");
const toggleBtn     = document.getElementById("toggle-visibility");
const eyeIcon       = document.getElementById("eye-icon");
const strengthSec   = document.getElementById("strength-section");
const suggestionsSec= document.getElementById("suggestions-section");
const historySec    = document.getElementById("history-section");
const meterFill     = document.getElementById("meter-fill");
const strengthText  = document.getElementById("strength-text");
const suggList      = document.getElementById("suggestions-list");
const refreshBtn    = document.getElementById("refresh-btn");
const addHistBtn    = document.getElementById("add-history-btn");
const clearHistBtn  = document.getElementById("clear-history-btn");
const historyList   = document.getElementById("history-list");
const historyNote   = document.getElementById("history-note");
const statLength    = document.getElementById("stat-length");
const statEntropy   = document.getElementById("stat-entropy");
const statCrack     = document.getElementById("stat-crack");

// ── Toggle password visibility ──
toggleBtn.addEventListener("click", () => {
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  eyeIcon.innerHTML = isHidden
    ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`
    : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
});

// ── Main input handler ──
input.addEventListener("input", () => {
  currentPassword = input.value;
  if (currentPassword.length === 0) {
    strengthSec.style.display = "none";
    suggestionsSec.style.display = "none";
    historySec.style.display = "none";
    return;
  }
  strengthSec.style.display = "block";
  suggestionsSec.style.display = "block";
  historySec.style.display = "block";

  analyze(currentPassword);
  renderSuggestions();
  renderHistory(currentPassword);
});

// ── Analyze password ──
function analyze(pw) {
  const criteria = getCriteria(pw);
  const score    = getScore(criteria);
  const level    = getLevel(score);

  // Update meter
  meterFill.className = `meter-fill fill-${level.key}`;
  strengthText.textContent = level.label;
  strengthText.className = `strength-text strength-${level.key}`;

  // Update criteria dots
  const map = {
    "crit-length":   criteria.minLength,
    "crit-upper":    criteria.hasUpper,
    "crit-lower":    criteria.hasLower,
    "crit-number":   criteria.hasNumber,
    "crit-special":  criteria.hasSpecial,
    "crit-long":     criteria.longEnough,
    "crit-norepeat": criteria.noRepeat,
    "crit-nocommon": criteria.notCommon,
  };
  for (const [id, pass] of Object.entries(map)) {
    const el = document.getElementById(id);
    el.className = "criterion " + (pass ? "pass" : "fail");
  }

  // Stats
  statLength.textContent  = pw.length;
  statEntropy.textContent = calcEntropy(pw).toFixed(1);
  statCrack.textContent   = estimateCrackTime(pw);
}

function getCriteria(pw) {
  const lower   = pw.toLowerCase();
  return {
    minLength:  pw.length >= 8,
    hasUpper:   /[A-Z]/.test(pw),
    hasLower:   /[a-z]/.test(pw),
    hasNumber:  /[0-9]/.test(pw),
    hasSpecial: /[^A-Za-z0-9]/.test(pw),
    longEnough: pw.length >= 12,
    noRepeat:   !hasRepeatPattern(pw),
    notCommon:  !COMMON_PASSWORDS.has(lower),
  };
}

function getScore(c) {
  let s = 0;
  if (c.minLength)  s += 1;
  if (c.hasUpper)   s += 1;
  if (c.hasLower)   s += 1;
  if (c.hasNumber)  s += 1;
  if (c.hasSpecial) s += 2;
  if (c.longEnough) s += 1;
  if (c.noRepeat)   s += 1;
  if (c.notCommon)  s += 1;
  return s;
}

function getLevel(score) {
  if (score <= 2) return { key: "very-weak",   label: "Very Weak"   };
  if (score <= 4) return { key: "weak",        label: "Weak"        };
  if (score <= 5) return { key: "fair",        label: "Fair"        };
  if (score <= 7) return { key: "strong",      label: "Strong"      };
  return              { key: "very-strong", label: "Very Strong" };
}

function hasRepeatPattern(pw) {
  // Check for repeating chars like "aaaa" or sequences like "abcabc"
  if (/(.)\1{2,}/.test(pw)) return true;
  // Check for repeated 2+ char block
  if (/(.{2,})\1/.test(pw)) return true;
  return false;
}

function calcEntropy(pw) {
  // Determine character pool size
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  if (pool === 0) return 0;
  return pw.length * Math.log2(pool);
}

function estimateCrackTime(pw) {
  // Assumptions: 10 billion guesses/sec (modern GPU rig)
  const guessesPerSec = 1e10;
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  if (pool === 0) return "instant";

  const combinations = Math.pow(pool, pw.length);
  const seconds      = combinations / guessesPerSec;

  if (seconds < 1)         return "< 1 second";
  if (seconds < 60)        return Math.round(seconds) + " sec";
  if (seconds < 3600)      return Math.round(seconds/60) + " min";
  if (seconds < 86400)     return Math.round(seconds/3600) + " hrs";
  if (seconds < 2592000)   return Math.round(seconds/86400) + " days";
  if (seconds < 31536000)  return Math.round(seconds/2592000) + " months";
  if (seconds < 3.15e9)    return Math.round(seconds/31536000) + " years";
  if (seconds < 3.15e12)   return Math.round(seconds/3.15e9) + "K years";
  if (seconds < 3.15e15)   return Math.round(seconds/3.15e12) + "M years";
  return "centuries";
}

// ── Password Generator ──
function generatePassword(length = 16) {
  const all = CHARS.lower + CHARS.upper + CHARS.digits + CHARS.special;
  let pw = "";

  // Guarantee at least one of each type
  pw += randomChar(CHARS.lower);
  pw += randomChar(CHARS.upper);
  pw += randomChar(CHARS.digits);
  pw += randomChar(CHARS.special);

  // Fill the rest
  for (let i = pw.length; i < length; i++) {
    pw += randomChar(all);
  }

  // Shuffle so the guaranteed chars aren't always at the start
  return shuffle(pw);
}

function generatePassphrase() {
  // Generate a memorable passphrase: 4 random words + number + special
  const words = [
    "violet","thunder","castle","river","sphinx","marble","orbit","jungle",
    "falcon","mirror","cobalt","forest","titan","blizzard","crystal","zenith",
    "solar","nova","flare","storm","ember","harbor","lunar","vortex"
  ];
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const cap  = s   => s[0].toUpperCase() + s.slice(1);
  const num  = Math.floor(10 + Math.random() * 90);
  const spec = "!@#$%^&*".charAt(Math.floor(Math.random() * 8));
  return `${cap(pick(words))}${cap(pick(words))}${num}${spec}`;
}

function randomChar(charset) {
  return charset.charAt(Math.floor(Math.random() * charset.length));
}

function shuffle(str) {
  const arr = str.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
}

// ── Render Suggestions ──
function renderSuggestions() {
  const suggestions = [
    { label: "Random 16-char",  pw: generatePassword(16) },
    { label: "Random 20-char",  pw: generatePassword(20) },
    { label: "Passphrase",      pw: generatePassphrase()  },
  ];

  suggList.innerHTML = "";
  suggestions.forEach(({ label, pw }) => {
    const item = document.createElement("div");
    item.className = "suggestion-item";

    const pwSpan = document.createElement("span");
    pwSpan.className = "suggestion-pw";
    pwSpan.textContent = pw;
    pwSpan.title = label;

    const copyBtn = document.createElement("button");
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(pw).then(() => {
        copyBtn.textContent = "Copied!";
        copyBtn.classList.add("copied");
        setTimeout(() => {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("copied");
        }, 1800);
      });
    });

    item.appendChild(pwSpan);
    item.appendChild(copyBtn);
    suggList.appendChild(item);
  });
}

refreshBtn.addEventListener("click", renderSuggestions);

// ── Password History (localStorage) ──
function maskPassword(pw) {
  if (pw.length <= 4) return "*".repeat(pw.length);
  return pw[0] + "*".repeat(pw.length - 2) + pw[pw.length - 1];
}

function isPasswordReused(pw) {
  // Compare hashes to avoid storing plaintext comparisons
  return passwordHistory.some(h => h.hash === simpleHash(pw));
}

function simpleHash(str) {
  // Basic hash (not cryptographic, just for demo reuse detection)
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (Math.imul(31, hash) + str.charCodeAt(i)) | 0;
  }
  return hash.toString(36);
}

function renderHistory(pw) {
  const reused = isPasswordReused(pw);

  if (reused) {
    historyNote.textContent = "⚠️  This password matches one you've saved before. Avoid reusing passwords!";
    historyNote.className   = "history-note reused";
  } else {
    historyNote.textContent = passwordHistory.length === 0
      ? "No saved passwords yet. Save some to track reuse."
      : "✓ This password hasn't been used before.";
    historyNote.className = "history-note";
  }

  historyList.innerHTML = "";
  passwordHistory.forEach(({ masked, date }) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `<span class="h-dot"></span><span>${masked}</span><span style="margin-left:auto;font-size:0.7rem;color:var(--text-muted)">${date}</span>`;
    historyList.appendChild(item);
  });
}

addHistBtn.addEventListener("click", () => {
  if (!currentPassword) return;
  if (isPasswordReused(currentPassword)) {
    historyNote.textContent = "⚠️  Already saved! This is a reused password.";
    historyNote.className   = "history-note reused";
    return;
  }

  const entry = {
    hash:   simpleHash(currentPassword),
    masked: maskPassword(currentPassword),
    date:   new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
  };

  passwordHistory.unshift(entry);
  if (passwordHistory.length > 10) passwordHistory.pop(); // keep last 10
  localStorage.setItem("pg_history", JSON.stringify(passwordHistory));
  renderHistory(currentPassword);

  addHistBtn.textContent = "Saved!";
  setTimeout(() => { addHistBtn.textContent = "Save this password to history"; }, 1500);
});

clearHistBtn.addEventListener("click", () => {
  passwordHistory = [];
  localStorage.removeItem("pg_history");
  renderHistory(currentPassword);
});

// ── Init ──
renderSuggestions();
