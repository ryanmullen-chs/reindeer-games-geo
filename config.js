/**
 * Reindeer Games: Christmas Geometry Jeopardy
 * Central Configuration
 *
 * 1. Deploy google-apps-script/Code.gs as a Web App from your Google Sheet.
 * 2. Paste the Web App URL (ending in /exec) into APPS_SCRIPT_URL below.
 * 3. Commit and push to GitHub Pages.
 *
 * If APPS_SCRIPT_URL is left empty (""), the app automatically runs in
 * Demo Mode using your browser's localStorage + BroadcastChannel so you can
 * test teacher.html and index.html side-by-side right away!
 */
window.REINDEER_CONFIG = {
  // Example: "https://script.google.com/macros/s/AKfycbx.../exec"
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbyp4vAM9B-i2_aYt5vEAj0Dahs1UTQgLrPmHsgXShD9TahEWUvcrIPAyJ8Lll74VnNN/exec",

  // Optional: URL to your Google Sheet (used only for the "Open Sheet" shortcut button on teacher.html)
  GOOGLE_SHEET_URL: "https://docs.google.com/spreadsheets/d/1POuAXT9iWW4I5aHfUqLP_rAd4t6zKwpf1RPZGPq15dc/edit?usp=sharing",

  // Polling interval (ms) for student screens syncing live state
  STUDENT_POLL_MS: 2200,

  // Polling interval (ms) for teacher dashboard (keeps multi-tab hosts in sync)
  TEACHER_POLL_MS: 5000,

  // Default starting teams (2 to 6 teams supported)
  DEFAULT_TEAMS: [
    { id: "team-1", name: "Dasher's Crew", color: "#DC2626", score: 0 },
    { id: "team-2", name: "Candy Canes", color: "#16A34A", score: 0 },
    { id: "team-3", name: "Snow Squad", color: "#2563EB", score: 0 },
    { id: "team-4", name: "Golden Bells", color: "#D97706", score: 0 }
  ],

  // Team color palette when adding new teams
  TEAM_COLORS: [
    "#DC2626",
    "#16A34A",
    "#2563EB",
    "#D97706",
    "#9333EA",
    "#0D9488"
  ],

  // Festive default room code suggestions (4 uppercase alphanumeric characters)
  ROOM_CODE_PRESETS: ["SNOW", "XMAS", "GEOM", "NOEL", "ELF1", "BELL"],

  // Default bonus points suggested in Reindeer Games Challenge modal
  DEFAULT_CHALLENGE_BONUS: 200
};
