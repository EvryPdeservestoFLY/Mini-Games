// UI functions

// Update HUD
function updateHUD() {
    coinCountDisplay.textContent = gameState.collectedCoins;
}

// Game over
function endLevel(won) {
    if (won) {
        if (gameState.collectedCoins >= gameState.requiredCoins) {
            messageBox.innerHTML = `Level ${gameState.currentLevel} Complete!<br>🎉 Excellent!`;
            messageBox.style.display = 'block';
            setTimeout(() => {
                messageBox.innerHTML = `Level ${gameState.currentLevel} Complete!<br>🎉 Excellent!<br><br>Do you want to move to the next level?<br><button id="yesBtn" style="background: #00ff64; color: black; border: none; padding: 10px 20px; margin: 5px; cursor: pointer;">YES!</button><button id="noBtn" style="background: #e94560; color: white; border: none; padding: 10px 20px; margin: 5px; cursor: pointer;">no</button>`;
                
                document.getElementById('yesBtn').addEventListener('click', () => {
                    gameState.currentLevel++;
                    if (gameState.currentLevel > 3) {
                        messageBox.innerHTML = `🏆 You Beat All Levels!<br>You are the Ultimate Ninja!`;
                        gameState.currentLevel = 1;
                        setTimeout(() => {
                            messageBox.style.display = 'none';
                            levelDisplay.textContent = gameState.currentLevel;
                            loadLevel(gameState.currentLevel);
                        }, 3000);
                        return;
                    }
                    messageBox.style.display = 'none';
                    levelDisplay.textContent = gameState.currentLevel;
                    loadLevel(gameState.currentLevel);
                });
                
                document.getElementById('noBtn').addEventListener('click', () => {
                    messageBox.innerHTML = `Game Over<br>You chose to stop.`;
                    setTimeout(() => {
                        messageBox.style.display = 'none';
                        gameState.currentLevel = 1;
                        levelDisplay.textContent = gameState.currentLevel;
                        loadLevel(gameState.currentLevel);
                    }, 2000);
                });
            }, 4000);
        } else {
            messageBox.innerHTML = `Need ${gameState.requiredCoins} coins!<br>You have ${gameState.collectedCoins}`;
            messageBox.style.display = 'block';
            setTimeout(() => {
                messageBox.style.display = 'none';
            }, 2000);
        }
    } else {
        messageBox.innerHTML = `💥 Hit by Enemy!<br>Try Again`;
        messageBox.style.display = 'block';
        setTimeout(() => {
            messageBox.style.display = 'none';
            loadLevel(gameState.currentLevel);
        }, 1500);
    }
}