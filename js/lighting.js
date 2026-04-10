export class LightingSystem {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.buffer = document.createElement('canvas');
    this.buffer.width = width;
    this.buffer.height = height;
    this.ctx = this.buffer.getContext('2d');
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  isLit(x, y, lights, obstacles) {
    for (const light of lights) {
      const lx = light.x;
      const ly = light.y;
      const r = light.radius;
      const d = Math.hypot(x - lx, y - ly);
      if (d > r) continue;
      if (segmentHitsObstacles(lx, ly, x, y, obstacles)) continue;
      return true;
    }
    return false;
  }

  render(mainCtx, lights, obstacles, dynamicLights = []) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.fillStyle = 'rgba(4, 6, 10, 0.78)';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.globalCompositeOperation = 'destination-out';
    for (const light of [...lights, ...dynamicLights]) {
      const flicker = 1 + Math.sin((this.time + light.x * 0.013) * 17) * (light.flicker || 0);
      const radius = light.radius * flicker;
      const grad = ctx.createRadialGradient(light.x, light.y, radius * 0.12, light.x, light.y, radius);
      grad.addColorStop(0, `rgba(0,0,0,${(light.intensity || 1) * 0.95})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(light.x, light.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    for (const o of obstacles) {
      ctx.fillRect(o.x, o.y, o.w, o.h);
    }

    mainCtx.drawImage(this.buffer, 0, 0);
  }
}

function segmentHitsObstacles(x1, y1, x2, y2, obstacles) {
  const steps = 20;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    for (const o of obstacles) {
      if (px > o.x && px < o.x + o.w && py > o.y && py < o.y + o.h) return true;
    }
  }
  return false;
}
