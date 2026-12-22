/**
 * Reindeer Games: Christmas Geometry Jeopardy
 * Google Apps Script Backend (Code.gs)
 *
 * How to deploy:
 * 1. Create a new Google Sheet in your Google Drive (e.g. "Reindeer Games Results").
 * 2. Click Extensions -> Apps Script.
 * 3. Replace the contents of Code.gs with this file and Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Description: Reindeer Games API v1
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Authorize when prompted, copy the Web App URL (ends in /exec),
 *    and paste it into config.js -> APPS_SCRIPT_URL.
 *
 * Optional Security:
 *   To require a PIN for teacher actions, go to Project Settings ->
 *   Script Properties and add:  TEACHER_PIN = yoursecretpin
 */

var SHEET_TABS = {
  SESSIONS: "Sessions",
  TEAMS: "Teams",
  LOG: "GameLog",
  RESULTS: "Results",
  PARTICIPANTS: "Participants",
  RESPONSES: "Responses"
};

var CACHE_TTL_SECONDS = 21600; // 6 hours

/**
 * Adds a handy menu directly inside your Google Sheet.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🎄 Reindeer Games")
    .addItem("Initialize / Repair Tabs", "setupSheets")
    .addItem("Clear Live State Cache", "clearAllRoomCaches")
    .addItem("Show Active Sessions", "showActiveSessionsDialog")
    .addToUi();
}

/**
 * Creates and formats all required tabs if they do not exist.
 */
function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureTab_(ss, SHEET_TABS.SESSIONS, [
    "sessionId",
    "roomCode",
    "status",
    "startedAt",
    "endedAt",
    "updatedAt",
    "version",
    "activeQuestionId",
    "answerRevealed",
    "challengeActive",
    "challengeMode",
    "challengePhase",
    "usedIdsJson",
    "teamsJson",
    "questionsPlayed",
    "winnerName",
    "winnerScore",
    "notes"
  ], "#0F291E");

  ensureTab_(ss, SHEET_TABS.TEAMS, [
    "sessionId",
    "roomCode",
    "teamId",
    "teamName",
    "color",
    "score",
    "updatedAt"
  ], "#166534");

  ensureTab_(ss, SHEET_TABS.LOG, [
    "timestamp",
    "sessionId",
    "roomCode",
    "eventType",
    "category",
    "points",
    "questionId",
    "teamName",
    "delta",
    "newScore",
    "details"
  ], "#991B1B");

  ensureTab_(ss, SHEET_TABS.RESULTS, [
    "sessionId",
    "roomCode",
    "date",
    "status",
    "rank",
    "teamName",
    "finalScore",
    "questionsPlayed",
    "notes"
  ], "#B45309");

  ensureTab_(ss, SHEET_TABS.PARTICIPANTS, [
    "timestamp",
    "sessionId",
    "roomCode",
    "studentName",
    "teamName"
  ], "#1E3A8A");

  ensureTab_(ss, SHEET_TABS.RESPONSES, [
    "timestamp",
    "sessionId",
    "roomCode",
    "questionId",
    "studentName",
    "teamName",
    "responseText",
    "isCorrect"
  ], "#7C2D12");

  return { ok: true, message: "All tabs initialized." };
}

function ensureTab_(ss, name, headers, headerColor) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setBackground(headerColor)
      .setFontColor("#F8FAFC")
      .setFontWeight("bold");
    sheet.setFrozenRows(1);
    for (var i = 1; i <= headers.length; i++) {
      sheet.autoResizeColumn(i);
    }
  }
  return sheet;
}

function clearAllRoomCaches() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_TABS.SESSIONS);
  var cache = CacheService.getScriptCache();
  if (sheet && sheet.getLastRow() > 1) {
    var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
    var keys = [];
    for (var i = 0; i < rows.length; i++) {
      var sessionId = String(rows[i][0] || "");
      var code = normalizeRoomCode_(rows[i][1]);
      if (code) {
        keys.push("rg_room_" + code);
        if (sessionId) keys.push("rg_part_" + code + "_" + sessionId);
      }
    }
    if (keys.length > 0) {
      cache.removeAll(keys);
    }
  }
  SpreadsheetApp.getUi().alert("Live room cache cleared. Next poll will reload directly from Google Sheets.");
}

function showActiveSessionsDialog() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_TABS.SESSIONS);
  if (!sheet || sheet.getLastRow() < 2) {
    SpreadsheetApp.getUi().alert("No game sessions recorded yet.");
    return;
  }
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 17).getValues();
  var lines = [];
  for (var i = rows.length - 1; i >= 0 && lines.length < 10; i--) {
    var r = rows[i];
    if (r[2] === "ACTIVE") {
      lines.push("Room: " + r[1] + " | Played: " + r[14] + "/25 | Leader: " + (r[15] || "Tie") + " (" + r[16] + ")");
    }
  }
  var msg = lines.length ? lines.join("\n") : "No ACTIVE sessions right now.";
  SpreadsheetApp.getUi().alert("Active Reindeer Games Sessions:\n\n" + msg);
}

/* ==================== HTTP HANDLERS ==================== */

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || "ping").toLowerCase();

    if (action === "ping") {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      return jsonOut_({
        ok: true,
        app: "Reindeer Games: Christmas Geometry Jeopardy",
        sheetName: ss.getName(),
        sheetUrl: ss.getUrl(),
        pinRequired: !!getTeacherPin_(),
        serverTime: new Date().toISOString()
      });
    }

    if (action === "state") {
      var roomCode = normalizeRoomCode_(params.room);
      if (!roomCode) {
        return jsonOut_({ ok: false, error: "MISSING_ROOM", message: "Room code is required." });
      }
      var state = getRoomState_(roomCode);
      if (!state) {
        return jsonOut_({ ok: false, error: "NOT_FOUND", message: "Room code " + roomCode + " not found." });
      }
      var partCount = getParticipantCount_(roomCode, state.sessionId);
      state.participantCount = partCount;
      return jsonOut_({ ok: true, state: state });
    }

    if (action === "log") {
      var logRoom = normalizeRoomCode_(params.room);
      var limit = Math.min(100, Math.max(5, Number(params.limit) || 30));
      var logs = getRecentLogs_(logRoom, params.sessionId || "", limit);
      return jsonOut_({ ok: true, logs: logs });
    }

    if (action === "participants") {
      var pRoom = normalizeRoomCode_(params.room);
      var pSession = String(params.sessionId || "");
      var participants = getParticipantsList_(pRoom, pSession);
      return jsonOut_({ ok: true, participants: participants, count: participants.length });
    }

    if (action === "history") {
      var history = getResultsHistory_(50);
      return jsonOut_({ ok: true, history: history });
    }

    if (action === "responses") {
      var rRoom = normalizeRoomCode_(params.room);
      var rSession = String(params.sessionId || "");
      var rQid = String(params.questionId || "");
      var responses = getResponsesList_(rRoom, rSession, rQid);
      return jsonOut_({ ok: true, responses: responses });
    }

    return jsonOut_({ ok: false, error: "UNKNOWN_ACTION", message: "Unknown GET action: " + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: "SERVER_ERROR", message: String(err && err.message ? err.message : err) });
  }
}

/**
 * Receives JSON payloads posted with Content-Type: text/plain;charset=utf-8
 * (avoids CORS preflight OPTIONS requests from GitHub Pages).
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var body = JSON.parse(rawBody);
    var action = String(body.action || "");

    // Allow studentJoin and submitResponse with light locking (no teacher PIN required)
    if (action === "studentJoin" || action === "submitResponse") {
      locked = lock.tryLock(10000);
      if (!locked) {
        return jsonOut_({ ok: false, error: "BUSY", message: "Server busy, please retry." });
      }
      return jsonOut_(action === "studentJoin" ? handleStudentJoin_(body) : handleSubmitResponse_(body));
    }

    // Teacher actions check optional PIN if configured in Script Properties
    var requiredPin = getTeacherPin_();
    if (requiredPin && String(body.pin || "") !== requiredPin) {
      return jsonOut_({ ok: false, error: "INVALID_PIN", message: "Invalid Teacher PIN." });
    }

    locked = lock.tryLock(15000);
    if (!locked) {
      return jsonOut_({ ok: false, error: "BUSY", message: "Another update is in progress. Please try again." });
    }

    ensureAllTabsReady_();

    if (action === "verifyPin") {
      return jsonOut_({ ok: true });
    }
    if (action === "createSession") {
      return jsonOut_(handleCreateSession_(body, false));
    }
    if (action === "newSession") {
      return jsonOut_(handleCreateSession_(body, true));
    }
    if (action === "updateState") {
      return jsonOut_(handleUpdateState_(body));
    }
    if (action === "adjustScore") {
      return jsonOut_(handleAdjustScore_(body));
    }
    if (action === "endSession") {
      return jsonOut_(handleEndSession_(body));
    }

    return jsonOut_({ ok: false, error: "UNKNOWN_ACTION", message: "Unknown POST action: " + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: "SERVER_ERROR", message: String(err && err.message ? err.message : err) });
  } finally {
    if (locked) {
      try { lock.releaseLock(); } catch (ignore) {}
    }
  }
}

/* ==================== ACTION HANDLERS ==================== */

function handleCreateSession_(body, archivePrevious) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var nowIso = new Date().toISOString();
  var requestedCode = normalizeRoomCode_(body.roomCode);
  var roomCode = requestedCode || generateRoomCode_();
  var prevSessionId = String(body.previousSessionId || "");
  var note = String(body.notes || (archivePrevious ? "New Session" : "Started Game"));

  // Archive any currently ACTIVE session matching prevSessionId or roomCode
  if (archivePrevious || prevSessionId) {
    archiveActiveSession_(ss, prevSessionId, roomCode, nowIso, body.archiveNote || "Archived for New Session");
  } else {
    // If creating a game on an existing active room code, gracefully archive the old one
    var existing = findLatestSessionRowByRoom_(ss, roomCode);
    if (existing && existing.state.status === "ACTIVE") {
      archiveActiveSession_(ss, existing.state.sessionId, roomCode, nowIso, "Replaced by new session");
    }
  }

  // Always reset all scores to 0 and all used questions to empty!
  var rawTeams = Array.isArray(body.teams) && body.teams.length >= 2 ? body.teams : defaultTeams_();
  var teams = rawTeams.slice(0, 6).map(function (t, idx) {
    return {
      id: String(t.id || ("team-" + (idx + 1))),
      name: String(t.name || ("Team " + (idx + 1))).trim().substring(0, 40),
      color: String(t.color || defaultTeamColor_(idx)),
      score: 0
    };
  });

  var sessionId = "RG-" + Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "UTC", "yyyyMMdd-HHmmss") + "-" + randomDigits_(3);

  var state = {
    sessionId: sessionId,
    roomCode: roomCode,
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
    teams: teams,
    notes: note,
    lastEvent: {
      type: archivePrevious ? "NEW_SESSION" : "SESSION_START",
      text: archivePrevious
        ? "New session started — board & scores reset!"
        : "Game started — join with code " + roomCode,
      at: nowIso
    }
  };

  // Insert session row
  var sessionsSheet = ss.getSheetByName(SHEET_TABS.SESSIONS);
  var winner = computeLeader_(teams);
  sessionsSheet.appendRow([
    state.sessionId,
    state.roomCode,
    state.status,
    state.startedAt,
    state.endedAt,
    state.updatedAt,
    state.version,
    "",
    false,
    false,
    state.challengeMode,
    state.challengePhase,
    JSON.stringify(state.usedIds),
    JSON.stringify(state.teams),
    0,
    winner.name,
    winner.score,
    state.notes
  ]);

  // Write team rows & live Results rows
  syncTeamsSheet_(ss, state);
  syncResultsSheet_(ss, state);

  // Clear cached participants for this room
  cacheParticipants_(roomCode, sessionId, []);

  // Log event
  appendLog_(ss, {
    timestamp: nowIso,
    sessionId: sessionId,
    roomCode: roomCode,
    eventType: archivePrevious ? "NEW_SESSION" : "SESSION_START",
    details: (archivePrevious ? "Reset all 25 questions and scores to 0. " : "") + "Teams: " + teams.map(function (t) { return t.name; }).join(", ")
  });

  // Update cache
  setCachedState_(roomCode, state);

  return { ok: true, state: state, sheetUrl: ss.getUrl() };
}

function handleUpdateState_(body) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var roomCode = normalizeRoomCode_(body.roomCode);
  if (!roomCode) {
    return { ok: false, error: "MISSING_ROOM", message: "Room code required." };
  }

  var rowInfo = findLatestSessionRowByRoom_(ss, roomCode);
  if (!rowInfo) {
    return { ok: false, error: "NOT_FOUND", message: "Room " + roomCode + " not found." };
  }

  var state = rowInfo.state;
  var nowIso = new Date().toISOString();

  if (body.hasOwnProperty("activeQuestionId")) {
    state.activeQuestionId = body.activeQuestionId || null;
  }
  if (body.hasOwnProperty("answerRevealed")) {
    state.answerRevealed = !!body.answerRevealed;
  }
  if (body.hasOwnProperty("challengeActive")) {
    state.challengeActive = !!body.challengeActive;
  }
  if (body.hasOwnProperty("challengeMode")) {
    state.challengeMode = String(body.challengeMode || "bonus");
  }
  if (body.hasOwnProperty("challengePhase")) {
    state.challengePhase = String(body.challengePhase || "before");
  }
  if (Array.isArray(body.usedIds)) {
    state.usedIds = uniqueStrings_(body.usedIds);
  }
  if (Array.isArray(body.teams) && body.teams.length >= 2) {
    state.teams = body.teams.slice(0, 6).map(function (t, idx) {
      return {
        id: String(t.id || ("team-" + (idx + 1))),
        name: String(t.name || ("Team " + (idx + 1))).trim().substring(0, 40),
        color: String(t.color || defaultTeamColor_(idx)),
        score: Number(t.score) || 0
      };
    });
  }
  if (body.hasOwnProperty("notes")) {
    state.notes = String(body.notes || "");
  }

  state.version = (Number(state.version) || 1) + 1;
  state.updatedAt = nowIso;

  if (body.event && typeof body.event === "object") {
    state.lastEvent = {
      type: String(body.event.type || "UPDATE"),
      text: String(body.event.text || ""),
      at: nowIso
    };
    appendLog_(ss, {
      timestamp: nowIso,
      sessionId: state.sessionId,
      roomCode: state.roomCode,
      eventType: String(body.event.type || "UPDATE"),
      category: body.event.category || "",
      points: body.event.points !== undefined ? body.event.points : "",
      questionId: body.event.questionId || state.activeQuestionId || "",
      teamName: body.event.teamName || "",
      delta: body.event.delta !== undefined ? body.event.delta : "",
      newScore: body.event.newScore !== undefined ? body.event.newScore : "",
      details: body.event.details || body.event.text || ""
    });
  }

  writeSessionRow_(ss, rowInfo.rowIndex, state);
  if (Array.isArray(body.teams)) {
    syncTeamsSheet_(ss, state);
    syncResultsSheet_(ss, state);
  } else if (Array.isArray(body.usedIds)) {
    syncResultsSheet_(ss, state);
  }

  setCachedState_(roomCode, state);
  return { ok: true, state: state };
}

function handleAdjustScore_(body) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var roomCode = normalizeRoomCode_(body.roomCode);
  if (!roomCode) {
    return { ok: false, error: "MISSING_ROOM", message: "Room code required." };
  }

  var rowInfo = findLatestSessionRowByRoom_(ss, roomCode);
  if (!rowInfo) {
    return { ok: false, error: "NOT_FOUND", message: "Room " + roomCode + " not found." };
  }

  var state = rowInfo.state;
  var teamId = String(body.teamId || "");
  var targetTeam = null;
  for (var i = 0; i < state.teams.length; i++) {
    if (state.teams[i].id === teamId) {
      targetTeam = state.teams[i];
      break;
    }
  }
  if (!targetTeam) {
    return { ok: false, error: "TEAM_NOT_FOUND", message: "Team not found: " + teamId };
  }

  var oldScore = Number(targetTeam.score) || 0;
  var delta = 0;
  if (body.hasOwnProperty("setScore") && body.setScore !== null && body.setScore !== "") {
    var next = Number(body.setScore);
    if (!isFinite(next)) return { ok: false, error: "INVALID_SCORE", message: "Invalid score." };
    delta = next - oldScore;
    targetTeam.score = Math.round(next);
  } else {
    delta = Number(body.delta) || 0;
    targetTeam.score = Math.round(oldScore + delta);
  }

  var nowIso = new Date().toISOString();
  state.version = (Number(state.version) || 1) + 1;
  state.updatedAt = nowIso;

  var sign = delta >= 0 ? "+" : "";
  var reason = String(body.reason || (delta >= 0 ? "Points awarded" : "Points deducted"));
  state.lastEvent = {
    type: "SCORE",
    text: targetTeam.name + " " + sign + delta + " pts (" + targetTeam.score + ")",
    at: nowIso
  };

  writeSessionRow_(ss, rowInfo.rowIndex, state);
  syncTeamsSheet_(ss, state);
  syncResultsSheet_(ss, state);

  appendLog_(ss, {
    timestamp: nowIso,
    sessionId: state.sessionId,
    roomCode: state.roomCode,
    eventType: String(body.eventType || "SCORE_CHANGE"),
    category: body.category || "",
    points: body.points !== undefined ? body.points : "",
    questionId: body.questionId || state.activeQuestionId || "",
    teamName: targetTeam.name,
    delta: delta,
    newScore: targetTeam.score,
    details: reason
  });

  setCachedState_(roomCode, state);
  return { ok: true, state: state };
}

function handleEndSession_(body) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var roomCode = normalizeRoomCode_(body.roomCode);
  var nowIso = new Date().toISOString();
  archiveActiveSession_(ss, body.sessionId || "", roomCode, nowIso, body.notes || "Ended by teacher");
  var updated = findLatestSessionRowByRoom_(ss, roomCode);
  if (updated) {
    setCachedState_(roomCode, updated.state);
    return { ok: true, state: updated.state };
  }
  return { ok: true };
}

function handleStudentJoin_(body) {
  ensureAllTabsReady_();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var roomCode = normalizeRoomCode_(body.roomCode);
  if (!roomCode) {
    return { ok: false, error: "MISSING_ROOM", message: "Room code required." };
  }
  var state = getRoomState_(roomCode);
  if (!state) {
    return { ok: false, error: "NOT_FOUND", message: "Room " + roomCode + " not found." };
  }

  var studentName = String(body.studentName || "Elf Player").trim().substring(0, 40) || "Elf Player";
  var teamName = String(body.teamName || "Spectator").trim().substring(0, 40) || "Spectator";
  var nowIso = new Date().toISOString();

  var pSheet = ss.getSheetByName(SHEET_TABS.PARTICIPANTS);
  pSheet.appendRow([nowIso, state.sessionId, roomCode, studentName, teamName]);

  // Update cached participant list
  var list = getParticipantsList_(roomCode, state.sessionId);
  var found = false;
  for (var i = 0; i < list.length; i++) {
    if (list[i].studentName.toLowerCase() === studentName.toLowerCase()) {
      list[i].teamName = teamName;
      list[i].timestamp = nowIso;
      found = true;
      break;
    }
  }
  if (!found) {
    list.push({ studentName: studentName, teamName: teamName, timestamp: nowIso });
  }
  cacheParticipants_(roomCode, state.sessionId, list);

  return { ok: true, state: state, count: list.length };
}

function handleSubmitResponse_(body) {
  ensureAllTabsReady_();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var roomCode = normalizeRoomCode_(body.roomCode);
  if (!roomCode) {
    return { ok: false, error: "MISSING_ROOM", message: "Room code required." };
  }
  var state = getRoomState_(roomCode);
  if (!state) {
    return { ok: false, error: "NOT_FOUND", message: "Room " + roomCode + " not found." };
  }

  var questionId = String(body.questionId || state.activeQuestionId || "").trim();
  if (!questionId) {
    return { ok: false, error: "NO_QUESTION", message: "No active question." };
  }

  var studentName = String(body.studentName || "Elf Student").trim().substring(0, 40) || "Elf Student";
  var teamName = String(body.teamName || "Spectator").trim().substring(0, 40) || "Spectator";
  var responseText = String(body.responseText || "").trim().substring(0, 120);
  var isCorrect = !!body.isCorrect;
  var nowIso = new Date().toISOString();

  var rSheet = ss.getSheetByName(SHEET_TABS.RESPONSES);
  rSheet.appendRow([nowIso, state.sessionId, roomCode, questionId, studentName, teamName, responseText, isCorrect]);

  var list = getResponsesList_(roomCode, state.sessionId, questionId);
  var keyName = studentName.toLowerCase();
  var updated = false;
  for (var i = 0; i < list.length; i++) {
    if (list[i].studentName.toLowerCase() === keyName) {
      list[i].teamName = teamName;
      list[i].responseText = responseText;
      list[i].isCorrect = isCorrect;
      list[i].timestamp = nowIso;
      updated = true;
      break;
    }
  }
  if (!updated) {
    list.push({
      studentName: studentName,
      teamName: teamName,
      responseText: responseText,
      isCorrect: isCorrect,
      timestamp: nowIso
    });
  }
  cacheResponses_(roomCode, state.sessionId, questionId, list);
  return { ok: true, responses: list };
}

function cacheResponses_(roomCode, sessionId, questionId, list) {
  try {
    CacheService.getScriptCache().put(
      "rg_resp_" + roomCode + "_" + sessionId + "_" + questionId,
      JSON.stringify(list),
      CACHE_TTL_SECONDS
    );
  } catch (ignore) {}
}

function getResponsesList_(roomCode, sessionId, questionId) {
  if (!roomCode || !sessionId || !questionId) return [];
  var cache = CacheService.getScriptCache();
  var key = "rg_resp_" + roomCode + "_" + sessionId + "_" + questionId;
  var cached = cache.get(key);
  if (cached) {
    try { return JSON.parse(cached); } catch (ignore) {}
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_TABS.RESPONSES);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 8).getValues();
  var byName = {};
  for (var i = 0; i < rows.length; i++) {
    if (
      String(rows[i][1]) === sessionId &&
      normalizeRoomCode_(rows[i][2]) === roomCode &&
      String(rows[i][3]) === questionId
    ) {
      var name = String(rows[i][4] || "Elf Student");
      byName[name.toLowerCase()] = {
        timestamp: String(rows[i][0] || ""),
        studentName: name,
        teamName: String(rows[i][5] || "Spectator"),
        responseText: String(rows[i][6] || ""),
        isCorrect: rows[i][7] === true || String(rows[i][7]).toUpperCase() === "TRUE"
      };
    }
  }
  var list = Object.keys(byName).map(function (k) { return byName[k]; });
  cacheResponses_(roomCode, sessionId, questionId, list);
  return list;
}

/* ==================== SHEET HELPERS ==================== */

function ensureAllTabsReady_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (
    !ss.getSheetByName(SHEET_TABS.SESSIONS) ||
    !ss.getSheetByName(SHEET_TABS.TEAMS) ||
    !ss.getSheetByName(SHEET_TABS.LOG) ||
    !ss.getSheetByName(SHEET_TABS.RESULTS) ||
    !ss.getSheetByName(SHEET_TABS.PARTICIPANTS) ||
    !ss.getSheetByName(SHEET_TABS.RESPONSES)
  ) {
    setupSheets();
  }
}

function getRoomState_(roomCode) {
  var cache = CacheService.getScriptCache();
  var key = "rg_room_" + roomCode;
  var cached = cache.get(key);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (ignore) {}
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rowInfo = findLatestSessionRowByRoom_(ss, roomCode);
  if (!rowInfo) return null;

  setCachedState_(roomCode, rowInfo.state);
  return rowInfo.state;
}

function setCachedState_(roomCode, state) {
  try {
    CacheService.getScriptCache().put(
      "rg_room_" + roomCode,
      JSON.stringify(state),
      CACHE_TTL_SECONDS
    );
  } catch (ignore) {}
}

function findLatestSessionRowByRoom_(ss, roomCode) {
  var sheet = ss.getSheetByName(SHEET_TABS.SESSIONS);
  if (!sheet || sheet.getLastRow() < 2) return null;
  var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 18).getValues();
  for (var i = data.length - 1; i >= 0; i--) {
    if (normalizeRoomCode_(data[i][1]) === roomCode) {
      return { rowIndex: i + 2, state: rowToState_(data[i]) };
    }
  }
  return null;
}

function archiveActiveSession_(ss, sessionId, roomCode, endedAt, note) {
  var sheet = ss.getSheetByName(SHEET_TABS.SESSIONS);
  if (!sheet || sheet.getLastRow() < 2) return;
  var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 18).getValues();
  for (var i = data.length - 1; i >= 0; i--) {
    var rowSessionId = String(data[i][0] || "");
    var rowRoom = normalizeRoomCode_(data[i][1]);
    var rowStatus = String(data[i][2] || "");
    var matches = sessionId ? rowSessionId === sessionId : rowRoom === roomCode;
    if (matches && rowStatus === "ACTIVE") {
      var oldState = rowToState_(data[i]);
      oldState.status = "ENDED";
      oldState.endedAt = endedAt;
      oldState.updatedAt = endedAt;
      oldState.activeQuestionId = null;
      oldState.answerRevealed = false;
      oldState.challengeActive = false;
      if (note) oldState.notes = note;
      writeSessionRow_(ss, i + 2, oldState);
      syncResultsSheet_(ss, oldState);
      appendLog_(ss, {
        timestamp: endedAt,
        sessionId: oldState.sessionId,
        roomCode: oldState.roomCode,
        eventType: "SESSION_ENDED",
        details: note || "Session finalized."
      });
      if (!sessionId) break;
    }
  }
}

function rowToState_(r) {
  var usedIds = [];
  var teams = [];
  try { usedIds = JSON.parse(r[12] || "[]"); } catch (e) { usedIds = []; }
  try { teams = JSON.parse(r[13] || "[]"); } catch (e) { teams = []; }
  return {
    sessionId: String(r[0] || ""),
    roomCode: normalizeRoomCode_(r[1]),
    status: String(r[2] || "ACTIVE"),
    startedAt: r[3] ? String(r[3]) : "",
    endedAt: r[4] ? String(r[4]) : "",
    updatedAt: r[5] ? String(r[5]) : "",
    version: Number(r[6]) || 1,
    activeQuestionId: r[7] ? String(r[7]) : null,
    answerRevealed: r[8] === true || String(r[8]).toUpperCase() === "TRUE",
    challengeActive: r[9] === true || String(r[9]).toUpperCase() === "TRUE",
    challengeMode: String(r[10] || "bonus"),
    challengePhase: String(r[11] || "before"),
    usedIds: Array.isArray(usedIds) ? usedIds : [],
    teams: Array.isArray(teams) ? teams : [],
    notes: String(r[17] || "")
  };
}

function writeSessionRow_(ss, rowIndex, state) {
  var sheet = ss.getSheetByName(SHEET_TABS.SESSIONS);
  var winner = computeLeader_(state.teams);
  sheet.getRange(rowIndex, 1, 1, 18).setValues([[
    state.sessionId,
    state.roomCode,
    state.status,
    state.startedAt,
    state.endedAt || "",
    state.updatedAt,
    state.version,
    state.activeQuestionId || "",
    !!state.answerRevealed,
    !!state.challengeActive,
    state.challengeMode || "bonus",
    state.challengePhase || "before",
    JSON.stringify(state.usedIds || []),
    JSON.stringify(state.teams || []),
    (state.usedIds || []).length,
    winner.name,
    winner.score,
    state.notes || ""
  ]]);
}

function syncTeamsSheet_(ss, state) {
  var sheet = ss.getSheetByName(SHEET_TABS.TEAMS);
  var rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).getValues() : [];
  var kept = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) !== state.sessionId) {
      kept.push(rows[i]);
    }
  }
  for (var t = 0; t < state.teams.length; t++) {
    var team = state.teams[t];
    kept.push([
      state.sessionId,
      state.roomCode,
      team.id,
      team.name,
      team.color || "",
      Number(team.score) || 0,
      state.updatedAt
    ]);
  }
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).clearContent();
  }
  if (kept.length > 0) {
    sheet.getRange(2, 1, kept.length, 7).setValues(kept);
  }
}

function syncResultsSheet_(ss, state) {
  var sheet = ss.getSheetByName(SHEET_TABS.RESULTS);
  var rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getValues() : [];
  var kept = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) !== state.sessionId) {
      kept.push(rows[i]);
    }
  }

  var sortedTeams = state.teams.slice().sort(function (a, b) {
    return (Number(b.score) || 0) - (Number(a.score) || 0);
  });

  var dateStr = state.startedAt ? String(state.startedAt).slice(0, 10) : new Date().toISOString().slice(0, 10);
  var played = (state.usedIds || []).length;
  var rank = 1;
  for (var t = 0; t < sortedTeams.length; t++) {
    if (t > 0 && (Number(sortedTeams[t].score) || 0) < (Number(sortedTeams[t - 1].score) || 0)) {
      rank = t + 1;
    }
    kept.push([
      state.sessionId,
      state.roomCode,
      dateStr,
      state.status,
      rank,
      sortedTeams[t].name,
      Number(sortedTeams[t].score) || 0,
      played,
      state.notes || ""
    ]);
  }

  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).clearContent();
  }
  if (kept.length > 0) {
    sheet.getRange(2, 1, kept.length, 9).setValues(kept);
  }
}

function appendLog_(ss, entry) {
  var sheet = ss.getSheetByName(SHEET_TABS.LOG);
  sheet.appendRow([
    entry.timestamp || new Date().toISOString(),
    entry.sessionId || "",
    entry.roomCode || "",
    entry.eventType || "EVENT",
    entry.category || "",
    entry.points !== undefined ? entry.points : "",
    entry.questionId || "",
    entry.teamName || "",
    entry.delta !== undefined ? entry.delta : "",
    entry.newScore !== undefined ? entry.newScore : "",
    entry.details || ""
  ]);
}

function getRecentLogs_(roomCode, sessionId, limit) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_TABS.LOG);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var total = sheet.getLastRow() - 1;
  var fetchCount = Math.min(total, 200);
  var startRow = sheet.getLastRow() - fetchCount + 1;
  var rows = sheet.getRange(startRow, 1, fetchCount, 11).getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 0 && out.length < limit; i--) {
    var r = rows[i];
    if (sessionId && String(r[1]) !== sessionId) continue;
    if (!sessionId && roomCode && normalizeRoomCode_(r[2]) !== roomCode) continue;
    out.push({
      timestamp: r[0] ? String(r[0]) : "",
      sessionId: String(r[1] || ""),
      roomCode: String(r[2] || ""),
      eventType: String(r[3] || ""),
      category: String(r[4] || ""),
      points: r[5],
      questionId: String(r[6] || ""),
      teamName: String(r[7] || ""),
      delta: r[8],
      newScore: r[9],
      details: String(r[10] || "")
    });
  }
  return out;
}

function getResultsHistory_(limit) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_TABS.RESULTS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var total = sheet.getLastRow() - 1;
  var fetchCount = Math.min(total, limit * 4);
  var startRow = sheet.getLastRow() - fetchCount + 1;
  var rows = sheet.getRange(startRow, 1, fetchCount, 9).getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    out.push({
      sessionId: String(r[0] || ""),
      roomCode: String(r[1] || ""),
      date: r[2] instanceof Date ? Utilities.formatDate(r[2], "UTC", "yyyy-MM-dd") : String(r[2] || ""),
      status: String(r[3] || ""),
      rank: Number(r[4]) || 1,
      teamName: String(r[5] || ""),
      finalScore: Number(r[6]) || 0,
      questionsPlayed: Number(r[7]) || 0,
      notes: String(r[8] || "")
    });
  }
  return out;
}

function cacheParticipants_(roomCode, sessionId, list) {
  try {
    CacheService.getScriptCache().put(
      "rg_part_" + roomCode + "_" + sessionId,
      JSON.stringify(list),
      CACHE_TTL_SECONDS
    );
  } catch (ignore) {}
}

function getParticipantsList_(roomCode, sessionId) {
  if (!roomCode || !sessionId) return [];
  var cache = CacheService.getScriptCache();
  var key = "rg_part_" + roomCode + "_" + sessionId;
  var cached = cache.get(key);
  if (cached) {
    try { return JSON.parse(cached); } catch (ignore) {}
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_TABS.PARTICIPANTS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).getValues();
  var byName = {};
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][1]) === sessionId && normalizeRoomCode_(rows[i][2]) === roomCode) {
      var name = String(rows[i][3] || "Elf Player");
      byName[name.toLowerCase()] = {
        timestamp: String(rows[i][0] || ""),
        studentName: name,
        teamName: String(rows[i][4] || "Spectator")
      };
    }
  }
  var list = Object.keys(byName).map(function (k) { return byName[k]; });
  cacheParticipants_(roomCode, sessionId, list);
  return list;
}

function getParticipantCount_(roomCode, sessionId) {
  return getParticipantsList_(roomCode, sessionId).length;
}

/* ==================== UTILITIES ==================== */

function getTeacherPin_() {
  try {
    return String(PropertiesService.getScriptProperties().getProperty("TEACHER_PIN") || "").trim();
  } catch (e) {
    return "";
  }
}

function normalizeRoomCode_(code) {
  return String(code || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

function generateRoomCode_() {
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var out = "";
  for (var i = 0; i < 4; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function randomDigits_(n) {
  var out = "";
  for (var i = 0; i < n; i++) out += Math.floor(Math.random() * 10);
  return out;
}

function uniqueStrings_(arr) {
  var seen = {};
  var out = [];
  for (var i = 0; i < arr.length; i++) {
    var s = String(arr[i] || "");
    if (s && !seen[s]) {
      seen[s] = true;
      out.push(s);
    }
  }
  return out;
}

function computeLeader_(teams) {
  if (!teams || teams.length === 0) return { name: "", score: 0 };
  var max = -Infinity;
  var leaders = [];
  for (var i = 0; i < teams.length; i++) {
    var s = Number(teams[i].score) || 0;
    if (s > max) {
      max = s;
      leaders = [teams[i].name];
    } else if (s === max) {
      leaders.push(teams[i].name);
    }
  }
  return { name: leaders.length === 1 ? leaders[0] : "Tie (" + leaders.join(", ") + ")", score: max };
}

function defaultTeams_() {
  return [
    { id: "team-1", name: "Dasher's Crew", color: "#DC2626", score: 0 },
    { id: "team-2", name: "Candy Canes", color: "#16A34A", score: 0 },
    { id: "team-3", name: "Snow Squad", color: "#2563EB", score: 0 },
    { id: "team-4", name: "Golden Bells", color: "#D97706", score: 0 }
  ];
}

function defaultTeamColor_(idx) {
  var palette = ["#DC2626", "#16A34A", "#2563EB", "#D97706", "#9333EA", "#0D9488"];
  return palette[idx % palette.length];
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
