"use strict";

/* ==========================================================================
   GAME STATE
   ========================================================================== */
const CHARACTER_ORDER = ['marcos', 'sara', 'pablo', 'diego', 'ana'];

const state = {
  selections: [],       // [{ playerNum, characterKey }] in the order players picked
  targetScore: 5,        // points needed to win the tournament
  participants: [],      // [{ key, isHuman, playerNum }] built once selection ends
  scores: {},             // characterKey -> tournament points
  round: 0,
  minigameBag: [],        // shuffled queue of minigame ids (refilled when empty)
  lastResultOrder: []     // last round's ranked results, for the results screen
};

function resetTournamentProgress() {
  state.scores = {};
  state.participants.forEach(p => { state.scores[p.key] = 0; });
  state.round = 0;
  state.minigameBag = [];
}

function resetEverything() {
  state.selections = [];
  state.targetScore = 5;
  state.participants = [];
  state.scores = {};
  state.round = 0;
  state.minigameBag = [];
}

/* ==========================================================================
   CHARACTERS
   ========================================================================== */
const SKIN = '#E8B48C';

const CHARACTERS = {
  marcos: {
    key: 'marcos', name: 'Marcos', role: 'Padre', age: 49, height: 190,
    difficulty: 1.7, outfit: '#3A5BA0', accent: '#2C4581',
    traits: ['Calvo', 'Cejas y nariz grandes', 'El más alto de todos'],
    svg: () => svgWrap(`
      ${bodyBase('#3A5BA0', '#2C4581')}
      ${headBase(SKIN)}
      <!-- bald shine -->
      <ellipse cx="52" cy="52" rx="10" ry="6" fill="#fff" opacity=".22"/>
      <!-- big eyebrows -->
      <rect x="41" y="58" width="16" height="5.5" rx="2.5" fill="#5b4636"/>
      <rect x="63" y="58" width="16" height="5.5" rx="2.5" fill="#5b4636"/>
      <!-- eyes -->
      <circle cx="50" cy="70" r="3.2" fill="#2b2b2b"/>
      <circle cx="70" cy="70" r="3.2" fill="#2b2b2b"/>
      <!-- big nose -->
      <ellipse cx="60" cy="79" rx="6.5" ry="8" fill="#d99f76"/>
      <!-- smile -->
      <path d="M50 90 Q60 98 70 90" stroke="#7a4a2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    `)
  },
  sara: {
    key: 'sara', name: 'Sara', role: 'Madre', age: 48, height: 160,
    difficulty: 1.3, outfit: '#E0607B', accent: '#B94A61',
    traits: ['Pelo castaño liso', 'Corto hasta el cuello'],
    svg: () => svgWrap(`
      ${bodyBase('#E0607B', '#B94A61')}
      <!-- bob hair (back layer, behind head) -->
      <path d="M24 74 Q22 18 60 16 Q98 18 96 74 L96 108 Q88 116 80 106 L80 78 Q60 86 40 78 L40 106 Q32 116 24 108 Z" fill="#7B4B29"/>
      ${headBase(SKIN)}
      <!-- center part -->
      <path d="M60 20 L60 40" stroke="#5f3a1f" stroke-width="1.6" opacity=".5"/>
      <!-- eyes -->
      <circle cx="50" cy="70" r="3.2" fill="#2b2b2b"/>
      <circle cx="70" cy="70" r="3.2" fill="#2b2b2b"/>
      <!-- nose + smile -->
      <path d="M60 74 Q63 80 60 82" stroke="#c98f68" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M50 90 Q60 97 70 90" stroke="#7a4a2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <!-- fringe over forehead -->
      <path d="M28 58 Q30 30 60 28 Q90 30 92 58 Q76 44 60 46 Q44 44 28 58 Z" fill="#7B4B29"/>
    `)
  },
  pablo: {
    key: 'pablo', name: 'Pablo', role: 'Hijo mayor', age: 14, height: 177,
    difficulty: 1.8, outfit: '#4CAF83', accent: '#399367',
    traits: ['Taper fade', 'Pelo ondulado (no rizado)'],
    svg: () => svgWrap(`
      ${bodyBase('#4CAF83', '#399367')}
      ${headBase(SKIN)}
      <!-- taper fade sides (short, darker near ears) -->
      <path d="M27 66 Q26 50 34 42 L34 66 Q30 70 27 66 Z" fill="#9c7a52"/>
      <path d="M93 66 Q94 50 86 42 L86 66 Q90 70 93 66 Z" fill="#9c7a52"/>
      <!-- wavy top hair (bumps, not curls) -->
      <path d="M30 44 Q34 28 44 33 Q50 24 60 31 Q70 24 76 33 Q86 28 90 44 Q78 36 68 41 Q60 35 52 41 Q42 36 30 44 Z" fill="#B08655"/>
      <!-- eyes -->
      <circle cx="50" cy="70" r="3" fill="#2b2b2b"/>
      <circle cx="70" cy="70" r="3" fill="#2b2b2b"/>
      <!-- smile -->
      <path d="M50 89 Q60 96 70 89" stroke="#7a4a2f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    `)
  },
  diego: {
    key: 'diego', name: 'Diego', role: 'Hijo mediano', age: 12, height: 170,
    difficulty: 1.2, outfit: '#F0964B', accent: '#D6803A',
    traits: ['Pelo negro rizado'],
    svg: () => svgWrap(`
      ${bodyBase('#F0964B', '#D6803A')}
      ${headBase(SKIN)}
      <!-- curly clusters -->
      <g fill="#1c1c1c">
        <circle cx="34" cy="46" r="8"/>
        <circle cx="46" cy="36" r="9"/>
        <circle cx="60" cy="32" r="9.5"/>
        <circle cx="74" cy="36" r="9"/>
        <circle cx="86" cy="46" r="8"/>
        <circle cx="28" cy="58" r="7.5"/>
        <circle cx="92" cy="58" r="7.5"/>
        <circle cx="40" cy="28" r="6.5"/>
        <circle cx="80" cy="28" r="6.5"/>
        <circle cx="60" cy="24" r="6"/>
      </g>
      <!-- eyes -->
      <circle cx="50" cy="70" r="3" fill="#2b2b2b"/>
      <circle cx="70" cy="70" r="3" fill="#2b2b2b"/>
      <!-- smile -->
      <path d="M50 89 Q60 97 70 89" stroke="#7a4a2f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    `)
  },
  ana: {
    key: 'ana', name: 'Ana', role: 'Hija pequeña', age: 11, height: 140,
    difficulty: 1.0, outfit: '#B07BE0', accent: '#9560C9',
    traits: ['Coleta'],
    svg: () => svgWrap(`
      ${bodyBase('#B07BE0', '#9560C9')}
      <!-- ponytail (behind head) -->
      <path d="M92 46 Q112 52 108 74 Q104 92 90 88 Q100 68 88 52 Z" fill="#8A5A34"/>
      <ellipse cx="97" cy="50" rx="4" ry="3" fill="#5f3a1f"/>
      ${headBase(SKIN)}
      <!-- hair cap -->
      <path d="M27 58 Q26 26 60 24 Q94 26 93 58 Q90 40 76 36 Q68 44 60 40 Q52 44 44 36 Q30 40 27 58 Z" fill="#8A5A34"/>
      <!-- eyes -->
      <circle cx="50" cy="70" r="3.1" fill="#2b2b2b"/>
      <circle cx="70" cy="70" r="3.1" fill="#2b2b2b"/>
      <!-- smile -->
      <path d="M51 89 Q60 96 69 89" stroke="#7a4a2f" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    `)
  }
};

function bodyBase(outfit, shade) {
  return `
    <ellipse cx="60" cy="210" rx="34" ry="6" fill="#000" opacity=".18"/>
    <rect x="38" y="176" width="15" height="34" rx="6" fill="${shade}"/>
    <rect x="67" y="176" width="15" height="34" rx="6" fill="${shade}"/>
    <ellipse cx="45.5" cy="211" rx="10" ry="5" fill="#2c2c3a"/>
    <ellipse cx="74.5" cy="211" rx="10" ry="5" fill="#2c2c3a"/>
    <rect x="12" y="126" width="17" height="48" rx="8.5" fill="${outfit}"/>
    <rect x="91" y="126" width="17" height="48" rx="8.5" fill="${outfit}"/>
    <circle cx="20.5" cy="176" r="7.5" fill="${SKIN}"/>
    <circle cx="99.5" cy="176" r="7.5" fill="${SKIN}"/>
    <rect x="28" y="118" width="64" height="64" rx="20" fill="${outfit}"/>
  `;
}
function headBase(skin) {
  return `
    <rect x="52" y="92" width="16" height="20" fill="${skin}"/>
    <circle cx="60" cy="66" r="34" fill="${skin}"/>
  `;
}
function svgWrap(inner) {
  return `<svg viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="xMidYMax meet">${inner}</svg>`;
}

/** Renders an avatar sized to a given pixel height (width follows the 120:220 ratio). */
function renderAvatar(key, heightPx) {
  const w = Math.round(heightPx * (120 / 220));
  return `<div class="mini-avatar" style="height:${heightPx}px;width:${w}px">${CHARACTERS[key].svg()}</div>`;
}

/** Height scaled proportionally to the character's real height, for the selection cards. */
function avatarHeightForCard(key) {
  const cm = CHARACTERS[key].height;
  return Math.round(90 + (cm - 140) * 0.85); // Ana(140)->90px ... Marcos(190)->132.5px... scaled below in CSS stage
}

/* ==========================================================================
   UTILITIES
   ========================================================================== */
const root = document.getElementById('screen-root');
const scoreboardEl = document.getElementById('scoreboard');
const fxLayer = document.getElementById('fx-layer');

function setScreen(html) {
  root.innerHTML = html;
  root.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}
function $(sel, scope) { return (scope || document).querySelector(sel); }
function $all(sel, scope) { return [...(scope || document).querySelectorAll(sel)]; }

function randRange(min, max) { return min + Math.random() * (max - min); }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function burstConfetti(count = 40) {
  const colors = ['#FFC93C', '#FF6B6B', '#45D9C0', '#FF7EB6', '#5AA9FF'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDuration = randRange(1.8, 3.2) + 's';
    el.style.opacity = randRange(.7, 1);
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }
}

/* ==========================================================================
   SCREEN: START
   ========================================================================== */
function showStartScreen() {
  resetEverything();
  scoreboardEl.classList.add('hidden');
  setScreen(`
    <div class="start-screen">
      <div class="start-emoji-row">🏆🎮🎉</div>
      <h1 class="title-hero">TORNEO<br><span class="accent">FAMILIAR</span></h1>
      <p class="subtitle">Elige tu personaje, compite en minijuegos por turnos y consigue puntos para ser el campeón de la familia.</p>
      <div class="family-strip">
        ${CHARACTER_ORDER.map(k => renderAvatar(k, 56)).join('')}
      </div>
      <div class="btn-row">
        <button class="btn btn-lg" id="btn-start">¡Empezar!</button>
      </div>
    </div>
  `);
  $('#btn-start').addEventListener('click', () => showCharacterSelectScreen());
}

/* ==========================================================================
   CHARACTER SELECTION
   ========================================================================== */
function showCharacterSelectScreen() {
  const nextPlayerNum = state.selections.length + 1;

  if (nextPlayerNum > 5) {
    showFinalConfigScreen();
    return;
  }

  const takenKeys = state.selections.map(s => s.characterKey);
  const canStart = state.selections.length >= 1;

  setScreen(`
    <div class="select-header">
      <div class="player-badge">JUGADOR ${nextPlayerNum} — ELIGE TU PERSONAJE</div>
      ${takenKeys.length ? `
        <div class="taken-strip">
          ${state.selections.map(s => `
            <div class="taken-chip">
              ${renderAvatar(s.characterKey, 26)}
              <span>${CHARACTERS[s.characterKey].name} · J${s.playerNum}</span>
            </div>
          `).join('')}
        </div>` : ''}
    </div>

    <div class="char-grid" id="char-grid">
      ${CHARACTER_ORDER.map(key => characterCardHTML(key, takenKeys)).join('')}
    </div>

    ${canStart ? `
      <div class="start-tournament-bar">
        <p>${state.selections.length} jugador${state.selections.length > 1 ? 'es' : ''} humano${state.selections.length > 1 ? 's' : ''} · ${5 - state.selections.length} bot${5 - state.selections.length === 1 ? '' : 's'} restante${5 - state.selections.length === 1 ? '' : 's'}</p>
        <button class="btn btn-mint btn-lg" id="btn-start-tournament">START · EMPEZAR TORNEO</button>
      </div>
    ` : ''}
  `);

  $all('.char-card:not(.taken) .choose-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.closest('.char-card').dataset.key;
      state.selections.push({ playerNum: nextPlayerNum, characterKey: key });
      showCharacterSelectScreen();
    });
  });

  const startBtn = $('#btn-start-tournament');
  if (startBtn) startBtn.addEventListener('click', () => showFinalConfigScreen());
}

function characterCardHTML(key, takenKeys) {
  const c = CHARACTERS[key];
  const isTaken = takenKeys.includes(key);
  const owner = state.selections.find(s => s.characterKey === key);
  const diffPct = Math.round((c.difficulty / 1.8) * 100);
  return `
    <div class="char-card ${isTaken ? 'taken' : ''}" data-key="${key}">
      <div class="avatar-stage">${renderAvatar(key, avatarHeightForCard(key) + 40)}</div>
      <h3>${c.name.toUpperCase()}</h3>
      <div class="role">${c.role}</div>
      <div class="stats">
        <span class="stat">${c.age} años</span>
        <span class="stat">${c.height} cm</span>
      </div>
      <div class="traits">${c.traits.join(' · ')}</div>
      <div class="difficulty">
        <div class="difficulty-label">Nivel de IA</div>
        <div class="difficulty-bar"><span style="width:${diffPct}%"></span></div>
      </div>
      ${isTaken
        ? `<div class="taken-overlay">Elegido por Jugador ${owner ? owner.playerNum : '?'}</div>`
        : `<button class="btn choose-btn">Elegir</button>`}
    </div>
  `;
}

/* ==========================================================================
   FINAL CONFIG SCREEN (goal score + summary)
   ========================================================================== */
function buildParticipants() {
  state.participants = CHARACTER_ORDER.map(key => {
    const sel = state.selections.find(s => s.characterKey === key);
    return { key, isHuman: !!sel, playerNum: sel ? sel.playerNum : null };
  });
}

function showFinalConfigScreen() {
  buildParticipants();
  scoreboardEl.classList.add('hidden');

  const goals = [3, 5, 7, 10, 15];

  setScreen(`
    <div class="eyebrow" style="margin-top:6px">Configuración final</div>
    <h2 class="title-hero" style="font-size:2rem">¡Casi listos!</h2>
    <div class="config-grid">
      <div class="panel">
        <h3 style="margin-bottom:10px">Meta de puntos</h3>
        <div class="goal-options" id="goal-options">
          ${goals.map(g => `<button class="goal-chip ${g === state.targetScore ? 'active' : ''}" data-goal="${g}">${g}</button>`).join('')}
        </div>
      </div>
      <div class="panel">
        <h3 style="margin-bottom:10px">Participantes</h3>
        <div class="summary-list">
          ${state.participants.map(p => `
            <div class="summary-row">
              ${renderAvatar(p.key, 40)}
              <span class="name">${CHARACTERS[p.key].name}</span>
              ${p.isHuman
                ? `<span class="tag tag-human">👤 Jugador ${p.playerNum}</span>`
                : `<span class="tag tag-bot">🤖 Bot</span>`}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
    <div class="btn-row">
      <button class="btn btn-secondary" id="btn-back">Volver a elegir</button>
      <button class="btn btn-lg btn-mint" id="btn-start-final">START TOURNAMENT</button>
    </div>
  `);

  $all('.goal-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      state.targetScore = parseInt(chip.dataset.goal);
      $all('.goal-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  $('#btn-back').addEventListener('click', () => {
    state.selections.pop();
    showCharacterSelectScreen();
  });

  $('#btn-start-final').addEventListener('click', () => {
    resetTournamentProgress();
    startTournament();
  });
}

/* ==========================================================================
   SCOREBOARD
   ========================================================================== */
function renderScoreboard(bumpKey) {
  scoreboardEl.classList.remove('hidden');
  const maxScore = Math.max(0, ...state.participants.map(p => state.scores[p.key] || 0));
  scoreboardEl.innerHTML = state.participants.map(p => {
    const pts = state.scores[p.key] || 0;
    const isLeader = pts === maxScore && maxScore > 0;
    return `
      <div class="score-chip ${isLeader ? 'leader' : ''} ${bumpKey === p.key ? 'bump' : ''}">
        ${renderAvatar(p.key, 30)}
        <span>
          <div class="sc-name">${CHARACTERS[p.key].name}</div>
          <div class="sc-role">${p.isHuman ? '👤' : '🤖'}</div>
        </span>
        <span class="sc-points">${pts}</span>
      </div>
    `;
  }).join('');
}

/* ==========================================================================
   MINIGAME BAG (avoids repeats until every minigame has been played once)
   ========================================================================== */
function nextMinigame() {
  if (state.minigameBag.length === 0) {
    state.minigameBag = shuffle(MINIGAMES.map(g => g.id));
  }
  const id = state.minigameBag.shift();
  return MINIGAMES.find(g => g.id === id);
}

/* ==========================================================================
   TOURNAMENT CONTROLLER
   ========================================================================== */
function startTournament() {
  playRound();
}

function playRound() {
  state.round++;
  const game = nextMinigame();
  renderScoreboard();

  setScreen(`
    <div class="round-intro">
      <div class="round-tag">Ronda ${state.round} · Meta: ${state.targetScore} puntos</div>
      <div style="font-size:3rem">${game.icon}</div>
      <h2 class="game-name">${game.name}</h2>
      <p class="game-desc">${game.desc}</p>
      <button class="btn btn-lg" id="btn-play-round">Empezar minijuego</button>
    </div>
  `);
  $('#btn-play-round').addEventListener('click', () => runTurns(game, 0, {}));
}

function runTurns(game, index, roundScores) {
  if (index >= state.participants.length) {
    finishRound(game, roundScores);
    return;
  }
  const participant = state.participants[index];
  renderScoreboard();

  if (participant.isHuman) {
    showHumanTurnIntro(game, participant, () => {
      playHumanTurn(game, participant, (score) => {
        roundScores[participant.key] = score;
        runTurns(game, index + 1, roundScores);
      });
    });
  } else {
    playBotTurn(game, participant, (score) => {
      roundScores[participant.key] = score;
      runTurns(game, index + 1, roundScores);
    });
  }
}

function showHumanTurnIntro(game, participant, onReady) {
  const c = CHARACTERS[participant.key];
  setScreen(`
    <div class="turn-intro">
      <div class="round-tag">${game.icon} ${game.name}</div>
      <div class="turn-avatar">${renderAvatar(participant.key, 150)}</div>
      <h2>TURNO DE ${c.name.toUpperCase()}</h2>
      <p class="turn-sub">Jugador ${participant.playerNum} · ${c.name}, prepárate y pasa el dispositivo</p>
      <button class="btn btn-lg btn-coral" id="btn-ready">¡Estoy listo!</button>
    </div>
  `);
  $('#btn-ready').addEventListener('click', onReady);
}

function playHumanTurn(game, participant, onScore) {
  setScreen(`
    <div class="game-stage" id="game-stage"></div>
  `);
  const stage = $('#game-stage');
  game.playHuman(stage, participant, (score) => onScore(clamp(Math.round(score), 0, 9999)));
}

function playBotTurn(game, participant, onScore) {
  const c = CHARACTERS[participant.key];
  setScreen(`
    <div class="bot-playing">
      <div class="round-tag">${game.icon} ${game.name}</div>
      ${renderAvatar(participant.key, 130)}
      <h2>${c.name} está jugando...</h2>
      <div class="bot-thinking-bar"><span id="bot-bar"></span></div>
    </div>
  `);
  const bar = $('#bot-bar');
  const duration = randRange(900, 1500);
  requestAnimationFrame(() => {
    bar.style.transitionDuration = duration + 'ms';
    bar.style.width = '100%';
  });
  setTimeout(() => {
    const score = game.simulateBot(c.difficulty);
    onScore(clamp(Math.round(score), 0, 9999));
  }, duration + 150);
}

function finishRound(game, roundScores) {
  const ranked = state.participants
    .map(p => ({ key: p.key, score: roundScores[p.key] || 0, isHuman: p.isHuman }))
    .sort((a, b) => b.score - a.score);

  const topScore = ranked[0].score;
  const tiedWinners = ranked.filter(r => r.score === topScore);
  const winner = tiedWinners[Math.floor(Math.random() * tiedWinners.length)];

  state.scores[winner.key] = (state.scores[winner.key] || 0) + 1;
  state.lastResultOrder = ranked;

  renderScoreboard(winner.key);
  burstConfetti(30);

  const reachedGoal = state.scores[winner.key] >= state.targetScore;

  setScreen(`
    <div class="round-intro" style="min-height:auto;padding-top:6px;">
      <div class="round-tag">Resultados · ${game.name}</div>
      <h2 class="game-name">${renderAvatar(winner.key, 60)}</h2>
      <div class="point-banner">🏅 ${CHARACTERS[winner.key].name} gana la ronda (+1 punto)</div>
    </div>
    <div class="results-list">
      ${ranked.map((r, i) => `
        <div class="result-row ${r.key === winner.key ? 'winner' : ''}" style="animation-delay:${i * 90}ms">
          <div class="rank">${i + 1}</div>
          ${renderAvatar(r.key, 40)}
          <div class="r-name">${CHARACTERS[r.key].name} ${r.isHuman ? '👤' : '🤖'}</div>
          <div class="r-score">${r.score} pts</div>
        </div>
      `).join('')}
    </div>
    <div class="btn-row">
      <button class="btn btn-lg" id="btn-continue">${reachedGoal ? 'Ver ganador del torneo' : 'Siguiente ronda'}</button>
    </div>
  `);

  $('#btn-continue').addEventListener('click', () => {
    if (reachedGoal) {
      showVictoryScreen(winner.key);
    } else {
      playRound();
    }
  });
}

/* ==========================================================================
   VICTORY SCREEN
   ========================================================================== */
function showVictoryScreen(winnerKey) {
  scoreboardEl.classList.add('hidden');
  burstConfetti(80);
  const classification = state.participants
    .map(p => ({ key: p.key, score: state.scores[p.key] || 0, isHuman: p.isHuman }))
    .sort((a, b) => b.score - a.score);

  setScreen(`
    <div class="victory-screen">
      <div class="victory-trophy">🏆</div>
      <div class="eyebrow">¡Campeón del torneo!</div>
      ${renderAvatar(winnerKey, 170)}
      <h1 class="victory-name">${CHARACTERS[winnerKey].name.toUpperCase()}</h1>
      <p class="subtitle">Ha llegado a ${state.scores[winnerKey]} puntos y gana el Torneo Familiar 🎉</p>
      <div class="results-list">
        ${classification.map((r, i) => `
          <div class="result-row ${r.key === winnerKey ? 'winner' : ''}" style="animation-delay:${i * 90}ms">
            <div class="rank">${i + 1}</div>
            ${renderAvatar(r.key, 40)}
            <div class="r-name">${CHARACTERS[r.key].name} ${r.isHuman ? '👤' : '🤖'}</div>
            <div class="r-score">${r.score} pts</div>
          </div>
        `).join('')}
      </div>
      <div class="btn-row">
        <button class="btn btn-lg btn-mint" id="btn-replay">Jugar de nuevo</button>
        <button class="btn btn-secondary" id="btn-reselect">Elegir personajes</button>
      </div>
    </div>
  `);

  $('#btn-replay').addEventListener('click', () => {
    resetTournamentProgress();
    startTournament();
  });
  $('#btn-reselect').addEventListener('click', () => showStartScreen());
}

/* ==========================================================================
   BOTS — difficulty helper
   ========================================================================== */
// difficulty ranges roughly 1.0 (Ana) .. 1.8 (Pablo). Used by each minigame's
// simulateBot() to bias score, reaction time or accuracy, always with some
// randomness so results are never perfectly predictable.
function difficultyFactor(difficulty) {
  return (difficulty - 1.0) / 0.8; // normalizes 1.0-1.8 -> 0-1
}

/* ==========================================================================
   MINIGAMES
   Each minigame exposes: id, name, desc, icon,
   playHuman(stageEl, participant, onDone(score)),
   simulateBot(difficulty) -> score
   ========================================================================== */
const MINIGAMES = [];

// ---- 1. Reacción Rápida ----------------------------------------------------
MINIGAMES.push({
  id: 'reaction',
  name: 'Reacción Relámpago',
  desc: 'Espera a que la zona se ponga verde y toca lo más rápido posible. ¡Si tocas antes, pierdes!',
  icon: '⚡',
  playHuman(stage, participant, onDone) {
    stage.innerHTML = `
      <div class="game-hud"><span class="pill">Toca en cuanto se ponga verde</span></div>
      <div class="game-arena"><div class="reaction-zone wait" id="rzone">ESPERA...</div></div>
    `;
    const zone = $('#rzone', stage);
    let phase = 'wait';
    let goTime = 0;
    const delay = randRange(1200, 3600);
    const timer = setTimeout(() => {
      if (phase !== 'wait') return;
      phase = 'go';
      zone.classList.remove('wait');
      zone.classList.add('go');
      zone.textContent = '¡AHORA! TOCA';
      goTime = performance.now();
    }, delay);

    zone.addEventListener('click', function handler() {
      if (phase === 'wait') {
        clearTimeout(timer);
        phase = 'early';
        zone.classList.remove('wait');
        zone.classList.add('early');
        zone.textContent = '¡Muy pronto! 0 puntos';
        zone.removeEventListener('click', handler);
        setTimeout(() => onDone(0), 800);
      } else if (phase === 'go') {
        const ms = performance.now() - goTime;
        phase = 'done';
        const score = clamp(Math.round(1000 - ms), 50, 1000);
        zone.textContent = `¡${Math.round(ms)} ms! +${score} pts`;
        zone.removeEventListener('click', handler);
        setTimeout(() => onDone(score), 800);
      }
    });
  },
  simulateBot(difficulty) {
    const f = difficultyFactor(difficulty);
    const baseMs = 470 - f * 300; // faster bots for higher difficulty
    const ms = clamp(baseMs + randRange(-70, 70), 140, 650);
    return clamp(Math.round(1000 - ms), 50, 1000);
  }
});

// ---- 2. Puntería Relámpago --------------------------------------------------
MINIGAMES.push({
  id: 'targets',
  name: 'Puntería Relámpago',
  desc: 'Toca las estrellas que van apareciendo antes de que desaparezcan. ¡8 segundos!',
  icon: '⭐',
  playHuman(stage, participant, onDone) {
    stage.innerHTML = `
      <div class="game-hud">
        <span class="pill">⏱️ <span id="tgt-time">8.0</span>s</span>
        <span class="pill">Puntos: <span id="tgt-score">0</span></span>
      </div>
      <div class="game-arena" id="tgt-arena"></div>
    `;
    const arena = $('#tgt-arena', stage);
    const scoreEl = $('#tgt-score', stage);
    const timeEl = $('#tgt-time', stage);
    let score = 0, timeLeft = 8000, active = true;

    function spawn() {
      if (!active) return;
      const dot = document.createElement('div');
      dot.className = 'target-dot';
      dot.textContent = '⭐';
      dot.style.left = randRange(6, 78) + '%';
      dot.style.top = randRange(6, 78) + '%';
      arena.appendChild(dot);
      const life = setTimeout(() => dot.remove(), 800);
      dot.addEventListener('click', () => {
        if (!active) return;
        clearTimeout(life);
        score += 10;
        scoreEl.textContent = score;
        dot.remove();
      }, { once: true });
    }

    const spawnInt = setInterval(spawn, 620);
    spawn();
    const tick = setInterval(() => {
      timeLeft -= 100;
      timeEl.textContent = Math.max(0, timeLeft / 1000).toFixed(1);
      if (timeLeft <= 0) {
        active = false;
        clearInterval(spawnInt);
        clearInterval(tick);
        $all('.target-dot', arena).forEach(d => d.remove());
        setTimeout(() => onDone(score), 400);
      }
    }, 100);
  },
  simulateBot(difficulty) {
    const f = difficultyFactor(difficulty);
    const hitProb = clamp(0.42 + f * 0.45 + randRange(-0.08, 0.08), 0.15, 0.97);
    const spawns = Math.round(8000 / 620);
    let hits = 0;
    for (let i = 0; i < spawns; i++) if (Math.random() < hitProb) hits++;
    return hits * 10;
  }
});

// ---- 3. Memoria Musical -----------------------------------------------------
MINIGAMES.push({
  id: 'memory',
  name: 'Memoria Musical',
  desc: 'Observa la secuencia de colores y repítela pulsando en el mismo orden. ¡Cada ronda es más larga!',
  icon: '🧠',
  playHuman(stage, participant, onDone) {
    stage.innerHTML = `
      <div class="game-hud"><span class="pill" id="mem-status">Memoriza la secuencia…</span></div>
      <div class="memory-grid" id="mem-grid">
        <div class="memory-tile mt-0" data-i="0"></div>
        <div class="memory-tile mt-1" data-i="1"></div>
        <div class="memory-tile mt-2" data-i="2"></div>
        <div class="memory-tile mt-3" data-i="3"></div>
      </div>
    `;
    const status = $('#mem-status', stage);
    const tiles = $all('.memory-tile', stage);
    let sequence = [];
    let level = 0;
    let playerIdx = 0;
    let accepting = false;
    let finished = false;

    function addStep() {
      sequence.push(Math.floor(Math.random() * 4));
      level++;
    }
    function playSequence() {
      accepting = false;
      status.textContent = `Nivel ${level} — Memoriza…`;
      let i = 0;
      const int = setInterval(() => {
        if (i > 0) tiles[sequence[i - 1]].classList.remove('lit');
        if (i >= sequence.length) {
          clearInterval(int);
          setTimeout(() => {
            accepting = true;
            playerIdx = 0;
            status.textContent = 'Tu turno: repite la secuencia';
          }, 350);
          return;
        }
        tiles[sequence[i]].classList.add('lit');
        i++;
      }, 550);
    }
    tiles.forEach(t => {
      t.addEventListener('click', () => {
        if (!accepting || finished) return;
        const idx = parseInt(t.dataset.i);
        t.classList.add('lit');
        setTimeout(() => t.classList.remove('lit'), 200);
        if (idx === sequence[playerIdx]) {
          playerIdx++;
          if (playerIdx === sequence.length) {
            accepting = false;
            status.textContent = '¡Bien! Siguiente nivel…';
            setTimeout(() => { addStep(); playSequence(); }, 650);
          }
        } else {
          accepting = false;
          finished = true;
          status.textContent = `¡Fallaste en el nivel ${level}!`;
          const score = Math.max(0, (level - 1) * 10);
          setTimeout(() => onDone(score), 800);
        }
      });
    });
    addStep();
    setTimeout(playSequence, 650);
  },
  simulateBot(difficulty) {
    const f = difficultyFactor(difficulty);
    const base = 2.4 + f * 4.4;
    const level = Math.max(1, Math.round(base + randRange(-1, 1)));
    return level * 10;
  }
});

// ---- 4. Esquiva Bloques ------------------------------------------------------
MINIGAMES.push({
  id: 'dodge',
  name: 'Esquiva Bloques',
  desc: 'Mueve tu personaje a los lados y esquiva los bloques que caen durante 10 segundos.',
  icon: '🧱',
  playHuman(stage, participant, onDone) {
    stage.innerHTML = `
      <div class="game-hud"><span class="pill">Esquiva 10 segundos</span></div>
      <div class="game-arena" id="dg-arena">
        <div class="dodge-player" id="dg-player" style="left:44%"></div>
      </div>
      <div class="dodge-controls">
        <button class="dodge-btn" id="dg-left" aria-label="Izquierda">◀</button>
        <button class="dodge-btn" id="dg-right" aria-label="Derecha">▶</button>
      </div>
    `;
    const arena = $('#dg-arena', stage);
    const player = $('#dg-player', stage);
    let playerX = 44;
    let alive = true;
    let elapsed = 0;
    let spawnTimer = 0;
    let blocks = [];

    function movePlayer(dx) {
      playerX = clamp(playerX + dx, 0, 92);
      player.style.left = playerX + '%';
    }
    $('#dg-left', stage).addEventListener('click', () => movePlayer(-9));
    $('#dg-right', stage).addEventListener('click', () => movePlayer(9));
    function keyHandler(e) {
      if (e.key === 'ArrowLeft') movePlayer(-9);
      if (e.key === 'ArrowRight') movePlayer(9);
    }
    window.addEventListener('keydown', keyHandler);

    let last = performance.now();
    function frame(now) {
      if (!alive) return;
      const dt = now - last;
      last = now;
      elapsed += dt;
      spawnTimer -= dt;

      if (spawnTimer <= 0) {
        spawnTimer = Math.max(360, 900 - elapsed / 14);
        const b = document.createElement('div');
        b.className = 'dodge-block';
        const bx = randRange(2, 86);
        b.style.left = bx + '%';
        b.style.top = '-40px';
        arena.appendChild(b);
        blocks.push({ el: b, x: bx, y: -40 });
      }

      const arenaH = arena.clientHeight;
      const arenaW = arena.clientWidth;
      const playerPx = (playerX / 100) * arenaW;

      blocks.forEach(b => {
        b.y += (1.1 + elapsed / 4200) * dt * 0.15;
        b.el.style.top = b.y + 'px';
        if (b.y > arenaH - 44 && b.y < arenaH) {
          const bx = (b.x / 100) * arenaW;
          if (Math.abs(bx - playerPx) < 32) alive = false;
        }
      });
      blocks = blocks.filter(b => {
        if (b.y > arenaH + 10) { b.el.remove(); return false; }
        return true;
      });

      if (elapsed >= 10000) alive = false;

      if (!alive) {
        window.removeEventListener('keydown', keyHandler);
        const survivedFrac = clamp(elapsed / 10000, 0, 1);
        const score = Math.round(survivedFrac * 100) + (elapsed >= 10000 ? 20 : 0);
        setTimeout(() => onDone(score), 350);
        return;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  },
  simulateBot(difficulty) {
    const f = difficultyFactor(difficulty);
    const survivalChance = clamp(0.45 + f * 0.5, 0.35, 0.98);
    const maxMs = 10000;
    let survived = maxMs;
    for (let t = 500; t <= maxMs; t += 500) {
      if (Math.random() > survivalChance) { survived = t; break; }
    }
    const frac = survived / maxMs;
    return Math.round(frac * 100) + (survived >= maxMs ? 20 : 0);
  }
});

// ---- 5. Precisión Perfecta ---------------------------------------------------
MINIGAMES.push({
  id: 'precision',
  name: 'Precisión Perfecta',
  desc: 'Pulsa "¡YA!" cuando la barra pase por la zona verde. 5 intentos, ¡cuanto más centrado mejor!',
  icon: '🎯',
  playHuman(stage, participant, onDone) {
    stage.innerHTML = `
      <div class="game-hud"><span class="pill">Intento <span id="pr-count">1</span>/5</span> <span class="pill">Puntos: <span id="pr-score">0</span></span></div>
      <div class="game-arena" style="aspect-ratio:auto;height:220px;justify-content:center;align-items:center;display:flex;flex-direction:column;gap:22px;padding:24px;">
        <div class="precision-track" id="pr-track">
          <div class="precision-zone" id="pr-zone"></div>
          <div class="precision-marker" id="pr-marker"></div>
        </div>
        <div class="precision-attempts" id="pr-attempts"></div>
        <button class="btn btn-lg btn-coral" id="pr-tap">¡YA!</button>
      </div>
    `;
    const track = $('#pr-track', stage);
    const zoneEl = $('#pr-zone', stage);
    const markerEl = $('#pr-marker', stage);
    const attemptsEl = $('#pr-attempts', stage);
    const countEl = $('#pr-count', stage);
    const scoreEl = $('#pr-score', stage);
    const tapBtn = $('#pr-tap', stage);

    let attempt = 0;
    let total = 0;
    let pos = 0, dir = 1, speed = 0;
    let zoneStart = 0, zoneWidth = 0;
    let raf = null;
    let locked = false;

    for (let i = 0; i < 5; i++) {
      const dot = document.createElement('span');
      attemptsEl.appendChild(dot);
    }
    const dots = $all('span', attemptsEl);

    function setupAttempt() {
      locked = false;
      zoneWidth = randRange(16, 24);
      zoneStart = randRange(4, 96 - zoneWidth);
      zoneEl.style.left = zoneStart + '%';
      zoneEl.style.width = zoneWidth + '%';
      pos = 0;
      dir = 1;
      speed = randRange(0.09, 0.16);
      countEl.textContent = attempt + 1;
      loop();
    }
    function loop() {
      pos += dir * speed * 16;
      if (pos >= 100) { pos = 100; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      markerEl.style.left = pos + '%';
      if (!locked) raf = requestAnimationFrame(loop);
    }
    function lockIn() {
      if (locked) return;
      locked = true;
      cancelAnimationFrame(raf);
      const center = zoneStart + zoneWidth / 2;
      const dist = Math.abs(pos - center);
      let gained = 0;
      if (pos >= zoneStart && pos <= zoneStart + zoneWidth) {
        gained = dist < zoneWidth / 4 ? 30 : 20;
        dots[attempt].classList.add('hit');
      } else if (dist < 10) {
        gained = 10;
        dots[attempt].classList.add('hit');
      } else {
        dots[attempt].classList.add('miss');
      }
      total += gained;
      scoreEl.textContent = total;
      attempt++;
      if (attempt >= 5) {
        tapBtn.disabled = true;
        setTimeout(() => onDone(total), 600);
      } else {
        setTimeout(setupAttempt, 500);
      }
    }
    tapBtn.addEventListener('click', lockIn);
    function spaceHandler(e) { if (e.code === 'Space') { e.preventDefault(); lockIn(); } }
    window.addEventListener('keydown', spaceHandler);
    const originalOnDone = onDone;
    onDone = (score) => { // eslint-disable-line no-param-reassign
      window.removeEventListener('keydown', spaceHandler);
      originalOnDone(score);
    };
    setupAttempt();
  },
  simulateBot(difficulty) {
    const f = difficultyFactor(difficulty);
    const hitProb = clamp(0.3 + f * 0.55 + randRange(-0.05, 0.05), 0.1, 0.95);
    let total = 0;
    for (let i = 0; i < 5; i++) {
      if (Math.random() < hitProb) total += Math.random() < 0.5 ? 30 : 20;
      else if (Math.random() < 0.4) total += 10;
    }
    return total;
  }
});

/* ==========================================================================
   INIT
   ========================================================================== */
showStartScreen();