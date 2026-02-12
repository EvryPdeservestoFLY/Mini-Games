// Main game loop and initialization

// Main game loop
function update() {
    // Movement input
    if (keys['ArrowLeft'] || keys['a']) {
        ninjaState.velocityX = -7;
    } else if (keys['ArrowRight'] || keys['d']) {
        ninjaState.velocityX = 7;
    } else {
        ninjaState.velocityX *= ninjaState.friction;
    }

    // Apply gravity
    ninjaState.velocityY += ninjaState.gravity;
    if (ninjaState.velocityY > ninjaState.maxFallSpeed) {
        ninjaState.velocityY = ninjaState.maxFallSpeed;
    }

    // Update position
    ninjaState.x += ninjaState.velocityX;
    ninjaState.y += ninjaState.velocityY;

    // Boundary checks
    if (ninjaState.x < 0) ninjaState.x = 0;
    if (ninjaState.x + ninjaState.width > 900) ninjaState.x = 900 - ninjaState.width;

    // Fall off screen
    if (ninjaState.y > 650) {
        endLevel(false);
        return;
    }

    // Platform collision
    const platform = isCollidingWithPlatform(ninjaState.x, ninjaState.y, ninjaState.width, ninjaState.height);
    if (platform) {
        ninjaState.y = platform.y - ninjaState.height;
    }

    // Obstacle collision
    if (isCollidingWithObstacle(ninjaState.x, ninjaState.y, ninjaState.width, ninjaState.height)) {
        endLevel(false);
        return;
    }

    // Enemy collision
    if (isCollidingWithEnemy(ninjaState.x, ninjaState.y, ninjaState.width, ninjaState.height)) {
        // Teleport back to start position
        ninjaState.x = 50;
        ninjaState.y = 100;
        ninjaState.velocityY = 0;
        ninjaState.velocityX = 0;
        ninjaState.isJumping = true;
        return;
    }

    // Coin collision
    checkCoinCollision(ninjaState.x, ninjaState.y, ninjaState.width, ninjaState.height);

    // Update moving platforms
    for (let p of platforms) {
        if (p.type === 'moving') {
            p.offset += p.moveSpeed;
            if (Math.abs(p.offset) > p.moveRange) {
                p.moveSpeed *= -1;
            }
            p.x = p.originalX + p.offset;
            p.element.style.left = p.x + 'px';
        }
    }

    // Update rotating obstacles
    for (let o of obstacles) {
        if (o.element && o.element.classList.contains('rotating-obstacle')) {
            o.rotation += 5;
            o.element.style.transform = `rotate(${o.rotation}deg)`;
        }
        // Update swinging obstacles
        if (o.element && o.element.classList.contains('swinging-obstacle')) {
            o.angle += o.swingSpeed;
            if (o.angle > o.swingRange || o.angle < -o.swingRange) {
                o.swingSpeed *= -1;
            }
            const offsetX = Math.sin((o.angle * Math.PI) / 180) * o.ropeLength * 0.3;
            o.element.style.left = (o.x + offsetX) + 'px';
            o.element.style.transform = `rotate(${o.angle}deg)`;
        }
        // Update falling blocks
        if (o.element && o.element.classList.contains('falling-block')) {
            if (!o.falling && ninjaState.x > o.triggerX - 100 && ninjaState.x < o.triggerX + 100) {
                o.falling = true;
            }
            if (o.falling) {
                o.velocityY += o.gravity;
                o.y += o.velocityY;
                o.element.style.top = o.y + 'px';
                if (o.y > 650) {
                    o.falling = false;
                    o.y = o.y - 650;
                    o.velocityY = 0;
                }
            }
        }
    }

    // Update enemies
    updateEnemies();

    // Render ninja
    ninja.style.left = ninjaState.x + 'px';
    ninja.style.top = ninjaState.y + 'px';

    requestAnimationFrame(update);
}

// Start game
loadLevel(gameState.currentLevel);
update();