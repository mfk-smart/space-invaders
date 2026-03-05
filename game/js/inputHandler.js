/**
 * Input Handler Module
 * Registers keyboard event listeners and wires up pause / difficulty UI
 */

import {
  shoot,
  togglePause,
  resetGame,
  setDifficulty,
  gameRunning,
} from "./gameManager.js";

// ─── Keyboard ─────────────────────────────────────────────────────────────────

/**
 * Register all keyboard listeners.
 * @param {Object} player       - Live player reference (mutated directly)
 * @param {SoundEngine} soundEngine
 */
export function registerKeyboardListeners(player, soundEngine) {
  document.addEventListener("keydown", (e) => {
    switch (e.key) {
      case "ArrowLeft":
        player.dx = -player.speed;
        break;

      case "ArrowRight":
        player.dx = player.speed;
        break;

      case " ":
        e.preventDefault();
        shoot(soundEngine);
        break;

      case "Enter":
        // Restart only when the game is over (gameRunning === false)
        if (!gameRunning) resetGame();
        break;

      case "Escape":
        togglePause();
        break;

      default:
        break;
    }
  });

  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      player.dx = 0;
    }
  });
}

// ─── Pause button ─────────────────────────────────────────────────────────────

/**
 * Wire up the on-screen pause / resume button.
 */
export function registerPauseButton() {
  const pauseBtn = document.getElementById("pauseBtn");
  if (!pauseBtn) return;

  pauseBtn.addEventListener("click", () => {
    togglePause();
  });
}

// ─── Restart button ───────────────────────────────────────────────────────────

/**
 * Wire up the restart button shown on the Game-Over screen.
 */
export function registerRestartButton() {
  const restartBtn = document.getElementById("restartBtn");
  if (!restartBtn) return;

  restartBtn.addEventListener("click", () => {
    resetGame();
  });
}

// ─── Difficulty selector ──────────────────────────────────────────────────────

/**
 * Wire up the difficulty selection buttons.
 * Clicking a button updates the active state, applies the difficulty,
 * and resets the game.
 */
export function registerDifficultyButtons() {
  const buttons = document.querySelectorAll(".difficulty-btn");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Update active highlight
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // Apply difficulty (also calls resetGame internally)
      setDifficulty(btn.dataset.level);
    });
  });
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

/**
 * Register every input listener in one call.
 * @param {Object} player       - Live player reference
 * @param {SoundEngine} soundEngine
 */
export function registerAllInputs(player, soundEngine) {
  registerKeyboardListeners(player, soundEngine);
  registerPauseButton();
  registerRestartButton();
  registerDifficultyButtons();
}
