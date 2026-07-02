// CONFIGURATION & STATIC DATA
const ROLES = {
  villager: { id: 'villager', name: 'Dân thường', icon: '🧑', desc: 'Không có kỹ năng ban đêm.', alignment: 'good', color: 'var(--color-villager)' },
  werewolf: { id: 'werewolf', name: 'Ma sói', icon: '🐺', desc: 'Mỗi đêm thức dậy cùng bầy sói chọn cắn một người.', alignment: 'evil', color: 'var(--color-werewolf)' },
  seer: { id: 'seer', name: 'Tiên tri', icon: '👁️', desc: 'Mỗi đêm thức dậy soi vai trò phe của một người (Sói hoặc Dân).', alignment: 'good', color: 'var(--color-seer)' },
  bodyguard: { id: 'bodyguard', name: 'Bảo vệ', icon: '🛡️', desc: 'Mỗi đêm thức dậy bảo vệ một người. Không bảo vệ một người hai đêm liên tiếp.', alignment: 'good', color: 'var(--color-bodyguard)' },
  witch: { id: 'witch', name: 'Phù thủy', icon: '🧪', desc: 'Sở hữu 1 bình cứu sống người bị cắn và 1 bình thuốc độc giết người.', alignment: 'good', color: 'var(--color-witch)' },
  hunter: { id: 'hunter', name: 'Thợ săn', icon: '🏹', desc: 'Mỗi đêm chọn sẵn 1 mục tiêu để ngắm bắn. Nếu chết, mục tiêu đó chết theo.', alignment: 'good', color: 'var(--color-hunter)' },
  cupid: { id: 'cupid', name: 'Thần tình yêu', icon: '💘', desc: 'Đêm đầu tiên thức dậy ghép đôi hai người. Họ sống chết có nhau.', alignment: 'good', color: 'var(--color-cupid)' },
  wildchild: { id: 'wildchild', name: 'Bán sói', icon: '👶', desc: 'Nếu bị cắn ban đêm, Bán sói sẽ hóa Ma sói từ đêm sau chứ không chết.', alignment: 'good', color: 'var(--color-wildchild)' },
  troublemaker: { id: 'troublemaker', name: 'Kẻ phá hoại', icon: '🔇', desc: 'Mỗi đêm chọn cấm chat 1 người chơi vào ngày hôm sau.', alignment: 'good', color: 'var(--color-troublemaker)' },
  piper: { id: 'piper', name: 'Kẻ thổi sáo', icon: '🪈', desc: 'Mỗi đêm thôi miên hai người. Khi tất cả người sống bị thôi miên, bạn thắng.', alignment: 'neutral', color: 'var(--color-piper)' },
  tanner: { id: 'tanner', name: 'Chán đời', icon: '🤡', desc: 'Không có kỹ năng ban đêm. Thắng cuộc nếu bị treo cổ vào ban ngày.', alignment: 'neutral', color: 'var(--color-tanner)' },
  prostitute: { id: 'prostitute', name: 'Con đĩ', icon: '💋', desc: 'Chọn ngủ với 1 người khiến họ mất chức năng đêm nay.', alignment: 'good', color: 'var(--color-prostitute)' },
  lovers: { id: 'lovers', name: 'Cặp đôi', icon: '❤️', desc: 'Hai người yêu nhau thức dậy để nhận biết và giao tiếp.', alignment: 'neutral', color: 'var(--color-cupid)' }
};

// INITIAL / DEFAULT NAMES
const DEFAULT_NAMES = ["An", "Bình", "Cường", "Dũng", "Em", "Phương", "Giang", "Hương", "Khánh", "Linh"];

// GAME STATE
let state = {
  mode: 'auto', // 'auto' | 'manual'
  players: [], // { id, name, role, alive: true, seen: false, charmed: false, silenced: false, hunterTarget: null }
  roleCounts: {
    werewolf: 1,
    seer: 1,
    bodyguard: 1,
    witch: 1,
    villager: 2,
    hunter: 0,
    cupid: 0,
    wildchild: 0,
    troublemaker: 0,
    piper: 0,
    tanner: 0,
    prostitute: 0
  },
  history: [], // [{ text, type: 'night'|'day'|'info' }]
  phase: 'setup', // 'setup' | 'reveal' | 'manual_assign' | 'night' | 'day_announcement' | 'day_discussion' | 'game_over'
  nightNum: 0,
  dayNum: 0,

  // Night Decisions
  nightActions: {
    prostituteTarget: null,
    cupidTargets: [], // [id1, id2]
    bodyguardTarget: null,
    werewolfTarget: null,
    seerTarget: null,
    witchAction: { heal: false, poisonTarget: null },
    troublemakerTarget: null,
    piperTargets: [], // [id1, id2]
    hunterTarget: null
  },

  // Persistent modifiers
  lovers: [], // [id1, id2]
  lastBodyguardTarget: null,
  witchHealUsed: false,
  witchPoisonUsed: false,
  wildChildTurned: false,

  // UI Flow variables
  nightRolesQueue: [], // Order of roles waking up tonight
  currentQueueIndex: 0,
  selectedTargetIds: [],
  votedPlayerId: null,
  dayDeaths: [],
  silencedPlayerId: null,
  currentRevealIndex: 0,

  // Discussion timer
  timerSeconds: 180,
  timerInterval: null,
  timerRunning: false,

  // Defense timer
  defenseSeconds: 60,
  defenseInterval: null
};

// DOM ELEMENTS
const DOM = {
  screens: {
    setup: document.getElementById('screen-setup'),
    reveal: document.getElementById('screen-reveal'),
    manualAssign: document.getElementById('screen-manual-assign'),
    night: document.getElementById('screen-night'),
    day: document.getElementById('screen-day'),
    gameOver: document.getElementById('screen-game-over')
  },
  modeAuto: document.getElementById('btn-mode-auto'),
  modeManual: document.getElementById('btn-mode-manual'),
  modeDesc: document.getElementById('mode-desc'),
  playerInputsList: document.getElementById('player-inputs-list'),
  btnAddPlayer: document.getElementById('btn-add-player'),
  btnResetNames: document.getElementById('btn-reset-names'),
  btnClearSettings: document.getElementById('btn-clear-settings'),
  setupPlayerCount: document.getElementById('setup-player-count'),
  setupRolesTotal: document.getElementById('setup-roles-total'),
  setupPlayersNeeded: document.getElementById('setup-players-needed'),
  roleConfigsContainer: document.getElementById('role-configs-container'),
  setupErrorMsg: document.getElementById('setup-error-msg'),
  btnStartGame: document.getElementById('btn-start-game'),

  // Reveal screen
  revealPassState: document.getElementById('reveal-pass-state'),
  revealViewState: document.getElementById('reveal-view-state'),
  revealPassPlayerName: document.getElementById('reveal-pass-player-name'),
  revealPassBtnName: document.getElementById('reveal-pass-btn-name'),
  btnRevealStartView: document.getElementById('btn-reveal-start-view'),
  revealViewPlayerName: document.getElementById('reveal-view-player-name'),
  revealViewRoleBorder: document.getElementById('reveal-view-role-border'),
  revealViewRoleIcon: document.getElementById('reveal-view-role-icon'),
  revealViewRoleName: document.getElementById('reveal-view-role-name'),
  revealViewRoleDesc: document.getElementById('reveal-view-role-desc'),
  btnRevealNextPlayer: document.getElementById('btn-reveal-next-player'),

  // Manual Assign screen
  manualAssignContainer: document.getElementById('manual-assign-container'),
  manualStatusSummary: document.getElementById('manual-status-summary'),
  btnManualFinish: document.getElementById('btn-manual-finish'),

  // Night screen
  nightTitleText: document.getElementById('night-title-text'),
  nightActiveRolePanel: document.getElementById('night-active-role-panel'),
  nightRoleIcon: document.getElementById('night-role-icon'),
  nightRoleTitle: document.getElementById('night-role-title'),
  nightRoleDesc: document.getElementById('night-role-desc'),
  nightSelectionLabel: document.getElementById('night-selection-label'),
  nightTargetsList: document.getElementById('night-targets-list'),
  witchOptionsArea: document.getElementById('witch-options-area'),
  witchPotionHeal: document.getElementById('witch-potion-heal'),
  witchPotionPoison: document.getElementById('witch-potion-poison'),
  witchHealStatus: document.getElementById('witch-heal-status'),
  witchPoisonStatus: document.getElementById('witch-poison-status'),
  seerRevealCard: document.getElementById('seer-reveal-card'),
  seerRevealResult: document.getElementById('seer-reveal-result'),
  nightTempLog: document.getElementById('night-temp-log'),
  btnNightSkip: document.getElementById('btn-night-skip'),
  btnNightConfirm: document.getElementById('btn-night-confirm'),

  // Day screen
  dayTitleText: document.getElementById('day-title-text'),
  dayAnnouncements: document.getElementById('day-announcements'),
  timerDisplay: document.getElementById('timer-display'),
  btnTimerToggle: document.getElementById('btn-timer-toggle'),
  btnTimerReset: document.getElementById('btn-timer-reset'),
  btnTimerMinus: document.getElementById('btn-timer-minus'),
  btnTimerPlus: document.getElementById('btn-timer-plus'),
  dayPlayersList: document.getElementById('day-players-list'),
  silencedIndicatorsList: document.getElementById('silenced-indicators-list'),
  btnDaySkipVote: document.getElementById('btn-day-skip-vote'),
  btnDayVote: document.getElementById('btn-day-vote'),

  // Game over
  winnerIcon: document.getElementById('winner-icon'),
  winnerTitle: document.getElementById('winner-title'),
  winnerShowcasePanel: document.getElementById('winner-showcase-panel'),
  gameHistoryLogs: document.getElementById('game-history-logs'),
  btnRestart: document.getElementById('btn-restart'),



  // Defense Modal
  defenseModal: document.getElementById('defense-modal'),
  modalDefensePlayer: document.getElementById('modal-defense-player'),
  defenseTimerDisplay: document.getElementById('defense-timer-display'),
  btnDefensePardon: document.getElementById('btn-defense-pardon'),
  btnDefenseExecute: document.getElementById('btn-defense-execute'),

  // Header and custom buttons
  appLogo: document.getElementById('app-logo'),
  btnHeaderHistory: document.getElementById('btn-header-history'),
  btnHeaderClear: document.getElementById('btn-header-clear'),

  // Custom alert/confirm modals
  customAlertModal: document.getElementById('custom-alert-modal'),
  customAlertMessage: document.getElementById('custom-alert-message'),
  btnCustomAlertOk: document.getElementById('btn-custom-alert-ok'),

  customConfirmModal: document.getElementById('custom-confirm-modal'),
  customConfirmMessage: document.getElementById('custom-confirm-message'),
  btnCustomConfirmOk: document.getElementById('btn-custom-confirm-ok'),
  btnCustomConfirmCancel: document.getElementById('btn-custom-confirm-cancel'),

  // History modal
  historyModal: document.getElementById('history-modal'),
  historyModalLogs: document.getElementById('history-modal-logs'),
  btnCloseHistory: document.getElementById('btn-close-history')
};

// INITIALIZATION
function init() {
  // Bind Setup Screen events
  DOM.modeAuto.addEventListener('click', () => setMode('auto'));
  DOM.modeManual.addEventListener('click', () => setMode('manual'));
  DOM.btnAddPlayer.addEventListener('click', addPlayerRow);
  DOM.btnResetNames.addEventListener('click', resetPlayerNames);
  DOM.btnClearSettings.addEventListener('click', clearSettings);
  DOM.btnStartGame.addEventListener('click', handleStartGameBtn);

  // Bind Reveal Screen events
  DOM.btnRevealStartView.addEventListener('click', () => {
    showRevealViewState(state.players[state.currentRevealIndex]);
  });
  DOM.btnRevealNextPlayer.addEventListener('click', handleRevealNextBtn);

  // Bind Manual Assign events
  DOM.btnManualFinish.addEventListener('click', handleManualAssignFinish);

  // Bind Night Screen events
  DOM.btnNightSkip.addEventListener('click', handleNightSkip);
  DOM.btnNightConfirm.addEventListener('click', handleNightConfirm);

  // Bind Day Screen events
  DOM.btnTimerToggle.addEventListener('click', toggleTimer);
  DOM.btnTimerReset.addEventListener('click', resetTimer);
  DOM.btnTimerMinus.addEventListener('click', () => adjustTimer(-30));
  DOM.btnTimerPlus.addEventListener('click', () => adjustTimer(30));
  DOM.btnDaySkipVote.addEventListener('click', handleDaySkipVote);
  DOM.btnDayVote.addEventListener('click', handleDayExecuteVote);

  // Defense Modal events
  DOM.btnDefensePardon.addEventListener('click', handleDefensePardon);
  DOM.btnDefenseExecute.addEventListener('click', handleDefenseExecute);

  // Restart event
  DOM.btnRestart.addEventListener('click', restartGame);

  // Load role counts from local storage
  const storedRoles = localStorage.getItem('werewolf_role_counts');
  if (storedRoles) {
    try {
      const parsedRoles = JSON.parse(storedRoles);
      if (parsedRoles && typeof parsedRoles === 'object') {
        Object.keys(parsedRoles).forEach(key => {
          if (state.roleCounts.hasOwnProperty(key)) {
            state.roleCounts[key] = parsedRoles[key];
          }
        });
      }
    } catch (e) {
      console.error("Failed to parse stored role counts", e);
    }
  }

  // Bind Header & Footer events (multi-selectors)
  const addMultiListener = (selector, event, handler) => {
    document.querySelectorAll(selector).forEach(el => el.addEventListener(event, handler));
  };
  addMultiListener('.logo-click-target', 'click', handleLogoClick);
  addMultiListener('.history-click-target', 'click', openHistoryModal);
  addMultiListener('.clear-click-target', 'click', clearSettings);
  DOM.btnCloseHistory.addEventListener('click', closeHistoryModal);

  // Initial render
  resetPlayerNames();
  renderRoleConfigs();
  updateSetupStatus();

  // Load saved game state if exists
  loadGameState();
}

// SETUP SCREEN FUNCTIONS
function setMode(mode) {
  state.mode = mode;
  if (mode === 'auto') {
    DOM.modeAuto.className = "btn btn-primary";
    DOM.modeManual.className = "btn btn-secondary";
    DOM.modeDesc.innerText = "Người chơi sẽ lần lượt bấm vào máy để xem bài bảo mật.";
  } else {
    DOM.modeAuto.className = "btn btn-secondary";
    DOM.modeManual.className = "btn btn-primary";
    DOM.modeDesc.innerText = "Quản trò sẽ tự gán vai trò tương ứng với bài giấy thật của người chơi.";
  }
}

function resetPlayerNames() {
  DOM.playerInputsList.innerHTML = '';
  
  // Check local storage
  const stored = localStorage.getItem('werewolf_player_names');
  if (stored) {
    try {
      const names = JSON.parse(stored);
      if (Array.isArray(names) && names.length > 0) {
        names.forEach(name => createPlayerRow(name));
        updateSetupStatus();
        return;
      }
    } catch (e) {
      console.error("Failed to parse stored player names", e);
    }
  }
  
  // Default initial empty inputs (no names)
  const initialCount = 6;
  for (let i = 0; i < initialCount; i++) {
    createPlayerRow('');
  }
  updateSetupStatus();
}

async function clearSettings() {
  const confirmClear = await showCustomConfirm("Bạn có chắc chắn muốn xóa toàn bộ cài đặt (bao gồm tên người chơi, cấu hình vai trò, lịch sử ván chơi và tiến trình hiện tại) về mặc định không?");
  if (confirmClear) {
    localStorage.removeItem('werewolf_player_names');
    localStorage.removeItem('werewolf_role_counts');
    localStorage.removeItem('werewolf_game_state');
    localStorage.removeItem('werewolf_game_history_archive');
    
    state.roleCounts = {
      werewolf: 1,
      seer: 1,
      bodyguard: 1,
      witch: 1,
      villager: 2,
      hunter: 0,
      cupid: 0,
      wildchild: 0,
      troublemaker: 0,
      piper: 0,
      tanner: 0,
      prostitute: 0
    };
    
    resetPlayerNames();
    renderRoleConfigs();
    updateSetupStatus();
    saveGameState();
  }
}

function createPlayerRow(nameVal) {
  const row = document.createElement('div');
  row.className = 'player-name-row';
  
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'text-input player-name-input';
  input.value = nameVal;
  input.placeholder = 'Nhập tên người chơi';
  input.addEventListener('input', updateSetupStatus);
  
  const removeBtn = document.createElement('button');
  removeBtn.className = 'remove-player-btn';
  removeBtn.innerHTML = '🗑️';
  removeBtn.addEventListener('click', () => {
    row.remove();
    updateSetupStatus();
  });
  
  row.appendChild(input);
  row.appendChild(removeBtn);
  DOM.playerInputsList.appendChild(row);
}

function addPlayerRow() {
  const currentInputs = document.querySelectorAll('.player-name-input');
  const index = currentInputs.length;
  const defaultName = DEFAULT_NAMES[index] || `Người chơi ${index + 1}`;
  createPlayerRow(defaultName);
  updateSetupStatus();
}

function getPlayerNames() {
  const inputs = document.querySelectorAll('.player-name-input');
  return Array.from(inputs).map(inp => inp.value.trim()).filter(val => val !== '');
}

function renderRoleConfigs() {
  DOM.roleConfigsContainer.innerHTML = '';
  Object.keys(ROLES).forEach(roleId => {
    const role = ROLES[roleId];
    const item = document.createElement('div');
    item.className = 'role-config-item';
    
    // Style wrapper icon based on role color
    item.innerHTML = `
      <div class="role-info">
        <div class="role-icon-wrapper" style="box-shadow: 0 0 10px ${role.color}; border-color: ${role.color}">
          ${role.icon}
        </div>
        <div class="role-details">
          <span class="role-name" style="color: ${role.color}">${role.name}</span>
          <span class="role-desc">${role.desc}</span>
        </div>
      </div>
      <div class="role-controls">
        <button class="counter-btn minus" data-role="${roleId}">-</button>
        <span class="counter-value" id="val-${roleId}">0</span>
        <button class="counter-btn plus" data-role="${roleId}">+</button>
      </div>
    `;
    DOM.roleConfigsContainer.appendChild(item);
    
    // Bind counters
    const minusBtn = item.querySelector('.counter-btn.minus');
    const plusBtn = item.querySelector('.counter-btn.plus');
    const valSpan = item.querySelector('.counter-value');
    
    // Set initial value
    valSpan.innerText = state.roleCounts[roleId] || 0;
    
    minusBtn.addEventListener('click', () => adjustRoleCount(roleId, -1));
    plusBtn.addEventListener('click', () => adjustRoleCount(roleId, 1));
  });
}

function adjustRoleCount(roleId, diff) {
  const current = state.roleCounts[roleId] || 0;
  const newVal = Math.max(0, current + diff);
  state.roleCounts[roleId] = newVal;
  document.getElementById(`val-${roleId}`).innerText = newVal;
  updateSetupStatus();
}

function updateSetupStatus() {
  const names = getPlayerNames();
  const playerCount = names.length;
  DOM.setupPlayerCount.innerText = playerCount;
  
  let rolesTotal = 0;
  Object.keys(state.roleCounts).forEach(roleId => {
    rolesTotal += state.roleCounts[roleId];
  });
  
  DOM.setupRolesTotal.innerText = rolesTotal;
  DOM.setupPlayersNeeded.innerText = playerCount;
  
  if (rolesTotal !== playerCount) {
    DOM.setupRolesTotal.style.color = 'var(--color-werewolf)';
  } else {
    DOM.setupRolesTotal.style.color = 'var(--color-bodyguard)';
  }
}

// TRANSITION SCREENS
function showScreen(screenId) {
  Object.keys(DOM.screens).forEach(key => {
    DOM.screens[key].classList.remove('active');
  });
  DOM.screens[screenId].classList.add('active');
  
  if (screenId === 'setup') {
    document.body.classList.remove('game-active');
  } else {
    document.body.classList.add('game-active');
  }
  
  saveGameState();
}

// HANDLE START GAME BUTTON
function handleStartGameBtn() {
  const names = getPlayerNames();
  const playerCount = names.length;
  
  // Validation
  if (playerCount < 4) {
    showSetupError("Cần tối thiểu 4 người chơi để bắt đầu.");
    return;
  }
  
  let rolesTotal = 0;
  Object.keys(state.roleCounts).forEach(roleId => {
    rolesTotal += state.roleCounts[roleId];
  });
  
  if (rolesTotal !== playerCount) {
    showSetupError(`Số lượng vai trò (${rolesTotal}) phải bằng số lượng người chơi (${playerCount}).`);
    return;
  }
  
  if ((state.roleCounts.werewolf || 0) === 0) {
    showSetupError("Trò chơi bắt buộc phải có ít nhất 1 Ma Sói.");
    return;
  }
  
  hideSetupError();
  
  // Save to local storage
  localStorage.setItem('werewolf_player_names', JSON.stringify(names));
  localStorage.setItem('werewolf_role_counts', JSON.stringify(state.roleCounts));
  
  // Setup players array
  state.players = names.map((name, index) => ({
    id: `player-${index + 1}`,
    name: name,
    role: null,
    alive: true,
    seen: false,
    charmed: false,
    silenced: false,
    hunterTarget: null
  }));
  
  if (state.mode === 'auto') {
    distributeRolesRandomly();
    initRevealScreen();
    showScreen('reveal');
  } else {
    initManualAssignScreen();
    showScreen('manualAssign');
  }
}

function showSetupError(msg) {
  DOM.setupErrorMsg.innerText = msg;
  DOM.setupErrorMsg.style.display = 'block';
}

function hideSetupError() {
  DOM.setupErrorMsg.style.display = 'none';
}

// AUTO MODE: DISTRIBUTE ROLES
function distributeRolesRandomly() {
  // Pool of roles
  const rolePool = [];
  Object.keys(state.roleCounts).forEach(roleId => {
    const count = state.roleCounts[roleId];
    for (let i = 0; i < count; i++) {
      rolePool.push(roleId);
    }
  });
  
  // Shuffle pool (Fisher-Yates)
  for (let i = rolePool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rolePool[i], rolePool[j]] = [rolePool[j], rolePool[i]];
  }
  
  // Assign to players
  state.players.forEach((player, index) => {
    player.role = rolePool[index];
  });
  
  console.log("Roles distributed randomly:", state.players);
}

// AUTO MODE: REVEAL CARDS UI
function initRevealScreen() {
  state.currentRevealIndex = 0;
  showRevealPassState(state.players[state.currentRevealIndex]);
}

function showRevealPassState(player) {
  DOM.revealPassPlayerName.innerText = player.name;
  DOM.revealPassBtnName.innerText = player.name;
  
  DOM.revealPassState.style.display = 'block';
  DOM.revealViewState.style.display = 'none';
}

function showRevealViewState(player) {
  DOM.revealPassState.style.display = 'none';
  DOM.revealViewState.style.display = 'block';
  
  DOM.revealViewPlayerName.innerText = player.name;
  
  const role = ROLES[player.role];
  DOM.revealViewRoleBorder.style.borderColor = role.color;
  DOM.revealViewRoleBorder.style.boxShadow = `0 0 20px ${role.color}`;
  DOM.revealViewRoleIcon.innerText = role.icon;
  DOM.revealViewRoleName.innerText = role.name;
  DOM.revealViewRoleName.style.color = role.color;
  DOM.revealViewRoleDesc.innerText = role.desc;
  
  // Update next button label
  if (state.currentRevealIndex < state.players.length - 1) {
    DOM.btnRevealNextPlayer.innerText = "ĐÃ XEM XONG, CHUYỂN NGƯỜI TIẾP THEO";
  } else {
    DOM.btnRevealNextPlayer.innerText = "ĐÃ XEM XONG, VÀO ĐÊM ĐẦU TIÊN";
  }
}

function handleRevealNextBtn() {
  if (state.currentRevealIndex < state.players.length - 1) {
    state.currentRevealIndex++;
    showRevealPassState(state.players[state.currentRevealIndex]);
  } else {
    startFirstNight();
  }
}

// MANUAL MODE: ASSIGNMENT UI
function initManualAssignScreen() {
  DOM.manualAssignContainer.innerHTML = '';
  
  // Create list of active roles for dropdown options
  const activeRoles = [];
  Object.keys(state.roleCounts).forEach(roleId => {
    if (state.roleCounts[roleId] > 0) {
      activeRoles.push({
        id: roleId,
        name: ROLES[roleId].name,
        icon: ROLES[roleId].icon
      });
    }
  });
  
  state.players.forEach(player => {
    const row = document.createElement('div');
    row.className = 'manual-assign-row';
    
    let selectHTML = `<select class="manual-assign-select" data-player="${player.id}">`;
    selectHTML += `<option value="" disabled selected>Chọn vai trò...</option>`;
    activeRoles.forEach(role => {
      selectHTML += `<option value="${role.id}">${role.icon} ${role.name}</option>`;
    });
    selectHTML += `</select>`;
    
    row.innerHTML = `
      <span class="manual-assign-name">${player.name}</span>
      ${selectHTML}
    `;
    
    DOM.manualAssignContainer.appendChild(row);
  });
  
  // Bind inputs on change
  const selects = DOM.manualAssignContainer.querySelectorAll('select');
  selects.forEach(select => {
    select.addEventListener('change', validateManualAssign);
  });
  
  validateManualAssign();
}

function validateManualAssign() {
  const selects = DOM.manualAssignContainer.querySelectorAll('select');
  const counts = {};
  Object.keys(ROLES).forEach(k => counts[k] = 0);
  
  let allSelected = true;
  selects.forEach(select => {
    const val = select.value;
    if (!val) {
      allSelected = false;
    } else {
      counts[val]++;
    }
  });
  
  // Verify counts match config
  let match = true;
  const diffs = [];
  
  Object.keys(state.roleCounts).forEach(roleId => {
    const target = state.roleCounts[roleId];
    const actual = counts[roleId] || 0;
    if (target !== actual) {
      match = false;
      diffs.push(`${ROLES[roleId].name}: cần ${target}, gán ${actual}`);
    }
  });
  
  if (!allSelected) {
    DOM.manualStatusSummary.innerHTML = `<span style="color: var(--text-muted)">Vui lòng gán vai trò cho tất cả người chơi.</span>`;
    DOM.btnManualFinish.disabled = true;
  } else if (!match) {
    DOM.manualStatusSummary.innerHTML = `<span style="color: var(--color-werewolf); font-size:0.8rem">${diffs.join(" | ")}</span>`;
    DOM.btnManualFinish.disabled = true;
  } else {
    DOM.manualStatusSummary.innerHTML = `<span style="color: var(--color-bodyguard)">Mọi thứ khớp hoàn toàn! Sẵn sàng.</span>`;
    DOM.btnManualFinish.disabled = false;
  }
}

function handleManualAssignFinish() {
  const selects = DOM.manualAssignContainer.querySelectorAll('select');
  selects.forEach(select => {
    const playerId = select.dataset.player;
    const roleId = select.value;
    const player = state.players.find(p => p.id === playerId);
    if (player) {
      player.role = roleId;
    }
  });
  
  startFirstNight();
}

// START GAME RUNTIME
function startFirstNight() {
  state.nightNum = 1;
  state.dayNum = 0;
  state.history = [];
  state.witchHealUsed = false;
  state.witchPoisonUsed = false;
  state.wildChildTurned = false;
  state.lovers = [];
  state.lastBodyguardTarget = null;
  
  state.players.forEach(p => {
    p.alive = true;
    p.charmed = false;
    p.silenced = false;
    p.hunterTarget = null;
  });
  
  addLog("--- Trò chơi bắt đầu ---", "info");
  
  // Log roles list
  addLog("--- Cấu hình vai trò ván chơi ---", "info");
  state.players.forEach(p => {
    addLog(`[Vai trò] ${p.name}: ${ROLES[p.role].name}`, "info");
  });
  
  startNightPhase();
}

function addLog(text, type = 'info') {
  state.history.push({ text, type });
  renderHistoryLogs();
}

function renderHistoryLogs() {
  DOM.gameHistoryLogs.innerHTML = '';
  state.history.forEach(log => {
    DOM.gameHistoryLogs.innerHTML += formatHistoryLog(log.text);
  });
}

// NIGHT PHASE COORDINATOR
function startNightPhase() {
  state.phase = 'night';
  state.selectedTargetIds = [];
  
  // Clear night actions
  state.nightActions = {
    prostituteTarget: null,
    cupidTargets: [],
    bodyguardTarget: null,
    werewolfTarget: null,
    seerTarget: null,
    witchAction: { heal: false, poisonTarget: null },
    troublemakerTarget: null,
    piperTargets: [],
    hunterTarget: null
  };
  
  // Reset daily modifiers
  state.players.forEach(p => p.silenced = false);
  
  // Build queue of active night roles
  state.nightRolesQueue = [];
  
  // 1. Cupid (Only Night 1 and Cupid exists)
  if (state.nightNum === 1 && state.roleCounts.cupid > 0) {
    state.nightRolesQueue.push('cupid');
  }

  // 1.5. Lovers (Night 2+ if lovers exist)
  if (state.lovers.length === 2) {
    state.nightRolesQueue.push('lovers');
  }

  // 1b. Prostitute (Con đĩ) (Every night if exists)
  if (state.roleCounts.prostitute > 0) {
    state.nightRolesQueue.push('prostitute');
  }
  
  // 2. Bodyguard (If exists)
  if (state.roleCounts.bodyguard > 0) {
    state.nightRolesQueue.push('bodyguard');
  }
  
  // 3. Werewolf (If exists)
  if (state.roleCounts.werewolf > 0 || state.roleCounts.wildchild > 0) {
    state.nightRolesQueue.push('werewolf');
  }
  
  // 4. Seer (If exists)
  if (state.roleCounts.seer > 0) {
    state.nightRolesQueue.push('seer');
  }
  
  // 5. Witch (If exists)
  if (state.roleCounts.witch > 0) {
    state.nightRolesQueue.push('witch');
  }
  
  // 6. Troublemaker (If exists)
  if (state.roleCounts.troublemaker > 0) {
    state.nightRolesQueue.push('troublemaker');
  }
  
  // 7. Piper (If exists)
  if (state.roleCounts.piper > 0) {
    state.nightRolesQueue.push('piper');
  }

  // 8. Hunter (If exists)
  if (state.roleCounts.hunter > 0) {
    state.nightRolesQueue.push('hunter');
  }
  
  state.currentQueueIndex = 0;
  DOM.nightTitleText.innerText = `🌙 Đêm ${state.nightNum}`;
  DOM.nightTempLog.innerHTML = `<p style="text-align: center; color: var(--text-muted); font-style: italic; margin-top: 15px;">Đêm ${state.nightNum} bắt đầu. Chuẩn bị gọi các vai trò...</p>`;
  
  showScreen('night');
  processNextNightRole();
}

function isRoleAlive(roleId) {
  if (roleId === 'lovers') {
    return state.lovers.length === 2 && state.players.every(p => !state.lovers.includes(p.id) || p.alive);
  } else if (roleId === 'werewolf') {
    return state.players.some(p => p.alive && (p.role === 'werewolf' || (p.role === 'wildchild' && state.wildChildTurned)));
  }
  return state.players.some(p => p.role === roleId && p.alive);
}

function hasAliveWerewolves() {
  // Werewolf counts or wildchild turned werewolf
  return state.players.some(p => p.alive && (p.role === 'werewolf' || (p.role === 'wildchild' && state.wildChildTurned)));
}

function isRoleBlockedByProstitute(roleId) {
  if (!state.nightActions.prostituteTarget) return false;
  
  if (roleId === 'werewolf') {
    const livingWolves = state.players.filter(p => p.alive && (p.role === 'werewolf' || (p.role === 'wildchild' && state.wildChildTurned)));
    return (livingWolves.length === 1 && livingWolves[0].id === state.nightActions.prostituteTarget);
  }
  
  const playersWithRole = state.players.filter(p => p.role === roleId && p.alive);
  return playersWithRole.some(p => p.id === state.nightActions.prostituteTarget);
}

function processNextNightRole() {
  if (state.currentQueueIndex >= state.nightRolesQueue.length) {
    finishNightPhase();
    return;
  }
  
  const roleId = state.nightRolesQueue[state.currentQueueIndex];
  state.selectedTargetIds = [];
  
  // Setup glowing panel based on role
  const roleInfo = ROLES[roleId];
  DOM.nightActiveRolePanel.style.setProperty('--accent', roleInfo.color);
  DOM.nightActiveRolePanel.style.setProperty('--accent-glow', `${roleInfo.color}66`);
  DOM.nightRoleIcon.innerText = roleInfo.icon;
  DOM.nightRoleTitle.innerText = `${roleInfo.name} thức dậy`;
  DOM.nightActiveRolePanel.style.animation = 'none';
  void DOM.nightActiveRolePanel.offsetWidth;
  DOM.nightActiveRolePanel.style.animation = 'pulseGlow 2.5s infinite alternate';

  // Customize UI based on role
  DOM.witchOptionsArea.style.display = 'none';
  DOM.seerRevealCard.style.display = 'none';
  
  const isAlive = isRoleAlive(roleId);
  if (!isAlive) {
    DOM.btnNightConfirm.disabled = true;
    DOM.btnNightConfirm.innerHTML = '💀 CHẾT (BỎ QUA)';
    DOM.btnNightConfirm.classList.add('death-disabled');
  } else {
    DOM.btnNightConfirm.disabled = false;
    DOM.btnNightConfirm.innerHTML = 'XÁC NHẬN';
    DOM.btnNightConfirm.classList.remove('death-disabled');
  }
  
  switch (roleId) {
    case 'cupid':
      DOM.nightRoleDesc.innerText = "Chọn 2 người chơi để kết đôi thành Tình Nhân.";
      DOM.nightSelectionLabel.innerText = "Chọn đúng 2 người chơi:";
      renderTargetsList(p => true, 2);
      break;
      
    case 'lovers':
      DOM.nightRoleDesc.innerText = "Hai người yêu nhau thức dậy để nhận biết và giao tiếp.";
      DOM.nightSelectionLabel.innerText = "Cặp đôi tình nhân:";
      renderTargetsList(p => state.lovers.includes(p.id), 0);
      break;
      
    case 'prostitute':
      DOM.nightRoleDesc.innerText = "Chọn 1 người chơi để ngủ cùng. Người đó sẽ mất chức năng đêm nay.";
      DOM.nightSelectionLabel.innerText = "Chọn 1 mục tiêu:";
      renderTargetsList(p => p.role !== 'prostitute', 1);
      break;
      
    case 'bodyguard':
      DOM.nightRoleDesc.innerText = "Chọn 1 người chơi để bảo vệ khỏi bị Sói cắn đêm nay.";
      DOM.nightSelectionLabel.innerText = "Chọn 1 người (không được trùng đêm trước):";
      renderTargetsList(p => p.id !== state.lastBodyguardTarget, 1);
      break;
      
    case 'werewolf':
      DOM.nightRoleDesc.innerText = "Chọn 1 người chơi để cắn chết đêm nay.";
      DOM.nightSelectionLabel.innerText = "Chọn 1 mục tiêu:";
      renderTargetsList(p => true, 1);
      break;
      
    case 'seer':
      DOM.nightRoleDesc.innerText = "Chọn 1 người chơi để soi vai trò phe cánh.";
      DOM.nightSelectionLabel.innerText = "Chọn 1 mục tiêu để soi:";
      renderTargetsList(p => true, 1);
      break;
      
    case 'witch':
      DOM.nightRoleDesc.innerText = "Phù thủy sử dụng bình thuốc cứu hoặc độc.";
      DOM.nightSelectionLabel.innerText = "Bình độc (Chọn 1 mục tiêu tùy chọn):";
      
      if (isAlive) {
        DOM.witchOptionsArea.style.display = 'block';
        setupWitchPotionUI();
      } else {
        DOM.witchOptionsArea.style.display = 'none';
      }
      renderTargetsList(p => p.role !== 'witch', 1);
      break;
      
    case 'troublemaker':
      DOM.nightRoleDesc.innerText = "Chọn cấm chat 1 người chơi vào ngày mai.";
      DOM.nightSelectionLabel.innerText = "Chọn 1 người chơi để khóa mồm:";
      renderTargetsList(p => true, 1);
      break;
      
    case 'piper':
      DOM.nightRoleDesc.innerText = "Chọn 2 người chơi để thôi miên.";
      DOM.nightSelectionLabel.innerText = "Chọn 2 mục tiêu chưa bị thôi miên:";
      renderTargetsList(p => !p.charmed, 2);
      break;
 
    case 'hunter':
      DOM.nightRoleDesc.innerText = "Chọn ngắm bắn sẵn 1 mục tiêu đề phòng cái chết.";
      DOM.nightSelectionLabel.innerText = "Chọn 1 mục tiêu bắn sẵn:";
      renderTargetsList(p => true, 1);
      break;
  }

  // If role is blocked by Prostitute, append a warning banner
  if (isRoleBlockedByProstitute(roleId)) {
    DOM.nightRoleDesc.innerHTML += `<div style="color: var(--color-werewolf); font-weight: 700; margin-top: 12px; font-size: 0.9rem; border: 1px dashed var(--color-werewolf); padding: 8px; border-radius: 8px; background: rgba(255, 59, 48, 0.1);">⚠️ NGƯỜI NÀY BÌ CON ĐĨ NGỦ CÙNG (MẤT CHỨC NĂNG ĐÊM NAY)</div>`;
  }
}

// NIGHT TARGET RENDERER
function renderTargetsList(filterFn, maxSelections) {
  DOM.nightTargetsList.innerHTML = '';
  
  // Render ALL players in state.players
  state.players.forEach(player => {
    const btn = document.createElement('button');
    btn.className = 'target-btn';
    
    const roleId = state.nightRolesQueue[state.currentQueueIndex];
    const isRoleActiveAlive = isRoleAlive(roleId);
    const isPlayerAlive = player.alive;
    
    // Check if player is eligible under the filter criteria
    const isEligible = isRoleActiveAlive && isPlayerAlive && filterFn(player);
    
    // Set content and disabled state
    if (!isPlayerAlive) {
      // Dead player: disable and show skull
      btn.disabled = true;
      btn.classList.add('disabled');
      btn.innerHTML = `<span style="font-size: 1.1rem; margin-right: 4px;">💀</span> <span style="text-decoration: line-through; opacity: 0.5;">${player.name}</span>`;
    } else if (!isRoleActiveAlive) {
      // Current active role is dead: disable all selections
      btn.disabled = true;
      btn.classList.add('disabled');
      btn.innerText = player.name;
    } else if (!isEligible) {
      // Player is ineligible: show specific reason
      btn.disabled = true;
      btn.classList.add('disabled');
      
      if (roleId === 'bodyguard' && player.id === state.lastBodyguardTarget) {
        btn.innerHTML = `<div>${player.name}</div><div style="font-size: 0.68rem; color: #ff453a; margin-top: 2px; font-weight: 500;">Không liên tiếp</div>`;
      } else if (roleId === 'prostitute' && player.role === 'prostitute') {
        btn.innerHTML = `<div>${player.name}</div><div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 2px;">Bản thân</div>`;
      } else if (roleId === 'witch' && player.role === 'witch') {
        btn.innerHTML = `<div>${player.name}</div><div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 2px;">Bản thân</div>`;
      } else if (roleId === 'piper' && player.charmed) {
        btn.innerHTML = `<div>${player.name}</div><div style="font-size: 0.68rem; color: var(--color-piper); margin-top: 2px;">Đã thôi miên</div>`;
      } else {
        btn.innerText = player.name;
      }
    } else {
      // Player is alive and eligible
      btn.innerText = player.name;
      
      btn.onclick = () => {
        if (btn.classList.contains('selected')) {
          btn.classList.remove('selected');
          state.selectedTargetIds = state.selectedTargetIds.filter(id => id !== player.id);
        } else {
          if (state.selectedTargetIds.length >= maxSelections) {
            if (maxSelections === 1) {
              const currentSelectedBtn = DOM.nightTargetsList.querySelector('.target-btn.selected');
              if (currentSelectedBtn) currentSelectedBtn.classList.remove('selected');
              state.selectedTargetIds = [player.id];
              btn.classList.add('selected');
            } else {
              return;
            }
          } else {
            btn.classList.add('selected');
            state.selectedTargetIds.push(player.id);
          }
        }
        
        // Immediate Seer reveal inside Host UI
        if (roleId === 'seer' && state.selectedTargetIds.length === 1) {
          showSeerReveal(state.selectedTargetIds[0]);
        } else if (roleId === 'seer') {
          DOM.seerRevealCard.style.display = 'none';
        }
      };
    }
    
    // Keep selection state highlighted (e.g. on F5 load)
    if (isEligible && state.selectedTargetIds.includes(player.id)) {
      btn.classList.add('selected');
    }
    
    // Render custom dotted borders based on role relations
    if (isPlayerAlive) {
      if (roleId === 'lovers' && state.lovers.includes(player.id)) {
        btn.classList.add('border-lovers-role');
      } else if (
        player.role === roleId || 
        (roleId === 'werewolf' && (player.role === 'werewolf' || (player.role === 'wildchild' && state.wildChildTurned)))
      ) {
        if (roleId === 'werewolf') {
          btn.classList.add('border-wolf-role');
        } else if (roleId === 'prostitute') {
          btn.classList.add('border-prostitute-role');
        } else {
          btn.classList.add('border-active-role');
        }
      }
    }
    
    DOM.nightTargetsList.appendChild(btn);
  });
}

// WITCH POTIONS INTERACTION
let witchHealSelected = false;
function setupWitchPotionUI() {
  witchHealSelected = false;
  DOM.witchPotionHeal.className = 'potion-card';
  DOM.witchPotionPoison.className = 'potion-card';
  
  const werewolfVictimId = state.nightActions.werewolfTarget;
  const victimPlayer = state.players.find(p => p.id === werewolfVictimId);
  
  // 1. Heal Potion
  if (state.witchHealUsed) {
    DOM.witchPotionHeal.classList.add('disabled');
    DOM.witchHealStatus.innerText = "Đã hết";
  } else if (!werewolfVictimId) {
    DOM.witchPotionHeal.classList.add('disabled');
    DOM.witchHealStatus.innerText = "Không có ai bị cắn";
  } else {
    DOM.witchHealStatus.innerText = `Cứu ${victimPlayer.name}`;
    DOM.witchPotionHeal.onclick = () => {
      if (state.witchHealUsed) return;
      witchHealSelected = !witchHealSelected;
      if (witchHealSelected) {
        DOM.witchPotionHeal.classList.add('selected');
      } else {
        DOM.witchPotionHeal.classList.remove('selected');
      }
    };
  }
  
  // 2. Poison Potion
  if (state.witchPoisonUsed) {
    DOM.witchPotionPoison.classList.add('disabled');
    DOM.witchPoisonStatus.innerText = "Đã hết";
  } else {
    DOM.witchPoisonStatus.innerText = "Chưa dùng (Chọn 1 người bên dưới)";
    DOM.witchPotionPoison.onclick = () => {
      // Toggle using poison
      if (state.witchPoisonUsed) return;
      DOM.witchPotionPoison.classList.toggle('selected');
      if (!DOM.witchPotionPoison.classList.contains('selected')) {
        // Clear selected target in targets list
        const activeSelectedBtn = DOM.nightTargetsList.querySelector('.target-btn.selected');
        if (activeSelectedBtn) activeSelectedBtn.classList.remove('selected');
        state.selectedTargetIds = [];
      }
    };
  }
}

// SEER ACTION REVEALER
function showSeerReveal(targetId) {
  DOM.seerRevealCard.style.display = 'flex';
  
  if (isRoleBlockedByProstitute('seer')) {
    DOM.seerRevealResult.innerText = "BỊ CẤM CHỨC NĂNG (CON ĐĨ NGỦ CÙNG)";
    DOM.seerRevealResult.style.color = "var(--color-werewolf)";
    return;
  }
  
  const player = state.players.find(p => p.id === targetId);
  const isWolf = (player.role === 'werewolf' || (player.role === 'wildchild' && state.wildChildTurned));
  
  DOM.seerRevealResult.innerText = isWolf ? "PHE MA SÓI" : "PHE DÂN LÀNG";
  DOM.seerRevealResult.style.color = isWolf ? "var(--color-werewolf)" : "var(--color-bodyguard)";
}

// NIGHT SCREEN SKIP/CONFIRM ACTION
function handleNightSkip() {
  // Clear any inputs for current role
  state.selectedTargetIds = [];
  witchHealSelected = false;
  
  const roleId = state.nightRolesQueue[state.currentQueueIndex];
  
  // Only log to host temp log if the role is alive
  if (isRoleAlive(roleId)) {
    appendToNightLog(`${ROLES[roleId].name}: Không thực hiện hành động.`);
  }
  
  state.currentQueueIndex++;
  processNextNightRole();
}

async function handleNightConfirm() {
  const roleId = state.nightRolesQueue[state.currentQueueIndex];
  
  if (roleId === 'lovers') {
    handleNightActionSaved(roleId);
    return;
  }
  
  // Validate selection counts
  if (roleId === 'cupid' && state.selectedTargetIds.length !== 2) {
    await showCustomAlert("Vui lòng chọn đủ 2 người yêu nhau.");
    return;
  }
  
  if (roleId === 'prostitute' && state.selectedTargetIds.length === 0) {
    if (await showCustomConfirm("Xác nhận Con đĩ KHÔNG ngủ cùng ai đêm nay?")) {
      handleNightActionSaved(roleId);
    }
    return;
  }
  
  if (roleId === 'bodyguard' && state.selectedTargetIds.length === 0) {
    if (await showCustomConfirm("Xác nhận Bảo vệ KHÔNG chọn ai đêm nay?")) {
      handleNightActionSaved(roleId);
    }
    return;
  }
  
  if (roleId === 'werewolf' && state.selectedTargetIds.length === 0) {
    if (await showCustomConfirm("Xác nhận Sói KHÔNG cắn ai đêm nay?")) {
      handleNightActionSaved(roleId);
    }
    return;
  }
  
  if (roleId === 'seer' && state.selectedTargetIds.length === 0) {
    if (await showCustomConfirm("Xác nhận Tiên tri KHÔNG soi ai đêm nay?")) {
      handleNightActionSaved(roleId);
    }
    return;
  }
  
  if (roleId === 'troublemaker' && state.selectedTargetIds.length === 0) {
    if (await showCustomConfirm("Xác nhận Kẻ phá hoại KHÔNG cấm chat ai?")) {
      handleNightActionSaved(roleId);
    }
    return;
  }
  
  if (roleId === 'piper' && state.selectedTargetIds.length === 0) {
    if (await showCustomConfirm("Xác nhận Kẻ thổi sáo KHÔNG thôi miên ai?")) {
      handleNightActionSaved(roleId);
    }
    return;
  }
  
  if (roleId === 'hunter' && state.selectedTargetIds.length === 0) {
    if (await showCustomConfirm("Xác nhận Thợ săn KHÔNG ngắm bắn ai đêm nay?")) {
      handleNightActionSaved(roleId);
    }
    return;
  }
  
  // Confirm with input
  handleNightActionSaved(roleId);
}

function handleNightActionSaved(roleId) {
  const targetName = (id) => state.players.find(p => p.id === id).name;
  setTimeout(saveGameState, 0); // Defer save after state logic finishes
  
  switch (roleId) {
    case 'cupid':
      state.nightActions.cupidTargets = [...state.selectedTargetIds];
      state.lovers = [...state.selectedTargetIds];
      appendToNightLog(`Thần tình yêu ghép đôi: ${targetName(state.lovers[0])} ❤️ ${targetName(state.lovers[1])}`);
      // Dynamically insert lovers step after cupid on Night 1
      state.nightRolesQueue.splice(state.currentQueueIndex + 1, 0, 'lovers');
      break;
      
    case 'lovers':
      appendToNightLog(`Cặp đôi thức dậy giao tiếp.`);
      break;
      
    case 'prostitute':
      state.nightActions.prostituteTarget = state.selectedTargetIds[0] || null;
      if (state.nightActions.prostituteTarget) {
        appendToNightLog(`Con đĩ ngủ cùng: ${targetName(state.nightActions.prostituteTarget)}`);
      } else {
        appendToNightLog(`Con đĩ: không ngủ cùng ai.`);
      }
      break;
      
    case 'bodyguard':
      state.nightActions.bodyguardTarget = state.selectedTargetIds[0] || null;
      if (state.nightActions.bodyguardTarget) {
        state.lastBodyguardTarget = state.nightActions.bodyguardTarget;
        appendToNightLog(`Bảo vệ: bảo vệ ${targetName(state.nightActions.bodyguardTarget)}`);
      } else {
        state.lastBodyguardTarget = null;
        appendToNightLog(`Bảo vệ: không bảo vệ ai.`);
      }
      break;
      
    case 'werewolf':
      state.nightActions.werewolfTarget = state.selectedTargetIds[0] || null;
      if (state.nightActions.werewolfTarget) {
        appendToNightLog(`Ma sói cắn: ${targetName(state.nightActions.werewolfTarget)}`);
      } else {
        appendToNightLog(`Ma sói: không cắn ai.`);
      }
      break;
      
    case 'seer':
      state.nightActions.seerTarget = state.selectedTargetIds[0] || null;
      if (state.nightActions.seerTarget) {
        appendToNightLog(`Tiên tri soi: ${targetName(state.nightActions.seerTarget)}`);
      } else {
        appendToNightLog(`Tiên tri: không soi ai.`);
      }
      break;
      
    case 'witch':
      state.nightActions.witchAction.heal = witchHealSelected;
      if (DOM.witchPotionPoison.classList.contains('selected') && state.selectedTargetIds.length === 1) {
        state.nightActions.witchAction.poisonTarget = state.selectedTargetIds[0];
      } else {
        state.nightActions.witchAction.poisonTarget = null;
      }
      
      let witchLog = "Phù thủy: ";
      if (state.nightActions.witchAction.heal) {
        state.witchHealUsed = true;
        witchLog += `cứu sống ${targetName(state.nightActions.werewolfTarget)}. `;
      }
      if (state.nightActions.witchAction.poisonTarget) {
        state.witchPoisonUsed = true;
        witchLog += `ném độc ${targetName(state.nightActions.witchAction.poisonTarget)}.`;
      }
      if (!state.nightActions.witchAction.heal && !state.nightActions.witchAction.poisonTarget) {
        witchLog += "không sử dụng bình thuốc nào.";
      }
      appendToNightLog(witchLog);
      break;
      
    case 'troublemaker':
      state.nightActions.troublemakerTarget = state.selectedTargetIds[0] || null;
      if (state.nightActions.troublemakerTarget) {
        appendToNightLog(`Kẻ phá hoại cấm chat: ${targetName(state.nightActions.troublemakerTarget)}`);
      } else {
        appendToNightLog(`Kẻ phá hoại: không cấm chat ai.`);
      }
      break;
      
    case 'piper':
      state.nightActions.piperTargets = [...state.selectedTargetIds];
      state.nightActions.piperTargets.forEach(id => {
        const player = state.players.find(p => p.id === id);
        if (player) player.charmed = true;
      });
      if (state.nightActions.piperTargets.length > 0) {
        const charmedNames = state.nightActions.piperTargets.map(id => targetName(id)).join(", ");
        appendToNightLog(`Kẻ thổi sáo thôi miên: ${charmedNames}`);
      } else {
        appendToNightLog(`Kẻ thổi sáo: không thôi miên ai.`);
      }
      break;

    case 'hunter':
      state.nightActions.hunterTarget = state.selectedTargetIds[0] || null;
      const hunterPlayer = state.players.find(p => p.role === 'hunter');
      if (hunterPlayer) {
        hunterPlayer.hunterTarget = state.nightActions.hunterTarget;
      }
      if (state.nightActions.hunterTarget) {
        appendToNightLog(`Thợ săn nhắm bắn sẵn: ${targetName(state.nightActions.hunterTarget)}`);
      } else {
        appendToNightLog(`Thợ săn: không nhắm bắn ai.`);
      }
      break;
  }
  
  state.currentQueueIndex++;
  processNextNightRole();
}

function appendToNightLog(text) {
  const formatted = `<div class="night-log-item">✨ ${text}</div>`;
  if (DOM.nightTempLog.innerText === "Chưa có sự kiện nào xảy ra...") {
    DOM.nightTempLog.innerHTML = formatted;
  } else {
    DOM.nightTempLog.innerHTML += formatted;
  }
}

// PROCESS NIGHT ACTION CALCULATIONS (NIGHT TO DAY)
function finishNightPhase() {
  const targetName = (id) => state.players.find(p => p.id === id).name;
  state.dayDeaths = [];
  
  // 1. Log Night Phase Header
  addLog(`--- Diễn biến Đêm ${state.nightNum} ---`, 'night');
  
  // Determine blocked roles by Prostitute
  const blockedRoles = [];
  Object.keys(ROLES).forEach(roleId => {
    if (isRoleBlockedByProstitute(roleId)) {
      blockedRoles.push(roleId);
    }
  });

  // 2. Log Cupid Link (Linked on Night 1)
  if (state.nightNum === 1 && state.nightRolesQueue.includes('cupid')) {
    if (state.nightActions.cupidTargets.length === 2) {
      const p1 = targetName(state.nightActions.cupidTargets[0]);
      const p2 = targetName(state.nightActions.cupidTargets[1]);
      addLog(`[Cupid] Ghép đôi tình nhân: ${p1} ❤️ ${p2}.`);
    }
  }

  // 3. Log Prostitute sleep targets
  if (state.nightRolesQueue.includes('prostitute')) {
    if (state.nightActions.prostituteTarget) {
      addLog(`[Con đĩ] Đã ngủ cùng ${targetName(state.nightActions.prostituteTarget)} đêm nay.`);
    } else {
      addLog(`[Con đĩ] Đêm nay không ngủ cùng ai.`);
    }
  }

  // 4. Log Bodyguard protection targets
  if (state.nightRolesQueue.includes('bodyguard')) {
    if (blockedRoles.includes('bodyguard')) {
      state.nightActions.bodyguardTarget = null;
      addLog(`[Bảo vệ] Bị Con đĩ ngủ cùng, không thể bảo vệ ai.`);
    } else if (state.nightActions.bodyguardTarget) {
      addLog(`[Bảo vệ] Bảo vệ ${targetName(state.nightActions.bodyguardTarget)} đêm nay.`);
    } else {
      addLog(`[Bảo vệ] Đêm nay không bảo vệ ai.`);
    }
  }

  // 5. Log Werewolves block targets (actual bites are processed in outcomes section)
  if (state.nightRolesQueue.includes('werewolf')) {
    if (blockedRoles.includes('werewolf')) {
      state.nightActions.werewolfTarget = null;
      addLog(`[Ma sói] Bị Con đĩ ngủ cùng (đàn chỉ còn 1 sói), không thể cắn ai.`);
    }
  }

  // 6. Log Seer scan targets
  if (state.nightRolesQueue.includes('seer')) {
    if (blockedRoles.includes('seer')) {
      state.nightActions.seerTarget = null;
      addLog(`[Tiên tri] Bị Con đĩ ngủ cùng, không thể soi ai.`);
    } else if (state.nightActions.seerTarget) {
      const seerTarget = state.players.find(p => p.id === state.nightActions.seerTarget);
      const isWolf = (seerTarget.role === 'werewolf' || (seerTarget.role === 'wildchild' && state.wildChildTurned));
      addLog(`[Tiên tri] Soi ${seerTarget.name} (kết quả: ${isWolf ? 'Phe Ma Sói' : 'Phe Dân Làng'}).`);
    } else {
      addLog(`[Tiên tri] Đêm nay không soi ai.`);
    }
  }

  // 7. Log Witch potion targets
  if (state.nightRolesQueue.includes('witch')) {
    if (blockedRoles.includes('witch')) {
      state.nightActions.witchAction.heal = false;
      state.nightActions.witchAction.poisonTarget = null;
      addLog(`[Phù thủy] Bị Con đĩ ngủ cùng, không thể sử dụng bình thuốc.`);
    } else {
      let witchUsed = false;
      if (state.nightActions.witchAction.heal) {
        state.witchHealUsed = true;
        addLog(`[Phù thủy] Sử dụng Bình Cứu cứu sống ${targetName(state.nightActions.werewolfTarget)}.`);
        witchUsed = true;
      }
      if (state.nightActions.witchAction.poisonTarget) {
        state.witchPoisonUsed = true;
        addLog(`[Phù thủy] Sử dụng Bình Độc đầu độc ${targetName(state.nightActions.witchAction.poisonTarget)}.`);
        witchUsed = true;
      }
      if (!witchUsed) {
        addLog(`[Phù thủy] Đêm nay không sử dụng bình thuốc nào.`);
      }
    }
  }

  // 8. Log Troublemaker silence targets
  if (state.nightRolesQueue.includes('troublemaker')) {
    if (blockedRoles.includes('troublemaker')) {
      state.nightActions.troublemakerTarget = null;
      addLog(`[Kẻ phá hoại] Bị Con đĩ ngủ cùng, không thể cấm chat ai.`);
    } else if (state.nightActions.troublemakerTarget) {
      const silencedPlayer = state.players.find(p => p.id === state.nightActions.troublemakerTarget);
      if (silencedPlayer && silencedPlayer.alive) {
        silencedPlayer.silenced = true;
        state.silencedPlayerId = state.nightActions.troublemakerTarget;
        addLog(`[Kẻ phá hoại] Khóa mõm ${silencedPlayer.name} trong ngày hôm nay.`);
      }
    } else {
      addLog(`[Kẻ phá hoại] Đêm nay không cấm chat ai.`);
    }
  } else {
    state.silencedPlayerId = null;
  }

  // 9. Log Piper charm targets
  if (state.nightRolesQueue.includes('piper')) {
    if (blockedRoles.includes('piper')) {
      state.nightActions.piperTargets.forEach(id => {
        const p = state.players.find(player => player.id === id);
        if (p) p.charmed = false;
      });
      state.nightActions.piperTargets = [];
      addLog(`[Kẻ thổi sáo] Bị Con đĩ ngủ cùng, không thể thôi miên ai.`);
    } else if (state.nightActions.piperTargets.length > 0) {
      state.nightActions.piperTargets.forEach(id => {
        const player = state.players.find(p => p.id === id);
        if (player) player.charmed = true;
      });
      const charmedNames = state.nightActions.piperTargets.map(id => targetName(id)).join(', ');
      addLog(`[Kẻ thổi sáo] Thôi miên: ${charmedNames}.`);
    } else {
      addLog(`[Kẻ thổi sáo] Đêm nay không thôi miên ai.`);
    }
  }

  // 10. Log Hunter aim targets
  if (state.nightRolesQueue.includes('hunter')) {
    if (blockedRoles.includes('hunter')) {
      const hunter = state.players.find(p => p.role === 'hunter');
      if (hunter) hunter.hunterTarget = null;
      addLog(`[Thợ săn] Bị Con đĩ ngủ cùng, không thể ngắm bắn ai.`);
    } else if (state.nightActions.hunterTarget) {
      const hunterPlayer = state.players.find(p => p.role === 'hunter');
      if (hunterPlayer) {
        hunterPlayer.hunterTarget = state.nightActions.hunterTarget;
      }
      addLog(`[Thợ săn] Đã ngắm bắn sẵn ${targetName(state.nightActions.hunterTarget)} đề phòng khi chết.`);
    } else {
      addLog(`[Thợ săn] Đêm nay không ngắm bắn ai.`);
    }
  }

  // ==========================================
  // OUTCOMES SECTION (Night calculations apply)
  // ==========================================
  const wolfVictimId = state.nightActions.werewolfTarget;
  const protectId = state.nightActions.bodyguardTarget;
  const poisonId = state.nightActions.witchAction.poisonTarget;
  const healActive = state.nightActions.witchAction.heal;
  
  // 1. Process Wolf attack
  if (wolfVictimId) {
    const victim = state.players.find(p => p.id === wolfVictimId);
    
    // Check if saved
    if (wolfVictimId === protectId) {
      addLog(`[Bảo vệ] Bảo vệ cứu sống ${targetName(protectId)} khỏi bị Sói cắn.`);
    } else if (healActive) {
      addLog(`[Phù thủy] Dùng bình cứu cứu sống ${targetName(wolfVictimId)} khỏi bị Sói cắn.`);
    } else {
      // Check Bán sói (Wild Child) special rule
      if (victim.role === 'wildchild') {
        victim.role = 'werewolf';
        state.wildChildTurned = true;
        addLog(`[Bán sói] ${victim.name} bị Ma sói cắn trúng nhưng không chết, biến thành Ma sói!`);
      } else {
        state.dayDeaths.push(victim);
        addLog(`[Ma sói] Cắn chết ${victim.name}.`);
      }
    }
  }
  
  // 2. Process Witch Poison
  if (poisonId) {
    const poisonVictim = state.players.find(p => p.id === poisonId);
    if (!state.dayDeaths.includes(poisonVictim)) {
      state.dayDeaths.push(poisonVictim);
    }
    addLog(`[Phù thủy] Đầu độc chết ${poisonVictim.name}.`);
  }
  
  // 3. Process Cupid Lovers Link (Cascade deaths)
  let checkLovers = true;
  while (checkLovers) {
    checkLovers = false;
    if (state.lovers.length === 2) {
      const p1 = state.players.find(p => p.id === state.lovers[0]);
      const p2 = state.players.find(p => p.id === state.lovers[1]);
      
      const p1Dead = !p1.alive || state.dayDeaths.includes(p1);
      const p2Dead = !p2.alive || state.dayDeaths.includes(p2);
      
      if (p1Dead && !p2Dead && !state.dayDeaths.includes(p2)) {
        state.dayDeaths.push(p2);
        addLog(`[Cupid] ${p2.name} chết đau đớn theo người yêu ${p1.name}.`);
        checkLovers = true;
      } else if (p2Dead && !p1Dead && !state.dayDeaths.includes(p1)) {
        state.dayDeaths.push(p1);
        addLog(`[Cupid] ${p1.name} chết đau đớn theo người yêu ${p2.name}.`);
        checkLovers = true;
      }
    }
  }
  
  // 4. Process Hunter Shot Link (Cascade deaths)
  const hunter = state.players.find(p => p.role === 'hunter');
  if (hunter && ( !hunter.alive || state.dayDeaths.includes(hunter) )) {
    if (hunter.hunterTarget) {
      const hunterVictim = state.players.find(p => p.id === hunter.hunterTarget);
      if (hunterVictim && hunterVictim.alive && !state.dayDeaths.includes(hunterVictim)) {
        state.dayDeaths.push(hunterVictim);
        addLog(`[Thợ săn] Chết, bắn kéo theo bia ngắm bắn ${hunterVictim.name}.`);
        
        // Check Cupid Lovers again (if hunter victim was in love)
        if (state.lovers.length === 2) {
          const partnerId = state.lovers.find(id => id !== hunterVictim.id);
          const partner = state.players.find(p => p.id === partnerId);
          if (state.lovers.includes(hunterVictim.id) && partner.alive && !state.dayDeaths.includes(partner)) {
            state.dayDeaths.push(partner);
            addLog(`[Cupid] ${partner.name} chết sầu thảm theo người yêu ${hunterVictim.name}.`);
          }
        }
      }
    }
  }
  
  // Commit all deaths
  state.dayDeaths.forEach(p => {
    p.alive = false;
  });
  
  // Increment day count and log day header
  state.dayNum = state.nightNum;
  addLog(`--- Diễn biến Sáng ${state.dayNum} ---`, 'day');
  
  // Start Day Phase Screen
  startDayPhase();
}

// DAY PHASE SETUP
function startDayPhase() {
  state.phase = 'day_announcement';
  DOM.dayTitleText.innerText = `☀️ Ngày ${state.dayNum}`;
  
  // Display announcements
  if (state.dayDeaths.length === 0) {
    DOM.dayAnnouncements.innerHTML = `
      <div style="text-align: center; width: 100%;">
        <span style="font-size: 1.5rem; display: block; margin-bottom: 6px;">☮️</span>
        <span style="font-size: 1.1rem; font-weight: 700; color: var(--color-bodyguard);">Đêm bình yên! Không ai bị chết.</span>
      </div>
    `;
  } else {
    let deathsHTML = `<div style="width: 100%;">`;
    deathsHTML += `<span style="font-size: 1.1rem; font-weight: 700; color: var(--color-werewolf); display: block; margin-bottom: 8px;">💀 Đêm qua có người chết:</span>`;
    deathsHTML += `<ul style="list-style-position: inside; padding-left: 10px; display: flex; flex-direction: column; gap: 6px;">`;
    state.dayDeaths.forEach(p => {
      const roleStr = state.mode === 'manual' ? "" : ` (${ROLES[p.role].name})`;
      deathsHTML += `<li><strong>${p.name}</strong>${roleStr}</li>`;
    });
    deathsHTML += `</ul>`;
    deathsHTML += `</div>`;
    DOM.dayAnnouncements.innerHTML = deathsHTML;
  }
  
  // Setup discussion timer
  state.timerSeconds = 180;
  state.timerRunning = false;
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.timerInterval = null;
  updateTimerDisplay();
  DOM.btnTimerToggle.innerText = "Bắt đầu";
  DOM.btnTimerToggle.className = "btn btn-primary btn-sm";
  
  // Setup voting button & players list
  state.votedPlayerId = null;
  DOM.btnDayVote.disabled = true;
  renderDayPlayersList();
  renderSilencedIndicators();
  
  // Check instant win conditions
  if (checkWinConditions()) return;
  
  showScreen('day');
}

function renderSilencedIndicators() {
  DOM.silencedIndicatorsList.innerHTML = '';
  if (state.silencedPlayerId) {
    const player = state.players.find(p => p.id === state.silencedPlayerId);
    if (player && player.alive) {
      DOM.silencedIndicatorsList.innerHTML = `⚠️ <strong>${player.name}</strong> bị Kẻ phá hoại cấm chat/biểu quyết hôm nay!`;
    }
  }
}

// DISCUSSION TIMER FUNCTIONS
function toggleTimer() {
  if (state.timerRunning) {
    // Pause
    clearInterval(state.timerInterval);
    state.timerInterval = null;
    state.timerRunning = false;
    DOM.btnTimerToggle.innerText = "Tiếp tục";
    DOM.btnTimerToggle.className = "btn btn-primary btn-sm";
  } else {
    // Start
    state.timerRunning = true;
    DOM.btnTimerToggle.innerText = "Tạm dừng";
    DOM.btnTimerToggle.className = "btn btn-secondary btn-sm";
    state.timerInterval = setInterval(() => {
      state.timerSeconds--;
      if (state.timerSeconds <= 0) {
        state.timerSeconds = 0;
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        state.timerRunning = false;
        DOM.btnTimerToggle.innerText = "Hết giờ";
        DOM.btnTimerToggle.disabled = true;
        // Pulse red animation to timer
        document.getElementById('timer-circle-element').style.borderColor = 'var(--color-werewolf)';
        document.getElementById('timer-circle-element').style.boxShadow = '0 0 25px rgba(255, 59, 48, 0.6)';
      }
      updateTimerDisplay();
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  state.timerRunning = false;
  state.timerSeconds = 180;
  DOM.btnTimerToggle.innerText = "Bắt đầu";
  DOM.btnTimerToggle.className = "btn btn-primary btn-sm";
  DOM.btnTimerToggle.disabled = false;
  document.getElementById('timer-circle-element').style.borderColor = 'var(--accent)';
  document.getElementById('timer-circle-element').style.boxShadow = '0 0 10px var(--accent-glow)';
  updateTimerDisplay();
}

function adjustTimer(diff) {
  state.timerSeconds = Math.max(0, state.timerSeconds + diff);
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const m = Math.floor(state.timerSeconds / 60).toString().padStart(2, '0');
  const s = (state.timerSeconds % 60).toString().padStart(2, '0');
  DOM.timerDisplay.innerText = `${m}:${s}`;
}

// DAY VOTING LIST RENDERER
function renderDayPlayersList() {
  DOM.dayPlayersList.innerHTML = '';
  
  state.players.forEach(player => {
    const btn = document.createElement('button');
    btn.className = 'target-btn';
    
    if (!player.alive) {
      // Dead player: disable and show skull
      btn.disabled = true;
      btn.classList.add('disabled');
      btn.innerHTML = `<span style="font-size: 1.1rem; margin-right: 4px;">💀</span> <span style="text-decoration: line-through; opacity: 0.5;">${player.name}</span>`;
    } else {
      // Alive player
      if (player.id === state.silencedPlayerId) {
        btn.innerHTML = `<div>${player.name}</div><div style="font-size: 0.68rem; color: var(--color-troublemaker); margin-top: 2px; font-weight: 500;">🔇 Cấm phát biểu</div>`;
      } else {
        btn.innerText = player.name;
      }
      
      // Keep selection state highlighted (e.g. on F5 recovery)
      if (state.votedPlayerId === player.id) {
        btn.classList.add('selected');
      }
      
      btn.onclick = () => {
        if (btn.classList.contains('selected')) {
          btn.classList.remove('selected');
          state.votedPlayerId = null;
          DOM.btnDayVote.disabled = true;
        } else {
          const currentSelectedBtn = DOM.dayPlayersList.querySelector('.target-btn.selected');
          if (currentSelectedBtn) currentSelectedBtn.classList.remove('selected');
          
          btn.classList.add('selected');
          state.votedPlayerId = player.id;
          DOM.btnDayVote.disabled = false;
        }
        
        saveGameState(); // Save state when voting selection changes!
      };
    }
    
    DOM.dayPlayersList.appendChild(btn);
  });
}

// DAY ACTIONS: VOTE OUT OR SKIP
async function handleDaySkipVote() {
  if (await showCustomConfirm("Xác nhận BỎ QUA treo cổ hôm nay?")) {
    addLog(`[Tòa án] Ngày ${state.dayNum}: Dân làng thống nhất bỏ qua biểu quyết treo cổ.`);
    prepareNextNight();
  }
}

function handleDayExecuteVote() {
  if (!state.votedPlayerId) return;
  const votedPlayer = state.players.find(p => p.id === state.votedPlayerId);
  
  startDefensePhase(votedPlayer);
}

function startDefensePhase(player) {
  // Pause discussion timer if running
  if (state.timerRunning) {
    toggleTimer(); // This pauses it
  }
  
  state.defenseSeconds = 60;
  DOM.modalDefensePlayer.innerText = player.name;
  DOM.defenseTimerDisplay.innerText = state.defenseSeconds;
  
  DOM.defenseModal.classList.add('active');
  
  if (state.defenseInterval) clearInterval(state.defenseInterval);
  
  state.defenseInterval = setInterval(() => {
    state.defenseSeconds--;
    DOM.defenseTimerDisplay.innerText = state.defenseSeconds;
    
    if (state.defenseSeconds <= 0) {
      clearInterval(state.defenseInterval);
      state.defenseInterval = null;
      // Auto execute
      DOM.defenseModal.classList.remove('active');
      executePlayer(player);
    }
  }, 1000);
}

function handleDefensePardon() {
  if (state.defenseInterval) {
    clearInterval(state.defenseInterval);
    state.defenseInterval = null;
  }
  DOM.defenseModal.classList.remove('active');
  addLog(`[Tòa án] Ngày ${state.dayNum}: Dân làng quyết định THA BỔNG cho người chơi ${DOM.modalDefensePlayer.innerText}.`);
  
  // End of day, transition to night immediately
  prepareNextNight();
}

function handleDefenseExecute() {
  if (state.defenseInterval) {
    clearInterval(state.defenseInterval);
    state.defenseInterval = null;
  }
  DOM.defenseModal.classList.remove('active');
  
  const votedPlayer = state.players.find(p => p.id === state.votedPlayerId);
  executePlayer(votedPlayer);
}

function executePlayer(player) {
  addLog(`[Tòa án] Ngày ${state.dayNum}: Treo cổ hình phạt ${player.name}.`, 'day');
  
  player.alive = false;
  const roleName = state.mode === 'manual' ? '' : ` (${ROLES[player.role].name})`;
  addLog(`[Cái chết] ${player.name}${roleName} đã bị treo cổ.`);
  
  // 1. Check Tanner (Chán đời) instant win
  if (player.role === 'tanner') {
    declareWinner('tanner');
    return;
  }
  
  // 2. Process Cupid lovers link
  if (state.lovers.includes(player.id)) {
    const partnerId = state.lovers.find(id => id !== player.id);
    const partner = state.players.find(p => p.id === partnerId);
    if (partner.alive) {
      partner.alive = false;
      addLog(`[Cupid] ${partner.name} chết sầu khổ theo tình nhân bị treo cổ ${player.name}.`);
    }
  }
  
  // 3. Process Hunter trigger
  const hunter = state.players.find(p => p.role === 'hunter');
  // If hunter dies today (either by vote or by lovers link)
  if (hunter && !hunter.alive) {
    if (hunter.hunterTarget) {
      const hunterVictim = state.players.find(p => p.id === hunter.hunterTarget);
      if (hunterVictim && hunterVictim.alive) {
        hunterVictim.alive = false;
        addLog(`[Thợ săn] Chết, bắn kéo theo mục tiêu ngắm bắn ${hunterVictim.name}.`);
        
        // Cupid lover check for hunter victim
        if (state.lovers.includes(hunterVictim.id)) {
          const partnerId = state.lovers.find(id => id !== hunterVictim.id);
          const partner = state.players.find(p => p.id === partnerId);
          if (partner.alive) {
            partner.alive = false;
            addLog(`[Cupid] ${partner.name} chết theo tình nhân bị bắn ${hunterVictim.name}.`);
          }
        }
      }
    }
  }
  
  // Check win conditions
  if (checkWinConditions()) return;
  
  // Go to next night
  prepareNextNight();
}

function prepareNextNight() {
  state.nightNum++;
  startNightPhase();
}

// WIN CONDITION CHECKER
function checkWinConditions() {
  // Count living players
  const wolves = state.players.filter(p => p.alive && (p.role === 'werewolf' || (p.role === 'wildchild' && state.wildChildTurned)));
  const humans = state.players.filter(p => p.alive && !(p.role === 'werewolf' || (p.role === 'wildchild' && state.wildChildTurned)));
  const piper = state.players.find(p => p.role === 'piper');
  const livingPlayers = state.players.filter(p => p.alive);
  
  // 1. Piper win condition: all living players except piper are charmed
  if (piper && piper.alive) {
    const otherLiving = livingPlayers.filter(p => p.role !== 'piper');
    const allCharmed = otherLiving.every(p => p.charmed);
    if (otherLiving.length > 0 && allCharmed) {
      declareWinner('piper');
      return true;
    }
  }
  
  // 2. Lovers special win condition: if they are 1 wolf + 1 human, they must both be the last ones alive to win
  const bothLoversAlive = state.lovers.length === 2 && state.players.every(p => !state.lovers.includes(p.id) || p.alive);
  let isLoversDifferentAlignments = false;
  if (state.lovers.length === 2) {
    const p1 = state.players.find(p => p.id === state.lovers[0]);
    const p2 = state.players.find(p => p.id === state.lovers[1]);
    const p1Wolf = (p1.role === 'werewolf' || (p1.role === 'wildchild' && state.wildChildTurned));
    const p2Wolf = (p2.role === 'werewolf' || (p2.role === 'wildchild' && state.wildChildTurned));
    isLoversDifferentAlignments = p1Wolf !== p2Wolf;
  }

  if (bothLoversAlive && isLoversDifferentAlignments) {
    if (livingPlayers.length === 2) {
      declareWinner('lovers');
      return true;
    }
    // If they are different alignments and both alive with others, neither werewolf nor villager can win yet.
    return false;
  }
  
  // 3. Werewolves win: Wolf count >= human count
  if (wolves.length >= humans.length) {
    declareWinner('werewolf');
    return true;
  }
  
  // 4. Villagers win: all wolves are dead
  if (wolves.length === 0) {
    declareWinner('villager');
    return true;
  }
  
  return false; // Game continues
}

// DECLARE GAME OVER
function declareWinner(winnerFaction) {
  state.phase = 'game_over';
  
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.timerInterval = null;
  
  // Archive history to localStorage and clear active game state
  localStorage.setItem('werewolf_game_history_archive', JSON.stringify(state.history));
  localStorage.removeItem('werewolf_game_state');
  
  // Style and text winner
  let themeColor = 'var(--accent)';
  let icon = '🏆';
  let title = 'GAME OVER';
  
  switch (winnerFaction) {
    case 'villager':
      themeColor = 'var(--color-bodyguard)';
      icon = '🛡️';
      title = 'DÂN LÀNG THẮNG';
      addLog("--- Kết quả: Dân Làng Chiến Thắng ---", 'info');
      break;
    case 'werewolf':
      themeColor = 'var(--color-werewolf)';
      icon = '🐺';
      title = 'MA SÓI THẮNG';
      addLog("--- Kết quả: Phe Ma Sói Chiến Thắng ---", 'info');
      break;
    case 'tanner':
      themeColor = 'var(--color-tanner)';
      icon = '🤡';
      title = 'CHÁN ĐỜI THẮNG';
      addLog("--- Kết quả: Kẻ Chán Đời Bị Treo Cổ & Chiến Thắng ---", 'info');
      break;
    case 'piper':
      themeColor = 'var(--color-piper)';
      icon = '🪈';
      title = 'KẺ THỔI SÁO THẮNG';
      addLog("--- Kết quả: Kẻ Thổi Sáo Thôi Miên Toàn Bộ Làng & Chiến Thắng ---", 'info');
      break;
    case 'lovers':
      themeColor = 'var(--color-cupid)';
      icon = '💘';
      title = 'CẶP ĐÔI THẮNG';
      addLog("--- Kết quả: Cặp Đôi Yêu Nhau Phá Vỡ Mọi Luật Lệ & Chiến Thắng ---", 'info');
      break;
  }
  
  // Apply styles
  DOM.winnerIcon.innerText = icon;
  DOM.winnerTitle.innerText = title;
  DOM.winnerTitle.style.color = themeColor;
  DOM.winnerShowcasePanel.style.borderColor = themeColor;
  DOM.winnerShowcasePanel.style.boxShadow = `0 0 20px ${themeColor}55`;
  DOM.winnerShowcasePanel.style.background = `linear-gradient(135deg, ${themeColor}1a 0%, rgba(18, 19, 38, 0.7) 100%)`;
  
  // Render log
  renderHistoryLogs();
  showScreen('gameOver');
}

// RESTART GAME
function restartGame() {
  state.phase = 'setup';
  state.players = [];
  setMode('auto');
  resetPlayerNames();
  renderRoleConfigs();
  updateSetupStatus();
  showScreen('setup');
  
  // Clear saved game state
  localStorage.removeItem('werewolf_game_state');
}

// PERSISTENCE & CUSTOM DIALOGS HELPERS
function saveGameState() {
  if (state.phase !== 'setup') {
    localStorage.setItem('werewolf_game_state', JSON.stringify(state));
  } else {
    localStorage.removeItem('werewolf_game_state');
  }
}

function loadGameState() {
  const saved = localStorage.getItem('werewolf_game_state');
  if (!saved) return;
  
  try {
    const parsed = JSON.parse(saved);
    if (!parsed || parsed.phase === 'setup') return;
    
    // Restore state properties
    state.mode = parsed.mode;
    state.players = parsed.players;
    state.roleCounts = parsed.roleCounts;
    state.history = parsed.history || [];
    state.phase = parsed.phase;
    state.nightNum = parsed.nightNum;
    state.dayNum = parsed.dayNum;
    state.nightActions = parsed.nightActions;
    state.lovers = parsed.lovers || [];
    state.lastBodyguardTarget = parsed.lastBodyguardTarget;
    state.witchHealUsed = parsed.witchHealUsed;
    state.witchPoisonUsed = parsed.witchPoisonUsed;
    state.wildChildTurned = parsed.wildChildTurned;
    state.nightRolesQueue = parsed.nightRolesQueue || [];
    state.currentQueueIndex = parsed.currentQueueIndex || 0;
    state.selectedTargetIds = parsed.selectedTargetIds || [];
    state.votedPlayerId = parsed.votedPlayerId;
    state.dayDeaths = parsed.dayDeaths || [];
    state.silencedPlayerId = parsed.silencedPlayerId;
    state.currentRevealIndex = parsed.currentRevealIndex || 0;
    state.timerSeconds = parsed.timerSeconds || 180;
    state.timerRunning = false; // Always pause timer on refresh
    
    // Redirect to the appropriate screen
    if (state.phase === 'reveal') {
      showScreen('reveal');
      // Update reveal screen views based on currentRevealIndex
      if (state.currentRevealIndex < state.players.length) {
        showRevealPassState(state.players[state.currentRevealIndex]);
      }
    } else if (state.phase === 'manual_assign') {
      showScreen('manualAssign');
      initManualAssignScreen();
    } else if (state.phase === 'night') {
      showScreen('night');
      processNextNightRole(); // This will resume the current night queue role
    } else if (state.phase === 'day_announcement' || state.phase === 'day_discussion') {
      showScreen('day');
      DOM.dayTitleText.innerText = `☀️ Ngày ${state.dayNum}`;
      
      // Re-display announcements
      if (state.dayDeaths.length === 0) {
        DOM.dayAnnouncements.innerHTML = `
          <div style="text-align: center; width: 100%;">
            <span style="font-size: 1.5rem; display: block; margin-bottom: 6px;">☮️</span>
            <span style="font-size: 1.1rem; font-weight: 700; color: var(--color-bodyguard);">Đêm bình yên! Không ai bị chết.</span>
          </div>
        `;
      } else {
        let deathsHTML = `<div style="width: 100%;">`;
        deathsHTML += `<span style="font-size: 1.1rem; font-weight: 700; color: var(--color-werewolf); display: block; margin-bottom: 8px;">💀 Đêm qua có người chết:</span>`;
        deathsHTML += `<ul style="list-style-position: inside; padding-left: 10px; display: flex; flex-direction: column; gap: 6px;">`;
        state.dayDeaths.forEach(p => {
          const roleStr = state.mode === 'manual' ? "" : ` (${ROLES[p.role].name})`;
          deathsHTML += `<li><strong>${p.name}</strong>${roleStr}</li>`;
        });
        deathsHTML += `</ul>`;
        deathsHTML += `</div>`;
        DOM.dayAnnouncements.innerHTML = deathsHTML;
      }
      
      updateTimerDisplay();
      DOM.btnTimerToggle.innerText = "Bắt đầu";
      DOM.btnTimerToggle.className = "btn btn-primary btn-sm";
      DOM.btnDayVote.disabled = !state.votedPlayerId;
      renderDayPlayersList();
      renderSilencedIndicators();
    } else if (state.phase === 'game_over') {
      // Find winner faction
      const wolves = state.players.filter(p => p.alive && (p.role === 'werewolf' || (p.role === 'wildchild' && state.wildChildTurned)));
      const livingPlayers = state.players.filter(p => p.alive);
      let winnerFaction = 'villager';
      
      const bothLoversAlive = state.lovers.length === 2 && state.players.every(p => !state.lovers.includes(p.id) || p.alive);
      let isLoversDifferentAlignments = false;
      if (state.lovers.length === 2) {
        const p1 = state.players.find(p => p.id === state.lovers[0]);
        const p2 = state.players.find(p => p.id === state.lovers[1]);
        const p1Wolf = (p1.role === 'werewolf' || (p1.role === 'wildchild' && state.wildChildTurned));
        const p2Wolf = (p2.role === 'werewolf' || (p2.role === 'wildchild' && state.wildChildTurned));
        isLoversDifferentAlignments = p1Wolf !== p2Wolf;
      }
      
      if (bothLoversAlive && isLoversDifferentAlignments && livingPlayers.length === 2) {
        winnerFaction = 'lovers';
      } else if (wolves.length === 0) {
        winnerFaction = 'villager';
      } else {
        winnerFaction = 'werewolf';
      }
      
      declareWinner(winnerFaction);
    }
  } catch (e) {
    console.error("Failed to load game state", e);
  }
}

function showCustomAlert(msg) {
  return new Promise((resolve) => {
    DOM.customAlertMessage.innerText = msg;
    DOM.customAlertModal.classList.add('active');
    
    DOM.btnCustomAlertOk.onclick = () => {
      DOM.customAlertModal.classList.remove('active');
      resolve();
    };
  });
}

function showCustomConfirm(msg) {
  return new Promise((resolve) => {
    DOM.customConfirmMessage.innerText = msg;
    DOM.customConfirmModal.classList.add('active');
    
    DOM.btnCustomConfirmOk.onclick = () => {
      DOM.customConfirmModal.classList.remove('active');
      resolve(true);
    };
    
    DOM.btnCustomConfirmCancel.onclick = () => {
      DOM.customConfirmModal.classList.remove('active');
      resolve(false);
    };
  });
}

async function handleLogoClick() {
  if (state.phase === 'setup') return;
  
  const confirmCancel = await showCustomConfirm("Bạn có chắc chắn muốn hủy ván chơi hiện tại và quay về màn hình cài đặt không?");
  if (confirmCancel) {
    restartGame();
  }
}

function openHistoryModal() {
  DOM.historyModalLogs.innerHTML = '';
  
  let historyLogs = [];
  if (state.phase !== 'setup') {
    historyLogs = state.history || [];
  } else {
    const archived = localStorage.getItem('werewolf_game_history_archive');
    if (archived) {
      try {
        historyLogs = JSON.parse(archived) || [];
      } catch (e) {
        console.error("Failed to parse archived logs", e);
      }
    }
  }
  
  if (historyLogs.length === 0) {
    DOM.historyModalLogs.innerHTML = `<p style="text-align: center; color: var(--text-muted); margin-top: 20px;">Chưa có lịch sử ván chơi.</p>`;
  } else {
    historyLogs.forEach(log => {
      DOM.historyModalLogs.innerHTML += formatHistoryLog(log.text);
    });
  }
  
  DOM.historyModal.classList.add('active');
}

function closeHistoryModal() {
  DOM.historyModal.classList.remove('active');
}

function formatHistoryLog(logText) {
  if (logText.startsWith('---')) {
    return `<div class="log-divider">${logText}</div>`;
  }
  
  // Parse tag like [Tag] Message
  const match = logText.match(/^\[(.*?)\] (.*)$/);
  if (match) {
    const tag = match[1];
    const message = match[2];
    let tagClass = 'log-tag-default';
    
    if (tag === 'Vai trò') tagClass = 'log-tag-role';
    else if (tag === 'Ma sói') tagClass = 'log-tag-werewolf';
    else if (tag === 'Bảo vệ') tagClass = 'log-tag-bodyguard';
    else if (tag === 'Tiên tri') tagClass = 'log-tag-seer';
    else if (tag === 'Phù thủy') tagClass = 'log-tag-witch';
    else if (tag === 'Con đĩ') tagClass = 'log-tag-prostitute';
    else if (tag === 'Cupid') tagClass = 'log-tag-cupid';
    else if (tag === 'Thợ săn') tagClass = 'log-tag-hunter';
    else if (tag === 'Tòa án') tagClass = 'log-tag-court';
    else if (tag === 'Cái chết') tagClass = 'log-tag-death';
    else if (tag === 'Bán sói') tagClass = 'log-tag-wildchild';
    else if (tag === 'Kẻ phá hoại') tagClass = 'log-tag-troublemaker';
    else if (tag === 'Kẻ thổi sáo') tagClass = 'log-tag-piper';
    
    return `<div class="log-item-line"><span class="log-badge ${tagClass}">${tag}</span><span class="log-msg">${message}</span></div>`;
  }
  
  return `<div class="log-item-line">${logText}</div>`;
}

// START RUNTIME ON WINDOW LOAD
window.onload = init;
