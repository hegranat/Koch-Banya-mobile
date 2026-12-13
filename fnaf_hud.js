(function() {
  const style = document.createElement('style');
  style.textContent = `
    .hud-top, #hud, .top-bar, .stats-panel, .hint-bar, .controls-hint, #btn-flashlight {
      display: none !important;
    }

    #fnaf-bush-bar, #fnaf-cam-bar {
      bottom: 12px !important;
      height: 36px !important;
      border-radius: 0px !important;
      background: rgba(10, 12, 16, 0.55) !important;
      align-items: center !important;
      justify-content: center !important;
      font-size: 0 !important;
    }

    #fnaf-bush-bar {
      left: 4vw !important;
      width: 44vw !important;
      border: 2px solid rgba(255, 130, 130, 0.9) !important;
    }
    #fnaf-bush-bar:hover { background: rgba(255, 80, 80, 0.25) !important; }
    #fnaf-bush-bar::after {
      content: "";
      width: 58px;
      height: 18px;
      background: #ff9e9e;
      clip-path: polygon(0 0, 50% 35%, 100% 0, 100% 25%, 50% 60%, 0 25%, 0 45%, 50% 80%, 100% 45%, 100% 70%, 50% 100%, 0 70%);
    }

    #fnaf-cam-bar {
      right: 4vw !important;
      left: auto !important;
      width: 44vw !important;
      border: 2px solid rgba(255, 255, 255, 0.9) !important;
    }
    #fnaf-cam-bar:hover { background: rgba(255, 255, 255, 0.25) !important; }
    #fnaf-cam-bar::after {
      content: "";
      width: 58px;
      height: 18px;
      background: #ffffff;
      clip-path: polygon(0 0, 50% 35%, 100% 0, 100% 25%, 50% 60%, 0 25%, 0 45%, 50% 80%, 100% 45%, 100% 70%, 50% 100%, 0 70%);
    }

    #fnaf2-tl-hud {
      position: fixed; top: 16px; left: 20px; z-index: 910;
      display: none; flex-direction: column; gap: 10px;
      font-family: 'Courier New', Courier, monospace; color: #ffffff;
      user-select: none; pointer-events: none; text-shadow: 2px 2px 0 #000;
    }
    .fnaf2-label { font-size: 14px; letter-spacing: 1px; margin-bottom: 3px; }
    .fnaf2-battery-wrap { display: flex; align-items: center; }
    .fnaf2-battery-body {
      width: 78px; height: 28px; border: 3px solid #ffffff; padding: 3px;
      display: flex; gap: 3px; background: rgba(0, 0, 0, 0.55); box-sizing: border-box;
    }
    .fnaf2-battery-tip { width: 5px; height: 12px; background: #ffffff; }
    .fnaf2-cell { flex: 1; height: 100%; background: #ffffff; }

    #fnaf2-tr-hud {
      position: fixed; top: 16px; right: 22px; z-index: 910;
      display: none; flex-direction: column; align-items: flex-end;
      font-family: 'Courier New', Courier, monospace; color: #ffffff;
      user-select: none; pointer-events: none; text-shadow: 2px 2px 0 #000;
    }
    #fnaf2-night-txt { font-size: 20px; font-weight: bold; letter-spacing: 1px; }
    #fnaf2-time-txt { font-size: 28px; font-weight: bold; letter-spacing: 1px; margin-top: 2px; }
  `;
  document.head.appendChild(style);

  const tlHud = document.createElement('div');
  tlHud.id = 'fnaf2-tl-hud';
  tlHud.innerHTML = `
    <div>
      <div class="fnaf2-label">flashlight</div>
      <div class="fnaf2-battery-wrap">
        <div class="fnaf2-battery-body" id="fnaf2-bat-cells">
          <div class="fnaf2-cell"></div><div class="fnaf2-cell"></div><div class="fnaf2-cell"></div><div class="fnaf2-cell"></div>
        </div>
        <div class="fnaf2-battery-tip"></div>
      </div>
    </div>
    <div>
      <div class="fnaf2-label" id="fnaf2-steam-label">steam: 0%</div>
      <div class="fnaf2-battery-body" style="width: 78px; height: 14px; padding: 2px;">
        <div id="fnaf2-steam-fill" style="height: 100%; width: 0%; background: #93c5fd;"></div>
      </div>
    </div>
  `;
  document.body.appendChild(tlHud);

  const trHud = document.createElement('div');
  trHud.id = 'fnaf2-tr-hud';
  trHud.innerHTML = `<div id="fnaf2-night-txt">Night 1</div><div id="fnaf2-time-txt">12 AM</div>`;
  document.body.appendChild(trHud);

  const cells = Array.from(document.querySelectorAll('#fnaf2-bat-cells .fnaf2-cell'));
  const steamLabel = document.getElementById('fnaf2-steam-label');
  const steamFill = document.getElementById('fnaf2-steam-fill');
  const nightTxt = document.getElementById('fnaf2-night-txt');
  const timeTxt = document.getElementById('fnaf2-time-txt');

  // Длительность Ночей 1–6 в секундах (3:00, 3:40, 4:00, 4:30, 4:50, 6:00)
  const NIGHT_DURATIONS = new Array(180, 220, 240, 270, 290, 360);

  const waitHud = setInterval(() => {
    if (typeof GameRenderer !== 'undefined' && GameRenderer.prototype.draw) {
      const origDraw = GameRenderer.prototype.draw;
      GameRenderer.prototype.draw = function(state) {
        origDraw.call(this, state);

        const active = !!state.running && !state.paused;
        tlHud.style.display = active ? 'flex' : 'none';
        trHud.style.display = active ? 'flex' : 'none';

        const bushBar = document.getElementById('fnaf-bush-bar');
        const camBar = document.getElementById('fnaf-cam-bar');
        if (bushBar) bushBar.style.setProperty('display', active ? 'flex' : 'none', 'important');
        if (camBar) camBar.style.setProperty('display', active ? 'flex' : 'none', 'important');

        document.querySelectorAll('div').forEach((el) => {
          if (el.children.length > 0 && el.children.length <= 5 &&
              (el.textContent.includes('Заряд фонарика') || el.textContent.includes('Дачная Баня'))) {
            el.style.setProperty('display', 'none', 'important');
          }
        });

        if (!active) return;

        const bat = Math.max(0, Math.min(100, state.battery || 0));
        const activeCells = bat <= 2 ? 0 : Math.ceil(bat / 25);
        cells.forEach((c, idx) => {
          if (idx >= activeCells) {
            c.style.background = 'transparent';
          } else {
            c.style.background = (bat <= 25) ? '#f87171' : '#ffffff';
          }
        });

        const steam = Math.round(state.steamLevel || 0);
        steamLabel.textContent = `steam: ${steam}%`;
        steamFill.style.width = `${steam}%`;
        steamFill.style.background = steam >= 75 ? '#f87171' : '#93c5fd';

        const diffSel = document.getElementById('opt-diff');
        const nightIdx = diffSel ? diffSel.selectedIndex : ((window.currentNight || 1) - 1);
        nightTxt.textContent = `Night ${nightIdx + 1}`;

        const totalSec = NIGHT_DURATIONS[nightIdx] || 360;
        const secPerHour = totalSec / 6;
        const hour = Math.floor((state.timeSec || 0) / secPerHour);
        timeTxt.textContent = hour === 0 ? '12 AM' : `${hour} AM`;
      };
      clearInterval(waitHud);
    }
  }, 50);
})();
