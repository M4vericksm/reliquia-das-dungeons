const W = 960;
const H = 640;
const ENEMY_CHASER = 0;
const ENEMY_DASHER = 1;
const ENEMY_SHOOTER = 2;
const ENEMY_BOSS = 3;

const STATE_INTRO   = 0;
const STATE_PLAYING = 1;
const STATE_WIN     = 2;
const STATE_CREDITS = 3;

let gameState = STATE_INTRO;
let introPanel = 0;
let introTimer = 0;

let obstacles = [];
let enemies = [];
let particles = [];
let projectiles = [];
let playerBullets = [];
let player;
let keyItem;
let exitPortal;
let audio;

let roomIndex = 0;
let score = 0;
let shake = 0;
let keyTaken = false;
let gameWon = false;
let message = "Derrote os monstros e encontre a chave.";

let up = false;
let down = false;
let left = false;
let right = false;
let attacking = false;

const roomNames = [
  "Biblioteca Perdida",
  "Cripta Rubra",
  "Sala do Guardião"
];

let floorColors = [];
let wallColors = [];
let accentColors = [];
let enemyColors = [];

function setup() {
  const canvas = createCanvas(W, H);
  canvas.parent("game-holder");
  pixelDensity(Math.min(2, window.devicePixelRatio || 1));
  noSmooth();
  textFont("Arial");

  floorColors = [
    color(49, 77, 55),
    color(68, 49, 67),
    color(38, 63, 85)
  ];

  wallColors = [
    color(23, 51, 34),
    color(43, 23, 48),
    color(20, 36, 51)
  ];

  accentColors = [
    color(104, 176, 113),
    color(209, 95, 184),
    color(98, 215, 255)
  ];

  enemyColors = [
    color(214, 79, 112),
    color(255, 132, 79),
    color(200, 117, 255)
  ];

  audio = new AudioEngine();

  const holder = document.getElementById("game-holder");
  holder.addEventListener("pointerdown", () => {
    holder.focus();
    startAudio();
  });
  document.addEventListener("pointerdown", startAudio, { once: true });
  setSoundStatus(false);
}

function draw() {
  if (gameState === STATE_INTRO) {
    drawIntro();
  } else if (gameState === STATE_WIN) {
    drawWin();
  } else if (gameState === STATE_CREDITS) {
    drawCredits();
  } else {
    updateGame();
    renderGame();
  }
}

function resetGame() {
  roomIndex = 0;
  score = 0;
  shake = 0;
  gameWon = false;
  keyTaken = false;
  message = "Derrote os monstros e encontre a chave.";
  player = new Player(92, 318);
  particles = [];
  projectiles = [];
  playerBullets = [];
  loadRoom(0);
}

function loadRoom(index) {
  obstacles = [];
  enemies = [];
  particles = [];
  projectiles = [];
  playerBullets = [];
  keyTaken = false;

  if (index === 0) {
    obstacles.push(new Obstacle(180, 130, 120, 48));
    obstacles.push(new Obstacle(610, 120, 150, 48));
    obstacles.push(new Obstacle(390, 290, 170, 58));
    obstacles.push(new Obstacle(160, 440, 120, 48));
    obstacles.push(new Obstacle(640, 440, 120, 48));
    enemies.push(new Enemy(680, 245, 3, 1.0,  ENEMY_CHASER));
    enemies.push(new Enemy(480, 470, 3, 0.95, ENEMY_CHASER));
    enemies.push(new Enemy(320, 200, 3, 0.9,  ENEMY_CHASER));
    enemies.push(new Enemy(760, 390, 3, 1.05, ENEMY_CHASER));
    enemies.push(new Enemy(770, 500, 2, 1.25, ENEMY_DASHER));
    enemies.push(new Enemy(200, 350, 2, 1.2,  ENEMY_DASHER));
    keyItem = new KeyItem(495, 135);
    exitPortal = new ExitPortal(880, 300, 52, 86);
  } else if (index === 1) {
    obstacles.push(new Obstacle(110, 95, 110, 90));
    obstacles.push(new Obstacle(710, 95, 110, 90));
    obstacles.push(new Obstacle(110, 455, 110, 90));
    obstacles.push(new Obstacle(710, 455, 110, 90));
    obstacles.push(new Obstacle(375, 245, 210, 120));
    enemies.push(new Enemy(250, 300, 3, 1.1,  ENEMY_CHASER));
    enemies.push(new Enemy(690, 310, 3, 1.0,  ENEMY_CHASER));
    enemies.push(new Enemy(500, 200, 3, 1.15, ENEMY_CHASER));
    enemies.push(new Enemy(690, 150, 3, 1.25, ENEMY_DASHER));
    enemies.push(new Enemy(240, 490, 3, 1.2,  ENEMY_DASHER));
    enemies.push(new Enemy(480, 520, 4, 0.72, ENEMY_SHOOTER));
    enemies.push(new Enemy(820, 260, 3, 0.78, ENEMY_SHOOTER));
    enemies.push(new Enemy(150, 175, 3, 0.70, ENEMY_SHOOTER));
    keyItem = new KeyItem(480, 110);
    exitPortal = new ExitPortal(432, 18, 96, 48);
  } else {
    obstacles.push(new Obstacle(100, 160, 250, 48));
    obstacles.push(new Obstacle(610, 160, 250, 48));
    obstacles.push(new Obstacle(145, 410, 190, 54));
    obstacles.push(new Obstacle(625, 410, 190, 54));
    obstacles.push(new Obstacle(420, 270, 120, 110));
    enemies.push(new Enemy(452, 205, 12, 0.62, ENEMY_BOSS));
    enemies.push(new Enemy(230, 500, 3, 1.25, ENEMY_DASHER));
    enemies.push(new Enemy(740, 500, 3, 1.3,  ENEMY_DASHER));
    enemies.push(new Enemy(150, 290, 4, 0.82, ENEMY_SHOOTER));
    enemies.push(new Enemy(790, 290, 4, 0.80, ENEMY_SHOOTER));
    enemies.push(new Enemy(480, 380, 3, 1.1,  ENEMY_CHASER));
    keyItem = new KeyItem(480, 505);
    exitPortal = new ExitPortal(432, 574, 96, 48);
  }
}

function nextRoom() {
  roomIndex++;
  if (roomIndex >= 3) {
    gameWon = true;
    gameState = STATE_WIN;
    message = "Vitória! A relíquia foi recuperada.";
    playWinSound();
    return;
  }

  if (roomIndex === 2) {
    player.x = 480;
    player.y = 70;
  } else {
    player.x = 80;
    player.y = 320;
  }
  player.hp = Math.min(6, player.hp + 1);
  loadRoom(roomIndex);
  player.gunCooldown = 0;
  message = roomNames[roomIndex] + ": procure a chave.";
  playKeySound();
}

function updateGame() {
  if (gameWon) return;

  if (player.hp <= 0) {
    message = "Fim de jogo. Pressione R para reiniciar.";
    return;
  }

  player.update();
  for (const enemy of enemies) enemy.update();

  for (let i = projectiles.length - 1; i >= 0; i--) {
    projectiles[i].update();
    if (!projectiles[i].alive) projectiles.splice(i, 1);
  }

  for (let i = playerBullets.length - 1; i >= 0; i--) {
    playerBullets[i].update();
    if (!playerBullets[i].alive) playerBullets.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    if (particles[i].life <= 0) particles.splice(i, 1);
  }

  if (!keyTaken && allEnemiesDefeated() && player.intersects(keyItem.x - 13, keyItem.y - 13, 26, 26)) {
    keyTaken = true;
    score += 150;
    message = "Chave obtida! Entre no portal brilhante.";
    playKeySound();
  }

  if (keyTaken && player.intersects(exitPortal.x, exitPortal.y, exitPortal.w, exitPortal.h)) {
    nextRoom();
  }

  if (shake > 0) shake--;
}

function allEnemiesDefeated() {
  return enemies.every((enemy) => enemy.hp <= 0);
}

function blocked(x, y, w, h) {
  if (x < 46 || y < 46 || x + w > W - 46 || y + h > H - 46) return true;
  for (const obstacle of obstacles) {
    if (rectsHit(x, y, w, h, obstacle.x, obstacle.y, obstacle.w, obstacle.h)) return true;
  }
  return false;
}

function rectsHit(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function damagePlayer() {
  if (!player || player.inv > 0 || player.hp <= 0 || gameWon) return;
  player.hp--;
  player.inv = 58;
  shake = 12;
  burst(player.x + player.w / 2, player.y + player.h / 2, color(255, 76, 87));
  message = player.hp > 0 ? "Cuidado! Você sofreu dano." : "Fim de jogo. Pressione R para reiniciar.";
  playHitSound();
}

function damageEnemy(enemy, amount, dirX, dirY, hitScore) {
  if (!enemy || enemy.hp <= 0) return;
  enemy.hp = Math.max(0, enemy.hp - amount);
  enemy.hurt = 12;
  enemy.knockback(dirX * (12 + amount * 4), dirY * (12 + amount * 4));
  score += enemy.hp <= 0 ? 100 : hitScore;
  burst(
    enemy.x + enemy.w / 2,
    enemy.y + enemy.h / 2,
    enemy.hp <= 0 ? color(255, 209, 102) : enemy.bodyColor()
  );
  shake = Math.max(shake, enemy.hp <= 0 ? (enemy.boss ? 15 : 8) : 4 + amount * 2);
  playHitSound();
}

function burst(x, y, c) {
  for (let i = 0; i < 10; i++) {
    particles.push(new Particle(x, y, Math.cos(i) * random(1, 3), Math.sin(i * 2.1) * random(1, 3), c));
  }
}

function playBeep() {
  if (audio) {
    audio.playTone(760, 80, 0.18, "sawtooth");
    audio.playTone(1140, 55, 0.13, "square");
  }
}

function playHitSound() {
  if (audio) {
    audio.playTone(150, 125, 0.22, "sawtooth");
    audio.playTone(88, 95, 0.15, "triangle");
  }
}

function playShootSound() {
  if (audio) audio.playTone(360, 52, 0.13, "square");
}

function playKeySound() {
  if (audio) {
    audio.playTone(660, 90, 0.16, "triangle");
    audio.playTone(990, 110, 0.14, "triangle");
    audio.playTone(1320, 140, 0.12, "sine");
  }
}

function playWinSound() {
  if (audio) {
    audio.playTone(523, 120, 0.18, "triangle");
    audio.playTone(659, 130, 0.18, "triangle");
    audio.playTone(784, 150, 0.18, "triangle");
    audio.playTone(1046, 260, 0.16, "sine");
  }
}

function renderGame() {
  push();
  if (shake > 0) translate(random(-shake, shake), random(-shake, shake));
  drawRoom();
  exitPortal.draw();
  if (!keyTaken && allEnemiesDefeated()) keyItem.draw();
  for (const enemy of enemies) enemy.draw();
  for (const bullet of playerBullets) bullet.draw();
  for (const shot of projectiles) shot.draw();
  player.draw();
  for (const p of particles) p.draw();
  pop();

  drawHud();
  if (player.hp <= 0) drawOverlay();
}

function drawSoftShadow(x, y, w, h) {
  noStroke();
  fill(0, 0, 0, 65);
  ellipse(x, y, w, h);
}

function drawRoomTorch(x, y) {
  noStroke();
  fill(0, 0, 0, 65);
  rect(x - 4, y + 5, 20, 18);
  fill(74, 47, 39);
  rect(x, y, 12, 24);
  fill(255, 205, 77);
  triangle(x + 6, y - 16, x - 2, y + 3, x + 14, y + 3);
  fill(255, 111, 71);
  triangle(x + 6, y - 9, x + 1, y + 4, x + 11, y + 4);
  noFill();
  stroke(255, 198, 80, 45);
  strokeWeight(2);
  ellipse(x + 6, y, 48, 48);
  strokeWeight(1);
}

function drawRoom() {
  background(wallColors[roomIndex]);

  noStroke();
  for (let i = 0; i < 8; i++) {
    fill(0, 0, 0, 18);
    rect(46 - i * 2, 46 - i * 2, W - 92 + i * 4, H - 92 + i * 4);
  }

  fill(floorColors[roomIndex]);
  noStroke();
  rect(46, 46, W - 92, H - 92);

  stroke(255, 255, 255, 16);
  for (let ty = 46; ty < H - 46; ty += 40) {
    for (let tx = 46; tx < W - 46; tx += 40) {
      noFill();
      rect(tx, ty, 40, 40);
      if ((tx + ty + roomIndex * 40) % 120 === 0) {
        noStroke();
        fill(255, 255, 255, 13);
        rect(tx + 8, ty + 8, 8, 8);
        fill(0, 0, 0, 18);
        rect(tx + 24, ty + 25, 10, 4);
        stroke(255, 255, 255, 16);
      }
    }
  }

  stroke(accentColors[roomIndex]);
  strokeWeight(4);
  noFill();
  rect(48, 48, W - 96, H - 96);
  stroke(0, 0, 0, 75);
  strokeWeight(7);
  rect(43, 43, W - 86, H - 86);
  strokeWeight(1);

  drawRoomTorch(68, 76);
  drawRoomTorch(W - 82, 76);
  drawRoomTorch(68, H - 96);
  drawRoomTorch(W - 82, H - 96);

  for (const obstacle of obstacles) obstacle.draw();
}

function drawHudHeart(hx, hy, filled) {
  noStroke();
  const hc = filled ? color(230, 52, 68) : color(48, 26, 34);
  const hl = filled ? color(255, 148, 158) : color(62, 36, 46);
  fill(hc);
  rect(hx + 1, hy,     5, 2);
  rect(hx + 8, hy,     5, 2);
  rect(hx,     hy + 2, 14, 5);
  rect(hx + 2, hy + 7, 10, 3);
  rect(hx + 4, hy + 10, 6, 2);
  rect(hx + 6, hy + 12, 2, 2);
  fill(hl);
  if (filled) {
    rect(hx + 2, hy + 2, 2, 2);
    rect(hx + 9, hy + 2, 2, 2);
  }
}

function drawHud() {
  noStroke();
  for (let gy = 0; gy < 52; gy++) {
    fill(8, 5, 14, map(gy, 0, 52, 252, 178));
    rect(0, gy, W, 1);
  }
  fill(accentColors[roomIndex]);
  rect(0, 48, W, 3);
  fill(accentColors[roomIndex], 30);
  rect(0, 45, W, 3);

  fill(255, 255, 255, 16);
  rect(10, 7, 215, 30);
  fill(accentColors[roomIndex]);
  rect(10, 7, 3, 30);
  fill(248, 237, 223);
  textSize(17);
  textAlign(LEFT, BASELINE);
  text(roomNames[roomIndex], 21, 27);

  fill(100, 110, 128);
  textSize(10);
  text("NÍVEL", 285, 17);
  for (let i = 0; i < 3; i++) {
    const act = i <= roomIndex;
    fill(act ? accentColors[roomIndex] : color(28, 20, 38));
    rect(285 + i * 18, 21, 14, 14);
    if (act) {
      fill(255, 255, 255, 52);
      rect(287 + i * 18, 23, 5, 3);
    }
  }

  fill(100, 110, 128);
  textSize(10);
  text("PONTOS", 374, 17);
  fill(255, 228, 130);
  textSize(20);
  text("" + score, 374, 37);

  const dashPct = player && player.dashCooldown > 0 ? 1.0 - player.dashCooldown / 52.0 : 1.0;
  fill(28, 20, 38);
  rect(530, 14, 100, 8);
  fill(dashPct >= 1.0 ? accentColors[roomIndex] : color(80, 55, 110));
  rect(530, 14, Math.floor(100 * dashPct), 8);
  fill(255, 255, 255, dashPct >= 1.0 ? 50 : 20);
  rect(530, 14, Math.min(Math.floor(100 * dashPct), 40), 3);
  fill(dashPct >= 1.0 ? color(248, 237, 223) : color(100, 85, 120));
  textSize(10);
  text("SHIFT: dash", 530, 34);

  fill(100, 110, 128);
  textSize(10);
  text("VIDA", 732, 17);
  for (let i = 0; i < 6; i++) {
    drawHudHeart(732 + i * 24, 21, player && i < player.hp);
  }

  noStroke();
  for (let gy = 0; gy < 34; gy++) {
    fill(5, 2, 10, map(gy, 0, 34, 165, 210));
    rect(0, H - 34 + gy, W, 1);
  }
  fill(accentColors[roomIndex], 45);
  rect(0, H - 34, W, 1);
  fill(255, 210, 95);
  textSize(14);
  text(message, 14, H - 11);
  fill(58, 68, 88);
  textSize(10);
  text("WASD: mover  |  Espaço: pistola  |  F: espada  |  Shift: dash  |  R: reiniciar", W - 560, H - 11);
}

function drawOverlay() {
  noStroke();
  for (let i = 0; i < 5; i++) { fill(0, 0, 0, 38); rect(0, 0, W, H); }

  const px = W / 2 - 295, py = H / 2 - 125, pw = 590, ph = 240;
  fill(7, 3, 15, 248);
  rect(px, py, pw, ph);
  const barC = color(205, 42, 58);
  fill(barC);
  rect(px, py, pw, 5);
  for (let i = 0; i < 3; i++) {
    fill(red(barC), green(barC), blue(barC), 60 - i * 18);
    rect(px - i, py - i, pw + i * 2, ph + i * 2);
  }
  stroke(barC, 140);
  strokeWeight(2);
  noFill();
  rect(px, py, pw, ph);
  strokeWeight(1);
  noStroke();

  textAlign(CENTER, BASELINE);
  fill(255, 68, 88);
  textSize(52);
  text("Fim de Jogo", W / 2, H / 2 - 32);
  fill(160, 135, 142);
  textSize(16);
  text("O aventureiro caiu nas sombras da dungeon...", W / 2, H / 2 + 12);
  fill(110, 95, 100);
  textSize(14);
  text("Pontuação final: " + score, W / 2, H / 2 + 36);
  fill(200, 192, 180, 155 + sin(frameCount * 0.13) * 60);
  textSize(16);
  text("Pressione R para jogar novamente", W / 2, H / 2 + 76);
  textAlign(LEFT, BASELINE);
}

function drawWin() {
  background(5, 3, 10);
  const pulse = sin(frameCount * 0.065) * 0.5 + 0.5;
  noStroke();

  for (let si = 0; si < 80; si++) {
    const sx = (si * 317) % (W - 10) + 5;
    const sy = (si * 211) % (H - 10) + 5;
    const sa = 40 + sin(frameCount * 0.032 + si * 0.72) * 35;
    fill(185 + si % 4 * 17, 178 + si % 3 * 18, 255, sa);
    rect(sx, sy, si % 6 === 0 ? 3 : 2, si % 6 === 0 ? 3 : 2);
  }

  for (let pi = 0; pi < 32; pi++) {
    const ppx = (sin(frameCount * 0.014 + pi * 1.62) * 0.5 + 0.5) * W;
    const ppy = H - ((frameCount * (0.48 + pi * 0.035) + pi * 44) % (H + 70));
    const ppa = 75 + sin(pi + frameCount * 0.048) * 65;
    fill(pi % 3 === 0 ? color(255, 200, 80) : (pi % 3 === 1 ? color(255, 160, 60) : color(255, 235, 120)), ppa);
    rect(ppx, ppy, pi % 4 === 0 ? 6 : 4, pi % 4 === 0 ? 6 : 4);
  }

  for (let i = 0; i < 8; i++) {
    fill(0, 0, 0, 20);
    rect(i * 4, i * 4, W - i * 8, H - i * 8);
  }

  const rby = sin(frameCount * 0.055) * 10;
  const rx = W / 2, ry = H / 2 - 50 + rby;
  for (let gi = 4; gi >= 0; gi--) {
    fill(255, 200, 70, (22 - gi * 4) + pulse * 14);
    ellipse(rx, ry, 90 + gi * 32 + pulse * 12, 90 + gi * 32 + pulse * 12);
  }
  fill(160, 105, 15);
  rect(rx - 22, ry - 30, 44, 60);
  fill(210, 148, 35);
  rect(rx - 17, ry - 30, 34, 60);
  fill(255, 210, 90);
  rect(rx - 11, ry - 24, 22, 48);
  fill(255, 242, 160);
  rect(rx - 6, ry - 18, 10, 30);
  fill(255, 255, 220, 200 + pulse * 55);
  rect(rx - 3, ry - 8, 6, 16);
  rect(rx - 8, ry - 3, 16, 6);
  fill(175, 122, 28);
  rect(rx - 44, ry - 10, 24, 18);
  rect(rx + 20, ry - 10, 24, 18);
  fill(215, 160, 48);
  rect(rx - 42, ry - 7, 20, 12);
  rect(rx + 22, ry - 7, 20, 12);
  fill(255, 175, 55);
  rect(rx - 9, ry - 44, 18, 16);
  fill(255, 225, 110);
  rect(rx - 5, ry - 42, 10, 10);
  fill(255, 255, 195, 210 + pulse * 45);
  rect(rx - 2, ry - 58, 4, 14);
  rect(rx - 8, ry - 51, 16, 4);
  rect(rx - 5, ry - 56, 10, 10);

  textAlign(CENTER, BASELINE);
  fill(100, 65, 0, 165);
  textSize(76);
  text("VITÓRIA!", W / 2 + 3, 140);
  fill(255, 222, 82, 215 + pulse * 40);
  text("VITÓRIA!", W / 2, 138);
  fill(255, 255, 200, 55 + pulse * 45);
  text("VITÓRIA!", W / 2, 138);

  fill(195, 175, 118, 175);
  textSize(17);
  text("A Relíquia Ancestral foi recuperada!", W / 2, 164);

  fill(10, 6, 20, 215);
  rect(W / 2 - 165, H / 2 + 95, 330, 65);
  fill(255, 200, 70, 55);
  rect(W / 2 - 165, H / 2 + 95, 330, 3);
  fill(140, 148, 165);
  textSize(12);
  text("PONTUAÇÃO FINAL", W / 2, H / 2 + 118);
  fill(255, 225, 90);
  textSize(30);
  text("" + score, W / 2, H / 2 + 148);

  fill(248, 238, 220, 165 + pulse * 90);
  textSize(16);
  text("Qualquer tecla — Ver Créditos", W / 2, H - 68);
  fill(155, 162, 178, 135 + pulse * 80);
  textSize(13);
  text("R — Jogar novamente", W / 2, H - 44);
  textAlign(LEFT, BASELINE);
}

function drawIntro() {
  introTimer++;
  background(5, 3, 10);
  const pulse = sin(frameCount * 0.06) * 0.5 + 0.5;
  noStroke();

  for (let si = 0; si < 80; si++) {
    const sx = (si * 317) % (W - 10) + 5;
    const sy = (si * 211) % (H - 10) + 5;
    const sa = 45 + sin(frameCount * 0.035 + si * 0.74) * 35;
    const ss = si % 5 === 0 ? 3 : 2;
    fill(160 + si % 4 * 22, 160 + si % 3 * 20, 255, sa);
    rect(sx, sy, ss, ss);
  }

  for (let i = 0; i < 8; i++) {
    fill(0, 0, 0, 22);
    rect(i * 4, i * 4, W - i * 8, H - i * 8);
  }

  if (introPanel === 0) {
    drawRoomTorch(52, 76);
    drawRoomTorch(W - 66, 76);
    drawRoomTorch(52, H - 96);
    drawRoomTorch(W - 66, H - 96);

    noStroke();
    fill(18, 10, 26);
    rect(W / 2 - 92, H / 2 + 25, 184, 130);
    fill(35, 22, 48);
    rect(W / 2 - 96, H / 2 + 22, 10, 133);
    rect(W / 2 + 86, H / 2 + 22, 10, 133);
    rect(W / 2 - 86, H / 2 + 18, 172, 10);
    fill(55, 38, 70);
    rect(W / 2 - 10, H / 2 + 16, 20, 14);
    fill(80, 58, 98);
    rect(W / 2 - 6, H / 2 + 18, 12, 8);
    fill(red(accentColors[0]), green(accentColors[0]), blue(accentColors[0]), 28 + pulse * 18);
    rect(W / 2 - 82, H / 2 + 32, 164, 110);
    fill(55, 44, 66);
    for (let ci = 0; ci < 6; ci++) rect(W / 2 - 2, H / 2 + 38 + ci * 14, 4, 10);
    fill(200, 185, 160);
    rect(W / 2 - 5, H / 2 + 18, 10, 8);
    fill(18, 10, 26);
    rect(W / 2 - 4, H / 2 + 21, 3, 3);
    rect(W / 2 + 1, H / 2 + 21, 3, 3);

    fill(20, 10, 30, 170);
    textAlign(CENTER, BASELINE);
    textSize(52);
    text("Relíquia das Dungeons", W / 2 + 2, H / 2 - 96);
    fill(255, 218, 112, 210 + pulse * 45);
    text("Relíquia das Dungeons", W / 2, H / 2 - 98);
    fill(255, 200, 80, 18 + pulse * 18);
    text("Relíquia das Dungeons", W / 2, H / 2 - 98);

    fill(104, 176, 113, 158 + pulse * 55);
    textSize(13);
    text("ARCANE PIXEL STUDIO", W / 2, H / 2 - 136);
    stroke(104, 176, 113, 65);
    strokeWeight(1);
    line(W / 2 - 178, H / 2 - 124, W / 2 + 178, H / 2 - 124);
    noStroke();

    fill(185, 196, 212, 140);
    textSize(15);
    text("Um aventureiro. Três salas. Uma relíquia perdida.", W / 2, H / 2 - 64);

    if (introTimer > 40) {
      fill(188, 182, 168, 125 + pulse * 130);
      textSize(14);
      text("Pressione ENTER ou ESPAÇO para continuar", W / 2, H - 62);
    }
    textAlign(LEFT, BASELINE);

  } else if (introPanel === 1) {
    drawRoomTorch(68, 76);
    drawRoomTorch(W - 82, 76);

    fill(255, 215, 110);
    textAlign(CENTER, BASELINE);
    textSize(32);
    text("A História", W / 2, 108);
    stroke(255, 215, 110, 62);
    strokeWeight(1);
    line(W / 2 - 155, 120, W / 2 + 155, 120);
    noStroke();

    fill(12, 7, 20, 210);
    rect(W / 2 - 345, 135, 690, 345);
    fill(red(accentColors[0]), green(accentColors[0]), blue(accentColors[0]), 38);
    rect(W / 2 - 345, 135, 690, 3);

    fill(225, 215, 198);
    textSize(17);
    text("Nas profundezas de uma dungeon mágica,", W / 2, 186);
    text("criaturas das sombras roubaram a Relíquia Ancestral.", W / 2, 212);

    noStroke(); fill(red(accentColors[0]), green(accentColors[0]), blue(accentColors[0]), 130); rect(W / 2 - 3, 228, 6, 6); noStroke();

    fill(180, 170, 155);
    textSize(15);
    text("Sem ela, o equilíbrio entre os mundos será destruído.", W / 2, 256);
    text("As trevas se espalharam, consumindo tudo que tocam.", W / 2, 278);

    noStroke(); fill(255, 209, 102, 130); rect(W / 2 - 3, 294, 6, 6); noStroke();

    fill(255, 232, 190);
    textSize(17);
    text("Você é o único aventureiro corajoso o suficiente", W / 2, 322);
    text("para entrar nas três salas, derrotar os guardiões", W / 2, 348);
    text("e recuperar a relíquia antes que seja tarde demais.", W / 2, 374);

    if (introTimer > 40) {
      fill(185, 178, 162, 122 + pulse * 133);
      textSize(14);
      text("ENTER ou ESPAÇO para continuar", W / 2, H - 62);
    }
    textAlign(LEFT, BASELINE);

  } else if (introPanel === 2) {
    drawRoomTorch(68, 76);
    drawRoomTorch(W - 82, 76);

    fill(255, 215, 110);
    textAlign(CENTER, BASELINE);
    textSize(32);
    text("Sua Missão", W / 2, 108);
    stroke(255, 215, 110, 62);
    strokeWeight(1);
    line(W / 2 - 148, 120, W / 2 + 148, 120);
    noStroke();

    const rw = 198, rh = 126, rgap = 58;
    const rtotal = 3 * rw + 2 * rgap;
    const rstart = W / 2 - rtotal / 2;
    const descs = ["Inimigos básicos", "Atiradores a distância", "Chefe final: Guardião"];
    for (let i = 0; i < 3; i++) {
      const rx2 = rstart + i * (rw + rgap) + rw / 2;
      const rxl = rstart + i * (rw + rgap);
      fill(0, 0, 0, 48);
      rect(rxl + 3, 143, rw, rh);
      fill(red(floorColors[i]), green(floorColors[i]), blue(floorColors[i]), 165);
      rect(rxl, 140, rw, rh);
      fill(accentColors[i]);
      rect(rxl, 140, rw, 5);
      fill(255, 255, 255, 20);
      rect(rxl, 145, rw, 11);
      fill(red(accentColors[i]), green(accentColors[i]), blue(accentColors[i]), 180);
      rect(rxl + 6, 155, 44, 16);
      fill(255, 255, 255);
      textSize(10);
      text("SALA " + (i + 1), rxl + 28, 167);
      fill(248, 237, 223);
      textSize(13);
      text(roomNames[i], rx2, 194);
      fill(170, 178, 192);
      textSize(11);
      text(descs[i], rx2, 214);
      fill(255, 209, 102);
      noStroke();
      rect(rx2 - 3, 225, 6, 18);
      stroke(255, 240, 160);
      strokeWeight(2);
      ellipse(rx2, 229, 10, 10);
      strokeWeight(1);
      noStroke();
    }

    fill(10, 6, 18, 220);
    rect(W / 2 - 348, 295, 696, 80);
    fill(red(accentColors[1]), green(accentColors[1]), blue(accentColors[1]), 70);
    rect(W / 2 - 348, 295, 696, 3);
    fill(248, 237, 223);
    textSize(14);
    text("Controles", W / 2, 318);
    fill(168, 176, 192);
    textSize(12);
    text("WASD / Setas: Mover   |   Espaço: Atirar (pistola)   |   F: Espada   |   Shift: Dash   |   R: Reiniciar", W / 2, 340);
    fill(130, 138, 155);
    textSize(11);
    text("Derrote todos os inimigos, colete a chave e entre no portal para avançar.", W / 2, 358);

    if (introTimer > 40) {
      fill(255, 218, 112, 168 + pulse * 87);
      textSize(18);
      text("ENTER para começar a aventura!", W / 2, H - 62);
    }
    textAlign(LEFT, BASELINE);
  }
}

function drawCredits() {
  background(5, 3, 10);
  const pulse = sin(frameCount * 0.055) * 0.5 + 0.5;
  noStroke();

  for (let si = 0; si < 60; si++) {
    const sx = (si * 317) % (W - 10) + 5;
    const sy = (si * 211) % (H - 10) + 5;
    const sa = 35 + sin(frameCount * 0.03 + si * 0.68) * 30;
    fill(155 + si % 4 * 22, 155 + si % 3 * 20, 255, sa);
    rect(sx, sy, si % 5 === 0 ? 3 : 2, si % 5 === 0 ? 3 : 2);
  }

  for (let ci = 0; ci < 22; ci++) {
    const cpx = (sin(frameCount * 0.012 + ci * 1.74) * 0.5 + 0.5) * W;
    const cpy = ((frameCount * (0.42 + ci * 0.038) + ci * 52) % (H + 50)) - 25;
    const cpa = 80 + sin(ci + frameCount * 0.048) * 70;
    fill(accentColors[ci % 3], cpa);
    rect(cpx, cpy, ci % 4 === 0 ? 6 : 4, ci % 4 === 0 ? 6 : 4);
  }

  for (let i = 0; i < 5; i++) {
    stroke(80, 50, 100, 40 - i * 7);
    strokeWeight(3);
    noFill();
    rect(i * 6, i * 6, W - i * 12, H - i * 12);
  }
  strokeWeight(1);
  noStroke();

  for (let gy = 0; gy < 88; gy++) {
    fill(15 + gy / 3, 8 + gy / 5, 24 + gy / 4, 220);
    rect(0, gy, W, 1);
  }
  noStroke();
  fill(red(accentColors[0]), green(accentColors[0]), blue(accentColors[0]), 55);
  rect(0, 85, W, 3);

  fill(255, 218, 110, 210 + pulse * 45);
  textAlign(CENTER, BASELINE);
  textSize(46);
  text("Relíquia Recuperada!", W / 2, 58);
  fill(104, 186, 128, 172);
  textSize(15);
  text("Parabéns! Aventura concluída com " + score + " pontos.", W / 2, 82);

  fill(10, 6, 20, 200);
  rect(W / 2 - 180, 98, 360, 56);
  fill(104, 176, 113, 35);
  rect(W / 2 - 180, 98, 360, 3);

  fill(104, 186, 128, 200 + pulse * 55);
  textSize(19);
  text("Arcane Pixel Studio", W / 2, 126);
  fill(255, 248, 228);
  textSize(14);
  text("Relíquia das Dungeons  —  2025", W / 2, 146);

  fill(145, 152, 168);
  textSize(12);
  text("EQUIPE DE DESENVOLVIMENTO", W / 2, 174);
  stroke(60, 45, 78, 100);
  strokeWeight(1);
  line(W / 2 - 240, 180, W / 2 + 240, 180);
  noStroke();

  const names = ["Gabriel Jerônimo", "Hian Vinicius", "Jonathas Gabriel", "Maverick Martins"];
  const mats  = ["01713573",         "01704018",      "01710785",         "01705485"];
  const cw = 268, ch = 46, cgap = 20;
  const cstartX = W / 2 - cw - cgap / 2;
  const cstartY = 188;
  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx2 = cstartX + col * (cw + cgap);
    const cy2 = cstartY + row * (ch + 10);
    fill(0, 0, 0, 40);
    rect(cx2 + 3, cy2 + 3, cw, ch);
    fill(14, 9, 24, 200);
    rect(cx2, cy2, cw, ch);
    fill(accentColors[i % 3]);
    rect(cx2, cy2, 4, ch);
    fill(255, 255, 255, 12);
    rect(cx2 + 4, cy2, cw - 4, 10);
    fill(248, 237, 223);
    textAlign(LEFT, BASELINE);
    textSize(14);
    text(names[i], cx2 + 12, cy2 + 18);
    fill(red(accentColors[i % 3]), green(accentColors[i % 3]), blue(accentColors[i % 3]), 50);
    rect(cx2 + 12, cy2 + 24, 116, 14);
    fill(155, 165, 182);
    textSize(11);
    text("Mat.: " + mats[i], cx2 + 15, cy2 + 35);
  }

  textAlign(CENTER, BASELINE);
  const iy = cstartY + 2 * (ch + 10) + 16;

  stroke(55, 40, 72, 90);
  strokeWeight(1);
  line(W / 2 - 248, iy, W / 2 + 248, iy);
  noStroke();

  fill(175, 168, 155);
  textSize(12);
  text("Jogo casual de ação top-down — inspirado em Soul Knight e The Legend of Zelda.", W / 2, iy + 20);
  text("Atravesse 3 salas, derrote inimigos, colete a chave e recupere a relíquia.", W / 2, iy + 38);

  stroke(45, 32, 60, 70);
  line(W / 2 - 215, iy + 52, W / 2 + 215, iy + 52);
  noStroke();

  fill(112, 108, 98);
  textSize(11);
  text("p5.js / JavaScript  |  Sprites: Canvas procedural  |  Áudio: Síntese Web Audio", W / 2, iy + 70);
  text("Soul Knight  |  The Legend of Zelda  |  jogos clássicos de pixel art", W / 2, iy + 86);

  fill(255, 218, 110, 148 + pulse * 107);
  textSize(16);
  text("Pressione R para jogar novamente", W / 2, H - 50);
  textAlign(LEFT, BASELINE);
}

function keyPressed() {
  startAudio();

  if (gameState === STATE_INTRO) {
    if (introTimer > 38 && (key === " " || keyCode === ENTER)) {
      introPanel++;
      introTimer = 0;
      if (introPanel >= 3) {
        gameState = STATE_PLAYING;
        resetGame();
      }
    }
    return false;
  }
  if (gameState === STATE_WIN) {
    if (key === "r" || key === "R") { gameState = STATE_PLAYING; resetGame(); }
    else { gameState = STATE_CREDITS; }
    return false;
  }
  if (gameState === STATE_CREDITS) {
    if (key === "r" || key === "R") { gameState = STATE_PLAYING; resetGame(); }
    return false;
  }

  if (key === "w" || key === "W" || keyCode === UP_ARROW) up = true;
  if (key === "s" || key === "S" || keyCode === DOWN_ARROW) down = true;
  if (key === "a" || key === "A" || keyCode === LEFT_ARROW) left = true;
  if (key === "d" || key === "D" || keyCode === RIGHT_ARROW) right = true;
  if (key === " ") attacking = true;
  if ((key === "f" || key === "F") && player) player.attack();
  if (keyCode === SHIFT && player) player.dash();
  if (key === "r" || key === "R") resetGame();
  return false;
}

function keyReleased() {
  if (key === "w" || key === "W" || keyCode === UP_ARROW) up = false;
  if (key === "s" || key === "S" || keyCode === DOWN_ARROW) down = false;
  if (key === "a" || key === "A" || keyCode === LEFT_ARROW) left = false;
  if (key === "d" || key === "D" || keyCode === RIGHT_ARROW) right = false;
  if (key === " ") attacking = false;
  return false;
}

class Player {
  constructor(px, py) {
    this.x = px;
    this.y = py;
    this.w = 30;
    this.h = 34;
    this.speed = 4.6;
    this.hp = 6;
    this.inv = 0;
    this.attackTimer = 0;
    this.gunCooldown = 0;
    this.gunFlash = 0;
    this.faceX = 1;
    this.faceY = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashDX = 0;
    this.dashDY = 0;
  }

  update() {
    if (this.dashTimer > 0) {
      this.inv = Math.max(this.inv, this.dashTimer + 1);
      this.move(this.dashDX * 13, this.dashDY * 13);
      if (this.dashTimer % 2 === 0) {
        particles.push(new Particle(
          this.x + this.w / 2 + random(-6, 6),
          this.y + this.h / 2 + random(-6, 6),
          -this.dashDX * random(0.5, 2),
          -this.dashDY * random(0.5, 2),
          accentColors[roomIndex]
        ));
      }
      this.dashTimer--;
    } else {
      let dx = 0;
      let dy = 0;
      if (left) dx -= this.speed;
      if (right) dx += this.speed;
      if (up) dy -= this.speed;
      if (down) dy += this.speed;

      if (dx !== 0 || dy !== 0) {
        const len = Math.sqrt(dx * dx + dy * dy);
        dx = dx / len * this.speed;
        dy = dy / len * this.speed;
        this.faceX = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
        this.faceY = dy === 0 ? 0 : (dy > 0 ? 1 : -1);
        this.move(dx, dy);
      }
    }

    if (this.dashCooldown > 0) this.dashCooldown--;
    if (attacking && this.gunCooldown <= 0) this.shootPistol();
    if (this.attackTimer > 0) this.attackTimer--;
    if (this.gunCooldown > 0) this.gunCooldown--;
    if (this.gunFlash > 0) this.gunFlash--;
    if (this.inv > 0) this.inv--;
  }

  dash() {
    if (this.dashCooldown > 0 || this.dashTimer > 0 || this.hp <= 0 || gameWon) return;
    this.dashDX = this.faceX;
    this.dashDY = this.faceY;
    if (this.dashDX === 0 && this.dashDY === 0) this.dashDX = 1;
    const dl = Math.sqrt(this.dashDX * this.dashDX + this.dashDY * this.dashDY);
    this.dashDX /= dl;
    this.dashDY /= dl;
    this.dashTimer = 9;
    this.dashCooldown = 52;
    shake = Math.max(shake, 3);
    for (let i = 0; i < 8; i++) {
      particles.push(new Particle(
        this.x + this.w / 2 + random(-10, 10),
        this.y + this.h / 2 + random(-10, 10),
        -this.dashDX * random(1, 4) + random(-1, 1),
        -this.dashDY * random(1, 4) + random(-1, 1),
        accentColors[roomIndex]
      ));
    }
  }

  move(dx, dy) {
    this.x += dx;
    if (blocked(this.x, this.y, this.w, this.h)) this.x -= dx;
    this.y += dy;
    if (blocked(this.x, this.y, this.w, this.h)) this.y -= dy;
  }

  attack() {
    if (this.attackTimer > 0 || this.hp <= 0 || gameWon) return;
    this.attackTimer = 18;
    shake = Math.max(shake, 5);
    playBeep();
    let dirX = this.faceX;
    let dirY = this.faceY;
    if (dirX === 0 && dirY === 0) dirX = 1;
    const len = Math.max(1, Math.sqrt(dirX * dirX + dirY * dirY));
    dirX /= len;
    dirY /= len;

    for (const enemy of enemies) {
      if (enemy.hp > 0 && this.swordHits(enemy, dirX, dirY)) {
        damageEnemy(enemy, 1, dirX, dirY, 22);
      }
    }
  }

  swordHits(enemy, dirX, dirY) {
    const startX = this.x + this.w / 2;
    const startY = this.y + this.h / 2;
    const targetX = enemy.x + enemy.w / 2;
    const targetY = enemy.y + enemy.h / 2;
    const tx = targetX - startX;
    const ty = targetY - startY;
    const forward = tx * dirX + ty * dirY;
    const side = Math.abs(tx * -dirY + ty * dirX);
    const enemyRadius = Math.max(enemy.w, enemy.h) * 0.56;
    const reach = 70 + enemyRadius;
    const width = 22 + enemyRadius;
    return forward > 2 && forward < reach && side < width;
  }

  shootPistol() {
    if (this.hp <= 0 || gameWon || this.gunCooldown > 0) return;
    let dirX = this.faceX;
    let dirY = this.faceY;
    if (dirX === 0 && dirY === 0) dirX = 1;
    const len = Math.max(1, Math.sqrt(dirX * dirX + dirY * dirY));
    dirX /= len;
    dirY /= len;
    this.gunCooldown = 7;
    this.gunFlash = 7;
    shake = Math.max(shake, 2);
    const sx = this.x + this.w / 2 + dirX * 26;
    const sy = this.y + this.h / 2 + dirY * 26;
    playerBullets.push(new PlayerBullet(sx, sy, dirX * 10.0, dirY * 10.0, dirX, dirY));
    playShootSound();
  }

  intersects(ox, oy, ow, oh) {
    return rectsHit(this.x, this.y, this.w, this.h, ox, oy, ow, oh);
  }

  draw() {
    if (this.inv > 0 && Math.floor(this.inv / 5) % 2 === 0) return;

    const bob = (up || down || left || right) ? sin(frameCount * 0.28) * 2.0 : sin(frameCount * 0.08) * 0.7;
    push();
    translate(0, bob);

    noStroke();
    drawSoftShadow(this.x + this.w / 2, this.y + this.h + 4, 36, 13);

    fill(30, 54, 41);
    rect(this.x + 3, this.y + 18, this.w - 6, this.h - 11);
    fill(55, 117, 72);
    rect(this.x + 2, this.y + 13, this.w - 4, 18);
    fill(89, 196, 93);
    rect(this.x + 5, this.y + 15, this.w - 10, 7);
    fill(37, 69, 49);
    rect(this.x + 7, this.y + 31, 7, 8);
    rect(this.x + 17, this.y + 31, 7, 8);

    fill(70, 42, 35);
    rect(this.x + 5, this.y + 2, this.w - 10, 8);
    fill(245, 207, 155);
    rect(this.x + 6, this.y, this.w - 12, 16);
    fill(255, 229, 179);
    rect(this.x + 9, this.y + 3, this.w - 18, 5);
    fill(32);
    rect(this.x + 7, this.y + 5, 5, 5);
    rect(this.x + 18, this.y + 5, 5, 5);
    fill(255, 255, 255, 55);
    rect(this.x + 8, this.y + 6, 2, 2);
    rect(this.x + 19, this.y + 6, 2, 2);

    let gunDirX = this.faceX;
    let gunDirY = this.faceY;
    if (gunDirX === 0 && gunDirY === 0) gunDirX = 1;
    const gunLen = Math.max(1, Math.sqrt(gunDirX * gunDirX + gunDirY * gunDirY));
    gunDirX /= gunLen;
    gunDirY /= gunLen;
    push();
    translate(this.x + this.w / 2 + gunDirX * 9, this.y + this.h / 2 + 5 + gunDirY * 9);
    rotate(atan2(gunDirY, gunDirX));
    fill(28, 35, 44);
    rect(0, -4, 19, 8);
    fill(118, 143, 165);
    rect(3, -2, 14, 3);
    fill(32, 22, 18);
    rect(-3, 1, 7, 9);
    if (this.gunFlash > 0) {
      fill(255, 209, 102, 180 + this.gunFlash * 7);
      triangle(18, 0, 35 + this.gunFlash * 2, -9, 35 + this.gunFlash * 2, 9);
      fill(255, 255, 255, 140);
      rect(18, -2, 12 + this.gunFlash * 2, 4);
    }
    pop();

    if (this.attackTimer > 0) {
      let dirX = this.faceX;
      let dirY = this.faceY;
      if (dirX === 0 && dirY === 0) dirX = 1;
      const dirLen = Math.max(1, Math.sqrt(dirX * dirX + dirY * dirY));
      dirX /= dirLen;
      dirY /= dirLen;
      const slashPower = this.attackTimer / 18.0;
      const angle = atan2(dirY, dirX);
      push();
      translate(this.x + this.w / 2 + dirX * 31, this.y + this.h / 2 + dirY * 31);
      rotate(angle);
      noFill();
      stroke(8, 16, 32, 170 * slashPower);
      strokeWeight(20);
      arc(16, 0, 92, 70, -PI / 2.4, PI / 2.4);
      stroke(114, 224, 255, 210 * slashPower);
      strokeWeight(11);
      arc(18, 0, 84, 62, -PI / 2.45, PI / 2.45);
      stroke(248, 237, 223, 235 * slashPower);
      strokeWeight(4);
      arc(22, 0, 74, 52, -PI / 2.55, PI / 2.55);
      strokeWeight(1);
      noStroke();
      fill(12, 18, 34, 100 * slashPower);
      triangle(-5, -28, 58, 0, -5, 28);
      fill(255, 255, 255, 170 * slashPower);
      rect(-12, -3, 42, 6);
      pop();
    }
    pop();
  }
}

class Enemy {
  constructor(px, py, php, pspeed, ptype) {
    this.x = px;
    this.y = py;
    this.hp = php;
    this.maxHp = php;
    this.speed = pspeed;
    this.type = ptype;
    this.boss = this.type === ENEMY_BOSS;
    this.w = this.boss ? 64 : (this.type === ENEMY_SHOOTER ? 38 : 34);
    this.h = this.boss ? 64 : (this.type === ENEMY_SHOOTER ? 38 : 34);
    this.hurt = 0;
    this.shootCooldown = Math.floor(random(45, 115));
    this.dashCooldown = Math.floor(random(35, 95));
    this.dashTimer = 0;
    this.dashX = 0;
    this.dashY = 0;
  }

  update() {
    if (this.hp <= 0) return;

    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    const distanceToPlayer = Math.max(1, dist(cx, cy, px, py));
    const ux = (px - cx) / distanceToPlayer;
    const uy = (py - cy) / distanceToPlayer;

    if (this.type === ENEMY_DASHER) {
      this.updateDasher(ux, uy, distanceToPlayer);
    } else if (this.type === ENEMY_SHOOTER) {
      this.updateShooter(ux, uy, distanceToPlayer);
    } else if (this.type === ENEMY_BOSS) {
      this.updateBoss(ux, uy, distanceToPlayer);
    } else {
      this.moveEnemy(ux * this.speed, uy * this.speed);
    }

    if (this.hurt > 0) this.hurt--;

    if (rectsHit(player.x, player.y, player.w, player.h, this.x, this.y, this.w, this.h)) {
      damagePlayer();
    }
  }

  updateDasher(ux, uy, distanceToPlayer) {
    if (this.dashTimer > 0) {
      this.moveEnemy(this.dashX, this.dashY);
      this.dashTimer--;
      return;
    }
    this.dashCooldown--;
    if (this.dashCooldown <= 0 && distanceToPlayer < 390) {
      this.dashX = ux * 4.4;
      this.dashY = uy * 4.4;
      this.dashTimer = 16;
      this.dashCooldown = Math.floor(random(88, 128));
      burst(this.x + this.w / 2, this.y + this.h / 2, color(255, 132, 79));
      return;
    }
    const strafe = sin(frameCount * 0.08 + this.x) * 0.45;
    this.moveEnemy(ux * this.speed * 0.76 + -uy * strafe, uy * this.speed * 0.76 + ux * strafe);
  }

  updateShooter(ux, uy, distanceToPlayer) {
    const strafe = sin(frameCount * 0.045 + this.x * 0.2) * 0.62;
    const keepAway = distanceToPlayer < 190 ? -0.95 : (distanceToPlayer > 300 ? 0.58 : 0);
    this.moveEnemy(ux * this.speed * keepAway + -uy * strafe, uy * this.speed * keepAway + ux * strafe);
    this.shootCooldown--;
    if (this.shootCooldown <= 0 && distanceToPlayer < 560) {
      this.fireAtPlayer(3.25, 7, color(255, 132, 79), 145);
      this.shootCooldown = Math.floor(random(92, 138));
    }
  }

  updateBoss(ux, uy) {
    const orbit = sin(frameCount * 0.035) * 0.75;
    this.moveEnemy(ux * this.speed * 0.42 + -uy * orbit, uy * this.speed * 0.42 + ux * orbit);
    this.shootCooldown--;
    if (this.shootCooldown <= 0) {
      this.fireSpread(atan2(uy, ux), this.hp <= this.maxHp / 2 ? 5 : 3);
      if (this.hp <= this.maxHp / 2) this.fireRing(8);
      this.shootCooldown = this.hp <= this.maxHp / 2 ? 72 : 92;
      shake = Math.max(shake, 4);
      playShootSound();
    }
  }

  fireAtPlayer(shotSpeed, shotSize, shotColor, shotLife) {
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    const d = Math.max(1, dist(cx, cy, px, py));
    const ux = (px - cx) / d;
    const uy = (py - cy) / d;
    projectiles.push(new Projectile(cx, cy, ux * shotSpeed, uy * shotSpeed, shotSize, shotColor, shotLife));
    playShootSound();
  }

  fireSpread(angle, count) {
    const start = -0.28 * (count - 1);
    for (let i = 0; i < count; i++) {
      const a = angle + start + i * 0.56;
      projectiles.push(new Projectile(this.x + this.w / 2, this.y + this.h / 2, cos(a) * 3.05, sin(a) * 3.05, 8, color(255, 92, 92), 170));
    }
  }

  fireRing(count) {
    for (let i = 0; i < count; i++) {
      const a = TWO_PI * i / count + frameCount * 0.025;
      projectiles.push(new Projectile(this.x + this.w / 2, this.y + this.h / 2, cos(a) * 2.2, sin(a) * 2.2, 6, accentColors[roomIndex], 150));
    }
  }

  moveEnemy(dx, dy) {
    this.x += dx;
    if (blocked(this.x, this.y, this.w, this.h)) this.x -= dx;
    this.y += dy;
    if (blocked(this.x, this.y, this.w, this.h)) this.y -= dy;
  }

  knockback(dx, dy) {
    const oldX = this.x;
    const oldY = this.y;
    this.x += dx;
    if (blocked(this.x, this.y, this.w, this.h)) this.x = oldX;
    this.y += dy;
    if (blocked(this.x, this.y, this.w, this.h)) this.y = oldY;
  }

  bodyColor() {
    if (this.hurt > 0) return color(255);
    if (this.type === ENEMY_DASHER) return color(255, 132, 79);
    if (this.type === ENEMY_SHOOTER) return color(102, 215, 255);
    if (this.type === ENEMY_BOSS) return enemyColors[roomIndex];
    return enemyColors[roomIndex];
  }

  draw() {
    if (this.hp <= 0) return;

    const wobble = sin(frameCount * 0.16 + this.x * 0.04) * (this.boss ? 1.4 : 2.2);
    push();
    translate(0, wobble);

    noStroke();
    drawSoftShadow(this.x + this.w / 2, this.y + this.h + 4, this.w + 14, 14);

    const body = this.bodyColor();
    fill(body);
    rect(this.x + 3, this.y + 12, this.w - 6, this.h - 8);
    fill(red(body) * 0.62, green(body) * 0.62, blue(body) * 0.62);
    rect(this.x + 5, this.y + this.h - 8, this.w - 10, 8);
    fill(Math.min(255, red(body) + 35), Math.min(255, green(body) + 35), Math.min(255, blue(body) + 35));
    rect(this.x + 7, this.y + 14, this.w - 14, 7);

    fill(36, 19, 32);
    rect(this.x + 6, this.y + 21, this.w - 12, this.boss ? 12 : 8);
    fill(255, 241, 166);
    rect(this.x + 6, this.y + 3, this.w - 12, 15);
    fill(255, 255, 255, 55);
    rect(this.x + 9, this.y + 5, this.w - 18, 4);
    fill(29, 20, 32);
    rect(this.x + this.w * 0.28, this.y + 9, this.boss ? 7 : 5, this.boss ? 7 : 5);
    rect(this.x + this.w * 0.62, this.y + 9, this.boss ? 7 : 5, this.boss ? 7 : 5);

    if (this.type === ENEMY_DASHER) {
      fill(255, 241, 166);
      triangle(this.x + 4, this.y + 16, this.x - 8, this.y + 23, this.x + 4, this.y + 30);
      triangle(this.x + this.w - 4, this.y + 16, this.x + this.w + 8, this.y + 23, this.x + this.w - 4, this.y + 30);
      fill(255, 132, 79, 70);
      rect(this.x - 10, this.y + 22, 9, 6);
    }

    if (this.type === ENEMY_SHOOTER) {
      fill(255, 246, 168);
      ellipse(this.x + this.w / 2, this.y + this.h / 2 + 4, 12 + sin(frameCount * 0.16) * 3, 12 + sin(frameCount * 0.16) * 3);
      stroke(102, 215, 255, 150);
      strokeWeight(2);
      line(this.x + this.w / 2, this.y + 16, this.x + this.w / 2, this.y - 8);
      strokeWeight(1);
      noStroke();
    }

    if (this.boss) {
      fill(255, 241, 166);
      triangle(this.x + 8, this.y + 3, this.x + 18, this.y - 15, this.x + 28, this.y + 3);
      triangle(this.x + this.w - 28, this.y + 3, this.x + this.w - 18, this.y - 15, this.x + this.w - 8, this.y + 3);
      fill(accentColors[roomIndex]);
      rect(this.x + 10, this.y - 10, this.w - 20, 8);
      fill(255, 255, 255, 60);
      rect(this.x + 14, this.y - 8, this.w - 28, 3);
      stroke(255, 92, 92, 70 + sin(frameCount * 0.18) * 30);
      strokeWeight(4);
      noFill();
      ellipse(this.x + this.w / 2, this.y + this.h / 2, this.w + 22, this.h + 22);
      strokeWeight(1);
      noStroke();
    }

    fill(20, 14, 22, 190);
    rect(this.x, this.y - 18, this.w, 6);
    fill(this.boss ? color(255, 92, 92) : color(255, 209, 102));
    rect(this.x, this.y - 18, this.w * Math.max(0, this.hp) / this.maxHp, 6);
    fill(255, 255, 255, 45);
    rect(this.x, this.y - 18, this.w * Math.max(0, this.hp) / this.maxHp, 2);
    pop();
  }
}

class Obstacle {
  constructor(px, py, pw, ph) {
    this.x = px;
    this.y = py;
    this.w = pw;
    this.h = ph;
  }

  draw() {
    noStroke();
    drawSoftShadow(this.x + this.w / 2, this.y + this.h + 5, this.w, 14);
    fill(35, 29, 36);
    rect(this.x + 4, this.y + 8, this.w, this.h);
    fill(73, 59, 68);
    rect(this.x, this.y, this.w, this.h);
    fill(99, 82, 91);
    rect(this.x + 5, this.y + 5, this.w - 10, 11);
    fill(accentColors[roomIndex]);
    rect(this.x + 8, this.y + 8, this.w - 16, 8);
    fill(255, 255, 255, 35);
    rect(this.x + 11, this.y + 10, this.w / 3, 3);
    fill(0, 0, 0, 82);
    rect(this.x, this.y + this.h - 10, this.w, 10);
    stroke(0, 0, 0, 70);
    noFill();
    rect(this.x, this.y, this.w, this.h);
    noStroke();
  }
}

class KeyItem {
  constructor(px, py) {
    this.x = px;
    this.y = py;
  }

  draw() {
    noStroke();
    const pulse = sin(frameCount * 0.12) * 4;
    drawSoftShadow(this.x, this.y + 18, 38, 9);
    stroke(255, 246, 168, 125);
    strokeWeight(7);
    noFill();
    ellipse(this.x, this.y, 33 + pulse, 33 + pulse);
    stroke(255, 209, 102, 90);
    strokeWeight(3);
    ellipse(this.x, this.y, 47 + pulse * 1.4, 47 + pulse * 1.4);
    strokeWeight(1);
    noStroke();
    fill(255, 209, 102);
    rect(this.x - 5, this.y - 15, 10, 28);
    rect(this.x, this.y + 5, 18, 8);
    fill(255, 247, 178);
    rect(this.x - 2, this.y - 12, 4, 19);
    rect(this.x + 2, this.y + 7, 10, 3);
    noFill();
    stroke(255);
    strokeWeight(3);
    ellipse(this.x, this.y - 6, 22, 22);
    strokeWeight(1);
  }
}

class ExitPortal {
  constructor(px, py, pw, ph) {
    this.x = px;
    this.y = py;
    this.w = pw;
    this.h = ph;
  }

  draw() {
    noStroke();
    drawSoftShadow(this.x + this.w / 2, this.y + this.h + 6, this.w + 18, 16);
    fill(20, 16, 26);
    rect(this.x - 5, this.y + 8, this.w + 10, this.h);
    fill(keyTaken ? accentColors[roomIndex] : color(27, 22, 32));
    rect(this.x, this.y, this.w, this.h);
    if (keyTaken) {
      const pulse = sin(frameCount * 0.14) * 5;
      for (let i = 0; i < 4; i++) {
        stroke(accentColors[roomIndex], 85 - i * 12);
        strokeWeight(5 + i * 4);
        noFill();
        rect(this.x + 8 - i * 2 - pulse / 2, this.y + 8 - i * 2 - pulse / 2, this.w - 16 + i * 4 + pulse, this.h - 16 + i * 4 + pulse);
      }
      noStroke();
      fill(255, 255, 255, 70 + pulse * 5);
      rect(this.x + this.w / 2 - 3, this.y + 10, 6, this.h - 20);
      rect(this.x + 12, this.y + this.h / 2 - 3, this.w - 24, 6);
      fill(255, 246, 168, 55);
      ellipse(this.x + this.w / 2, this.y + this.h / 2, this.w + 18 + pulse, this.h + 18 + pulse);
    }
    noFill();
    stroke(keyTaken ? color(255, 246, 168) : color(100, 85, 108));
    strokeWeight(4);
    rect(this.x + 6, this.y + 6, this.w - 12, this.h - 12);
    strokeWeight(1);
  }
}

class PlayerBullet {
  constructor(px, py, pvx, pvy, pdx, pdy) {
    this.x = px;
    this.y = py;
    this.vx = pvx;
    this.vy = pvy;
    this.dirX = pdx;
    this.dirY = pdy;
    this.r = 5;
    this.life = 85;
    this.alive = true;
  }

  update() {
    if (!this.alive) return;
    this.x += this.vx;
    this.y += this.vy;
    this.life--;

    if (this.life <= 0 || blocked(this.x - this.r, this.y - this.r, this.r * 2, this.r * 2)) {
      this.alive = false;
      burst(this.x, this.y, color(255, 209, 102));
      return;
    }

    for (const enemy of enemies) {
      if (enemy.hp > 0 && rectsHit(enemy.x, enemy.y, enemy.w, enemy.h, this.x - this.r, this.y - this.r, this.r * 2, this.r * 2)) {
        this.alive = false;
        damageEnemy(enemy, 2, this.dirX, this.dirY, 40);
        burst(this.x, this.y, color(255, 246, 168));
        return;
      }
    }
  }

  draw() {
    if (!this.alive) return;
    const angle = atan2(this.vy, this.vx);
    push();
    translate(this.x, this.y);
    rotate(angle);
    noStroke();
    fill(255, 209, 102, 75);
    ellipse(-8, 0, 28, 16);
    fill(255, 246, 168);
    rect(-8, -3, 18, 6);
    fill(255, 255, 255, 155);
    rect(2, -2, 8, 4);
    pop();
  }
}

class Projectile {
  constructor(px, py, pvx, pvy, pr, pc, plife) {
    this.x = px;
    this.y = py;
    this.vx = pvx;
    this.vy = pvy;
    this.r = pr;
    this.c = pc;
    this.life = plife;
    this.alive = true;
  }

  update() {
    if (!this.alive) return;
    this.x += this.vx;
    this.y += this.vy;
    this.life--;

    if (this.life <= 0 || blocked(this.x - this.r, this.y - this.r, this.r * 2, this.r * 2)) {
      this.alive = false;
      burst(this.x, this.y, this.c);
      return;
    }

    if (rectsHit(player.x, player.y, player.w, player.h, this.x - this.r, this.y - this.r, this.r * 2, this.r * 2)) {
      this.alive = false;
      burst(this.x, this.y, color(255, 76, 87));
      damagePlayer();
    }
  }

  draw() {
    if (!this.alive) return;
    noStroke();
    fill(this.c, 65);
    ellipse(this.x, this.y, this.r * 4.2, this.r * 4.2);
    fill(this.c);
    ellipse(this.x, this.y, this.r * 2, this.r * 2);
    fill(255, 255, 255, 135);
    ellipse(this.x - this.r * 0.3, this.y - this.r * 0.3, this.r * 0.75, this.r * 0.75);
  }
}

class Particle {
  constructor(px, py, pvx, pvy, pc) {
    this.x = px;
    this.y = py;
    this.vx = pvx;
    this.vy = pvy;
    this.life = 24;
    this.c = pc;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
  }

  draw() {
    noStroke();
    const a = map(this.life, 0, 24, 0, 255);
    fill(this.c, a);
    rect(this.x, this.y, 6, 6);
    fill(255, 255, 255, a * 0.45);
    rect(this.x + 1, this.y + 1, 2, 2);
  }
}

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicRunning = false;
    this.step = 0;
    this.timer = null;
    this.started = false;
    this.melody = [
      220, 247, 262, 330,
      294, 262, 247, 196,
      220, 262, 294, 392,
      330, 294, 247, 220
    ];
  }

  ensure() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!this.ctx) this.ctx = new AudioContextClass();
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.started = true;
    this.startMusic();
    setSoundStatus(true);
  }

  startMusic() {
    if (this.musicRunning || !this.started) return;
    this.musicRunning = true;
    this.scheduleMusic();
  }

  scheduleMusic() {
    if (!this.musicRunning || !this.started) return;
    const root = this.melody[this.step % this.melody.length];
    const harmony = this.melody[(this.step + 5) % this.melody.length] / 2;
    this.playTone(root, 210, 0.052, "triangle", true);
    this.playTone(harmony, 210, 0.035, "sine", true);
    this.step++;
    this.timer = window.setTimeout(() => this.scheduleMusic(), 305);
  }

  playTone(freq, ms, volume, type = "sine", musical = false) {
    if (!this.started || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(musical ? 1300 : 2100, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + ms / 1000 + 0.04);
  }
}

function startAudio() {
  if (audio) audio.ensure();
}

function setSoundStatus(active) {
  const el = document.getElementById("sound-state");
  if (!el) return;
  el.textContent = active ? "Som e música ativos" : "Clique ou pressione uma tecla para ativar o som";
}

window.getReliquiaState = function getReliquiaState() {
  return {
    roomIndex,
    score,
    hp: player ? player.hp : 0,
    enemiesAlive: enemies.filter((enemy) => enemy.hp > 0).length,
    projectiles: projectiles.length,
    playerBullets: playerBullets.length,
    gameWon,
    gameState,
    audioStarted: audio ? audio.started : false
  };
};
