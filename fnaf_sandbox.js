(function() {
  window.isGodMode = false;
  window.freezeBrothers = true;

  const badge = document.createElement('div');
  badge.style.cssText = `
    position: fixed; top: 12px; left: 50%; transform: translateX(-50%);
    background: rgba(20, 60, 30, 0.85); border: 1px solid #2ecc71;
    color: #2ecc71; font: bold 13px monospace; padding: 5px 12px;
    border-radius: 4px; z-index: 950; pointer-events: none; display: none;
  `;
  document.body.appendChild(badge);

  let frames = 0, lastTime = performance.now(), currentFps = '--';

  function updateBadge() {
    const aiText = window.freezeBrothers ? 'БРАТЬЯ: СТОП [B]' : 'БРАТЬЯ: ХОДЯТ [B]';
    badge.textContent = `🧪 ТЕСТ: БЕССМЕРТИЕ | ${aiText} | FPS: ${currentFps}`;
  }

  function trackFPS(now) {
    if (window.isGodMode) {
      frames++;
      if (now - lastTime >= 1000) {
        currentFps = Math.round((frames * 1000) / (now - lastTime));
        updateBadge();
        frames = 0;
        lastTime = now;
      }
    }
    requestAnimationFrame(trackFPS);
  }
  requestAnimationFrame(trackFPS);

  window.addEventListener('keydown', (e) => {
    if (window.isGodMode && e.code === 'KeyB') {
      window.freezeBrothers = !window.freezeBrothers;
      updateBadge();
    }
  });

  const startBtn = document.getElementById('btn-start') ||
    Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('НАЧАТЬ СМЕНУ'));

  if (startBtn && !document.getElementById('god-btn')) {
    const btn = document.createElement('button');
    btn.id = 'god-btn';
    btn.className = 'menu-btn';
    btn.style.cssText = 'margin-top: 8px; background: #1e5631; border: 2px solid #2ecc71; color: #fff; width: 100%;';
    btn.textContent = '🧪 ТЕСТОВАЯ НОЧЬ (БЕССМЕРТИЕ)';
    btn.onclick = () => {
      window.isGodMode = true;
      window.freezeBrothers = true;
      frames = 0;
      lastTime = performance.now();
      updateBadge();
      badge.style.display = 'block';
      startBtn.click();
    };
    startBtn.parentElement.insertBefore(btn, startBtn.nextSibling);
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('button')?.textContent?.includes('ГЛАВНОЕ МЕНЮ')) {
      window.isGodMode = false;
      badge.style.display = 'none';
    }
  });
})();
