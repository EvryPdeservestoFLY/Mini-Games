// Update enemy AI
function updateEnemies() {
    for (let enemy of enemies) {
        const dx = ninjaState.x - enemy.x;
        const dy = ninjaState.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Detect ninja and chase
        if (distance < enemy.detectionRange && Math.abs(dy) < 200) {
            enemy.chasing = true;
            enemy.targetX = ninjaState.x;
            enemy.targetY = ninjaState.y;
        } else {
            enemy.chasing = false;
            // Patrol behavior
            enemy.targetX += enemy.direction * enemy.speed * 0.5;
            if (enemy.targetX < 0 || enemy.targetX > 900 - enemy.width) {
                enemy.direction *= -1;
            }
            // Vertical patrol
            enemy.verticalOffset += enemy.verticalDirection * enemy.verticalSpeed;
            if (Math.abs(enemy.verticalOffset) > enemy.verticalRange) {
                enemy.verticalDirection *= -1;
            }
            enemy.targetY = enemy.originalY + enemy.verticalOffset;
        }

        // Move towards target horizontally
        if (enemy.chasing) {
            if (enemy.x < enemy.targetX) {
                enemy.x += enemy.speed;
            } else {
                enemy.x -= enemy.speed;
            }
        } else {
            enemy.x += enemy.direction * enemy.speed * 0.3;
        }

        // Move towards target vertically
        if (enemy.y < enemy.targetY) {
            enemy.y += enemy.verticalSpeed;
        } else if (enemy.y > enemy.targetY) {
            enemy.y -= enemy.verticalSpeed;
        }

        // Keep in bounds horizontally
        if (enemy.x < 0) enemy.x = 0;
        if (enemy.x > 900 - enemy.width) enemy.x = 900 - enemy.width;

        // Keep vertical position reasonable (prevent flying too high or low)
        if (enemy.y < 100) enemy.y = 100;
        if (enemy.y > 600 - enemy.height) enemy.y = 600 - enemy.height;

        // Update position
        enemy.element.style.left = enemy.x + 'px';
        enemy.element.style.top = enemy.y + 'px';
    }
}