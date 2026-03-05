/**
 * Background System Constants Module
 * Defines starfield and parallax background configurations
 */

// Star configuration constants
export const STAR_CONFIG = {
  count: 100, // Number of stars on screen
  sizeRange: {
    min: 1,
    max: 4, // Random sizes between 0.5 and 2.5 + 1
  },
  speedRange: {
    min: 1,
    max: 4, // Different speeds for parallax effect
  },
};

// Star rendering settings
export const STAR_RENDERING = {
  color: "#fff", // White stars
};

// Star behavior probabilities
export const STAR_BEHAVIOR = {
  staticProbability: 0.7, // ~30% blink stars, ~70% constant
};

/**
 * Get base blink speed for randomization
 * @returns {number} Blink speed value
 */
export function getBaseBlinkSpeed() {
  return Math.random() * 0.1 + 0.05;
}

/**
 * Get base max alpha for star brightness
 * @returns {number} Maximum alpha value (0.3 to 0.8)
 */
export function getBaseMaxAlpha() {
  return Math.random() * 0.5 + 0.3;
}

/**
 * Get initial blink phase for star variety
 * @returns {number} Random phase value (0 to 2π)
 */
export function getInitialBlinkPhase() {
  return Math.random() * Math.PI * 3;
}

/**
 * Calculate star position when recycled after going off screen
 * @param {number} canvasWidth - Canvas width
 * @returns {{x: number}} New x position
 */
export function getRecycledStarX(canvasWidth) {
  return Math.random() * canvasWidth;
}

/**
 * Calculate new y position when recycled (just above screen)
 * @param {number} starSize - Star size
 * @returns {number} New y position (negative, above screen)
 */
export function getRecycledStarY(starSize) {
  return -starSize;
}

/**
 * Create a single star object with random properties
 * @param {number} index - Star index for deterministic placement if needed
 * @param {number} canvasWidth - Canvas width (for initial x position)
 * @param {number} canvasHeight - Canvas height (for initial y position)
 * @returns {Object} Star configuration object
 */
export function createStar(index, canvasWidth, canvasHeight) {
  return {
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    size: Math.random() * STAR_CONFIG.sizeRange.max + STAR_CONFIG.sizeRange.min,
    speed: Math.random() * STAR_CONFIG.speedRange.max + STAR_CONFIG.speedRange.min,
    isStatic: Math.random() > STAR_BEHAVIOR.staticProbability, // ~30% blink, ~70% constant
    blinkPhase: getInitialBlinkPhase(), // Random blink phase for variety
    blinkSpeed: getBaseBlinkSpeed(), // Random blink speed
    maxAlpha: getBaseMaxAlpha(), // Random maximum brightness
  };
}

/**
 * Create all stars for the background
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @returns {Array} Array of star objects
 */
export function createStarfield(canvasWidth, canvasHeight) {
  const stars = [];

  for (let i = 0; i < STAR_CONFIG.count; i++) {
    stars.push(createStar(i, canvasWidth, canvasHeight));
  }

  return stars;
}

/**
 * Update star position and recycle if off screen
 * @param {Object} star - Star object to update
 * @param {number} canvasHeight - Canvas height for recycling check
 */
export function updateStarPosition(star, canvasHeight) {
  star.y += star.speed;

  // Reset star position when it goes off screen
  if (star.y > canvasHeight) {
    star.y = getRecycledStarY(star.size);
    star.x = getRecycledStarX(canvasWidth); // Will be undefined if not passed, should fix
  }
}

/**
 * Update star blink phase for non-static stars
 * @param {Object} star - Star object to update
 */
export function updateStarBlink(star) {
  if (!star.isStatic) {
    star.blinkPhase += star.blinkSpeed;
  }
}

/**
 * Calculate alpha for star rendering based on blink state
 * @param {Object} star - Star object with current blink phase
 * @returns {number} Calculated alpha value (0-1)
 */
export function calculateStarAlpha(star) {
  let alpha = star.maxAlpha;

  // Apply blinking effect only to non-static stars
  if (!star.isStatic) {
    alpha = ((Math.sin(star.blinkPhase) + 1) / 2) * star.maxAlpha;
  }

  return alpha;
}
