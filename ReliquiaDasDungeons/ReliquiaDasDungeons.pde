import javax.sound.sampled.*;

final int W = 960;
final int H = 640;
final int ENEMY_CHASER = 0;
final int ENEMY_DASHER = 1;
final int ENEMY_SHOOTER = 2;
final int ENEMY_BOSS = 3;

ArrayList<Obstacle> obstacles;
ArrayList<Enemy> enemies;
ArrayList<Particle> particles;
ArrayList<Projectile> projectiles;
ArrayList<PlayerBullet> playerBullets;
Player player;
KeyItem keyItem;
ExitPortal exitPortal;
AudioEngine audio;

int roomIndex = 0;
int score = 0;
int shake = 0;
boolean keyTaken = false;
boolean gameWon = false;
String message = "Derrote os monstros e encontre a chave.";

boolean up, down, left, right, attacking;

String[] roomNames = {
  "Biblioteca Perdida",
  "Cripta Rubra",
  "Sala do Guardiao"
};

color[] floorColors = {
  color(49, 77, 55),
  color(68, 49, 67),
  color(38, 63, 85)
};

color[] wallColors = {
  color(23, 51, 34),
  color(43, 23, 48),
  color(20, 36, 51)
};

color[] accentColors = {
  color(104, 176, 113),
  color(209, 95, 184),
  color(98, 215, 255)
};

color[] enemyColors = {
  color(214, 79, 112),
  color(255, 132, 79),
  color(200, 117, 255)
};

void setup() {
  size(960, 640);
  noSmooth();
  textFont(createFont("Arial", 20));
  audio = new AudioEngine();
  audio.startMusic();
  resetGame();
}

void draw() {
  updateGame();
  renderGame();
}

void resetGame() {
  roomIndex = 0;
  score = 0;
  shake = 0;
  gameWon = false;
  keyTaken = false;
  message = "Derrote os monstros e encontre a chave.";
  player = new Player(92, 318);
  particles = new ArrayList<Particle>();
  projectiles = new ArrayList<Projectile>();
  playerBullets = new ArrayList<PlayerBullet>();
  loadRoom(0);
}

void loadRoom(int index) {
  obstacles = new ArrayList<Obstacle>();
  enemies = new ArrayList<Enemy>();
  particles = new ArrayList<Particle>();
  projectiles = new ArrayList<Projectile>();
  playerBullets = new ArrayList<PlayerBullet>();
  keyTaken = false;

  if (index == 0) {
    obstacles.add(new Obstacle(180, 130, 120, 48));
    obstacles.add(new Obstacle(610, 120, 150, 48));
    obstacles.add(new Obstacle(390, 290, 170, 58));
    obstacles.add(new Obstacle(160, 440, 120, 48));
    obstacles.add(new Obstacle(640, 440, 120, 48));
    enemies.add(new Enemy(680, 245, 3, 0.86, ENEMY_CHASER));
    enemies.add(new Enemy(480, 470, 3, 0.82, ENEMY_CHASER));
    enemies.add(new Enemy(770, 500, 2, 1.15, ENEMY_DASHER));
    keyItem = new KeyItem(495, 135);
    exitPortal = new ExitPortal(880, 300, 52, 86);
  } else if (index == 1) {
    obstacles.add(new Obstacle(110, 95, 110, 90));
    obstacles.add(new Obstacle(710, 95, 110, 90));
    obstacles.add(new Obstacle(110, 455, 110, 90));
    obstacles.add(new Obstacle(710, 455, 110, 90));
    obstacles.add(new Obstacle(375, 245, 210, 120));
    enemies.add(new Enemy(250, 300, 3, 1.02, ENEMY_CHASER));
    enemies.add(new Enemy(690, 310, 3, 1.10, ENEMY_DASHER));
    enemies.add(new Enemy(480, 520, 4, 0.68, ENEMY_SHOOTER));
    enemies.add(new Enemy(820, 260, 3, 0.74, ENEMY_SHOOTER));
    keyItem = new KeyItem(480, 110);
    exitPortal = new ExitPortal(432, 18, 96, 48);
  } else {
    obstacles.add(new Obstacle(100, 160, 250, 48));
    obstacles.add(new Obstacle(610, 160, 250, 48));
    obstacles.add(new Obstacle(145, 410, 190, 54));
    obstacles.add(new Obstacle(625, 410, 190, 54));
    obstacles.add(new Obstacle(420, 270, 120, 110));
    enemies.add(new Enemy(452, 205, 12, 0.58, ENEMY_BOSS));
    enemies.add(new Enemy(230, 500, 3, 1.18, ENEMY_DASHER));
    enemies.add(new Enemy(740, 500, 4, 0.76, ENEMY_SHOOTER));
    keyItem = new KeyItem(480, 505);
    exitPortal = new ExitPortal(432, 574, 96, 48);
  }
}

void nextRoom() {
  roomIndex++;
  if (roomIndex >= 3) {
    gameWon = true;
    message = "Vitoria! A reliquia foi recuperada.";
    playWinSound();
    return;
  }

  if (roomIndex == 2) {
    player.x = 480;
    player.y = 70;
  } else {
    player.x = 80;
    player.y = 320;
  }
  player.hp = min(6, player.hp + 1);
  loadRoom(roomIndex);
  player.pistolAmmo = 3;
  player.gunCooldown = 0;
  message = roomNames[roomIndex] + ": procure a chave.";
  playKeySound();
}

void updateGame() {
  if (gameWon) return;

  if (player.hp <= 0) {
    message = "Fim de jogo. Pressione R para reiniciar.";
    return;
  }

  player.update();
  for (Enemy enemy : enemies) {
    enemy.update();
  }

  for (int i = projectiles.size() - 1; i >= 0; i--) {
    Projectile shot = projectiles.get(i);
    shot.update();
    if (!shot.alive) projectiles.remove(i);
  }

  for (int i = playerBullets.size() - 1; i >= 0; i--) {
    PlayerBullet bullet = playerBullets.get(i);
    bullet.update();
    if (!bullet.alive) playerBullets.remove(i);
  }

  for (int i = particles.size() - 1; i >= 0; i--) {
    Particle p = particles.get(i);
    p.update();
    if (p.life <= 0) particles.remove(i);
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

boolean allEnemiesDefeated() {
  for (Enemy enemy : enemies) {
    if (enemy.hp > 0) return false;
  }
  return true;
}

boolean blocked(float x, float y, float w, float h) {
  if (x < 46 || y < 46 || x + w > W - 46 || y + h > H - 46) return true;
  for (Obstacle obstacle : obstacles) {
    if (rectsHit(x, y, w, h, obstacle.x, obstacle.y, obstacle.w, obstacle.h)) return true;
  }
  return false;
}

boolean rectsHit(float ax, float ay, float aw, float ah, float bx, float by, float bw, float bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

void damagePlayer() {
  if (player == null || player.inv > 0 || player.hp <= 0 || gameWon) return;
  player.hp--;
  player.inv = 58;
  shake = 12;
  burst(player.x + player.w / 2, player.y + player.h / 2, color(255, 76, 87));
  message = player.hp > 0 ? "Cuidado! Voce sofreu dano." : "Fim de jogo. Pressione R para reiniciar.";
  playHitSound();
}

void damageEnemy(Enemy enemy, int amount, float dirX, float dirY, int hitScore) {
  if (enemy == null || enemy.hp <= 0) return;
  enemy.hp = max(0, enemy.hp - amount);
  enemy.hurt = 12;
  enemy.knockback(dirX * (12 + amount * 4), dirY * (12 + amount * 4));
  score += enemy.hp <= 0 ? 100 : hitScore;
  burst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, enemy.hp <= 0 ? color(255, 209, 102) : enemy.bodyColor());
  if (enemy.hp <= 0) {
    shake = max(shake, enemy.boss ? 15 : 8);
  } else {
    shake = max(shake, 4 + amount * 2);
  }
  playHitSound();
}

void burst(float x, float y, color c) {
  for (int i = 0; i < 10; i++) {
    particles.add(new Particle(x, y, cos(i) * random(1, 3), sin(i * 2.1) * random(1, 3), c));
  }
}

void playBeep() {
  if (audio != null) {
    audio.playTone(760, 80, 0.78);
    audio.playTone(1140, 55, 0.54);
  }
}

void playHitSound() {
  if (audio != null) {
    audio.playTone(150, 125, 0.86);
    audio.playTone(88, 95, 0.62);
  }
}

void playShootSound() {
  if (audio != null) {
    audio.playTone(360, 52, 0.32);
  }
}

void playKeySound() {
  if (audio != null) {
    audio.playTone(660, 90, 0.62);
    audio.playTone(990, 110, 0.58);
    audio.playTone(1320, 140, 0.50);
  }
}

void playWinSound() {
  if (audio != null) {
    audio.playTone(523, 120, 0.62);
    audio.playTone(659, 130, 0.62);
    audio.playTone(784, 150, 0.62);
    audio.playTone(1046, 260, 0.58);
  }
}

void renderGame() {
  pushMatrix();
  if (shake > 0) translate(random(-shake, shake), random(-shake, shake));
  drawRoom();
  exitPortal.draw();
  if (!keyTaken && allEnemiesDefeated()) keyItem.draw();
  for (Enemy enemy : enemies) enemy.draw();
  for (PlayerBullet bullet : playerBullets) bullet.draw();
  for (Projectile shot : projectiles) shot.draw();
  player.draw();
  for (Particle p : particles) p.draw();
  popMatrix();

  drawHud();
  if (player.hp <= 0 || gameWon) drawOverlay();
}

void drawSoftShadow(float x, float y, float w, float h) {
  noStroke();
  fill(0, 0, 0, 65);
  ellipse(x, y, w, h);
}

void drawRoomTorch(float x, float y) {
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

void drawRoom() {
  background(wallColors[roomIndex]);

  noStroke();
  for (int i = 0; i < 8; i++) {
    fill(0, 0, 0, 18);
    rect(46 - i * 2, 46 - i * 2, W - 92 + i * 4, H - 92 + i * 4);
  }

  fill(floorColors[roomIndex]);
  noStroke();
  rect(46, 46, W - 92, H - 92);

  stroke(255, 255, 255, 16);
  for (int ty = 46; ty < H - 46; ty += 40) {
    for (int tx = 46; tx < W - 46; tx += 40) {
      noFill();
      rect(tx, ty, 40, 40);
      if ((tx + ty + roomIndex * 40) % 120 == 0) {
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

  for (Obstacle obstacle : obstacles) obstacle.draw();
}

void drawHud() {
  noStroke();
  fill(12, 9, 16, 235);
  rect(0, 0, W, 48);
  fill(accentColors[roomIndex], 160);
  rect(0, 45, W, 3);
  fill(248, 237, 223);
  textSize(21);
  text(roomNames[roomIndex], 16, 30);
  textSize(17);
  fill(208, 216, 226);
  text("Nivel " + (roomIndex + 1) + "/3", 304, 29);
  text("Pontos " + score, 430, 29);

  for (int i = 0; i < 6; i++) {
    int hx = 730 + i * 30;
    fill(55, 35, 45);
    rect(hx - 2, 11, 26, 24);
    fill(i < player.hp ? color(255, 76, 87) : color(82, 49, 58));
    rect(hx, 14, 22, 17);
    fill(255, 255, 255, i < player.hp ? 50 : 18);
    rect(hx + 3, 16, 7, 4);
  }

  fill(255, 209, 102);
  textSize(15);
  text("Balas", 620, 29);
  for (int i = 0; i < 3; i++) {
    int bx = 672 + i * 18;
    fill(i < player.pistolAmmo ? color(255, 209, 102) : color(75, 59, 44));
    rect(bx, 14, 10, 19);
    fill(255, 255, 255, i < player.pistolAmmo ? 75 : 18);
    rect(bx + 2, 16, 3, 5);
  }

  fill(0, 0, 0, 160);
  rect(0, H - 38, W, 38);
  fill(255, 200, 87);
  textSize(18);
  text(message, 16, H - 14);
  fill(162, 174, 190);
  textSize(13);
  text("WASD/Setas mover | Espaco espada | F pistola | R reiniciar", 555, H - 14);
}

void drawOverlay() {
  fill(0, 0, 0, 165);
  rect(0, 0, W, H);
  fill(12, 9, 16, 230);
  rect(W / 2 - 270, H / 2 - 105, 540, 190);
  stroke(gameWon ? color(255, 200, 87) : color(255, 92, 92));
  strokeWeight(4);
  noFill();
  rect(W / 2 - 270, H / 2 - 105, 540, 190);
  strokeWeight(1);
  textAlign(CENTER);
  fill(255, 200, 87);
  textSize(46);
  text(gameWon ? "Reliquia recuperada!" : "Fim de jogo", W / 2, H / 2 - 20);
  fill(248, 237, 223);
  textSize(24);
  text("Pressione R para jogar novamente.", W / 2, H / 2 + 28);
  textAlign(LEFT);
}

void keyPressed() {
  if (key == 'w' || key == 'W' || keyCode == UP) up = true;
  if (key == 's' || key == 'S' || keyCode == DOWN) down = true;
  if (key == 'a' || key == 'A' || keyCode == LEFT) left = true;
  if (key == 'd' || key == 'D' || keyCode == RIGHT) right = true;
  if (key == ' ') attacking = true;
  if (key == 'f' || key == 'F') player.shootPistol();
  if (key == 'r' || key == 'R') resetGame();
}

void keyReleased() {
  if (key == 'w' || key == 'W' || keyCode == UP) up = false;
  if (key == 's' || key == 'S' || keyCode == DOWN) down = false;
  if (key == 'a' || key == 'A' || keyCode == LEFT) left = false;
  if (key == 'd' || key == 'D' || keyCode == RIGHT) right = false;
  if (key == ' ') attacking = false;
}

class Player {
  float x, y, w = 30, h = 34;
  float speed = 3.2;
  int hp = 6;
  int inv = 0;
  int attackTimer = 0;
  int gunCooldown = 0;
  int gunFlash = 0;
  int pistolAmmo = 3;
  float faceX = 1;
  float faceY = 0;

  Player(float px, float py) {
    x = px;
    y = py;
  }

  void update() {
    float dx = 0;
    float dy = 0;
    if (left) dx -= speed;
    if (right) dx += speed;
    if (up) dy -= speed;
    if (down) dy += speed;

    if (dx != 0 || dy != 0) {
      float len = sqrt(dx * dx + dy * dy);
      dx = dx / len * speed;
      dy = dy / len * speed;
      faceX = dx == 0 ? 0 : (dx > 0 ? 1 : -1);
      faceY = dy == 0 ? 0 : (dy > 0 ? 1 : -1);
      move(dx, dy);
    }

    if (attacking && attackTimer <= 0) attack();
    if (attackTimer > 0) attackTimer--;
    if (gunCooldown > 0) gunCooldown--;
    if (gunFlash > 0) gunFlash--;
    if (inv > 0) inv--;
  }

  void move(float dx, float dy) {
    x += dx;
    if (blocked(x, y, w, h)) x -= dx;
    y += dy;
    if (blocked(x, y, w, h)) y -= dy;
  }

  void attack() {
    attackTimer = 18;
    shake = max(shake, 3);
    playBeep();
    float dirX = faceX;
    float dirY = faceY;
    if (dirX == 0 && dirY == 0) dirX = 1;
    float len = max(1, sqrt(dirX * dirX + dirY * dirY));
    dirX /= len;
    dirY /= len;

    for (Enemy enemy : enemies) {
      if (enemy.hp > 0 && swordHits(enemy, dirX, dirY)) {
        damageEnemy(enemy, 1, dirX, dirY, 20);
      }
    }
  }

  boolean swordHits(Enemy enemy, float dirX, float dirY) {
    float startX = x + w / 2;
    float startY = y + h / 2;
    float targetX = enemy.x + enemy.w / 2;
    float targetY = enemy.y + enemy.h / 2;
    float tx = targetX - startX;
    float ty = targetY - startY;
    float forward = tx * dirX + ty * dirY;
    float side = abs(tx * -dirY + ty * dirX);
    float enemyRadius = max(enemy.w, enemy.h) * 0.56;
    float reach = 70 + enemyRadius;
    float width = 22 + enemyRadius;
    return forward > 2 && forward < reach && side < width;
  }

  void shootPistol() {
    if (hp <= 0 || gameWon || gunCooldown > 0) return;
    if (pistolAmmo <= 0) {
      message = "Sem balas. Avance de nivel para recarregar.";
      playBeep();
      return;
    }
    float dirX = faceX;
    float dirY = faceY;
    if (dirX == 0 && dirY == 0) dirX = 1;
    float len = max(1, sqrt(dirX * dirX + dirY * dirY));
    dirX /= len;
    dirY /= len;
    pistolAmmo--;
    gunCooldown = 18;
    gunFlash = 9;
    shake = max(shake, 3);
    float sx = x + w / 2 + dirX * 26;
    float sy = y + h / 2 + dirY * 26;
    playerBullets.add(new PlayerBullet(sx, sy, dirX * 7.4, dirY * 7.4, dirX, dirY));
    playShootSound();
  }

  boolean intersects(float ox, float oy, float ow, float oh) {
    return rectsHit(x, y, w, h, ox, oy, ow, oh);
  }

  void draw() {
    if (inv > 0 && (inv / 5) % 2 == 0) return;

    float bob = (up || down || left || right) ? sin(frameCount * 0.28) * 2.0 : sin(frameCount * 0.08) * 0.7;
    pushMatrix();
    translate(0, bob);

    noStroke();
    drawSoftShadow(x + w / 2, y + h + 4, 36, 13);

    fill(30, 54, 41);
    rect(x + 3, y + 18, w - 6, h - 11);
    fill(55, 117, 72);
    rect(x + 2, y + 13, w - 4, 18);
    fill(89, 196, 93);
    rect(x + 5, y + 15, w - 10, 7);
    fill(37, 69, 49);
    rect(x + 7, y + 31, 7, 8);
    rect(x + 17, y + 31, 7, 8);

    fill(70, 42, 35);
    rect(x + 5, y + 2, w - 10, 8);
    fill(245, 207, 155);
    rect(x + 6, y, w - 12, 16);
    fill(255, 229, 179);
    rect(x + 9, y + 3, w - 18, 5);
    fill(32);
    rect(x + 7, y + 5, 5, 5);
    rect(x + 18, y + 5, 5, 5);
    fill(255, 255, 255, 55);
    rect(x + 8, y + 6, 2, 2);
    rect(x + 19, y + 6, 2, 2);

    float gunDirX = faceX;
    float gunDirY = faceY;
    if (gunDirX == 0 && gunDirY == 0) gunDirX = 1;
    float gunLen = max(1, sqrt(gunDirX * gunDirX + gunDirY * gunDirY));
    gunDirX /= gunLen;
    gunDirY /= gunLen;
    pushMatrix();
    translate(x + w / 2 + gunDirX * 9, y + h / 2 + 5 + gunDirY * 9);
    rotate(atan2(gunDirY, gunDirX));
    fill(28, 35, 44);
    rect(0, -4, 19, 8);
    fill(118, 143, 165);
    rect(3, -2, 14, 3);
    fill(32, 22, 18);
    rect(-3, 1, 7, 9);
    if (gunFlash > 0) {
      fill(255, 209, 102, 180 + gunFlash * 7);
      triangle(18, 0, 35 + gunFlash * 2, -9, 35 + gunFlash * 2, 9);
      fill(255, 255, 255, 140);
      rect(18, -2, 12 + gunFlash * 2, 4);
    }
    popMatrix();

    if (attackTimer > 0) {
      float dirX = faceX;
      float dirY = faceY;
      if (dirX == 0 && dirY == 0) dirX = 1;
      float dirLen = max(1, sqrt(dirX * dirX + dirY * dirY));
      dirX /= dirLen;
      dirY /= dirLen;
      float slashPower = attackTimer / 18.0;
      float angle = atan2(dirY, dirX);
      pushMatrix();
      translate(x + w / 2 + dirX * 25, y + h / 2 + dirY * 25);
      rotate(angle);
      stroke(120, 224, 255, 80 + slashPower * 140);
      strokeWeight(10);
      line(-22, 0, 44, 0);
      noFill();
      stroke(114, 224, 255, 150);
      strokeWeight(4);
      arc(16, 0, 62, 48, -PI / 2.8, PI / 2.8);
      stroke(248, 237, 223);
      strokeWeight(4);
      line(-16, 0, 36, 0);
      strokeWeight(1);
      noStroke();
      fill(248, 237, 223);
      rect(-8, -5, 34, 9);
      fill(114, 224, 255);
      rect(34, -3, 10, 6);
      popMatrix();
    }
    popMatrix();
  }
}

class Enemy {
  float x, y, w, h, speed;
  int hp;
  int maxHp;
  int hurt = 0;
  int type;
  int shootCooldown;
  int dashCooldown;
  int dashTimer = 0;
  float dashX = 0;
  float dashY = 0;
  boolean boss;

  Enemy(float px, float py, int php, float pspeed, boolean pboss) {
    this(px, py, php, pspeed, pboss ? ENEMY_BOSS : ENEMY_CHASER);
  }

  Enemy(float px, float py, int php, float pspeed, int ptype) {
    x = px;
    y = py;
    hp = php;
    maxHp = php;
    speed = pspeed;
    type = ptype;
    boss = type == ENEMY_BOSS;
    w = boss ? 64 : (type == ENEMY_SHOOTER ? 38 : 34);
    h = boss ? 64 : (type == ENEMY_SHOOTER ? 38 : 34);
    shootCooldown = int(random(45, 115));
    dashCooldown = int(random(35, 95));
  }

  void update() {
    if (hp <= 0) return;

    float cx = x + w / 2;
    float cy = y + h / 2;
    float px = player.x + player.w / 2;
    float py = player.y + player.h / 2;
    float distanceToPlayer = max(1, dist(cx, cy, px, py));
    float ux = (px - cx) / distanceToPlayer;
    float uy = (py - cy) / distanceToPlayer;

    if (type == ENEMY_DASHER) {
      updateDasher(ux, uy, distanceToPlayer);
    } else if (type == ENEMY_SHOOTER) {
      updateShooter(ux, uy, distanceToPlayer);
    } else if (type == ENEMY_BOSS) {
      updateBoss(ux, uy, distanceToPlayer);
    } else {
      moveEnemy(ux * speed, uy * speed);
    }

    if (hurt > 0) hurt--;

    if (rectsHit(player.x, player.y, player.w, player.h, x, y, w, h)) {
      damagePlayer();
    }
  }

  void updateDasher(float ux, float uy, float distanceToPlayer) {
    if (dashTimer > 0) {
      moveEnemy(dashX, dashY);
      dashTimer--;
      return;
    }
    dashCooldown--;
    if (dashCooldown <= 0 && distanceToPlayer < 390) {
      dashX = ux * 4.4;
      dashY = uy * 4.4;
      dashTimer = 16;
      dashCooldown = int(random(88, 128));
      burst(x + w / 2, y + h / 2, color(255, 132, 79));
      return;
    }
    float strafe = sin(frameCount * 0.08 + x) * 0.45;
    moveEnemy(ux * speed * 0.76 + -uy * strafe, uy * speed * 0.76 + ux * strafe);
  }

  void updateShooter(float ux, float uy, float distanceToPlayer) {
    float strafe = sin(frameCount * 0.045 + x * 0.2) * 0.62;
    float keepAway = distanceToPlayer < 190 ? -0.95 : (distanceToPlayer > 300 ? 0.58 : 0);
    moveEnemy(ux * speed * keepAway + -uy * strafe, uy * speed * keepAway + ux * strafe);
    shootCooldown--;
    if (shootCooldown <= 0 && distanceToPlayer < 560) {
      fireAtPlayer(3.25, 7, color(255, 132, 79), 145);
      shootCooldown = int(random(92, 138));
    }
  }

  void updateBoss(float ux, float uy, float distanceToPlayer) {
    float orbit = sin(frameCount * 0.035) * 0.75;
    moveEnemy(ux * speed * 0.42 + -uy * orbit, uy * speed * 0.42 + ux * orbit);
    shootCooldown--;
    if (shootCooldown <= 0) {
      fireSpread(atan2(uy, ux), hp <= maxHp / 2 ? 5 : 3);
      if (hp <= maxHp / 2) fireRing(8);
      shootCooldown = hp <= maxHp / 2 ? 72 : 92;
      shake = max(shake, 4);
      playShootSound();
    }
  }

  void fireAtPlayer(float shotSpeed, float shotSize, color shotColor, int shotLife) {
    float cx = x + w / 2;
    float cy = y + h / 2;
    float px = player.x + player.w / 2;
    float py = player.y + player.h / 2;
    float d = max(1, dist(cx, cy, px, py));
    float ux = (px - cx) / d;
    float uy = (py - cy) / d;
    projectiles.add(new Projectile(cx, cy, ux * shotSpeed, uy * shotSpeed, shotSize, shotColor, shotLife));
    playShootSound();
  }

  void fireSpread(float angle, int count) {
    float start = -0.28 * (count - 1);
    for (int i = 0; i < count; i++) {
      float a = angle + start + i * 0.56;
      projectiles.add(new Projectile(x + w / 2, y + h / 2, cos(a) * 3.05, sin(a) * 3.05, 8, color(255, 92, 92), 170));
    }
  }

  void fireRing(int count) {
    for (int i = 0; i < count; i++) {
      float a = TWO_PI * i / count + frameCount * 0.025;
      projectiles.add(new Projectile(x + w / 2, y + h / 2, cos(a) * 2.2, sin(a) * 2.2, 6, accentColors[roomIndex], 150));
    }
  }

  void moveEnemy(float dx, float dy) {
    x += dx;
    if (blocked(x, y, w, h)) x -= dx;
    y += dy;
    if (blocked(x, y, w, h)) y -= dy;
  }

  void knockback(float dx, float dy) {
    float oldX = x;
    float oldY = y;
    x += dx;
    if (blocked(x, y, w, h)) x = oldX;
    y += dy;
    if (blocked(x, y, w, h)) y = oldY;
  }

  color bodyColor() {
    if (hurt > 0) return color(255);
    if (type == ENEMY_DASHER) return color(255, 132, 79);
    if (type == ENEMY_SHOOTER) return color(102, 215, 255);
    if (type == ENEMY_BOSS) return enemyColors[roomIndex];
    return enemyColors[roomIndex];
  }

  void draw() {
    if (hp <= 0) return;

    float wobble = sin(frameCount * 0.16 + x * 0.04) * (boss ? 1.4 : 2.2);
    pushMatrix();
    translate(0, wobble);

    noStroke();
    drawSoftShadow(x + w / 2, y + h + 4, w + 14, 14);

    color body = bodyColor();
    fill(body);
    rect(x + 3, y + 12, w - 6, h - 8);
    fill(red(body) * 0.62, green(body) * 0.62, blue(body) * 0.62);
    rect(x + 5, y + h - 8, w - 10, 8);
    fill(min(255, red(body) + 35), min(255, green(body) + 35), min(255, blue(body) + 35));
    rect(x + 7, y + 14, w - 14, 7);

    fill(36, 19, 32);
    rect(x + 6, y + 21, w - 12, boss ? 12 : 8);
    fill(255, 241, 166);
    rect(x + 6, y + 3, w - 12, 15);
    fill(255, 255, 255, 55);
    rect(x + 9, y + 5, w - 18, 4);
    fill(29, 20, 32);
    rect(x + w * 0.28, y + 9, boss ? 7 : 5, boss ? 7 : 5);
    rect(x + w * 0.62, y + 9, boss ? 7 : 5, boss ? 7 : 5);

    if (type == ENEMY_DASHER) {
      fill(255, 241, 166);
      triangle(x + 4, y + 16, x - 8, y + 23, x + 4, y + 30);
      triangle(x + w - 4, y + 16, x + w + 8, y + 23, x + w - 4, y + 30);
      fill(255, 132, 79, 70);
      rect(x - 10, y + 22, 9, 6);
    }

    if (type == ENEMY_SHOOTER) {
      fill(255, 246, 168);
      ellipse(x + w / 2, y + h / 2 + 4, 12 + sin(frameCount * 0.16) * 3, 12 + sin(frameCount * 0.16) * 3);
      stroke(102, 215, 255, 150);
      strokeWeight(2);
      line(x + w / 2, y + 16, x + w / 2, y - 8);
      strokeWeight(1);
      noStroke();
    }

    if (boss) {
      fill(255, 241, 166);
      triangle(x + 8, y + 3, x + 18, y - 15, x + 28, y + 3);
      triangle(x + w - 28, y + 3, x + w - 18, y - 15, x + w - 8, y + 3);
      fill(accentColors[roomIndex]);
      rect(x + 10, y - 10, w - 20, 8);
      fill(255, 255, 255, 60);
      rect(x + 14, y - 8, w - 28, 3);
      stroke(255, 92, 92, 70 + sin(frameCount * 0.18) * 30);
      strokeWeight(4);
      noFill();
      ellipse(x + w / 2, y + h / 2, w + 22, h + 22);
      strokeWeight(1);
      noStroke();
    }

    fill(20, 14, 22, 190);
    rect(x, y - 18, w, 6);
    fill(boss ? color(255, 92, 92) : color(255, 209, 102));
    rect(x, y - 18, w * max(0, hp) / float(maxHp), 6);
    fill(255, 255, 255, 45);
    rect(x, y - 18, w * max(0, hp) / float(maxHp), 2);
    popMatrix();
  }
}

class Obstacle {
  float x, y, w, h;

  Obstacle(float px, float py, float pw, float ph) {
    x = px;
    y = py;
    w = pw;
    h = ph;
  }

  void draw() {
    noStroke();
    drawSoftShadow(x + w / 2, y + h + 5, w, 14);
    fill(35, 29, 36);
    rect(x + 4, y + 8, w, h);
    fill(73, 59, 68);
    rect(x, y, w, h);
    fill(99, 82, 91);
    rect(x + 5, y + 5, w - 10, 11);
    fill(accentColors[roomIndex]);
    rect(x + 8, y + 8, w - 16, 8);
    fill(255, 255, 255, 35);
    rect(x + 11, y + 10, w / 3, 3);
    fill(0, 0, 0, 82);
    rect(x, y + h - 10, w, 10);
    stroke(0, 0, 0, 70);
    noFill();
    rect(x, y, w, h);
    noStroke();
  }
}

class KeyItem {
  float x, y;

  KeyItem(float px, float py) {
    x = px;
    y = py;
  }

  void draw() {
    noStroke();
    float pulse = sin(frameCount * 0.12) * 4;
    drawSoftShadow(x, y + 18, 38, 9);
    stroke(255, 246, 168, 125);
    strokeWeight(7);
    noFill();
    ellipse(x, y, 33 + pulse, 33 + pulse);
    stroke(255, 209, 102, 90);
    strokeWeight(3);
    ellipse(x, y, 47 + pulse * 1.4, 47 + pulse * 1.4);
    strokeWeight(1);
    noStroke();
    fill(255, 209, 102);
    rect(x - 5, y - 15, 10, 28);
    rect(x, y + 5, 18, 8);
    fill(255, 247, 178);
    rect(x - 2, y - 12, 4, 19);
    rect(x + 2, y + 7, 10, 3);
    noFill();
    stroke(255);
    strokeWeight(3);
    ellipse(x, y - 6, 22, 22);
    strokeWeight(1);
  }
}

class ExitPortal {
  float x, y, w, h;

  ExitPortal(float px, float py, float pw, float ph) {
    x = px;
    y = py;
    w = pw;
    h = ph;
  }

  void draw() {
    noStroke();
    drawSoftShadow(x + w / 2, y + h + 6, w + 18, 16);
    fill(20, 16, 26);
    rect(x - 5, y + 8, w + 10, h);
    fill(keyTaken ? accentColors[roomIndex] : color(27, 22, 32));
    rect(x, y, w, h);
    if (keyTaken) {
      float pulse = sin(frameCount * 0.14) * 5;
      for (int i = 0; i < 4; i++) {
        stroke(accentColors[roomIndex], 85 - i * 12);
        strokeWeight(5 + i * 4);
        noFill();
        rect(x + 8 - i * 2 - pulse / 2, y + 8 - i * 2 - pulse / 2, w - 16 + i * 4 + pulse, h - 16 + i * 4 + pulse);
      }
      noStroke();
      fill(255, 255, 255, 70 + pulse * 5);
      rect(x + w / 2 - 3, y + 10, 6, h - 20);
      rect(x + 12, y + h / 2 - 3, w - 24, 6);
      fill(255, 246, 168, 55);
      ellipse(x + w / 2, y + h / 2, w + 18 + pulse, h + 18 + pulse);
    }
    noFill();
    stroke(keyTaken ? color(255, 246, 168) : color(100, 85, 108));
    strokeWeight(4);
    rect(x + 6, y + 6, w - 12, h - 12);
    strokeWeight(1);
  }
}

class PlayerBullet {
  float x, y, vx, vy, dirX, dirY;
  float r = 5;
  int life = 85;
  boolean alive = true;

  PlayerBullet(float px, float py, float pvx, float pvy, float pdx, float pdy) {
    x = px;
    y = py;
    vx = pvx;
    vy = pvy;
    dirX = pdx;
    dirY = pdy;
  }

  void update() {
    if (!alive) return;
    x += vx;
    y += vy;
    life--;

    if (life <= 0 || blocked(x - r, y - r, r * 2, r * 2)) {
      alive = false;
      burst(x, y, color(255, 209, 102));
      return;
    }

    for (Enemy enemy : enemies) {
      if (enemy.hp > 0 && rectsHit(enemy.x, enemy.y, enemy.w, enemy.h, x - r, y - r, r * 2, r * 2)) {
        alive = false;
        damageEnemy(enemy, 2, dirX, dirY, 40);
        burst(x, y, color(255, 246, 168));
        return;
      }
    }
  }

  void draw() {
    if (!alive) return;
    float angle = atan2(vy, vx);
    pushMatrix();
    translate(x, y);
    rotate(angle);
    noStroke();
    fill(255, 209, 102, 75);
    ellipse(-8, 0, 28, 16);
    fill(255, 246, 168);
    rect(-8, -3, 18, 6);
    fill(255, 255, 255, 155);
    rect(2, -2, 8, 4);
    popMatrix();
  }
}

class Projectile {
  float x, y, vx, vy, r;
  int life;
  color c;
  boolean alive = true;

  Projectile(float px, float py, float pvx, float pvy, float pr, color pc, int plife) {
    x = px;
    y = py;
    vx = pvx;
    vy = pvy;
    r = pr;
    c = pc;
    life = plife;
  }

  void update() {
    if (!alive) return;
    x += vx;
    y += vy;
    life--;

    if (life <= 0 || blocked(x - r, y - r, r * 2, r * 2)) {
      alive = false;
      burst(x, y, c);
      return;
    }

    if (rectsHit(player.x, player.y, player.w, player.h, x - r, y - r, r * 2, r * 2)) {
      alive = false;
      burst(x, y, color(255, 76, 87));
      damagePlayer();
    }
  }

  void draw() {
    if (!alive) return;
    noStroke();
    fill(c, 65);
    ellipse(x, y, r * 4.2, r * 4.2);
    fill(c);
    ellipse(x, y, r * 2, r * 2);
    fill(255, 255, 255, 135);
    ellipse(x - r * 0.3, y - r * 0.3, r * 0.75, r * 0.75);
  }
}

class Particle {
  float x, y, vx, vy;
  int life = 24;
  color c;

  Particle(float px, float py, float pvx, float pvy, color pc) {
    x = px;
    y = py;
    vx = pvx;
    vy = pvy;
    c = pc;
  }

  void update() {
    x += vx;
    y += vy;
    life--;
  }

  void draw() {
    noStroke();
    float a = map(life, 0, 24, 0, 255);
    fill(c, a);
    rect(x, y, 6, 6);
    fill(255, 255, 255, a * 0.45);
    rect(x + 1, y + 1, 2, 2);
  }
}


class AudioEngine {
  final float sampleRate = 44100;
  boolean musicRunning = false;

  void startMusic() {
    if (musicRunning) return;
    musicRunning = true;
    Thread musicThread = new Thread(new Runnable() {
      public void run() {
        playMusicLoop();
      }
    });
    musicThread.setDaemon(true);
    musicThread.start();
  }

  void playTone(final float freq, final int ms, final double volume) {
    Thread toneThread = new Thread(new Runnable() {
      public void run() {
        writeTone(freq, ms, volume, true);
      }
    });
    toneThread.setDaemon(true);
    toneThread.start();
  }

  void playMusicLoop() {
    float[] melody = {
      220, 247, 262, 330,
      294, 262, 247, 196,
      220, 262, 294, 392,
      330, 294, 247, 220
    };
    int step = 0;
    while (musicRunning) {
      writeTone(melody[step % melody.length], 210, 0.16, false);
      writeTone(melody[(step + 5) % melody.length] / 2.0, 210, 0.10, false);
      sleepQuietly(95);
      step++;
    }
  }

  void writeTone(float freq, int ms, double volume, boolean fallbackBeep) {
    AudioFormat format = new AudioFormat(sampleRate, 16, 1, true, false);
    SourceDataLine audioLine = null;
    try {
      int samples = (int)(sampleRate * ms / 1000.0);
      byte[] buffer = new byte[samples * 2];
      for (int i = 0; i < samples; i++) {
        double fadeIn = Math.min(1.0, i / 180.0);
        double fadeOut = Math.min(1.0, (samples - i) / 260.0);
        double fade = Math.min(fadeIn, fadeOut);
        double t = i / sampleRate;
        double wave = Math.sin(2.0 * Math.PI * freq * t);
        wave += 0.32 * Math.sin(2.0 * Math.PI * freq * 2.0 * t);
        wave += 0.14 * Math.sin(2.0 * Math.PI * freq * 0.5 * t);
        int value = (int)(wave * 21000 * volume * fade);
        value = max(-32768, min(32767, value));
        buffer[i * 2] = (byte)(value & 255);
        buffer[i * 2 + 1] = (byte)((value >> 8) & 255);
      }
      DataLine.Info info = new DataLine.Info(SourceDataLine.class, format);
      audioLine = (SourceDataLine)AudioSystem.getLine(info);
      SourceDataLine.class.getMethod("open", new Class[] { AudioFormat.class }).invoke(audioLine, new Object[] { format });
      audioLine.start();
      audioLine.write(buffer, 0, buffer.length);
      audioLine.drain();
    } catch (Exception e) {
      if (!fallbackBeep) musicRunning = false;
      println("Falha no audio: " + e.getMessage());
    } finally {
      if (audioLine != null) {
        audioLine.stop();
        audioLine.close();
      }
    }
  }

  void sleepQuietly(int ms) {
    try {
      Thread.sleep(ms);
    } catch (Exception e) {
    }
  }
}
