const W = 960;
const H = 640;
const ENEMY_CHASER = 0;
const ENEMY_DASHER = 1;
const ENEMY_SHOOTER = 2;
const ENEMY_BOSS = 3;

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
  resetGame();

  const holder = document.getElementById("game-holder");
  holder.addEventListener("pointerdown", () => {
    holder.focus();
    startAudio();
  });
  document.addEventListener("pointerdown", startAudio, { once: true });
  setSoundStatus(false);
}

function draw() {
  updateGame();
  renderGame();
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
    enemies.push(new Enemy(680, 245, 3, 0.86, ENEMY_CHASER));
    enemies.push(new Enemy(480, 470, 3, 0.82, ENEMY_CHASER));
    enemies.push(new Enemy(770, 500, 2, 1.15, ENEMY_DASHER));
    keyItem = new KeyItem(495, 135);
    exitPortal = new ExitPortal(880, 300, 52, 86);
  } else if (index === 1) {
    obstacles.push(new Obstacle(110, 95, 110, 90));
    obstacles.push(new Obstacle(710, 95, 110, 90));
    obstacles.push(new Obstacle(110, 455, 110, 90));
    obstacles.push(new Obstacle(710, 455, 110, 90));
    obstacles.push(new Obstacle(375, 245, 210, 120));
    enemies.push(new Enemy(250, 300, 3, 1.02, ENEMY_CHASER));
    enemies.push(new Enemy(690, 310, 3, 1.10, ENEMY_DASHER));
    enemies.push(new Enemy(480, 520, 4, 0.68, ENEMY_SHOOTER));
    enemies.push(new Enemy(820, 260, 3, 0.74, ENEMY_SHOOTER));
    keyItem = new KeyItem(480, 110);
    exitPortal = new ExitPortal(432, 18, 96, 48);
  } else {
    obstacles.push(new Obstacle(100, 160, 250, 48));
    obstacles.push(new Obstacle(610, 160, 250, 48));
    obstacles.push(new Obstacle(145, 410, 190, 54));
    obstacles.push(new Obstacle(625, 410, 190, 54));
    obstacles.push(new Obstacle(420, 270, 120, 110));
    enemies.push(new Enemy(452, 205, 12, 0.58, ENEMY_BOSS));
    enemies.push(new Enemy(230, 500, 3, 1.18, ENEMY_DASHER));
    enemies.push(new Enemy(740, 500, 4, 0.76, ENEMY_SHOOTER));
    keyItem = new KeyItem(480, 505);
    exitPortal = new ExitPortal(432, 574, 96, 48);
  }
}

function nextRoom() {
  roomIndex++;
  if (roomIndex >= 3) {
    gameWon = true;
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
  if (player.hp <= 0 || gameWon) drawOverlay();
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

function drawHud() {
  noStroke();
  fill(12, 9, 16, 235);
  rect(0, 0, W, 48);
  fill(accentColors[roomIndex], 160);
  rect(0, 45, W, 3);
  fill(248, 237, 223);
  textSize(21);
  textAlign(LEFT, BASELINE);
  text(roomNames[roomIndex], 16, 30);
  textSize(17);
  fill(208, 216, 226);
  text("Nível " + (roomIndex + 1) + "/3", 304, 29);
  text("Pontos " + score, 430, 29);

  for (let i = 0; i < 6; i++) {
    const hx = 730 + i * 30;
    fill(55, 35, 45);
    rect(hx - 2, 11, 26, 24);
    fill(i < player.hp ? color(255, 76, 87) : color(82, 49, 58));
    rect(hx, 14, 22, 17);
    fill(255, 255, 255, i < player.hp ? 50 : 18);
    rect(hx + 3, 16, 7, 4);
  }

  fill(255, 209, 102);
  textSize(15);
  text("Tiro infinito", 620, 29);

  fill(0, 0, 0, 160);
  rect(0, H - 38, W, 38);
  fill(255, 200, 87);
  textSize(18);
  text(message, 16, H - 14);
  fill(162, 174, 190);
  textSize(13);
  text("WASD/Setas mover | Espaço atirar | F corte melee | R reiniciar", 540, H - 14);
}

function drawOverlay() {
  fill(0, 0, 0, 165);
  rect(0, 0, W, H);
  fill(12, 9, 16, 230);
  rect(W / 2 - 270, H / 2 - 105, 540, 190);
  stroke(gameWon ? color(255, 200, 87) : color(255, 92, 92));
  strokeWeight(4);
  noFill();
  rect(W / 2 - 270, H / 2 - 105, 540, 190);
  strokeWeight(1);
  textAlign(CENTER, BASELINE);
  fill(255, 200, 87);
  textSize(46);
  text(gameWon ? "Relíquia recuperada!" : "Fim de jogo", W / 2, H / 2 - 20);
  fill(248, 237, 223);
  textSize(24);
  text("Pressione R para jogar novamente.", W / 2, H / 2 + 28);
  textAlign(LEFT, BASELINE);
}

function keyPressed() {
  startAudio();
  if (key === "w" || key === "W" || keyCode === UP_ARROW) up = true;
  if (key === "s" || key === "S" || keyCode === DOWN_ARROW) down = true;
  if (key === "a" || key === "A" || keyCode === LEFT_ARROW) left = true;
  if (key === "d" || key === "D" || keyCode === RIGHT_ARROW) right = true;
  if (key === " ") attacking = true;
  if ((key === "f" || key === "F") && player) player.attack();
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
    this.speed = 3.2;
    this.hp = 6;
    this.inv = 0;
    this.attackTimer = 0;
    this.gunCooldown = 0;
    this.gunFlash = 0;
    this.faceX = 1;
    this.faceY = 0;
  }

  update() {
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

    if (attacking && this.gunCooldown <= 0) this.shootPistol();
    if (this.attackTimer > 0) this.attackTimer--;
    if (this.gunCooldown > 0) this.gunCooldown--;
    if (this.gunFlash > 0) this.gunFlash--;
    if (this.inv > 0) this.inv--;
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
    this.gunCooldown = 11;
    this.gunFlash = 7;
    shake = Math.max(shake, 2);
    const sx = this.x + this.w / 2 + dirX * 26;
    const sy = this.y + this.h / 2 + dirY * 26;
    playerBullets.push(new PlayerBullet(sx, sy, dirX * 7.4, dirY * 7.4, dirX, dirY));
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
    audioStarted: audio ? audio.started : false
  };
};
