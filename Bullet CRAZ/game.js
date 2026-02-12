const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game states
const GAME_STATE = {
    PLAYING: 'playing',
    WON: 'won',
    LOST: 'lost'
};

let gameState = GAME_STATE.PLAYING;

// Game objects
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 40;
        this.velocityX = 0;
        this.velocityY = 0;
        this.isJumping = false;
        this.speed = 5;
        this.jumpPower = 15;
        this.rocks = 0;
        this.aiming = false;
        this.throwAngle = 0;
        this.canThrow = true;
        this.health = 3;
        this.maxHealth = 3;
        this.invulnerable = false;
    }

    update() {
        // Gravity
        this.velocityY += 0.6;
        this.y += this.velocityY;

        // Collision with platforms
        this.handlePlatformCollision();

        // Boundaries (world bounds)
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > WORLD_WIDTH) this.x = WORLD_WIDTH - this.width;
    }

    handlePlatformCollision() {
        platforms.forEach(platform => {
            if (this.velocityY > 0 &&
                this.y + this.height >= platform.y &&
                this.y + this.height <= platform.y + 20 &&
                this.x + this.width > platform.x &&
                this.x < platform.x + platform.width) {
                this.y = platform.y - this.height;
                this.velocityY = 0;
                this.isJumping = false;
            }
        });

        // Ground
        if (this.y + this.height >= canvas.height) {
            this.y = canvas.height - this.height;
            this.velocityY = 0;
            this.isJumping = false;
        }
    }

    jump() {
        if (!this.isJumping) {
            this.velocityY = -this.jumpPower;
            this.isJumping = true;
        }
    }

    moveLeft() {
        this.velocityX = -this.speed;
    }

    moveRight() {
        this.velocityX = this.speed;
    }

    stopMovement() {
        this.velocityX = 0;
    }

    collectRock() {
        if (this.rocks < 10) {
            this.rocks++;
            document.getElementById('rockCount').textContent = this.rocks;
        }
    }

    takeDamage(amount = 1) {
        if (!this.invulnerable) {
            this.health -= amount;
            this.invulnerable = true;
            setTimeout(() => {
                this.invulnerable = false;
            }, 1500);
            if (this.health <= 0) {
                gameState = GAME_STATE.LOST;
                showGameOver(false);
            }
        }
    }

    throwRock() {
        if (this.rocks > 0 && this.canThrow) {
            const velocityX = Math.cos(this.throwAngle) * 8;
            const velocityY = Math.sin(this.throwAngle) * 8;
            projectiles.push(new Projectile(this.x + this.width / 2, this.y + this.height / 2, velocityX, velocityY));
            this.rocks--;
            document.getElementById('rockCount').textContent = this.rocks;
            this.canThrow = false;
            setTimeout(() => {
                this.canThrow = true;
            }, 300);
        }
    }

    draw() {
        // Body
        ctx.fillStyle = this.invulnerable ? '#FF00FF' : '#FF6B6B';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Head
        ctx.fillStyle = '#FFD93D';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y - 10, 12, 0, Math.PI * 2);
        ctx.fill();

        // Health bar
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(this.x, this.y - 20, this.width, 6);
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(this.x, this.y - 20, (this.health / this.maxHealth) * this.width, 6);
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x, this.y - 20, this.width, 6);
    }
}

class Rock {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 15;
        this.height = 15;
        this.collected = false;
    }

    draw() {
        ctx.fillStyle = '#8B7355';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}

class Machine {
    constructor(x, y) {
        this.x = x;
        this.y = canvas.height - 40 - 40; // Stay on ground
        this.width = 50;
        this.height = 40;
        this.speed = 2;
        this.health = 3;
        this.maxHealth = 3;
        this.shootTimer = 0;
        this.shootInterval = 60;
        this.bulletSpeed = 5;
    }

    update() {
        // Chase the player
        if (player.x > this.x) {
            this.x += this.speed;
        } else {
            this.x -= this.speed;
        }

        // Boundaries (world bounds)
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > WORLD_WIDTH) this.x = WORLD_WIDTH - this.width;

        // Shoot bullets
        this.shootTimer++;
        if (this.shootTimer >= this.shootInterval) {
            this.shoot();
            this.shootTimer = 0;
        }
    }

    shoot() {
        const velocityX = player.x > this.x ? this.bulletSpeed : -this.bulletSpeed;
        const velocityY = -2;
        machineProjectiles.push(new MachineProjectile(this.x + this.width / 2, this.y + this.height / 2, velocityX, velocityY));
    }

    takeDamage(amount = 1) {
        this.health -= amount;
        if (this.health <= 0) {
            gameState = GAME_STATE.WON;
            nextLevel();
        }
    }

    draw() {
        // Body
        ctx.fillStyle = '#333333';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Eyes
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(this.x + 15, this.y + 10, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 35, this.y + 10, 5, 0, Math.PI * 2);
        ctx.fill();

        // Health bar
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(this.x, this.y - 15, this.width, 8);
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(this.x, this.y - 15, (this.health / this.maxHealth) * this.width, 8);
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x, this.y - 15, this.width, 8);
    }
}

class Projectile {
    constructor(x, y, velocityX, velocityY) {
        this.x = x;
        this.y = y;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.radius = 8;
        this.gravity = 0.3;
    }

    update() {
        this.velocityY += this.gravity;
        this.x += this.velocityX;
        this.y += this.velocityY;
    }

    draw() {
        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    isOutOfBounds() {
        return this.x < -50 || this.x > WORLD_WIDTH + 50 || this.y > canvas.height + 50;
    }
}

class MachineProjectile {
    constructor(x, y, velocityX, velocityY) {
        this.x = x;
        this.y = y;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.radius = 6;
        this.gravity = 0.2;
    }

    update() {
        this.velocityY += this.gravity;
        this.x += this.velocityX;
        this.y += this.velocityY;
    }

    draw() {
        ctx.fillStyle = '#FFFF00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FF8800';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    isOutOfBounds() {
        return this.x < -50 || this.x > WORLD_WIDTH + 50 || this.y > canvas.height + 50;
    }
}

class Platform {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw() {
        ctx.fillStyle = '#228B22';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}


// Camera system
class Camera {
    constructor() {
        this.x = 0;
        this.y = 0;
    }

    update(targetX, targetY) {
        // Follow player horizontally, keep centered
        this.x = targetX - canvas.width / 3;
        
        // Keep within world bounds
        if (this.x < 0) this.x = 0;
        if (this.x > WORLD_WIDTH - canvas.width) this.x = WORLD_WIDTH - canvas.width;
    }
}

// World dimensions
const WORLD_WIDTH = 3000;
const WORLD_HEIGHT = 600;

// Game variables
let player;
let machine;
let rocks = [];
let projectiles = [];
let machineProjectiles = [];
let platforms = [];
let camera;
let keysPressed = {};
let mouseX = 0;
let mouseY = 0;
let currentLevel = 1;
let levelConfig = [
    { rocks: 8, machineSpeed: 2, bulletSpeed: 5, shootInterval: 60, machineHealth: 3 },
    { rocks: 10, machineSpeed: 2.5, bulletSpeed: 6, shootInterval: 50, machineHealth: 4 },
    { rocks: 12, machineSpeed: 3, bulletSpeed: 7, shootInterval: 40, machineHealth: 5 },
    { rocks: 14, machineSpeed: 3.5, bulletSpeed: 8, shootInterval: 30, machineHealth: 6 },
    { rocks: 16, machineSpeed: 4, bulletSpeed: 9, shootInterval: 25, machineHealth: 7 },
];

function initGame(level = 1) {
    currentLevel = level;
    const config = levelConfig[Math.min(level - 1, levelConfig.length - 1)];
    
    player = new Player(100, 400);
    player.health = player.maxHealth;
    player.invulnerable = false;
    
    machine = new Machine(600, 100);
    machine.speed = config.machineSpeed;
    machine.bulletSpeed = config.bulletSpeed;
    machine.shootInterval = config.shootInterval;
    machine.health = config.machineHealth;
    machine.maxHealth = config.machineHealth;
    
    rocks = [];
    projectiles = [];
    machineProjectiles = [];
    camera = new Camera();

    // Create platforms - side scrolling level
    platforms = [
        new Platform(0, canvas.height - 40, 3000, 40), // Ground
        // First section - collect rocks
        new Platform(100, 500, 150, 20),
        new Platform(300, 450, 150, 20),
        new Platform(500, 500, 150, 20),
        new Platform(700, 450, 150, 20),
        new Platform(900, 500, 150, 20),
        // Middle section - navigate
        new Platform(1100, 400, 200, 20),
        new Platform(1350, 350, 200, 20),
        new Platform(1600, 300, 200, 20),
        new Platform(1850, 350, 200, 20),
        // Back to ground level
        new Platform(2050, 400, 200, 20),
        new Platform(2250, 450, 200, 20),
        new Platform(2450, 500, 200, 20),
        // Final approach to exit
        new Platform(2650, 400, 300, 20),
    ];

    // Create rocks scattered throughout level
    rocks = [];
    for (let i = 0; i < config.rocks; i++) {
        rocks.push(new Rock(150 + (i % 5) * 300, 350 + (Math.floor(i / 5) * 100)));
    }

    gameState = GAME_STATE.PLAYING;
    document.getElementById('gameOver').style.display = 'none';
    document.getElementById('status').textContent = `Level: ${level}`;
}

function handlePlayerCollisions() {
    // Rock collection
    rocks.forEach((rock, index) => {
        if (!rock.collected &&
            player.x < rock.x + rock.width &&
            player.x + player.width > rock.x &&
            player.y < rock.y + rock.height &&
            player.y + player.height > rock.y) {
            rock.collected = true;
            player.collectRock();
            rocks.splice(index, 1);
        }
    });

    // Machine collision
    if (player.x < machine.x + machine.width &&
        player.x + player.width > machine.x &&
        player.y < machine.y + machine.height &&
        player.y + player.height > machine.y) {
        player.takeDamage(1);
    }

    // Machine projectile collision
    machineProjectiles.forEach((proj, index) => {
        if (proj.x > player.x &&
            proj.x < player.x + player.width &&
            proj.y > player.y &&
            proj.y < player.y + player.height) {
            player.takeDamage(1);
            machineProjectiles.splice(index, 1);
        }
    });
}

function handleProjectileCollisions() {
    projectiles.forEach((proj, projIndex) => {
        // Check collision with machine
        if (proj.x > machine.x &&
            proj.x < machine.x + machine.width &&
            proj.y > machine.y &&
            proj.y < machine.y + machine.height) {
            machine.takeDamage(1);
            projectiles.splice(projIndex, 1);
        }
    });
}

function update() {
    if (gameState !== GAME_STATE.PLAYING) return;

    // Player movement
    if (keysPressed['ArrowLeft'] || keysPressed['a']) player.moveLeft();
    else if (keysPressed['ArrowRight'] || keysPressed['d']) player.moveRight();
    else player.stopMovement();

    if (keysPressed[' ']) player.jump();

    player.x += player.velocityX;
    player.update();
    
    // Camera follows player
    camera.update(player.x, player.y);
    
    machine.update();

    projectiles.forEach(proj => {
        proj.update();
    });

    machineProjectiles.forEach(proj => {
        proj.update();
    });

    projectiles = projectiles.filter(proj => !proj.isOutOfBounds());
    machineProjectiles = machineProjectiles.filter(proj => !proj.isOutOfBounds());

    handleProjectileCollisions();
    handlePlayerCollisions();

    document.getElementById('status').textContent = `Level: ${currentLevel} | Player HP: ${player.health}/${player.maxHealth} | Machine HP: ${machine.health}/${machine.maxHealth} | Rocks: ${player.rocks}`;
}

function draw() {
    // Background
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Save context and translate for camera
    ctx.save();
    ctx.translate(-camera.x, 0);

    // Draw all platforms
    platforms.forEach(platform => platform.draw());

    // Draw rocks
    rocks.forEach(rock => rock.draw());

    // Draw projectiles
    projectiles.forEach(proj => proj.draw());

    // Draw machine projectiles
    machineProjectiles.forEach(proj => proj.draw());

    // Draw machine
    machine.draw();

    // Draw player
    player.draw();

    // Restore context
    ctx.restore();

    // Draw minimap in corner
    drawMinimap();
}

function drawMinimap() {
    const minimapWidth = 200;
    const minimapHeight = 50;
    const minimapX = canvas.width - minimapWidth - 10;
    const minimapY = 10;
    const scale = minimapWidth / WORLD_WIDTH;

    // Background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(minimapX, minimapY, minimapWidth, minimapHeight);
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(minimapX, minimapY, minimapWidth, minimapHeight);

    // Draw camera view
    ctx.fillStyle = 'rgba(0, 255, 0, 0.1)';
    ctx.fillRect(minimapX + camera.x * scale, minimapY, canvas.width * scale, minimapHeight);

    // Draw player position
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(minimapX + player.x * scale - 2, minimapY + minimapHeight / 2 - 2, 4, 4);

    // Draw machine position
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(minimapX + machine.x * scale - 2, minimapY + minimapHeight / 2 - 2, 4, 4);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function nextLevel() {
    if (currentLevel >= levelConfig.length) {
        gameState = GAME_STATE.WON;
        document.getElementById('gameOverTitle').textContent = 'YOU WIN!';
        document.getElementById('gameOverTitle').style.color = '#00FF00';
        document.getElementById('gameOverText').textContent = `All ${levelConfig.length} levels completed!`;
        document.getElementById('gameOver').style.display = 'block';
    } else {
        initGame(currentLevel + 1);
    }
}

function showGameOver(won) {
    const gameOverDiv = document.getElementById('gameOver');
    const title = document.getElementById('gameOverTitle');
    const text = document.getElementById('gameOverText');

    if (won) {
        title.textContent = 'VICTORY!';
        text.textContent = 'You escaped! Machine destroyed!';
        title.style.color = '#00FF00';
    } else {
        title.textContent = 'GAME OVER';
        text.textContent = 'The machine caught you!';
        title.style.color = '#FF0000';
    }

    gameOverDiv.style.display = 'block';
}

// Event listeners
document.addEventListener('keydown', (e) => {
    keysPressed[e.key] = true;
    if (e.key === ' ') e.preventDefault();
    
    // S key to throw rocks towards the machine
    if ((e.key === 's' || e.key === 'S') && player.rocks > 0) {
        const dx = machine.x - (player.x + player.width / 2);
        const dy = machine.y - (player.y + player.height / 2);
        player.throwAngle = Math.atan2(dy, dx);
        player.throwRock();
    }
});

document.addEventListener('keyup', (e) => {
    keysPressed[e.key] = false;
});

// Start button functionality
let gameStarted = false;

function startGame() {
    gameStarted = true;
    document.getElementById('titleScreen').style.display = 'none';
    initGame();
    gameLoop();
}

document.getElementById('startButton').addEventListener('click', startGame);

// Initialize the canvas but don't start the game loop
initGame();
