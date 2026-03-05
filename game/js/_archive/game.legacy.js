const canvas = document.getElementById("gameCanvas");

// Initialize SoundEngine for audio effects
const soundEngine = new SoundEngine();
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const gameOverEl = document.getElementById("gameOver");
const restartBtn = document.getElementById("restartBtn");

let score = 0;
let lives = 3;
let gameRunning = true;
let paused = false;

// Difficulty settings
const DIFFICULTY_SETTINGS = {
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

let currentDifficulty = "medium";
let settings = DIFFICULTY_SETTINGS.medium;

const player = {
  x: canvas.width / 2 - 20,
  y: canvas.height - 40,
  width: 40,
  height: 20,
  speed: 5,
  dx: 0,
  invulnerable: false,
  invulnerabilityTimer: 0,
};

let bullets = [];
let enemyBullets = [];
let enemies = [];
let particles = [];

const enemyRows = 5;
const enemyCols = 10;
const enemyWidth = 30;
const enemyHeight = 25;
const enemyPadding = 15;
const enemyOffsetTop = 40;
const enemyOffsetLeft = 35;

let enemyDirection = 1;
let enemyExplosion = false; // Track if current explosion is from an enemy (for sizing)

// Screen shake variables
let screenShakeTime = 0;
const SCREEN_SHAKE_STRENGTH = 15; // Pixel intensity of shake

// Parallax stars for background effect
let stars = [];

function createStars() {
  stars = [];
  const starCount = 100;

  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1, // Random sizes between 0.5 and 2.5
      speed: Math.random() * 3 + 1, // Different speeds for parallax effect
      isStatic: Math.random() > 0.7, // ~30% blink, ~70% constant
      blinkPhase: Math.random() * Math.PI * 3, // Random blink phase for variety
      blinkSpeed: Math.random() * 0.1 + 0.05, // Random blink speed
      maxAlpha: Math.random() * 0.5 + 0.3, // Random maximum brightness
    });
  }
}

function createEnemies() {
  enemies = [];
  for (let row = 0; row < enemyRows; row++) {
    for (let col = 0; col < enemyCols; col++) {
      enemies.push({
        x: col * (enemyWidth + enemyPadding) + enemyOffsetLeft,
        y: row * (enemyHeight + enemyPadding) + enemyOffsetTop,
        width: enemyWidth,
        height: enemyHeight,
        row: row,
        col: col,
        type: row < 2 ? "boss" : row < 4 ? "medium" : "small",
        alive: true,
      });
    }
  }
}

function drawPlayer() {
  // Smooth fade effect using sine wave during invulnerability (3 seconds = 180 frames)
  let alpha = player.invulnerable
    ? (Math.sin((player.invulnerabilityTimer / 60) * Math.PI * 2) + 1) / 2
    : 1;
  ctx.globalAlpha = alpha;

  ctx.fillStyle = "#0f0";

  // Main body
  ctx.fillRect(player.x, player.y + 10, player.width, 10);

  // Turret
  ctx.fillRect(player.x + 15, player.y - 10, 10, 20);

  // Base wings
  ctx.fillRect(player.x - 5, player.y + 10, 10, 10);
  ctx.fillRect(player.x + player.width - 5, player.y + 10, 10, 10);

  ctx.globalAlpha = 1;
}

function drawEnemies() {
  enemies.forEach((enemy) => {
    if (!enemy.alive) return;

    switch (enemy.type) {
      case "boss":
        ctx.fillStyle = "#f00";
        break;
      case "medium":
        ctx.fillStyle = "#ff0";
        break;
      default:
        ctx.fillStyle = "#0f0";
    }

    // Draw enemy body with pixel art style
    const x = enemy.x;
    const y = enemy.y;

    if (enemy.type === "boss") {
      // Boss enemy - larger, red
      ctx.fillRect(x + 5, y, 20, 10);
      ctx.fillRect(x, y + 10, 30, 15);
      ctx.fillRect(x + 2, y + 25, 6, 8);
      ctx.fillRect(x + 22, y + 25, 6, 8);
    } else if (enemy.type === "medium") {
      // Medium enemy - yellow
      ctx.fillRect(x + 8, y, 14, 8);
      ctx.fillRect(x + 5, y + 8, 20, 12);
      ctx.fillRect(x, y + 15, 8, 10);
      ctx.fillRect(x + 22, y + 15, 8, 10);
    } else {
      // Small enemy - green
      ctx.fillRect(x + 10, y, 10, 8);
      ctx.fillRect(x + 5, y + 8, 20, 12);
      ctx.fillRect(x, y + 15, 8, 10);
      ctx.fillRect(x + 22, y + 15, 8, 10);
    }

    // Eyes
    ctx.fillStyle = "#000";
    if (enemy.type === "boss") {
      ctx.fillRect(x + 10, y + 5, 4, 4);
      ctx.fillRect(x + 16, y + 5, 4, 4);
    } else {
      ctx.fillRect(x + 10, y + 3, 4, 4);
      ctx.fillRect(x + 16, y + 3, 4, 4);
    }
  });
}

function drawBullets() {
  ctx.fillStyle = "#ff0";
  bullets.forEach((bullet) => {
    ctx.fillRect(bullet.x, bullet.y, 4, 10);
  });

  ctx.fillStyle = "#f00";
  enemyBullets.forEach((bullet) => {
    ctx.fillRect(bullet.x, bullet.y, 4, 10);
  });
}

function drawStars() {
  ctx.fillStyle = "#fff";

  stars.forEach((star) => {
    let alpha = star.maxAlpha;

    // Apply blinking effect only to non-static stars
    if (!star.isStatic) {
      star.blinkPhase += star.blinkSpeed;
      alpha = ((Math.sin(star.blinkPhase) + 1) / 2) * star.maxAlpha;
    }

    ctx.globalAlpha = alpha;
    ctx.fillRect(star.x, star.y, star.size, star.size);

    // Move stars for parallax effect
    star.y += star.speed;

    // Reset star position when it goes off screen
    if (star.y > canvas.height) {
      star.y = -star.size;
      star.x = Math.random() * canvas.width;
    }
  });

  ctx.globalAlpha = 1;
}

function createExplosion(x, y, color) {
  const particleCount = settings.particleMultiplier * 15; // Scale particles by difficulty

  for (let i = 0; i < particleCount; i++) {
    const maxSpeed =
      settings.particleMultiplier === 4
        ? 10
        : settings.particleMultiplier === 2
        ? 8
        : 6;

    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * maxSpeed,
      vy: (Math.random() - 0.5) * maxSpeed,
      life: Math.floor(60 + (settings.particleMultiplier - 1) * 20),
      color: color,
    });
  }

  enemyExplosion = false; // Reset after enemy explosion (already set before call)
}

function createPlayerExplosion(x, y) {
  // HUGE player explosion - always massive regardless of difficulty
  const particleCount = 80; // Much more particles than enemies

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 12, // Faster spread
      vy: (Math.random() - 0.5) * 12, // Faster spread
      life: Math.floor(90 + (i % 30)), // Longer lasting
      color: "#f00", // Bright red
    });

    // Add some yellow/orange particles for variety
    if (i % 3 === 0) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        life: Math.floor(70 + (i % 20)),
        color: "#ff0", // Yellow inner core
      });
    }

    // Add some white hot center particles
    if (i % 5 === 0) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 16, // Super fast!
        vy: (Math.random() - 0.5) * 16, // Super fast!
        life: Math.floor(40 + (i % 15)),
        color: "#fff", // White hot center
      });
    }

    // Add blue outer ring particles
    if (i % 4 === 0) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: Math.floor(75 + (i % 25)),
        color: "#0ff", // Blue outer ring
      });
    }

    // Add some green trailing particles
    if (i % 6 === 0) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: Math.floor(65 + (i % 20)),
        color: "#0f0", // Green trails
      });
    }

    // Add scattered orange particles for debris effect
    if (i % 2 === 0) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 7,
        vy: (Math.random() - 0.5) * 7,
        life: Math.floor(55 + (i % 15)),
        color: "#fa0", // Orange debris
      });
    }

    // Add a few very large, bright particles for the explosion center
    if (i < 20) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 20, // Massive speed
        vy: (Math.random() - 0.5) * 20, // Massive speed
        life: Math.floor(100 + i), // Very long lasting
        color: "#f80", // Bright orange core
      });
    }
  }

  // Trigger screen shake when player explodes
  screenShakeTime = 30; // Shake for 30 frames (~0.5 seconds)
}

function drawParticles() {
  particles.forEach((particle, index) => {
    ctx.fillStyle = particle.color;

    // Calculate life duration based on color type for varied fade effects
    let lifeDuration = 30; // Default enemy explosion
    if (particle.color === "#f80" || particle.color === "#fff") {
      lifeDuration = 120; // Player explosion core particles last longer
    } else if (particle.color === "#f00" || particle.color === "#ff0") {
      lifeDuration = 100; // Player explosion standard particles
    } else if (particle.color === "#0ff" || particle.color === "#0f0") {
      lifeDuration = 95; // Player explosion ring/trail particles
    } else {
      lifeDuration = 30 + (settings.particleMultiplier - 1) * 20; // Enemy explosion based on difficulty
    }

    ctx.globalAlpha = Math.min(1, particle.life / lifeDuration);

    // Player explosion particles are larger
    let size = 4;
    if (particle.color === "#f80" || particle.color === "#fff") {
      size = 6; // Core particles bigger
    } else if (particle.color === "#f00" || particle.color === "#ff0") {
      size = 5; // Standard player particles
    } else if (enemyExplosion) {
      size = settings.particleMultiplier * 4; // Enemy size based on difficulty
    }

    ctx.fillRect(particle.x, particle.y, size, size);
    ctx.globalAlpha = 1;

    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life--;

    if (particle.life <= 0) {
      particles.splice(index, 1);
    }
  });
}

function updatePlayer() {
  player.x += player.dx;

  if (player.x < 0) {
    player.x = 0;
  }
  if (player.x + player.width > canvas.width) {
    player.x = canvas.width - player.width;
  }

  // Handle invulnerability timer countdown
  if (player.invulnerable) {
    player.invulnerabilityTimer--;
    if (player.invulnerabilityTimer <= 0) {
      player.invulnerable = false;
    }
  }
}

function updateBullets() {
  bullets.forEach((bullet, index) => {
    bullet.y -= 7;

    if (bullet.y < 0) {
      bullets.splice(index, 1);
    }

    enemies.forEach((enemy) => {
      if (
        enemy.alive &&
        bullet.x < enemy.x + enemy.width &&
        bullet.x + 4 > enemy.x &&
        bullet.y < enemy.y + enemy.height &&
        bullet.y + 10 > enemy.y
      ) {
        soundEngine.playEnemyExplosion();
        enemy.alive = false;
        bullets.splice(index, 1);

        // Mark that this is an enemy explosion (normal sized)
        enemyExplosion = true;
        const colors = { boss: "#f00", medium: "#ff0", small: "#0f0" };
        createExplosion(
          enemy.x + enemy.width / 2,
          enemy.y + enemy.height / 2,
          colors[enemy.type]
        );
        enemyExplosion = false; // Reset for next explosion

        score += (5 - enemy.row) * 10;
        scoreEl.textContent = `Score: ${score}`;

        if (enemies.every((e) => !e.alive)) {
          levelUp();
        }
      }
    });
  });

  enemyBullets.forEach((bullet, index) => {
    // Use variable speed if set, otherwise default to 4
    const bulletSpeed = bullet.speed || 4;
    bullet.y += bulletSpeed;

    if (bullet.y > canvas.height) {
      enemyBullets.splice(index, 1);
    }

    if (player.invulnerable) {
      // Skip collision damage during invulnerability period (smooth fade ~3 seconds)
      enemyBullets.splice(index, 1);
      return;
    }

    if (
      bullet.x + 4 > player.x &&
      bullet.x < player.x + player.width &&
      bullet.y < player.y + player.height - 10 &&
      bullet.y + 10 > player.y - 10
    ) {
      soundEngine.playPlayerExplosion();
      enemyBullets.splice(index, 1);
      lives--;
      livesEl.textContent = `Lives: ${lives}`;

      // HUGE player explosion with multi-colored effect
      createPlayerExplosion(
        player.x + player.width / 2,
        player.y - 10 + player.height / 2
      );

      // Start invulnerability period (180 frames = 3 seconds at 60fps)
      player.invulnerable = true;
      player.invulnerabilityTimer = 180;

      if (lives <= 0) {
        endGame();
      }
    }
  });
}

function updateEnemies() {
  let hitEdge = false;
  let lowestEnemyY = 0;

  enemies.forEach((enemy) => {
    if (enemy.alive) {
      enemy.x += settings.enemySpeed * enemyDirection;

      if (enemy.x <= 0 || enemy.x + enemy.width >= canvas.width) {
        hitEdge = true;
      }

      if (enemy.y > lowestEnemyY) {
        lowestEnemyY = enemy.y;
      }

      if (lowestEnemyY >= player.y) {
        endGame();
      }
    }
  });

  if (hitEdge) {
    enemyDirection *= -1;
    enemies.forEach((enemy) => {
      if (enemy.alive) {
        enemy.y += 20;
      }
    });

    enemies.forEach((enemy) => {
      if (enemy.alive && Math.random() < settings.enemyBulletChance) {
        soundEngine.playEnemyShoot();

        // Calculate variable speed with random variation based on settings
        const baseSpeed = 4;
        const maxVariation = settings.enemyBulletSpeedVariation || 0;
        const speedRandomness = (Math.random() - 0.5) * maxVariation;
        const bulletSpeed = baseSpeed + speedRandomness;

        enemyBullets.push({
          x: enemy.x + enemy.width / 2,
          y: enemy.y + enemy.height,
          speed: bulletSpeed,
        });
      }
    });
  }
}

function levelUp() {
  bullets = [];
  enemyBullets = [];
  createEnemies();
}

function endGame() {
  gameRunning = false;
  gameOverEl.classList.add("visible");
  restartBtn.style.display = "inline-block";

  // Apply massive explosion to player when game ends
  enemyExplosion = true; // Mark as not player explosion for sizing
  createExplosion(
    player.x + player.width / 2,
    player.y - 10 + player.height / 2,
    "#f80" // Orange for final explosion
  );
}

function resetGame() {
  score = 0;
  lives = settings.lives;
  gameRunning = true;

  scoreEl.textContent = `Score: ${score}`;
  livesEl.textContent = `Lives: ${lives}`;

  player.x = canvas.width / 2 - 20;
  player.invulnerable = false;
  player.invulnerabilityTimer = 0;
  bullets = [];
  enemyBullets = [];
  particles = [];

  createStars(); // Reset starfield on restart
  createEnemies();

  gameOverEl.classList.remove("visible");
  restartBtn.style.display = "none";
}

function shoot() {
  if (gameRunning && !paused && bullets.length < 5) {
    soundEngine.playPlayerShoot();
    bullets.push({
      x: player.x + player.width / 2 - 2,
      y: player.y,
    });
  }
}

function update() {
  if (!gameRunning || paused) return;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw parallax stars background
  drawStars();

  // Apply screen shake if active
  let offsetX = 0;
  let offsetY = 0;

  if (screenShakeTime > 0) {
    offsetX = (Math.random() - 0.5) * SCREEN_SHAKE_STRENGTH;
    offsetY = (Math.random() - 0.5) * SCREEN_SHAKE_STRENGTH;
    screenShakeTime--;
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);

  updatePlayer();
  updateBullets();
  updateEnemies();

  drawPlayer();
  drawEnemies();
  drawBullets();
  drawParticles();

  ctx.restore();

  requestAnimationFrame(update);
}

// Event listeners (at module level so they're only registered once)
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    player.dx = -player.speed;
  } else if (e.key === "ArrowRight") {
    player.dx = player.speed;
  } else if (e.key === " ") {
    e.preventDefault();
    shoot();
  } else if (e.key === "Enter" && !gameRunning) {
    resetGame();
  }
});

document.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    player.dx = 0;
  }
});

restartBtn.addEventListener("click", resetGame);

// Pause button
const pauseBtn = document.getElementById("pauseBtn");
pauseBtn.addEventListener("click", () => {
  if (gameRunning && !paused) {
    paused = true;
    pauseBtn.textContent = "▶ Resume";
    document.getElementById("pauseOverlay").classList.add("visible");
  } else if (paused) {
    paused = false;
    pauseBtn.textContent = "⏸ Pause";
    document.getElementById("pauseOverlay").classList.remove("visible");
  }
});

// Pause game on ESC key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (gameRunning && !paused) {
      // Start pausing
      paused = true;
      document.getElementById("pauseOverlay").classList.add("visible");
    } else if (paused) {
      // Resume
      paused = false;
      gameRunning = true;
      document.getElementById("pauseOverlay").classList.remove("visible");
      update();
    }
  }
});

// Initialize and start the game
createStars(); // Create starfield background
createEnemies();
update();

// Difficulty selector event listeners
document.querySelectorAll(".difficulty-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    // Remove active class from all buttons
    document.querySelectorAll(".difficulty-btn").forEach((b) => {
      b.classList.remove("active");
    });

    // Add active class to clicked button
    btn.classList.add("active");

    // Set difficulty and update settings
    currentDifficulty = btn.dataset.level;
    settings = DIFFICULTY_SETTINGS[currentDifficulty];

    // Update lives display based on difficulty
    livesEl.textContent = `Lives: ${settings.lives}`;

    // Show selected difficulty
    const diffText =
      currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1);
    document.getElementById(
      "currentDifficulty"
    ).textContent = `Current Difficulty: ${diffText}`;

    // Reset game with new difficulty
    resetGame();
  });
});
