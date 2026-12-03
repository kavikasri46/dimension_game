import { CONFIG } from '../config.js';

export const DIMENSIONS = {
  SOLID: 'solid',
  GHOST: 'ghost'
};

export class PhaseSystem {
  constructor() {
    this.current = DIMENSIONS.SOLID;
    this.cooldown = 0;
    this.transitionTimer = 0;
  }

  reset() {
    this.current = DIMENSIONS.SOLID;
    this.cooldown = 0;
    this.transitionTimer = 0;
  }

  update(dt) {
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.transitionTimer > 0) this.transitionTimer = Math.max(0, this.transitionTimer - dt);
  }

  isSolid() {
    return this.current === DIMENSIONS.SOLID;
  }

  isGhost() {
    return this.current === DIMENSIONS.GHOST;
  }

  /**
   * Checks whether switching would trap the player inside a solid obstacle.
   */
  canSwitch(player, platforms) {
    if (this.cooldown > 0) return false;
    const nextDim = this.isSolid() ? DIMENSIONS.GHOST : DIMENSIONS.SOLID;

    for (const p of platforms) {
      if (p.type === 'phase_barrier' && nextDim === DIMENSIONS.SOLID) {
        if (rectsOverlap(player, p)) {
          return false;
        }
      }
    }
    return true;
  }

  switchDimension(player, platforms) {
    if (!this.canSwitch(player, platforms)) {
      return { switched: false, reason: 'blocked_or_cooldown' };
    }
    this.current = this.isSolid() ? DIMENSIONS.GHOST : DIMENSIONS.SOLID;
    this.cooldown = CONFIG.PHASE_COOLDOWN;
    this.transitionTimer = 0.22;

    if (this.isSolid()) {
      player.onGround = false;
    }

    return { switched: true, dimension: this.current };
  }
}

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

