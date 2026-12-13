class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.panX = 0; // -1..1
    this.ventBtnHitbox = null;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  draw(state) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    if (state.camOpen) {
      this.drawCameraView(ctx, w, h, state);
    } else {
      this.drawOfficeView(ctx, w, h, state);
    }
  }

  drawOfficeView(ctx, w, h, state) {
    const pan = -this.panX * (w * 0.16);

    let lightMultiplier = 1;
    if (state.youngerAmbushTimer > 0) {
      lightMultiplier = Math.sin(performance.now() * 0.055) > 0 ? 1 : 0.1;
    }

    ctx.fillStyle = '#2d2f30';
    ctx.fillRect(0, 0, w, h);

    const backLeftX = w * 0.25 + pan;
    const backRightX = w * 0.85 + pan;
    const backTopY = h * 0.14;
    const backBotY = h * 0.72;

    const farLeftX = -w * 0.2 + pan;
    const farRightX = w * 1.25 + pan;

    // 1. Потолок
    ctx.fillStyle = '#383a3c';
    ctx.beginPath();
    ctx.moveTo(farLeftX, 0);
    ctx.lineTo(farRightX, 0);
    ctx.lineTo(backRightX, backTopY);
    ctx.lineTo(backLeftX, backTopY);
    ctx.closePath();
    ctx.fill();

    // 2. Пол
    ctx.fillStyle = '#4e5154';
    ctx.beginPath();
    ctx.moveTo(backLeftX, backBotY);
    ctx.lineTo(backRightX, backBotY);
    ctx.lineTo(farRightX, h);
    ctx.lineTo(farLeftX, h);
    ctx.closePath();
    ctx.fill();

    // 3. Левая стена
    ctx.fillStyle = '#262829';
    ctx.beginPath();
    ctx.moveTo(farLeftX, 0);
    ctx.lineTo(backLeftX, backTopY);
    ctx.lineTo(backLeftX, backBotY);
    ctx.lineTo(farLeftX, h);
    ctx.closePath();
    ctx.fill();

    // 4. Задняя стена
    ctx.fillStyle = '#2c2e30';
    ctx.fillRect(backLeftX, backTopY, backRightX - backLeftX, backBotY - backTopY);

    // 5. Правая стена
    ctx.fillStyle = '#242627';
    ctx.beginPath();
    ctx.moveTo(backRightX, backTopY);
    ctx.lineTo(farRightX, 0);
    ctx.lineTo(farRightX, h);
    ctx.lineTo(backRightX, backBotY);
    ctx.closePath();
    ctx.fill();

    // Стыки стен
    ctx.strokeStyle = '#5c6063';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(farLeftX, 0);
    ctx.lineTo(backLeftX, backTopY);
    ctx.lineTo(backRightX, backTopY);
    ctx.lineTo(farRightX, 0);

    ctx.moveTo(backLeftX, backTopY);
    ctx.lineTo(backLeftX, backBotY);
    ctx.lineTo(farLeftX, h);

    ctx.moveTo(backRightX, backTopY);
    ctx.lineTo(backRightX, backBotY);
    ctx.lineTo(farRightX, h);

    ctx.moveTo(backLeftX, backBotY);
    ctx.lineTo(backRightX, backBotY);
    ctx.stroke();

    // 6. Центральный тёмный проход
    const backW = backRightX - backLeftX;
    const hallW = backW * 0.44;
    const hallH = (backBotY - backTopY) * 0.94;
    const hallX = backLeftX + backW * 0.34;
    const hallY = backBotY - hallH;

    ctx.fillStyle = '#18191a';
    ctx.fillRect(hallX - 16, hallY - 14, hallW + 32, hallH + 14);

    if (state.flashlightOn && lightMultiplier > 0.5) {
      const beam = ctx.createRadialGradient(
        hallX + hallW / 2, hallY + hallH * 0.55, 16,
        hallX + hallW / 2, hallY + hallH * 0.55, hallW * 0.9
      );
      beam.addColorStop(0, '#5a6058');
      beam.addColorStop(0.7, '#222522');
      beam.addColorStop(1, '#070808');
      ctx.fillStyle = beam;
      ctx.fillRect(hallX, hallY, hallW, hallH);

      if (state.olderPos === 'hall') {
        this.drawKochBrother(ctx, hallX + hallW / 2, hallY + hallH * 0.58, 1.15, true);
      }
    } else {
      ctx.fillStyle = '#040505';
      ctx.fillRect(hallX, hallY, hallW, hallH);
      ctx.fillStyle = '#151617';
      ctx.beginPath();
      ctx.moveTo(hallX, hallY + hallH);
      ctx.lineTo(hallX + 18, hallY + hallH - 22);
      ctx.lineTo(hallX + hallW - 18, hallY + hallH - 22);
      ctx.lineTo(hallX + hallW, hallY + hallH);
      ctx.closePath();
      ctx.fill();
    }

    // 7. Левая вентиляция в перспективе
    const vLeftX = backLeftX - (backLeftX - farLeftX) * 0.42;
    const vRightX = backLeftX - (backLeftX - farLeftX) * 0.14;
    const vTopLeftY = h * 0.56;
    const vTopRightY = h * 0.53;
    const vBotLeftY = h * 0.87;
    const vBotRightY = h * 0.77;

    ctx.fillStyle = '#121314';
    ctx.beginPath();
    ctx.moveTo(vLeftX - 10, vTopLeftY - 10);
    ctx.lineTo(vRightX + 8, vTopRightY - 8);
    ctx.lineTo(vRightX + 8, vBotRightY + 8);
    ctx.lineTo(vLeftX - 10, vBotLeftY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = state.ventOpen ? '#0e1d26' : '#060708';
    ctx.beginPath();
    ctx.moveTo(vLeftX, vTopLeftY);
    ctx.lineTo(vRightX, vTopRightY);
    ctx.lineTo(vRightX, vBotRightY);
    ctx.lineTo(vLeftX, vBotLeftY);
    ctx.closePath();
    ctx.fill();

    if (state.ventOpen) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      for (let i = 1; i <= 4; i++) {
        const t = i / 5;
        const y1 = vTopLeftY + (vBotLeftY - vTopLeftY) * t;
        const y2 = vTopRightY + (vBotRightY - vTopRightY) * t;
        ctx.beginPath();
        ctx.moveTo(vLeftX + 10, y1);
        ctx.lineTo(vRightX - 10, y2);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#252729';
      ctx.lineWidth = 6;
      for (let i = 1; i <= 4; i++) {
        const t = i / 5;
        const y1 = vTopLeftY + (vBotLeftY - vTopLeftY) * t;
        const y2 = vTopRightY + (vBotRightY - vTopRightY) * t;
        ctx.beginPath();
        ctx.moveTo(vLeftX + 4, y1);
        ctx.lineTo(vRightX - 4, y2);
        ctx.stroke();
      }
    }

    if (state.youngerAmbushTimer > 0 && lightMultiplier > 0.5) {
      this.drawKochBrother(ctx, (vLeftX + vRightX) * 0.55, (vTopRightY + vBotRightY) * 0.55, 1.0, false);
    }

    // 8. Деревянный стол в центре с красной кнопкой и вентилятором
    const deskCenterX = hallX + hallW * 0.45;
    const deskTopY = h * 0.68;
    const deskW = Math.min(340, w * 0.3);
    const deskDepth = 42;
    const deskThick = 16;
    const legH = h * 0.14;

    const dTopL = deskCenterX - deskW * 0.44;
    const dTopR = deskCenterX + deskW * 0.44;
    const dBotL = deskCenterX - deskW * 0.52;
    const dBotR = deskCenterX + deskW * 0.52;

    ctx.fillStyle = '#5c3d24';
    ctx.fillRect(dTopL + 16, deskTopY + deskDepth, 14, legH - 12);
    ctx.fillRect(dTopR - 30, deskTopY + deskDepth, 14, legH - 12);
    ctx.fillStyle = '#734d2e';
    ctx.fillRect(dBotL + 18, deskTopY + deskDepth + deskThick, 16, legH);
    ctx.fillRect(dBotR - 34, deskTopY + deskDepth + deskThick, 16, legH);

    ctx.fillStyle = '#8b623e';
    ctx.beginPath();
    ctx.moveTo(dTopL, deskTopY);
    ctx.lineTo(dTopR, deskTopY);
    ctx.lineTo(dBotR, deskTopY + deskDepth);
    ctx.lineTo(dBotL, deskTopY + deskDepth);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#6e4b2e';
    ctx.fillRect(dBotL, deskTopY + deskDepth, dBotR - dBotL, deskThick);

    const btnX = deskCenterX - deskW * 0.22;
    const btnY = deskTopY + deskDepth * 0.35;
    const btnW = 44;
    const btnH = 18;
    this.ventBtnHitbox = { x: btnX - 10, y: btnY - 10, w: btnW + 20, h: btnH + 20 };

    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(btnX + 4, btnY);
    ctx.lineTo(btnX + btnW - 4, btnY);
    ctx.lineTo(btnX + btnW, btnY + btnH);
    ctx.lineTo(btnX, btnY + btnH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = state.ventOpen ? '#22c55e' : '#dc2626';
    ctx.fillRect(btnX + 9, btnY + 4, btnW - 18, btnH - 8);

    // Вентилятор
    const fanX = deskCenterX + deskW * 0.24;
    const fanBaseY = deskTopY + deskDepth * 0.42;
    const fanHeadY = fanBaseY - 58;

    ctx.fillStyle = '#4b5563';
    ctx.beginPath();
    ctx.ellipse(fanX, fanBaseY, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(fanX - 3, fanHeadY, 6, fanBaseY - fanHeadY);

    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fanX, fanHeadY, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fanX, fanHeadY, 18, 0, Math.PI * 2);
    ctx.stroke();

    const spinSpeed = state.ventOpen ? 0.035 : 0.006;
    const angle = performance.now() * spinSpeed;
    ctx.save();
    ctx.translate(fanX, fanHeadY);
    ctx.rotate(angle);
    ctx.fillStyle = '#6b7280';
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(13, 0, 11, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#374151';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (lightMultiplier < 0.5) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Камеры видеонаблюдения (CAM 1, CAM 2, CAM 3)
  drawCameraView(ctx, w, h, state) {
    ctx.fillStyle = '#070d08';
    ctx.fillRect(0, 0, w, h);

    const cam = state.activeCam;

    if (cam === 1) {
      // CAM 1: ПАРИЛКА И ПЕЧЬ (Старший парит Младшего веником и кричит КОЧ!)
      ctx.fillStyle = '#2b1b10';
      ctx.fillRect(w * 0.12, h * 0.12, w * 0.76, h * 0.74);

      // Полки бани
      ctx.fillStyle = '#4a2f1d';
      ctx.fillRect(w * 0.15, h * 0.54, w * 0.44, 24);
      ctx.fillRect(w * 0.15, h * 0.68, w * 0.5, 28);

      // Каменка-печь справа
      ctx.fillStyle = '#1f2421';
      ctx.fillRect(w * 0.65, h * 0.44, w * 0.17, h * 0.36);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(w * 0.735, h * 0.44, 48, Math.PI, 0);
      ctx.fill();

      // Лёгкий пар в парилке
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 0.44, 95, 0, Math.PI * 2);
      ctx.arc(w * 0.48, h * 0.42, 85, 0, Math.PI * 2);
      ctx.fill();

      // 1) Младший Коч-братан на полке в бане (пока не ушёл в CAM 2)
      if (state.youngerPos === 'cam1_steaming') {
        // Сидит на полке, а Старший его парит!
        this.drawKochBrother(ctx, w * 0.28, h * 0.48, 0.82, false);
      }

      // 2) Старший Коч-братан в бане
      if (state.olderPos === 'cam1_rest') {
        const olderX = state.youngerPos === 'cam1_steaming' ? w * 0.41 : w * 0.35;
        this.drawKochBrother(ctx, olderX, h * 0.46, 0.9, true);

        // Если Младший здесь, рисуем в руке Старшего веник, которым он парит Младшего!
        if (state.youngerPos === 'cam1_steaming') {
          const swing = Math.sin(performance.now() * 0.018) * 0.55;
          ctx.save();
          ctx.translate(olderX - 38, h * 0.46);
          ctx.rotate(-0.6 + swing);
          ctx.strokeStyle = '#713f12';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-28, -22);
          ctx.stroke();
          ctx.fillStyle = '#3f6212';
          ctx.beginPath();
          ctx.ellipse(-52, -38, 28, 18, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Облачко крика «КОЧ!» над головой Старшего
          if (state.kochShoutBubbleTimer > 0) {
            this.drawShoutBubble(ctx, olderX + 10, h * 0.28, 'КОЧ!');
          }
          this.drawCamTag(ctx, w * 0.36, h * 0.21, 'Старший парит Младшего веником и кричит «КОЧ!»', '#86efac');
        } else {
          this.drawCamTag(ctx, w * 0.36, h * 0.23, 'Старший парится один (Младший ушёл в предбанник)', '#fde047');
        }
      } else if (state.olderPos === 'cam1_exit') {
        this.drawKochBrother(ctx, w * 0.56, h * 0.54, 1.05, true);
        if (state.kochShoutBubbleTimer > 0) {
          this.drawShoutBubble(ctx, w * 0.56, h * 0.36, 'КОЧ!');
        }
        this.drawCamTag(ctx, w * 0.52, h * 0.23, 'СТАРШИЙ ГОТОВИТСЯ ВЫЙТИ! ПОДДАЙ ПАРУ [E]!', '#f87171');
      } else {
        this.drawCamTag(ctx, w * 0.45, h * 0.36, 'Старший ушёл в тёмный проход!', '#ef4444');
      }
    } else if (cam === 2) {
      // CAM 2: ПРЕДБАННИК С ВЕНИКАМИ
      ctx.fillStyle = '#1a241b';
      ctx.fillRect(w * 0.12, h * 0.12, w * 0.76, h * 0.74);

      const sway = state.broomLureTimer > 0 ? Math.sin(performance.now() * 0.025) * 18 : 0;
      for (let i = 0; i < 4; i++) {
        const bx = w * (0.28 + i * 0.14);
        const by = h * 0.32;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate((sway * Math.PI) / 180);
        ctx.fillStyle = '#3f6212';
        ctx.beginPath();
        ctx.ellipse(0, 55, 34, 58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(0, 22);
        ctx.stroke();
        ctx.restore();
      }

      if (state.youngerPos === 'cam2') {
        this.drawKochBrother(ctx, w * 0.5, h * 0.62, 0.95, false);
        this.drawCamTag(ctx, w * 0.5, h * 0.38, 'Младший вышел из бани и нюхает веники', '#86efac');
      } else if (state.youngerPos === 'cam1_steaming') {
        this.drawCamTag(ctx, w * 0.5, h * 0.55, 'Пусто — Младший ещё парится в бане на CAM 1', '#94a3b8');
      } else {
        this.drawCamTag(ctx, w * 0.5, h * 0.55, 'Младший уже полез в вентиляцию (CAM 3)!', '#f87171');
      }
    } else if (cam === 3) {
      // CAM 3: ЛЕВАЯ ВЕНТИЛЯЦИОННАЯ ТРУБА
      ctx.fillStyle = '#111619';
      ctx.fillRect(w * 0.12, h * 0.12, w * 0.76, h * 0.74);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(w * 0.22, h * 0.22, w * 0.56, h * 0.54);
      ctx.strokeRect(w * 0.34, h * 0.32, w * 0.32, h * 0.34);

      if (state.youngerPos === 'cam3') {
        this.drawKochBrother(ctx, w * 0.5, h * 0.54, 1.0, false);
        this.drawCamTag(ctx, w * 0.5, h * 0.27, 'ОПАСНО! Младший в трубе — НЕ открывай вентиляцию!', '#f87171');
      } else if (state.youngerPos === 'office') {
        this.drawCamTag(ctx, w * 0.5, h * 0.48, 'ОН УЖЕ ВЫЛЕЗ В ОФИС!', '#ef4444');
      } else {
        this.drawCamTag(ctx, w * 0.5, h * 0.48, 'Вентиляция чиста — можно проветривать', '#38bdf8');
      }
    }

    ctx.strokeStyle = 'rgba(134, 239, 172, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.12, h * 0.12, w * 0.76, h * 0.74);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let y = h * 0.12; y < h * 0.86; y += 6) {
      ctx.fillRect(w * 0.12, y, w * 0.76, 2);
    }

    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 22px monospace';
    const camNames = {
      1: 'CAM 01 — БАНЯ (ПАРИЛКА И ПЕЧЬ)',
      2: 'CAM 02 — ПРЕДБАННИК (ВЕНИКИ)',
      3: 'CAM 03 — ЛЕВАЯ ВЕНТИЛЯЦИЯ'
    };
    ctx.fillText(camNames[cam], w * 0.14, h * 0.17);
  }

  drawShoutBubble(ctx, x, y, text) {
    ctx.save();
    ctx.font = '900 26px sans-serif';
    const w = ctx.measureText(text).width + 30;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 24, w, 40, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 5);
    ctx.restore();
  }

  drawCamTag(ctx, x, y, text, color) {
    ctx.font = 'bold 18px sans-serif';
    const width = ctx.measureText(text).width + 28;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(x - width / 2, y - 22, width, 34);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
    ctx.textAlign = 'left';
  }

  drawKochBrother(ctx, x, y, scale, isOlder) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = isOlder ? '#3f2e21' : '#2e382b';
    ctx.beginPath();
    ctx.ellipse(0, 55, isOlder ? 72 : 56, 65, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#c99e7c';
    ctx.beginPath();
    ctx.arc(0, -15, isOlder ? 38 : 31, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isOlder ? '#e5e7eb' : '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(-42, -25);
    ctx.quadraticCurveTo(0, -82, 42, -25);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(-13, -15, 5, 0, Math.PI * 2);
    ctx.arc(13, -15, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -3, 14, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }
}
