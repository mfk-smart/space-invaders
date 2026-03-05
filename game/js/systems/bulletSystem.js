/**
 * Bullet System Module
 * Handles all bullet management, shooting, and collision detection
 */

import { ENEMY_TYPES } from "../constants/difficulty.js";

/**
 * Create a player bullet centered on the player's turret
 * @param {number} playerX - Player's X position
 * @param {number} playerY - Player's Y position
 * @param {number} playerWidth - Player's width for centering
 * @returns {Object} Bullet configuration object
 */
export function createPlayerBullet(playerX, playerY, playerWidth = 40) {
  return {
    x: playerX + playerWidth / 2 - 2, // Center the 4px bullet on the turret
    y: playerY,
  };
}

/**
 * Create an enemy bullet with optional variable speed
 * @param {number} x - Enemy's X position (bullet center)
 * @param {number} y - Enemy's Y position
 * @param {number} baseSpeed - Base bullet speed (default 4)
 * @param {number} speedVariation - Random variation range for speed
 * @returns {Object} Enemy bullet configuration object
 */
export function createEnemyBullet(x, y, baseSpeed = 4, speedVariation = 0) {
  const bulletSpeed = baseSpeed + (Math.random() - 0.5) * speedVariation;

  return {
    x: x,
    y: y,
    speed: bulletSpeed,
  };
}

/**
 * Update player bullets and check for collisions with enemies
 * @param {Array} bullets - Array of player bullets to update
 * @param {Array} enemies - Array of enemy objects to check collisions against
 * @param {Function} onEnemyHit - Callback when a bullet hits an enemy
 */
export function updatePlayerBullets(bullets, enemies, onEnemyHit) {
  const bulletWidth = 4;
  const bulletHeight = 10;

  bullets.forEach((bullet, bulletIndex) => {
    // Move bullet upward
    bullet.y -= 7;

    // Remove bullet if it goes off screen
    if (bullet.y < 0) {
      bullets.splice(bulletIndex, 1);
      return;
    }

    // Check collision with each enemy
    for (let enemyIndex = 0; enemyIndex < enemies.length; enemyIndex++) {
      const enemy = enemies[enemyIndex];

      if (!enemy.alive) continue;

      // AABB collision detection
      if (
        bullet.x < enemy.x + enemy.width &&
        bullet.x + bulletWidth > enemy.x &&
        bullet.y < enemy.y + enemy.height &&
        bullet.y + bulletHeight > enemy.y
      ) {
        // Hit detected - trigger callback and remove bullet
        onEnemyHit(bulletIndex, enemyIndex, enemy);
        bullets.splice(bulletIndex, 1);
        break; // Bullet removed, stop checking this bullet
      }
    }
  });

  return bullets;
}

/**
 * Update enemy bullets and check for collision with player
 * @param {Array} enemyBullets - Array of enemy bullets to update
 * @param {Object} player - Player object with position and invulnerability status
 * @param {Function} onPlayerHit - Callback when an enemy bullet hits the player
 */
export function updateEnemyBullets(
  enemyBullets,
  player,
  canvasHeight,
  onPlayerHit
) {
  const bulletWidth = 4;
  const bulletHeight = 10;
  // Player hitbox: reduce from full dimensions for gameplay balance
  const playerHitBoxY = player.y - 10; // Include turret area
  const playerHitBoxHeight = player.height - 10 + bulletHeight; // Body area only

  for (let bulletIndex = 0; bulletIndex < enemyBullets.length; bulletIndex++) {
    const bullet = enemyBullets[bulletIndex];

    // Use variable speed if set, otherwise default to 4
    const bulletSpeed = bullet.speed || 4;
    bullet.y += bulletSpeed;

    // Remove bullet if it goes off screen
    if (bullet.y > canvasHeight) {
      enemyBullets.splice(bulletIndex, 1);
      bulletIndex--; // Adjust index after removal
      continue;
    }

    // Skip collision check if player is invulnerable (smooth fade period)
    if (player.invulnerable) {
      enemyBullets.splice(bulletIndex, 1);
      bulletIndex--; // Adjust index after removal
      continue;
    }

    // AABB collision detection with player (reduced hitbox for fairness)
    if (
      bullet.x < player.x + player.width &&
      bullet.x + bulletWidth > player.x &&
      bullet.y < playerHitBoxY + playerHitBoxHeight &&
      bullet.y + bulletHeight > playerHitBoxY
    ) {
      // Hit detected - trigger callback and remove bullet
      onPlayerHit(bulletIndex);
      enemyBullets.splice(bulletIndex, 1);
      bulletIndex--; // Adjust index after removal
    }
  }

  return enemyBullets;
}

/**
 * Check if a bullet hits an enemy and handle the collision
 * @param {Object} playerBullet - Player's bullet object
 * @param {Array} enemies - Array of enemy objects to check against
 * @returns {{hit: boolean, enemyIndex: number|null}} Collision result
 */
export function checkBulletEnemyCollision(playerBullet, enemies) {
  for (let enemyIndex = 0; enemyIndex < enemies.length; enemyIndex++) {
    const enemy = enemies[enemyIndex];

    if (!enemy.alive) continue;

    // AABB collision detection
    if (
      playerBullet.x < enemy.x + enemy.width &&
      playerBullet.x + 4 > enemy.x &&
      playerBullet.y < enemy.y + enemy.height &&
      playerBullet.y + 10 > enemy.y
    ) {
      return {
        hit: true,
        enemyIndex: enemyIndex,
      };
    }
  }

  return { hit: false, enemyIndex: null };
}
