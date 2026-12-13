(function() {
  const rawPaths = {
    // Офис (Положение вентилятора 1)
    dark: 'images/office_dark.png',
    flash: 'images/office_flash.png',
    ventClosed: 'images/office_vent_closed.png',
    ventClosedFlash: 'images/office_vent_closed_flash.png',
    older: 'images/office_older.png',
    ventClosedOlder: 'images/office_vent_closed_older.png',
    youngerVent: 'images/office_younger_vent.png',
    youngerVentFlash: 'images/office_younger_vent_flash.png',
    both: 'images/office_both.png',

    // Офис (Положение вентилятора 2 — дубли с суффиксом _f2)
    dark_f2: 'images/office_dark_f2.png',
    flash_f2: 'images/office_flash_f2.png',
    ventClosed_f2: 'images/office_vent_closed_f2.png',
    ventClosedFlash_f2: 'images/office_vent_closed_flash_f2.png',
    older_f2: 'images/office_older_f2.png',
    ventClosedOlder_f2: 'images/office_vent_closed_older_f2.png',
    youngerVent_f2: 'images/office_younger_vent_f2.png',
    youngerVentFlash_f2: 'images/office_younger_vent_flash_f2.png',
    both_f2: 'images/office_both_f2.png',

    // Баня (CAM 1)
    cam1Empty: 'images/cam1_empty.png',
    cam1Younger: 'images/cam1_younger.png',
    cam1OlderRest: 'images/cam1_older_rest.png',
    cam1OlderExit: 'images/cam1_older_exit.png',
    cam1Both: 'images/cam1_both.png',
    cam1BothExit: 'images/cam1_both_exit.png',

    // Веники (CAM 2)
    cam2Empty: 'images/cam2_empty.png',
    cam2Younger: 'images/cam2_younger.png',
    cam2Brooms: 'images/cam2_brooms_layer.png',

    // Вентиляция (CAM 3)
    cam3Empty: 'images/cam3_empty.png',
    cam3Younger: 'images/cam3_younger.png'
  };

  const sprites = {};
  const curveStrength = 0.36;
  let olderGhostUntil = 0;

  Object.keys(rawPaths).forEach((key) => {
    const img = new Image();
    img.src = rawPaths[key];
    sprites[key] = img;
  });

  function isReady(img) {
    return img && img.complete && img.naturalWidth > 0;
  }

  function hookGameRenderer() {
    if (typeof GameRenderer === 'undefined' || !GameRenderer.prototype.drawOfficeView) return false;

    GameRenderer.prototype.drawOfficeView = function(ctx, w, h, state) {
      const isFlash = !!state.flashlightOn;
      const isVentClosed = window.isGodMode ? !!state.ventOpen : !state.ventOpen;

      if (state.olderPos === 'hall') {
        olderGhostUntil = performance.now() + 800;
      }
      const olderAtDoor = state.olderPos === 'hall' || performance.now() < olderGhostUntil;
      const youngerAtVent = state.youngerPos === 'cam3' || state.youngerPos === 'office';

      // Определяем базовый ключ сцены
      let baseKey = 'dark';
      if (!isVentClosed && youngerAtVent && isFlash && olderAtDoor && isReady(sprites.both)) {
        baseKey = 'both';
      } else if (!isVentClosed && youngerAtVent && isFlash && isReady(sprites.youngerVentFlash)) {
        baseKey = 'youngerVentFlash';
      } else if (!isVentClosed && youngerAtVent && isReady(sprites.youngerVent)) {
        baseKey = 'youngerVent';
      } else if (isFlash && olderAtDoor && isReady(sprites.older)) {
        baseKey = (isVentClosed && isReady(sprites.ventClosedOlder)) ? 'ventClosedOlder' : 'older';
      } else if (isVentClosed && isFlash) {
        baseKey = 'ventClosedFlash';
      } else if (isVentClosed) {
        baseKey = 'ventClosed';
      } else if (isFlash) {
        baseKey = 'flash';
      }

      // Каждые 45 мс чередуем кадр 1 и кадр 2 (_f2), если второй рендер уже есть в папке
      const fanTick = Math.floor(performance.now() / 45) % 2 === 1;
      const f2Sprite = sprites[baseKey + '_f2'];
      const img = (fanTick && isReady(f2Sprite)) ? f2Sprite : sprites[baseKey];

      if (isReady(img)) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const iw = img.naturalWidth;
        const ih = img.naturalHeight;

        const viewW = iw * 0.82;
        const maxPan = iw - viewW;
        const panNorm = Math.max(0, Math.min(1, (this.panX + 1) * 0.5));
        const srcStartX = maxPan * panNorm;

        const slices = 100;
        const stepW = w / slices;

        for (let i = 0; i < slices; i++) {
          const t1 = i / slices;
          const t2 = (i + 1) / slices;
          const nx = (t1 + t2) - 1;

          const dx = t1 * w;
          const dw = stepW + 1.5;
          const sx = srcStartX + t1 * viewW;
          const sw = (t2 - t1) * viewW;

          const dh = h * (1 + curveStrength * nx * nx);
          const dy = (h - dh) * 0.5;

          ctx.drawImage(img, sx, 0, sw, ih, dx, dy, dw, dh);
        }

        if (state.steamLevel > 5) {
          ctx.fillStyle = `rgba(210, 225, 235, ${(state.steamLevel / 100) * 0.45})`;
          ctx.fillRect(0, 0, w, h);
        }
      } else {
        ctx.fillStyle = '#0a0d12';
        ctx.fillRect(0, 0, w, h);
      }
    };

    if (GameRenderer.prototype.drawCameraView) {
      const origDrawCam = GameRenderer.prototype.drawCameraView;

      GameRenderer.prototype.drawCameraView = function(ctx, w, h, state) {
        let camImg = null;

        if (state.activeCam === 1) {
          const olderInBanya = state.olderPos === 'cam1_rest' || state.olderPos === 'cam1_exit';
          const olderAtExit = state.olderPos === 'cam1_exit';
          const youngerInBanya = state.youngerPos === 'cam1_steaming';

          camImg = sprites.cam1Empty;
          if (olderInBanya && youngerInBanya) {
            camImg = (olderAtExit && isReady(sprites.cam1BothExit)) ? sprites.cam1BothExit : sprites.cam1Both;
          } else if (olderInBanya) {
            camImg = (olderAtExit && isReady(sprites.cam1OlderExit)) ? sprites.cam1OlderExit : sprites.cam1OlderRest;
          } else if (youngerInBanya) {
            camImg = sprites.cam1Younger;
          }
        } else if (state.activeCam === 2) {
          camImg = (state.youngerPos === 'cam2') ? sprites.cam2Younger : sprites.cam2Empty;
        } else if (state.activeCam === 3) {
          camImg = (state.youngerPos === 'cam3') ? sprites.cam3Younger : sprites.cam3Empty;
        }

        if (isReady(camImg)) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(camImg, 0, 0, w, h);

          if (state.activeCam === 2 && isReady(sprites.cam2Brooms)) {
            let offsetY = 0;
            if (state.broomLureTimer > 9.45) {
              const elapsed = 10 - state.broomLureTimer;
              const progress = elapsed / 0.55;
              const fade = 1 - progress;
              offsetY = Math.sin(progress * Math.PI * 4) * (h * 0.022) * fade;
            }
            ctx.drawImage(sprites.cam2Brooms, 0, offsetY, w, h);
          }

          if (state.activeCam === 1 && state.kochShoutBubbleTimer > 0) {
            ctx.save();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 3;
            const bx = w * 0.52, by = h * 0.24;
            ctx.beginPath();
            ctx.roundRect(bx, by, 130, 48, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#d32f2f';
            ctx.font = 'bold 24px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('КОЧ!', bx + 65, by + 32);
            ctx.restore();
          }
          return;
        }

        origDrawCam.call(this, ctx, w, h, state);
      };
    }

    return true;
  }

  if (!hookGameRenderer()) {
    const timer = setInterval(() => {
      if (hookGameRenderer()) clearInterval(timer);
    }, 50);
  }
})();
