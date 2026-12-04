// Starforge Survey — Voyage of the Kestrel - Keyboard & Mouse Input Manager

export class InputManager {
  constructor() {
    this.keys = {};
    this.keyPressedOnce = {};
    this.scanHeld = false;
    this.dockPressed = false;
    this.mouse = {
      x: 0,
      y: 0,
      clicked: false,
      down: false
    };

    this.initListeners();
  }

  initListeners() {
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault(); // prevent page scrolling
      }
      if (!this.keys[e.code]) {
        this.keyPressedOnce[e.code] = true;
      }
      this.keys[e.code] = true;

      if (e.code === 'KeyE') {
        this.scanHeld = true;
        this.dockPressed = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (e.code === 'KeyE') {
        this.scanHeld = false;
        this.dockPressed = false;
      }
    });

    window.addEventListener('mousemove', (e) => {
      const rect = e.target.getBoundingClientRect ? e.target.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mousedown', (e) => {
      this.mouse.down = true;
      this.mouse.clicked = true;
    });

    window.addEventListener('mouseup', (e) => {
      this.mouse.down = false;
    });
  }

  clearFrame() {
    this.keyPressedOnce = {};
    this.mouse.clicked = false;
    this.dockPressed = false;
  }
}
