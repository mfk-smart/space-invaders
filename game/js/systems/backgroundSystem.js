/**
 * Background System Module
 * Handles starfield creation, rendering, and parallax effects
 */

import { STAR_CONFIG, STAR_RENDERING } from "../constants/background.js";
import {
  getRecycledStarY,
  calculateStarAlpha,
  updateStarBlink,
  createStarfield,
} from "../constants/background.js";

/**
 * Create the starfield background
 * @param {number} canvasWidth - Canvas width for initial star positioning
 * @param {number} canvasHeight - Canvas height for initial star positioning
 * @returns {Array} Array of star objects
 */
export function createStars(canvasWidth, canvasHeight) {
  return createStarfield(canvasWidth, canvasHeight);
}

/**
 * Draw all stars on the canvas with parallax effect.
 * Stars are moved and recycled within this function (draw + update in one pass).
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Array} stars - Array of star objects to draw
 * @param {number} canvasHeight - Canvas height for off-screen recycling
 */
export function drawStars(ctx, stars, canvasHeight) {
  ctx.fillStyle = STAR_RENDERING.color;

  stars.forEach((star) => {
    // Update blink phase for non-static stars
    updateStarBlink(star);

    // Calculate alpha (handles static vs blinking)
    const alpha = calculateStarAlpha(star);

    ctx.globalAlpha = alpha;
    ctx.fillRect(star.x, star.y, star.size, star.size);

    // Move star downward for scrolling effect
    star.y += star.speed;

    // Recycle star that has scrolled past the bottom
    if (star.y > canvasHeight) {
      star.y = getRecycledStarY(star.size);
      star.x = Math.random() * ctx.canvas.width;
    }
  });

  ctx.globalAlpha = 1;
}

/**
 * Update star positions and recycle stars that go off screen.
 * Use this when you want to separate update from draw.
 * @param {Array} stars - Array of star objects to update
 * @param {number} canvasWidth  - Canvas width for new x position on recycle
 * @param {number} canvasHeight - Canvas height for recycling check
 */
export function updateStars(stars, canvasWidth, canvasHeight) {
  stars.forEach((star) => {
    star.y += star.speed;

    if (star.y > canvasHeight) {
      star.y = getRecycledStarY(star.size);
      star.x = Math.random() * canvasWidth;
    }
  });
}

/**
 * Check if a star is within the visible area of the canvas
 * @param {Object} star - Star object to check
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @returns {boolean} True if star is visible
 */
export function isStarVisible(star, canvasWidth, canvasHeight) {
  return (
    star.x >= -star.size &&
    star.x <= canvasWidth + star.size &&
    star.y >= -star.size &&
    star.y <= canvasHeight + star.size
  );
}

/**
 * Get a random star from the array for effects or interactions
 * @param {Array} stars - Array of star objects
 * @returns {Object|null} Random star or null if array is empty
 */
export function getRandomStar(stars) {
  if (stars.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * stars.length);
  return stars[randomIndex];
}

/**
 * Clear all stars from the array (useful before recreating)
 * @param {Array} stars - Array of star objects to clear
 */
export function clearStars(stars) {
  stars.length = 0;
}
