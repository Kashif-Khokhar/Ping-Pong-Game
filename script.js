const canvas = document.getElementById("pongCanvas");
const ctx = canvas.getContext("2d");

const playerScoreEl = document.getElementById("playerScore");
const aiScoreEl = document.getElementById("aiScore");
const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");

// Game Constants
const WINNING_SCORE = 7;
const INITIAL_BALL_SPEED = 5;
const MAX_BALL_SPEED = 12;

// Game State
let gameState = 'START'; // START, PLAYING, GAME_OVER

// Game Objects
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    r: 8,
    speed: INITIAL_BALL_SPEED,
    dx: INITIAL_BALL_SPEED,
    dy: INITIAL_BALL_SPEED,
    color: "#fbbf24" // Amber
};

const player = {
    x: 10,
    y: canvas.height / 2 - 50,
    w: 12,
    h: 80,
    score: 0,
    color: "#10b981" // Emerald
};

const ai = {
    x: canvas.width - 22,
    y: canvas.height / 2 - 50,
    w: 12,
    h: 80,
    score: 0,
    color: "#f59e0b" // Accent Amber
};

// Controls
let upPressed = false;
let downPressed = false;

document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") upPressed = true;
    if (e.key === "ArrowDown") downPressed = true;
});

document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowUp") upPressed = false;
    if (e.key === "ArrowDown") downPressed = false;
});

function drawRect(x, y, w, h, color, glowColor) {
    ctx.shadowBlur = 15;
    ctx.shadowColor = glowColor || color;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.shadowBlur = 0;
}

function drawCircle(x, y, r, color) {
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawNet() {
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
}

function update() {
    if (gameState !== 'PLAYING') return;

    // Player Movement
    if (upPressed && player.y > 0) player.y -= 8;
    if (downPressed && player.y < canvas.height - player.h) player.y += 8;

    // AI Movement (Smoother tracking)
    let aiTarget = ball.y - ai.h / 2;
    let aiSpeed = 5.5; // Slightly slower than ball peak to be beatable
    ai.y += (aiTarget - ai.y) * 0.12; // Lerp-like movement

    // Constrain AI
    if (ai.y < 0) ai.y = 0;
    if (ai.y > canvas.height - ai.h) ai.y = canvas.height - ai.h;

    // Ball Movement
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall Collision (Top/Bottom)
    if (ball.y + ball.r > canvas.height || ball.y - ball.r < 0) {
        ball.dy *= -1;
        // Correct position to prevent getting stuck
        if (ball.y - ball.r < 0) ball.y = ball.r;
        if (ball.y + ball.r > canvas.height) ball.y = canvas.height - ball.r;
    }

    // Paddle Collision Detection
    let paddle = (ball.x < canvas.width / 2) ? player : ai;

    if (collision(ball, paddle)) {
        // Find where the ball hit the paddle
        let collidePoint = ball.y - (paddle.y + paddle.h / 2);
        // Normalize the value
        collidePoint = collidePoint / (paddle.h / 2);
        // Calculate the angle (Math.PI/4 = 45 degrees)
        let angleRad = collidePoint * (Math.PI / 4);

        // Direction
        let direction = (ball.x < canvas.width / 2) ? 1 : -1;

        // Update velocity
        ball.dx = direction * ball.speed * Math.cos(angleRad);
        ball.dy = ball.speed * Math.sin(angleRad);

        // Increase speed
        if (ball.speed < MAX_BALL_SPEED) ball.speed += 0.3;

        // Prevent ball from sticking inside paddle
        if (direction === 1) ball.x = paddle.x + paddle.w + ball.r;
        else ball.x = paddle.x - ball.r;
    }

    // Scoring
    if (ball.x - ball.r < 0) {
        ai.score++;
        aiScoreEl.innerText = ai.score;
        aiScoreEl.style.transform = "scale(1.2)";
        setTimeout(() => aiScoreEl.style.transform = "scale(1)", 200);
        checkWin();
    } else if (ball.x + ball.r > canvas.width) {
        player.score++;
        playerScoreEl.innerText = player.score;
        playerScoreEl.style.transform = "scale(1.2)";
        setTimeout(() => playerScoreEl.style.transform = "scale(1)", 200);
        checkWin();
    }
}

function collision(b, p) {
    return b.x - b.r < p.x + p.w &&
        b.x + b.r > p.x &&
        b.y - b.r < p.y + p.h &&
        b.y + b.r > p.y;
}

function checkWin() {
    if (player.score >= WINNING_SCORE || ai.score >= WINNING_SCORE) {
        gameState = 'GAME_OVER';
        overlayTitle.innerText = player.score >= WINNING_SCORE ? "VICTORY!" : "DEFEAT";
        overlayText.innerText = `Final Score: ${player.score} - ${ai.score}`;
        gameOverlay.classList.add("active");
    } else {
        resetBall();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = INITIAL_BALL_SPEED;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() * 2 - 1) * ball.speed;
}

function startGame() {
    if (gameState === 'GAME_OVER') resetGame();
    gameState = 'PLAYING';
    gameOverlay.classList.remove("active");
}

function resetGame() {
    player.score = 0;
    ai.score = 0;
    playerScoreEl.innerText = 0;
    aiScoreEl.innerText = 0;
    player.y = canvas.height / 2 - 50;
    ai.y = canvas.height / 2 - 50;
    resetBall();

    // Always return to START state and show overlay
    gameState = 'START';
    overlayTitle.innerText = "Neon-Pong";
    overlayText.innerText = "Defeat the AI to reach 7 points!";
    gameOverlay.classList.add("active");
}

function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawNet();
    drawRect(player.x, player.y, player.w, player.h, player.color, player.color);
    drawRect(ai.x, ai.y, ai.w, ai.h, ai.color, ai.color);

    if (gameState !== 'START') {
        drawCircle(ball.x, ball.y, ball.r, ball.color);
    }

    update();
    requestAnimationFrame(loop);
}

loop();
