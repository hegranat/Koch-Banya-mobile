(function() {
  const style = document.createElement('style');
  style.textContent = `
    #fnaf-cam-static {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      pointer-events: none; z-index: 860; display: none;
      opacity: 0.28;
    }
    #fnaf-cam-scanlines {
      position: fixed; inset: 0; pointer-events: none;
      z-index: 861; display: none;
      background:
        repeating-linear-gradient(
          0deg,
          rgba(0, 0, 0, 0.35) 0px,
          rgba(0, 0, 0, 0.35) 1px,
          transparent 1px,
          transparent 3px
        ),
        radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.72) 100%);
    }
    #fnaf1-cam-frame {
      position: fixed;
      inset: 14px;
      border: 2px solid rgba(255, 255, 255, 0.85);
      pointer-events: none;
      z-index: 862;
      display: none;
    }
    #fnaf1-rec-dot {
      position: fixed;
      top: 105px;
      left: 26px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #ef4444;
      box-shadow: 0 0 8px rgba(239, 68, 68, 0.8);
      pointer-events: none;
      z-index: 863;
      display: none;
      animation: recBlink 1.4s steps(1) infinite;
    }
    @keyframes recBlink {
      0%, 50% { opacity: 1; }
      51%, 100% { opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  const W = 640, H = 360;
  const staticCanvas = document.createElement('canvas');
  staticCanvas.id = 'fnaf-cam-static';
  staticCanvas.width = W;
  staticCanvas.height = H;
  const staticCtx = staticCanvas.getContext('2d', { alpha: false });

  const noiseFrames = [];
  for (let f = 0; f < 6; f++) {
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const octx = off.getContext('2d');
    const img = octx.createImageData(W, H);
    const d = img.data;

    let streakVal = 0;
    let streakLen = 0;

    for (let i = 0; i < d.length; i += 4) {
      if (streakLen <= 0) {
        const isBright = Math.random() < 0.06;
        streakVal = isBright ? (180 + Math.random() * 75) | 0 : (Math.random() * 45) | 0;
        streakLen = isBright ? (6 + Math.floor(Math.random() * 24)) : (4 + Math.floor(Math.random() * 14));
      }
      streakLen--;
      d[i] = d[i + 1] = d[i + 2] = streakVal;
      d[i + 3] = 255;
      streakVal = (streakVal * 0.94) | 0;
    }
    octx.putImageData(img, 0, 0);
    noiseFrames.push(off);
  }

  const scanlines = document.createElement('div');
  scanlines.id = 'fnaf-cam-scanlines';

  const camFrame = document.createElement('div');
  camFrame.id = 'fnaf1-cam-frame';

  const recDot = document.createElement('div');
  recDot.id = 'fnaf1-rec-dot';

  document.body.appendChild(staticCanvas);
  document.body.appendChild(scanlines);
  document.body.appendChild(camFrame);
  document.body.appendChild(recDot);

  let staticBoost = 0, frameIdx = 0, tick = 0;
  let lastOlderPos = null;
  let lastYoungerPos = null;

  document.addEventListener('click', (e) => {
    if (e.target.closest('.map-room') || e.target.closest('button')?.textContent?.includes('CAM')) {
      staticBoost = 7;
    }
  });

  const waitR = setInterval(() => {
    if (typeof GameRenderer !== 'undefined' && GameRenderer.prototype.draw) {
      const origDraw = GameRenderer.prototype.draw;
      GameRenderer.prototype.draw = function(state) {
        origDraw.call(this, state);
        const camOn = !!(state.running && state.camOpen);
        staticCanvas.style.display = camOn ? 'block' : 'none';
        scanlines.style.display = camOn ? 'block' : 'none';
        camFrame.style.display = camOn ? 'block' : 'none';
        recDot.style.display = camOn ? 'block' : 'none';

        if (lastOlderPos !== null && (state.olderPos !== lastOlderPos || state.youngerPos !== lastYoungerPos)) {
          if (camOn) {
            staticBoost = 18;
          }
        }
        lastOlderPos = state.olderPos;
        lastYoungerPos = state.youngerPos;

        if (camOn && (++tick % 2 === 0)) {
          frameIdx = (frameIdx + 1) % noiseFrames.length;
          staticCtx.drawImage(noiseFrames[frameIdx], 0, 0);

          staticCtx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          staticCtx.fillRect(0, (tick * 5) % H, W, 8);

          if (Math.random() < 0.18 || staticBoost > 8) {
            staticCtx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            staticCtx.fillRect(0, Math.random() * H, W, 3 + Math.random() * 10);
          }

          staticCanvas.style.opacity = staticBoost > 0 ? '0.78' : '0.28';
          if (staticBoost > 0) staticBoost--;
        }
      };
      clearInterval(waitR);
    }
  }, 50);
})();
