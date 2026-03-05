/**
 * Main Entry Point
 * Canvas setup, event listener registration, and game initialization
 */

import { initGame, player } from "./gameManager.js";
import { registerAllInputs } from "./inputHandler.js";

// ─── Sound Engine ─────────────────────────────────────────────────────────────

const soundEngine = new SoundEngine();

// ─── Input ────────────────────────────────────────────────────────────────────

// player is a live reference exported from gameManager — mutations made by
// the input handler (dx changes) are reflected immediately in the game loop.
registerAllInputs(player, soundEngine);

// ─── Start ────────────────────────────────────────────────────────────────────

initGame(soundEngine);
