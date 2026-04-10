const rand = (min, max) => min + Math.random() * (max - min);

export class Enemy {
  constructor(def) {
    this.x = def.x;
    this.y = def.y;
    this.radius = 11;
    this.speed = def.speed || 65;
    this.behavior = def.behavior || 'wander';
    this.patrol = def.patrol || [];
    this.patrolIndex = 0;
    this.viewRange = 150;
    this.viewAngle = Math.PI / 3;
    this.dir = { x: 1, y: 0 };
    this.wanderTarget = { x: this.x, y: this.y };
    this.wanderTimer = 0;
  }

  update(dt, world) {
    if (this.behavior === 'patrol' && this.patrol.length > 1) {
      const target = this.patrol[this.patrolIndex];
      this.seek(target.x, target.y, dt, world);
      if (Math.hypot(this.x - target.x, this.y - target.y) < 8) {
        this.patrolIndex = (this.patrolIndex + 1) % this.patrol.length;
      }
    } else {
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0 || Math.hypot(this.x - this.wanderTarget.x, this.y - this.wanderTarget.y) < 8) {
        this.wanderTimer = rand(1.2, 2.8);
        this.wanderTarget = world.randomWalkablePoint();
      }
      this.seek(this.wanderTarget.x, this.wanderTarget.y, dt, world);
    }
  }

  seek(tx, ty, dt, world) {
    let dx = tx - this.x;
    let dy = ty - this.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    this.dir.x = dx;
    this.dir.y = dy;
    const speed = this.speed * dt;
    const nx = this.x + dx * speed;
    const ny = this.y + dy * speed;
    if (!world.pointHitsObstacle(nx, this.y, this.radius)) this.x = nx;
    if (!world.pointHitsObstacle(this.x, ny, this.radius)) this.y = ny;
  }

  canSee(player, world) {
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.viewRange) return false;

    const dirLen = Math.hypot(this.dir.x, this.dir.y) || 1;
    const ndx = dx / (dist || 1);
    const ndy = dy / (dist || 1);
    const dot = (this.dir.x / dirLen) * ndx + (this.dir.y / dirLen) * ndy;
    const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
    if (angle > this.viewAngle / 2) return false;

    if (world.segmentHitsObstacle(this.x, this.y, player.x, player.y)) return false;
    if (!world.isPointLit(player.x, player.y)) return false;
    return true;
  }

  render(ctx) {
    ctx.beginPath();
    ctx.fillStyle = '#df4949';
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  renderVision(ctx) {
    const facing = Math.atan2(this.dir.y, this.dir.x);
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.arc(this.x, this.y, this.viewRange, facing - this.viewAngle / 2, facing + this.viewAngle / 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 90, 90, 0.1)';
    ctx.fill();
  }
}
