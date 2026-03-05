/**
 * Difficulty Settings Module
 * Contains all game difficulty configurations and constants
 */

export const DIFFICULTY_SETTINGS = {
  easy: {
    enemySpeed: 1,
    enemyBulletChance: 0.005,
    lives: 5,
    particleMultiplier: 1,
    enemyBulletSpeedVariation: 0.5,
  },
  medium: {
    enemySpeed: 1,
    enemyBulletChance: 0.01,
    lives: 3,
    particleMultiplier: 2,
    enemyBulletSpeedVariation: 1.5,
  },
  hard: {
    enemySpeed: 1.5,
    enemyBulletChance: 0.1,
    lives: 3,
    particleMultiplier: 1,
    enemyBulletSpeedVariation: 5,
  },
};

export const DEFAULT_DIFFICULTY = "medium";

// Enemy configuration constants
export const ENEMY_CONFIG = {
  rows: 5,
  cols: 10,
  width: 30,
  height: 25,
  padding: 15,
  offsetTop: 40,
  offsetLeft: 35,
};

// Game constants
export const SCREEN_SHAKE_STRENGTH = 15; // Pixel intensity of shake

// Enemy types
export const ENEMY_TYPES = {
  boss: "boss",
  medium: "medium",
  small: "small",
};

// Enemy type settings for rendering and scoring
export const ENEMY_SETTINGS = {
  boss: {
    colors: ["#f00", "#000"], // Body, eyes
  },
  medium: {
    colors: ["#ff0", "#000"], // Body, eyes
  },
  small: {
    colors: ["#0f0", "#000"], // Body, eyes
  },
};

// Scoring system based on enemy row (higher rows = more points)
export const SCORING_CONFIG = {
  minPoints: 10,
  maxPoints: 50, // Row 0 (boss) gets highest points
};
