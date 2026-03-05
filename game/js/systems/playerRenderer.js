/**
 * Player Renderer Module
 * Handles drawing the player with visual effects like invulnerability fade and glow
 */

import { PLAYER_CONFIG } from "../constants/entities.js";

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

  // Main body - Green rectangle (base part)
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
 * Draw player glow effect for visual flair (optional decoration)
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Object} player - Player object to draw glow for
 */
export function drawPlayerGlow(ctx, player) {
  ctx.save();

  // Create glow effect with shadow
  ctx.shadowBlur = 15;
  ctx.shadowColor = "#0f0"; // Green glow

  // Draw player glow (non-colliding visual effect)
  ctx.fillStyle = "rgba(0, 255, 0, 0.3)";

  // Glow for main body
  ctx.fillRect(player.x, player.y + 10, player.width, 10);

  // Glow for turret
  ctx.fillRect(player.x + 15, player.y - 10, 10, 20);

  // Glow for wings
  ctx.fillRect(player.x - 5, player.y + 10, 10, 10);
  ctx.fillRect(player.x + player.width - 5, player.y + 10, 10, 10);

  ctx.restore();
}
