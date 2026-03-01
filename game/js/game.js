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

// Difficulty settings
const DIFFICULTY_SETTINGS = {
  easy: {
    enemySpeed: 1,
    enemyBulletChance: 0.005,
    lives: 5,
    particleMultiplier: 1,
  },
  medium: {
    enemySpeed: 1,
    enemyBulletChance: 0.01,
    lives: 3,
    particleMultiplier: 2,
  },
  hard: {
    enemySpeed: 1.5,
    enemyBulletChance: 0.02,
    lives: 3,
    particleMultiplier: 4,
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

function createExplosion(x, y, color) {
  const particleCount = settings.particleMultiplier * 15; // Scale particles by difficulty

  for (let i = 0; i < particleCount; i++) {
    // Much more powerful explosion effect for player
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
}

function drawParticles() {
  particles.forEach((particle, index) => {
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = Math.min(
      1,
      particle.life /
        (settings.particleMultiplier === 4
          ? 80
          : settings.particleMultiplier === 2
          ? 70
          : 30)
    );
    ctx.fillRect(
      particle.x,
      particle.y,
      Math.max(2, settings.particleMultiplier * 4),
      Math.max(2, settings.particleMultiplier * 4)
    );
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

        const colors = { boss: "#f00", medium: "#ff0", small: "#0f0" };
        createExplosion(
          enemy.x + enemy.width / 2,
          enemy.y + enemy.height / 2,
          colors[enemy.type]
        );

        score += (5 - enemy.row) * 10;
        scoreEl.textContent = `Score: ${score}`;

        if (enemies.every((e) => !e.alive)) {
          levelUp();
        }
      }
    });
  });

  enemyBullets.forEach((bullet, index) => {
    bullet.y += 4;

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

      // HUGE player explosion - 2x size multiplier
      createExplosion(
        player.x + player.width / 2,
        player.y - 10 + player.height / 2,
        "#0f0"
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
        enemyBullets.push({
          x: enemy.x + enemy.width / 2,
          y: enemy.y + enemy.height,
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

  createEnemies();

  gameOverEl.classList.remove("visible");
  restartBtn.style.display = "none";
}

function shoot() {
  if (gameRunning && bullets.length < 5) {
    soundEngine.playPlayerShoot();
    bullets.push({
      x: player.x + player.width / 2 - 2,
      y: player.y,
    });
  }
}

function update() {
  if (!gameRunning) return;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  updatePlayer();
  updateBullets();
  updateEnemies();

  drawPlayer();
  drawEnemies();
  drawBullets();
  drawParticles();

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

// Pause game on ESC key (optional sound toggle could be added)
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    soundEngine.toggle(!soundEngine.enabled);
  }
});

// Initialize and start the game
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
