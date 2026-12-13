(function() {
  const style = document.createElement('style');
  style.textContent = `
    .cam-btn { display: none !important; }

    /* Убираем лишнюю коробку, заголовки и подсказки — оставляем только саму кнопку */
    #cam-panel {
      left: 24px !important;
      right: auto !important;
      bottom: 66px !important;
      z-index: 920 !important;
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
      width: auto !important;
    }

    #cam-panel h2, #cam-panel h3, #cam-panel p, #cam-panel hr, #cam-panel span, #cam-panel label {
      display: none !important;
    }

    /* Кнопка действия точно как на макете */
    #btn-cam-action {
      display: block !important;
      background: rgba(15, 17, 20, 0.55) !important;
      border: 4px solid #d4d4d8 !important;
      border-radius: 0px !important;
      color: #ffffff !important;
      font-family: 'Courier New', Courier, monospace !important;
      font-size: 16px !important;
      font-weight: bold !important;
      text-transform: uppercase !important;
      letter-spacing: 2px !important;
      padding: 10px 24px !important;
      cursor: pointer !important;
      transition: background 0.1s, transform 0.1s !important;
      text-shadow: 2px 2px 0 #000 !important;
    }
    #btn-cam-action:hover {
      background: rgba(255, 255, 255, 0.22) !important;
      border-color: #ffffff !important;
    }
    #btn-cam-action:active {
      transform: scale(0.98) !important;
    }

    /* Индикатор-батарейка под кнопкой (ковши / веники) */
    #fnaf-cam-meter {
      display: flex;
      align-items: center;
      margin-top: 10px;
    }
    .fnaf-meter-body {
      height: 32px;
      border: 3px solid #d4d4d8;
      padding: 3px;
      display: flex;
      gap: 4px;
      background: rgba(10, 12, 16, 0.65);
      box-sizing: border-box;
    }
    .fnaf-meter-tip {
      display: none !important;
    }
    .fnaf-meter-cell {
      width: 18px;
      height: 100%;
      background: #d4d4d8;
    }
    .fnaf-meter-cell.empty {
      background: transparent;
    }

    /* Мини-карта в правом нижнем углу */
    #fnaf-minimap {
      position: fixed;
      right: 24px;
      bottom: 66px;
      width: 260px;
      height: 195px;
      z-index: 920;
      display: none;
      user-select: none;
      font-family: monospace;
    }
    #fnaf-minimap svg { width: 100%; height: 100%; overflow: visible; }
    .map-room {
      fill: rgba(25, 28, 32, 0.88);
      stroke: #d4d4d8;
      stroke-width: 4;
      cursor: pointer;
      transition: fill 0.15s;
    }
    .map-room:hover { fill: rgba(65, 72, 80, 0.95); }
    .map-room.active {
      fill: rgba(46, 160, 67, 0.85);
      stroke: #ffffff;
      animation: camPulse 1.2s infinite;
    }
    @keyframes camPulse {
      0%, 100% { fill: rgba(46, 160, 67, 0.85); }
      50%      { fill: rgba(70, 210, 95, 0.95); }
    }
    .map-office { fill: rgba(25, 28, 32, 0.88); stroke: #d4d4d8; stroke-width: 4; }
    .map-wall { fill: none; stroke: #d4d4d8; stroke-width: 4; }
    .map-text {
      fill: #ffffff;
      font-size: 15px;
      font-weight: bold;
      text-anchor: middle;
      pointer-events: none;
    }
  `;
  document.head.appendChild(style);
  // Добавляем шкалу-батарейку прямо под кнопкой действия
  const camPanel = document.getElementById('cam-panel');
  const actionBtn = document.getElementById('btn-cam-action');
  const meterWrap = document.createElement('div');
  meterWrap.id = 'fnaf-cam-meter';
  meterWrap.innerHTML = `
    <div class="fnaf-meter-body" id="fnaf-meter-cells"></div>
    <div class="fnaf-meter-tip"></div>
  `;
  if (camPanel && actionBtn) {
    camPanel.appendChild(meterWrap);
    // Переносим кнопку прямо над счётчиком и скрываем все остальные надписи и линии
    camPanel.insertBefore(actionBtn, meterWrap);
    Array.from(camPanel.children).forEach((child) => {
      if (child !== actionBtn && child !== meterWrap) {
        child.style.display = 'none';
      }
    });
  }


  const meterCellsBox = document.getElementById('fnaf-meter-cells');
  const meterTip = meterWrap.querySelector('.fnaf-meter-tip');

  // Векторная мини-карта
  const mapBox = document.createElement('div');
  mapBox.id = 'fnaf-minimap';
  mapBox.innerHTML = `
    <svg viewBox="0 0 280 210">
      <line x1="195" y1="68" x2="195" y2="132" class="map-wall" />
      <line x1="225" y1="68" x2="225" y2="132" class="map-wall" />
      <polyline points="68,68 68,172 152,172" class="map-wall" />
      <rect id="map-btn-2" x="8" y="8" width="120" height="60" class="map-room" />
      <text x="68" y="43" class="map-text">CAM 2</text>
      <rect id="map-btn-1" x="152" y="8" width="120" height="60" class="map-room active" />
      <text x="212" y="43" class="map-text">CAM 1</text>
      <rect x="152" y="132" width="120" height="70" class="map-office" />
      <rect x="200" y="146" width="24" height="24" fill="#d4d4d8" />
      <text x="212" y="191" class="map-text">YOU</text>
    </svg>
  `;
  document.body.appendChild(mapBox);

  let currentCam = 1;

  function switchCam(camId) {
    currentCam = camId;
    document.getElementById('map-btn-1').classList.toggle('active', camId === 1);
    document.getElementById('map-btn-2').classList.toggle('active', camId === 2);

    const origBtn = document.querySelector(`.cam-btn[data-cam="${camId}"]`);
    if (origBtn) origBtn.click();
  }

  document.getElementById('map-btn-1').addEventListener('click', () => switchCam(1));
  document.getElementById('map-btn-2').addEventListener('click', () => switchCam(2));

  // Синхронизируем мини-карту, текст кнопки и деления шкалы с игровым циклом
  const waitCam = setInterval(() => {
    if (typeof GameRenderer !== 'undefined' && GameRenderer.prototype.draw) {
      const origDraw = GameRenderer.prototype.draw;
      GameRenderer.prototype.draw = function(state) {
        origDraw.call(this, state);
        const showCamUI = !!(state.running && state.camOpen);
        mapBox.style.display = showCamUI ? 'block' : 'none';
        if (camPanel) camPanel.style.display = showCamUI ? 'block' : 'none';
        if (!showCamUI) return;

        if (state.activeCam !== currentCam) {
          currentCam = state.activeCam;
          document.getElementById('map-btn-1').classList.toggle('active', currentCam === 1);
          document.getElementById('map-btn-2').classList.toggle('active', currentCam === 2);
        }

        // Обновляем короткую подпись на кнопке и деления индикатора
        if (actionBtn && meterCellsBox) {
          const isCam1 = state.activeCam === 1;
          actionBtn.textContent = isCam1 ? 'ПОДДАТЬ ПАРУ [E]' : 'ВСТРЯХНУТЬ ВЕНИКИ [Q]';

          const maxVal = isCam1 ? 6 : 5;
          const curVal = isCam1 ? (state.waterLadles || 0) : (state.broomUses || 0);

          if (meterCellsBox.children.length !== maxVal) {
            meterCellsBox.innerHTML = '';
            for (let i = 0; i < maxVal; i++) {
              const cell = document.createElement('div');
              cell.className = 'fnaf-meter-cell';
              meterCellsBox.appendChild(cell);
            }
          }

          Array.from(meterCellsBox.children).forEach((c, idx) => {
            c.classList.toggle('empty', idx >= curVal);
          });
          if (meterTip) {
            meterTip.style.background = curVal > 0 ? '#d4d4d8' : 'transparent';
          }
        }
      };
      clearInterval(waitCam);
    }
  }, 50);
})();
