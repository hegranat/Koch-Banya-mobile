class GameController {
  constructor() {
    this.canvas = document.getElementById('view');
    this.renderer = new GameRenderer(this.canvas);
    this.sound = new SoundEngine();

    this.settings = {
      difficulty: 1.0,
      sensitivity: 1.2,
      volume: 0.7
    };

    this.state = {
      running: false,
      paused: false,
      timeSec: 0,
      flashlightOn: false,
      battery: 100,
      batteryOverheated: false,

      camOpen: false,
      activeCam: 1,

      waterLadles: 6,
      broomUses: 5,
      steamLevel: 0,
      ventOpen: false,
      bushOn: false,

      // Старший Коч-братан: 'cam1_rest' -> 'cam1_exit' -> 'hall'
      olderPos: 'cam1_rest',
      olderTimer: 13,
      kochShoutTimer: 3.5,       // Периодически парит Младшего и кричит «КОЧ!»
      kochShoutBubbleTimer: 0,   // Время отображения облачка «КОЧ!» на CAM 1

      // Младший Коч-братан: сначала в бане ('cam1_steaming') -> 'cam2' -> 'cam3' -> 'office'
      youngerPos: 'cam1_steaming',
      youngerTimer: 10,
      broomLureTimer: 0,
      youngerAmbushTimer: 0
    };

    this.lastTime = 0;
    this.bindEvents();
    this.renderer.resize();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindEvents() {
    window.addEventListener('resize', () => this.renderer.resize());

    window.addEventListener('mousemove', (e) => {
      if (!this.state.running || this.state.paused || this.state.camOpen) return;
      const norm = (e.clientX / window.innerWidth) * 2 - 1;
      this.renderer.panX = Math.max(-1, Math.min(1, norm * this.settings.sensitivity));
    });

    this.canvas.addEventListener('click', (e) => {
      if (!this.state.running || this.state.paused || this.state.camOpen) return;
      const box = this.renderer.ventBtnHitbox;
      if (box && e.clientX >= box.x && e.clientX <= box.x + box.w && e.clientY >= box.y && e.clientY <= box.y + box.h) {
        this.toggleVent();
      }
    });

    const btnFlash = document.getElementById('btn-flashlight');
    btnFlash.addEventListener('mousedown', () => this.setFlashlight(true));
    window.addEventListener('mouseup', () => this.setFlashlight(false));

    document.getElementById('btn-vent').addEventListener('click', () => this.toggleVent());
    document.getElementById('btn-bush').addEventListener('click', () => this.toggleBush());
    document.getElementById('btn-cam').addEventListener('click', () => this.toggleCameras());

    document.querySelectorAll('.cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const camId = Number(btn.dataset.cam);
        this.selectCam(camId);
      });
    });

    document.getElementById('btn-cam-action').addEventListener('click', () => this.triggerCamAction());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.state.running) {
        this.togglePause();
        return;
      }
      if (!this.state.running || this.state.paused) return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.setFlashlight(true);
      } else if (e.code === 'KeyV') {
        this.toggleVent();
      } else if (e.code === 'KeyC') {
        this.toggleBush();
      } else if (e.code === 'Tab' || e.code === 'KeyS') {
        e.preventDefault();
        this.toggleCameras();
      } else if (e.code === 'KeyE' && this.state.camOpen && this.state.activeCam === 1) {
        this.triggerCamAction();
      } else if (e.code === 'KeyQ' && this.state.camOpen && this.state.activeCam === 2) {
        this.triggerCamAction();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') this.setFlashlight(false);
    });

    document.getElementById('btn-start').addEventListener('click', () => this.startGame());
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-restart').addEventListener('click', () => this.startGame());
    document.getElementById('btn-to-menu').addEventListener('click', () => this.showMainMenu());

    document.getElementById('opt-diff').addEventListener('change', (e) => {
      this.settings.difficulty = Number(e.target.value);
    });
    document.getElementById('opt-sens').addEventListener('input', (e) => {
      this.settings.sensitivity = Number(e.target.value);
    });
    document.getElementById('opt-vol').addEventListener('input', (e) => {
      this.settings.volume = Number(e.target.value);
      this.sound.setVolume(this.settings.volume);
    });
  }

  startGame() {
    this.sound.init();
    this.sound.setVolume(this.settings.volume);

    const diff = this.settings.difficulty;
    Object.assign(this.state, {
      running: true,
      paused: false,
      timeSec: 0,
      flashlightOn: false,
      battery: 100,
      batteryOverheated: false,
      camOpen: false,
      activeCam: 1,
      waterLadles: 6,
      broomUses: 5,
      steamLevel: 0,
      ventOpen: false,
      bushOn: false,
      olderPos: 'cam1_rest',
      olderTimer: 13 / diff,
      kochShoutTimer: 2.5,
      kochShoutBubbleTimer: 1.8,
      youngerPos: 'cam1_steaming',
      youngerTimer: 10 / diff,
      broomLureTimer: 0,
      youngerAmbushTimer: 0
    });

    // Сразу при старте Старший парит Младшего и кричит «КОЧ!»

    document.getElementById('menu-screen').style.display = 'none';
    document.getElementById('pause-screen').style.display = 'none';
    document.getElementById('gameover-screen').style.display = 'none';
    document.getElementById('cam-panel').style.display = 'none';
    this.updateUI();
  }

  showMainMenu() {
    this.state.running = false;
    document.getElementById('pause-screen').style.display = 'none';
    document.getElementById('gameover-screen').style.display = 'none';
    document.getElementById('menu-screen').style.display = 'flex';
  }

  togglePause() {
    if (!this.state.running) return;
    this.state.paused = !this.state.paused;
    document.getElementById('pause-screen').style.display = this.state.paused ? 'flex' : 'none';
  }

  setFlashlight(on) {
    if (!this.state.running || this.state.paused) return;
    if (on && (this.state.bushOn || this.state.camOpen || this.state.batteryOverheated || this.state.battery <= 2)) {
      this.state.flashlightOn = false;
      return;
    }
    if (on && !this.state.flashlightOn && !window.isGodMode) {
      this.state.battery = Math.max(0, this.state.battery - 1);
    }
    this.state.flashlightOn = on;
  }

  toggleVent() {
    if (!this.state.running || this.state.paused) return;
    this.state.ventOpen = !this.state.ventOpen;
    this.sound.playVentToggle(this.state.ventOpen);

    if (this.state.ventOpen && this.state.youngerPos === 'cam3') {
      this.state.youngerPos = 'office';
      this.state.youngerAmbushTimer = 1.9;
      this.state.camOpen = false;
      this.sound.playFlicker();
    }
    this.updateUI();
  }

  toggleBush() {
    if (!this.state.running || this.state.paused) return;
    this.state.bushOn = !this.state.bushOn;
    if (this.state.bushOn) {
      this.state.flashlightOn = false;
      this.state.camOpen = false;
      this.sound.playLeavesRustle();
    } else {
      this.sound.playClick();
    }
    this.updateUI();
  }

  toggleCameras() {
    if (!this.state.running || this.state.paused) return;
    if (this.state.bushOn) return;
    this.state.camOpen = !this.state.camOpen;
    if (this.state.camOpen) {
      this.state.flashlightOn = false;
    }
    this.sound.playClick();
    this.updateUI();
  }

  selectCam(camId) {
    this.state.activeCam = camId;
    this.sound.playClick();
    this.updateUI();
  }

  triggerCamAction() {
    const s = this.state;
    if (!s.camOpen) return;

    if (s.activeCam === 1) {
      if (s.waterLadles <= 0) return;
      s.waterLadles -= 1;
      this.sound.playSteamHiss();
      s.steamLevel = Math.min(100, s.steamLevel + 48);

      if (s.olderPos === 'cam1_exit') {
        s.olderPos = 'cam1_rest';
        s.olderTimer = 13 / this.settings.difficulty;
      }
    } else if (s.activeCam === 2) {
      if (s.broomUses <= 0) return;
      s.broomUses -= 1;
      this.sound.playLeavesRustle();
      s.broomLureTimer = 10;

      if (s.youngerPos === 'cam3') {
        s.youngerPos = 'cam2';
        s.youngerTimer = 14 / this.settings.difficulty;
      }

      if (s.olderPos === 'hall') {
        s.olderTimer = Math.max(1.2, s.olderTimer - 2.5);
      }
    }
    this.updateUI();
  }

  endGame(win, reason) {
    if (window.isGodMode && !win) return;
    this.state.running = false;
    this.state.flashlightOn = false;
    if (!win) {
      this.sound.playJumpscare();
    } else {
      this.sound.playTone(523, 'triangle', 0.5, 0.4);
    }
    
    const screen = document.getElementById('gameover-screen');
    document.getElementById('gameover-title').textContent = win ? '6:00 УТРА — ВЫ ПЕРЕЖИЛИ НОЧЬ!' : 'ВАС ПОЙМАЛИ!';
    document.getElementById('gameover-title').style.color = win ? '#86efac' : '#f87171';
    document.getElementById('gameover-reason').textContent = reason;
    screen.style.display = 'flex';
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0.016);
    this.lastTime = timestamp;

    if (this.state.running && !this.state.paused) {
      this.update(dt);
    }
    this.renderer.draw(this.state);
    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    const s = this.state;
    const diff = this.settings.difficulty;

    s.timeSec += dt;

    const NIGHT_DURATIONS = new Array(180, 220, 240, 270, 290, 360);
    const diffSel = document.getElementById('opt-diff');
    const nightIdx = diffSel ? diffSel.selectedIndex : ((window.currentNight || 1) - 1);
    const nightDuration = NIGHT_DURATIONS[nightIdx] || 360;

    if (s.timeSec >= nightDuration) {
      this.endGame(true, 'Вы дожили до 6:00 AM! Смена окончена.');
      return;
    }
    if (s.flashlightOn) {
      if (!window.isGodMode) {
        s.battery -= 14 * dt;
      }
      if (s.battery <= 0) {
        s.battery = 0;
        s.flashlightOn = false;
        s.batteryOverheated = true;
      }
    }

    if (s.ventOpen) {
      s.steamLevel = Math.max(0, s.steamLevel - 24 * dt);
    } else {
      s.steamLevel = Math.min(100, s.steamLevel + 4.0 * dt);
    }

    if (s.steamLevel >= 100) {
      this.endGame(false, 'Офис полностью заволокло банным угаром — нужно было открыть вентиляцию!');
      return;
    }

    if (s.kochShoutBubbleTimer > 0) {

      s.kochShoutBubbleTimer -= dt;
    }
    if (window.isGodMode && window.freezeBrothers) return;

    // Старший парит Младшего на CAM 1 и кричит «КОЧ!», пока оба в бане
    if (s.olderPos === 'cam1_rest' && s.youngerPos === 'cam1_steaming') {
      s.kochShoutTimer -= dt;
      if (s.kochShoutTimer <= 0) {
        s.kochShoutTimer = 4.5;
        s.kochShoutBubbleTimer = 1.6;
      }
    }

    // Движение Старшего Коч-братана
    if (s.olderPos === 'cam1_rest') {
      // Старший не уходит из бани раньше, чем допарит Младшего
      if (s.youngerPos !== 'cam1_steaming') {
        s.olderTimer -= dt;
        if (s.olderTimer <= 0) {
          s.olderPos = 'cam1_exit';
          s.olderTimer = 5.0;
          s.kochShoutBubbleTimer = 2.0;
        }
      }
    } else if (s.olderPos === 'cam1_exit') {
      s.olderTimer -= dt;
      if (s.olderTimer <= 0) {
        s.olderPos = 'hall';
        s.olderTimer = 6.5 / diff;
      }
    } else if (s.olderPos === 'hall') {
      if (s.flashlightOn && !s.camOpen && !s.bushOn) {
        s.olderTimer += dt * 1.4;
        if (s.olderTimer >= 4.5) {
          s.olderPos = 'cam1_rest';
          s.olderTimer = 12 / diff;
        }
      } else {
        s.olderTimer -= dt;
        if (s.olderTimer <= 0) {
          this.endGame(false, 'Старший Коч-братан поймал вас в тёмном проходе! (Куст от него не спасает)');
          return;
        }
      }
    }

    // Движение Младшего Коч-братана
    if (s.broomLureTimer > 0) {
      s.broomLureTimer -= dt;
    }

    if (s.youngerPos === 'cam1_steaming') {
      // Сначала парится в бане у Старшего под крики «КОЧ!», и только потом выходит в предбанник (CAM 2)
      s.youngerTimer -= dt;
      if (s.youngerTimer <= 0) {
        s.youngerPos = 'cam2';
        s.youngerTimer = 11 / diff;
      }
    } else if (s.youngerPos === 'cam2') {
      if (s.broomLureTimer <= 0) {
        s.youngerTimer -= dt;
        if (s.youngerTimer <= 0) {
          s.youngerPos = 'cam3';
          s.youngerTimer = 10;
        }
      }
    } else if (s.youngerPos === 'cam3') {
      s.youngerTimer -= dt;
      if (s.youngerTimer <= 0) {
        if (!s.ventOpen) {
          // Вентиляция закрыта — Младший упирается в заслонку и уходит обратно в баню!
          s.youngerPos = 'cam1_steaming';
          s.youngerTimer = 10 / diff;
          this.sound.playClick();
        } else {
          // Вентиляция открыта — пролезает в офис!
          s.youngerPos = 'office';
          s.youngerAmbushTimer = 1.9;
          s.camOpen = false;
          this.sound.playFlicker();
        }
      }
    } else if (s.youngerPos === 'office') {
      s.youngerAmbushTimer -= dt;
      if (s.bushOn || !s.ventOpen) {
        // Отпугнули кустом или закрыли заслонку — возвращается обратно в баню (CAM 1)
        s.youngerPos = 'cam1_steaming';
        s.youngerAmbushTimer = 0;
        s.youngerTimer = 10 / diff;
      } else if (s.youngerAmbushTimer <= 0) {
        this.endGame(false, 'Младший Коч-братан вылез из вентиляции — вы не успели закрыть заслонку или надеть куст!');
        return;
      }
    }
    this.updateUI();
  }

  updateUI() {
    const s = this.state;

    const hour = Math.floor(s.timeSec / 60);
    document.getElementById('clock-text').textContent = (hour === 0 ? '12' : hour) + ':00 AM';

    const batFill = document.getElementById('battery-fill');
    batFill.style.width = Math.round(s.battery) + '%';
    batFill.style.backgroundColor = s.batteryOverheated ? '#ef4444' : s.battery < 30 ? '#f59e0b' : '#4ade80';
    document.getElementById('battery-val').textContent = Math.round(s.battery) + '%';

    const steamFill = document.getElementById('steam-fill');
    steamFill.style.width = Math.round(s.steamLevel) + '%';
    steamFill.style.backgroundColor = s.steamLevel > 70 ? '#ef4444' : s.steamLevel > 40 ? '#f59e0b' : '#38bdf8';
    document.getElementById('steam-val').textContent = Math.round(s.steamLevel) + '%';

    document.getElementById('steam-overlay').style.opacity = (s.steamLevel / 100) * 0.85;
    document.getElementById('heat-vignette').style.opacity = Math.max(0, (s.steamLevel - 50) / 50);
    document.getElementById('bush-overlay').style.display = s.bushOn ? 'block' : 'none';

    const alertBanner = document.getElementById('alert-banner');
    if (s.youngerPos === 'office' && !s.bushOn) {
      alertBanner.style.display = 'block';
      alertBanner.textContent = 'СВЕТ МЕРЦАЕТ! НАДЕНЬ КУСТ [C] (' + s.youngerAmbushTimer.toFixed(1) + 'с)!';
    } else {
      alertBanner.style.display = 'none';
    }

    document.getElementById('btn-flashlight').classList.toggle('active', s.flashlightOn);
    const btnVent = document.getElementById('btn-vent');
    btnVent.classList.toggle('active', s.ventOpen);
    btnVent.textContent = s.ventOpen ? 'Вентиляция: ОТКРЫТА [V]' : 'Вентиляция: ЗАКРЫТА [V]';

    const btnBush = document.getElementById('btn-bush');
    btnBush.classList.toggle('active', s.bushOn);
    btnBush.textContent = s.bushOn ? 'Снять куст [C]' : 'Надеть куст [C]';

    document.getElementById('btn-cam').classList.toggle('active', s.camOpen);

    const camPanel = document.getElementById('cam-panel');
    camPanel.style.display = s.camOpen ? 'flex' : 'none';
    if (s.camOpen) {
      document.querySelectorAll('.cam-btn').forEach((b) => {
        b.classList.toggle('selected', Number(b.dataset.cam) === s.activeCam);
      });

      const actionBtn = document.getElementById('btn-cam-action');
      const resText = document.getElementById('cam-res-text');
      const resHint = document.getElementById('cam-res-hint');

      if (s.activeCam === 1) {
        actionBtn.style.display = 'block';
        actionBtn.textContent = 'Поддать пару в печь [E]';
        actionBtn.disabled = s.waterLadles <= 0;
        resText.textContent = 'Ковши воды: ' + s.waterLadles + ' / 6';
        resHint.textContent = 'Пар выгоняет Старшего, но наполняет офис паром!';
      } else if (s.activeCam === 2) {
        actionBtn.style.display = 'block';
        actionBtn.textContent = 'Встряхнуть веники [Q]';
        actionBtn.disabled = s.broomUses <= 0;
        resText.textContent = 'Свежесть веников: ' + s.broomUses + ' / 5';
        resHint.textContent = 'Выманивает Младшего из трубы перед проветриванием.';
      } else {
        actionBtn.style.display = 'none';
        resText.textContent = 'Датчик трубы CAM 03';
        resHint.textContent = 'Проверь трубу перед тем, как открыть вентиляцию!';
      }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new GameController();
});
