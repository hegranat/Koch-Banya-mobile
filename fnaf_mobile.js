(function() {
  const isMobile = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (!isMobile) return;

  const style = document.createElement('style');
  style.textContent = `
    html, body {
      height: 100dvh !important;
      overflow: hidden !important;
      touch-action: none !important;
      user-select: none !important;
      -webkit-user-select: none !important;
    }

    /* Единый строгий стиль FNaF для мобильных кнопок */
    .fnaf-mob-btn {
      position: fixed;
      background: rgba(15, 17, 20, 0.65);
      border: 2px solid rgba(255, 255, 255, 0.8);
      border-radius: 0px;
      color: #ffffff;
      font-family: 'Courier New', Courier, monospace;
      font-weight: bold;
      letter-spacing: 1px;
      text-transform: uppercase;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      z-index: 960;
      text-shadow: 1px 1px 0 #000;
    }

    /* Кнопка фонарика (слева над плашкой куста) */
    #mob-flash-btn {
      left: 4vw;
      bottom: 62px;
      width: 96px;
      height: 54px;
      font-size: 15px;
    }
    #mob-flash-btn:active {
      background: rgba(255, 255, 255, 0.3);
      border-color: #ffffff;
    }

    /* Кнопка вентиляции (справа над плашкой камер) */
    #mob-vent-btn {
      right: 4vw;
      bottom: 62px;
      width: 96px;
      height: 54px;
      font-size: 15px;
    }
    #mob-vent-btn:active {
      background: rgba(255, 255, 255, 0.3);
    }

    /* Кнопка паузы строго наверху по центру экрана */
    #mob-pause-btn {
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      padding: 8px 18px;
      font-size: 14px;
      z-index: 970;
    }
    #mob-pause-btn:active {
      background: rgba(255, 255, 255, 0.3);
      transform: translateX(-50%) scale(0.96);
    }

    #mob-rotate-hint {
      position: fixed;
      inset: 0;
      background: #050608;
      color: #ffffff;
      font-family: 'Courier New', Courier, monospace;
      font-size: 18px;
      display: none;
      align-items: center;
      justify-content: center;
      text-align: center;
      z-index: 99999;
      padding: 20px;
      letter-spacing: 1px;
    }
    @media (orientation: portrait) {
      #mob-rotate-hint { display: flex; }
    }
  `;
  document.head.appendChild(style);

  const rotateHint = document.createElement('div');
  rotateHint.id = 'mob-rotate-hint';
  rotateHint.textContent = 'ПЕРЕВЕРНИТЕ ТЕЛЕФОН ГОРИЗОНТАЛЬНО';
  document.body.appendChild(rotateHint);

  const flashBtn = document.createElement('div');
  flashBtn.id = 'mob-flash-btn';
  flashBtn.className = 'fnaf-mob-btn';
  flashBtn.textContent = 'FLASH';
  document.body.appendChild(flashBtn);

  const ventBtn = document.createElement('div');
  ventBtn.id = 'mob-vent-btn';
  ventBtn.className = 'fnaf-mob-btn';
  ventBtn.textContent = 'VENT';
  document.body.appendChild(ventBtn);

  const pauseBtn = document.createElement('div');
  pauseBtn.id = 'mob-pause-btn';
  pauseBtn.className = 'fnaf-mob-btn';
  pauseBtn.textContent = 'PAUSE';
  document.body.appendChild(pauseBtn);

  // Управление видимостью кнопок
  setInterval(() => {
    const menuEl = document.getElementById('menu-screen');
    const pauseEl = document.getElementById('pause-screen');
    const goEl = document.getElementById('gameover-screen');
    const winEl = document.getElementById('fnaf1-win-screen');
    const atariEl = document.getElementById('atari-overlay');
    const camPanel = document.getElementById('cam-panel');
    const camBar = document.getElementById('fnaf-cam-bar');

    const isHidden = (el) => !el || getComputedStyle(el).display === 'none';
    const inGame = isHidden(menuEl) && isHidden(pauseEl) && isHidden(goEl) && isHidden(winEl) && isHidden(atariEl);
    const camOpen = inGame && camPanel && getComputedStyle(camPanel).display !== 'none';
    const bushWorn = camBar && camBar.classList.contains('bush-locked');

    pauseBtn.style.display = inGame ? 'flex' : 'none';
    ventBtn.style.display = (inGame && !camOpen) ? 'flex' : 'none';
    flashBtn.style.display = (inGame && !camOpen && !bushWorn) ? 'flex' : 'none';
  }, 150);

  // Пауза
  pauseBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
    const pauseScreen = document.getElementById('pause-screen');
    if (pauseScreen && getComputedStyle(pauseScreen).display === 'none') {
      pauseScreen.style.display = 'flex';
    }
  }, { passive: false });

  // Вентиляция (нажатие V)
  ventBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV', key: 'v', keyCode: 86, bubbles: true }));
  }, { passive: false });

  // Фонарик по удержанию пальца
  flashBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', keyCode: 32, bubbles: true }));
  }, { passive: false });

  flashBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', keyCode: 32, bubbles: true }));
  }, { passive: false });

  flashBtn.addEventListener('touchcancel', (e) => {
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', keyCode: 32, bubbles: true }));
  }, { passive: false });

  // Чёткое одиночное нажатие на нижние плашки (с учётом блокировки камер при надетом кусте)
  function bindSingleTap(barId, btnId) {
    const oldBar = document.getElementById(barId);
    if (!oldBar) return;
    const bar = oldBar.cloneNode(true);
    oldBar.parentNode.replaceChild(bar, oldBar);

    let busy = false;
    bar.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();

      if (bar.classList.contains('bush-locked')) return;
      if (busy) return;
      busy = true;
      setTimeout(() => { busy = false; }, 350);

      const targetBtn = document.getElementById(btnId);
      if (targetBtn) targetBtn.click();
    }, { passive: false });
  }

  setTimeout(() => {
    bindSingleTap('fnaf-bush-bar', 'btn-bush');
    bindSingleTap('fnaf-cam-bar', 'btn-cam');
  }, 250);

  // Поворот обзора в офисе свайпом пальца
  window.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    if (t) {
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: t.clientX, clientY: t.clientY, bubbles: true }));
    }
  }, { passive: true });
})();
