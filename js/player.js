export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 12;
    this.speed = 150;
    this.carrying = [];
    this.bobPhase = 0;
    this.lastDir = { x: 1, y: 0 };
  }

  update(dt, input, world) {
    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;

    if (dx || dy) {
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      this.lastDir.x = dx;
      this.lastDir.y = dy;
      this.bobPhase += dt * 9;
    }

    this.move(dx * this.speed * dt, dy * this.speed * dt, world);
  }

  move(mx, my, world) {
    const next = { x: this.x + mx, y: this.y + my };
    const clamped = {
      x: Math.max(this.radius, Math.min(world.width - this.radius, next.x)),
      y: Math.max(this.radius, Math.min(world.height - this.radius, next.y)),
    };

    if (!world.pointHitsObstacle(clamped.x, this.y, this.radius)) this.x = clamped.x;
    if (!world.pointHitsObstacle(this.x, clamped.y, this.radius)) this.y = clamped.y;
  }

  pickup(item) {
    this.carrying.push(item);
  }

  drop() {
    return this.carrying.pop();
  }

  render(ctx) {
    const bob = Math.sin(this.bobPhase) * 1.3;
    ctx.beginPath();
    ctx.fillStyle = '#2fcc73';
    ctx.arc(this.x, this.y + bob, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
