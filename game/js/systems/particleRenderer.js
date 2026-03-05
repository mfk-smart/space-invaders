/**
 * Particle Renderer Module
 * Handles rendering and updating of particles for explosions
 */

import {
  getParticleLifeDuration,
  getParticleSize,
} from "../constants/particles.js";
import { PARTICLE_SIZES } from "../constants/particles.js";

/**
 * Draw all active particles on the canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas rendering context
 * @param {Array} particles - Array of particle objects to draw
 * @param {boolean} isEnemyExplosion - Whether the current explosion is from an enemy
 * @param {number} difficultyMultiplier - Particle multiplier from game settings
 */
export function drawParticles(
  ctx,
  particles,
  isEnemyExplosion = false,
  difficultyMultiplier = 1
) {
  // Iterate backwards so splice() doesn't skip entries
  for (let index = particles.length - 1; index >= 0; index--) {
    const particle = particles[index];

    ctx.fillStyle = particle.color;

    // Calculate life duration based on color type for varied fade effects
    const lifeDuration = getParticleLifeDuration(
      particle.color,
      isEnemyExplosion,
      difficultyMultiplier
    );

    ctx.globalAlpha = Math.min(1, particle.life / lifeDuration);

    // Determine particle size based on type and context
    let size = getParticleSize(isEnemyExplosion, difficultyMultiplier);

    if (particle.color === "#f80" || particle.color === "#fff") {
      size = PARTICLE_SIZES.core; // Core particles biggest
    } else if (particle.color === "#f00" || particle.color === "#ff0") {
      size = PARTICLE_SIZES.standard; // Standard player particles
    }

    ctx.fillRect(particle.x, particle.y, size, size);
    ctx.globalAlpha = 1;

    // Update particle position
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life--;

    // Remove dead particles from array
    if (particle.life <= 0) {
      particles.splice(index, 1);
    }
  }
}

/**
 * Update all active particles (move and age them)
 * @param {Array} particles - Array of particle objects to update
 * @returns {Array} The same (mutated) particles array
 */
export function updateParticles(particles) {
  // Iterate backwards so splice() doesn't skip entries
  for (let index = particles.length - 1; index >= 0; index--) {
    const particle = particles[index];

    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life--;

    if (particle.life <= 0) {
      particles.splice(index, 1);
    }
  }

  return particles;
}
