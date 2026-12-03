export class Camera {
  constructor(viewWidth, viewHeight) {
    this.x = 0;
    this.y = 0;
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
  }

  follow(target, worldWidth, worldHeight, dt) {
    const targetX = target.x + target.width / 2 - this.viewWidth / 2;
    const targetY = target.y + target.height / 2 - this.viewHeight / 2;
    const lerp = Math.min(1, dt * 8);
    this.x += (targetX - this.x) * lerp;
    this.y += (targetY - this.y) * lerp;

    this.x = Math.max(0, Math.min(this.x, Math.max(0, worldWidth - this.viewWidth)));
    this.y = Math.max(0, Math.min(this.y, Math.max(0, worldHeight - this.viewHeight)));
  }
}

