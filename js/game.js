import { levels, GAME_CONFIG } from './levels.js';
import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { spawnItems, enemyItemInteraction } from './items.js';
import { LightingSystem } from './lighting.js';

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;

    this.width = GAME_CONFIG.width;
    this.height = GAME_CONFIG.height;
    this.lighting = new LightingSystem(this.width, this.height);

    this.state = 'menu';
    this.levelIndex = 0;
    this.totalDelivered = 0;

    this.input = {
      left: false,
      right: false,
      up: false,
      down: false,
      pickup: false,
      drop: false,
    };

    this.lastTime = 0;
    this.bindInput();
    this.loadLevel(0);
  }

  bindInput() {
    const key = (code, v) => {
      if (code === 'ArrowLeft' || code === 'KeyA') this.input.left = v;
      if (code === 'ArrowRight' || code === 'KeyD') this.input.right = v;
      if (code === 'ArrowUp' || code === 'KeyW') this.input.up = v;
      if (code === 'ArrowDown' || code === 'KeyS') this.input.down = v;
    };

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE') this.input.pickup = true;
      if (e.code === 'KeyQ') this.input.drop = true;
      if (e.code === 'KeyR' && this.state === 'running') this.restartLevel();
      if (e.code === 'Escape') this.ui.showScreen('menu');
      key(e.code, true);
    });

    window.addEventListener('keyup', (e) => key(e.code, false));
  }

  loadLevel(index) {
    this.levelIndex = index;
    const def = levels[index];
    this.level = JSON.parse(JSON.stringify(def));

    this.player = new Player(def.playerSpawn.x, def.playerSpawn.y);
    this.enemies = def.enemies.map((e) => new Enemy(e));
    this.items = spawnItems(def.initialItems, this);

    this.ui.setLevelName(def.name);
    this.ui.updateHud(this.totalDelivered, this.player.carrying.length);
  }

  start(levelIndex = this.levelIndex) {
    this.totalDelivered = 0;
    this.loadLevel(levelIndex);
    this.state = 'running';
  }

  restartLevel() {
    this.loadLevel(this.levelIndex);
    this.state = 'running';
  }

  nextLevelOrWin() {
    if (this.totalDelivered >= GAME_CONFIG.targetDelivered) {
      this.state = 'victory';
      this.ui.showScreen('victory');
      return;
    }
    const next = (this.levelIndex + 1) % levels.length;
    this.loadLevel(next);
  }

  pointHitsObstacle(x, y, radius = 0) {
    return this.level.obstacles.some(
      (o) => x + radius > o.x && x - radius < o.x + o.w && y + radius > o.y && y - radius < o.y + o.h,
    );
  }

  segmentHitsObstacle(x1, y1, x2, y2) {
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      if (this.pointHitsObstacle(px, py)) return true;
    }
    return false;
  }

  randomWalkablePoint() {
    for (let i = 0; i < 300; i += 1) {
      const x = 30 + Math.random() * (this.width - 60);
      const y = 30 + Math.random() * (this.height - 60);
      if (!this.pointHitsObstacle(x, y, 10)) return { x, y };
    }
    return { x: this.width / 2, y: this.height / 2 };
  }

  isPointLit(x, y) {
    return this.lighting.isLit(x, y, this.level.lights, this.level.obstacles);
  }

  update(dt) {
    if (this.state !== 'running') return;

    this.player.update(dt, this.input, this);

    for (const enemy of this.enemies) {
      enemy.update(dt, this);
      if (enemy.canSee(this.player, this)) {
        this.state = 'gameover';
        this.ui.showScreen('gameover');
      }
    }

    enemyItemInteraction(this.enemies, this.items, dt, this);
    this.items = this.items.filter((i) => i.onGround !== false || this.player.carrying.includes(i));

    if (this.input.pickup) this.tryPickup();
    if (this.input.drop) this.tryDrop();

    this.tryDeliver();
    this.lighting.update(dt);

    this.ui.updateHud(this.totalDelivered, this.player.carrying.length);

    this.input.pickup = false;
    this.input.drop = false;
  }

  tryPickup() {
    if (this.player.carrying.length >= GAME_CONFIG.maxCarry) return;

    let closest = null;
    let minDist = Infinity;
    for (const item of this.items) {
      if (!item.onGround) continue;
      const d = Math.hypot(item.x - this.player.x, item.y - this.player.y);
      if (d < 24 && d < minDist) {
        closest = item;
        minDist = d;
      }
    }
    if (!closest) return;
    closest.onGround = false;
    this.player.pickup(closest);
  }

  tryDrop() {
    const item = this.player.drop();
    if (!item) return;
    item.onGround = true;
    item.x = this.player.x + this.player.lastDir.x * 18;
    item.y = this.player.y + this.player.lastDir.y * 18;
    this.items.push(item);
  }

  tryDeliver() {
    const z = this.level.homeZone;
    const inside = this.player.x > z.x && this.player.x < z.x + z.w && this.player.y > z.y && this.player.y < z.y + z.h;
    if (!inside) return;
    if (!this.player.carrying.length) return;
    this.totalDelivered += this.player.carrying.length;
    this.player.carrying.length = 0;
    this.nextLevelOrWin();
  }

  render() {
    const ctx = this.ctx;
    const l = this.level;

    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = l.background;
    ctx.fillRect(0, 0, this.width, this.height);

    for (const o of l.obstacles) {
      ctx.fillStyle = '#2b3540';
      ctx.fillRect(o.x, o.y, o.w, o.h);
    }

    const hz = l.homeZone;
    ctx.fillStyle = 'rgba(58, 132, 255, 0.65)';
    ctx.fillRect(hz.x, hz.y, hz.w, hz.h);

    for (const item of this.items) {
      if (item.onGround) item.render(ctx);
    }

    for (const enemy of this.enemies) enemy.renderVision(ctx);
    for (const enemy of this.enemies) enemy.render(ctx);
    this.player.render(ctx);

    const dynamicLights = this.enemies.map((enemy) => ({
      x: enemy.x,
      y: enemy.y,
      radius: 70,
      intensity: 0.3,
      flicker: 0,
    }));
    this.lighting.render(ctx, l.lights, l.obstacles, dynamicLights);

    if (!this.isPointLit(this.player.x, this.player.y)) {
      ctx.fillStyle = 'rgba(95, 190, 130, 0.22)';
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  frame = (ts) => {
    const dt = Math.min(0.033, (ts - this.lastTime) / 1000 || 0);
    this.lastTime = ts;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.frame);
  };

  run() {
    requestAnimationFrame(this.frame);
  }
}
