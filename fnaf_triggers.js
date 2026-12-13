(function() {
  const style = document.createElement('style');
  style.textContent = `
    .fnaf-bar {
      position: fixed;
      bottom: 10px;
      height: 38px;
      background: rgba(255, 255, 255, 0.14);
      border: 2px solid rgba(255, 255, 255, 0.45);
      color: rgba(255, 255, 255, 0.9);
      font-family: monospace;
      font-size: 14px;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 900;
      user-select: none;
      transition: background 0.15s, border-color 0.15s;
    }
    .fnaf-bar:hover {
      background: rgba(255, 255, 255, 0.32);
      border-color: #fff;
    }
    #fnaf-bush-bar {
      left: 2%;
      width: 46%;
      border-color: rgba(120, 255, 140, 0.6);
    }
    #fnaf-cam-bar {
      right: 2%;
      width: 46%;
      border-color: rgba(140, 200, 255, 0.6);
    }
    #fnaf-vent-zone {
      position: fixed;
      left: 3.5%;
      top: 51%;
      width: 17.5%;
      height: 26%;
      cursor: pointer;
      z-index: 850;
      border-radius: 4px;
      transition: box-shadow 0.15s, background 0.15s;
    }
    #fnaf-vent-zone:hover {
      background: rgba(255, 255, 255, 0.06);
      box-shadow: 0 0 12px rgba(255, 255, 255, 0.35);
    }

    /* Анимация планшета камер */
    #fnaf-tablet-anim {
      position: fixed;
      inset: 0;
      background: linear-gradient(180deg, #1b222c 0%, #0d1117 100%);
      border-top: 10px solid #3c4654;
      z-index: 880;
      pointer-events: none;
      transform: translateY(105%);
      opacity: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #fnaf-tablet-anim::after {
      content: "NO SIGNAL // CAM_LINK";
      color: rgba(140, 200, 255, 0.45);
      font-family: monospace;
      font-size: 22px;
      letter-spacing: 3px;
    }
    #fnaf-tablet-anim.flip-up {
      animation: tabletUp 0.28s ease-out forwards;
    }
    #fnaf-tablet-anim.flip-down {
      animation: tabletDown 0.24s ease-in forwards;
    }
    @keyframes tabletUp {
      0%   { transform: translateY(100%); opacity: 1; }
      75%  { transform: translateY(0%); opacity: 1; }
      100% { transform: translateY(0%); opacity: 0; }
    }
    @keyframes tabletDown {
      0%   { transform: translateY(0%); opacity: 0.95; }
      100% { transform: translateY(105%); opacity: 0; }
    }

    /* Анимация и оверлей куста-маски */
    #fnaf-bush-overlay {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 870;
      transform: translateY(-105%);
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      box-shadow: inset 0 0 90px 45px rgba(10, 35, 12, 0.95);
      background:
        radial-gradient(circle at 50% 45%, transparent 38%, rgba(12, 42, 14, 0.88) 78%),
        repeating-linear-gradient(25deg, rgba(25, 75, 25, 0.18) 0px, rgba(25, 75, 25, 0.18) 6px, transparent 6px, transparent 18px);
    }
    #fnaf-bush-overlay.worn {
      transform: translateY(0%);
      animation: bushBreath 2.6s ease-in-out infinite;
    }
    @keyframes bushBreath {
      0%, 100% { transform: translateY(0px); }
      50%      { transform: translateY(5px); }
    }
  `;
  document.head.appendChild(style);

  const bushBar = document.createElement('div');
  bushBar.id = 'fnaf-bush-bar';
  bushBar.className = 'fnaf-bar';
  bushBar.textContent = '▲ НАДЕТЬ / СНЯТЬ КУСТ [C] ▲';

  const camBar = document.createElement('div');
  camBar.id = 'fnaf-cam-bar';
  camBar.className = 'fnaf-bar';
  camBar.textContent = '▲ ПЛАНШЕТ КАМЕР [TAB] ▲';

  const ventZone = document.createElement('div');
  ventZone.id = 'fnaf-vent-zone';
  ventZone.title = 'Открыть / закрыть вентиляцию [V]';

  const tabletAnim = document.createElement('div');
  tabletAnim.id = 'fnaf-tablet-anim';

  const bushOverlay = document.createElement('div');
  bushOverlay.id = 'fnaf-bush-overlay';

  document.body.appendChild(tabletAnim);
  document.body.appendChild(bushOverlay);
  document.body.appendChild(bushBar);
  document.body.appendChild(camBar);
  document.body.appendChild(ventZone);

  function findGameButton(keyword) {
    const buttons = Array.from(document.querySelectorAll('button'));
    return buttons.find(btn =>
      btn.textContent &&
      btn.textContent.toLowerCase().includes(keyword.toLowerCase())
    );
  }

  let isInBush = false;
  let isCamOpen = false;

  function playTabletAnim(opening) {
    tabletAnim.classList.remove('flip-up', 'flip-down');
    void tabletAnim.offsetWidth;
    tabletAnim.classList.add(opening ? 'flip-up' : 'flip-down');
  }

  function toggleBushVisual() {
    isInBush = !isInBush;
    bushOverlay.classList.toggle('worn', isInBush);
  }

  function toggleCamVisual() {
    isCamOpen = !isCamOpen;
    playTabletAnim(isCamOpen);
  }

  // Прячем старые кнопки и следим только за меню/паузой
  setInterval(() => {
    const bushBtn = findGameButton('куст');
    const camBtn = findGameButton('камеры');
    const ventBtn = findGameButton('вентиляция');

    if (bushBtn) bushBtn.style.display = 'none';
    if (camBtn) camBtn.style.display = 'none';
    if (ventBtn) ventBtn.style.display = 'none';

    const parent = (bushBtn || camBtn || ventBtn)?.parentElement;
    if (parent) parent.style.bottom = '56px';

    const overlays = Array.from(document.querySelectorAll('.screen-overlay'));
    const isMenuOpen = overlays.some(el => el.style.display !== 'none' && getComputedStyle(el).display !== 'none');

    const displayBar = isMenuOpen ? 'none' : 'flex';
    bushBar.style.display = displayBar;
    camBar.style.display = displayBar;
    ventZone.style.display = isMenuOpen ? 'none' : 'block';

    if (isMenuOpen && (isInBush || isCamOpen)) {
      isInBush = false;
      isCamOpen = false;
      bushOverlay.classList.remove('worn');
      tabletAnim.classList.remove('flip-up', 'flip-down');
    }
  }, 250);

  // Реакция на плашки по наведению
  let bushReady = true;
  bushBar.addEventListener('mouseenter', () => {
    if (!bushReady) return;
    bushReady = false;
    const btn = findGameButton('куст');
    if (btn) {
      btn.click();
      toggleBushVisual();
    }
  });
  bushBar.addEventListener('mouseleave', () => { bushReady = true; });

  let camReady = true;
  camBar.addEventListener('mouseenter', () => {
    if (!camReady) return;
    camReady = false;
    const btn = findGameButton('камеры');
    if (btn) {
      btn.click();
      toggleCamVisual();
    }
  });
  camBar.addEventListener('mouseleave', () => { camReady = true; });

  // Синхронизация при нажатии клавиш C / Tab / S
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyC') toggleBushVisual();
    if (e.code === 'Tab' || e.code === 'KeyS') toggleCamVisual();
  });

  ventZone.addEventListener('click', () => {
    const btn = findGameButton('вентиляция');
    if (btn) btn.click();
  });
})();
