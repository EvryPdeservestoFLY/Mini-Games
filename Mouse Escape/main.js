(() => {
  // Title overlay logic
  const titleOverlay = document.getElementById('title-overlay');
  const startBtn = document.getElementById('start-btn');
  let gameStarted = false;

  // Pause game loop until started
  function showTitle() {
    titleOverlay.style.display = 'flex';
    gameStarted = false;
  }
  function hideTitle() {
    titleOverlay.style.display = 'none';
    gameStarted = true;
  }
  if (titleOverlay && startBtn) {
    showTitle();
    startBtn.addEventListener('click', () => {
      hideTitle();
    });
  }
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const hudMessage = document.getElementById('message');

  const state = {
    gravity: 0.5,
    friction: 0.9,
    keys: {},
    gameState: 'playing', // 'playing','won','lost'
    level: 1,
    maxLevels: 10,
    trapCooldown: 0 // time remaining in trap
  };

  function rectIntersect(a,b){
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function createPlayer(){
    return {x:40,y:340,w:32,h:22,vx:0,vy:0,speed:2.8,jump:10,color:'#f4c97b'};
  }

  let player = createPlayer();

  // Level configurations with increasing difficulty
  const levelConfigs = [
    // Level 1 - Easy
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:140,y:330,w:120,h:14},
        {x:320,y:260,w:150,h:14},
        {x:540,y:330,w:120,h:14},
        {x:720,y:240,w:140,h:14}
      ],
      catSpeed: 1.4,
      catDetectRange: 120,
      traps: []
    },
    // Level 2 - Medium
    {
      platforms: [
        {x:0,y:400,w:930,h:60},
        {x:50,y:350,w:100,h:14},
        {x:200,y:300,w:120,h:14},
        {x:380,y:250,w:90,h:14},
        {x:550,y:310,w:130,h:14},
        {x:750,y:220,w:170,h:14}
      ],
      catSpeed: 1.8,
      catDetectRange: 150,
      traps: [{x:400,y:380,w:40,h:14}]
    },
    // Level 3 - Hard
    {
      platforms: [
        {x:0,y:400,w:900,h:60},
        {x:80,y:360,w:80,h:14},
        {x:220,y:310,w:100,h:14},
        {x:400,y:270,w:80,h:14},
        {x:580,y:320,w:100,h:14},
        {x:750,y:240,w:100,h:14},
        {x:300,y:180,w:90,h:14}
      ],
      catSpeed: 2.2,
      catDetectRange: 180,
      traps: [{x:350,y:380,w:40,h:14}, {x:550,y:300,w:40,h:14}]
    },
    // Level 4 - Harder
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:60,y:360,w:70,h:14},
        {x:180,y:310,w:80,h:14},
        {x:340,y:280,w:70,h:14},
        {x:500,y:330,w:90,h:14},
        {x:680,y:260,w:80,h:14},
        {x:250,y:200,w:85,h:14},
        {x:770,y:170,w:90,h:14}
      ],
      catSpeed: 2.6,
      catDetectRange: 200,
      traps: [{x:350,y:380,w:40,h:14}, {x:600,y:330,w:40,h:14}, {x:200,y:260,w:40,h:14}]
    },
    // Level 5 - Extreme
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:50,y:360,w:60,h:14},
        {x:160,y:330,w:70,h:14},
        {x:310,y:290,w:60,h:14},
        {x:460,y:320,w:80,h:14},
        {x:640,y:260,w:70,h:14},
        {x:220,y:210,w:75,h:14},
        {x:760,y:200,w:80,h:14},
        {x:450,y:160,w:65,h:14}
      ],
      catSpeed: 3.2,
      catDetectRange: 200,
      traps: [{x:350,y:380,w:40,h:14}, {x:580,y:330,w:40,h:14}, {x:150,y:280,w:40,h:14}, {x:700,y:220,w:40,h:14}]
    },
    // Level 6 - Insane
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:40,y:350,w:60,h:14},
        {x:140,y:300,w:60,h:14},
        {x:260,y:250,w:60,h:14},
        {x:400,y:200,w:60,h:14},
        {x:540,y:250,w:60,h:14},
        {x:660,y:300,w:60,h:14},
        {x:780,y:350,w:60,h:14},
        {x:400,y:120,w:80,h:14}
      ],
      catSpeed: 3.6,
      catDetectRange: 220,
      traps: [
        {x:120,y:380,w:40,h:14},
        {x:320,y:230,w:40,h:14},
        {x:600,y:230,w:40,h:14},
        {x:700,y:320,w:40,h:14}
      ]
    },
    // Level 7 - Mayhem
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:60,y:340,w:50,h:14},
        {x:130,y:290,w:50,h:14},
        {x:210,y:240,w:50,h:14},
        {x:300,y:190,w:50,h:14},
        {x:400,y:140,w:50,h:14},
        {x:510,y:190,w:50,h:14},
        {x:620,y:240,w:50,h:14},
        {x:730,y:290,w:50,h:14},
        {x:820,y:340,w:50,h:14}
      ],
      catSpeed: 4.0,
      catDetectRange: 250,
      traps: [
        {x:180,y:370,w:40,h:14},
        {x:350,y:170,w:40,h:14},
        {x:600,y:220,w:40,h:14},
        {x:800,y:320,w:40,h:14},
        {x:500,y:400,w:40,h:14}
      ]
    },
    // Level 8 - Cat's Nightmare
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:80,y:370,w:40,h:14},
        {x:160,y:320,w:40,h:14},
        {x:240,y:270,w:40,h:14},
        {x:320,y:220,w:40,h:14},
        {x:400,y:170,w:40,h:14},
        {x:480,y:120,w:40,h:14},
        {x:560,y:170,w:40,h:14},
        {x:640,y:220,w:40,h:14},
        {x:720,y:270,w:40,h:14},
        {x:800,y:320,w:40,h:14}
      ],
      catSpeed: 4.4,
      catDetectRange: 280,
      traps: [
        {x:120,y:400,w:40,h:14},
        {x:300,y:200,w:40,h:14},
        {x:480,y:100,w:40,h:14},
        {x:640,y:200,w:40,h:14},
        {x:800,y:300,w:40,h:14}
      ]
    },
    // Level 9 - Mouse Master
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:100,y:380,w:30,h:14},
        {x:170,y:340,w:30,h:14},
        {x:240,y:300,w:30,h:14},
        {x:310,y:260,w:30,h:14},
        {x:380,y:220,w:30,h:14},
        {x:450,y:180,w:30,h:14},
        {x:520,y:140,w:30,h:14},
        {x:590,y:180,w:30,h:14},
        {x:660,y:220,w:30,h:14},
        {x:730,y:260,w:30,h:14},
        {x:800,y:300,w:30,h:14},
        {x:870,y:340,w:30,h:14}
      ],
      catSpeed: 4.8,
      catDetectRange: 320,
      traps: [
        {x:200,y:400,w:40,h:14},
        {x:400,y:200,w:40,h:14},
        {x:600,y:200,w:40,h:14},
        {x:800,y:300,w:40,h:14},
        {x:500,y:420,w:40,h:14}
      ]
    },
    // Level 10 - Impossible?
    {
      platforms: [
        {x:0,y:420,w:900,h:60},
        {x:120,y:390,w:20,h:14},
        {x:180,y:350,w:20,h:14},
        {x:240,y:310,w:20,h:14},
        {x:300,y:270,w:20,h:14},
        {x:360,y:230,w:20,h:14},
        {x:420,y:190,w:20,h:14},
        {x:480,y:150,w:20,h:14},
        {x:540,y:110,w:20,h:14},
        {x:600,y:150,w:20,h:14},
        {x:660,y:190,w:20,h:14},
        {x:720,y:230,w:20,h:14},
        {x:780,y:270,w:20,h:14},
        {x:840,y:310,w:20,h:14},
        {x:900,y:350,w:20,h:14}
      ],
      catSpeed: 5.2,
      catDetectRange: 400,
      traps: [
        {x:150,y:410,w:40,h:14},
        {x:300,y:250,w:40,h:14},
        {x:480,y:130,w:40,h:14},
        {x:660,y:170,w:40,h:14},
        {x:840,y:290,w:40,h:14},
        {x:500,y:420,w:40,h:14}
      ]
    }
  ];

  let platforms = [];
  let traps = [];
  let currentLevelConfig = null;

  const door = {x:820,y:180,w:50,h:70};

  const cat = {x:450,w:36,h:28,vx:1.4,vy:0,left:380,right:760,color:'#ff8c69',walkOffset:0,chasing:false,grounded:false,jump:9};

  function reset(){
    // Load level configuration
    if(state.level > state.maxLevels) state.level = state.maxLevels;
    currentLevelConfig = levelConfigs[state.level - 1];
    platforms = JSON.parse(JSON.stringify(currentLevelConfig.platforms));
    traps = JSON.parse(JSON.stringify(currentLevelConfig.traps));
    
    player = createPlayer();
    state.gameState='playing';
    state.trapCooldown = 0;
    hudMessage.textContent = `Level ${state.level} — Reach the door — escape the cat!`;
    hudMessage.className = '';
    
    cat.x = 450;
    cat.vx = currentLevelConfig.catSpeed;
    cat.vy = 0;
    cat.grounded = false;
    cat.chasing = false;
    // position cat on the platform underneath its starting x
    const startTop = getPlatformTop(cat.x + cat.w/2) || platforms[0].y;
    cat.y = startTop - cat.h;
  }

  function getPlatformTop(cx){
    for(const p of platforms){
      if(cx >= p.x && cx <= p.x + p.w) return p.y;
    }
    return null;
  }

  function update(){
    if(state.gameState!=='playing') return;

    // Decrement trap cooldown
    if(state.trapCooldown > 0){
      state.trapCooldown--;
    }

    // ===== PLAYER UPDATE =====
    // Check if trapped - can't move but still apply physics
    if(state.trapCooldown > 0){
      player.vx = 0;
    } else {
      // input
      if(state.keys['ArrowLeft'] || state.keys['a']) player.vx = -player.speed;
      else if(state.keys['ArrowRight'] || state.keys['d']) player.vx = player.speed;
      else player.vx = 0;
    }

    // jump
    if((state.keys['ArrowUp'] || state.keys[' ']) && player.grounded && state.trapCooldown === 0){
      player.vy = -player.jump; player.grounded = false;
    }

    // apply physics
    player.vy += state.gravity;
    player.x += player.vx;
    player.y += player.vy;

    // world bounds
    if(player.x < 0) player.x = 0;
    if(player.x + player.w > W) player.x = W - player.w;
    if(player.y > H){ state.gameState='lost'; hudMessage.textContent='You fell — caught by the cat!'; hudMessage.className='lost'; }

    // platform collisions
    player.grounded = false;
    for(const p of platforms){
      // simple AABB with vertical collision correction
      if(rectIntersect(player,p)){
        // coming from top
        if(player.vy > 0 && (player.y + player.h) - player.vy <= p.y + 2){
          player.y = p.y - player.h; player.vy = 0; player.grounded = true;
        } else if(player.vy < 0 && player.y >= p.y + p.h - 2){
          player.y = p.y + p.h; player.vy = 0;
        } else {
          // horizontal push out
          if(player.x < p.x) player.x = p.x - player.w; else player.x = p.x + p.w;
        }
      }
    }

    // trap collisions
    for(const trap of traps){
      if(rectIntersect(player, trap)){
        state.trapCooldown = 180; // 3 seconds at 60 FPS
        player.vx = 0;
      }
    }

    // ===== CAT UPDATE (ALWAYS RUNS, EVEN WHEN PLAYER IS TRAPPED) =====
    // Detect player
    const distToCat = Math.hypot(
      (player.x + player.w/2) - (cat.x + cat.w/2),
      (player.y + player.h/2) - (cat.y + cat.h/2)
    );
    
    const detectRange = currentLevelConfig.catDetectRange;
    if(distToCat < detectRange){
      cat.chasing = true;
      // Chase the player
      const playerCenterX = player.x + player.w/2;
      const catCenterX = cat.x + cat.w/2;
      if(playerCenterX < catCenterX) cat.vx = -Math.abs(currentLevelConfig.catSpeed);
      else cat.vx = Math.abs(currentLevelConfig.catSpeed);
      
      // Jump if chasing and grounded, to reach higher platforms
      const playerCenterY = player.y + player.h/2;
      const catCenterY = cat.y + cat.h/2;
      if(cat.grounded && playerCenterY < catCenterY - 40){
        cat.vy = -cat.jump;
        cat.grounded = false;
      }
    } else {
      cat.chasing = false;
      // Regular patrol
      if(cat.vx < 0) cat.vx = -Math.abs(currentLevelConfig.catSpeed);
      else cat.vx = Math.abs(currentLevelConfig.catSpeed);
    }

    // Cat physics
    cat.vy += state.gravity;
    cat.x += cat.vx;
    cat.y += cat.vy;

    // Cat world bounds
    if(cat.x < cat.left) { cat.x = cat.left; cat.vx = Math.abs(cat.vx); }
    if(cat.x + cat.w > cat.right) { cat.x = cat.right - cat.w; cat.vx = -Math.abs(cat.vx); }
    if(cat.y > H) { cat.y = platforms[0].y - cat.h; cat.vy = 0; cat.grounded = true; }

    // Cat platform collisions
    cat.grounded = false;
    for(const p of platforms){
      if(rectIntersect(cat, p)){
        // coming from top
        if(cat.vy > 0 && (cat.y + cat.h) - cat.vy <= p.y + 2){
          cat.y = p.y - cat.h; cat.vy = 0; cat.grounded = true;
        } else if(cat.vy < 0 && cat.y >= p.y + p.h - 2){
          cat.y = p.y + p.h; cat.vy = 0;
        } else {
          // horizontal push out
          if(cat.x < p.x) cat.x = p.x - cat.w; else cat.x = p.x + cat.w;
        }
      }
    }

    // small walk bob when moving
    cat.walkOffset = (Math.abs(cat.vx) > 0.01) ? Math.sin(performance.now() / 120) * 1.5 : 0;

    // cat collision
    if(rectIntersect(player,cat)){
      state.gameState='lost'; hudMessage.textContent='The cat caught you!'; hudMessage.className='lost';
    }

    // goal
    if(rectIntersect(player,door)){
      if(state.level < state.maxLevels){
        state.level++;
        reset();
      } else {
        state.gameState='won'; hudMessage.textContent='You beat all levels!'; hudMessage.className='won';
      }
    }
  }

  function draw(){
    ctx.clearRect(0,0,W,H);

    // background subtle ground
    ctx.fillStyle = '#d8f0d8';
    ctx.fillRect(0,420, W, 60);

    // platforms
    for(const p of platforms){
      ctx.fillStyle = '#8db46f';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.strokeRect(p.x,p.y,p.w,p.h);
    }

    // traps — red metal grates
    for(const trap of traps){
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(trap.x, trap.y, trap.w, trap.h);
      // metal grate pattern
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 1;
      for(let i = 0; i < trap.w; i += 8){
        ctx.beginPath(); ctx.moveTo(trap.x + i, trap.y); ctx.lineTo(trap.x + i, trap.y + trap.h); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1;
      for(let i = 0; i < trap.h; i += 6){
        ctx.beginPath(); ctx.moveTo(trap.x, trap.y + i); ctx.lineTo(trap.x + trap.w, trap.y + i); ctx.stroke();
      }
      // warning symbol
      ctx.fillStyle = '#ffd700'; ctx.font = 'bold 10px Arial'; ctx.textAlign = 'center'; ctx.fillText('⚠', trap.x + trap.w/2, trap.y + trap.h/2 + 3);
    }

    // door
    ctx.fillStyle = '#6b3';
    ctx.fillRect(door.x,door.y,door.w,door.h);
    ctx.fillStyle='#000'; ctx.fillRect(door.x+door.w-8,door.y+door.h/2-6,6,12);

    // draw player (mouse) — simple circle + tail
    ctx.save();
    ctx.translate(player.x + player.w/2, player.y + player.h/2);
    // Trapped visual effect
    if(state.trapCooldown > 0){
      ctx.globalAlpha = 0.6 + Math.sin(state.trapCooldown / 20) * 0.2;
    }
    ctx.fillStyle = player.color;
    ctx.beginPath(); ctx.ellipse(-2,0,12,9,0,0,Math.PI*2); ctx.fill();
    // head
    ctx.beginPath(); ctx.ellipse(12, -2, 8,7,0,0,Math.PI*2); ctx.fill();
    // ears
    ctx.fillStyle='#f9e0c3'; ctx.beginPath(); ctx.ellipse(17,-8,3,4,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#000'; ctx.fillRect(14,0,4,2); // eye
    // tail
    ctx.strokeStyle='#caa98a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-12,4); ctx.quadraticCurveTo(-24,10,-32,6); ctx.stroke();
    ctx.restore();

    // draw cat — cute rounded body with face, ears and whiskers
    const cx = cat.x + cat.w/2;
    const cy = cat.y + cat.h/2 + cat.walkOffset;
    // body
    ctx.fillStyle = cat.color;
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.beginPath(); ctx.ellipse(cx + 12, cy - 4, 10, 9, 0, 0, Math.PI * 2); ctx.fill();
    // ears
    ctx.fillStyle = '#ffd6be'; ctx.beginPath(); ctx.moveTo(cx + 18, cy - 12); ctx.lineTo(cx + 14, cy - 2); ctx.lineTo(cx + 22, cy - 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 6, cy - 12); ctx.lineTo(cx + 10, cy - 2); ctx.lineTo(cx + 2, cy - 6); ctx.fill();
    // eyes - glow when chasing
    if(cat.chasing){
      ctx.fillStyle = '#ff6600';
      ctx.beginPath(); ctx.ellipse(cx + 8, cy - 6, 3, 4, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 16, cy - 6, 3, 4, 0, 0, Math.PI*2); ctx.fill();
    } else {
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(cx + 8, cy - 6, 2.3, 3, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 16, cy - 6, 2.3, 3, 0, 0, Math.PI*2); ctx.fill();
    }
    // little sparkle
    ctx.fillStyle = '#fff'; ctx.fillRect(cx + 7.2, cy - 7.5, 1.2, 1.2);
    // nose
    ctx.fillStyle = '#e06c75'; ctx.beginPath(); ctx.ellipse(cx + 12, cy - 2, 2.2, 1.6, 0, 0, Math.PI*2); ctx.fill();
    // whiskers
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx + 6, cy - 1); ctx.lineTo(cx - 4, cy - 1); ctx.moveTo(cx + 6, cy + 1); ctx.lineTo(cx - 4, cy + 3); ctx.moveTo(cx + 18, cy - 1); ctx.lineTo(cx + 28, cy - 3); ctx.moveTo(cx + 18, cy + 1); ctx.lineTo(cx + 30, cy + 2); ctx.stroke();
    // tail
    ctx.strokeStyle = '#ffb88c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 18, cy + 6); ctx.quadraticCurveTo(cx - 36, cy + 10, cx - 40, cy + 2); ctx.stroke();

    // Trap status display
    if(state.trapCooldown > 0){
      const remainingSecs = Math.ceil(state.trapCooldown / 60);
      ctx.fillStyle = '#ff0000'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
      ctx.fillText(`TRAPPED! ${remainingSecs}s`, W/2, 30);
    }

    // HUD game state overlay small
    if(state.gameState==='lost'){
      ctx.fillStyle='rgba(178,34,34,0.12)'; ctx.fillRect(0,0,W,H);
    } else if(state.gameState==='won'){
      ctx.fillStyle='rgba(34,139,34,0.08)'; ctx.fillRect(0,0,W,H);
    }
  }

  function loop(){
    if (!gameStarted) {
      // Draw a faded background
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle = '#d8f0d8';
      ctx.fillRect(0,420, W, 60);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#9fd3ff';
      ctx.fillRect(0,0,W,H);
      ctx.globalAlpha = 1.0;
      return requestAnimationFrame(loop);
    }
    update(); draw(); requestAnimationFrame(loop);
  }

  // input
  window.addEventListener('keydown', e => {
    state.keys[e.key] = true;
    if(e.key === 'r' || e.key === 'R') reset();
    if((e.key === ' ' || e.key === 'ArrowUp')) e.preventDefault();
  });
  window.addEventListener('keyup', e => { state.keys[e.key] = false; });

  // initial
  reset(); loop();

})();
