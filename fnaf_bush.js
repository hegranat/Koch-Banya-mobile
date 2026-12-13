(function() {
  const BUSH_IMG_PATH = 'images/bush_overlay.png'; // Твой рендер куста с прозрачным центром

  const style = document.createElement('style');
  style.textContent = `
    #bush-overlay, #fnaf-bush-overlay, #fnaf-bush-overlay * {
      display: none !important;
      opacity: 0 !important;
      visibility: hidden !important;
    }

    #fnaf2-bush-overlay {
      position: fixed;
      inset: -4%;
      width: 108%;
      height: 108%;
      z-index: 845;
      pointer-events: none;
      display: none;
      user-select: none;
      animation: bushBreath 2.8s ease-in-out infinite;
    }
    @keyframes bushBreath {
      0%, 100% { transform: translateY(0px) scale(1.0); }
      50%      { transform: translateY(8px) scale(1.015); }
    }
    #fnaf2-bush-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: none;
    }
    #fnaf2-bush-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    #fnaf2-bush-vignette {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 846;
      display: none;
      background: radial-gradient(
        circle,
        rgba(0, 0, 0, 0.02) 38%,
        rgba(2, 10, 4, 0.84) 68%,
        rgba(0, 4, 1, 0.97) 100%
      );
    }

    /* Визуально приглушаем кнопку камер, когда надет куст */
    #fnaf-cam-bar.bush-locked {
      opacity: 0.25 !important;
      pointer-events: none !important;
      cursor: not-allowed !important;
    }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'fnaf2-bush-overlay';
  overlay.innerHTML = `
    <img id="fnaf2-bush-img" src="${BUSH_IMG_PATH}" alt="">
    <canvas id="fnaf2-bush-canvas" width="1280" height="720"></canvas>
  `;
  document.body.appendChild(overlay);

  const vignette = document.createElement('div');
  vignette.id = 'fnaf2-bush-vignette';
  document.body.appendChild(vignette);

  const bushImg = document.getElementById('fnaf2-bush-img');
  const bushCanvas = document.getElementById('fnaf2-bush-canvas');
  const ctx = bushCanvas.getContext('2d');

  bushImg.onload = () => {
    bushImg.style.display = 'block';
    bushCanvas.style.display = 'none';
  };

  function drawFallbackBush() {
    const w = 1280, h = 720;
    ctx.clearRect(0, 0, w, h);

    let seed = 42;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    const colors = ['#071409', '#0b1f0e', '#102b14', '#050e06', '#153819'];
    for (let i = 0; i < 260; i++) {
      const angle = (i / 260) * Math.PI * 2;
      const radiusX = w * (0.35 + rand() * 0.23);
      const radiusY = h * (0.30 + rand() * 0.25);
      const lx = w * 0.5 + Math.cos(angle) * radiusX;
      const ly = h * 0.52 + Math.sin(angle) * radiusY;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle + (rand() - 0.5) * 1.4);

      ctx.strokeStyle = '#120d08';
      ctx.lineWidth = 4 + rand() * 5;
      ctx.beginPath();
      ctx.moveTo(-40, 0);
      ctx.lineTo(45, (rand() - 0.5) * 15);
      ctx.stroke();

      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 + rand() * 24, 11 + rand() * 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  drawFallbackBush();

  let isBushWorn = false;

  // Блокируем клавиши открытия камер (Tab, S / Ы), пока надет куст
  window.addEventListener('keydown', (e) => {
    if (isBushWorn && (e.code === 'Tab' || e.code === 'KeyS')) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  // Блокируем клики по кнопкам камер, пока надет куст
  document.addEventListener('click', (e) => {
    if (isBushWorn && (e.target.closest('#fnaf-cam-bar') || e.target.closest('#btn-cam'))) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  const waitBushHook = setInterval(() => {
    if (typeof GameRenderer !== 'undefined' && GameRenderer.prototype.draw) {
      const origDraw = GameRenderer.prototype.draw;
      GameRenderer.prototype.draw = function(state) {
        // Если надет куст — принудительно держим планшет камер закрытым
        if (state.bushOn && state.camOpen) {
          state.camOpen = false;
        }

        origDraw.call(this, state);

        isBushWorn = !!(state.running && !state.paused && state.bushOn);
        overlay.style.display = isBushWorn ? 'block' : 'none';
        vignette.style.display = isBushWorn ? 'block' : 'none';

        const camBar = document.getElementById('fnaf-cam-bar');
        if (camBar) {
          camBar.classList.toggle('bush-locked', isBushWorn);
        }
      };
      clearInterval(waitBushHook);
    }
  }, 50);
})();
