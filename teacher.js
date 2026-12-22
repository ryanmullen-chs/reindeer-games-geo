/**
 * Reindeer Games: Teacher Host Dashboard Controller (teacher.html)
 */
(function () {
  const Store = window.ReindeerStore;
  const Data = window.REINDEER_DATA;
  const Config = window.REINDEER_CONFIG;
  const MathUI = window.ReindeerMath;

  const LS_HOST_ROOM = "rg_geom_teacher_last_room_v1";

  const el = {
    snowToggleBtn: document.getElementById("snowToggleBtn"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    hostRoomBadge: document.getElementById("hostRoomBadge"),
    hostRoomCodeText: document.getElementById("hostRoomCodeText"),
    hostConnPill: document.getElementById("hostConnPill"),
    hostConnText: document.getElementById("hostConnText"),
    historyBtn: document.getElementById("historyBtn"),
    settingsBtn: document.getElementById("settingsBtn"),

    // Setup
    setupScreen: document.getElementById("setupScreen"),
    hostDemoCallout: document.getElementById("hostDemoCallout"),
    demoOpenSettingsBtn: document.getElementById("demoOpenSettingsBtn"),
    setupRoomCode: document.getElementById("setupRoomCode"),
    randomCodeBtn: document.getElementById("randomCodeBtn"),
    codePresets: document.getElementById("codePresets"),
    setupNotes: document.getElementById("setupNotes"),
    setupAddTeamBtn: document.getElementById("setupAddTeamBtn"),
    setupTeamList: document.getElementById("setupTeamList"),
    startGameBtn: document.getElementById("startGameBtn"),
    resumeGameBtn: document.getElementById("resumeGameBtn"),

    // Dashboard
    dashboardScreen: document.getElementById("dashboardScreen"),
    stripRoomCode: document.getElementById("stripRoomCode"),
    stripProgress: document.getElementById("stripProgress"),
    stripParticipants: document.getElementById("stripParticipants"),
    copyStudentLinkBtn: document.getElementById("copyStudentLinkBtn"),
    openSheetBtn: document.getElementById("openSheetBtn"),
    editTeamsBtn: document.getElementById("editTeamsBtn"),
    newSessionBtn: document.getElementById("newSessionBtn"),
    jeopardyBoard: document.getElementById("jeopardyBoard"),
    teamScoreList: document.getElementById("teamScoreList"),
    eventFeed: document.getElementById("eventFeed"),
    refreshLogBtn: document.getElementById("refreshLogBtn"),

    // Question / Challenge Modal
    questionModal: document.getElementById("questionModal"),
    mChallengeSection: document.getElementById("mChallengeSection"),
    mChallengeIcon: document.getElementById("mChallengeIcon"),
    mChallengeTitle: document.getElementById("mChallengeTitle"),
    mChallengeRule: document.getElementById("mChallengeRule"),
    modeBonusBtn: document.getElementById("modeBonusBtn"),
    modeFaceoffBtn: document.getElementById("modeFaceoffBtn"),
    challengeBonusInput: document.getElementById("challengeBonusInput"),
    proceedToQuestionBtn: document.getElementById("proceedToQuestionBtn"),
    challengeBackToBoardBtn: document.getElementById("challengeBackToBoardBtn"),
    challengeAwardGrid: document.getElementById("challengeAwardGrid"),

    // Stopwatch
    stopwatchPanel: document.getElementById("stopwatchPanel"),
    swDisplay: document.getElementById("swDisplay"),
    swMeta: document.getElementById("swMeta"),
    swTeamSelect: document.getElementById("swTeamSelect"),
    swStartStopBtn: document.getElementById("swStartStopBtn"),
    swResetBtn: document.getElementById("swResetBtn"),
    swAttemptsWrap: document.getElementById("swAttemptsWrap"),
    swAttemptsList: document.getElementById("swAttemptsList"),
    swClearAttemptsBtn: document.getElementById("swClearAttemptsBtn"),

    // Math Question inside modal
    mQuestionSection: document.getElementById("mQuestionSection"),
    mCategoryPill: document.getElementById("mCategoryPill"),
    mChallengePill: document.getElementById("mChallengePill"),
    mPointsPill: document.getElementById("mPointsPill"),
    mQuestionText: document.getElementById("mQuestionText"),
    mQuestionMedia: document.getElementById("mQuestionMedia"),
    mAnswerBox: document.getElementById("mAnswerBox"),
    mAnswerLabel: document.getElementById("mAnswerLabel"),
    mAnswerBody: document.getElementById("mAnswerBody"),
    togglePreviewBtn: document.getElementById("togglePreviewBtn"),
    mAnswerMain: document.getElementById("mAnswerMain"),
    mAnswerSolution: document.getElementById("mAnswerSolution"),
    mResponsesPanel: document.getElementById("mResponsesPanel"),
    mResponsesSummary: document.getElementById("mResponsesSummary"),
    toggleResponsesBtn: document.getElementById("toggleResponsesBtn"),
    mResponsesList: document.getElementById("mResponsesList"),
    revealAnswerBtn: document.getElementById("revealAnswerBtn"),
    openChallengeFromQBtn: document.getElementById("openChallengeFromQBtn"),
    repushBtn: document.getElementById("repushBtn"),
    closeKeepUnusedBtn: document.getElementById("closeKeepUnusedBtn"),
    backToBoardBtn: document.getElementById("backToBoardBtn"),
    questionAwardGrid: document.getElementById("questionAwardGrid"),

    // New Session Modal
    newSessionModal: document.getElementById("newSessionModal"),
    closeNewSessionModal: document.getElementById("closeNewSessionModal"),
    cancelNewSessionBtn: document.getElementById("cancelNewSessionBtn"),
    confirmNewSessionBtn: document.getElementById("confirmNewSessionBtn"),
    nsKeepRoomCode: document.getElementById("nsKeepRoomCode"),
    nsCurrentCode: document.getElementById("nsCurrentCode"),
    nsNewCodeField: document.getElementById("nsNewCodeField"),
    nsNewRoomCode: document.getElementById("nsNewRoomCode"),
    nsRandomCodeBtn: document.getElementById("nsRandomCodeBtn"),
    nsNotes: document.getElementById("nsNotes"),

    // Edit Teams Modal
    editTeamsModal: document.getElementById("editTeamsModal"),
    closeEditTeamsModal: document.getElementById("closeEditTeamsModal"),
    cancelEditTeamsBtn: document.getElementById("cancelEditTeamsBtn"),
    saveTeamsBtn: document.getElementById("saveTeamsBtn"),
    modalAddTeamBtn: document.getElementById("modalAddTeamBtn"),
    editTeamsList: document.getElementById("editTeamsList"),

    // Settings Modal
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsModal: document.getElementById("closeSettingsModal"),
    cfgScriptUrl: document.getElementById("cfgScriptUrl"),
    cfgSheetUrl: document.getElementById("cfgSheetUrl"),
    cfgTeacherPin: document.getElementById("cfgTeacherPin"),
    cfgTestResult: document.getElementById("cfgTestResult"),
    cfgTestBtn: document.getElementById("cfgTestBtn"),
    cfgClearBtn: document.getElementById("cfgClearBtn"),
    cfgSaveBtn: document.getElementById("cfgSaveBtn"),

    // History Modal
    historyModal: document.getElementById("historyModal"),
    closeHistoryModal: document.getElementById("closeHistoryModal"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    historyContent: document.getElementById("historyContent")
  };

  const sfx = Store.createSfx(el.soundToggleBtn);
  Store.initSnow(el.snowToggleBtn);

  let setupTeams = Config.DEFAULT_TEAMS.map((t) => Object.assign({}, t));
  let modalDraftTeams = [];
  let gameState = null; // Current live session state
  let activeQ = null; // Question object currently open in modal
  let teacherPreviewShown = false; // Projector-safe: hidden by default on every question
  let responsesResultsShown = false; // Projector-safe: hide student correctness/text by default
  let currentResponses = [];
  let responsePollTimer = null;
  let lastHistoryRows = [];
  let localLogs = [];
  let hostPollTimer = null;

  // Blind 5-Second Stopwatch State
  const sw = {
    running: false,
    startPerf: 0,
    rafId: null,
    attempts: [],
    blindTriggered: false
  };

  /* ==================== CONNECTION & HELPERS ==================== */

  function setConnStatus(label, kind) {
    el.hostConnText.textContent = label;
    el.hostConnPill.classList.remove("is-live", "is-error");
    if (kind === "live") el.hostConnPill.classList.add("is-live");
    if (kind === "error") el.hostConnPill.classList.add("is-error");
  }

  function updateSheetButton() {
    const sheetUrl = Store.getSheetUrl();
    if (sheetUrl && Store.isLiveMode()) {
      el.openSheetBtn.href = sheetUrl;
      el.openSheetBtn.classList.remove("hidden");
    } else {
      el.openSheetBtn.classList.add("hidden");
    }
  }

  async function refreshConnectionBadge() {
    if (!Store.isLiveMode()) {
      setConnStatus("Demo · Local", "");
      el.hostDemoCallout.classList.remove("hidden");
      updateSheetButton();
      return;
    }
    el.hostDemoCallout.classList.add("hidden");
    setConnStatus("Connecting...", "");
    try {
      const ping = await Store.ping();
      if (ping && ping.ok) {
        setConnStatus("Google Sheets Live", "live");
        updateSheetButton();
      } else {
        setConnStatus("Sheet Error", "error");
      }
    } catch {
      setConnStatus("Offline / Check URL", "error");
    }
  }

  function pushLocalLog(text) {
    const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });
    localLogs.unshift({ time, text });
    if (localLogs.length > 35) localLogs.length = 35;
    renderEventFeed();
  }

  function renderEventFeed() {
    if (localLogs.length === 0) {
      el.eventFeed.innerHTML = `<div class="muted-text">No events yet. Click a tile to begin!</div>`;
      return;
    }
    el.eventFeed.innerHTML = localLogs
      .map(
        (item) => `
        <div class="event-item">
          <div class="event-time">${MathUI.escapeHtml(item.time)}</div>
          <div>${MathUI.escapeHtml(item.text)}</div>
        </div>
      `
      )
      .join("");
  }

  async function loadLogsFromServer() {
    if (!gameState) return;
    try {
      const res = await Store.getLogs(gameState.roomCode, gameState.sessionId, 25);
      if (res && res.ok && Array.isArray(res.logs)) {
        localLogs = res.logs.map((l) => {
          const dt = l.timestamp ? new Date(l.timestamp) : new Date();
          const time = isNaN(dt.getTime())
            ? ""
            : dt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });
          const label = l.details || `${l.eventType} ${l.teamName || ""}`.trim();
          return { time, text: label };
        });
        renderEventFeed();
      }
    } catch {}
  }

  function handleApiError(res, fallbackMsg) {
    if (res && res.error === "INVALID_PIN") {
      Store.toast("Teacher PIN required or incorrect. Check ⚙️ Sheets settings.", "error");
      openSettingsModal();
      return;
    }
    Store.toast((res && res.message) || fallbackMsg || "Action failed.", "error");
  }

  /* ==================== TEAM EDITOR (Setup & Modal) ==================== */

  function renderTeamEditor(container, list, onChange) {
    const palette = Config.TEAM_COLORS || ["#DC2626", "#16A34A", "#2563EB", "#D97706", "#9333EA", "#0D9488"];
    container.innerHTML = "";
    list.forEach((team, idx) => {
      const row = document.createElement("div");
      row.className = "team-edit-row";

      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "color-swatch";
      swatch.style.background = team.color;
      swatch.title = "Cycle team color";
      swatch.addEventListener("click", () => {
        const curIdx = palette.indexOf(team.color);
        team.color = palette[(curIdx + 1) % palette.length];
        swatch.style.background = team.color;
      });

      const input = document.createElement("input");
      input.type = "text";
      input.className = "input";
      input.value = team.name;
      input.maxLength = 40;
      input.placeholder = `Team ${idx + 1}`;
      input.addEventListener("input", () => {
        team.name = input.value;
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-ghost btn-sm";
      delBtn.textContent = "Remove";
      delBtn.disabled = list.length <= 2;
      delBtn.addEventListener("click", () => {
        if (list.length <= 2) return;
        list.splice(idx, 1);
        onChange();
      });

      row.appendChild(swatch);
      row.appendChild(input);
      row.appendChild(delBtn);
      container.appendChild(row);
    });
  }

  function renderSetupPresets() {
    el.codePresets.innerHTML = (Config.ROOM_CODE_PRESETS || ["XMAS", "STAT", "SNOW"])
      .map((code) => `<button type="button" class="preset-chip" data-code="${code}">${code}</button>`)
      .join("");
    el.codePresets.querySelectorAll(".preset-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        el.setupRoomCode.value = btn.dataset.code;
      });
    });
  }

  function renderSetupTeams() {
    renderTeamEditor(el.setupTeamList, setupTeams, renderSetupTeams);
    el.setupAddTeamBtn.disabled = setupTeams.length >= 6;
  }

  function renderModalDraftTeams() {
    renderTeamEditor(el.editTeamsList, modalDraftTeams, renderModalDraftTeams);
    el.modalAddTeamBtn.disabled = modalDraftTeams.length >= 6;
  }

  /* ==================== START / RESUME GAME ==================== */

  async function startGame() {
    const code = Store.normalizeRoom(el.setupRoomCode.value) || Store.generateRoomCode();
    el.setupRoomCode.value = code;
    const cleanTeams = setupTeams
      .map((t, idx) => ({
        id: t.id || `team-${Date.now()}-${idx}`,
        name: String(t.name || `Team ${idx + 1}`).trim() || `Team ${idx + 1}`,
        color: t.color || Config.TEAM_COLORS[idx % Config.TEAM_COLORS.length],
        score: 0
      }))
      .slice(0, 6);

    el.startGameBtn.disabled = true;
    el.startGameBtn.textContent = "Starting...";

    try {
      const res = await Store.createSession({
        roomCode: code,
        teams: cleanTeams,
        notes: el.setupNotes.value.trim() || "Classroom Game"
      });
      if (!res || !res.ok || !res.state) {
        handleApiError(res, "Could not start game session.");
        return;
      }
      sfx.reset();
      localStorage.setItem(LS_HOST_ROOM, res.state.roomCode);
      if (res.sheetUrl) Store.setOverrides({ sheetUrl: res.sheetUrl });
      updateSheetButton();
      enterDashboard(res.state);
      pushLocalLog(`Session started — Room Code ${res.state.roomCode}`);
      Store.toast(`Game live! Students join with code: ${res.state.roomCode}`, "success");
    } catch (err) {
      Store.toast("Failed to connect to Google Sheets backend.", "error");
    } finally {
      el.startGameBtn.disabled = false;
      el.startGameBtn.textContent = "🚀 Start Game & Open Board";
    }
  }

  function enterDashboard(state) {
    gameState = state;
    el.setupScreen.classList.add("hidden");
    el.dashboardScreen.classList.remove("hidden");
    el.hostRoomBadge.classList.remove("hidden");
    el.hostRoomCodeText.textContent = state.roomCode;
    el.stripRoomCode.textContent = state.roomCode;
    updateSheetButton();
    renderBoard();
    renderSidebarScores();
    updateStripStats();
    loadLogsFromServer();
    startHostPolling();

    // If page refreshed while a question was still active on student screens, offer clarity
    if (state.activeQuestionId) {
      const q = Data.getQuestionById(state.activeQuestionId);
      if (q) {
        openQuestionModal(q, { fromResume: true });
      }
    }
  }

  function startHostPolling() {
    if (hostPollTimer) clearInterval(hostPollTimer);
    const ms = Config.TEACHER_POLL_MS || 5000;
    hostPollTimer = setInterval(async () => {
      if (!gameState) return;
      try {
        const res = await Store.getState(gameState.roomCode);
        if (res && res.ok && res.state) {
          gameState.participantCount = res.state.participantCount || 0;
          el.stripParticipants.textContent = String(gameState.participantCount);
        }
      } catch {}
    }, ms);
  }

  function updateStripStats() {
    if (!gameState) return;
    el.stripRoomCode.textContent = gameState.roomCode;
    el.hostRoomCodeText.textContent = gameState.roomCode;
    const usedCount = (gameState.usedIds || []).length;
    el.stripProgress.textContent = `${usedCount} / ${Data.questions.length}`;
    el.stripParticipants.textContent = String(gameState.participantCount || 0);
  }

  /* ==================== 5x5 JEOPARDY BOARD ==================== */

  function renderBoard() {
    const usedSet = new Set((gameState && gameState.usedIds) || []);
    const liveId = gameState && gameState.activeQuestionId;
    let html = "";

    // Row 0: 5 Category Headers
    Data.categories.forEach((cat) => {
      html += `<div class="cat-header">${MathUI.escapeHtml(cat.title)}</div>`;
    });

    // Rows 1–5: Point values 100..500
    Data.pointValues.forEach((pts) => {
      Data.categories.forEach((cat) => {
        const q = Data.getQuestion(cat.id, pts);
        if (!q) {
          html += `<div></div>`;
          return;
        }
        const isUsed = usedSet.has(q.id);
        const isLive = liveId === q.id;
        // Subtle star indicator visible only to teacher? Actually keep hidden from projector so students can't predict them!
        html += `
          <button
            type="button"
            class="tile ${isUsed ? "is-used" : ""} ${isLive ? "is-live" : ""}"
            data-qid="${q.id}"
            title="${MathUI.escapeHtml(cat.title)} — ${pts} pts${isUsed ? " (Used — click to re-open)" : ""}"
          >
            ${pts}
          </button>
        `;
      });
    });

    el.jeopardyBoard.innerHTML = html;
    el.jeopardyBoard.querySelectorAll(".tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = Data.getQuestionById(btn.dataset.qid);
        if (!q) return;
        const isUsed = usedSet.has(q.id);
        if (isUsed) {
          const ok = confirm(
            `${q.categoryTitle} (${q.points} pts) is already marked as used.\n\nRe-open it and push it to student screens again?`
          );
          if (!ok) return;
        }
        selectAndPushQuestion(q);
      });
    });
  }

  /* ==================== SIDEBAR SCOREBOARD ==================== */

  function renderSidebarScores() {
    if (!gameState) return;
    const teams = gameState.teams || [];
    const maxScore = Math.max(0, ...teams.map((t) => Number(t.score) || 0));
    const hasLead = maxScore > 0;

    el.teamScoreList.innerHTML = "";
    teams.forEach((team) => {
      const isLeader = hasLead && Number(team.score) === maxScore;
      const card = document.createElement("div");
      card.className = `team-card ${isLeader ? "is-leader" : ""}`;
      card.style.borderLeftColor = team.color || "#F59E0B";

      card.innerHTML = `
        <div class="team-card-top">
          <button type="button" class="team-name-btn" title="Click to rename">
            ${isLeader ? "👑 " : ""}${MathUI.escapeHtml(team.name)}
          </button>
          <span class="team-score-val">${Store.formatScore(team.score)}</span>
        </div>
        <div class="team-controls">
          <button type="button" class="btn btn-green btn-sm" data-delta="100">+100</button>
          <button type="button" class="btn btn-crimson btn-sm" data-delta="-100">-100</button>
          <button type="button" class="btn btn-ghost btn-sm" data-delta="50">+50</button>
          <button type="button" class="btn btn-ghost btn-sm" data-delta="-50">-50</button>
        </div>
        <div class="team-custom-row">
          <input type="number" class="input" placeholder="Custom ±pts" step="10" />
          <button type="button" class="btn btn-gold btn-sm">Add</button>
        </div>
      `;

      // Quick rename on clicking team name
      card.querySelector(".team-name-btn").addEventListener("click", async () => {
        const nextName = prompt("Rename team:", team.name);
        if (nextName === null) return;
        const clean = nextName.trim();
        if (!clean || clean === team.name) return;
        const oldName = team.name;
        const nextTeams = gameState.teams.map((t) =>
          t.id === team.id ? Object.assign({}, t, { name: clean }) : t
        );
        const res = await Store.updateState({
          roomCode: gameState.roomCode,
          teams: nextTeams,
          event: { type: "TEAM_RENAME", text: `Renamed "${oldName}" → "${clean}"` }
        });
        if (res && res.ok) {
          gameState = res.state;
          renderSidebarScores();
          renderModalAwardGrids();
          pushLocalLog(`Renamed "${oldName}" → "${clean}"`);
        } else {
          handleApiError(res, "Could not rename team.");
        }
      });

      // Quick delta buttons
      card.querySelectorAll("[data-delta]").forEach((btn) => {
        btn.addEventListener("click", () => {
          adjustTeamScore(team.id, Number(btn.dataset.delta), "Manual sidebar adjustment");
        });
      });

      // Custom adjustment
      const customInput = card.querySelector(".team-custom-row input");
      const customBtn = card.querySelector(".team-custom-row button");
      const applyCustom = () => {
        const val = Number(customInput.value);
        if (!customInput.value || !isFinite(val) || val === 0) return;
        customInput.value = "";
        adjustTeamScore(team.id, val, `Custom adjustment (${val > 0 ? "+" : ""}${val})`);
      };
      customBtn.addEventListener("click", applyCustom);
      customInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") applyCustom();
      });

      el.teamScoreList.appendChild(card);
    });
  }

  async function adjustTeamScore(teamId, delta, reason, meta = {}) {
    if (!gameState) return;
    // Optimistic feedback feels super crisp in front of a class
    const team = gameState.teams.find((t) => t.id === teamId);
    if (!team) return;

    if (delta >= 0) sfx.scoreUp();
    else sfx.scoreDown();

    try {
      const res = await Store.adjustScore({
        roomCode: gameState.roomCode,
        teamId,
        delta,
        reason: reason || (delta >= 0 ? "Points awarded" : "Points deducted"),
        eventType: meta.eventType || "SCORE_CHANGE",
        category: meta.category || (activeQ ? activeQ.categoryTitle : ""),
        points: meta.points !== undefined ? meta.points : activeQ ? activeQ.points : "",
        questionId: activeQ ? activeQ.id : ""
      });
      if (res && res.ok && res.state) {
        gameState = res.state;
        renderSidebarScores();
        renderModalAwardGrids();
        const sign = delta >= 0 ? "+" : "";
        const updatedTeam = gameState.teams.find((t) => t.id === teamId);
        pushLocalLog(`${team.name} ${sign}${delta} pts → ${updatedTeam ? updatedTeam.score : ""}`);
        Store.toast(`${team.name}: ${sign}${delta} pts`, delta >= 0 ? "success" : "warn");
      } else {
        handleApiError(res, "Could not update score.");
      }
    } catch {
      Store.toast("Network error updating score.", "error");
    }
  }

  /* ==================== QUESTION & CHALLENGE MODAL ==================== */

  async function selectAndPushQuestion(q) {
    activeQ = q;
    const isChallenge = !!q.challenge;
    if (isChallenge) sfx.challenge();
    else sfx.open();

    // Update live state immediately (pushes to students!)
    try {
      const res = await Store.updateState({
        roomCode: gameState.roomCode,
        activeQuestionId: q.id,
        answerRevealed: false,
        challengeActive: isChallenge,
        challengeMode: gameState.challengeMode || "bonus",
        challengePhase: "before",
        event: {
          type: isChallenge ? "CHALLENGE_PUSHED" : "QUESTION_PUSHED",
          category: q.categoryTitle,
          points: q.points,
          questionId: q.id,
          text: isChallenge
            ? `🦌 Challenge! ${q.challenge.title} (${q.categoryTitle} ${q.points})`
            : `Pushed ${q.categoryTitle} — ${q.points} pts`
        }
      });
      if (res && res.ok && res.state) {
        gameState = res.state;
      } else if (res && !res.ok) {
        handleApiError(res, "Could not push question.");
        return;
      }
    } catch {
      Store.toast("Error syncing question to students.", "error");
      return;
    }

    pushLocalLog(
      isChallenge
        ? `🦌 Challenge pushed: ${q.challenge.title} (${q.categoryTitle} ${q.points})`
        : `Pushed: ${q.categoryTitle} — ${q.points} pts`
    );
    renderBoard();
    openQuestionModal(q);
  }

  function openQuestionModal(q) {
    activeQ = q;
    teacherPreviewShown = false; // Always start projector-safe when opening a question
    responsesResultsShown = false;
    currentResponses = [];
    el.questionModal.classList.remove("hidden");

    if (gameState.challengeActive && q.challenge) {
      showChallengeView(q);
    } else {
      showMathQuestionView(q);
    }
    renderModalAwardGrids();
  }

  function showChallengeView(q) {
    el.mChallengeSection.classList.remove("hidden");
    el.mQuestionSection.classList.add("hidden");

    const ch = q.challenge;
    el.mChallengeIcon.textContent = ch.icon || "🎄";
    el.mChallengeTitle.textContent = ch.title;
    el.mChallengeRule.innerHTML = ch.rule;
    el.challengeBonusInput.value = Config.DEFAULT_CHALLENGE_BONUS || 200;

    syncChallengeModeButtons();

    // Built-in blind 5-second stopwatch only for Five Second Challenge
    if (ch.hasTimer) {
      el.stopwatchPanel.classList.remove("hidden");
      populateStopwatchTeams();
      resetStopwatch(false);
    } else {
      el.stopwatchPanel.classList.add("hidden");
      stopStopwatchLoop();
    }
  }

  function showMathQuestionView(q) {
    stopStopwatchLoop();
    el.mChallengeSection.classList.add("hidden");
    el.mQuestionSection.classList.remove("hidden");

    el.mCategoryPill.textContent = q.categoryTitle;
    el.mPointsPill.textContent = `${q.points} pts`;
    el.mChallengePill.classList.toggle("hidden", !q.challenge);
    el.openChallengeFromQBtn.classList.toggle("hidden", !q.challenge);
    if (q.challenge) {
      el.mChallengePill.textContent = `${q.challenge.icon} ${q.challenge.title}`;
    }

    el.mQuestionText.innerHTML = q.question;

    let mediaHtml = "";
    if (q.diagram) mediaHtml += MathUI.buildDiagramSvg(q.diagram);
    el.mQuestionMedia.innerHTML = mediaHtml;

    el.mAnswerMain.innerHTML = q.answer;
    el.mAnswerSolution.innerHTML = q.solution;
    syncRevealUi();
    renderResponsesPanel();
    startResponsePolling();

    MathUI.render(el.mQuestionSection);
  }

  function renderResponsesPanel() {
    const count = currentResponses.length;
    if (responsesResultsShown) {
      const correctCount = currentResponses.filter((r) => r.isCorrect).length;
      const wrongCount = count - correctCount;
      el.mResponsesSummary.textContent = count
        ? `📥 Student Responses: ✅ ${correctCount} Correct · ❌ ${wrongCount} Incorrect`
        : "📥 Student Responses (0 submitted)";
      el.toggleResponsesBtn.textContent = "🙈 Hide Results";
    } else {
      el.mResponsesSummary.textContent = `📥 Student Responses (${count} submitted — Projector-Safe)`;
      el.toggleResponsesBtn.textContent = "👁️ Show Correct / Incorrect";
    }

    if (count === 0) {
      el.mResponsesList.innerHTML = `<span class="muted-text" style="color:#64748b;">Waiting for students to submit answers...</span>`;
      return;
    }

    el.mResponsesList.innerHTML = currentResponses
      .map((r) => {
        const teamLabel = r.teamName && r.teamName !== "Spectator" ? ` (${MathUI.escapeHtml(r.teamName)})` : "";
        if (!responsesResultsShown) {
          return `
            <div class="response-chip">
              <span>${MathUI.escapeHtml(r.studentName)}${teamLabel}</span>
              <span class="resp-badge">✓ Submitted</span>
            </div>
          `;
        }
        return `
          <div class="response-chip ${r.isCorrect ? "is-correct" : "is-wrong"}">
            <span>${r.isCorrect ? "✅" : "❌"} <strong>${MathUI.escapeHtml(r.studentName)}</strong>${teamLabel}</span>
            <span class="resp-answer">${MathUI.escapeHtml(r.responseText)}</span>
          </div>
        `;
      })
      .join("");
  }

  async function pollResponsesOnce() {
    if (!gameState || !activeQ) return;
    try {
      const res = await Store.getResponses(gameState.roomCode, gameState.sessionId, activeQ.id);
      if (res && res.ok && Array.isArray(res.responses)) {
        currentResponses = res.responses;
        renderResponsesPanel();
      }
    } catch {}
  }

  function startResponsePolling() {
    stopResponsePolling();
    pollResponsesOnce();
    responsePollTimer = setInterval(pollResponsesOnce, 2500);
    if (Store.channel) {
      Store.channel.onmessage = (evt) => {
        if (
          evt.data &&
          evt.data.type === "RESPONSE_UPDATE" &&
          gameState &&
          activeQ &&
          Store.normalizeRoom(evt.data.roomCode) === gameState.roomCode &&
          evt.data.questionId === activeQ.id
        ) {
          currentResponses = evt.data.responses || [];
          renderResponsesPanel();
        }
      };
    }
  }

  function stopResponsePolling() {
    if (responsePollTimer) {
      clearInterval(responsePollTimer);
      responsePollTimer = null;
    }
  }

  function syncRevealUi() {
    const revealed = !!(gameState && gameState.answerRevealed);
    const showBody = revealed || teacherPreviewShown;

    el.mAnswerBox.classList.toggle("is-teacher-preview", !revealed && teacherPreviewShown);
    el.mAnswerBox.classList.toggle("is-preview-hidden", !revealed && !teacherPreviewShown);
    el.mAnswerBody.classList.toggle("hidden", !showBody);
    el.togglePreviewBtn.classList.toggle("hidden", revealed);

    if (revealed) {
      el.mAnswerLabel.textContent = "✅ Revealed to Class (Visible on Student Screens)";
    } else if (teacherPreviewShown) {
      el.mAnswerLabel.textContent = "🔒 Teacher Preview (Hidden from Students)";
      el.togglePreviewBtn.textContent = "🙈 Hide Preview";
    } else {
      el.mAnswerLabel.textContent = "🔒 Projector-Safe Mode — Answer Hidden";
      el.togglePreviewBtn.textContent = "👁️ Show Teacher Preview";
    }

    el.revealAnswerBtn.textContent = revealed
      ? "🙈 Hide Answer from Students"
      : "👁️ Reveal Answer to Class";
    el.revealAnswerBtn.classList.toggle("btn-green", !revealed);
    el.revealAnswerBtn.classList.toggle("btn-ghost", revealed);
    el.revealAnswerBtn.style.color = revealed ? "var(--ink)" : "";
    el.revealAnswerBtn.style.borderColor = revealed ? "#94a3b8" : "";
  }

  function syncChallengeModeButtons() {
    const mode = (gameState && gameState.challengeMode) || "bonus";
    el.modeBonusBtn.classList.toggle("is-selected", mode === "bonus");
    el.modeFaceoffBtn.classList.toggle("is-selected", mode === "faceoff");
  }

  function renderModalAwardGrids() {
    if (!gameState || !activeQ) return;
    const qPts = activeQ.points || 100;
    const bonusPts = Math.abs(Number(el.challengeBonusInput.value) || 200);

    // Question award grid
    el.questionAwardGrid.innerHTML = "";
    gameState.teams.forEach((team) => {
      const box = document.createElement("div");
      box.className = "award-team-box";
      box.style.borderLeftColor = team.color || "#F59E0B";
      box.innerHTML = `
        <div class="award-team-name">
          <span>${MathUI.escapeHtml(team.name)}</span>
          <span style="color:#475569;">${Store.formatScore(team.score)}</span>
        </div>
        <div class="award-btn-pair">
          <button type="button" class="btn btn-green btn-sm">+${qPts}</button>
          <button type="button" class="btn btn-crimson btn-sm">-${qPts}</button>
        </div>
      `;
      const [plusBtn, minusBtn] = box.querySelectorAll("button");
      plusBtn.addEventListener("click", () =>
        adjustTeamScore(team.id, qPts, `Correct: ${activeQ.categoryTitle} ${qPts}`, { eventType: "QUESTION_AWARD" })
      );
      minusBtn.addEventListener("click", () =>
        adjustTeamScore(team.id, -qPts, `Missed: ${activeQ.categoryTitle} ${qPts}`, { eventType: "QUESTION_DEDUCT" })
      );
      el.questionAwardGrid.appendChild(box);
    });

    // Challenge bonus award grid
    el.challengeAwardGrid.innerHTML = "";
    gameState.teams.forEach((team) => {
      const box = document.createElement("div");
      box.className = "award-team-box";
      box.style.borderLeftColor = team.color || "#F59E0B";
      box.innerHTML = `
        <div class="award-team-name">
          <span>${MathUI.escapeHtml(team.name)}</span>
          <span style="color:#475569;">${Store.formatScore(team.score)}</span>
        </div>
        <button type="button" class="btn btn-gold btn-sm">⭐ +${bonusPts} Bonus</button>
      `;
      box.querySelector("button").addEventListener("click", () => {
        const amt = Number(el.challengeBonusInput.value) || 200;
        const chTitle = activeQ.challenge ? activeQ.challenge.title : "Challenge";
        adjustTeamScore(team.id, amt, `Challenge bonus: ${chTitle}`, {
          eventType: "CHALLENGE_BONUS",
          points: amt
        });
      });
      el.challengeAwardGrid.appendChild(box);
    });
  }

  async function returnToBoard(markUsed) {
    stopStopwatchLoop();
    stopResponsePolling();
    const q = activeQ;
    const nextUsed = new Set((gameState && gameState.usedIds) || []);
    if (markUsed && q) nextUsed.add(q.id);

    el.questionModal.classList.add("hidden");
    activeQ = null;
    teacherPreviewShown = false;
    responsesResultsShown = false;
    currentResponses = [];

    try {
      const res = await Store.updateState({
        roomCode: gameState.roomCode,
        activeQuestionId: null,
        answerRevealed: false,
        challengeActive: false,
        usedIds: Array.from(nextUsed),
        event: {
          type: markUsed ? "TILE_COMPLETED" : "BOARD_RETURN",
          category: q ? q.categoryTitle : "",
          points: q ? q.points : "",
          questionId: q ? q.id : "",
          text: markUsed && q
            ? `Completed ${q.categoryTitle} (${q.points} pts)`
            : "Returned to board (tile kept available)"
        }
      });
      if (res && res.ok && res.state) {
        gameState = res.state;
      }
    } catch {
      Store.toast("Returned locally; check connection.", "warn");
    }

    renderBoard();
    updateStripStats();
    if (markUsed && q) pushLocalLog(`Marked used: ${q.categoryTitle} ${q.points} pts`);
  }

  /* ==================== BLIND 5-SECOND STOPWATCH ==================== */

  function populateStopwatchTeams() {
    el.swTeamSelect.innerHTML = `<option value="">(Unassigned Player)</option>`;
    (gameState.teams || []).forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.name;
      opt.textContent = t.name;
      el.swTeamSelect.appendChild(opt);
    });
  }

  function stopStopwatchLoop() {
    if (sw.rafId) {
      cancelAnimationFrame(sw.rafId);
      sw.rafId = null;
    }
    sw.running = false;
  }

  function resetStopwatch(clearMessage = true) {
    stopStopwatchLoop();
    sw.blindTriggered = false;
    el.swDisplay.textContent = "0.00s";
    el.swDisplay.classList.remove("is-blind");
    el.swStartStopBtn.textContent = "▶ START";
    el.swStartStopBtn.classList.remove("btn-crimson");
    el.swStartStopBtn.classList.add("btn-gold");
    if (clearMessage) {
      el.swMeta.textContent = "Press START (or Spacebar). Display hides at 1.50s!";
    }
  }

  function startStopwatch() {
    resetStopwatch(false);
    sw.running = true;
    sw.startPerf = performance.now();
    el.swStartStopBtn.textContent = "⏹ STOP (Space)";
    el.swStartStopBtn.classList.remove("btn-gold");
    el.swStartStopBtn.classList.add("btn-crimson");
    el.swMeta.textContent = "Timer running... hit STOP at exactly 5.00 seconds!";

    function tick() {
      if (!sw.running) return;
      const elapsed = (performance.now() - sw.startPerf) / 1000;
      if (elapsed >= 1.5) {
        if (!sw.blindTriggered) {
          sw.blindTriggered = true;
          el.swDisplay.classList.add("is-blind");
          el.swDisplay.textContent = "??.??s";
          el.swMeta.textContent = "🙈 BLIND MODE! Keep counting in your head and press STOP at 5.00s!";
        }
      } else {
        el.swDisplay.textContent = `${elapsed.toFixed(2)}s`;
      }
      sw.rafId = requestAnimationFrame(tick);
    }
    sw.rafId = requestAnimationFrame(tick);
  }

  function stopStopwatch() {
    if (!sw.running) return;
    const elapsed = (performance.now() - sw.startPerf) / 1000;
    stopStopwatchLoop();
    sfx.stop();

    const diff = elapsed - 5.0;
    const absDiff = Math.abs(diff);
    const label = el.swTeamSelect.value || `Player #${sw.attempts.length + 1}`;

    el.swDisplay.classList.remove("is-blind");
    el.swDisplay.textContent = `${elapsed.toFixed(2)}s`;
    const earlyLate = diff < 0 ? `${absDiff.toFixed(2)}s early` : `${absDiff.toFixed(2)}s late`;
    el.swMeta.innerHTML =
      absDiff <= 0.05
        ? `🎉 BULLSEYE! <strong>${MathUI.escapeHtml(label)}</strong> hit <strong>${elapsed.toFixed(2)}s</strong> (${earlyLate})!`
        : `Stopped at <strong>${elapsed.toFixed(2)}s</strong> — <strong>${earlyLate}</strong> from 5.00s!`;

    el.swStartStopBtn.textContent = "▶ START";
    el.swStartStopBtn.classList.remove("btn-crimson");
    el.swStartStopBtn.classList.add("btn-gold");

    sw.attempts.push({ name: label, time: elapsed, absDiff });
    renderStopwatchAttempts();
  }

  function renderStopwatchAttempts() {
    if (sw.attempts.length === 0) {
      el.swAttemptsWrap.classList.add("hidden");
      return;
    }
    el.swAttemptsWrap.classList.remove("hidden");
    const sorted = sw.attempts.slice().sort((a, b) => a.absDiff - b.absDiff);
    const bestDiff = sorted[0].absDiff;

    el.swAttemptsList.innerHTML = sorted
      .map(
        (a, idx) => `
        <div class="attempt-row ${a.absDiff === bestDiff ? "is-best" : ""}">
          <span>${idx === 0 ? "🏆 " : `${idx + 1}. `}${MathUI.escapeHtml(a.name)}</span>
          <span>${a.time.toFixed(2)}s (Δ ${a.absDiff.toFixed(2)}s)</span>
        </div>
      `
      )
      .join("");
  }

  /* ==================== NEW SESSION MODAL (Full Reset to 0) ==================== */

  function openNewSessionModal() {
    if (!gameState) return;
    el.nsCurrentCode.textContent = gameState.roomCode;
    el.nsKeepRoomCode.checked = true;
    el.nsNewCodeField.classList.add("hidden");
    el.nsNewRoomCode.value = Store.generateRoomCode();
    el.nsNotes.value = "";
    el.newSessionModal.classList.remove("hidden");
  }

  async function confirmNewSession() {
    if (!gameState) return;
    const keepCode = el.nsKeepRoomCode.checked;
    const nextRoomCode = keepCode
      ? gameState.roomCode
      : Store.normalizeRoom(el.nsNewRoomCode.value) || Store.generateRoomCode();

    const resetTeams = (gameState.teams || []).map((t) => ({
      id: t.id,
      name: t.name,
      color: t.color,
      score: 0
    }));

    el.confirmNewSessionBtn.disabled = true;
    el.confirmNewSessionBtn.textContent = "Resetting...";

    try {
      const res = await Store.newSession({
        previousSessionId: gameState.sessionId,
        roomCode: nextRoomCode,
        teams: resetTeams,
        notes: el.nsNotes.value.trim() || "New Session",
        archiveNote: "Archived on Start New Session"
      });
      if (!res || !res.ok || !res.state) {
        handleApiError(res, "Could not start new session.");
        return;
      }

      sfx.reset();
      el.newSessionModal.classList.add("hidden");
      el.questionModal.classList.add("hidden");
      activeQ = null;
      sw.attempts = [];
      gameState = res.state;
      localStorage.setItem(LS_HOST_ROOM, gameState.roomCode);

      renderBoard();
      renderSidebarScores();
      updateStripStats();
      localLogs = [];
      pushLocalLog(`🔄 New session started — all 25 questions restored & scores reset to 0!`);
      Store.toast(
        keepCode
          ? `New session started! All questions available & scores reset to 0 (Room ${gameState.roomCode}).`
          : `New session started! New Room Code: ${gameState.roomCode}`,
        "success"
      );
    } catch {
      Store.toast("Failed to reset session on Google Sheets.", "error");
    } finally {
      el.confirmNewSessionBtn.disabled = false;
      el.confirmNewSessionBtn.textContent = "🔄 Archive & Reset Everything to 0";
    }
  }

  /* ==================== SETTINGS & HISTORY MODALS ==================== */

  function openSettingsModal() {
    el.cfgScriptUrl.value = Store.getScriptUrl();
    el.cfgSheetUrl.value = Store.getSheetUrl();
    el.cfgTeacherPin.value = Store.getPin();
    el.cfgTestResult.textContent = "";
    el.settingsModal.classList.remove("hidden");
  }

  async function openHistoryModal() {
    el.historyModal.classList.remove("hidden");
    el.historyContent.innerHTML = `<div class="muted-text" style="padding:18px 0;">Loading results...</div>`;
    try {
      const res = await Store.getHistory();
      if (!res || !res.ok || !Array.isArray(res.history) || res.history.length === 0) {
        lastHistoryRows = [];
        el.historyContent.innerHTML = `<div class="muted-text" style="padding:18px 0;">No saved session results yet. Start a game and play a round!</div>`;
        return;
      }
      lastHistoryRows = res.history;
      el.historyContent.innerHTML = `
        <table class="history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Room</th>
              <th>Status</th>
              <th>Rank</th>
              <th>Team</th>
              <th>Score</th>
              <th>Played</th>
              <th>Label</th>
            </tr>
          </thead>
          <tbody>
            ${res.history
              .map(
                (r) => `
                <tr>
                  <td>${MathUI.escapeHtml(r.date)}</td>
                  <td><strong>${MathUI.escapeHtml(r.roomCode)}</strong></td>
                  <td>${MathUI.escapeHtml(r.status)}</td>
                  <td>#${r.rank}</td>
                  <td>${MathUI.escapeHtml(r.teamName)}</td>
                  <td style="color:var(--gold-300);font-weight:800;">${Store.formatScore(r.finalScore)}</td>
                  <td>${r.questionsPlayed}/25</td>
                  <td>${MathUI.escapeHtml(r.notes)}</td>
                </tr>
              `
              )
              .join("")}
          </tbody>
        </table>
      `;
    } catch {
      el.historyContent.innerHTML = `<div class="muted-text" style="color:#fca5a5;padding:18px 0;">Failed to load results from Google Sheets.</div>`;
    }
  }

  function exportHistoryCsv() {
    if (!lastHistoryRows.length) {
      Store.toast("No results to export yet.", "warn");
      return;
    }
    const headers = ["SessionID", "Date", "Room", "Status", "Rank", "Team", "Score", "QuestionsPlayed", "Notes"];
    const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.join(",")];
    lastHistoryRows.forEach((r) => {
      lines.push(
        [r.sessionId, r.date, r.roomCode, r.status, r.rank, r.teamName, r.finalScore, r.questionsPlayed, r.notes]
          .map(csvCell)
          .join(",")
      );
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `reindeer-games-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  /* ==================== EVENT WIRING ==================== */

  el.randomCodeBtn.addEventListener("click", () => {
    el.setupRoomCode.value = Store.generateRoomCode();
  });

  el.setupAddTeamBtn.addEventListener("click", () => {
    if (setupTeams.length >= 6) return;
    const idx = setupTeams.length;
    setupTeams.push({
      id: `team-${Date.now()}-${idx}`,
      name: `Team ${idx + 1}`,
      color: Config.TEAM_COLORS[idx % Config.TEAM_COLORS.length],
      score: 0
    });
    renderSetupTeams();
  });

  el.startGameBtn.addEventListener("click", startGame);

  el.copyStudentLinkBtn.addEventListener("click", async () => {
    if (!gameState) return;
    const baseUrl = window.location.href.replace(/teacher\.html.*$/i, "index.html");
    const joinUrl = `${baseUrl}?room=${encodeURIComponent(gameState.roomCode)}`;
    try {
      await navigator.clipboard.writeText(joinUrl);
      Store.toast(`Copied student link: ${joinUrl}`, "success");
    } catch {
      prompt("Copy this link for students:", joinUrl);
    }
  });

  el.refreshLogBtn.addEventListener("click", loadLogsFromServer);

  // Challenge Modal Controls
  el.modeBonusBtn.addEventListener("click", async () => {
    if (!gameState) return;
    const res = await Store.updateState({ roomCode: gameState.roomCode, challengeMode: "bonus" });
    if (res && res.ok) {
      gameState = res.state;
      syncChallengeModeButtons();
    }
  });

  el.modeFaceoffBtn.addEventListener("click", async () => {
    if (!gameState) return;
    const res = await Store.updateState({ roomCode: gameState.roomCode, challengeMode: "faceoff" });
    if (res && res.ok) {
      gameState = res.state;
      syncChallengeModeButtons();
    }
  });

  el.challengeBonusInput.addEventListener("input", renderModalAwardGrids);

  el.proceedToQuestionBtn.addEventListener("click", async () => {
    if (!gameState || !activeQ) return;
    const res = await Store.updateState({
      roomCode: gameState.roomCode,
      challengeActive: false,
      challengePhase: "after"
    });
    if (res && res.ok) {
      gameState = res.state;
      showMathQuestionView(activeQ);
      renderModalAwardGrids();
    } else {
      handleApiError(res, "Could not switch to question view.");
    }
  });

  el.openChallengeFromQBtn.addEventListener("click", async () => {
    if (!gameState || !activeQ || !activeQ.challenge) return;
    sfx.challenge();
    const res = await Store.updateState({
      roomCode: gameState.roomCode,
      challengeActive: true
    });
    if (res && res.ok) {
      gameState = res.state;
      showChallengeView(activeQ);
      renderModalAwardGrids();
    }
  });

  el.challengeBackToBoardBtn.addEventListener("click", () => returnToBoard(true));

  // Stopwatch events
  el.swStartStopBtn.addEventListener("click", () => {
    if (sw.running) stopStopwatch();
    else startStopwatch();
  });
  el.swResetBtn.addEventListener("click", () => resetStopwatch(true));
  el.swClearAttemptsBtn.addEventListener("click", () => {
    sw.attempts = [];
    renderStopwatchAttempts();
  });

  // Spacebar shortcut for the blind stopwatch when Challenge modal is open
  document.addEventListener("keydown", (e) => {
    if (e.code !== "Space") return;
    if (el.questionModal.classList.contains("hidden")) return;
    if (el.stopwatchPanel.classList.contains("hidden")) return;
    if (el.mChallengeSection.classList.contains("hidden")) return;
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    e.preventDefault();
    if (sw.running) stopStopwatch();
    else startStopwatch();
  });

  // Local projector-safe preview toggle (does NOT push to students)
  el.togglePreviewBtn.addEventListener("click", () => {
    teacherPreviewShown = !teacherPreviewShown;
    syncRevealUi();
    if (teacherPreviewShown) MathUI.render(el.mAnswerBody);
  });

  // Local projector-safe student responses toggle
  el.toggleResponsesBtn.addEventListener("click", () => {
    responsesResultsShown = !responsesResultsShown;
    renderResponsesPanel();
  });

  // Question Modal Controls
  el.revealAnswerBtn.addEventListener("click", async () => {
    if (!gameState || !activeQ) return;
    const nextVal = !gameState.answerRevealed;
    if (nextVal) sfx.reveal();
    else teacherPreviewShown = false; // return to projector-safe hidden state when hiding from class
    const res = await Store.updateState({
      roomCode: gameState.roomCode,
      answerRevealed: nextVal,
      event: {
        type: nextVal ? "ANSWER_REVEALED" : "ANSWER_HIDDEN",
        category: activeQ.categoryTitle,
        points: activeQ.points,
        questionId: activeQ.id,
        text: `${nextVal ? "Revealed" : "Hid"} answer: ${activeQ.categoryTitle} ${activeQ.points}`
      }
    });
    if (res && res.ok) {
      gameState = res.state;
      showMathQuestionView(activeQ); // updates revealDiagram if present
      pushLocalLog(`${nextVal ? "Revealed" : "Hid"} answer: ${activeQ.categoryTitle} ${activeQ.points}`);
    } else {
      handleApiError(res, "Could not toggle answer reveal.");
    }
  });

  el.repushBtn.addEventListener("click", async () => {
    if (!gameState || !activeQ) return;
    const res = await Store.updateState({
      roomCode: gameState.roomCode,
      activeQuestionId: activeQ.id,
      challengeActive: false
    });
    if (res && res.ok) {
      gameState = res.state;
      Store.toast("Question re-pushed to student screens!", "success");
    }
  });

  el.backToBoardBtn.addEventListener("click", () => returnToBoard(true));
  el.closeKeepUnusedBtn.addEventListener("click", () => returnToBoard(false));

  // New Session Modal
  el.newSessionBtn.addEventListener("click", openNewSessionModal);
  el.closeNewSessionModal.addEventListener("click", () => el.newSessionModal.classList.add("hidden"));
  el.cancelNewSessionBtn.addEventListener("click", () => el.newSessionModal.classList.add("hidden"));
  el.nsKeepRoomCode.addEventListener("change", () => {
    el.nsNewCodeField.classList.toggle("hidden", el.nsKeepRoomCode.checked);
  });
  el.nsRandomCodeBtn.addEventListener("click", () => {
    el.nsNewRoomCode.value = Store.generateRoomCode();
  });
  el.confirmNewSessionBtn.addEventListener("click", confirmNewSession);

  // Edit Teams Modal
  el.editTeamsBtn.addEventListener("click", () => {
    if (!gameState) return;
    modalDraftTeams = gameState.teams.map((t) => Object.assign({}, t));
    renderModalDraftTeams();
    el.editTeamsModal.classList.remove("hidden");
  });
  el.modalAddTeamBtn.addEventListener("click", () => {
    if (modalDraftTeams.length >= 6) return;
    const idx = modalDraftTeams.length;
    modalDraftTeams.push({
      id: `team-${Date.now()}-${idx}`,
      name: `Team ${idx + 1}`,
      color: Config.TEAM_COLORS[idx % Config.TEAM_COLORS.length],
      score: 0
    });
    renderModalDraftTeams();
  });
  el.closeEditTeamsModal.addEventListener("click", () => el.editTeamsModal.classList.add("hidden"));
  el.cancelEditTeamsBtn.addEventListener("click", () => el.editTeamsModal.classList.add("hidden"));
  el.saveTeamsBtn.addEventListener("click", async () => {
    if (!gameState) return;
    const clean = modalDraftTeams.map((t, idx) => ({
      id: t.id,
      name: String(t.name || `Team ${idx + 1}`).trim() || `Team ${idx + 1}`,
      color: t.color,
      score: Number(t.score) || 0
    }));
    const res = await Store.updateState({
      roomCode: gameState.roomCode,
      teams: clean,
      event: { type: "TEAMS_UPDATED", text: `Updated teams (${clean.map((t) => t.name).join(", ")})` }
    });
    if (res && res.ok) {
      gameState = res.state;
      renderSidebarScores();
      renderModalAwardGrids();
      el.editTeamsModal.classList.add("hidden");
      Store.toast("Teams updated!", "success");
    } else {
      handleApiError(res, "Could not save teams.");
    }
  });

  // Settings Modal
  el.settingsBtn.addEventListener("click", openSettingsModal);
  el.demoOpenSettingsBtn.addEventListener("click", openSettingsModal);
  el.closeSettingsModal.addEventListener("click", () => el.settingsModal.classList.add("hidden"));
  el.cfgTestBtn.addEventListener("click", async () => {
    const url = el.cfgScriptUrl.value.trim();
    if (!url) {
      el.cfgTestResult.textContent = "Paste your Web App URL first (ending in /exec).";
      el.cfgTestResult.style.color = "#fcd34d";
      return;
    }
    el.cfgTestResult.textContent = "Testing connection...";
    el.cfgTestResult.style.color = "var(--snow)";
    try {
      const res = await fetch(`${url}?action=ping&_ts=${Date.now()}`, { redirect: "follow" });
      const json = await res.json();
      if (json && json.ok) {
        el.cfgTestResult.textContent = `✅ Connected to "${json.sheetName}"!${json.pinRequired ? " (Teacher PIN enabled)" : ""}`;
        el.cfgTestResult.style.color = "#4ade80";
        if (json.sheetUrl && !el.cfgSheetUrl.value.trim()) el.cfgSheetUrl.value = json.sheetUrl;
      } else {
        el.cfgTestResult.textContent = "⚠️ Reached URL, but unexpected response.";
        el.cfgTestResult.style.color = "#fca5a5";
      }
    } catch {
      el.cfgTestResult.textContent = "❌ Could not connect. Make sure deployment access is set to 'Anyone'.";
      el.cfgTestResult.style.color = "#fca5a5";
    }
  });
  el.cfgClearBtn.addEventListener("click", () => {
    Store.setOverrides({ scriptUrl: "", sheetUrl: "", pin: "" });
    el.cfgScriptUrl.value = "";
    el.cfgSheetUrl.value = "";
    el.cfgTeacherPin.value = "";
    el.settingsModal.classList.add("hidden");
    refreshConnectionBadge();
    Store.toast("Switched to Local Demo Mode.", "info");
  });
  el.cfgSaveBtn.addEventListener("click", () => {
    Store.setOverrides({
      scriptUrl: el.cfgScriptUrl.value.trim(),
      sheetUrl: el.cfgSheetUrl.value.trim(),
      pin: el.cfgTeacherPin.value.trim()
    });
    el.settingsModal.classList.add("hidden");
    refreshConnectionBadge();
    Store.toast("Connection settings saved!", "success");
  });

  // History Modal
  el.historyBtn.addEventListener("click", openHistoryModal);
  el.closeHistoryModal.addEventListener("click", () => el.historyModal.classList.add("hidden"));
  el.exportCsvBtn.addEventListener("click", exportHistoryCsv);

  // Close secondary modals when clicking backdrop
  [el.newSessionModal, el.editTeamsModal, el.settingsModal, el.historyModal].forEach((m) => {
    m.addEventListener("click", (e) => {
      if (e.target === m) m.classList.add("hidden");
    });
  });

  /* ==================== INIT ==================== */

  (async function init() {
    renderSetupPresets();
    renderSetupTeams();
    await refreshConnectionBadge();

    // Check if there is a previous room saved in this browser to offer quick Resume
    const lastRoom = Store.normalizeRoom(localStorage.getItem(LS_HOST_ROOM) || "");
    if (lastRoom) {
      el.setupRoomCode.value = lastRoom;
      try {
        const res = await Store.getState(lastRoom);
        if (res && res.ok && res.state && res.state.status === "ACTIVE") {
          el.resumeGameBtn.classList.remove("hidden");
          el.resumeGameBtn.textContent = `↩ Resume Room ${lastRoom} (${(res.state.usedIds || []).length}/25 played)`;
          el.resumeGameBtn.onclick = () => enterDashboard(res.state);
        }
      } catch {}
    }
  })();
})();
