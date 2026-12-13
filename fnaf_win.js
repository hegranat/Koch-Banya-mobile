(function() {
  const WIN_AUDIO_PATH = 'sounds/win_6am.mp3'; // Путь к твоему звуку победы

  const style = document.createElement('style');
  style.textContent = `
    #fnaf1-win-screen {
      position: fixed;
      inset: 0;
      z-index: 995;
      background:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 4px),
        #000000;
      display: none;
      align-items: center;
      justify-content: center;
      font-family: 'Courier New', Courier, monospace;
      color: #ffffff;
      user-select: none;
      cursor: pointer;
      overflow: hidden;
    }

    #fnaf1-confetti-canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
    }

    .fnaf1-clock-box {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      font-size: clamp(54px, 9vw, 96px);
      font-weight: bold;
      letter-spacing: 4px;
      text-shadow: 0 0 18px rgba(255, 255, 255, 0.55);
    }

    .fnaf1-digit-window {
      height: 1.15em;
      overflow: hidden;
      display: inline-block;
      position: relative;
    }

    .fnaf1-digit-reel {
      display: flex;
      flex-direction: column;
      line-height: 1.15em;
      transform: translateY(0%);
      transition: transform 1.8s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .fnaf1-digit-reel.rolled {
      transform: translateY(-50%);
    }
  `;
  document.head.appendChild(style);

  const winScreen = document.createElement('div');
  winScreen.id = 'fnaf1-win-screen';
  winScreen.innerHTML = `
    <canvas id="fnaf1-confetti-canvas"></canvas>
    <div class="fnaf1-clock-box">
      <div class="fnaf1-digit-window">
        <div class="fnaf1-digit-reel" id="fnaf1-digit-reel">
          <div>5</div>
          <div>6</div>
        </div>
      </div>
      <div style="margin-left: 16px;">AM</div>
    </div>
  `;
  document.body.appendChild(winScreen);

  const cCanvas = document.getElementById('fnaf1-confetti-canvas');
  const cCtx = cCanvas.getContext('2d');
  let confettiActive = false;
  let pieces = [];

  const colors = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#ec4899', '#ffffff'];

  function startConfetti() {
    cCanvas.width = window.innerWidth;
    cCanvas.height = window.innerHeight;
    confettiActive = true;
    pieces = [];

    for (let i = 0; i < 130; i++) {
      pieces.push({
        x: Math.random() * cCanvas.width,
        y: -Math.random() * cCanvas.height,
        w: 8 + Math.random() * 8,
        h: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedY: 2.2 + Math.random() * 3.5,
        speedX: (Math.random() - 0.5) * 2.2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14
      });
    }

    function loopConfetti() {
      if (!confettiActive) return;
      cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);

      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.02) * 0.6;
        p.rot += p.rotSpeed;

        if (p.y > cCanvas.height + 20) {
          p.y = -15;
          p.x = Math.random() * cCanvas.width;
        }

        cCtx.save();
        cCtx.translate(p.x, p.y);
        cCtx.rotate(p.rot);
        cCtx.fillStyle = p.color;
        cCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        cCtx.restore();
      }
      requestAnimationFrame(loopConfetti);
    }
    requestAnimationFrame(loopConfetti);
  }

  const winAudio = new Audio(WIN_AUDIO_PATH);
  winAudio.preload = 'auto';

  const reel = document.getElementById('fnaf1-digit-reel');
  const goScreen = document.getElementById('gameover-screen');

  function closeWinScreen() {
    confettiActive = false;
    winAudio.pause();
    winAudio.currentTime = 0;
    winScreen.style.display = 'none';
    if (goScreen) goScreen.style.display = 'none';

    const toMenuBtn = document.getElementById('btn-to-menu');
    if (toMenuBtn) {
      toMenuBtn.click();
    } else {
      const menu = document.getElementById('menu-screen');
      if (menu) menu.style.display = 'flex';
    }
  }

  winScreen.addEventListener('click', closeWinScreen);

  function triggerWinAnimation() {
    // Если это не тестовая ночь — сохраняем переход на следующую ночь (до 5-й)
    if (!window.isGodMode && !window.freezeBrothers && window.getSavedNight && window.setSavedNight) {
      const cur = window.currentNight || window.getSavedNight();
      if (cur >= window.getSavedNight()) {
        window.setSavedNight(cur + 1);
      }
      if (window.updateMenuNightUI) window.updateMenuNightUI();
    }

    if (goScreen) goScreen.style.display = 'none';

    confettiActive = false;
    cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
    reel.classList.remove('rolled');
    winScreen.style.display = 'flex';

    winAudio.currentTime = 0;
    winAudio.play().catch(() => {});

    // Прокручиваем 5 -> 6 AM
    setTimeout(() => {
      reel.classList.add('rolled');
    }, 800);

    // Запускаем салют из конфетти ровно через 8 секунд
    setTimeout(() => {
      if (winScreen.style.display !== 'none') {
        startConfetti();
      }
    }, 8000);

    winAudio.onended = () => {
      setTimeout(closeWinScreen, 1500);
    };
    setTimeout(() => {
      if (winAudio.paused && winScreen.style.display !== 'none') {
        closeWinScreen();
      }
    }, 15000);
  }

  if (goScreen) {
    const observer = new MutationObserver(() => {
      if (getComputedStyle(goScreen).display !== 'none') {
        const txt = goScreen.textContent.toLowerCase();
        if (txt.includes('побед') || txt.includes('выжил') || txt.includes('6:00') || txt.includes('утра')) {
          triggerWinAnimation();
        }
      }
    });
    observer.observe(goScreen, { attributes: true, attributeFilter: ['style'] });
  }

  // === КНОПКА ОКОНЧАНИЯ В ТЕСТОВОЙ НОЧИ ===
  const testEndBtn = document.createElement('button');
  testEndBtn.textContent = '>> END NIGHT (6 AM)';
  Object.assign(testEndBtn.style, {
    position: 'fixed',
    top: '175px',
    left: '20px',
    zIndex: '945',
    display: 'none',
    background: 'rgba(15, 17, 20, 0.75)',
    border: '2px solid #4ade80',
    borderRadius: '0px',
    color: '#86efac',
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: '13px',
    fontWeight: 'bold',
    padding: '6px 12px',
    cursor: 'pointer',
    letterSpacing: '1px'
  });
  document.body.appendChild(testEndBtn);

  testEndBtn.addEventListener('click', triggerWinAnimation);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Digit0' && (window.isGodMode || window.freezeBrothers)) {
      triggerWinAnimation();
    }
  });

  setInterval(() => {
    const isTest = !!(window.isGodMode || window.freezeBrothers);
    const menuEl = document.getElementById('menu-screen');
    const menuHidden = menuEl && getComputedStyle(menuEl).display === 'none';
    const winHidden = getComputedStyle(winScreen).display === 'none';
    testEndBtn.style.display = (isTest && menuHidden && winHidden) ? 'block' : 'none';
  }, 200);
})();
