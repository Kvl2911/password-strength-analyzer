# 🔒 PassGuard — Password Strength Analyzer

> A virtual internship project that evaluates password strength in real time, suggests stronger alternatives, and tracks password reuse — all running locally in the browser.

---

## 🚀 Live Demo

Open `index.html` in any modern browser — no server or installation needed.

---

## ✨ Features

### Core Analysis
- **Real-time strength meter** — visual feedback as you type
- **8 security criteria** checked instantly:
  - Minimum length (8 characters)
  - Uppercase letters (A–Z)
  - Lowercase letters (a–z)
  - Numbers (0–9)
  - Special characters (!@#…)
  - Recommended length (12+ characters)
  - No repeated patterns (e.g. `aaaa`, `abcabc`)
  - Not in the common passwords list

### Statistics
- **Password length** display
- **Entropy calculation** (bits) — measures unpredictability
- **Estimated crack time** — based on 10 billion guesses/second (GPU attack simulation)

### Password Suggestions
- **Three strong alternatives** generated instantly:
  - 16-character random password
  - 20-character random password
  - Memorable passphrase (CapWord + CapWord + number + symbol)
- **One-click copy** for each suggestion
- **Regenerate** button for fresh options

### Reuse Detection (Optional Feature)
- Save passwords to **local browser history** (masked for safety)
- Detects if the current password matches a previously saved one
- Passwords are stored as **hashed values** — not in plain text
- History capped at last 10 entries
- **Clear history** anytime

---

## 🧠 Concepts Covered

| Concept | Implementation |
|---|---|
| Password entropy | `length × log₂(charset size)` |
| Brute-force time estimate | `charset^length ÷ 10B guesses/sec` |
| Dictionary/common password check | Set lookup against top 50 passwords |
| Repeat pattern detection | Regex: `/(.)\1{2,}/` and `/(.{2,})\1/` |
| Password hashing (demo) | Polynomial rolling hash (for reuse detection) |
| Cryptographically secure generation | `Math.random()` shuffled with guaranteed char types |

---

## 📁 Project Structure

```
password-strength-analyzer/
├── index.html      # Main UI
├── style.css       # Styling (dark theme, responsive)
├── app.js          # All logic (analysis, generation, history)
└── README.md       # This file
```

---

## 🖥️ How to Run Locally

1. Download or clone this folder
2. Double-click `index.html` — it opens in your browser
3. That's it. No npm, no build step, no server needed.

---

## 📤 How to Submit on GitHub

### Step 1 — Create a GitHub account
Go to [github.com](https://github.com) and sign up (free).

### Step 2 — Create a new repository
1. Click the **+** icon → **New repository**
2. Name it: `password-strength-analyzer`
3. Set it to **Public**
4. Click **Create repository**

### Step 3 — Upload your files
1. On the repository page, click **uploading an existing file**
2. Drag and drop all 4 files (`index.html`, `style.css`, `app.js`, `README.md`)
3. Scroll down → click **Commit changes**

### Step 4 — Enable GitHub Pages (to get a live URL)
1. Go to **Settings** → **Pages** (left sidebar)
2. Under **Source**, select `main` branch → `/root`
3. Click **Save**
4. Wait 1–2 minutes — your live URL will appear:
   `https://yourusername.github.io/password-strength-analyzer`

### Step 5 — Submit
Copy that URL and paste it as your submission link. ✅

---

## 🔒 Privacy Note

All processing happens in your browser. No password data is ever sent to any server.

---

## 🛠️ Built With

- HTML5, CSS3, Vanilla JavaScript
- Google Fonts (Space Grotesk + JetBrains Mono)
- No frameworks, no dependencies
