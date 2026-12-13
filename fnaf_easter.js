(function() {
  const RING_AUDIO_PATH = 'sounds/ring.mp3';        // Звук входящего звонка (рингтон)
  const VOICE_AUDIO_PATH = 'sounds/koch_voice.mp3'; // Голос / сообщение после ответа

  const style = document.createElement('style');
  style.textContent = `
    /* Минималистичная кнопка в стиле Mute Call из FNaF 1 */
    #koch-call-btn {
      position: fixed;
      top: 138px;
      left: 20px;
      z-index: 940;
      display: none;
      background: rgba(15, 17, 20, 0.55);
      border: 2px solid rgba(255, 255, 255, 0.65);
      border-radius: 0px;
      color: #ffffff;
      font-family: 'Courier New', Courier, monospace;
      font-size: 14px;
      letter-spacing: 1px;
      padding: 6px 14px;
      cursor: pointer;
      user-select: none;
      text-shadow: 1px 1px 0 #000;
      transition: background 0.1s, border-color 0.1s;
    }
    #koch-call-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: #ffffff;
    }

    #atari-overlay {
      position: fixed;
      inset: 0;
      background: #000000;
      z-index: 999;
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-family: 'Courier New', Courier, monospace;
      color: #ffffff;
      user-select: none;
    }
    #atari-canvas {
      border: 4px solid #ffffff;
      background: #050505;
      image-rendering: pixelated;
      max-width: 92vw;
      max-height: 70vh;
    }
    #atari-exit {
      margin-top: 14px;
      background: transparent;
      border: 2px solid #ffffff;
      color: #ffffff;
      font-family: 'Courier New', Courier, monospace;
      font-size: 16px;
      padding: 8px 18px;
      cursor: pointer;
    }
    #atari-exit:hover { background: rgba(255,255,255,0.2); }
  `;
  document.head.appendChild(style);

  // === 1. КНОПКА ВЫЗОВА В СТИЛЕ FNAF 1 ===
  const callBtn = document.createElement('button');
  callBtn.id = 'koch-call-btn';
  callBtn.textContent = 'cancel call';
  document.body.appendChild(callBtn);

  const ringAudio = new Audio(RING_AUDIO_PATH);
  ringAudio.preload = 'auto';
  ringAudio.loop = true;

  const voiceAudio = new Audio(VOICE_AUDIO_PATH);
  voiceAudio.preload = 'auto';

  let callTriggeredThisNight = false;
  let callState = 'idle'; // 'idle' | 'ringing' | 'talking'
  let autoAnswerTimer = null;
  let fallbackRingTimer = null;

  // Резервный телефонный звонок, если ring.mp3 не найден или не успел загрузиться
  function playFallbackRing() {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, ac.currentTime);
      gain.gain.setValueAtTime(0.08, ac.currentTime);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.4);
    } catch (e) {}
  }

  function stopAllCallAudio() {
    clearTimeout(autoAnswerTimer);
    clearInterval(fallbackRingTimer);
    ringAudio.pause();
    ringAudio.currentTime = 0;
    voiceAudio.pause();
    voiceAudio.currentTime = 0;
  }

  function startKochCall() {
    if (callTriggeredThisNight) return;
    callTriggeredThisNight = true;
    callState = 'ringing';
    // Во время гудков кнопки нет — сбросить нельзя
    callBtn.style.display = 'none';

    ringAudio.currentTime = 0;
    ringAudio.play().catch(() => {
      playFallbackRing();
      fallbackRingTimer = setInterval(() => {
        if (callState === 'ringing') playFallbackRing();
      }, 1200);
    });

    // Через 3 секунды гудок обрывается, включается запись и появляется кнопка cancel call
    clearTimeout(autoAnswerTimer);
    autoAnswerTimer = setTimeout(() => {
      if (callState !== 'ringing') return;
      clearInterval(fallbackRingTimer);
      callState = 'talking';
      ringAudio.pause();
      ringAudio.currentTime = 0;

      callBtn.textContent = 'cancel call';
      callBtn.style.display = 'block';

      voiceAudio.currentTime = 0;
      voiceAudio.play().catch(() => {});
      voiceAudio.onended = () => {
        callState = 'idle';
        callBtn.style.display = 'none';
      };
    }, 3000);
  }

  function handleCallButton() {
    // Сбросить можно только когда уже идёт запись разговора ('talking')
    if (callState === 'talking') {
      callState = 'idle';
      stopAllCallAudio();
      callBtn.style.display = 'none';
    }
  }

  callBtn.addEventListener('click', handleCallButton);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyP' && callState === 'talking') handleCallButton();
  });

  // === 2. КОНТЕЙНЕР ДЛЯ ATARI МИНИ-ИГР ===
  const broomSprite = new Image();
  broomSprite.src = 'images/mini_broom.png';

  const spikeSprite = new Image();
  spikeSprite.src = 'images/mini_spike.png';
  const playerSprite = new Image();
  playerSprite.src = 'images/mini_player.png';
  const kochSprite = new Image();
  kochSprite.src = 'images/mini_koch.png';


  const atariOverlay = document.createElement('div');
  atariOverlay.id = 'atari-overlay';
  atariOverlay.innerHTML = `
    <div id="atari-header" style="font-size:20px; margin-bottom:10px; letter-spacing:2px;">MINI-GAME</div>
    <canvas id="atari-canvas" width="640" height="360"></canvas>
    <div id="atari-hint" style="font-size:14px; color:#a1a1aa; margin-top:8px;">Управление: стрелки / A, D, Пробел или тап по экрану</div>
    <button id="atari-exit">>> ВЕРНУТЬСЯ В МЕНЮ</button>
  `;
  document.body.appendChild(atariOverlay);

  const aCanvas = document.getElementById('atari-canvas');
  const aCtx = aCanvas.getContext('2d');
  aCtx.imageSmoothingEnabled = false;

  let activeMiniGame = null;
  let keys = {};

  window.addEventListener('keydown', (e) => { keys[e.code] = true; });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  document.getElementById('atari-exit').onclick = () => {
    activeMiniGame = null;
    atariOverlay.style.display = 'none';
  };

  // --- МИНИ-ИГРА №1: СОБЕРИ ВЕНИКИ, УВОРАЧИВАЙСЯ ОТ ШИПОВ ---
  function launchBanyaMiniGame() {
    activeMiniGame = 'banya';
    atariOverlay.style.display = 'flex';
    document.getElementById('atari-header').textContent = 'ATARI: СОБЕРИ ВЕНИКИ В БАНЕ';

    let px = 300, score = 0, hp = 3;
    let items = [];
    let spawnTimer = 0;

    aCanvas.ontouchstart = aCanvas.onmousedown = (e) => {
      const rect = aCanvas.getBoundingClientRect();
      const cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      px = (cx / rect.width) * 600;
    };

    function loopBanya() {
      if (activeMiniGame !== 'banya') return;
      aCtx.imageSmoothingEnabled = false;
      aCtx.fillStyle = '#080808';
      aCtx.fillRect(0, 0, 640, 360);

      aCtx.fillStyle = 'rgba(255,255,255,0.04)';
      for (let y = 0; y < 360; y += 6) aCtx.fillRect(0, y, 640, 2);

      if (keys['ArrowLeft'] || keys['KeyA']) px = Math.max(20, px - 6);
      if (keys['ArrowRight'] || keys['KeyD']) px = Math.min(580, px + 6);

      // Игрок
      if (playerSprite.complete && playerSprite.naturalWidth > 0) {
        aCtx.drawImage(playerSprite, px, 270, 42, 64);
      } else {
        aCtx.fillStyle = '#4ade80';
        aCtx.fillRect(px, 290, 36, 44);
        aCtx.fillStyle = '#fef08a';
        aCtx.fillRect(px + 8, 274, 20, 16);
      }

      if (--spawnTimer <= 0) {
        spawnTimer = 38;
        items.push({
          x: 30 + Math.random() * 550,
          y: -40,
          bad: Math.random() < 0.42
        });
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += 3.6;

        // Отрисовка твоих спрайтов веника и шипа (36x42)
        const sprite = it.bad ? spikeSprite : broomSprite;
        if (sprite.complete && sprite.naturalWidth > 0) {
          aCtx.drawImage(sprite, it.x, it.y, 36, 42);
        } else {
          aCtx.fillStyle = it.bad ? '#ef4444' : '#facc15';
          aCtx.fillRect(it.x, it.y, 28, 28);
        }

        if (it.y + 38 >= 280 && it.y <= 334 && it.x + 32 >= px && it.x <= px + 36) {
          if (it.bad) hp--; else score += 100;
          items.splice(i, 1);
          continue;
        }
        if (it.y > 360) items.splice(i, 1);
      }

      aCtx.fillStyle = '#ffffff';
      aCtx.font = 'bold 18px Courier New';
      aCtx.fillText(`SCORE: ${score}   HP: ${hp}`, 20, 30);

      if (hp <= 0) {
        aCtx.fillStyle = '#ef4444';
        aCtx.font = 'bold 34px Courier New';
        aCtx.fillText('YOU GOT STEAMED!', 165, 180);
        return;
      }
      requestAnimationFrame(loopBanya);
    }
    requestAnimationFrame(loopBanya);
  }

  // --- МИНИ-ИГРА №2: ПОБЕГ ОТ КОЧ-БРАТАНА (ПРЫЖКИ ЧЕРЕЗ ШИПЫ) ---
  function launchSecretRunner() {
    activeMiniGame = 'runner';
    atariOverlay.style.display = 'flex';
    document.getElementById('atari-header').textContent = 'SECRET: ПОБЕГ ОТ КОЧ-БРАТАНА';

    let py = 260, vy = 0, dist = 0, dead = false;
    let obstacles = [{ x: 640 }];

    function jump() {
      if (py >= 260 && !dead) vy = -12.5;
    }
    aCanvas.ontouchstart = aCanvas.onmousedown = jump;

    function loopRunner() {
      if (activeMiniGame !== 'runner') return;
      if (keys['Space'] || keys['ArrowUp'] || keys['KeyW']) jump();

      aCtx.imageSmoothingEnabled = false;
      aCtx.fillStyle = '#050508';
      aCtx.fillRect(0, 0, 640, 360);

      aCtx.fillStyle = '#ffffff';
      aCtx.fillRect(0, 304, 640, 4);

      vy += 0.65;
      py = Math.min(260, py + vy);
      dist++;

      // Преследователь (Коч-братан)
      const kochBob = Math.sin(dist * 0.3) * 4;
      if (kochSprite.complete && kochSprite.naturalWidth > 0) {
        aCtx.drawImage(kochSprite, 24, 232 + kochBob, 52, 72);
      } else {
        aCtx.fillStyle = '#ef4444';
        aCtx.fillRect(28, 244 + kochBob, 42, 60);
      }

      // Игрок
      if (playerSprite.complete && playerSprite.naturalWidth > 0) {
        const runBob = (py >= 260) ? Math.abs(Math.sin(dist * 0.25)) * 4 : 0;
        aCtx.drawImage(playerSprite, 136, py - 18 - runBob, 40, 62);
      } else {
        aCtx.fillStyle = '#38bdf8';
        aCtx.fillRect(140, py, 32, 44);
      }

      // Твои шипы на земле вместо пней
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.x -= 6.2;

        if (spikeSprite.complete && spikeSprite.naturalWidth > 0) {
          aCtx.drawImage(spikeSprite, ob.x, 266, 32, 38);
        } else {
          aCtx.fillStyle = '#a16207';
          aCtx.fillRect(ob.x, 274, 26, 30);
        }

        if (ob.x < 168 && ob.x + 28 > 144 && py + 44 > 272) {
          dead = true;
        }
        if (ob.x < -40) {
          obstacles.splice(i, 1);
          obstacles.push({ x: 640 + Math.random() * 240 });
        }
      }

      aCtx.fillStyle = '#ffffff';
      aCtx.font = 'bold 18px Courier New';
      aCtx.fillText(`DISTANCE: ${Math.floor(dist / 5)}m`, 20, 30);

      if (dead) {
        aCtx.fillStyle = '#ef4444';
        aCtx.font = 'bold 34px Courier New';
        aCtx.fillText('КОЧ ДОГНАЛ ТЕБЯ!', 160, 170);
        return;
      }
      requestAnimationFrame(loopRunner);
    }
    requestAnimationFrame(loopRunner);
  }

  setInterval(() => {
    const copyEl = document.getElementById('fnaf1-copy');
    if (copyEl && !copyEl._easterBound) {
      copyEl._easterBound = true;
      copyEl.style.pointerEvents = 'auto';
      copyEl.style.cursor = 'pointer';
      copyEl.title = '???';
      copyEl.addEventListener('dblclick', launchSecretRunner);
    }
  }, 500);

  let wasRunning = false;
  const waitGame = setInterval(() => {
    if (typeof GameRenderer !== 'undefined' && GameRenderer.prototype.draw) {
      const origDraw = GameRenderer.prototype.draw;
      GameRenderer.prototype.draw = function(state) {
        origDraw.call(this, state);

        if (state.running && !wasRunning) {
          callTriggeredThisNight = false;
          callState = 'idle';
          callBtn.style.display = 'none';
          stopAllCallAudio();
        }

        if (state.running && !state.paused && !callTriggeredThisNight && state.timeSec >= 5) {
          startKochCall();
        }

        if (!state.running && wasRunning) {
          callBtn.style.display = 'none';
          callState = 'idle';
          stopAllCallAudio();
        }

        wasRunning = !!state.running;
      };
      clearInterval(waitGame);
    }
  }, 100);

  const gameOverEl = document.getElementById('gameover-screen');
  if (gameOverEl) {
    const observer = new MutationObserver(() => {
      if (getComputedStyle(gameOverEl).display !== 'none') {
        if (Math.random() < 0.35) {
          setTimeout(launchBanyaMiniGame, 1200);
        }
      }
    });
    observer.observe(gameOverEl, { attributes: true, attributeFilter: ['style'] });
  }
})();
