/**
 * Enemy System Module
 * Handles enemy creation, rendering, and movement logic
 */

import { ENEMY_CONFIG } from "../constants/difficulty.js";
import { ENEMY_TYPES, ENEMY_SETTINGS } from "../constants/difficulty.js";

/**
 * Create all enemies in the formation
 * @param {number} canvasWidth - Canvas width for positioning calculations
 * @param {Function} createExplosionCallback - Callback to create explosions when enemies die
 * @param {Function} playSoundCallback - Callback to play enemy explosion sound
 * @returns {Array} Array of enemy objects
 */
export function createEnemies(
  canvasWidth,
  createExplosionCallback,
  playSoundCallback
) {
  const enemies = [];

  for (let row = 0; row < ENEMY_CONFIG.rows; row++) {
    for (let col = 0; col < ENEMY_CONFIG.cols; col++) {
      enemies.push({
        x:
          col * (ENEMY_CONFIG.width + ENEMY_CONFIG.padding) +
          ENEMY_CONFIG.offsetLeft,
        y:
          row * (ENEMY_CONFIG.height + ENEMY_CONFIG.padding) +
          ENEMY_CONFIG.offsetTop,
        width: ENEMY_CONFIG.width,
        height: ENEMY_CONFIG.height,
        row: row,
        col: col,
        type: getEnemyTypeForRow(row),
        alive: true,
      });
    }
  }

  return enemies;
}

/**
 * Determine enemy type based on row
 * @param {number} row - Enemy row index (0-4)
 * @returns {string} Enemy type ('boss', 'medium', or 'small')
 */
function getEnemyTypeForRow(row) {
  if (row < 2) return ENEMY_TYPES.boss; // Top 2 rows
  if (row < 4) return ENEMY_TYPES.medium; // Next 2 rows
  return ENEMY_TYPES.small; // Bottom row
}

/**
 * Draw all active enemies on canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Array} enemies - Array of enemy objects to draw
 */
export function drawEnemies(ctx, enemies) {
  enemies.forEach((enemy) => {
    if (!enemy.alive) return;

    // Set fill style based on enemy type
    ctx.fillStyle = getEnemyColor(enemy.type);

    // Draw enemy body with pixel art style
    drawEnemyBody(ctx, enemy);

    // Draw eyes based on type
    ctx.fillStyle = "#000";
    drawEnemyEyes(ctx, enemy);
  });
}

/**
 * Get color for enemy type
 * @param {string} type - Enemy type
 * @returns {string} Color hex value
 */
function getEnemyColor(type) {
  switch (type) {
    case ENEMY_TYPES.boss:
      return "#f00"; // Red for bosses
    case ENEMY_TYPES.medium:
      return "#ff0"; // Yellow for medium
    default:
      return "#0f0"; // Green for small
  }
}

/**
 * Draw enemy body based on type
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Object} enemy - Enemy object with position and type
 */
function drawEnemyBody(ctx, enemy) {
  const x = enemy.x;
  const y = enemy.y;

  if (enemy.type === ENEMY_TYPES.boss) {
    // Boss enemy - larger, red
    ctx.fillRect(x + 5, y, 20, 10);
    ctx.fillRect(x, y + 10, 30, 15);
    ctx.fillRect(x + 2, y + 25, 6, 8);
    ctx.fillRect(x + 22, y + 25, 6, 8);
  } else if (enemy.type === ENEMY_TYPES.medium) {
    // Medium enemy - yellow
    ctx.fillRect(x + 8, y, 14, 8);
    ctx.fillRect(x + 5, y + 8, 20, 12);
    ctx.fillRect(x, y + 15, 8, 10);
    ctx.fillRect(x + 22, y + 15, 8, 10);
  } else {
    // Small enemy - green
    ctx.fillRect(x + 10, y, 10, 8);
    ctx.fillRect(x + 5, y + 8, 20, 12);
    ctx.fillRect(x, y + 15, 8, 10);
    ctx.fillRect(x + 22, y + 15, 8, 10);
  }
}

/**
 * Draw enemy eyes based on type
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Object} enemy - Enemy object with position and type
 */
function drawEnemyEyes(ctx, enemy) {
  const x = enemy.x;

  if (enemy.type === ENEMY_TYPES.boss) {
    ctx.fillRect(x + 10, enemy.y + 5, 4, 4);
    ctx.fillRect(x + 16, enemy.y + 5, 4, 4);
  } else {
    ctx.fillRect(x + 10, enemy.y + 3, 4, 4);
    ctx.fillRect(x + 16, enemy.y + 3, 4, 4);
  }
}

/**
 * Update enemy positions and handle edge detection/shooting
 * @param {Array} enemies - Array of enemy objects to update
 * @param {number} difficultyEnemySpeed - Enemy speed from game settings
 * @param {number} enemyDirection - Current movement direction (1 or -1)
 * @param {number} canvasWidth - Canvas width for edge detection
 * @param {Function} createExplosionCallback - Callback to trigger explosions
 * @param {Function} playSoundCallback - Callback to play shoot sound
 * @param {Array} enemyBullets - Array to push new enemy bullets into
 * @returns {{enemies: Array, hitEdge: boolean, lowestEnemyY: number}} Update results
 */
export function updateEnemies(
  enemies,
  difficultyEnemySpeed,
  enemyDirection,
  canvasWidth,
  createExplosionCallback,
  playSoundCallback,
  enemyBullets,
  bulletChance = 0.01,
  bulletSpeedVariation = 0
) {
  let hitEdge = false;
  let lowestEnemyY = 0;

  // Update all active enemies
  enemies.forEach((enemy) => {
    if (enemy.alive) {
      enemy.x += difficultyEnemySpeed * enemyDirection;

      // Check if enemy hit the edge
      if (enemy.x <= 0 || enemy.x + enemy.width >= canvasWidth) {
        hitEdge = true;
      }

      // Track the lowest enemy position
      if (enemy.y > lowestEnemyY) {
        lowestEnemyY = enemy.y;
      }
    }
  });

  // Handle edge collision - move down and change direction
  if (hitEdge) {
    enemyDirection *= -1;

    // Move all enemies down
    enemies.forEach((enemy) => {
      if (enemy.alive) {
        enemy.y += 20;
      }
    });

    // Chance for enemies to shoot when hitting edge
    enemies.forEach((enemy) => {
      if (enemy.alive && Math.random() < bulletChance) {
        playSoundCallback();

        const baseSpeed = 4;
        const speedRandomness = (Math.random() - 0.5) * bulletSpeedVariation;
        const bulletSpeed = baseSpeed + speedRandomness;

        enemyBullets.push({
          x: enemy.x + enemy.width / 2,
          y: enemy.y + enemy.height,
          speed: bulletSpeed,
        });
      }
    });
  }

  return {
    enemies: enemies,
    hitEdge: hitEdge,
    lowestEnemyY: lowestEnemyY,
    enemyDirection: enemyDirection,
  };
}

/**
 * Check if game is over based on lowest enemy position
 * @param {number} lowestEnemyY - Lowest Y position of active enemies
 * @param {Object} player - Player object with Y position
 * @returns {boolean} True if game should end
 */
export function checkGameOverCondition(lowestEnemyY, player) {
  return lowestEnemyY >= player.y;
}

/**
 * Check if all enemies are defeated
 * @param {Array} enemies - Array of enemy objects
 * @returns {boolean} True if all enemies are defeated
 */
export function checkAllEnemiesDefeated(enemies) {
  return enemies.every((enemy) => !enemy.alive);
}

/**
 * Get points for defeating an enemy based on row
 * @param {number} row - Enemy's row index (0-4)
 * @returns {number} Points awarded for this enemy
 */
export function calculateEnemyPoints(row) {
  return (5 - row) * 10; // Top rows give more points
}

/**
 * Get explosion color for an enemy type
 * @param {string} enemyType - Enemy type string
 * @returns {string} Color hex value for explosion
 */
export function getEnemyExplosionColor(enemyType) {
  const colors = {
    [ENEMY_TYPES.boss]: "#f00",
    [ENEMY_TYPES.medium]: "#ff0",
    [ENEMY_TYPES.small]: "#0f0",
  };

  return colors[enemyType] || "#fff";
}
