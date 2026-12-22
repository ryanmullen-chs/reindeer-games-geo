/**
 * Reindeer Games: Unified Backend Sync Client + Shared UI Utilities
 *
 * - When REINDEER_CONFIG.APPS_SCRIPT_URL (or a saved override URL) is set,
 *   all state syncs live via Google Apps Script + Google Sheets.
 * - When empty, it automatically falls back to Local Demo Mode using
 *   localStorage + BroadcastChannel so teacher.html and index.html work
 *   side-by-side right away in the same browser!
 */
(function () {
  const LS_PREFIX = "rg_geom_jeopardy_";
  const LS_OVERRIDE_URL = LS_PREFIX + "script_url";
  const LS_SHEET_URL = LS_PREFIX + "sheet_url";
  const LS_TEACHER_PIN = LS_PREFIX + "teacher_pin";
  const LS_SNOW = LS_PREFIX + "snow_enabled";
  const LS_SOUND = LS_PREFIX + "sound_enabled";
  const LS_LOCAL_ROOMS = LS_PREFIX + "local_rooms";
  const LS_LOCAL_LOGS = LS_PREFIX + "local_logs";
  const LS_LOCAL_HISTORY = LS_PREFIX + "local_history";
  const LS_LOCAL_PARTS = LS_PREFIX + "local_participants";
  const LS_LOCAL_RESPONSES = LS_PREFIX + "local_responses";

  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("reindeer_games_geom_sync")
      : null;

  function safeParse(str, fallback) {
    try {
      return str ? JSON.parse(str) : fallback;
    } catch {
      return fallback;
    }
  }

  function normalizeRoom(code) {
    return String(code || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
  }

  function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function getScriptUrl() {
    const override = (localStorage.getItem(LS_OVERRIDE_URL) || "").trim();
    if (override) return override;
    return String((window.REINDEER_CONFIG && window.REINDEER_CONFIG.APPS_SCRIPT_URL) || "").trim();
  }

  function getSheetUrl() {
    const override = (localStorage.getItem(LS_SHEET_URL) || "").trim();
    if (override) return override;
    return String((window.REINDEER_CONFIG && window.REINDEER_CONFIG.GOOGLE_SHEET_URL) || "").trim();
  }

  function getPin() {
    return localStorage.getItem(LS_TEACHER_PIN) || "";
  }

  function isLiveMode() {
    return /^https:\/\/script\.google\.com\//i.test(getScriptUrl());
  }

  function setOverrides({ scriptUrl, sheetUrl, pin }) {
    if (scriptUrl !== undefined) {
      const clean = String(scriptUrl).trim();
      if (clean) localStorage.setItem(LS_OVERRIDE_URL, clean);
      else localStorage.removeItem(LS_OVERRIDE_URL);
    }
    if (sheetUrl !== undefined) {
      const clean = String(sheetUrl).trim();
      if (clean) localStorage.setItem(LS_SHEET_URL, clean);
      else localStorage.removeItem(LS_SHEET_URL);
    }
    if (pin !== undefined) {
      const clean = String(pin).trim();
      if (clean) localStorage.setItem(LS_TEACHER_PIN, clean);
      else localStorage.removeItem(LS_TEACHER_PIN);
    }
  }

  /* ---------- Google Apps Script HTTP Helpers ---------- */

  async function gasGet(params) {
    const base = getScriptUrl();
    const qs = new URLSearchParams(params);
    qs.set("_ts", String(Date.now())); // avoid stale browser caches
    const res = await fetch(`${base}?${qs.toString()}`, {
      method: "GET",
      redirect: "follow"
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  async function gasPost(payload) {
    const base = getScriptUrl();
    const body = Object.assign({}, payload);
    const pin = getPin();
    if (pin && body.pin === undefined) body.pin = pin;

    // text/plain avoids CORS preflight OPTIONS requests on Google Apps Script
    const res = await fetch(base, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  /* ---------- Local Demo Mode Helpers ---------- */

  function getLocalRooms() {
    return safeParse(localStorage.getItem(LS_LOCAL_ROOMS), {});
  }

  function saveLocalRooms(rooms) {
    localStorage.setItem(LS_LOCAL_ROOMS, JSON.stringify(rooms));
  }

  function broadcastLocal(state) {
    if (channel) {
      try {
        channel.postMessage({ type: "STATE_UPDATE", roomCode: state.roomCode, state });
      } catch {}
    }
  }

  function appendLocalLog(entry) {
    const logs = safeParse(localStorage.getItem(LS_LOCAL_LOGS), []);
    logs.unshift(Object.assign({ timestamp: new Date().toISOString() }, entry));
    if (logs.length > 200) logs.length = 200;
    localStorage.setItem(LS_LOCAL_LOGS, JSON.stringify(logs));
  }

  function saveLocalHistory(state, statusOverride) {
    const history = safeParse(localStorage.getItem(LS_LOCAL_HISTORY), []);
    const filtered = history.filter((h) => h.sessionId !== state.sessionId);
    const sorted = state.teams.slice().sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
    const dateStr = (state.startedAt || new Date().toISOString()).slice(0, 10);
    let rank = 1;
    sorted.forEach((team, idx) => {
      if (idx > 0 && (Number(team.score) || 0) < (Number(sorted[idx - 1].score) || 0)) rank = idx + 1;
      filtered.unshift({
        sessionId: state.sessionId,
        roomCode: state.roomCode,
        date: dateStr,
        status: statusOverride || state.status,
        rank,
        teamName: team.name,
        finalScore: Number(team.score) || 0,
        questionsPlayed: (state.usedIds || []).length,
        notes: state.notes || ""
      });
    });
    if (filtered.length > 200) filtered.length = 200;
    localStorage.setItem(LS_LOCAL_HISTORY, JSON.stringify(filtered));
  }

  function getLocalParts(roomCode, sessionId) {
    const all = safeParse(localStorage.getItem(LS_LOCAL_PARTS), {});
    return all[`${roomCode}__${sessionId}`] || [];
  }

  function saveLocalParts(roomCode, sessionId, list) {
    const all = safeParse(localStorage.getItem(LS_LOCAL_PARTS), {});
    all[`${roomCode}__${sessionId}`] = list;
    localStorage.setItem(LS_LOCAL_PARTS, JSON.stringify(all));
  }

  function localCreateSession(payload, archivePrevious) {
    const rooms = getLocalRooms();
    const roomCode = normalizeRoom(payload.roomCode) || generateRoomCode();
    const nowIso = new Date().toISOString();

    if (archivePrevious || (payload.previousSessionId && rooms[roomCode])) {
      const old = Object.values(rooms).find(
        (r) =>
          (payload.previousSessionId && r.sessionId === payload.previousSessionId) ||
          (!payload.previousSessionId && r.roomCode === roomCode)
      );
      if (old && old.status === "ACTIVE") {
        old.status = "ENDED";
        old.endedAt = nowIso;
        old.updatedAt = nowIso;
        saveLocalHistory(old, "ENDED");
        appendLocalLog({
          sessionId: old.sessionId,
          roomCode: old.roomCode,
          eventType: "SESSION_ENDED",
          details: payload.archiveNote || "Archived for New Session"
        });
      }
    }

    const palette = (window.REINDEER_CONFIG && window.REINDEER_CONFIG.TEAM_COLORS) || [
      "#DC2626", "#16A34A", "#2563EB", "#D97706", "#9333EA", "#0D9488"
    ];
    const teams = (payload.teams || window.REINDEER_CONFIG.DEFAULT_TEAMS).slice(0, 6).map((t, idx) => ({
      id: String(t.id || `team-${idx + 1}`),
      name: String(t.name || `Team ${idx + 1}`).trim(),
      color: t.color || palette[idx % palette.length],
      score: 0
    }));

    const sessionId = `LOCAL-${Date.now().toString(36).toUpperCase()}`;
    const state = {
      sessionId,
      roomCode,
      status: "ACTIVE",
      startedAt: nowIso,
      endedAt: "",
      updatedAt: nowIso,
      version: 1,
      activeQuestionId: null,
      answerRevealed: false,
      challengeActive: false,
      challengeMode: "bonus",
      challengePhase: "before",
      usedIds: [],
      teams,
      participantCount: 0,
      notes: payload.notes || (archivePrevious ? "New Session" : "Started Game"),
      lastEvent: {
        type: archivePrevious ? "NEW_SESSION" : "SESSION_START",
        text: archivePrevious
          ? "New session started — board & scores reset!"
          : `Game started — join with code ${roomCode}`,
        at: nowIso
      }
    };

    rooms[roomCode] = state;
    saveLocalRooms(rooms);
    saveLocalHistory(state, "ACTIVE");
    appendLocalLog({
      sessionId,
      roomCode,
      eventType: archivePrevious ? "NEW_SESSION" : "SESSION_START",
      details: `${archivePrevious ? "Reset all 25 questions and scores to 0. " : ""}Teams: ${teams.map((t) => t.name).join(", ")}`
    });
    broadcastLocal(state);
    return { ok: true, state, mode: "local" };
  }

  /* ---------- Public API ---------- */

  const Store = {
    normalizeRoom,
    generateRoomCode,
    getScriptUrl,
    getSheetUrl,
    getPin,
    isLiveMode,
    setOverrides,
    channel,

    async ping() {
      if (!isLiveMode()) {
        return { ok: true, mode: "local", sheetName: "Local Browser Demo Mode", pinRequired: false };
      }
      const res = await gasGet({ action: "ping" });
      if (res && res.sheetUrl && !localStorage.getItem(LS_SHEET_URL)) {
        localStorage.setItem(LS_SHEET_URL, res.sheetUrl);
      }
      return Object.assign({ mode: "live" }, res);
    },

    async getState(roomCode) {
      const code = normalizeRoom(roomCode);
      if (!code) return { ok: false, error: "MISSING_ROOM", message: "Please enter a room code." };
      if (!isLiveMode()) {
        const rooms = getLocalRooms();
        const st = rooms[code];
        if (!st) return { ok: false, error: "NOT_FOUND", message: `Room ${code} not found in this browser.` };
        st.participantCount = getLocalParts(code, st.sessionId).length;
        return { ok: true, state: st, mode: "local" };
      }
      return await gasGet({ action: "state", room: code });
    },

    async createSession(payload) {
      if (!isLiveMode()) return localCreateSession(payload, false);
      return await gasPost(Object.assign({ action: "createSession" }, payload));
    },

    async newSession(payload) {
      if (!isLiveMode()) return localCreateSession(payload, true);
      return await gasPost(Object.assign({ action: "newSession" }, payload));
    },

    async updateState(payload) {
      if (!isLiveMode()) {
        const rooms = getLocalRooms();
        const code = normalizeRoom(payload.roomCode);
        const state = rooms[code];
        if (!state) return { ok: false, error: "NOT_FOUND", message: "Room not found." };
        const nowIso = new Date().toISOString();

        if ("activeQuestionId" in payload) state.activeQuestionId = payload.activeQuestionId || null;
        if ("answerRevealed" in payload) state.answerRevealed = !!payload.answerRevealed;
        if ("challengeActive" in payload) state.challengeActive = !!payload.challengeActive;
        if ("challengeMode" in payload) state.challengeMode = payload.challengeMode;
        if ("challengePhase" in payload) state.challengePhase = payload.challengePhase;
        if (Array.isArray(payload.usedIds)) state.usedIds = Array.from(new Set(payload.usedIds));
        if (Array.isArray(payload.teams)) {
          state.teams = payload.teams.map((t) => ({
            id: t.id,
            name: String(t.name || "Team").trim(),
            color: t.color,
            score: Number(t.score) || 0
          }));
        }
        if ("notes" in payload) state.notes = String(payload.notes || "");

        state.version = (Number(state.version) || 1) + 1;
        state.updatedAt = nowIso;
        if (payload.event) {
          state.lastEvent = { type: payload.event.type, text: payload.event.text, at: nowIso };
          appendLocalLog(
            Object.assign(
              { sessionId: state.sessionId, roomCode: code },
              payload.event,
              { eventType: payload.event.type, details: payload.event.details || payload.event.text }
            )
          );
        }
        rooms[code] = state;
        saveLocalRooms(rooms);
        saveLocalHistory(state);
        broadcastLocal(state);
        return { ok: true, state, mode: "local" };
      }
      return await gasPost(Object.assign({ action: "updateState" }, payload));
    },

    async adjustScore(payload) {
      if (!isLiveMode()) {
        const rooms = getLocalRooms();
        const code = normalizeRoom(payload.roomCode);
        const state = rooms[code];
        if (!state) return { ok: false, error: "NOT_FOUND", message: "Room not found." };
        const team = state.teams.find((t) => t.id === payload.teamId);
        if (!team) return { ok: false, error: "TEAM_NOT_FOUND", message: "Team not found." };

        const oldScore = Number(team.score) || 0;
        let delta = 0;
        if (payload.setScore !== undefined && payload.setScore !== null && payload.setScore !== "") {
          const next = Number(payload.setScore);
          delta = Math.round(next) - oldScore;
          team.score = Math.round(next);
        } else {
          delta = Math.round(Number(payload.delta) || 0);
          team.score = oldScore + delta;
        }
        const nowIso = new Date().toISOString();
        state.version = (Number(state.version) || 1) + 1;
        state.updatedAt = nowIso;
        const sign = delta >= 0 ? "+" : "";
        state.lastEvent = {
          type: "SCORE",
          text: `${team.name} ${sign}${delta} pts (${team.score})`,
          at: nowIso
        };
        rooms[code] = state;
        saveLocalRooms(rooms);
        saveLocalHistory(state);
        appendLocalLog({
          sessionId: state.sessionId,
          roomCode: code,
          eventType: payload.eventType || "SCORE_CHANGE",
          category: payload.category || "",
          points: payload.points !== undefined ? payload.points : "",
          questionId: payload.questionId || state.activeQuestionId || "",
          teamName: team.name,
          delta,
          newScore: team.score,
          details: payload.reason || `${sign}${delta} pts`
        });
        broadcastLocal(state);
        return { ok: true, state, mode: "local" };
      }
      return await gasPost(Object.assign({ action: "adjustScore" }, payload));
    },

    async studentJoin({ roomCode, studentName, teamName }) {
      const code = normalizeRoom(roomCode);
      if (!isLiveMode()) {
        const rooms = getLocalRooms();
        const state = rooms[code];
        if (!state) return { ok: false, error: "NOT_FOUND", message: `Room ${code} not found.` };
        const list = getLocalParts(code, state.sessionId);
        const cleanName = String(studentName || "Elf Player").trim() || "Elf Player";
        const idx = list.findIndex((p) => p.studentName.toLowerCase() === cleanName.toLowerCase());
        const entry = {
          studentName: cleanName,
          teamName: String(teamName || "Spectator"),
          timestamp: new Date().toISOString()
        };
        if (idx >= 0) list[idx] = entry;
        else list.push(entry);
        saveLocalParts(code, state.sessionId, list);
        state.participantCount = list.length;
        return { ok: true, state, count: list.length, mode: "local" };
      }
      return await gasPost({ action: "studentJoin", roomCode: code, studentName, teamName });
    },

    async getLogs(roomCode, sessionId, limit = 30) {
      if (!isLiveMode()) {
        const logs = safeParse(localStorage.getItem(LS_LOCAL_LOGS), []);
        return {
          ok: true,
          logs: logs
            .filter((l) => (!sessionId || l.sessionId === sessionId) && (!roomCode || l.roomCode === normalizeRoom(roomCode)))
            .slice(0, limit)
        };
      }
      return await gasGet({ action: "log", room: normalizeRoom(roomCode), sessionId: sessionId || "", limit });
    },

    async getHistory() {
      if (!isLiveMode()) {
        return { ok: true, history: safeParse(localStorage.getItem(LS_LOCAL_HISTORY), []) };
      }
      return await gasGet({ action: "history" });
    },

    async getParticipants(roomCode, sessionId) {
      if (!isLiveMode()) {
        const list = getLocalParts(normalizeRoom(roomCode), sessionId);
        return { ok: true, participants: list, count: list.length };
      }
      return await gasGet({ action: "participants", room: normalizeRoom(roomCode), sessionId });
    },

    async submitResponse({ roomCode, sessionId, questionId, studentName, teamName, responseText, isCorrect }) {
      const code = normalizeRoom(roomCode);
      if (!isLiveMode()) {
        const all = safeParse(localStorage.getItem(LS_LOCAL_RESPONSES), {});
        const key = `${code}__${sessionId}__${questionId}`;
        const list = all[key] || [];
        const cleanName = String(studentName || "Elf Student").trim() || "Elf Student";
        const entry = {
          studentName: cleanName,
          teamName: String(teamName || "Spectator"),
          responseText: String(responseText || "").trim(),
          isCorrect: !!isCorrect,
          timestamp: new Date().toISOString()
        };
        const idx = list.findIndex((r) => r.studentName.toLowerCase() === cleanName.toLowerCase());
        if (idx >= 0) list[idx] = entry;
        else list.push(entry);
        all[key] = list;
        localStorage.setItem(LS_LOCAL_RESPONSES, JSON.stringify(all));
        if (channel) {
          try {
            channel.postMessage({ type: "RESPONSE_UPDATE", roomCode: code, sessionId, questionId, responses: list });
          } catch {}
        }
        return { ok: true, responses: list, mode: "local" };
      }
      return await gasPost({
        action: "submitResponse",
        roomCode: code,
        questionId,
        studentName,
        teamName,
        responseText,
        isCorrect: !!isCorrect
      });
    },

    async getResponses(roomCode, sessionId, questionId) {
      const code = normalizeRoom(roomCode);
      if (!isLiveMode()) {
        const all = safeParse(localStorage.getItem(LS_LOCAL_RESPONSES), {});
        const list = all[`${code}__${sessionId}__${questionId}`] || [];
        return { ok: true, responses: list, mode: "local" };
      }
      return await gasGet({ action: "responses", room: code, sessionId, questionId });
    },

    async verifyPin(pin) {
      if (!isLiveMode()) return { ok: true };
      return await gasPost({ action: "verifyPin", pin });
    },

    /* ---------- Falling Snow & Sound Effects ---------- */

    initSnow(toggleBtn) {
      const layer = document.getElementById("snowLayer");
      if (!layer) return;

      const prefersReduced =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let enabled = localStorage.getItem(LS_SNOW);
      if (enabled === null) enabled = prefersReduced ? "0" : "1";

      function buildFlakes() {
        layer.innerHTML = "";
        const flakes = ["❄", "❅", "❆", "•"];
        for (let i = 0; i < 34; i++) {
          const span = document.createElement("span");
          span.className = "snowflake";
          span.textContent = flakes[i % flakes.length];
          span.style.left = `${(Math.random() * 100).toFixed(2)}%`;
          span.style.fontSize = `${(10 + Math.random() * 14).toFixed(1)}px`;
          span.style.opacity = `${(0.28 + Math.random() * 0.55).toFixed(2)}`;
          span.style.animationDuration = `${(8 + Math.random() * 12).toFixed(2)}s`;
          span.style.animationDelay = `${(-Math.random() * 18).toFixed(2)}s`;
          layer.appendChild(span);
        }
      }

      function apply() {
        const isOn = enabled === "1";
        layer.classList.toggle("is-hidden", !isOn);
        if (isOn && layer.children.length === 0) buildFlakes();
        if (toggleBtn) {
          toggleBtn.classList.toggle("is-active", isOn);
          toggleBtn.setAttribute("aria-pressed", String(isOn));
          toggleBtn.title = isOn ? "Turn snow off" : "Turn snow on";
        }
      }

      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          enabled = enabled === "1" ? "0" : "1";
          localStorage.setItem(LS_SNOW, enabled);
          apply();
        });
      }
      apply();
    },

    createSfx(toggleBtn) {
      let enabled = localStorage.getItem(LS_SOUND) !== "0";
      let ctx = null;

      function ensureCtx() {
        if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
        return ctx;
      }

      function tone(freq, startOffset, duration, type = "sine", gainVal = 0.09) {
        if (!enabled) return;
        const c = ensureCtx();
        if (!c) return;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, c.currentTime + startOffset);
        gain.gain.setValueAtTime(0.0001, c.currentTime + startOffset);
        gain.gain.exponentialRampToValueAtTime(gainVal, c.currentTime + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startOffset + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(c.currentTime + startOffset);
        osc.stop(c.currentTime + startOffset + duration + 0.03);
      }

      function syncBtn() {
        if (!toggleBtn) return;
        toggleBtn.classList.toggle("is-active", enabled);
        toggleBtn.setAttribute("aria-pressed", String(enabled));
        toggleBtn.textContent = enabled ? "🔔 Sound" : "🔕 Muted";
      }

      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          enabled = !enabled;
          localStorage.setItem(LS_SOUND, enabled ? "1" : "0");
          syncBtn();
          if (enabled) tone(659.25, 0, 0.14, "triangle", 0.08);
        });
      }
      syncBtn();

      return {
        open() { tone(523.25, 0, 0.14, "triangle"); tone(659.25, 0.09, 0.18, "triangle"); },
        reveal() { tone(587.33, 0, 0.13, "triangle"); tone(783.99, 0.09, 0.24, "triangle"); },
        scoreUp() { tone(659.25, 0, 0.11, "triangle"); tone(880, 0.09, 0.16, "triangle"); tone(1046.5, 0.18, 0.28, "triangle"); },
        scoreDown() { tone(293.66, 0, 0.18, "sawtooth", 0.045); tone(220, 0.14, 0.26, "sawtooth", 0.04); },
        challenge() {
          tone(523.25, 0, 0.12, "triangle", 0.1);
          tone(659.25, 0.11, 0.12, "triangle", 0.1);
          tone(783.99, 0.22, 0.14, "triangle", 0.11);
          tone(1046.5, 0.34, 0.42, "triangle", 0.12);
        },
        stop() { tone(783.99, 0, 0.18, "triangle", 0.1); },
        reset() { tone(440, 0, 0.12, "sine"); tone(554.37, 0.1, 0.12, "sine"); tone(659.25, 0.2, 0.26, "sine"); }
      };
    },

    toast(message, kind = "info") {
      let host = document.getElementById("toastHost");
      if (!host) {
        host = document.createElement("div");
        host.id = "toastHost";
        host.className = "toast-host";
        document.body.appendChild(host);
      }
      const el = document.createElement("div");
      el.className = `toast toast-${kind}`;
      el.textContent = message;
      host.appendChild(el);
      requestAnimationFrame(() => el.classList.add("is-visible"));
      setTimeout(() => {
        el.classList.remove("is-visible");
        setTimeout(() => el.remove(), 260);
      }, 3100);
    },

    formatScore(n) {
      const val = Number(n) || 0;
      return val < 0 ? `−${Math.abs(val).toLocaleString()}` : val.toLocaleString();
    }
  };

  window.ReindeerStore = Store;
})();
