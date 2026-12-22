/**
 * Reindeer Games: Student Screen Controller (index.html)
 */
(function () {
  const Store = window.ReindeerStore;
  const Data = window.REINDEER_DATA;
  const MathUI = window.ReindeerMath;

  const LS_STUDENT = "rg_geom_student_session_v1";

  const el = {
    snowToggleBtn: document.getElementById("snowToggleBtn"),
    connPill: document.getElementById("connPill"),
    connText: document.getElementById("connText"),
    studentRoomBadge: document.getElementById("studentRoomBadge"),
    studentRoomCodeText: document.getElementById("studentRoomCodeText"),
    studentDemoNotice: document.getElementById("studentDemoNotice"),

    joinScreen: document.getElementById("joinScreen"),
    joinForm: document.getElementById("joinForm"),
    roomCodeInput: document.getElementById("roomCodeInput"),
    studentNameInput: document.getElementById("studentNameInput"),
    teamSelectField: document.getElementById("teamSelectField"),
    teamSelect: document.getElementById("teamSelect"),
    joinBtn: document.getElementById("joinBtn"),
    joinError: document.getElementById("joinError"),

    liveView: document.getElementById("liveView"),
    lobbyPanel: document.getElementById("lobbyPanel"),
    lobbyStatusText: document.getElementById("lobbyStatusText"),
    lobbyGreeting: document.getElementById("lobbyGreeting"),
    lobbySubText: document.getElementById("lobbySubText"),
    studentScoreboard: document.getElementById("studentScoreboard"),
    progressLabel: document.getElementById("progressLabel"),
    progressFill: document.getElementById("progressFill"),
    changeTeamBtn: document.getElementById("changeTeamBtn"),
    leaveRoomBtn: document.getElementById("leaveRoomBtn"),

    challengePanel: document.getElementById("challengePanel"),
    sChallengeEyebrow: document.getElementById("sChallengeEyebrow"),
    sChallengeIcon: document.getElementById("sChallengeIcon"),
    sChallengeTitle: document.getElementById("sChallengeTitle"),
    sChallengeRule: document.getElementById("sChallengeRule"),
    sChallengeModeText: document.getElementById("sChallengeModeText"),

    questionPanel: document.getElementById("questionPanel"),
    sCategoryPill: document.getElementById("sCategoryPill"),
    sChallengePill: document.getElementById("sChallengePill"),
    sPointsPill: document.getElementById("sPointsPill"),
    sQuestionText: document.getElementById("sQuestionText"),
    sQuestionMedia: document.getElementById("sQuestionMedia"),
    sResponseForm: document.getElementById("sResponseForm"),
    sResponseInput: document.getElementById("sResponseInput"),
    sSubmitResponseBtn: document.getElementById("sSubmitResponseBtn"),
    sResponseStatus: document.getElementById("sResponseStatus"),
    sAnswerBox: document.getElementById("sAnswerBox"),
    sAnswerMain: document.getElementById("sAnswerMain"),
    sAnswerSolution: document.getElementById("sAnswerSolution"),

    miniScoreStrip: document.getElementById("miniScoreStrip"),
    miniScoreRow: document.getElementById("miniScoreRow")
  };

  let currentRoom = "";
  let studentName = "";
  let selectedTeamName = "";
  let lastSessionId = "";
  let lastVersion = -1;
  let lastState = null;
  let lastQuestionKey = "";
  let submittedAnswers = {}; // keyed by `${sessionId}__${questionId}`
  let pollTimer = null;
  let isPolling = false;

  Store.initSnow(el.snowToggleBtn);

  function setConnStatus(label, kind) {
    el.connText.textContent = label;
    el.connPill.classList.remove("is-live", "is-error");
    if (kind === "live") el.connPill.classList.add("is-live");
    if (kind === "error") el.connPill.classList.add("is-error");
  }

  function saveStudentMeta() {
    localStorage.setItem(
      LS_STUDENT,
      JSON.stringify({ roomCode: currentRoom, studentName, teamName: selectedTeamName })
    );
  }

  function loadStudentMeta() {
    try {
      return JSON.parse(localStorage.getItem(LS_STUDENT) || "null");
    } catch {
      return null;
    }
  }

  function clearStudentMeta() {
    localStorage.removeItem(LS_STUDENT);
  }

  function populateTeamDropdown(teams) {
    const prev = el.teamSelect.value || selectedTeamName;
    el.teamSelect.innerHTML = `<option value="">Spectator / Whole Class</option>`;
    (teams || []).forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.name;
      opt.textContent = t.name;
      el.teamSelect.appendChild(opt);
    });
    if (prev && teams.some((t) => t.name === prev)) {
      el.teamSelect.value = prev;
    }
    el.teamSelectField.classList.remove("hidden");
  }

  function renderScoreboard(state) {
    const teams = state.teams || [];
    const maxScore = Math.max(0, ...teams.map((t) => Number(t.score) || 0));
    const hasLead = maxScore > 0;

    el.studentScoreboard.innerHTML = teams
      .map((t) => {
        const isLeader = hasLead && Number(t.score) === maxScore;
        const isMine = selectedTeamName && t.name === selectedTeamName;
        return `
          <div class="student-team-tile ${isLeader ? "is-leader" : ""} ${isMine ? "is-mine" : ""}"
               style="border-top-color: ${MathUI.escapeHtml(t.color || "#F59E0B")};">
            <div class="student-team-name">
              ${isLeader ? "👑 " : ""}${MathUI.escapeHtml(t.name)}
              ${isMine ? '<div style="font-size:0.72rem;color:var(--gold-300);margin-top:2px;">Your Team</div>' : ""}
            </div>
            <div class="student-team-score">${Store.formatScore(t.score)}</div>
          </div>
        `;
      })
      .join("");

    // Compact strip beneath live questions
    el.miniScoreRow.innerHTML = teams
      .map((t) => {
        const isMine = selectedTeamName && t.name === selectedTeamName;
        return `
          <div style="display:flex;align-items:center;gap:7px;font-weight:${isMine ? "800" : "700"};font-size:0.9rem;">
            <span style="width:10px;height:10px;border-radius:50%;background:${MathUI.escapeHtml(t.color || "#F59E0B")};display:inline-block;"></span>
            <span>${MathUI.escapeHtml(t.name)}:</span>
            <span style="color:var(--gold-300);font-family:var(--font-display);font-size:1.05rem;">${Store.formatScore(t.score)}</span>
          </div>
        `;
      })
      .join("");

    const usedCount = (state.usedIds || []).length;
    const total = Data.questions.length;
    el.progressLabel.textContent = `${usedCount} / ${total}`;
    el.progressFill.style.width = `${Math.min(100, (usedCount / total) * 100)}%`;
  }

  function renderState(state) {
    // Detect teacher starting a brand new session!
    if (lastSessionId && state.sessionId !== lastSessionId) {
      Store.toast("🎄 New session started! Scores reset & all 25 questions are back!", "warn");
    }
    lastSessionId = state.sessionId;
    lastVersion = state.version;
    lastState = state;

    el.studentRoomBadge.classList.remove("hidden");
    el.studentRoomCodeText.textContent = state.roomCode;
    el.joinScreen.classList.add("hidden");
    el.liveView.classList.remove("hidden");

    const greetingName = studentName ? `, ${studentName}` : "";
    el.lobbyGreeting.textContent = `Welcome${greetingName}!`;
    el.lobbySubText.textContent = selectedTeamName
      ? `Playing for ${selectedTeamName}. Watch this screen for live questions!`
      : "Questions appear here automatically as soon as your teacher clicks a tile.";

    if (state.status === "ENDED") {
      el.lobbyStatusText.textContent = "Game Over — Final Scores!";
    } else if ((state.usedIds || []).length >= Data.questions.length) {
      el.lobbyStatusText.textContent = "All 25 Questions Complete!";
    } else {
      el.lobbyStatusText.textContent = "Waiting for Teacher to Pick a Question...";
    }

    renderScoreboard(state);

    const activeQ = state.activeQuestionId ? Data.getQuestionById(state.activeQuestionId) : null;

    // No active question → show waiting lobby & scoreboard
    if (!activeQ) {
      el.lobbyPanel.classList.remove("hidden");
      el.challengePanel.classList.add("hidden");
      el.questionPanel.classList.add("hidden");
      el.miniScoreStrip.classList.add("hidden");
      return;
    }

    el.lobbyPanel.classList.add("hidden");
    el.miniScoreStrip.classList.remove("hidden");

    // Reindeer Games Challenge Splash Mode
    if (state.challengeActive && activeQ.challenge) {
      el.challengePanel.classList.remove("hidden");
      el.questionPanel.classList.add("hidden");

      el.sChallengeEyebrow.textContent = "🦌 REINDEER GAMES CHALLENGE!";
      el.sChallengeIcon.textContent = activeQ.challenge.icon || "🎄";
      el.sChallengeTitle.textContent = activeQ.challenge.title;
      el.sChallengeRule.innerHTML = activeQ.challenge.rule;
      el.sChallengeModeText.textContent =
        state.challengeMode === "faceoff"
          ? "⚔️ Head-to-Head Face-Off!"
          : "⭐ Bonus Points Challenge!";
      return;
    }

    // Regular question view (or challenge question after splash)
    el.challengePanel.classList.add("hidden");
    el.questionPanel.classList.remove("hidden");

    el.sCategoryPill.textContent = activeQ.categoryTitle;
    el.sPointsPill.textContent = `${activeQ.points} pts`;
    el.sChallengePill.classList.toggle("hidden", !activeQ.challenge);
    if (activeQ.challenge) {
      el.sChallengePill.textContent = `${activeQ.challenge.icon} ${activeQ.challenge.title}`;
    }

    el.sQuestionText.innerHTML = activeQ.question;

    // Diagram SVG
    let mediaHtml = "";
    if (activeQ.diagram) mediaHtml += MathUI.buildDiagramSvg(activeQ.diagram);
    el.sQuestionMedia.innerHTML = mediaHtml;

    // Student Response Input state for this question
    const qKey = `${state.sessionId}__${activeQ.id}`;
    const savedResp = submittedAnswers[qKey] || null;
    if (qKey !== lastQuestionKey) {
      lastQuestionKey = qKey;
      el.sResponseInput.value = savedResp ? savedResp.text : "";
    }
    el.sResponseInput.disabled = !!state.answerRevealed;
    el.sSubmitResponseBtn.disabled = !!state.answerRevealed;

    if (state.answerRevealed) {
      if (savedResp) {
        el.sResponseStatus.innerHTML = savedResp.isCorrect
          ? `<span style="color:#15803d;font-weight:800;">🎉 Your answer (${MathUI.escapeHtml(savedResp.text)}) is Correct!</span>`
          : `<span style="color:#b91c1c;font-weight:800;">📝 You submitted: ${MathUI.escapeHtml(savedResp.text)}</span>`;
      } else {
        el.sResponseStatus.textContent = "Answer revealed by teacher.";
      }
    } else if (savedResp) {
      el.sResponseStatus.innerHTML = `<span style="color:#0f291e;font-weight:700;">✅ Submitted: <strong>${MathUI.escapeHtml(savedResp.text)}</strong> (you can edit &amp; resubmit until revealed)</span>`;
    } else {
      el.sResponseStatus.innerHTML = `Tip: For square roots, you can type <code>sqrt</code> (example: <code>4sqrt(3)</code>).`;
    }

    // Strictly hide Answer & Solution until teacher reveals!
    if (state.answerRevealed) {
      el.sAnswerBox.classList.remove("hidden");
      el.sAnswerMain.innerHTML = activeQ.answer;
      el.sAnswerSolution.innerHTML = activeQ.solution;
    } else {
      el.sAnswerBox.classList.add("hidden");
      el.sAnswerMain.innerHTML = "";
      el.sAnswerSolution.innerHTML = "";
    }

    MathUI.render(el.questionPanel);
  }

  async function pollOnce() {
    if (!currentRoom || isPolling) return;
    isPolling = true;
    try {
      const res = await Store.getState(currentRoom);
      if (res && res.ok && res.state) {
        setConnStatus(Store.isLiveMode() ? "Live · Synced" : "Demo · Local", "live");
        const st = res.state;
        if (st.sessionId !== lastSessionId || st.version !== lastVersion) {
          renderState(st);
        }
      } else if (res && res.error === "NOT_FOUND") {
        setConnStatus("Room not found", "error");
      }
    } catch (err) {
      setConnStatus("Reconnecting...", "error");
    } finally {
      isPolling = false;
    }
  }

  function startPolling() {
    stopPolling();
    const intervalMs = (window.REINDEER_CONFIG && window.REINDEER_CONFIG.STUDENT_POLL_MS) || 2200;
    if (Store.isLiveMode()) {
      pollTimer = setInterval(pollOnce, intervalMs);
    }
    // Always keep BroadcastChannel instant sync active for same-browser tabs
    if (Store.channel) {
      Store.channel.onmessage = (evt) => {
        if (
          evt.data &&
          evt.data.type === "STATE_UPDATE" &&
          Store.normalizeRoom(evt.data.roomCode) === currentRoom
        ) {
          renderState(evt.data.state);
        }
      };
    }
    window.addEventListener("storage", onStorageSync);
  }

  function onStorageSync(e) {
    if (e.key === "rg_geom_jeopardy_local_rooms" && currentRoom && !Store.isLiveMode()) {
      pollOnce();
    }
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    window.removeEventListener("storage", onStorageSync);
  }

  async function enterRoom(roomCode, name, teamName, logJoin) {
    const code = Store.normalizeRoom(roomCode);
    el.joinError.classList.add("hidden");
    el.joinBtn.disabled = true;
    el.joinBtn.textContent = "Joining...";

    try {
      const check = await Store.getState(code);
      if (!check || !check.ok || !check.state) {
        el.joinError.textContent =
          (check && check.message) || `Room "${code}" not found. Check the code with your teacher.`;
        el.joinError.classList.remove("hidden");
        return;
      }

      // If team dropdown wasn't populated yet and student didn't pick one, show teams nicely
      if (logJoin && el.teamSelectField.classList.contains("hidden") && check.state.teams) {
        populateTeamDropdown(check.state.teams);
      }

      currentRoom = code;
      studentName = String(name || "").trim();
      selectedTeamName = String(teamName || el.teamSelect.value || "").trim();
      saveStudentMeta();

      if (logJoin) {
        Store.studentJoin({
          roomCode: currentRoom,
          studentName: studentName || "Elf Student",
          teamName: selectedTeamName || "Spectator"
        }).catch(() => {});
      }

      lastSessionId = "";
      lastVersion = -1;
      setConnStatus(Store.isLiveMode() ? "Live · Synced" : "Demo · Local", "live");
      renderState(check.state);
      startPolling();
    } catch (err) {
      el.joinError.textContent = "Could not reach the game server. Please try again in a moment.";
      el.joinError.classList.remove("hidden");
      setConnStatus("Connection error", "error");
    } finally {
      el.joinBtn.disabled = false;
      el.joinBtn.textContent = "🎅 Enter North Pole Lobby";
    }
  }

  // Preview available teams as soon as a valid 4-char room code is typed
  let lookupTimeout = null;
  el.roomCodeInput.addEventListener("input", () => {
    const code = Store.normalizeRoom(el.roomCodeInput.value);
    el.roomCodeInput.value = code;
    clearTimeout(lookupTimeout);
    if (code.length >= 4) {
      lookupTimeout = setTimeout(async () => {
        try {
          const res = await Store.getState(code);
          if (res && res.ok && res.state && res.state.teams) {
            populateTeamDropdown(res.state.teams);
          }
        } catch {}
      }, 300);
    }
  });

  el.joinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    enterRoom(el.roomCodeInput.value, el.studentNameInput.value, el.teamSelect.value, true);
  });

  el.sResponseForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!lastState || !lastState.activeQuestionId || lastState.answerRevealed) return;
    const text = el.sResponseInput.value.trim();
    if (!text) return;

    const qId = lastState.activeQuestionId;
    const isCorrect = Data.checkAnswer(qId, text);
    const qKey = `${lastState.sessionId}__${qId}`;

    el.sSubmitResponseBtn.disabled = true;
    el.sSubmitResponseBtn.textContent = "Sending...";
    try {
      const res = await Store.submitResponse({
        roomCode: currentRoom,
        sessionId: lastState.sessionId,
        questionId: qId,
        studentName: studentName || "Elf Student",
        teamName: selectedTeamName || "Spectator",
        responseText: text,
        isCorrect
      });
      if (res && res.ok) {
        submittedAnswers[qKey] = { text, isCorrect };
        el.sResponseStatus.innerHTML = `<span style="color:#0f291e;font-weight:700;">✅ Submitted: <strong>${MathUI.escapeHtml(text)}</strong> (you can edit &amp; resubmit until revealed)</span>`;
        Store.toast("Answer submitted!", "success");
      } else {
        Store.toast((res && res.message) || "Could not submit answer.", "error");
      }
    } catch {
      Store.toast("Network error submitting answer.", "error");
    } finally {
      el.sSubmitResponseBtn.disabled = !!(lastState && lastState.answerRevealed);
      el.sSubmitResponseBtn.textContent = "Submit";
    }
  });

  el.leaveRoomBtn.addEventListener("click", () => {
    stopPolling();
    currentRoom = "";
    lastSessionId = "";
    lastVersion = -1;
    clearStudentMeta();
    el.liveView.classList.add("hidden");
    el.joinScreen.classList.remove("hidden");
    el.studentRoomBadge.classList.add("hidden");
    setConnStatus(Store.isLiveMode() ? "Live ready" : "Demo · Local", Store.isLiveMode() ? "live" : "");
  });

  el.changeTeamBtn.addEventListener("click", () => {
    if (!lastState || !lastState.teams) return;
    stopPolling();
    el.liveView.classList.add("hidden");
    el.joinScreen.classList.remove("hidden");
    el.roomCodeInput.value = currentRoom;
    el.studentNameInput.value = studentName;
    populateTeamDropdown(lastState.teams);
    el.teamSelect.value = selectedTeamName;
  });

  // Initialize connection pill & check URL ?room=CODE param or saved session
  (async function init() {
    if (!Store.isLiveMode()) {
      el.studentDemoNotice.classList.remove("hidden");
      setConnStatus("Demo · Local", "");
    } else {
      setConnStatus("Google Sheets Live", "live");
    }

    const params = new URLSearchParams(window.location.search);
    const urlRoom = Store.normalizeRoom(params.get("room") || "");
    const saved = loadStudentMeta();

    if (urlRoom) {
      el.roomCodeInput.value = urlRoom;
      try {
        const res = await Store.getState(urlRoom);
        if (res && res.ok && res.state) populateTeamDropdown(res.state.teams);
      } catch {}
    } else if (saved && saved.roomCode) {
      el.roomCodeInput.value = saved.roomCode;
      el.studentNameInput.value = saved.studentName || "";
      selectedTeamName = saved.teamName || "";
      // Auto-rejoin if that room is still active
      enterRoom(saved.roomCode, saved.studentName, saved.teamName, false);
    }
  })();
})();
