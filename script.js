const gameArea = document.getElementById("gameArea");
const player = document.getElementById("player");
const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const levelDisplay = document.getElementById("level");
const gameOverText = document.getElementById("gameOver");
const restartBtn = document.getElementById("restartBtn");

let score = 0;
let level = 1;
let gameOver = false;
let gameWidth = gameArea.offsetWidth;
let dragging = false;
let blockSpeed = 5; // starting fall speed
let spawnRate = 1000; // spawn every 1s

// Load high score from localStorage
let highScore = localStorage.getItem("dodgeHighScore") || 0;
highScoreDisplay.textContent = "High Score: " + highScore;

// Update player position by x
function movePlayer(x) {
  if (gameOver) return;

  let rect = gameArea.getBoundingClientRect();
  let newX = x - rect.left - player.offsetWidth / 2;

  if (newX < 0) newX = 0;
  if (newX > gameWidth - player.offsetWidth) {
    newX = gameWidth - player.offsetWidth;
  }
  player.style.left = newX + "px";
}

// Mouse drag
gameArea.addEventListener("mousedown", (e) => {
  dragging = true;
  movePlayer(e.clientX);
});
document.addEventListener("mousemove", (e) => {
  if (dragging) movePlayer(e.clientX);
});
document.addEventListener("mouseup", () => {
  dragging = false;
});

// Touch drag
gameArea.addEventListener("touchstart", (e) => {
  movePlayer(e.touches[0].clientX);
});
gameArea.addEventListener("touchmove", (e) => {
  movePlayer(e.touches[0].clientX);
});

// Create falling blocks
function createBlock() {
  if (gameOver) return;
  const block = document.createElement("div");
  block.classList.add("block");
  block.style.left = Math.floor(Math.random() * (gameWidth / 40)) * 40 + "px";
  gameArea.appendChild(block);

  let blockY = 0;
  const fallInterval = setInterval(() => {
    if (gameOver) {
      clearInterval(fallInterval);
      block.remove();
      return;
    }

    blockY += blockSpeed;
    block.style.top = blockY + "px";

    // Collision detection
    const playerRect = player.getBoundingClientRect();
    const blockRect = block.getBoundingClientRect();

    if (
      blockRect.bottom >= playerRect.top &&
      blockRect.left < playerRect.right &&
      blockRect.right > playerRect.left &&
      blockRect.top < playerRect.bottom
    ) {
      gameOver = true;
      gameOverText.classList.remove("hidden");
      restartBtn.classList.remove("hidden");

      // Save high score
      if (score > highScore) {
        highScore = score;
        localStorage.setItem("dodgeHighScore", highScore);
        highScoreDisplay.textContent = "High Score: " + highScore;
      }
    }

    // Remove block if off-screen
    if (blockY > gameArea.offsetHeight) {
      block.remove();
      clearInterval(fallInterval);
      if (!gameOver) {
        score++;
        scoreDisplay.textContent = "Score: " + score;

        // Level Up every 10 points
        if (score % 10 === 0) {
          level++;
          levelDisplay.textContent = "Level: " + level;
          blockSpeed += 2; // increase fall speed
          if (spawnRate > 400) spawnRate -= 100; // spawn faster
          resetSpawner();
        }
      }
    }
  }, 50);
}

// Block Spawner
let spawner = setInterval(() => {
  if (!gameOver) createBlock();
}, spawnRate);

// Reset spawner when speed changes
function resetSpawner() {
  clearInterval(spawner);
  spawner = setInterval(() => {
    if (!gameOver) createBlock();
  }, spawnRate);
}

// Restart game
restartBtn.addEventListener("click", () => {
  location.reload();
});
