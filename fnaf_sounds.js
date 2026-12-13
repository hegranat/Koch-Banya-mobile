(function() {
  const HUM_FILE = 'sounds/office_hum.mp3';       // Гул в офисе
  const CAM_OPEN_FILE = 'sounds/cam_open.mp3';    // Открытие/закрытие камер
  const VENT_FILE = 'sounds/vent_toggle.mp3';     // Звук вентиляции
  const FLASH_FILE = 'sounds/flashlight.mp3';     // Твой звук фонарика
  const LOOP_START = 0.2;
  const LOOP_END = 2.2;

  let ac = null;
  let masterGain = null;
  let audioBuffer = null;
  let sourceNode = null;
  let isLoading = false;

  // Предзагрузка звуков
  const camOpenAudio = new Audio(CAM_OPEN_FILE);
  camOpenAudio.preload = 'auto';

  const ventAudio = new Audio(VENT_FILE);
  ventAudio.preload = 'auto';

  const flashAudio = new Audio(FLASH_FILE);
  flashAudio.preload = 'auto';

  let wasCamOpen = false;
  let lastVentState = null;
  let lastFlashState = null;

  function playOneShot(audioObj, vol, mult) {
    if (vol <= 0.01) return;
    try {
      audioObj.pause();
      audioObj.currentTime = 0;
      audioObj.volume = Math.max(0, Math.min(1, vol * mult));
      audioObj.play().catch(() => {});
    } catch (e) {}
  }

  async function initAndLoad() {
    if (!ac) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ac = new AudioCtx();
      masterGain = ac.createGain();
      masterGain.gain.setValueAtTime(0, ac.currentTime);
      masterGain.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();

    if (!audioBuffer && !isLoading) {
      isLoading = true;
      try {
        const res = await fetch(HUM_FILE);
        const arrayBuf = await res.arrayBuffer();
        audioBuffer = await ac.decodeAudioData(arrayBuf);
      } catch (e) {}
      isLoading = false;
    }
  }

  function startLoop() {
    if (!audioBuffer || sourceNode || !ac) return;
    sourceNode = ac.createBufferSource();
    sourceNode.buffer = audioBuffer;
    sourceNode.loop = true;

    const maxDur = audioBuffer.duration;
    sourceNode.loopStart = Math.min(LOOP_START, maxDur * 0.5);
    sourceNode.loopEnd = Math.min(LOOP_END, maxDur);

    sourceNode.connect(masterGain);
    sourceNode.start(0, sourceNode.loopStart);
  }

  function stopLoop() {
    if (sourceNode) {
      try { sourceNode.stop(); } catch (e) {}
      sourceNode.disconnect();
      sourceNode = null;
    }
  }

  ['click', 'pointerdown', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, initAndLoad, { passive: true });
  });

  // Отслеживаем изменение состояния вентиляции и фонарика прямо из игрового цикла
  const waitStateHook = setInterval(() => {
    if (typeof GameRenderer !== 'undefined' && GameRenderer.prototype.draw) {
      const origDraw = GameRenderer.prototype.draw;
      GameRenderer.prototype.draw = function(state) {
        origDraw.call(this, state);
        if (state.running && !state.paused) {
          const volSlider = document.getElementById('opt-vol');
          const userVol = volSlider ? parseFloat(volSlider.value) : 0.8;

          // Звук люка вентиляции
          if (lastVentState !== null && state.ventOpen !== lastVentState) {
            playOneShot(ventAudio, userVol, 0.9);
          }
          lastVentState = state.ventOpen;

          // Звук включения/выключения фонарика
          const isFlash = !!state.flashlightOn;
          if (lastFlashState !== null && isFlash !== lastFlashState) {
            playOneShot(flashAudio, userVol, 0.85);
          }
          lastFlashState = isFlash;
        } else {
          lastVentState = null;
          lastFlashState = null;
        }
      };
      clearInterval(waitStateHook);
    }
  }, 50);

  setInterval(() => {
    const menuEl = document.getElementById('menu-screen');
    const pauseEl = document.getElementById('pause-screen');
    const goEl = document.getElementById('gameover-screen');
    const winEl = document.getElementById('fnaf1-win-screen');
    const camPanel = document.getElementById('cam-panel');

    const isHidden = (el) => !el || getComputedStyle(el).display === 'none';
    const inGame = isHidden(menuEl) && isHidden(pauseEl) && isHidden(goEl) && isHidden(winEl);
    const camOpen = inGame && camPanel && getComputedStyle(camPanel).display !== 'none';

    const volSlider = document.getElementById('opt-vol');
    const userVol = volSlider ? parseFloat(volSlider.value) : 0.8;

    if (inGame && camOpen !== wasCamOpen) {
      playOneShot(camOpenAudio, userVol, 0.85);
    }
    wasCamOpen = camOpen;

    const targetVol = inGame ? (camOpen ? userVol * 0.12 : userVol * 0.30) : 0;

    if (targetVol > 0.005) {
      if (!ac) initAndLoad();
      if (audioBuffer && !sourceNode) startLoop();
      if (masterGain && ac) {
        masterGain.gain.setTargetAtTime(targetVol, ac.currentTime, 0.1);
      }
    } else {
      if (masterGain && ac) {
        masterGain.gain.setTargetAtTime(0, ac.currentTime, 0.08);
      }
      if (sourceNode && masterGain && masterGain.gain.value < 0.01) {
        stopLoop();
      }
    }
  }, 50);
})();
