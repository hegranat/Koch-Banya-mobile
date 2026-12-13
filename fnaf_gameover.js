(function() {
  const style = document.createElement('style');
  style.textContent = `
    #gameover-screen {
      background:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 3px),
        #050608 !important;
      cursor: pointer !important;
      overflow: hidden !important;
      user-select: none !important;
      font-family: 'Courier New', Courier, monospace !important;
    }

    #gameover-screen > div:not(#fnaf1-go-wrap) {
      display: none !important;
    }

    /* Помехи как в меню, но ярче и гуще */
    #fnaf1-go-static {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      opacity: 0.35;
      pointer-events: none;
      z-index: 1;
    }

    /* Центрирование надписи game over */
    #fnaf1-go-wrap {
      position: fixed;
      inset: 0;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      background: radial-gradient(circle, transparent 40%, rgba(0, 0, 0, 0.85) 100%);
    }

    /* Шрифт и глитч-эффект точно как в главном меню */
    #fnaf1-go-text {
      font-family: 'Courier New', Courier, monospace;
      font-size: clamp(36px, 6vw, 64px);
      font-weight: normal;
      color: #ffffff;
      letter-spacing: 4px;
      text-transform: lowercase;
      text-shadow: 2px 0 rgba(255, 0, 0, 0.55), -2px 0 rgba(0, 255, 255, 0.55), 0 0 12px rgba(0, 0, 0, 0.9);
      animation: goFlicker 3.2s infinite;
    }

    @keyframes goFlicker {
      0%, 92%, 100% { opacity: 1; transform: translateX(0); }
      93% { opacity: 0.45; transform: translateX(-5px); }
      94% { opacity: 0.95; transform: translateX(4px); }
      95% { opacity: 0.35; transform: translateX(0); }
    }
  `;
  document.head.appendChild(style);

  const goScreen = document.getElementById('gameover-screen');
  if (!goScreen) return;

  // Горизонтальные VHS-помехи как в главном меню, но более насыщенные
  const W = 480, H = 270;
  const canvas = document.createElement('canvas');
  canvas.id = 'fnaf1-go-static';
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { alpha: false });
  goScreen.appendChild(canvas);

  const wrap = document.createElement('div');
  wrap.id = 'fnaf1-go-wrap';
  wrap.innerHTML = `<div id="fnaf1-go-text">game over</div>`;
  goScreen.appendChild(wrap);

  const frames = [];
  for (let f = 0; f < 6; f++) {
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const octx = off.getContext('2d');
    const img = octx.createImageData(W, H);
    for (let i = 0; i < img.data.length; i += 4) {
      const streak = (i % 12 === 0) ? (Math.random() * 255) | 0 : ((img.data[i - 4] || 0) * 0.88) | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = streak;
      img.data[i + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    frames.push(off);
  }

  let frameIdx = 0, tick = 0;
  function renderGoStatic() {
    if (getComputedStyle(goScreen).display !== 'none' && (++tick % 2 === 0)) {
      frameIdx = (frameIdx + 1) % frames.length;
      ctx.drawImage(frames[frameIdx], 0, 0);

      // Бегущие полосы развёртки и вспышки сбоя
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(0, (tick * 4) % H, W, 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(0, (H - (tick * 8) % H), W, 3);

      if (Math.random() < 0.25) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(0, Math.random() * H, W, 3 + Math.random() * 14);
      }
    }
    requestAnimationFrame(renderGoStatic);
  }
  requestAnimationFrame(renderGoStatic);

  // Клик в любое место экрана возвращает в главное меню
  goScreen.addEventListener('click', () => {
    const toMenuBtn = document.getElementById('btn-to-menu');
    if (toMenuBtn) {
      toMenuBtn.click();
    } else {
      goScreen.style.display = 'none';
      const menu = document.getElementById('menu-screen');
      if (menu) menu.style.display = 'flex';
    }
  });
})();
