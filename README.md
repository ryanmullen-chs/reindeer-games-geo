# 🦌 Reindeer Games: Christmas Geometry Jeopardy

A festive, multiplayer classroom **Geometry Jeopardy** web app designed for **GitHub Pages** with live student syncing and permanent score/session logging in **Google Sheets** (via Google Apps Script).

## Files Included

| File | Purpose |
| :--- | :--- |
| `index.html` | **Student Screen** — Join with a 4-character room code, see the live scoreboard, receive pushed questions (with KaTeX radicals/fractions and labeled SVG geometry diagrams), Reindeer Games challenge banners, and revealed answers. |
| `teacher.html` | **Teacher Host Dashboard** — Separate projector-ready host page (with **projector-safe hidden answer preview** by default) to set up 2–6 teams, control the 5×5 board, reveal answers, control scores, run the blind 5-second stopwatch, view saved results, and **Start a New Session** (archives results, resets all scores to `0`, and restores all 25 questions). |
| `config.js` | Single config file where you paste your deployed Google Apps Script Web App URL. |
| `questions.js` | Complete 25-question Christmas Geometry bank across 5 categories (`Geometry Basics`, `Properties of Triangles`, `Congruence`, `Similarity`, `Radicals`) + 5 embedded Reindeer Games Challenges. |
| `math-render.js` | KaTeX auto-render helper and labeled inline SVG geometry diagram renderer. |
| `store.js` | Sync client (Google Apps Script live mode + automatic same-browser Demo Mode fallback), snow toggle, and Web Audio chimes. |
| `student.js` | Controller for `index.html`. |
| `teacher.js` | Controller for `teacher.html`. |
| `styles.css` | High-contrast North Pole theme (`#0F291E` evergreen, `#B91C1C` crimson, `#F59E0B` gold, `#F8FAFC` snow white) + optional falling snow animation. |
| `google-apps-script/Code.gs` | Google Apps Script backend for your Google Sheet (auto-creates `Sessions`, `Teams`, `GameLog`, `Results`, and `Participants` tabs + `CacheService` fast reads). |
| `google-apps-script/appsscript.json` | Optional manifest reference for Apps Script. |
| `.nojekyll` | Tells GitHub Pages to serve all static files as-is. |

---

## Step 1: Set Up Your Google Sheet & `Code.gs`

1. Create a new Google Sheet in your Google Drive (e.g., **Reindeer Games Results**).
2. In the menu bar, go to **Extensions → Apps Script**.
3. Delete any starter code in `Code.gs`, paste the entire contents of [`google-apps-script/Code.gs`](google-apps-script/Code.gs), and click **Save** (💾).
4. Run `setupSheets` once (optional — it also auto-runs on the first request) OR refresh your Google Sheet to see the new **🎄 Reindeer Games** menu at the top.
5. Click **Deploy → New deployment**:
   - Click the gear icon next to *Select type* → choose **Web app**.
   - **Description:** `Reindeer Games API v1`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Click **Deploy**, authorize the script when prompted (*Advanced → Go to ... (unsafe)* if Google shows the standard unverified personal-script warning).
6. **Copy the Web App URL** (it ends in `/exec`).

> **Tip:** If you ever edit `Code.gs` later, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** so the same `/exec` URL stays live!

### Tabs Automatically Created in Your Sheet
- **`Sessions`** — One row per game session with full live state JSON, room code, leader, and status (`ACTIVE` / `ENDED`).
- **`Teams`** — Live score rows for each team in each session.
- **`GameLog`** — Permanent timestamped audit log of every question pushed, answer revealed, challenge, score change, and session reset.
- **`Results`** — Clean ranked summary scoreboard per session for grading/export across class periods.
- **`Participants`** — Log of students who joined each room code.

### Optional: Add a Teacher PIN
To prevent students from opening `teacher.html` and clicking host controls:
1. In Apps Script, open **Project Settings** (gear icon on the left).
2. Under **Script Properties**, add:
   - Property: `TEACHER_PIN`
   - Value: *(your secret PIN)*
3. In `teacher.html`, click **⚙️ Sheets** and enter the same PIN.

---

## Step 2: Connect `config.js`

Open [`config.js`](config.js) and paste your Web App URL:

```js
APPS_SCRIPT_URL: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
GOOGLE_SHEET_URL: "https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit", // optional shortcut button
```

> If `APPS_SCRIPT_URL` is left blank (`""`), the app automatically runs in **Local Demo Mode** using `localStorage` + `BroadcastChannel`, so you can open `teacher.html` and `index.html` in two tabs of the same browser to preview everything right away.

---

## Step 3: Host on GitHub Pages

1. Create a new GitHub repository (e.g., `reindeer-games-jeopardy`).
2. Upload all files in this folder (including `.nojekyll`, `index.html`, `teacher.html`, `config.js`, `questions.js`, `math-render.js`, `store.js`, `student.js`, `teacher.js`, and `styles.css`).
3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)`
5. Click **Save**. Within a minute or two, your site will be live:
   - **Student link:** `https://<your-username>.github.io/<repo-name>/`
   - **Teacher Dashboard link:** `https://<your-username>.github.io/<repo-name>/teacher.html`

---

## Classroom Workflow & New Sessions

1. Open `teacher.html` on your projector or laptop, customize 2–6 team names, pick a 4-character Room Code (e.g. `XMAS` or `STAT`), and click **Start Game & Open Board**.
2. Share the student URL (or click **📋 Copy Join Link** inside the dashboard so students go straight to `?room=CODE`).
3. Click any tile on the 5×5 board to **immediately push** that question to all student screens.
   - Answers and step-by-step solutions stay **hidden from students** until you click **Reveal Answer to Class**.
   - The 5 hidden **Reindeer Games Challenges** automatically pop up their festive challenge banner (with Bonus Points vs. Head-to-Head toggle and bonus scoring).
   - **Basic Probability — 300 (Five Second Challenge)** includes the built-in **blind 5.00s stopwatch**: it hides the display at **1.50s**, stops on **STOP** or **Spacebar**, shows exact time to `0.01s`, and ranks player attempts closest to `5.00s`.
4. Use the sidebar anytime to add/deduct `+100`, `-100`, `+50`, `-50`, custom points, or click a team name to rename it.
5. Click **🔄 Start New Session** whenever you want a fresh round or next class period:
   - Saves & archives the current session's final scores into the `Results` tab (`ENDED`).
   - **Resets every team's score to `0`**.
   - **Restores all 25 questions** so every tile is available again.
   - Optionally keeps the **same Room Code** so already-connected students stay right in the game (or uncheck to generate a new code for your next period).

---

## Troubleshooting

- **Teacher dashboard says "Offline / Check URL":** Verify your `APPS_SCRIPT_URL` ends in `/exec` (not `/dev`) and that the Web App deployment has **Who has access: Anyone**.
- **Student screen doesn't update after editing `Code.gs`:** Re-deploy as a **New version** under **Deploy → Manage deployments** and refresh the student tab.
- **Want to reload state directly from Google Sheets:** Click **🎄 Reindeer Games → Clear Live State Cache** inside your Google Sheet.
- **Offline math rendering:** KaTeX loads from `cdn.jsdelivr.net`. If a school network blocks that CDN, questions still remain readable as plain text.
