const rand = (min, max) => min + Math.random() * (max - min);

let itemId = 0;

export class Item {
  constructor(x, y) {
    this.id = ++itemId;
    this.x = x;
    this.y = y;
    this.radius = 6;
    this.onGround = true;
  }

  render(ctx) {
    ctx.beginPath();
    ctx.fillStyle = '#ffdb5c';
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    const glow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 16);
    glow.addColorStop(0, 'rgba(255,219,92,0.25)');
    glow.addColorStop(1, 'rgba(255,219,92,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function spawnItems(count, world) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    const p = world.randomWalkablePoint();
    items.push(new Item(p.x, p.y));
  }
  return items;
}

export function enemyItemInteraction(enemies, items, dt, world) {
  for (const enemy of enemies) {
    if (Math.random() > dt * 0.65) continue;
    let closest = null;
    let dist = Infinity;
    for (const item of items) {
      if (!item.onGround) continue;
      const d = Math.hypot(item.x - enemy.x, item.y - enemy.y);
      if (d < dist) {
        dist = d;
        closest = item;
      }
    }
    if (!closest || dist > 26) continue;

    const roll = Math.random();
    if (roll < 0.33) {
      const p = world.randomWalkablePoint();
      closest.x = p.x;
      closest.y = p.y;
    } else if (roll < 0.66) {
      closest.x = Math.max(10, Math.min(world.width - 10, closest.x + rand(-45, 45)));
      closest.y = Math.max(10, Math.min(world.height - 10, closest.y + rand(-45, 45)));
    } else {
      closest.onGround = false;
    }
  }
}
