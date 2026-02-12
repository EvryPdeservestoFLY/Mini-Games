// Input handling
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ') {
        e.preventDefault();
        if (!ninjaState.isJumping) {
            ninjaState.velocityY = -ninjaState.jumpPower;
            ninjaState.isJumping = true;
        }
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});