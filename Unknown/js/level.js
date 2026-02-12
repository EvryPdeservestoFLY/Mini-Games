// Create functions and level loading

// Create a platform
function createPlatform(x, y, width, height, type = 'normal', moveRange = 0, moveSpeed = 0) {
    const platform = {
        x, y, width, height, type, moveRange, moveSpeed,
        originalX: x,
        offset: 0,
        element: document.createElement('div')
    };

    platform.element.className = 'platform';
    if (type === 'moving') platform.element.classList.add('moving-platform');
    if (type === 'bounce') platform.element.classList.add('bounce-platform');
    platform.element.style.width = width + 'px';
    platform.element.style.height = height + 'px';
    platform.element.style.left = x + 'px';
    platform.element.style.top = y + 'px';
    gameContainer.appendChild(platform.element);
    platforms.push(platform);
    return platform;
}

// Create spike obstacle
function createSpike(x, y, size = 20) {
    const spike = {
        x, y, size,
        element: document.createElement('div')
    };

    spike.element.className = 'spike';
    spike.element.style.width = size + 'px';
    spike.element.style.height = size + 'px';
    spike.element.style.left = x + 'px';
    spike.element.style.top = y + 'px';
    gameContainer.appendChild(spike.element);
    obstacles.push(spike);
    return spike;
}

// Create rotating obstacle
function createRotatingObstacle(x, y) {
    const obstacle = {
        x, y,
        radius: 22,
        rotation: 0,
        element: document.createElement('div')
    };

    obstacle.element.className = 'rotating-obstacle';
    obstacle.element.style.left = x + 'px';
    obstacle.element.style.top = y + 'px';
    gameContainer.appendChild(obstacle.element);
    obstacles.push(obstacle);
    return obstacle;
}

// Create swinging obstacle
function createSwingingObstacle(x, y, angle = 0) {
    const obstacle = {
        x, y,
        angle: angle,
        swingRange: 60,
        swingSpeed: 3,
        ropeLength: 60,
        element: document.createElement('div')
    };

    obstacle.element.className = 'swinging-obstacle';
    obstacle.element.style.left = x + 'px';
    obstacle.element.style.top = y + 'px';
    gameContainer.appendChild(obstacle.element);
    obstacles.push(obstacle);
    return obstacle;
}

// Create falling block
function createFallingBlock(x, y, triggerX) {
    const block = {
        x, y, triggerX,
        falling: false,
        velocityY: 0,
        gravity: 0.6,
        element: document.createElement('div')
    };

    block.element.className = 'falling-block';
    block.element.style.left = x + 'px';
    block.element.style.top = y + 'px';
    gameContainer.appendChild(block.element);
    obstacles.push(block);
    return block;
}

// Create enemy
function createEnemy(x, y, speed, type = 'patrol') {
    const enemy = {
        x, y,
        width: 32,
        height: 36,
        speed: speed,
        type: type,
        direction: 1,
        targetX: x,
        targetY: y,
        detectionRange: 250,
        chasing: false,
        verticalDirection: 1,
        verticalRange: 60,
        verticalSpeed: 1.5,
        originalY: y,
        verticalOffset: 0,
        element: document.createElement('div')
    };

    enemy.element.className = 'enemy';
    enemy.element.style.left = x + 'px';
    enemy.element.style.top = y + 'px';
    gameContainer.appendChild(enemy.element);
    enemies.push(enemy);
    return enemy;
}

// Create coin
function createCoin(x, y) {
    const coin = {
        x, y,
        collected: false,
        element: document.createElement('div')
    };

    coin.element.className = 'coin';
    coin.element.style.left = x + 'px';
    coin.element.style.top = y + 'px';
    gameContainer.appendChild(coin.element);
    coins.push(coin);
    return coin;
}

// Create goal
function createGoal(x, y) {
    goalX = x;
    goalY = y;
    const goal = document.createElement('div');
    goal.className = 'goal';
    goal.innerHTML = '🚩';
    goal.style.left = x + 'px';
    goal.style.top = y + 'px';
    gameContainer.appendChild(goal);
}

// Load level
function loadLevel(levelNum) {
    gameContainer.querySelectorAll('.platform, .spike, .rotating-obstacle, .swinging-obstacle, .falling-block, .coin, .goal, .enemy').forEach(el => el.remove());
    platforms.length = 0;
    obstacles.length = 0;
    coins.length = 0;
    enemies.length = 0;
    gameState.collectedCoins = 0;
    updateHUD();

    ninjaState.x = 50;
    ninjaState.y = 100;
    ninjaState.velocityY = 0;
    ninjaState.velocityX = 0;
    ninjaState.isJumping = true;

    if (levelNum === 1) {
        // Level 1: Introduction to enemies
        createPlatform(0, 600, 900, 50);
        createPlatform(150, 510, 180, 20);
        createPlatform(450, 440, 180, 20);
        createPlatform(700, 510, 180, 20);
        
        createCoin(240, 480);
        createCoin(540, 410);
        createCoin(790, 480);
        
        createSpike(350, 570, 30);
        createSpike(550, 570, 30);
        
        createEnemy(400, 300, 2, 'patrol');
        // Goal will appear after collecting 3 coins
        goalPosX = 800;
        goalPosY = 390;
        goalX = -100;
        goalY = -100;
    } else if (levelNum === 2) {
        // Level 2: Multiple enemies and moving platforms
        createPlatform(0, 600, 900, 50);
        createPlatform(100, 510, 140, 20, 'moving', 100, 2.5);
        createPlatform(350, 420, 150, 20);
        createPlatform(600, 480, 140, 20, 'moving', 80, 2);
        createPlatform(200, 300, 120, 20);
        createPlatform(550, 280, 150, 20);
        
        createCoin(175, 480);
        createCoin(425, 390);
        createCoin(675, 450);
        
        createSpike(300, 570, 35);
        createSpike(600, 570, 35);
        createRotatingObstacle(450, 150);
        
        createEnemy(100, 200, 2.5, 'patrol');
        createEnemy(700, 250, 2.5, 'patrol');
        // Goal will appear after collecting 3 coins
        goalPosX = 800;
        goalPosY = 250;
        goalX = -100;
        goalY = -100;
    } else if (levelNum === 3) {
        // Level 3: Extreme challenge with aggressive enemies
        createPlatform(0, 600, 300, 50);
        createPlatform(350, 600, 300, 50);
        createPlatform(700, 600, 200, 50);
        
        createPlatform(150, 500, 120, 20, 'moving', 120, 3);
        createPlatform(500, 420, 130, 20);
        createPlatform(300, 340, 100, 20, 'bounce');
        createPlatform(700, 360, 150, 20, 'moving', 100, 3.5);
        createPlatform(200, 220, 140, 20);
        createPlatform(550, 200, 120, 20);
        
        createCoin(225, 470);
        createCoin(575, 390);
        createCoin(275, 190);
        
        createSpike(350, 570, 40);
        createSpike(700, 570, 40);
        createRotatingObstacle(450, 300);
        createSwingingObstacle(150, 150);
        createFallingBlock(600, 100, 600);
        
        createEnemy(350, 350, 3.2, 'patrol');
        createEnemy(150, 150, 3, 'patrol');
        createEnemy(750, 280, 3.2, 'patrol');
        // Goal will appear after collecting 3 coins
        goalPosX = 800;
        goalPosY = 100;
        goalX = -100;
        goalY = -100;
    }
}