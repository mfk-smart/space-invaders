/**
 * Player System Module
 * Handles player creation, rendering, and movement logic
 */

import {
  PLAYER_CONFIG,
  createPlayer,
  getPlayerInitialPosition,
} from "../constants/entities.js";
import { SCREEN_SHAKE_STRENGTH } from "../constants/difficulty.js";

/**
 * Draw the player on canvas with invulnerability fade effect
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Object} player - Player object with position and state
 */
export function drawPlayer(ctx, player) {
  // Smooth fade effect using sine wave during invulnerability (3 seconds = 180 frames)
  const alpha = player.invulnerable
    ? (Math.sin((player.invulnerabilityTimer / 60) * Math.PI * 2) + 1) / 2
    : 1;

  ctx.globalAlpha = alpha;

  // Main body - Green rectangle
  ctx.fillStyle = PLAYER_CONFIG.bodyColor || "#0f0";
  ctx.fillRect(player.x, player.y + 10, player.width, 10);

  // Turret - Center rectangle extending upward
  ctx.fillRect(player.x + 15, player.y - 10, 10, 20);

  // Base wings - Left and right extensions
  ctx.fillRect(player.x - 5, player.y + 10, 10, 10);
  ctx.fillRect(player.x + player.width - 5, player.y + 10, 10, 10);

  ctx.globalAlpha = 1;
}

/**
 * Update player position and handle boundary constraints
 * @param {Object} player - Player object to update
 */
export function updatePlayer(player, canvasWidth) {
  // Apply movement
  player.x += player.dx;

  // Boundary checks - keep player within canvas
  if (player.x < 0) {
    player.x = 0;
  }
  if (player.x + player.width > canvasWidth) {
    player.x = canvasWidth - player.width;
  }

  // Handle invulnerability timer countdown
  if (player.invulnerable) {
    player.invulnerabilityTimer--;
    if (player.invulnerabilityTimer <= 0) {
      player.invulnerable = false;
    }
  }

  return player;
}

/**
 * Create a new player with current settings
 * @param {number} canvasWidth - Canvas width for positioning
 * @param {number} canvasHeight - Canvas height for positioning
 * @returns {Object} New player object
 */
export function createNewPlayer(canvasWidth, canvasHeight) {
  return createPlayer(canvasWidth, canvasHeight);
}

/**
 * Reset player to initial state
 * @param {Object} player - Existing player object to reset
 * @param {number} canvasWidth - Canvas width for positioning
 * @param {number} canvasHeight - Canvas height for positioning
 */
export function resetPlayer(player, canvasWidth, canvasHeight) {
  const position = getPlayerInitialPosition(canvasWidth, canvasHeight);

  player.x = position.x;
  player.y = position.y;
  player.dx = 0;
  player.invulnerable = false;
  player.invulnerabilityTimer = 0;

  return player;
}

/**
 * Set player movement direction based on keyboard input
 * @param {Object} player - Player object to update
 * @param {string} keyPressed - Key that was pressed ('ArrowLeft' or 'ArrowRight')
 * @param {Object} playerConfig - Player configuration object with speed value
 */
export function setPlayerMovement(player, keyPressed, playerConfig) {
  const speed = playerConfig.speed || PLAYER_CONFIG.speed;

  if (keyPressed === "ArrowLeft") {
    player.dx = -speed;
  } else if (keyPressed === "ArrowRight") {
    player.dx = speed;
  }

  return player;
}

/**
 * Stop player movement
 * @param {Object} player - Player object to stop
 */
export function stopPlayerMovement(player) {
  player.dx = 0;
  return player;
}

/**
 * Get the screen shake strength based on game state
 * @param {number} currentShakeTime - Current screen shake time remaining
 * @returns {number} Screen shake intensity value (0 = no shake)
 */
export function getScreenShakeStrength(currentShakeTime) {
  if (currentShakeTime > 0) {
    return SCREEN_SHAKE_STRENGTH;
  }
  return 0;
}

/**
 * Calculate random screen shake offset for current frame
 * @param {number} shakeStrength - Strength of the shake effect (pixels)
 * @returns {{x: number, y: number}} Random offset values
 */
export function calculateScreenShakeOffset(shakeStrength) {
  const offsetX = (Math.random() - 0.5) * shakeStrength;
  const offsetY = (Math.random() - 0.5) * shakeStrength;

  return { offsetX, offsetY };
}

/**
 * Check if player should be invulnerable (visual fade effect)
 * @param {Object} player - Player object with invulnerability state
 * @returns {boolean} True if player is currently invulnerable
 */
export function isPlayerInvulnerable(player) {
  return player.invulnerable && player.invulnerabilityTimer > 0;
}

/**
 * Set player invulnerability state
 * @param {Object} player - Player object to modify
 * @param {number} durationFrames - Duration in frames (e.g., 180 for 3 seconds at 60fps)
 */
export function setPlayerInvulnerability(
  player,
  durationFrames = PLAYER_CONFIG.invulnerabilityDuration
) {
  player.invulnerable = true;
  player.invulnerabilityTimer = durationFrames;
}

/**
 * Apply invulnerability fade calculation using sine wave
 * @param {number} timer - Current invulnerability timer value
 * @returns {number} Alpha value between 0 and 1 (smooth fade)
 */
export function calculateInvulnerabilityFade(timer) {
  return (Math.sin((timer / 60) * Math.PI * 2) + 1) / 2;
}

/**
 * Get player's center position for collision detection or effects
 * @param {Object} player - Player object
 * @returns {{x: number, y: number}} Center coordinates
 */
export function getPlayerCenter(player) {
  return {
    x: player.x + player.width / 2,
    y: player.y - 10 + player.height / 2,
  };
}

/**
 * Get player's hitbox for collision detection (reduced from full dimensions)
 * @param {Object} player - Player object
 * @returns {{x: number, y: number, width: number, height: number}} Hitbox dimensions
 */
export function getPlayerHitbox(player) {
  return {
    x: player.x,
    y: player.y - 10, // Include turret area
    width: player.width,
    height: player.height + 10, // Extend upward for turret
  };
}

/**
 * Check if two rectangles overlap (AABB collision)
 * @param {Object} rect1 - First rectangle with x, y, width, height
 * @param {Object} rect2 - Second rectangle with x, y, width, height
 * @returns {boolean} True if rectangles overlap
 */
export function checkRectangleCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

/**
 * Get player bounding box for collision with enemy bullets
 * @param {Object} player - Player object to get hitbox from
 * @returns {{x: number, y: number, width: number, height: number}} Bounding box
 */
export function getPlayerBulletHitbox(player) {
  return {
    x: player.x + 4, // Reduce from edges for gameplay balance
    y: player.y - 10 + (player.height - 10), // Hit the main body area
    width: player.width - 8,
    height: 10, // Only the body part, not turret
  };
}

/**
 * Check if player bullet hits enemy (AABB collision)
 * @param {Object} bullet - Player bullet with x, y position
 * @param {number} bulletX - Bullet X coordinate
 * @param {number} bulletY - Bullet Y coordinate
 * @param {Object} enemy - Enemy object with position and dimensions
 * @returns {boolean} True if bullet hits the enemy
 */
export function checkBulletHitEnemy(bulletX, bulletY, enemy) {
  return (
    bulletX < enemy.x + enemy.width &&
    bulletX + 4 > enemy.x &&
    bulletY < enemy.y + enemy.height &&
    bulletY + 10 > enemy.y
  );
}

/**
 * Check if enemy bullet hits player body (excluding turret area)
 * @param {Object} bullet - Enemy bullet with x, y position and speed
 * @param {number} bulletX - Bullet X coordinate
 * @param {Object} player - Player object to check collision against
 * @returns {boolean} True if bullet hits the player body
 */
export function checkEnemyBulletHitPlayer(bulletX, bulletY, bullet, player) {
  const bulletSpeed = bullet.speed || 4;

  // Check collision with player body (not turret)
  return (
    bulletX + 4 > player.x &&
    bulletX < player.x + player.width &&
    bulletY < player.y + player.height - 10 && // Above main body
    bulletY + 10 > player.y - 10 // Through the body area
  );
}

/**
 * Set player invulnerability with custom duration
 * @param {Object} player - Player object to set invulnerability on
 * @param {number} durationFrames - Duration in frames (default 180 = 3 seconds)
 */
export function setPlayerSafe(
  player,
  durationFrames = PLAYER_CONFIG.invulnerabilityDuration
) {
  player.invulnerable = true;
  player.invulnerabilityTimer = durationFrames;

  return player;
}
