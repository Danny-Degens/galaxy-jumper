// Constants and Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const game-over-screen = document.getElementById('game-over-screen');

const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Player setup
const player = {
    x: GAME_WIDTH / 2,
    y: GAME_HEIGHT - 50,
    width: 30,
    height: 30,
    speed: 6,
    color: '#4d4dff' // Blue ship
};

// Game State
let score = 0;
let isGameOver = false;
let asteroids = [];
let gameLoopId;
let spawnIntervalId;

// Input Handling
document.addEventListener('keydown', (e) => {
    if (isGameOver) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') {
        player.x -= player.speed * 1.5;
    } else if (e.key === 'ArrowRight' || e.key === 'd') {
        player.x += player.speed * 1.5;
    } else if (e.key === 'ArrowUp' || e.key === 'w') {
        player.y -= player.speed * 1.5;
    } else if (e.key === 'ArrowDown' || e.key === 's') {
        player.y += player.speed * 1.5;
    }
    // Keep player within boundaries
    player.x = Math.max(player.width / 2, Math.min(GAME_WIDTH - player.width / 2, player.x));
    player.y = Math.max(player.height / 2, Math.min(GAME_HEIGHT - player.height / 2, player.y));
});

// Asteroid Management
function createAsteroid() {
    const size = Math.random() * 20 + 15; // Size between 15 and 35
    const x = Math.random() * (GAME_WIDTH - size * 2) + size;
    const y = -size; // Start just off screen
    const speed = Math.random() * 3 + 1; // Speed between 1 and 4

    asteroids.push({ x, y, width: size, height: size, speed: speed, color: `hsl(${Math.random() * 360}, 70%, 50%)` });
}

function updateAsteroids() {
    for (let i = asteroids.length - 1; i >= 0; i--) {
        const a = asteroids[i];
        a.y += a.speed;

        // Check for collision
        if (checkCollision(player, a)) {
            endGame();
            return;
        }

        // Check if asteroid passed player (scoring/cleanup)
        if (a.y > GAME_HEIGHT + a.height) {
            asteroids.splice(i, 1);
            score++;
            updateScoreDisplay();
        }
    }
}

// Collision Detection (AABB)
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Drawing Functions
function drawPlayer() {
    ctx.fillStyle = player.color;
    // Draw a simple triangle/spaceship shape
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - player.height / 2); // Top point
    ctx.lineTo(player.x - player.width / 2, player.y + player.height / 2); // Bottom left
    ctx.lineTo(player.x + player.width / 2, player.y + player.height / 2); // Bottom right
    ctx.closePath();
    ctx.fill();
}

function drawAsteroids() {
    asteroids.forEach(a => {
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x + a.width / 2, a.y + a.height / 2, a.width / 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, 10, 30);
}

// Game Flow
function updateScoreDisplay() {
    // We rely on drawScore being called every frame, but sometimes an explicit update is good.
}

function gameLoop() {
    if (isGameOver) return;

    // 1. Clear Canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 2. Update Positions
    updateAsteroids();

    // 3. Draw Elements
    drawPlayer();
    drawAsteroids();
    drawScore();

    // Request next frame
    gameLoopId = requestAnimationFrame(gameLoop);
}

function spawnAsteroid() {
    if (isGameOver) return;
    // Asteroids spawn slightly faster over time
    if (Math.random() < 0.85) { // Increase difficulty slightly
        createAsteroid();
    }
}

function initializeGame() {
    // Reset state
    score = 0;
    isGameOver = false;
    asteroids = [];
    player.x = GAME_WIDTH / 2;
    player.y = GAME_HEIGHT - 50;
    
    // Hide game over screen and start
    game-over-screen.classList.add('hidden');
    
    // Start loops
    gameLoopId = requestAnimationFrame(gameLoop);
    spawnIntervalId = setInterval(spawnAsteroid, 1000); // New asteroid every second
}

function endGame() {
    isGameOver = true;
    cancelAnimationFrame(gameLoopId);
    clearInterval(spawnIntervalId);

    // Display game over screen
    document.getElementById('final-score').textContent = score;
    game-over-screen.classList.remove('hidden');
}

// Event Listeners for Restart
window.restartGame = function() {
    initializeGame();
};

// Start the game on load
window.onload = function() {
    initializeGame();
}

// Handle window resizing for responsiveness (optional but good practice)
window.addEventListener('resize', () => {
    // In this simple canvas setup, resizing is mostly cosmetic, but we keep the dimensions fixed for gameplay logic
});