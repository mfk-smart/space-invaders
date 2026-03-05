/**
 * Bullet Renderer Module
 * Handles drawing all active bullets (player and enemy) on the canvas
 */

/**
 * Draw player bullets (green/yellow projectiles moving upward)
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Array} bullets - Array of player bullet objects to draw
 */
export function drawPlayerBullets(ctx, bullets) {
  ctx.fillStyle = "#ff0"; // Yellow for player bullets

  bullets.forEach((bullet) => {
    ctx.fillRect(bullet.x, bullet.y, 4, 10);
  });
}

/**
 * Draw enemy bullets (red projectiles moving downward)
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Array} enemyBullets - Array of enemy bullet objects to draw
 */
export function drawEnemyBullets(ctx, enemyBullets) {
  ctx.fillStyle = "#f00"; // Red for enemy bullets

  enemyBullets.forEach((bullet) => {
    ctx.fillRect(bullet.x, bullet.y, 4, 10);
  });
}

/**
 * Draw all active bullets (both player and enemy) on the canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Array} bullets - Player bullet array
 * @param {Array} enemyBullets - Enemy bullet array
 */
export function drawAllBullets(ctx, bullets, enemyBullets) {
  drawPlayerBullets(ctx, bullets);
  drawEnemyBullets(ctx, enemyBullets);
}

/**
 * Clear all active bullets from the arrays
 * @param {Array} bullets - Player bullet array to clear
 * @param {Array} enemyBullets - Enemy bullet array to clear
 */
export function clearAllBullets(bullets, enemyBullets) {
  bullets.length = 0;
  enemyBullets.length = 0;
}

/**
 * Get total bullet count for statistics or UI display
 * @param {Array} bullets - Player bullet array
 * @param {Array} enemyBullets - Enemy bullet array
 * @returns {{player: number, enemy: number, total: number}} Bullet counts
 */
export function getBulletCounts(bullets, enemyBullets) {
  return {
    player: bullets.length,
    enemy: enemyBullets.length,
    total: bullets.length + enemyBullets.length,
  };
}
