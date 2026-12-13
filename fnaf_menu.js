(function() {
  const NIGHT_DIFFS = [0.75, 1.0, 1.3, 1.65, 2.0, 2.4];

  function getSavedNight() {
    const n = parseInt(localStorage.getItem('koch_banya_night') || '1', 10);
    return Math.max(1, Math.min(6, isNaN(n) ? 1 : n));
  }

  function setSavedNight(n) {
    const clamped = Math.max(1, Math.min(6, n));
    localStorage.setItem('koch_banya_night', String(clamped));
    return clamped;
  }

  window.getSavedNight = getSavedNight;
  window.setSavedNight = setSavedNight;

  const style = document.createElement('style');
  style.textContent = `
    #menu-screen {
      justify-content: center !important;
      align-items: flex-start !important;
      padding: 6vh 8vw !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      font-family: 'Courier New', Courier, monospace !important;
      background:
        linear-gradient(90deg, rgba(0, 0, 0, 0.86) 0%, rgba(0, 0, 0, 0.42) 50%, rgba(0, 0, 0, 0.15) 100%),
        repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 3px),
        url('images/menu_back.png') center center / cover no-repeat !important;
    }

    #pause-screen, #gameover-screen {
      justify-content: center !important;
      align-items: center !important;
      background: rgba(5, 7, 10, 0.88) !important;
      font-family: 'Courier New', Courier, monospace !important;
    }

    #menu-static-canvas {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 1; opacity: 0.16;
    }

    #menu-screen > div:not(#fnaf1-ui) {
      display: none !important;
    }

    #fnaf1-ui {
      position: relative;
      z-index: 950;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: flex-start;
      text-align: left !important;
      gap: 38px;
      padding-top: 2vh;
      width: 100%;
      max-width: 520px;
      color: #ffffff;
      user-select: none;
    }

    #fnaf1-title {
      font-size: clamp(28px, 4.8vw, 48px);
      line-height: 1.15;
      font-weight: normal;
      letter-spacing: 2px;
      margin: 0;
      text-align: left !important;
      text-shadow: 2px 0 rgba(255,0,0,0.4), -2px 0 rgba(0,255,255,0.4);
      animation: fnaf1Flicker 4s infinite;
    }
    @keyframes fnaf1Flicker {
      0%, 93%, 100% { opacity: 1; transform: translateX(0); }
      94% { opacity: 0.45; transform: translateX(-4px); }
      95% { opacity: 0.95; transform: translateX(3px); }
      96% { opacity: 0.35; transform: translateX(0); }
    }

    .fnaf1-nav {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
      margin: 0;
    }
    .fnaf1-item {
      font-size: clamp(22px, 3.2vw, 32px);
      color: #e4e4e7;
      cursor: pointer;
      padding-left: 44px;
      text-align: left !important;
      position: relative;
      transition: color 0.1s;
    }
    .fnaf1-item:hover, .fnaf1-item.selected {
      color: #ffffff;
    }
    .fnaf1-item:hover::before, .fnaf1-item.selected::before {
      content: ">>";
      position: absolute;
      left: 0;
      color: #ffffff;
    }
    #fnaf1-continue-sub {
      display: block;
      font-size: 16px;
      color: #a1a1aa;
      margin-top: 2px;
      letter-spacing: 1px;
    }

    #fnaf1-extra-box {
      display: none;
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
      background: rgba(5, 6, 8, 0.85);
      border: 2px solid #ffffff;
      padding: 18px 22px;
      margin: 0;
      width: 100%;
      max-width: 400px;
      box-sizing: border-box;
    }
    .fnaf1-extra-row {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      width: 100%;
      gap: 6px;
      font-size: 15px;
      color: #ffffff;
      text-align: left;
    }
    .fnaf1-extra-row input[type="range"] {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 2px;
      background: rgba(255, 255, 255, 0.45);
      outline: none;
      margin: 8px 0;
      cursor: pointer;
    }
    .fnaf1-extra-row input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 12px;
      height: 18px;
      background: #ffffff;
      border: none;
      border-radius: 0px;
      cursor: pointer;
    }
    .fnaf1-extra-row input[type="range"]::-moz-range-thumb {
      width: 12px;
      height: 18px;
      background: #ffffff;
      border: none;
      border-radius: 0px;
      cursor: pointer;
    }

    .fnaf1-extra-btn {
      font-family: 'Courier New', Courier, monospace;
      font-size: 18px;
      color: #e4e4e7;
      background: transparent;
      border: none;
      padding: 4px 0 4px 32px;
      margin-top: 6px;
      cursor: pointer;
      text-align: left;
      position: relative;
    }
    .fnaf1-extra-btn::before {
      content: ">>";
      position: absolute;
      left: 0;
      color: #ffffff;
    }
    .fnaf1-extra-btn:hover {
      color: #ffffff;
      text-shadow: 0 0 6px rgba(255, 255, 255, 0.6);
    }

    #fnaf1-ver {
      position: fixed; left: 16px; bottom: 12px;
      font-size: 14px; color: #e4e4e7; z-index: 951; pointer-events: none;
    }
    #fnaf1-copy {
      position: fixed; right: 16px; bottom: 12px;
      font-size: 14px; color: #e4e4e7; z-index: 951; pointer-events: auto;
    }
  `;
  document.head.appendChild(style);

  const menuEl = document.getElementById('menu-screen');
  if (!menuEl) return;

  const origDiff = document.getElementById('opt-diff');
  if (origDiff) {
    origDiff.innerHTML = NIGHT_DIFFS.map((d, i) => `<option value="${d}">Night ${i + 1}</option>`).join('');
  }

  const ui = document.createElement('div');
  ui.id = 'fnaf1-ui';
  ui.innerHTML = `
    <h1 id="fnaf1-title">Five<br>Nights<br>at<br>Koch Banya's</h1>

    <div class="fnaf1-nav" id="fnaf1-main-nav">
      <div class="fnaf1-item selected" id="fnaf1-newgame">New Game</div>
      <div class="fnaf1-item" id="fnaf1-continue" style="display:none;">
        Continue
        <span id="fnaf1-continue-sub">Night 1</span>
      </div>
      <div class="fnaf1-item" id="fnaf1-extra-open">Extra</div>
      <div class="fnaf1-item" id="fnaf1-exit-game">Exit</div>
    </div>

    <div id="fnaf1-extra-box">
      <div style="font-size:18px; color:#fff; border-bottom:1px solid rgba(255,255,255,0.4); width:100%; padding-bottom:6px;">EXTRA / НАСТРОЙКИ</div>

      <div class="fnaf1-extra-row">
        <label>Чувствительность обзора:</label>
        <input type="range" id="fnaf1-sens-proxy" min="0.5" max="2.5" step="0.1">
      </div>

      <div class="fnaf1-extra-row">
        <label>Громкость звука:</label>
        <input type="range" id="fnaf1-vol-proxy" min="0" max="1" step="0.05">
      </div>

      <button class="fnaf1-extra-btn" id="fnaf1-god-start">Тестовая ночь (Бессмертие)</button>
      <div class="fnaf1-item" id="fnaf1-extra-back" style="font-size:18px; padding-left:32px; margin-top:4px;">Back</div>
    </div>

    <div id="fnaf1-ver">v 1.3 beta</div>
    <div id="fnaf1-copy">2026 @h3granat</div>
  `;
  menuEl.appendChild(ui);

  const origSens = document.getElementById('opt-sens');
  const proxySens = document.getElementById('fnaf1-sens-proxy');
  if (origSens && proxySens) {
    proxySens.value = origSens.value;
    proxySens.oninput = () => {
      origSens.value = proxySens.value;
      origSens.dispatchEvent(new Event('input'));
    };
  }

  const origVol = document.getElementById('opt-vol');
  const proxyVol = document.getElementById('fnaf1-vol-proxy');
  if (origVol && proxyVol) {
    proxyVol.value = origVol.value;
    proxyVol.oninput = () => {
      origVol.value = proxyVol.value;
      origVol.dispatchEvent(new Event('input'));
    };
  }

  const newBtn = document.getElementById('fnaf1-newgame');
  const contBtn = document.getElementById('fnaf1-continue');
  const contSub = document.getElementById('fnaf1-continue-sub');
  const extraBtn = document.getElementById('fnaf1-extra-open');
  const exitBtn = document.getElementById('fnaf1-exit-game');
  const backBtn = document.getElementById('fnaf1-extra-back');
  const mainNav = document.getElementById('fnaf1-main-nav');
  const extraBox = document.getElementById('fnaf1-extra-box');

  function updateContinueUI() {
    const saved = getSavedNight();
    if (saved > 1) {
      contBtn.style.display = 'block';
      contSub.textContent = `Night ${saved}`;
    } else {
      contBtn.style.display = 'none';
    }
  }
  window.updateMenuNightUI = updateContinueUI;
  updateContinueUI();

  function selectNav(el) {
    [newBtn, contBtn, extraBtn, exitBtn].forEach(b => b.classList.remove('selected'));
    el.classList.add('selected');
  }
  newBtn.onmouseenter = () => selectNav(newBtn);
  contBtn.onmouseenter = () => selectNav(contBtn);
  extraBtn.onmouseenter = () => selectNav(extraBtn);
  exitBtn.onmouseenter = () => selectNav(exitBtn);

  exitBtn.onclick = () => {
    if (typeof nw !== 'undefined' && nw.App) {
      nw.App.quit();
    } else {
      window.close();
    }
  };

  function launchNight(nightNum) {
    window.isGodMode = false;
    window.freezeBrothers = false;
    window.currentNight = nightNum;
    if (origDiff) {
      origDiff.selectedIndex = nightNum - 1;
      origDiff.dispatchEvent(new Event('change'));
    }
    const origStart = document.getElementById('btn-start');
    if (origStart) origStart.click();
  }

  newBtn.onclick = () => {
    setSavedNight(1);
    updateContinueUI();
    launchNight(1);
  };

  contBtn.onclick = () => {
    launchNight(getSavedNight());
  };

  extraBtn.onclick = () => {
    mainNav.style.display = 'none';
    extraBox.style.display = 'flex';
  };

  backBtn.onclick = () => {
    extraBox.style.display = 'none';
    mainNav.style.display = 'flex';
  };

  document.getElementById('fnaf1-god-start').onclick = () => {
    window.isGodMode = true;
    const godTrigger = document.getElementById('god-btn');
    if (godTrigger) {
      godTrigger.click();
    } else {
      window.freezeBrothers = true;
      document.getElementById('btn-start')?.click();
    }
  };

  const W = 480, H = 270;
  const canvas = document.createElement('canvas');
  canvas.id = 'menu-static-canvas';
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { alpha: false });
  menuEl.insertBefore(canvas, menuEl.firstChild);

  const frames = [];
  for (let f = 0; f < 6; f++) {
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const octx = off.getContext('2d');
    const img = octx.createImageData(W, H);
    for (let i = 0; i < img.data.length; i += 4) {
      const streak = (i % 16 === 0) ? (Math.random() * 220) | 0 : ((img.data[i - 4] || 0) * 0.85) | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = streak;
      img.data[i + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    frames.push(off);
  }

  let idx = 0, tick = 0;
  function renderMenuStatic() {
    if (getComputedStyle(menuEl).display !== 'none' && (++tick % 2 === 0)) {
      idx = (idx + 1) % frames.length;
      ctx.drawImage(frames[idx], 0, 0);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(0, (tick * 3) % H, W, 14);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(0, (H - (tick * 7) % H), W, 2);
    }
    requestAnimationFrame(renderMenuStatic);
  }
  requestAnimationFrame(renderMenuStatic);
})();
