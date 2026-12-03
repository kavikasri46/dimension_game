import { CONFIG } from './config.js';
import { InputManager } from './engine/InputManager.js';
import { Camera } from './engine/Camera.js';
import { GameLoop } from './engine/GameLoop.js';
import { PhaseSystem, rectsOverlap } from './systems/PhaseSystem.js';
import { ParticleSystem } from './systems/ParticleSystem.js';
import { Zyro } from './entities/Zyro.js';
import { ALL_LEVELS } from './levels/allLevels.js';
import { ApiClient } from './services/apiClient.js';
import { MenuBackdrop } from './scenes/MenuBackdrop.js';

const views = {
  menu: document.getElementById('view-menu'),
  levels: document.getElementById('view-levels'),
  game: document.getElementById('view-game')
};

const modals = {
  story: document.getElementById('modal-story'),
  auth: document.getElementById('modal-auth'),
  pause: document.getElementById('modal-pause'),
  complete: document.getElementById('modal-complete'),
  howto: document.getElementById('modal-howto'),
  settings: document.getElementById('modal-settings'),
  credits: document.getElementById('modal-credits')
};

const menuBackdrop = new MenuBackdrop(document.getElementById('menu-canvas'));
menuBackdrop.start();

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const input = new InputManager();
input.bindTouchButtons(document.querySelectorAll('.touch-btn'));

const camera = new Camera(CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
const phaseSystem = new PhaseSystem();
const particles = new ParticleSystem();

let currentPhase = null;
let player = null;
let score = 0;
let collectedCount = 0;
let phaseStartTime = 0;
let loop = null;

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== name);
  });
}

function updateHud() {
  if (!currentPhase || !player) return;
  document.getElementById('hud-level').textContent = `L${currentPhase.levelNumber} • P${currentPhase.phaseNumber}`;
  document.getElementById('hud-health').textContent = `HP: ${player.health}/${player.maxHealth}`;
  document.getElementById('hud-score').textContent = `Score: ${score}`;
  document.getElementById('hud-collectibles').textContent = `Orbs: ${collectedCount}/${currentPhase.collectibles.length}`;

  const dimBadge = document.getElementById('hud-dimension');
  dimBadge.textContent = phaseSystem.isSolid() ? 'SOLID' : 'GHOST';
  dimBadge.className = `hud-dim-badge ${phaseSystem.current}`;
}

function startPhase(phaseData) {
  currentPhase = JSON.parse(JSON.stringify(phaseData));
  player = new Zyro(currentPhase.spawn.x, currentPhase.spawn.y);
  phaseSystem.reset();
  particles.particles = [];
  score = 0;
  collectedCount = 0;
  phaseStartTime = performance.now();

  showView('game');
  modals.pause.classList.add('hidden');
  modals.complete.classList.add('hidden');
  updateHud();

  if (loop) loop.stop();
  loop = new GameLoop(updateGame, renderGame);
  loop.start();
}

function updateGame(dt) {
  if (input.wasPressed('Escape')) {
    togglePause();
    input.endFrame();
    return;
  }

  phaseSystem.update(dt);

  if (input.wasPressed('KeyE')) {
    const res = phaseSystem.switchDimension(player, currentPhase.platforms);
    if (res.switched) {
      const color = phaseSystem.isSolid() ? CONFIG.COLORS.SOLID : CONFIG.COLORS.GHOST;
      particles.emitBurst(player.x + player.width / 2, player.y + player.height / 2, color, 18);
    }
  }

  player.update(dt, input, currentPhase.platforms, phaseSystem, currentPhase.worldWidth, currentPhase.worldHeight);
  particles.update(dt);
  camera.follow(player, currentPhase.worldWidth, currentPhase.worldHeight, dt);

  for (const orb of currentPhase.collectibles) {
    if (!orb.collected && rectsOverlap(player, { x: orb.x - 10, y: orb.y - 10, width: 20, height: 20 })) {
      orb.collected = true;
      collectedCount += 1;
      score += 100;
      particles.emitBurst(orb.x, orb.y, CONFIG.COLORS.MINT, 12);
    }
  }

  if (rectsOverlap(player, currentPhase.portal)) {
    completePhase();
  }

  updateHud();
  input.endFrame();
}

let animClock = 0;

function renderGame() {
  animClock += 0.016;
  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // World-themed gradient sky
  const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.CANVAS_HEIGHT);
  grad.addColorStop(0, currentPhase.skyTop || '#FFF8EE');
  grad.addColorStop(1, currentPhase.skyBottom || '#EADBC8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // Parallax distant hills/structures
  ctx.fillStyle = 'rgba(30, 34, 53, 0.05)';
  for (let i = 0; i < 6; i++) {
    const hx = ((i * 340 - camera.x * 0.25) % 2040 + 2040) % 2040 - 200;
    ctx.beginPath();
    ctx.moveTo(hx, CONFIG.CANVAS_HEIGHT);
    ctx.quadraticCurveTo(hx + 160, 290 + (i % 2) * 50, hx + 340, CONFIG.CANVAS_HEIGHT);
    ctx.fill();
  }

  // Hints
  ctx.fillStyle = '#646881';
  ctx.font = '700 14px sans-serif';
  for (const h of currentPhase.hints) {
    ctx.fillText(h.text, h.x - camera.x, h.y - camera.y);
  }

  // Platforms & Barriers with 3D-style highlights
  for (const p of currentPhase.platforms) {
    const px = p.x - camera.x;
    const py = p.y - camera.y;
    ctx.save();
    if (p.type === 'phase_barrier') {
      const pulse = 0.78 + Math.sin(animClock * 5) * 0.14;
      ctx.globalAlpha = phaseSystem.isGhost() ? 0.22 : pulse;
      const bGrad = ctx.createLinearGradient(px, py, px + p.width, py + p.height);
      bGrad.addColorStop(0, '#8B5CF6');
      bGrad.addColorStop(1, '#6366F1');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.roundRect(px, py, p.width, p.height, 8);
      ctx.fill();
    } else if (p.type === 'ghost_platform') {
      ctx.globalAlpha = phaseSystem.isGhost() ? 0.95 : 0.22;
      ctx.fillStyle = '#8B5CF6';
      ctx.beginPath();
      ctx.roundRect(px, py, p.width, p.height, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(px + 4, py + 2, p.width - 8, 4);
    } else {
      ctx.fillStyle = '#1E2235';
      ctx.beginPath();
      ctx.roundRect(px, py, p.width, p.height, 6);
      ctx.fill();
      ctx.fillStyle = currentPhase.accent || CONFIG.COLORS.MINT;
      ctx.beginPath();
      ctx.roundRect(px, py, p.width, 7, [6, 6, 0, 0]);
      ctx.fill();
    }
    ctx.restore();
  }

  // Animated Collectibles
  for (const orb of currentPhase.collectibles) {
    if (orb.collected) continue;
    const oy = orb.y - camera.y + Math.sin(animClock * 4 + orb.x) * 4;
    const ox = orb.x - camera.x;
    const orbGrad = ctx.createRadialGradient(ox - 2, oy - 2, 1, ox, oy, 11);
    orbGrad.addColorStop(0, '#FFFFFF');
    orbGrad.addColorStop(0.5, '#FBBF24');
    orbGrad.addColorStop(1, '#F59E0B');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated Portal
  const portal = currentPhase.portal;
  const ptx = portal.x - camera.x + portal.width / 2;
  const pty = portal.y - camera.y + portal.height / 2;
  const pGrad = ctx.createRadialGradient(ptx, pty, 4, ptx, pty, 36 + Math.sin(animClock * 5) * 4);
  pGrad.addColorStop(0, '#FFFFFF');
  pGrad.addColorStop(0.5, '#FF6B57');
  pGrad.addColorStop(1, 'rgba(255, 107, 87, 0)');
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.ellipse(ptx, pty, 28, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  player.draw(ctx, camera, phaseSystem);
  particles.draw(ctx, camera);
}

function togglePause() {
  if (!loop) return;
  const nextPaused = !loop.paused;
  loop.setPaused(nextPaused);
  modals.pause.classList.toggle('hidden', !nextPaused);
}

async function completePhase() {
  if (loop) loop.stop();
  const elapsed = Math.max(1, Math.round((performance.now() - phaseStartTime) / 1000));
  const finalScore = score + 250;

  const progress = ApiClient.getGuestProgress();
  const nextUnlock = Math.min(5, Math.max(progress.unlockedLevel, currentPhase.levelNumber + 1));
  progress.unlockedLevel = nextUnlock;
  localStorage.setItem('phase_platform_guest_progress', JSON.stringify(progress));

  ApiClient.saveGuestProgress(currentPhase.phaseNumber, finalScore);
  if (ApiClient.getToken()) {
    ApiClient.saveProgress({
      phaseNumber: currentPhase.phaseNumber,
      score: finalScore,
      completionTime: elapsed,
      collectibles: collectedCount
    }).catch(() => {});
  }

  document.getElementById('complete-summary').textContent =
    `Score: ${finalScore} • Time: ${elapsed}s • Orbs: ${collectedCount}/${currentPhase.collectibles.length}`;
  modals.complete.classList.remove('hidden');
}

// UI Bindings
document.getElementById('btn-new-game').addEventListener('click', () => modals.story.classList.remove('hidden'));
document.getElementById('btn-begin-adventure').addEventListener('click', () => {
  modals.story.classList.add('hidden');
  startPhase(ALL_LEVELS[0]);
});
document.getElementById('btn-settings').addEventListener('click', () => modals.settings.classList.remove('hidden'));
document.getElementById('btn-close-settings').addEventListener('click', () => modals.settings.classList.add('hidden'));
document.getElementById('btn-credits').addEventListener('click', () => modals.credits.classList.remove('hidden'));
document.getElementById('btn-close-credits').addEventListener('click', () => modals.credits.classList.add('hidden'));
document.getElementById('btn-fullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen().catch(() => {});
});
document.getElementById('btn-exit-game').addEventListener('click', () => {
  window.location.reload();
});
document.getElementById('btn-continue').addEventListener('click', () => {
  const progress = ApiClient.getGuestProgress();
  const idx = Math.min(ALL_LEVELS.length - 1, Math.max(0, (progress.unlockedLevel || 1) - 1));
  startPhase(ALL_LEVELS[idx]);
});
document.getElementById('btn-pause').addEventListener('click', togglePause);
document.getElementById('btn-resume').addEventListener('click', togglePause);
document.getElementById('btn-restart-phase').addEventListener('click', () => startPhase(currentPhase || ALL_LEVELS[0]));
document.getElementById('btn-exit-menu').addEventListener('click', () => {
  if (loop) loop.stop();
  modals.pause.classList.add('hidden');
  showView('menu');
});
document.getElementById('btn-complete-menu').addEventListener('click', () => {
  modals.complete.classList.add('hidden');
  showView('menu');
});
document.getElementById('btn-next-phase').addEventListener('click', () => {
  modals.complete.classList.add('hidden');
  const nextIdx = currentPhase ? currentPhase.levelNumber : 1;
  if (nextIdx < ALL_LEVELS.length) {
    startPhase(ALL_LEVELS[nextIdx]);
  } else {
    showView('menu');
  }
});
document.getElementById('btn-how-to-play').addEventListener('click', () => modals.howto.classList.remove('hidden'));
document.getElementById('btn-close-howto').addEventListener('click', () => modals.howto.classList.add('hidden'));
document.getElementById('btn-open-auth').addEventListener('click', () => modals.auth.classList.remove('hidden'));
document.getElementById('btn-close-auth').addEventListener('click', () => modals.auth.classList.add('hidden'));

document.getElementById('btn-level-select').addEventListener('click', () => {
  const levelsEl = views.levels;
  levelsEl.innerHTML = '';
  const names = ['Awakening Forest', 'Crystal Caverns', 'Inferno Realm', 'Shadow Dimension', 'Final Dimension'];
  const progress = ApiClient.getGuestProgress();
  ALL_LEVELS.forEach((lvl) => {
    const levelNum = lvl.levelNumber;
    const locked = levelNum > (progress.unlockedLevel || 1);
    const card = document.createElement('div');
    card.className = `level-card ${locked ? 'locked' : ''}`;
    card.innerHTML = `
      <strong>Level ${levelNum}: ${lvl.levelName}</strong>
      <small>${locked ? 'Locked (Complete previous level)' : `Unlocked • ${lvl.phaseName}`}</small>
      <button class="btn ${locked ? 'btn-secondary' : 'btn-primary'}" ${locked ? 'disabled' : ''}>
        ${locked ? 'Locked' : 'Play'}
      </button>
    `;
    if (!locked) {
      card.querySelector('button').addEventListener('click', () => startPhase(lvl));
    }
    levelsEl.appendChild(card);
  });
  showView('levels');
});

document.getElementById('btn-login-submit').addEventListener('click', async () => {
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const msg = document.getElementById('auth-message');
  try {
    const data = await ApiClient.login(email, password);
    ApiClient.setToken(data.token);
    document.getElementById('account-badge').textContent = data.user.username;
    modals.auth.classList.add('hidden');
  } catch (err) {
    msg.textContent = err.message;
    msg.classList.remove('hidden');
  }
});

document.getElementById('btn-register-submit').addEventListener('click', async () => {
  const username = document.getElementById('auth-username').value;
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const msg = document.getElementById('auth-message');
  try {
    const data = await ApiClient.register(username, email, password);
    ApiClient.setToken(data.token);
    document.getElementById('account-badge').textContent = data.user.username;
    modals.auth.classList.add('hidden');
  } catch (err) {
    msg.textContent = err.message;
    msg.classList.remove('hidden');
  }
});

