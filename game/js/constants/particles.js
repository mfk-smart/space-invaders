/**
 * Particle System Constants Module
 * Defines all particle and explosion configurations
 */

// Default particle settings based on difficulty multiplier
export const PARTICLE_CONFIG = {
  baseCount: 15, // Base particles per explosion (multiplied by difficulty)
  baseLife: 60, // Default particle life in frames
  maxSpeedVariation: {
    easy: 6,
    medium: 8,
    hard: 10,
  },
};

// Player explosion specific settings (always massive)
export const PLAYER_EXPLOSION_CONFIG = {
  baseParticleCount: 80, // Fixed count regardless of difficulty
  maxSpeed: {
    core: 16,
    standard: 12,
    outerRing: 10,
    debris: 7,
  },
  lifeRange: {
    core: [100, 200], // Min to max life for core particles
    standard: [70, 120],
    ringTrail: [65, 95],
    debris: [55, 75],
  },
  colors: {
    core: "#f80", // Bright orange core
    whiteHot: "#fff", // White hot center particles (fastest, shortest lived)
    standard: "#f00", // Red
    innerCore: "#ff0", // Yellow
    ringOuter: "#0ff", // Blue
    trails: "#0f0", // Green
    debris: "#fa0", // Orange
  },
};

// Enemy explosion settings (difficulty-based)
export const ENEMY_EXPLOSION_CONFIG = {
  baseCount: 15, // Base count multiplied by particleMultiplier
  maxSpeed: {
    easy: 6,
    medium: 8,
    hard: 10,
  },
  lifeRange: {
    enemyBasic: [30, 50],
    difficultyScaled: (base) => (difficultyMultiplier) => {
      return base + (difficultyMultiplier - 1) * 20;
    },
  },
  colors: {
    boss: "#f00", // Red for boss enemies
    medium: "#ff0", // Yellow for medium enemies
    small: "#0f0", // Green for small enemies
  },
};

// Particle rendering sizes based on type
export const PARTICLE_SIZES = {
  // Player explosion particles (larger)
  core: 6, // Most powerful particles
  standard: 5, // Regular player explosion
  enemyBasic: 4, // Enemy explosion (difficulty scaled)

  // Enemy particles (scaled by difficulty)
  enemyEasy: 4,
  enemyMedium: 8, // 2x multiplier
  enemyHard: 12, // 3-4x multiplier
};

// Particle life duration by color/type
export const PARTICLE_LIFE_DURATIONS = {
  // Player explosion core (longest lasting)
  coreOrange: 120, // #f80
  coreWhite: 120, // #fff

  // Player explosion standard
  redPlayer: 100, // #f00
  yellowPlayer: 100, // #ff0

  // Player explosion ring/trail
  blueRing: 95, // #0ff
  greenTrail: 95, // #0f0

  // Enemy explosion (default)
  enemyBasic: 30,
};

/**
 * Get particle count based on difficulty settings
 * @param {number} difficultyMultiplier - Particle multiplier from game settings
 * @returns {number} Total particle count
 */
export function getParticleCount(difficultyMultiplier) {
  return difficultyMultiplier * PARTICLE_CONFIG.baseCount;
}

/**
 * Get max speed based on difficulty and particle type
 * @param {string} difficulty - 'easy', 'medium', or 'hard'
 * @returns {number} Maximum particle speed
 */
export function getMaxSpeedByDifficulty(difficulty) {
  switch (difficulty) {
    case "easy":
      return PARTICLE_CONFIG.maxSpeedVariation.easy;
    case "medium":
      return PARTICLE_CONFIG.maxSpeedVariation.medium;
    case "hard":
      return PARTICLE_CONFIG.maxSpeedVariation.hard;
    default:
      return PARTICLE_CONFIG.maxSpeedVariation.medium;
  }
}

/**
 * Get particle life duration based on color type and context
 * @param {string} color - Particle color hex value
 * @param {boolean} isEnemyExplosion - Whether this is from an enemy explosion
 * @param {number} difficultyMultiplier - Current difficulty particle multiplier
 * @returns {number} Life duration in frames
 */
export function getParticleLifeDuration(
  color,
  isEnemyExplosion,
  difficultyMultiplier = 1
) {
  if (color === "#f80" || color === "#fff") {
    return PARTICLE_LIFE_DURATIONS.coreOrange; // Player explosion core
  } else if (color === "#f00" || color === "#ff0") {
    return PARTICLE_LIFE_DURATIONS.redPlayer; // Player explosion standard
  } else if (color === "#0ff" || color === "#0f0") {
    return PARTICLE_LIFE_DURATIONS.blueRing; // Player explosion ring/trail
  } else if (isEnemyExplosion) {
    // Enemy explosion based on difficulty
    return PARTICLE_LIFE_DURATIONS.enemyBasic + (difficultyMultiplier - 1) * 20;
  }

  return PARTICLE_LIFE_DURATIONS.enemyBasic; // Default
}

/**
 * Get particle size based on context and type
 * @param {boolean} isEnemyExplosion - Whether this is from an enemy explosion
 * @param {number} difficultyMultiplier - Current difficulty particle multiplier
 * @returns {number} Particle size
 */
export function getParticleSize(isEnemyExplosion, difficultyMultiplier = 1) {
  if (isEnemyExplosion) {
    return difficultyMultiplier * PARTICLE_SIZES.enemyBasic;
  }

  // For player explosion, use standard size (always larger than enemy)
  return PARTICLE_SIZES.standard;
}

/**
 * Get particle size by color type for player explosion
 * @param {string} color - Particle color hex value
 * @returns {number} Particle size
 */
export function getPlayerParticleSizeByColor(color) {
  if (color === "#f80" || color === "#fff") {
    return PARTICLE_SIZES.core; // Core particles biggest
  } else if (color === "#f00" || color === "#ff0") {
    return PARTICLE_SIZES.standard; // Standard player particles
  }

  return PARTICLE_SIZES.enemyBasic; // Default
}
