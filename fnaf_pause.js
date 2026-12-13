(function() {
  const style = document.createElement('style');
  style.textContent = `
    #pause-screen {
      background: rgba(0, 0, 0, 0.65) !important;
      font-family: 'Courier New', Courier, monospace !important;
      user-select: none !important;
      z-index: 980 !important;
    }

    /* Прячем старую зелёную коробку с кнопками и подсказкой */
    #pause-screen > div:not(#fnaf1-pause-ui) {
      display: none !important;
    }

    #fnaf1-pause-ui {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: #ffffff;
    }

    #fnaf1-pause-title {
      font-size: clamp(54px, 9vw, 92px);
      font-weight: normal;
      letter-spacing: 6px;
      margin: 0 0 24px 0;
      color: #ffffff;
      text-shadow: 3px 3px 0 #000000;
    }

    .fnaf1-pause-item {
      font-size: clamp(24px, 3.8vw, 38px);
      color: #e4e4e7;
      cursor: pointer;
      margin: 8px 0;
      letter-spacing: 3px;
      position: relative;
      padding: 4px 54px;
      text-shadow: 2px 2px 0 #000000;
      transition: color 0.1s;
    }

    .fnaf1-pause-item:hover, .fnaf1-pause-item.selected {
      color: #ffffff;
    }

    .fnaf1-pause-item:hover::before, .fnaf1-pause-item.selected::before {
      content: ">>";
      position: absolute;
      left: 0;
      color: #ffffff;
    }
  `;
  document.head.appendChild(style);

  const pauseScreen = document.getElementById('pause-screen');
  if (!pauseScreen) return;

  const ui = document.createElement('div');
  ui.id = 'fnaf1-pause-ui';
  ui.innerHTML = `
    <div id="fnaf1-pause-title">PAUSE</div>
    <div class="fnaf1-pause-item selected" id="fnaf1-pause-cont">CONTINUE</div>
    <div class="fnaf1-pause-item" id="fnaf1-pause-menu">MENU</div>
  `;
  pauseScreen.appendChild(ui);

  const contItem = document.getElementById('fnaf1-pause-cont');
  const menuItem = document.getElementById('fnaf1-pause-menu');

  contItem.onmouseenter = () => {
    contItem.classList.add('selected');
    menuItem.classList.remove('selected');
  };
  menuItem.onmouseenter = () => {
    menuItem.classList.add('selected');
    contItem.classList.remove('selected');
  };

  // Нажатие CONTINUE — вызываем стандартную кнопку продолжения или Esc
  contItem.onclick = () => {
    const origResume = document.getElementById('btn-resume') || pauseScreen.querySelector('button');
    if (origResume) {
      origResume.click();
    } else {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' }));
    }
  };

  // Нажатие MENU — выход в главное меню
  menuItem.onclick = () => {
    const buttons = Array.from(pauseScreen.querySelectorAll('button'));
    const origMenuBtn = document.getElementById('btn-pause-menu') || buttons[1] || document.getElementById('btn-to-menu');
    if (origMenuBtn) {
      origMenuBtn.click();
    } else {
      pauseScreen.style.display = 'none';
      const menu = document.getElementById('menu-screen');
      if (menu) menu.style.display = 'flex';
    }
  };
})();
