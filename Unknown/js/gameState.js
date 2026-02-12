// Game state and global variables
const gameContainer = document.getElementById('gameContainer');
const ninja = document.getElementById('ninja');
const messageBox = document.getElementById('message');
const coinCountDisplay = document.getElementById('coinCount');
const levelDisplay = document.getElementById('levelNum');

// Game state
let gameState = {
    currentLevel: 1,
    collectedCoins: 0,
    requiredCoins: 3
};

// Ninja physics
const ninjaState = {
    x: 50,
    y: 100,
    width: 28,
    height: 38,
    velocityY: 0,
    velocityX: 0,
    isJumping: false,
    jumpPower: 12,
    gravity: 0.5,
    friction: 0.85,
    maxFallSpeed: 16
};

const keys = {};
const platforms = [];
const obstacles = [];
const coins = [];
const enemies = [];
let goalX, goalY;
let goalPosX = 0;
let goalPosY = 0;