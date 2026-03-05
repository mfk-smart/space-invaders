/**
 * Entity Constants Module
 * Defines player and enemy configurations
 */

// Player configuration
export const PLAYER_CONFIG = {
  initialX: 0, // Will be calculated based on canvas width
  initialY: 0, // Will be calculated based on canvas height
  width: 40,
  height: 20,
  speed: 5,
  invulnerabilityDuration: 180, // frames (3 seconds at 60fps)
};

// Player types and their properties
export const PLAYER_TYPES = {
  basic: "basic",
};

// Player colors for rendering
export const PLAYER_COLORS = {
  body: "#0f0", // Green main body
};

/**
 * Get player initial position based on canvas dimensions
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @returns {{x: number, y: number}} Initial player position
 */
export function getPlayerInitialPosition(canvasWidth, canvasHeight) {
  return {
    x: canvasWidth / 2 - PLAYER_CONFIG.width / 2,
    y: canvasHeight - PLAYER_CONFIG.height - 20,
  };
}

/**
 * Create a player object with initial state
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @returns {Object} Player object with all properties
 */
export function createPlayer(canvasWidth, canvasHeight) {
  const position = getPlayerInitialPosition(canvasWidth, canvasHeight);

  return {
    x: position.x,
    y: position.y,
    width: PLAYER_CONFIG.width,
    height: PLAYER_CONFIG.height,
    speed: PLAYER_CONFIG.speed,
    dx: 0,
    invulnerable: false,
    invulnerabilityTimer: 0,
  };
}
