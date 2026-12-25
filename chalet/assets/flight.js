/* Articulated silhouettes, all measurements are in window coordinates. */
window.polarFlight = function (ctx, tools) {
  const { glow, star, random: rand } = tools,
    c = ctx,
    T = Math.PI * 2,
    { sin, cos } = Math,
    ink = '#091322',
    edge = '#ffd899';
  const shapes = new Map();
  function lit(a, b, c0, d, base, light, mid) {
    let g = c.createLinearGradient(a, b, c0, d);
    g.addColorStop(0, base);
    g.addColorStop(0.68, mid);
    g.addColorStop(1, light);
    return g;
  }
  function path(d, fill, stroke, width = 1) {
    let p = shapes.get(d);
    if (!p) {
      p = new Path2D(d);
      shapes.set(d, p);
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function oval(x, y, w, h, a, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, T);
    c.fill();
  }
  function joint(x, y, l, a, w, b, col) {
    let dx = l * sin(a),
      dy = l * cos(a),
      xx = x + dx,
      yy = y + dy;
    c.save();
    c.translate(x, y);
    c.rotate(-a);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-w, 0);
    c.quadraticCurveTo(-w * 0.78, l * 0.61, -b, l);
    c.lineTo(b, l);
    c.quadraticCurveTo(w * 0.85, l * 0.4, w, 0);
    c.closePath();
    c.fill();
    c.restore();
    oval(xx, yy, b, b, 0, col);
    return [xx, yy];
  }
  function leg(x, y, front, ph, far) {
    const col = far ? '#172437' : ink;
    // Each leg has a rotating upper section, a flexing joint, a pastern and hoof.
    let a = front ? 0.67 + 0.71 * sin(ph) : -0.04 + 0.75 * sin(ph) - 0.2,
      b = front ? a - 0.8 + 0.83 * sin(ph - 0.95) : a - 0.83 + 0.61 * sin(ph - 0.8),
      d = front ? b - 0.23 + 0.38 * sin(ph - 1.6) : b + 0.33 + 0.4 * sin(ph - 1.28);
    if (!front) {
      a += 0.3;
      b += 0.13;
    }
    const p = joint(x, y, front ? 12 : 11, a, front ? 3.8 : 5.25, 2.04, col);
    const q = joint(...p, front ? 11 : 12, b, 1.86, 1.37, col);
    const r = joint(...q, front ? 8.6 : 9.5, d, 1.18, 1.05, col);
    c.save();
    c.translate(...r);
    c.rotate(-d);
    path('M-1.15 -1 L1 -1 L3.55 2.8 L-.8 3.4Z', col);
    c.restore();
  }
  function deer(t, k) {
    const ph = t * T * 1.1 - k * 1.47,
      lift = sin(ph),
      lead = k === 0;
    c.save();
    c.rotate(0.053 * sin(ph + 0.4) - 0.07);
    c.translate(0, lift * 2.4);
    leg(-17, 1, false, ph - 2.65, true);
    leg(16, 0, true, ph + 1.3, true);
    // Raised tail, haunch, narrow flank, shoulder, chest and neck.
    path(
      'M-22 -5 Q-30 -6 -32 -13 Q-27 -12 -21 -10 C-11 -13 0 -6 12 -10 Q18 -11 25 -24 L31 -20 Q30 -14 26 -6 Q25 3 19 7 Q10 10 -2 6 Q-11 3 -17 9 Q-27 10 -26 -1 Z',
      ink,
    );
    path(
      'M-28 -10 Q-23 -12 -19 -10 Q-12 -11 -3 -9 M7 -9 Q18 -9 24 -22',
      null,
      'rgba(255,221,164,.69)',
      0.85,
    );
    c.save();
    c.translate(27, -21);
    c.rotate(0.11 * sin(ph - 1.0) + 0.04);
    path('M-2 3 Q-3 -6 4 -7 Q10 -7 13 -3 L22 -.6 Q25 3 20 5 L10 4 Q4 8 -2 6Z', ink);
    path('M-1 -2 Q-15 -3 -15 -12 Q-4 -10 2 -5 L-1 -3 M2 -5 Q3 -12 10 -14 Q9 -8 4 -4Z', ink);
    // Branched, slightly asymmetric rack.
    path(
      'M5 -5 C-4 -12 -19 -9 -21 -27 M-15 -15 Q-26 -14 -30 -23 M-17 -18 Q-16 -26 -19 -34 M-9 -12 Q-12 -20 -8 -28 M-2 -10 Q-4 -17 -2 -21 M3 -6 Q-1 -17 -9 -23 Q-14 -27 -13 -35 M-7 -20 Q-5 -29 1 -31 M1 -11 Q7 -14 7 -22 M-22 -18 L-26 -27',
      null,
      ink,
      1.98,
    );
    path('M4 -5 Q-5 -11 -12 -13 M-2 -12 L-8 -21', null, ink, 2.65);
    path(
      'M-14 -15 Q-23 -16 -29 -23 M-9 -22 Q-13 -26 -13 -34 M-8 -11 Q-16 -14 -18 -19 M5 -7 L11 -5',
      null,
      'rgba(220,227,240,.7)',
      0.58,
    );
    oval(9, -1.5, 0.82, 0.7, 0, '#f8e0af');
    oval(22, 0.35, 2.1, 1.6, 0.2, ink);
    if (lead) {
      glow(22, 0.4, 15, 1, 'ruby');
      glow(22, 0.4, 6, 0.97, 'fire');
      oval(22, 0.4, 1.65, 1.6, 0, '#ffe8c4');
    }
    c.restore();
    leg(-16, 0.5, false, ph - 3.8, false);
    leg(15, 2, true, ph + 0.2, false);
    path('M19 -15 Q23 -10 28 -10', null, '#951416', 3.1);
    path('M18 -15 L26 -9 M26 -10 Q25 -7 27 -5', null, edge, 1);
    oval(26.6, -4.7, 1.9, 1.7, 0, '#e8a245');
    glow(27, -4.5, 4, 0.55, 'fire');
    c.restore();
  }
  function coach(t) {
    c.save();
    c.rotate(0.034 * sin(t * 2.4));
    c.lineJoin = 'round';
    const red = lit(-20, -20, 13, -19, '#160f21', '#99301f', '#411222'),
      velvet = lit(-30, -19, 43, -3, '#090f20', '#60192a', '#290e20'),
      shell = lit(-21, 22, -17, 4, '#111121', '#8e2616', '#3b1326'),
      brass = lit(-49, 22, 39, 0, '#76482b', '#ffbe59', '#b0722f');
    path(
      'M-55 11 Q-84 -7 -61 -33 L-64 -44 L-55 -43 L-49 -49 L-47 -40 Q-28 -43 -18 -16 L-7 12Z',
      '#251828',
      '#080f1b',
      2.4,
    );
    path('M-65 -31 Q-52 -43 -41 -38 M-62 -37 L-50 -41', null, '#d29c5a', 1.6);
    path('M-43 -20 L-53 -42 L-33 -51 L-19 -29 Z', '#62182b', ink, 1.7);
    path('M-42 -46 L-34 -30 M-50 -36 L-30 -44', null, '#d28a30', 2.2);
    path('M-38 -49 C-54 -56 -48 -60 -41 -53 C-42 -67 -30 -60 -38 -49', null, '#ddae72', 1.7);
    // A heavy coat and windswept hat. One arm waves at the village.
    path('M-30 0 C-37 -16 -27 -34 -14 -39 L8 -36 Q23 -29 18 -4 L18 5Z', red, ink, 1.4);
    path('M-25 -21 L-23 -5 M-22 -6 L15 -7', null, ink, 5);
    c.save();
    c.translate(3, -33);
    c.rotate(0.68 + 0.24 * sin(t * 5.5));
    path('M-9 9 Q-13 1 -8 -18 L-3 -32 L6 -31 L7 -9 L8 -2 L4 8Z', red, ink, 1.6);
    c.translate(0, -6);
    c.rotate(-0.2 + 0.2 * sin(t * 5.5));
    path('M-6 -22 L6 -20', null, '#d8bc94', 4);
    path('M-4 -24 C-10 -38 1 -43 4 -33 L5 -29 Q10 -35 10 -30 Q9 -26 6 -23 Z', '#401229', ink, 1.3);
    c.restore();
    c.save();
    c.translate(-2, -41);
    c.rotate(0.09 * sin(5.2 * t));
    oval(1, -1, 13.2, 13, 0, ink);
    oval(6, -2, 8.6, 7.7, 0.4, lit(1, -6, 14, -1, '#1c1325', '#e69251', '#744130'));
    oval(13.5, -1, 3.8, 3.35, 0.36, '#ae5933');
    oval(9.2, -3.8, 1.17, 1.21, 0, ink);
    path('M5 -6 Q8 -8 11 -6', null, '#ffecbf', 1.25);
    path('M-11 -8 Q-15 2 -6 4 L1 -2 L2 -9Z', '#75615b');
    path(
      'M-7 -3 Q-7 3 1 5 Q7 .8 14 3 Q21 7 14 10 Q16 15 10 15 Q12 21 4 24 Q6 20 -1 18 Q-7 19 -8 14 Q-13 14 -13 8 Q-16 3 -12 -2 Z',
      lit(-6, 14, 14, 1, '#302835', '#ffe5b0', '#af9276'),
      ink,
      1,
    );
    path(
      'M-13 -7 C-22 -14 -26 -13 -33 -10 Q-25 -27 -9 -24 Q5 -23 11 -9Z',
      lit(-14, -19, 1, -22, '#381323', '#a62812', '#5b1422'),
      ink,
      1.6,
    );
    path('M-33 -11 Q-21 -30 -7 -23 L9 -12', null, edge, 1.06);
    oval(-33, -9, 4.2, 4, 0, '#f7d6a7');
    path('M-14 -6 Q-2 -13 12 -8', null, '#e5c59d', 4.8);
    c.restore();
    path('M-6 -19 Q7 -14 19 -16 L28 -22 L35 -16 Q19 4 4 -3Z', red, ink, 1.5);
    path('M24 -20 L30 -12', null, '#ebd7b2', 4);
    oval(34, -21, 6, 5, -0.65, ink);
    // Sled runners, curled steel prow and brass trim.
    path(
      'M-50 9 L-33 29 M-33 14 L-48 29 M29 8 L43 29 M44 8 L30 29 M-74 28 Q-65 31 -55 30 L41 30 Q73 29 74 9 C74 -2 60 -3 64 6 Q66 9 69 6',
      null,
      ink,
      4,
    );
    path(
      'M-77 2 Q-69 24 -40 23 L29 23 Q52 23 62 -6 C68 -19 53 -22 49 -13 Q44 -2 33 0 Q-22 8 -46 -11 L-64 -24 Q-81 -28 -85 -20 Q-78 -13 -77 2 Z',
      velvet,
      ink,
      2,
    );
    path('M-77 -11 Q-46 9 34 8 L48 3 Q35 19 26 19 L-42 19 Q-65 18 -77 -11Z', shell);
    path(
      'M-85 -20 Q-76 -33 -55 -16 Q-27 6 28 1 Q44 1 51 -13 Q58 -21 63 -13 M-74 30 L43 30 Q71 29 74 10 M-51 23 L35 23 Q50 23 62 -5',
      null,
      brass,
      1.6,
    );
    path(
      'M-70 2 Q-57 17 -38 18 M2 18 Q42 22 49 5 M-64 -13 C-60 -21 -42 5 -23 3',
      null,
      '#985934',
      1,
    );
    path('M-79 -16 Q-51 10 31 6', null, '#ffdb85', 1);
    for (let j = -2; j <= 1; j++) star(-1 + 16 * j, 13.4, 3.7, 0.88, 0, 'fire');
    path('M51 -9 L51 -24 M46 -22 L55 -22 M47 -15 L55 -15', null, ink, 1.6);
    glow(51, -19, 36, 0.6, 'fire');
    glow(51, -19, 19, 0.95, 'fire');
    oval(51, -19, 2.1, 2.8, 0, '#ffedb0');
    c.restore();
  }
  const xAt = (t) => -90 + (t - 6.0) * 156;
  function yAt(x) {
    return 181 + 20 * sin((x - 701) * 0.0066) - 13 * sin((x - 400) * 0.0038) - 0.019 * (x - 870);
  }
  function at(t, k) {
    let x = xAt(t) - [0, 122, 244, 366, 522][k];
    return [x, yAt(x) + (k == 4 ? 7 : 0) + 3.5 * sin(3 * t - 0.7 * k)];
  }
  function trail(t) {
    if (t < 8.7 || t > 25.5) return;
    let x0 = at(t, 4)[0] - 62;
    for (let i = 0; i < 390; i++) {
      let h = (t / 3.85 + rand(i * 21 + 3)) % 1,
        x = x0 - h * (405 + 270 * rand(i + 71));
      if (x < 28 || x > 1620) continue;
      let y = yAt(x) + 25 + h * (rand(i * 7 + 41) - 0.33) * 95 + 7 * sin(h * 10 + rand(19 * i) * T);
      let k = (1 - h) ** 1.63 * (0.45 + 0.55 * sin(14 * t + i) ** 2);
      glow(x, y, 1.2 + 4 * rand(i * 97), k, 'fire');
      if (i % 12 === 0) star(x, y, 4.5 + 4 * rand(i + 27), k * 0.98, 0.2, 'fire');
    }
  }
  function draw(t) {
    if (t < 5.85 || t > 25.8) return;
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    trail(t);
    for (let i = 1; i <= 4; i++) {
      let [x, y] = at(t, i),
        [ax, ay] = at(t, i - 1);
      for (let n = 0; n < 2; n++) {
        let a = x + (i === 4 ? 34 : 20),
          b = y + (i === 4 ? -21 : -7) + n * 3;
        let end = ay - 8 + n * 3;
        c.beginPath();
        c.moveTo(a, b);
        c.quadraticCurveTo(
          (a + ax + 12) * 0.5,
          (b + end) * 0.5 + 17 + 6 * sin(6 * t + i + n),
          ax + 19,
          end,
        );
        c.strokeStyle = n ? '#9b5c26' : '#221c21';
        c.lineWidth = n ? 0.95 : 1.45;
        c.stroke();
      }
    }
    for (let i = 0; i < 5; i++) {
      let [x, y] = at(t, i);
      if (x < -100 || x > 1745) continue;
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan((yAt(x + 8) - yAt(x - 8)) / 16));
      if (i === 4) coach(t);
      else deer(t, i);
      c.restore();
    }
    c.restore();
  }
  return { draw, at };
};
