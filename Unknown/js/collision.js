// Collision detection functions

// Collision detection for platforms
function isCollidingWithPlatform(px, py, pw, ph) {
    for (let platform of platforms) {
        if (px + pw > platform.x &&
            px < platform.x + platform.width &&
            py + ph >= platform.y &&
            py + ph <= platform.y + ph + 8 &&
            ninjaState.velocityY >= 0) {
            
            // Bounce platform gives extra jump
            if (platform.type === 'bounce') {
                ninjaState.velocityY = -ninjaState.jumpPower * 1.3;
            } else {
                ninjaState.velocityY = 0;
            }
            ninjaState.isJumping = false;
            return platform;
        }
    }
    return null;
}

// Collision detection for obstacles
function isCollidingWithObstacle(px, py, pw, ph) {
    for (let obstacle of obstacles) {
        const isSpike = obstacle.element.classList.contains('spike');
        const isRotating = obstacle.element.classList.contains('rotating-obstacle');
        const isSwinging = obstacle.element.classList.contains('swinging-obstacle');
        const isFalling = obstacle.element.classList.contains('falling-block');

        if (isSpike) {
            if (px + pw > obstacle.x && px < obstacle.x + obstacle.size &&
                py + ph > obstacle.y && py < obstacle.y + obstacle.size) {
                return true;
            }
        } else if (isRotating) {
            const dx = (px + pw / 2) - (obstacle.x + 22);
            const dy = (py + ph / 2) - (obstacle.y + 22);
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 35) return true;
        } else if (isSwinging) {
            const dx = (px + pw / 2) - (obstacle.x + 17);
            const dy = (py + ph / 2) - (obstacle.y + 17);
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 30) return true;
        } else if (isFalling) {
            if (px + pw > obstacle.x && px < obstacle.x + 40 &&
                py + ph > obstacle.y && py < obstacle.y + 40) {
                return true;
            }
        }
    }
    return false;
}

// Check coin collision
function checkCoinCollision(px, py, pw, ph) {
    for (let coin of coins) {
        if (!coin.collected &&
            px + pw > coin.x &&
            px < coin.x + 16 &&
            py + ph > coin.y &&
            py < coin.y + 16) {
            coin.collected = true;
            coin.element.remove();
            gameState.collectedCoins++;
            updateHUD();
            // Win the level after collecting all required coins
            if (gameState.collectedCoins >= gameState.requiredCoins) {
                endLevel(true);
            }
        }
    }
}

// Check enemy collision
function isCollidingWithEnemy(px, py, pw, ph) {
    for (let enemy of enemies) {
        if (px + pw > enemy.x &&
            px < enemy.x + enemy.width &&
            py + ph > enemy.y &&
            py < enemy.y + enemy.height) {
            return true;
        }
    }
    return false;
}