import { CONFIG } from '../config.js';
import { PhysicsSystem } from '../systems/PhysicsSystem.js';

export class Zyro {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.x = x;
    this.y = y;
    this.width = 34;
    this.height = 48;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.wasOnGround = false;
    this.fellOutOfWorld = false;
    this.health = 3;
    this.maxHealth = 3;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.animTime = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.state = 'idle';
  }

  respawn() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.fellOutOfWorld = false;
  }

  update(dt, input, platforms, phaseSystem, worldWidth, worldHeight) {
    this.animTime += dt;
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vx = this.facing * CONFIG.DASH_SPEED;
    } else {
      const moveLeft = input.isDown('ArrowLeft') || input.isDown('KeyA');
      const moveRight = input.isDown('ArrowRight') || input.isDown('KeyD');
      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

      if (dir !== 0) {
        this.facing = dir;
        this.vx += dir * CONFIG.PLAYER_ACCEL * dt;
        this.vx = Math.max(-CONFIG.PLAYER_SPEED, Math.min(CONFIG.PLAYER_SPEED, this.vx));
      } else {
        const friction = CONFIG.PLAYER_FRICTION * dt;
        if (Math.abs(this.vx) <= friction) this.vx = 0;
        else this.vx -= Math.sign(this.vx) * friction;
      }

      if ((input.wasPressed('Space') || input.wasPressed('ArrowUp') || input.wasPressed('KeyW')) && this.onGround) {
        this.vy = CONFIG.JUMP_VELOCITY;
        this.onGround = false;
        this.squashX = 0.82;
        this.squashY = 1.22;
      }

      if ((input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight')) && this.dashCooldown <= 0) {
        this.dashTimer = CONFIG.DASH_DURATION;
        this.dashCooldown = CONFIG.DASH_COOLDOWN;
      }
    }

    this.wasOnGround = this.onGround;
    PhysicsSystem.moveAndCollide(this, platforms, phaseSystem, dt, worldWidth, worldHeight);

    if (!this.wasOnGround && this.onGround) {
      this.squashX = 1.2;
      this.squashY = 0.82;
    }

    this.squashX += (1 - this.squashX) * Math.min(1, dt * 12);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 12);

    if (this.fellOutOfWorld) {
      this.health = Math.max(0, this.health - 1);
      this.respawn();
    }

    if (!this.onGround) {
      this.state = this.vy < 0 ? 'jump' : 'fall';
    } else if (Math.abs(this.vx) > 20) {
      this.state = 'run';
    } else {
      this.state = 'idle';
    }
  }

  draw(ctx, camera, phaseSystem) {
    const cx = this.x - camera.x + this.width / 2;
    const by = this.y - camera.y + this.height;
    const isGhost = phaseSystem.isGhost();
    const bob = this.state === 'idle' ? Math.sin(this.animTime * 4) * 1.5 : 0;
    const stride = this.state === 'run' ? Math.sin(this.animTime * 16) * 6 : 0;
    const lean = this.state === 'run' ? this.facing * 0.08 : 0;

    ctx.save();
    ctx.globalAlpha = isGhost ? 0.68 : 1;

    // Ground contact shadow
    if (this.onGround) {
      ctx.fillStyle = 'rgba(30, 34, 53, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, by + 1, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, by);
    ctx.scale(this.squashX * this.facing, this.squashY);
    ctx.rotate(lean);

    // 3D volumetric aura
    const auraGrad = ctx.createRadialGradient(0, -24, 4, 0, -24, 30);
    auraGrad.addColorStop(0, isGhost ? 'rgba(139, 92, 246, 0.4)' : 'rgba(245, 158, 11, 0.35)');
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -24, 30, 0, Math.PI * 2);
    ctx.fill();

    // Back leg
    ctx.fillStyle = '#1B2036';
    ctx.beginPath();
    ctx.roundRect(-7 - stride * 0.5, -14, 7, 14, 3);
    ctx.fill();

    // Flowing 3D scarf
    const scarfWave = Math.sin(this.animTime * 10) * 4;
    const scarfGrad = ctx.createLinearGradient(-18, -32, 0, -24);
    scarfGrad.addColorStop(0, '#FF4D36');
    scarfGrad.addColorStop(1, '#FF8066');
    ctx.fillStyle = scarfGrad;
    ctx.beginPath();
    ctx.moveTo(-4, -32 + bob);
    ctx.quadraticCurveTo(-14, -34 + scarfWave, -22, -26 + scarfWave);
    ctx.lineTo(-18, -22 + scarfWave);
    ctx.quadraticCurveTo(-10, -28 + scarfWave, -2, -27 + bob);
    ctx.closePath();
    ctx.fill();

    // Torso (3D cylindrical gradient)
    const torsoGrad = ctx.createLinearGradient(-11, -34, 11, -12);
    torsoGrad.addColorStop(0, '#363E5E');
    torsoGrad.addColorStop(0.5, '#252B42');
    torsoGrad.addColorStop(1, '#15192B');
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.roundRect(-11, -34 + bob, 22, 22, 7);
    ctx.fill();

    // Chest armor plate
    const plateGrad = ctx.createLinearGradient(-8, -32, 8, -16);
    plateGrad.addColorStop(0, '#FFFFFF');
    plateGrad.addColorStop(1, '#E6D8C3');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.roundRect(-7, -32 + bob, 15, 13, 4);
    ctx.fill();

    // Glowing 3D Energy Core
    const coreGrad = ctx.createRadialGradient(2, -25 + bob, 1, 2, -25 + bob, 5);
    coreGrad.addColorStop(0, '#FFFFFF');
    coreGrad.addColorStop(0.5, isGhost ? '#7AE7FF' : '#FBBF24');
    coreGrad.addColorStop(1, isGhost ? '#8B5CF6' : '#F59E0B');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(2, -25 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Front leg & magnetic boot
    ctx.fillStyle = '#2B324D';
    ctx.beginPath();
    ctx.roundRect(1 + stride * 0.5, -14, 7, 14, 3);
    ctx.fill();
    ctx.fillStyle = isGhost ? '#8B5CF6' : '#F59E0B';
    ctx.fillRect(1 + stride * 0.5, -3, 8, 3);

    // 3D Helmet / Head
    const headGrad = ctx.createRadialGradient(2, -44 + bob, 2, 0, -41 + bob, 15);
    headGrad.addColorStop(0, '#FFFFFF');
    headGrad.addColorStop(0.7, '#F5E8D3');
    headGrad.addColorStop(1, '#CBBBA0');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.roundRect(-11, -50 + bob, 22, 18, 9);
    ctx.fill();

    // Visor with specular highlight
    ctx.fillStyle = '#181C2E';
    ctx.beginPath();
    ctx.roundRect(-3, -46 + bob, 14, 8, 4);
    ctx.fill();

    // Expressive glowing eyes
    ctx.fillStyle = isGhost ? '#7AE7FF' : '#FBBF24';
    ctx.beginPath();
    ctx.arc(2, -42 + bob, 2, 0, Math.PI * 2);
    ctx.arc(8, -42 + bob, 2, 0, Math.PI * 2);
    ctx.fill();

    // Front arm
    ctx.fillStyle = '#363E5E';
    ctx.beginPath();
    ctx.roundRect(-2 - stride * 0.4, -30 + bob, 6, 13, 3);
    ctx.fill();

    ctx.restore();
  }
}
