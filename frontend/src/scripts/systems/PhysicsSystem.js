import { CONFIG } from '../config.js';
import { rectsOverlap } from './PhaseSystem.js';

export class PhysicsSystem {
  static isPlatformCollidable(platform, phaseSystem) {
    if (platform.type === 'normal' || platform.type === 'moving') return true;
    if (platform.type === 'ghost_platform') return phaseSystem.isGhost();
    if (platform.type === 'solid_platform') return phaseSystem.isSolid();
    if (platform.type === 'phase_barrier') return phaseSystem.isSolid();
    return true;
  }

  static moveAndCollide(entity, platforms, phaseSystem, dt, worldWidth, worldHeight) {
    entity.vy = Math.min(CONFIG.MAX_FALL_SPEED, entity.vy + CONFIG.GRAVITY * dt);

    // Horizontal pass
    entity.x += entity.vx * dt;
    if (entity.x < 0) {
      entity.x = 0;
      entity.vx = 0;
    }
    if (entity.x + entity.width > worldWidth) {
      entity.x = worldWidth - entity.width;
      entity.vx = 0;
    }

    for (const p of platforms) {
      if (!this.isPlatformCollidable(p, phaseSystem)) continue;
      if (rectsOverlap(entity, p)) {
        if (entity.vx > 0) {
          entity.x = p.x - entity.width;
        } else if (entity.vx < 0) {
          entity.x = p.x + p.width;
        }
        entity.vx = 0;
      }
    }

    // Vertical pass
    entity.y += entity.vy * dt;
    entity.onGround = false;

    for (const p of platforms) {
      if (!this.isPlatformCollidable(p, phaseSystem)) continue;
      if (rectsOverlap(entity, p)) {
        if (entity.vy > 0) {
          entity.y = p.y - entity.height;
          entity.vy = 0;
          entity.onGround = true;
        } else if (entity.vy < 0) {
          entity.y = p.y + p.height;
          entity.vy = 0;
        }
      }
    }

    if (entity.y > worldHeight + 120) {
      entity.fellOutOfWorld = true;
    }
  }
}

