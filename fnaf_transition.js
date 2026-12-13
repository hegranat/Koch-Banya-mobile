(function() {
  const MENU_STATIC_FILE = 'sounds/menu_static.mp3'; // Если захочешь вставить свой файл помех меню
  const NIGHT_START_FILE = 'sounds/night_start.mp3'; // Звук при появлении карточки 12:00 AM
  const nightStartAudio = new Audio(NIGHT_START_FILE);
  nightStartAudio.preload = 'auto';

  // === 1. ПЛАВНЫЙ ПЕРЕХОД В ОФИС КАК ВО FNAF 2 ===
  const style = document.createElement('style');
  style.textContent = `
    #fnaf2-fade-curtain {
      position: fixed;
      inset: 0;
      background: #000000;
      z-index: 970;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.85s ease-out;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Courier New', Courier, monospace;
      color: #ffffff;
    }
    #fnaf2-fade-curtain.blackout {
      transition: none;
      opacity: 1;
    }
    #fnaf2-shift-card {
      text-align: center;
      letter-spacing: 3px;
      line-height: 1.6;
      opacity: 0;
      transition: opacity 0.4s ease-in;
    }
    #fnaf2-fade-curtain.blackout #fnaf2-shift-card {
      opacity: 1;
    }
  `;
  document.head.appendChild(style);

  const curtain = document.createElement('div');
  curtain.id = 'fnaf2-fade-curtain';
  curtain.innerHTML = `
    <div id="fnaf2-shift-card">
      <div style="font-size: clamp(44px, 7vw, 76px); font-weight: bold;">12:00 AM</div>
      <div id="fnaf2-shift-night" style="font-size: clamp(28px, 4.5vw, 48px); color: #e4e4e7; margin-top: 8px;">Night 1</div>
    </div>
  `;
  document.body.appendChild(curtain);

  const shiftNightTxt = document.getElementById('fnaf2-shift-night');
  let transitionTimer = null;

  function triggerOfficeTransition() {
    const nightNum = window.currentNight || (window.getSavedNight ? window.getSavedNight() : 1);
    shiftNightTxt.textContent = (window.isGodMode || window.freezeBrothers) ? 'Test Night' : `Night ${nightNum}`;

    // Воспроизводим звук начала ночи
    const volSlider = document.getElementById('opt-vol');
    const userVol = volSlider ? parseFloat(volSlider.value) : 0.8;
    if (userVol > 0.01) {
      nightStartAudio.pause();
      nightStartAudio.currentTime = 0;
      nightStartAudio.volume = Math.max(0, Math.min(1, userVol * 0.9));
      nightStartAudio.play().catch(() => {});
    }

    clearTimeout(transitionTimer);
    curtain.classList.add('blackout');

    // Через 2.2 секунды экран плавно проявляется в офис
    transitionTimer = setTimeout(() => {
      curtain.classList.remove('blackout');
    }, 2200);
  }

  // Перехватываем старт любой ночи (New Game, Continue, Test Night)
  const origStartBtn = document.getElementById('btn-start');
  if (origStartBtn) {
    origStartBtn.addEventListener('click', triggerOfficeTransition);
  }
  const origGodBtn = document.getElementById('god-btn');
  if (origGodBtn) {
    origGodBtn.addEventListener('click', triggerOfficeTransition);
  }

  // === 2. ЗВУК ПОМЕХ В ГЛАВНОМ МЕНЮ КАК ВО FNAF 1 ===
  const menuAudio = new Audio(MENU_STATIC_FILE);
  menuAudio.loop = true;
  menuAudio.preload = 'auto';

  let menuFileReady = false;
  menuAudio.addEventListener('canplaythrough', () => { menuFileReady = true; });
  menuAudio.addEventListener('error', () => { menuFileReady = false; });

  // Резервный генератор кинескопного треска и статики FNaF 1
  let ac = null, menuGain = null;

  function initMenuStaticSynth() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ac = new AudioCtx();

      menuGain = ac.createGain();
      menuGain.gain.setValueAtTime(0, ac.currentTime);
      menuGain.connect(ac.destination);

      // Буфер статики с редкими микро-щелчками развёртки как в меню FNaF 1
      const bufferSize = ac.sampleRate * 3;
      const noiseBuffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = noiseBuffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        const baseStatic = (Math.random() * 2 - 1) * 0.14;
        const crackle = (Math.random() < 0.0025) ? (Math.random() * 2 - 1) * 0.85 : 0;
        data[i] = baseStatic + crackle;
      }

      const noiseSrc = ac.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;

      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, ac.currentTime);
      filter.Q.setValueAtTime(0.9, ac.currentTime);

      noiseSrc.connect(filter);
      filter.connect(menuGain);
      noiseSrc.start();
    } catch (e) {}
  }

  ['click', 'pointerdown', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, initMenuStaticSynth, { passive: true });
  });

  setInterval(() => {
    const menuEl = document.getElementById('menu-screen');
    const atariEl = document.getElementById('atari-overlay');
    const isMenuOpen = menuEl && getComputedStyle(menuEl).display !== 'none';
    const isAtariOpen = atariEl && getComputedStyle(atariEl).display !== 'none';

    const volSlider = document.getElementById('opt-vol');
    const userVol = volSlider ? parseFloat(volSlider.value) : 0.8;
    const targetVol = (isMenuOpen && !isAtariOpen) ? (userVol * 0.28) : 0;

    if (menuFileReady) {
      if (menuGain && ac) menuGain.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      if (targetVol > 0.005) {
        menuAudio.volume = Math.max(0, Math.min(1, targetVol));
        if (menuAudio.paused) menuAudio.play().catch(() => { menuFileReady = false; });
      } else if (!menuAudio.paused) {
        menuAudio.pause();
      }
    } else {
      if (!menuAudio.paused) menuAudio.pause();
      if (targetVol > 0.005) {
        if (!ac) initMenuStaticSynth();
        if (menuGain && ac) {
          if (ac.state === 'suspended') ac.resume();
          menuGain.gain.setTargetAtTime(targetVol, ac.currentTime, 0.12);
        }
      } else if (menuGain && ac) {
        menuGain.gain.setTargetAtTime(0, ac.currentTime, 0.08);
      }
    }
  }, 100);
})();
