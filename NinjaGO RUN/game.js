const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const messageEl = document.getElementById('message');
const levelEl = document.getElementById('level');
const healthEl = document.getElementById('health');

// Game States
const GameState = {
    TITLE: 'title',
    PLAYING: 'playing',
    GAME_OVER: 'gameOver',
    LEVEL_COMPLETE: 'levelComplete',
    MENU: 'menu'
};

// Input handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === ' ') e.preventDefault();
});
window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Game Class
class NinjaGame {
    constructor() {
        this.state = GameState.TITLE;
        this.level = 1;
        this.gameOver = false;
        this.player = new Player(50, 500);
        this.platforms = [];
        this.enemies = [];
        this.spikes = [];
        this.loadLevel(this.level);
    }

    loadLevel(levelNum) {
        this.platforms = [];
        this.enemies = [];
        this.spikes = [];
        this.player.health = 3;
        this.player.x = 50;
        this.player.y = 500;
        this.player.velocityY = 0;
        this.player.isJumping = false;
        this.player.isClimbing = false;

        // Define levels
        const levelLayouts = {
            1: {
                platforms: [
                    { x: 0, y: 580, w: 800, h: 20 }, // Ground
                    { x: 150, y: 500, w: 200, h: 20 },
                    { x: 450, y: 450, w: 200, h: 20 },
                    { x: 700, y: 380, w: 100, h: 20 },
                    { x: 650, y: 300, w: 150, h: 20 },
                    { x: 300, y: 300, w: 150, h: 20 },
                    { x: 0, y: 200, w: 200, h: 20 }
                ],
                enemies: [
                    { x: 200, y: 460, speed: 2, minX: 150, maxX: 350 },
                    { x: 500, y: 410, speed: 2.5, minX: 450, maxX: 650 }
                ],
                spikes: [
                    { x: 350, y: 570, w: 20, h: 20 },
                    { x: 600, y: 490, w: 20, h: 20 },
                    { x: 750, y: 340, w: 20, h: 20 }
                ],
                walls: [
                    { x: 400, y: 380, w: 20, h: 200 },
                    { x: 100, y: 300, w: 20, h: 280 }
                ],
                goal: { x: 750, y: 340 }
            },
            2: {
                platforms: [
                    { x: 0, y: 580, w: 800, h: 20 },
                    { x: 100, y: 500, w: 150, h: 20 },
                    { x: 350, y: 450, w: 150, h: 20 },
                    { x: 600, y: 400, w: 150, h: 20 },
                    { x: 500, y: 250, w: 200, h: 20 }
                ],
                enemies: [
                    { x: 150, y: 460, speed: 2.5, minX: 100, maxX: 250 },
                    { x: 400, y: 410, speed: 2.5, minX: 350, maxX: 550 },
                    { x: 650, y: 360, speed: 3, minX: 600, maxX: 750 }
                ],
                spikes: [
                    { x: 550, y: 490, w: 20, h: 20 },
                    
                ],
                walls: [
                    { x: 320, y: 270, w: 20, h: 220 },
                    { x: 480, y: 130, w: 20, h: 200 }
                ],
                goal: { x: 700, y: 210 }
            },
            3: {
                platforms: [
                    { x: 0, y: 580, w: 800, h: 20 },
                    { x: 80, y: 480, w: 120, h: 20 },
                    { x: 280, y: 420, w: 120, h: 20 },
                    { x: 500, y: 380, w: 120, h: 20 },
                    { x: 150, y: 300, w: 120, h: 20 },
                    { x: 400, y: 280, w: 100, h: 20 },
                    { x: 680, y: 200, w: 100, h: 20 }
                ],
                enemies: [
                    { x: 150, y: 440, speed: 3, minX: 80, maxX: 200 },
                    { x: 350, y: 380, speed: 3, minX: 280, maxX: 400 },
                    { x: 600, y: 340, speed: 3.5, minX: 500, maxX: 620 },
                    { x: 200, y: 260, speed: 2.5, minX: 150, maxX: 270 }
                ],
                spikes: [
                    { x: 240, y: 570, w: 20, h: 20 },
                    { x: 420, y: 470, w: 20, h: 20 },
                    { x: 620, y: 440, w: 20, h: 20 },
                    { x: 300, y: 270, w: 40, h: 20 },
                    { x: 750, y: 160, w: 30, h: 20 }
                ],
                walls: [
                    { x: 220, y: 300, w: 20, h: 180 },
                    { x: 570, y: 200, w: 20, h: 180 }
                ],
                goal: { x: 730, y: 160 }
            },
            4: {
                platforms: [
                    { x: 0, y: 580, w: 800, h: 20 },
                    { x: 100, y: 520, w: 120, h: 20 },
                    { x: 300, y: 470, w: 120, h: 20 },
                    { x: 500, y: 420, w: 120, h: 20 },
                    { x: 700, y: 370, w: 80, h: 20 },
                    { x: 600, y: 250, w: 120, h: 20 },
                    { x: 200, y: 200, w: 120, h: 20 }
                ],
                enemies: [
                    { x: 150, y: 490, speed: 2.5, minX: 100, maxX: 220 },
                    { x: 350, y: 450, speed: 3, minX: 300, maxX: 420 },
                    { x: 650, y: 350, speed: 3.5, minX: 600, maxX: 700 }
                ],
                spikes: [
                    { x: 250, y: 570, w: 20, h: 20 },
                    { x: 400, y: 460, w: 20, h: 20 },
                    { x: 750, y: 330, w: 20, h: 20 }
                ],
                walls: [
                    { x: 320, y: 270, w: 20, h: 220 },
                    { x: 480, y: 130, w: 20, h: 200 }
                ],
                goal: { x: 700, y: 210 }
            },
            5: {
                platforms: [
                    { x: 0, y: 580, w: 800, h: 20 },
                    { x: 120, y: 500, w: 120, h: 20 },
                    { x: 350, y: 420, w: 120, h: 20 },
                    { x: 600, y: 350, w: 120, h: 20 },
                    { x: 500, y: 200, w: 200, h: 20 },
                    { x: 200, y: 120, w: 120, h: 20 }
                ],
                enemies: [
                    { x: 150, y: 470, speed: 3, minX: 120, maxX: 240 },
                    { x: 400, y: 400, speed: 3, minX: 350, maxX: 470 },
                    { x: 650, y: 320, speed: 3.5, minX: 600, maxX: 720 },
                    { x: 250, y: 100, speed: 2.5, minX: 200, maxX: 320 }
                ],
                spikes: [
                    { x: 240, y: 570, w: 20, h: 20 },
                    { x: 420, y: 470, w: 20, h: 20 },
                    { x: 620, y: 340, w: 20, h: 20 },
                    { x: 300, y: 110, w: 40, h: 20 },
                    { x: 750, y: 160, w: 30, h: 20 }
                ],
                walls: [
                    { x: 220, y: 120, w: 20, h: 180 },
                    { x: 570, y: 200, w: 20, h: 180 }
                ],
                goal: { x: 730, y: 160 }
            }
        };

        const layout = levelLayouts[levelNum] || levelLayouts[1];

        // Create platforms
        layout.platforms.forEach(p => {
            this.platforms.push(new Platform(p.x, p.y, p.w, p.h));
        });

        // Create climbable walls
        layout.walls?.forEach(w => {
            this.platforms.push(new Platform(w.x, w.y, w.w, w.h, true));
        });

        // Create enemies
        layout.enemies.forEach(e => {
            this.enemies.push(new Enemy(e.x, e.y, e.speed, e.minX, e.maxX));
        });

        // Create spikes
        layout.spikes.forEach(s => {
            this.spikes.push(new Spike(s.x, s.y, s.w, s.h));
        });

        this.goal = layout.goal;
    }

    update() {
        if (this.state !== GameState.PLAYING) return;

        this.player.update(this.platforms);

        // Check enemy collisions
        this.enemies.forEach(enemy => {
            enemy.update();
            if (this.checkCollision(this.player, enemy)) {
                this.player.takeDamage();
                if (this.player.health <= 0) {
                    this.gameOver = true;
                    this.state = GameState.GAME_OVER;
                    this.showMessage('GAME OVER! Press R to Restart');
                }
            }
        });

        // Check spike collisions
        this.spikes.forEach(spike => {
            if (this.checkCollision(this.player, spike)) {
                this.player.takeDamage();
                if (this.player.health <= 0) {
                    this.gameOver = true;
                    this.state = GameState.GAME_OVER;
                    this.showMessage('GAME OVER! Press R to Restart');
                }
            }
        });

        // Check goal collision
        if (this.checkCollision(this.player, this.goal)) {
            this.state = GameState.LEVEL_COMPLETE;
            this.showMessage(`LEVEL ${this.level} COMPLETE!\nPress R for Next Level`);
        }

        // Check if player fell off the map
        if (this.player.y > canvas.height) {
            this.player.takeDamage();
            if (this.player.health <= 0) {
                this.gameOver = true;
                this.state = GameState.GAME_OVER;
                this.showMessage('GAME OVER! Press R to Restart');
            } else {
                this.player.x = 50;
                this.player.y = 500;
                this.player.velocityY = 0;
            }
        }
    }

    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + (rect2.w || 20) &&
               rect1.x + rect1.w > rect2.x &&
               rect1.y < rect2.y + (rect2.h || 20) &&
               rect1.y + rect1.h > rect2.y;
    }

    draw() {
        // Clear canvas
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (this.state === GameState.TITLE) {
            // Title screen
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('NinjaGO RUN', canvas.width / 2, 120);

            ctx.fillStyle = '#FFF';
            ctx.font = '24px Arial';
            ctx.fillText('How to Play:', canvas.width / 2, 180);
            ctx.font = '18px Arial';
            ctx.fillText('Reach the ★ goal while avoiding enemies and spikes!', canvas.width / 2, 220);
            ctx.fillText('Climb pink walls by holding W or ↑.', canvas.width / 2, 250);
            ctx.fillText('Controls:', canvas.width / 2, 290);
            ctx.fillText('Move: Arrow keys or WASD', canvas.width / 2, 320);
            ctx.fillText('Jump: Space or W or ↑', canvas.width / 2, 350);
            ctx.fillText('Restart/Next Level: R', canvas.width / 2, 380);
            ctx.fillText('Pause: ESC', canvas.width / 2, 410);

            ctx.font = 'bold 22px Arial';
            ctx.fillStyle = '#FFD700';
            ctx.fillText('Press ENTER or SPACE to Start', canvas.width / 2, 470);
            ctx.textAlign = 'left';
            return;
        }

        // Draw game elements
        this.platforms.forEach(platform => platform.draw(ctx));
        this.enemies.forEach(enemy => enemy.draw(ctx));
        this.spikes.forEach(spike => spike.draw(ctx));
        this.player.draw(ctx);

        // Draw goal
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('★', this.goal.x + 10, this.goal.y + 25);
        ctx.textAlign = 'left';

        // Update UI
        levelEl.textContent = this.level;
        healthEl.textContent = this.player.health;
    }

    showMessage(msg) {
        messageEl.textContent = msg;
        messageEl.style.display = 'block';
    }

    hideMessage() {
        messageEl.style.display = 'none';
    }

    handleInput() {
        if (this.state === GameState.TITLE) {
            if (keys['enter'] || keys[' ']) {
                this.state = GameState.PLAYING;
                this.hideMessage();
                keys['enter'] = false;
                keys[' '] = false;
            }
            return;
        }

        if (keys['r']) {
            if (this.state === GameState.GAME_OVER) {
                this.loadLevel(this.level);
                this.state = GameState.PLAYING;
                this.hideMessage();
            } else if (this.state === GameState.LEVEL_COMPLETE) {
                this.level++;
                if (this.level > 5) this.level = 1;
                this.loadLevel(this.level);
                this.state = GameState.PLAYING;
                this.hideMessage();
            }
        }

        if (keys['escape']) {
            this.state = GameState.MENU;
            this.showMessage('Paused\nPress ESC to Resume');
        }
    }
}

// Player Class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 20;
        this.h = 30;
        this.velocityX = 0;
        this.velocityY = 0;
        this.isJumping = false;
        this.isClimbing = false;
        this.onGround = false;
        this.speed = 5;
        this.jumpPower = 12;
        this.health = 3;
        this.damageInvulnerable = 0;
    }

    update(platforms) {
        const gravity = 0.6;
        const friction = 0.8;

        // Check if touching ground or wall
        this.onGround = false;
        this.isClimbing = false;
        let canWallJump = false;

        platforms.forEach(platform => {
            // Bottom collision (standing on platform)
            if (this.velocityY >= 0 &&
                this.y + this.h <= platform.y + 5 &&
                this.y + this.h + this.velocityY >= platform.y &&
                this.x + this.w > platform.x &&
                this.x < platform.x + platform.w) {
                this.y = platform.y - this.h;
                this.velocityY = 0;
                this.onGround = true;
                this.isJumping = false;
            }

            // Top collision
            if (this.velocityY < 0 &&
                this.y >= platform.y + platform.h - 5 &&
                this.y + this.velocityY <= platform.y + platform.h &&
                this.x + this.w > platform.x &&
                this.x < platform.x + platform.w) {
                this.y = platform.y + platform.h;
                this.velocityY = 0;
            }

            // Wall collision for climbing
            if (platform.climbable && keys['w']) {
                if (this.x + this.w > platform.x &&
                    this.x < platform.x + platform.w &&
                    this.y + this.h > platform.y &&
                    this.y < platform.y + platform.h) {
                    this.isClimbing = true;
                    this.velocityY = 0;
                    canWallJump = true;
                }
            }
        });

        // Handle input
        this.velocityX = 0;

        if (keys['arrowleft'] || keys['a']) {
            this.velocityX = -this.speed;
        }
        if (keys['arrowright'] || keys['d']) {
            this.velocityX = this.speed;
        }

        // Jumping
        if ((keys[' '] || keys['w']) && (this.onGround || this.isClimbing)) {
            this.velocityY = -this.jumpPower;
            this.isJumping = true;
            this.onGround = false;
        }

        // Climbing movement
        if (this.isClimbing) {
            if (keys['arrowup'] || keys['w']) {
                this.velocityY = -this.speed;
            } else if (keys['arrowdown'] || keys['s']) {
                this.velocityY = this.speed;
            }
        }

        // Apply gravity
        if (!this.isClimbing) {
            this.velocityY += gravity;
            if (this.velocityY > 15) this.velocityY = 15;
        }

        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Boundary check
        if (this.x < 0) this.x = 0;
        if (this.x + this.w > canvas.width) this.x = canvas.width - this.w;

        // Update invulnerability
        if (this.damageInvulnerable > 0) {
            this.damageInvulnerable--;
        }
    }

    takeDamage() {
        if (this.damageInvulnerable <= 0) {
            this.health--;
            this.damageInvulnerable = 120;
        }
    }

    draw(ctx) {
        // Draw with invulnerability flashing
        if (this.damageInvulnerable > 0 && this.damageInvulnerable % 20 < 10) {
            ctx.globalAlpha = 0.5;
        }

        // Draw ninja
        ctx.fillStyle = '#000000';
        ctx.fillRect(this.x, this.y, this.w, this.h);

        // Eyes
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(this.x + 5, this.y + 10, 3, 3);
        ctx.fillRect(this.x + 12, this.y + 10, 3, 3);

        // Draw climbing indicator
        if (this.isClimbing) {
            ctx.fillStyle = '#00FF00';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('⬆', this.x + this.w / 2, this.y - 5);
        }

        ctx.globalAlpha = 1;
    }
}

// Platform Class
class Platform {
    constructor(x, y, w, h, climbable = false) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.climbable = climbable;
    }

    draw(ctx) {
        if (this.climbable) {
            ctx.fillStyle = '#FF6B9D';
            ctx.strokeStyle = '#FF1E88';
            ctx.lineWidth = 2;
        } else {
            ctx.fillStyle = '#00D9FF';
            ctx.strokeStyle = '#00B8D4';
            ctx.lineWidth = 2;
        }
        ctx.fillRect(this.x, this.y, this.w, this.h);
        ctx.strokeRect(this.x, this.y, this.w, this.h);
    }
}

// Enemy Class
class Enemy {
    constructor(x, y, speed, minX, maxX) {
        this.x = x;
        this.y = y;
        this.w = 25;
        this.h = 25;
        this.speed = speed;
        this.minX = minX;
        this.maxX = maxX;
        this.direction = 1;
    }

    update() {
        this.x += this.speed * this.direction;

        if (this.x <= this.minX || this.x + this.w >= this.maxX) {
            this.direction *= -1;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(this.x, this.y, this.w, this.h);

        // Eyes
        ctx.fillStyle = '#FFFF00';
        if (this.direction === 1) {
            ctx.fillRect(this.x + 8, this.y + 8, 4, 4);
            ctx.fillRect(this.x + 15, this.y + 8, 4, 4);
        } else {
            ctx.fillRect(this.x + 13, this.y + 8, 4, 4);
            ctx.fillRect(this.x + 4, this.y + 8, 4, 4);
        }
    }
}

// Spike Class
class Spike {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
    }

    draw(ctx) {
        ctx.fillStyle = '#FF00FF';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.h);
        ctx.lineTo(this.x + this.w / 2, this.y);
        ctx.lineTo(this.x + this.w, this.y + this.h);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#BB00BB';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// Game loop
let game = new NinjaGame();

function gameLoop() {
    game.handleInput();
    game.update();
    game.draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
