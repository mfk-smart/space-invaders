/**
 * Game Manager Module
 * Handles the main game loop, state management, and screen shake effects
 */

// Module-level sound engine reference — set once by initGame()
let _soundEngine = null;

import {
  DIFFICULTY_SETTINGS,
  DEFAULT_DIFFICULTY,
  SCREEN_SHAKE_STRENGTH,
} from "./constants/difficulty.js";
import { createPlayer } from "./constants/entities.js";
import { createStars, drawStars } from "./systems/backgroundSystem.js";
import {
  createEnemies,
  drawEnemies,
  updateEnemies,
  checkGameOverCondition,
  checkAllEnemiesDefeated,
  calculateEnemyPoints,
  getEnemyExplosionColor,
} from "./systems/enemySystem.js";
import {
  createExplosion,
  createPlayerExplosion,
} from "./systems/particleSystem.js";
import { drawParticles } from "./systems/particleRenderer.js";
import { drawPlayer } from "./systems/playerRenderer.js";
import {
  updatePlayer,
  setPlayerInvulnerability,
} from "./systems/playerSystem.js";
import { drawAllBullets } from "./systems/bulletRenderer.js";
import {
  updatePlayerBullets,
  updateEnemyBullets,
  createPlayerBullet,
} from "./systems/bulletSystem.js";

// ─── Canvas & DOM refs ────────────────────────────────────────────────────────
export const canvas = document.getElementById("gameCanvas");
export const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const gameOverEl = document.getElementById("gameOver");
const restartBtn = document.getElementById("restartBtn");

// ─── Game state ───────────────────────────────────────────────────────────────
export let score = 0;
export let lives = 3;
export let gameRunning = true;
export let paused = false;

export let currentDifficulty = DEFAULT_DIFFICULTY;
export let settings = DIFFICULTY_SETTINGS[DEFAULT_DIFFICULTY];

export let player = createPlayer(canvas.width, canvas.height);
export let bullets = [];
export let enemyBullets = [];
export let enemies = [];
export let particles = [];
export let stars = [];

let enemyDirection = 1;
let enemyExplosion = false;
let screenShakeTime = 0;

// ─── Difficulty ───────────────────────────────────────────────────────────────

/**
 * Apply a new difficulty level and restart the game.
 * @param {string} level - 'easy' | 'medium' | 'hard'
 */
export function setDifficulty(level) {
  currentDifficulty = level;
  settings = DIFFICULTY_SETTINGS[level];
  livesEl.textContent = `Lives: ${settings.lives}`;

  const label = level.charAt(0).toUpperCase() + level.slice(1);
  document.getElementById(
    "currentDifficulty"
  ).textContent = `Current Difficulty: ${label}`;

  resetGame();
}

// ─── Level management ─────────────────────────────────────────────────────────

/**
 * Advance to the next wave — clear bullets and spawn a fresh enemy grid.
 */
export function levelUp() {
  bullets.length = 0;
  enemyBullets.length = 0;
  enemies = createEnemies(canvas.width);
  enemyDirection = 1;
}

// ─── Game over & restart ──────────────────────────────────────────────────────

/**
 * End the current game session.
 */
export function endGame() {
  gameRunning = false;
  gameOverEl.classList.add("visible");
  restartBtn.style.display = "inline-block";

  // Final explosion on the player ship
  enemyExplosion = true;
  createExplosion(
    player.x + player.width / 2,
    player.y - 10 + player.height / 2,
    "#f80",
    settings.particleMultiplier,
    particles
  );
  enemyExplosion = false;
}

/**
 * Reset all game state and start a fresh session.
 */
export function resetGame() {
  score = 0;
  lives = settings.lives;
  gameRunning = true;
  paused = false;

  scoreEl.textContent = `Score: ${score}`;
  livesEl.textContent = `Lives: ${lives}`;

  player = createPlayer(canvas.width, canvas.height);
  bullets = [];
  enemyBullets = [];
  particles = [];

  stars = createStars(canvas.width, canvas.height);
  enemies = createEnemies(canvas.width);
  enemyDirection = 1;
  screenShakeTime = 0;

  gameOverEl.classList.remove("visible");
  restartBtn.style.display = "none";

  // Restart the animation loop (it stops when gameRunning becomes false)
  requestAnimationFrame(() => update(_soundEngine));
}

// ─── Shooting ─────────────────────────────────────────────────────────────────

/**
 * Fire a player bullet if the game allows it (max 5 on screen).
 * @param {SoundEngine} soundEngine
 */
export function shoot(soundEngine) {
  if (!gameRunning || paused) return;
  if (bullets.length >= 5) return;

  soundEngine.playPlayerShoot();
  bullets.push(createPlayerBullet(player.x, player.y, player.width));
}

// ─── Pause ────────────────────────────────────────────────────────────────────

/**
 * Toggle the pause state and sync UI elements.
 */
export function togglePause() {
  if (!gameRunning) return;

  const pauseBtn = document.getElementById("pauseBtn");
  const pauseOverlay = document.getElementById("pauseOverlay");

  if (!paused) {
    paused = true;
    pauseBtn.textContent = "▶ Resume";
    pauseOverlay.classList.add("visible");
  } else {
    paused = false;
    pauseBtn.textContent = "⏸ Pause";
    pauseOverlay.classList.remove("visible");
    // Restart the loop — requestAnimationFrame stopped while paused
    requestAnimationFrame(() => update(_soundEngine));
  }
}

// ─── Main update loop ─────────────────────────────────────────────────────────

/**
 * Main game loop — called every animation frame.
 */
export function update(soundEngine = _soundEngine) {
  if (!gameRunning || paused) return;

  // Clear canvas
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Background stars (drawn before shake translate)
  drawStars(ctx, stars, canvas.height);

  // ── Screen shake ──
  let offsetX = 0;
  let offsetY = 0;

  if (screenShakeTime > 0) {
    offsetX = (Math.random() - 0.5) * SCREEN_SHAKE_STRENGTH;
    offsetY = (Math.random() - 0.5) * SCREEN_SHAKE_STRENGTH;
    screenShakeTime--;
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);

  // ── Update logic ──
  updatePlayer(player, canvas.width);

  // Player bullets → enemy collisions
  updatePlayerBullets(bullets, enemies, (bulletIndex, enemyIndex, enemy) => {
    soundEngine.playEnemyExplosion();
    enemy.alive = false;

    enemyExplosion = true;
    createExplosion(
      enemy.x + enemy.width / 2,
      enemy.y + enemy.height / 2,
      getEnemyExplosionColor(enemy.type),
      settings.particleMultiplier,
      particles
    );
    enemyExplosion = false;

    score += calculateEnemyPoints(enemy.row);
    scoreEl.textContent = `Score: ${score}`;

    // Update high score if beaten
    const highScoreEl = document.getElementById("highScoreDisplay");
    if (highScoreEl && score > parseInt(highScoreEl.textContent || "0", 10)) {
      highScoreEl.textContent = score;
    }

    if (checkAllEnemiesDefeated(enemies)) {
      levelUp();
    }
  });

  // Enemy bullets → player collisions
  updateEnemyBullets(enemyBullets, player, canvas.height, () => {
    soundEngine.playPlayerExplosion();
    lives--;
    livesEl.textContent = `Lives: ${lives}`;

    createPlayerExplosion(
      player.x + player.width / 2,
      player.y - 10 + player.height / 2,
      particles
    );

    screenShakeTime = 30; // ~0.5 s shake

    setPlayerInvulnerability(player, 180);

    if (lives <= 0) {
      endGame();
      ctx.restore();
      return;
    }
  });

  // Enemy movement + shooting
  const enemyResult = updateEnemies(
    enemies,
    settings.enemySpeed,
    enemyDirection,
    canvas.width,
    null, // explosion handled via bullet system
    () => soundEngine.playEnemyShoot(),
    enemyBullets,
    settings.enemyBulletChance,
    settings.enemyBulletSpeedVariation
  );

  enemyDirection = enemyResult.enemyDirection;

  if (checkGameOverCondition(enemyResult.lowestEnemyY, player)) {
    endGame();
    ctx.restore();
    return;
  }

  // ── Draw everything ──
  drawPlayer(ctx, player);
  drawEnemies(ctx, enemies);
  drawAllBullets(ctx, bullets, enemyBullets);
  drawParticles(ctx, particles, enemyExplosion, settings.particleMultiplier);

  ctx.restore();

  requestAnimationFrame(() => update(_soundEngine));
}

// ─── Initialisation ───────────────────────────────────────────────────────────

/**
 * Bootstrap the game: create initial world state and kick off the loop.
 * @param {SoundEngine} soundEngine
 */
export function initGame(soundEngine) {
  // Store at module level so togglePause and the loop can reference it freely
  _soundEngine = soundEngine;

  stars = createStars(canvas.width, canvas.height);
  enemies = createEnemies(canvas.width);
  lives = settings.lives;

  scoreEl.textContent = `Score: ${score}`;
  livesEl.textContent = `Lives: ${lives}`;

  requestAnimationFrame(() => update(_soundEngine));
}
