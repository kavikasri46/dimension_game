export class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this._onKeyDown = (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.keys.has(e.code)) {
        this.justPressed.add(e.code);
      }
      this.keys.add(e.code);
    };
    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  bindTouchButtons(buttons) {
    buttons.forEach((btn) => {
      const code = btn.dataset.key;
      if (!code) return;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (!this.keys.has(code)) this.justPressed.add(code);
        this.keys.add(code);
      });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.keys.delete(code);
      });
    });
  }

  isDown(code) {
    return this.keys.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  endFrame() {
    this.justPressed.clear();
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}

