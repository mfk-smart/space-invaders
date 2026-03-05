/**
 * Particle System Module
 * Handles all particle and explosion effects for the game
 */

import {
  PARTICLE_CONFIG,
  PLAYER_EXPLOSION_CONFIG,
  getParticleCount,
} from "../constants/particles.js";

/**
 * Derive max particle speed from the numeric difficulty multiplier.
 * multiplier 1 → easy (6), 2 → medium (8), 3+ → hard (10)
 * @param {number} multiplier
 * @returns {number}
 */
function maxSpeedFromMultiplier(multiplier) {
  if (multiplier >= 3) return 10;
  if (multiplier >= 2) return 8;
  return 6;
}

/**
 * Create a standard explosion effect for enemies
 * @param {number} x - X position of explosion center
 * @param {number} y - Y position of explosion center
 * @param {string} color - Color of the explosion particles
 * @param {number} difficultyMultiplier - Particle multiplier from game settings
 * @param {Array} particlesArray - Array to push particles into
 */
export function createExplosion(
  x,
  y,
  color,
  difficultyMultiplier,
  particlesArray
) {
  const particleCount = getParticleCount(difficultyMultiplier);
  const maxSpeed = maxSpeedFromMultiplier(difficultyMultiplier);

  for (let i = 0; i < particleCount; i++) {
    particlesArray.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * maxSpeed,
      vy: (Math.random() - 0.5) * maxSpeed,
      life: Math.floor(
        PARTICLE_CONFIG.baseLife + (difficultyMultiplier - 1) * 20
      ),
      color: color,
    });
  }
}

/**
 * Create a massive player explosion with multi-colored effects
 * @param {number} x - X position of explosion center
 * @param {number} y - Y position of explosion center
 * @param {Array} particlesArray - Array to push particles into
 */
export function createPlayerExplosion(x, y, particlesArray) {
  // HUGE player explosion - always massive regardless of difficulty
  const particleCount = PLAYER_EXPLOSION_CONFIG.baseParticleCount;

  for (let i = 0; i < particleCount; i++) {
    // Main red particles
    particlesArray.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.standard,
      vy: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.standard,
      life: Math.floor(
        PLAYER_EXPLOSION_CONFIG.lifeRange.standard[0] +
          (i % PLAYER_EXPLOSION_CONFIG.lifeRange.standard[1])
      ),
      color: PLAYER_EXPLOSION_CONFIG.colors.standard, // Bright red
    });

    // Add some yellow/orange particles for variety (every 3rd)
    if (i % 3 === 0) {
      particlesArray.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.standard,
        vy: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.standard,
        life: Math.floor(
          PLAYER_EXPLOSION_CONFIG.lifeRange.standard[0] +
            (i % PLAYER_EXPLOSION_CONFIG.lifeRange.ringTrail[1])
        ),
        color: PLAYER_EXPLOSION_CONFIG.colors.innerCore, // Yellow inner core
      });
    }

    // Add some white hot center particles (every 5th)
    if (i % 5 === 0) {
      particlesArray.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.core, // Super fast!
        vy: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.core, // Super fast!
        life: Math.floor(
          PLAYER_EXPLOSION_CONFIG.lifeRange.core[0] +
            (i % PLAYER_EXPLOSION_CONFIG.lifeRange.core[1])
        ),
        color: PLAYER_EXPLOSION_CONFIG.colors.whiteHot, // White hot center
      });
    }

    // Add blue outer ring particles (every 4th)
    if (i % 4 === 0) {
      particlesArray.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.outerRing,
        vy: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.outerRing,
        life: Math.floor(
          PLAYER_EXPLOSION_CONFIG.lifeRange.ringTrail[0] +
            (i % PLAYER_EXPLOSION_CONFIG.lifeRange.ringTrail[1])
        ),
        color: PLAYER_EXPLOSION_CONFIG.colors.ringOuter, // Blue outer ring
      });
    }

    // Add some green trailing particles (every 6th)
    if (i % 6 === 0) {
      particlesArray.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.debris,
        vy: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.debris,
        life: Math.floor(
          PLAYER_EXPLOSION_CONFIG.lifeRange.ringTrail[0] +
            (i % PLAYER_EXPLOSION_CONFIG.lifeRange.debris[1])
        ),
        color: PLAYER_EXPLOSION_CONFIG.colors.trails, // Green trails
      });
    }

    // Add scattered orange particles for debris effect (every 2nd)
    if (i % 2 === 0) {
      particlesArray.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.debris,
        vy: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.debris,
        life: Math.floor(
          PLAYER_EXPLOSION_CONFIG.lifeRange.standard[0] +
            (i % PLAYER_EXPLOSION_CONFIG.lifeRange.debris[1])
        ),
        color: PLAYER_EXPLOSION_CONFIG.colors.debris, // Orange debris
      });
    }

    // Add a few very large, bright particles for the explosion center (first 20)
    if (i < 20) {
      particlesArray.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.core, // Massive speed
        vy: (Math.random() - 0.5) * PLAYER_EXPLOSION_CONFIG.maxSpeed.core, // Massive speed
        life: Math.floor(PLAYER_EXPLOSION_CONFIG.lifeRange.core[0] + i), // Very long lasting
        color: PLAYER_EXPLOSION_CONFIG.colors.core, // Bright orange core
      });
    }
  }
}
