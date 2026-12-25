/* Moon mail — a single analytic, seekable 36 s loop. No clocks, no accumulation. */
window.winterScene = function (canvas, plate) {
  const W = 1672,
    H = 941,
    seconds = 36,
    pi = Math.PI,
    T = pi * 2,
    { sqrt, exp, abs, sin, cos, pow, floor, max, min } = Math;
  const c = canvas.getContext('2d', { alpha: false });
  const sat = (a) => max(0, min(1, a)),
    ease = (a) => ((a = sat(a)), a * a * (3 - 2 * a)),
    mix = (a, b, q) => a + (b - a) * q;
  function random(i) {
    i = (i + 3476201) | 0;
    i = Math.imul(i ^ (i >>> 16), 0x21f0aaad);
    i = Math.imul(i ^ (i >>> 15), 0x735a2d97);
    return ((i ^ (i >>> 15)) >>> 0) / 4294967296;
  }
  function buffer(w, h = w) {
    const m = document.createElement('canvas');
    m.width = w;
    m.height = h;
    return m;
  }
  const batch = {};
  function spr(name, a, b, stops) {
    const m = buffer(128),
      d = m.getContext('2d'),
      g = d.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, alpha] of stops)
      g.addColorStop(p, 'rgba(' + (p < 0.17 ? a : b) + ',' + alpha + ')');
    d.fillStyle = g;
    d.fillRect(0, 0, 128, 128);
    batch[name] = m;
  }
  const dot = [
    [0, 1],
    [0.06, 0.97],
    [0.16, 0.68],
    [0.27, 0.4],
    [0.45, 0.16],
    [0.74, 0.04],
    [1, 0],
  ];
  spr('fire', '255,243,181', '255,123,20', dot);
  spr('ruby', '255,81,22', '255,8,0', dot);
  spr('frost', '248,254,255', '148,201,255', dot);
  spr('ice', '252,254,255', '194,222,248', [
    [0, 1],
    [0.26, 0.96],
    [0.5, 0.63],
    [0.72, 0.17],
    [1, 0],
  ]);
  spr('bokeh', '239,252,255', '224,239,255', [
    [0, 0.75],
    [0.23, 0.82],
    [0.6, 0.65],
    [0.76, 0.42],
    [1, 0],
  ]);
  spr('fog', '203,219,240', '189,215,243', [
    [0, 0.91],
    [0.28, 0.7],
    [0.56, 0.36],
    [0.88, 0.03],
    [1, 0],
  ]);
  spr('honey', '255,219,154', '255,169,77', [
    [0, 1],
    [0.31, 0.68],
    [0.66, 0.22],
    [1, 0],
  ]);
  function glow(x, y, r, a = 1, key = 'frost', h = r) {
    if (a < 0.002 || r <= 0 || h <= 0) return;
    c.globalAlpha = sat(a);
    c.drawImage(batch[key], x - r, y - h, 2 * r, 2 * h);
    c.globalAlpha = 1;
  }
  function star(x, y, r, a = 1, rot = 0, key = 'frost') {
    if (a < 0.008) return;
    glow(x, y, r * 2, a * 0.68, key);
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.fillStyle = key == 'fire' ? '#fff6c4' : '#f4ffff';
    c.globalAlpha = sat(a);
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      c.moveTo(-r * 0.112, 0);
      c.quadraticCurveTo(-r * 0.045, -r * 0.16, 0, -r * (i % 2 ? 0.72 : 1));
      c.quadraticCurveTo(r * 0.04, -0.19 * r, 0.112 * r, 0);
      c.closePath();
      c.rotate(pi / 2);
    }
    c.fill();
    c.restore();
  }
  const ride = window.polarFlight(c, { glow, star, random });
  // The apertures follow the edges of both mullions, the hanging decorations, the posts,
  // the two candles and the inside rim of the cup, in the artwork's native coordinates.
  const panes = new Path2D(
    'M262 25 L308 26 L334 44 L360 67 L352 44 L377 56 L362 32 L392 25 L1352 25 L1354 37 L1372 34 L1358 57 L1368 68 L1380 57 L1380 71 L1405 45 L1407 807 L300 804 L292 789 L261 798Z ' +
      'M56 258 L56 678 L80 675 L80 630 L91 626 L94 674 L135 682 L139 733 L173 733 L177 687 L187 687 L190 731 L230 733 L233 795 L233 29 L210 34 L192 54 L178 33 L176 119 Q210 130 206 155 Q198 178 177 184 Q145 172 148 145 Q150 123 173 117 L174 47 L151 95 L128 109 L100 129 L83 164 L78 187 L58 198Z ' +
      'M1436 32 L1458 48 L1471 30 L1496 52 L1502 29 L1539 29 L1540 38 L1530 71 L1497 75 L1523 98 L1514 133 L1544 114 L1576 130 L1567 97 L1592 74 L1556 72 L1547 40 L1547 30 L1582 54 L1575 86 L1588 129 L1594 139 L1594 185 Q1565 195 1565 220 Q1565 244 1597 255 L1612 248 L1614 716 L1591 719 Q1512 700 1459 721 L1462 803 L1436 805Z',
  );
  const skyline = new Path2D(
    'M30 5H1630V214 L1596 242 L1561 240 L1522 225 L1494 232 L1455 268 L1411 276 L1364 291 L1304 280 L1251 303 L1200 270 L1180 281 L1142 256 L1100 286 L1062 274 L1015 321 L957 305 L918 314 L865 336 L814 322 L767 340 L706 352 L655 330 L632 313 L583 326 L557 220 L545 311 L519 334 L480 308 L465 318 L400 285 L353 305 L320 308 L294 314 L222 312 L170 304 L121 223 L108 220 L96 189 L99 123 L30 90Z',
  );
  const sky = buffer(820, 180),
    gc = sky.getContext('2d'),
    pixels = gc.createImageData(820, 180);
  function aurora(p) {
    // Several independent auroral arcs. Their phase offsets make light race along the folds.
    let rgba = pixels.data;
    rgba.fill(0);
    let swing = sin(2 * p),
      intensity = 0.5 + 0.23 * sin(p - 0.1) + 0.22 * cos(2 * p + 0.97);
    for (let i = 0; i < 820; i++) {
      let u = i / 820,
        x = i * 2.04;
      const flow = u + 0.039 * sin(15 * u + 2 * p) + 0.04 * sin(29 * u - p) + 0.04 * sin(p);
      const band = sin(flow * 9.7 + p) + 0.35 * cos(27 * u - p * 2) + 0.135 * sin(62 * u + 2 * p);
      const fringe = cos(25 * flow + 2 * p);
      const y0 = 110 + 22 * band + 11 * swing + u * -20,
        opacity = (0.78 + 0.22 * fringe) * (1 - 0.82 * exp(-(((x - 872) / 180) ** 2))) * intensity;
      let fibre =
        0.79 +
        0.09 * sin(89 * flow + 3 * p) +
        0.075 * sin(266 * flow + 3 * p) +
        0.04 * cos(471 * flow - p) +
        0.02 * sin(1081 * u + p);
      let haze = 1 + 0.28 * cos(16 * u + p) + 0.11 * sin(22 * flow - 3 * p);
      for (let j = 5; j < min(175, y0 + 46); j++) {
        let z = (y0 - j) / haze;
        const g1 = exp(-(z * z) / (z > 0 ? 830 : 39)),
          g2 = exp(-((z - 27) ** 2) / 1950),
          g3 = exp(-((z + 11 - 9 * fringe) ** 2) / 53),
          b = opacity * fibre,
          off = (j * 820 + i) * 4;
        rgba[off] = (g1 * 10 + g2 * 33 + g3 * 8) * b;
        rgba[off + 1] = (g1 * 114 + g2 * 18 + g3 * 29) * b;
        rgba[off + 2] = (g1 * 59 + g2 * 63 + g3 * 23) * b;
        rgba[off + 3] = 255;
      }
    }
    gc.putImageData(pixels, 0, 0);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.drawImage(sky, 0, 0, W, 360);
    c.restore();
  }
  function heavens(t, p) {
    c.save();
    c.clip(skyline);
    aurora(p);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 268; i++) {
      const x = 50 + random(i * 34) * 1578,
        y = 14 + random(i * 61) * 325;
      let b =
        0.54 +
        0.28 * sin(p * (5 + (i % 14)) + i * 0.77) +
        0.18 * cos(p * (14 + (i % 11)) - i * 1.53);
      if ((x - 872) ** 2 + (y - 185) ** 2 < 95 ** 2) continue;
      glow(x, y, 1.2 + random(i * 21) * 2.8, b * 0.88);
      if (i % 8 === 1) star(x, y, 3 + 5.4 * b, b ** 3 * 0.91, 0.12 * sin(p + i));
    }
    for (let [s, d, x0, y0, dx, dy] of [
      [2.72, 1.12, 1235, 65, -312, 138],
      [4.3, 0.86, 1320, 91, -202, 108],
      [30.86, 1.34, 748, 61, -327, 149],
    ]) {
      let l = (t - s) / d;
      if (l < 0 || l > 1.23) continue;
      let x = x0 + dx * l,
        y = y0 + dy * l,
        a = ease(l * 8) * ease((1 - l) * 3.25);
      let g = c.createLinearGradient(x, y, x - 0.4 * dx, y - 0.4 * dy);
      g.addColorStop(0, '#fcffff');
      g.addColorStop(0.32, 'rgba(188,237,255,.6)');
      g.addColorStop(1, 'rgba(153,211,255,0)');
      c.globalAlpha = a;
      c.strokeStyle = g;
      c.lineWidth = 1.45;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 0.4 * dx, y - 0.4 * dy);
      c.stroke();
      star(x, y, 8, a, 0.28);
      glow(x, y, 16, a * 0.54);
    }
    glow(872, 185, 236, 0.077 + 0.023 * sin(3 * p), 'frost');
    c.restore();
  }

  // Derive actual lamp locations from the stationary plate once, avoiding false lights on snow.
  const tmp = buffer(W, H),
    q = tmp.getContext('2d');
  q.drawImage(plate, 0, 0, W, H);
  const pix = q.getImageData(0, 0, W, H).data;
  function bulbs(x1, y1, x2, y2, step, predicate) {
    const result = [];
    for (let j = y1; j < y2; j += step)
      for (let i = x1; i < x2; i += step) {
        let high = 0,
          best;
        for (let x = i; x < i + step; x++)
          for (let y = j; y < j + step; y++) {
            let k = (x + W * y) * 4,
              r = pix[k],
              g = pix[k + 1],
              b = pix[k + 2];
            if (r < 235 || g < 155 || r - b < 39 || b > 203 || !predicate(x, y)) continue;
            let v = r + g * 0.75 + 0.12 * (r - b) + b * 0.3;
            if (v > high) {
              high = v;
              best = { x, y, phase: random(k) * T, s: 0.55 + random(37 * k) * 0.86 };
            }
          }
        if (best) result.push(best);
      }
    return result;
  }
  const tree = bulbs(991, 431, 1241, 707, 9, (x, y) => abs(x - 1118) < (y - 409) * 0.384 + 6);
  const town = bulbs(287, 421, 1403, 706, 24, (x, y) => abs(x - 1118) > (y - 409) * 0.422 + 30);
  function twinkle(p, t) {
    c.save();
    c.globalCompositeOperation = 'screen';
    const spell = ease((t - 21.54) / 0.68) * ease((31.92 - t) / 3.6);
    for (let i = 0; i < tree.length; i++) {
      let { x, y, phase, s } = tree[i],
        high = sin(phase * 6 + p * (6 + (i % 13))),
        ripple = cos((y - 421) / 30 - p * 6);
      let a =
        0.19 +
        0.25 * high +
        0.12 * ripple +
        0.088 * cos(phase * 3 + p * 25) +
        spell * 0.22 * max(0, cos((y - 421) / 27 - p * 13));
      glow(x, y, (11 + 9 * spell) * s, a * 0.66, 'fire');
      if (i % 5 === 0) star(x, y, (6 + 8 * spell) * s, max(0, (a - 0.315) * 2.8), 0.1, 'fire');
    }
    let peak = exp(-(((t - 21.64) / 0.48) ** 2)) + 0.6 * exp(-(((t - 26.42) / 0.8) ** 2));
    glow(1117, 414, 68 + 80 * peak, 0.34 + 0.11 * sin(11 * p) + 0.52 * peak, 'fire');
    star(1117, 414, 21 + 5 * cos(p * 12) + 45 * peak, 0.74 + peak, -0.12, 'fire');
    glow(1118, 718, 154, 0.1 + 0.13 * spell + 0.025 * cos(p * 10), 'honey', 28);
    for (let i = 0; i < town.length; i++) {
      const { x, y, s, phase } = town[i];
      glow(x, y, 21 * s, 0.117 + 0.069 * cos(phase * 7 + p * (3 + (i % 3))), 'fire');
    }
    for (let [x, y, r] of [
      [359, 567, 93],
      [673, 635, 82],
      [455, 644, 38],
      [890, 673, 45],
      [877, 685, 33],
      [785, 640, 31],
      [1380, 691, 63],
      [545, 407, 34],
      [571, 407, 34],
      [1541, 567, 54],
      [1467, 571, 48],
      [810, 568, 36],
      [1005, 632, 32],
    ]) {
      let d = 0.15 + 0.07 * sin(p * 6 + x * y) + 0.024 * cos(p * 31 - y) + 0.015 * sin(p * 77 + x);
      glow(x, y, r, d, 'fire');
      glow(x, y, r * 0.28, d + 0.03, 'honey');
    }
    c.restore();
  }
  // One spark leaves the sleigh, floats down to the star, then winds around the tree.
  function position(s) {
    if (s < 21.6) {
      const q = sat((s - 17.46) / 4.14),
        z = 1 - q;
      const [x, y] = ride.at(17.46, 4);
      return [
        z * z * z * (x - 70) + 3 * z * z * q * 1390 + 3 * z * q * q * 912 + q * q * q * 1117,
        z * z * z * (y + 27) + 3 * z * z * q * 36 + 3 * z * q * q * 296 + q * q * q * 414,
        1,
      ];
    }
    let q = sat((s - 21.6) / 4.85),
      a = q * 3.9 * T,
      rr = 9 + 125 * q;
    return [
      1117 + rr * sin(a),
      414 + 290 * q + q * 16 * cos(a),
      0.12 + 0.88 * ease(cos(a) * 1.18 + 0.61),
    ];
  }
  function magic(t) {
    if (t < 17.46 || t > 30.67) return;
    c.save();
    c.globalCompositeOperation = 'screen';
    let a = ease((t - 17.46) * 4) * ease((26.7 - t) * 3.5);
    if (a > 0) {
      let [xx, yy, vis] = position(t);
      glow(xx, yy, 54, vis * a * 0.96, 'fire');
      glow(xx, yy, 19, a * vis, 'frost');
      star(xx, yy, 17 + 4 * sin(t * 12), vis * a, t, 'fire');
    }
    for (let i = 0; i < 335; i++) {
      let dt = i / 223,
        s = t - dt;
      if (s < 17.46 || s > 26.45) continue;
      let [x, y, v] = position(s);
      let q = dt / 1.51,
        b = (1 - q) ** 1.3 * v;
      glow(x, y, 2.35, b * 0.79, 'frost');
      if (i % 2 === 0) glow(x, y, 7, b * 0.22, 'fire');
    }
    for (let i = 0; i < 750; i++) {
      let dt = 3.45 * ((random(i + 541) + t / 3.45) % 1),
        s = t - dt;
      if (s < 17.46 || s > 26.45) continue;
      let [x, y, v] = position(s);
      let u = random(112 * i),
        k = random(i + 2838);
      x += dt * (u - 0.49) * 49 + 5 * dt * sin(i + dt * 3);
      y += dt * dt * 6 - (1 - k) * dt * 22 + 5 * dt * cos(i);
      let b = (1 - dt / 3.45) ** 1.6 * v * (0.4 + 0.6 * cos(i + 13 * t) ** 2);
      glow(x, y, 3.6 + 2.7 * u, b, i % 4 === 1 ? 'frost' : 'fire');
      if (i % 9 === 1) star(x, y, 7 + 6 * k, b * 0.9, 0.4 * dt, 'fire');
    }
    for (let i = 0; i < 102; i++) {
      const d = t - 26.4 - random(i) * 0.54;
      if (d < 0 || d > 2.65) continue;
      let a = random(i + 4262) * T,
        x = 1118 + cos(a) * (105 + 42 * d),
        y = 700 - d * (46 + 55 * random(i * 13)) + d * d * 20 + sin(a) * 19;
      let b = sin((pi * d) / 2.65) ** 2 * (0.43 + 0.56 * sin(i + 8 * t) ** 2);
      star(x, y, 5.1 + 6 * random(i + 28), b, 0.5 * d, 'fire');
    }
    c.restore();
  }
  function smoke(x, y, h, wind, p, amount, seed, steam = false) {
    c.save();
    c.globalCompositeOperation = 'screen';
    for (let k = 0; k < (steam ? 3 : 4); k++) {
      const start = x + (steam ? 14 : 4) * (k - 1),
        ph = seed + 2 * k;
      const n = steam ? 94 : 65;
      for (let i = 0; i < n; i++) {
        let j = (i / n + (p / T) * (steam ? 10 : 5) + 0.17 * k) % 1,
          v = j ** 0.89;
        let xx =
          start +
          (wind + 14 * sin(p * 2 + ph)) * v * v +
          (steam ? 9 : 17) * v * sin(v * 7.4 - 3 * p + ph) +
          sin(v * 11 + 5 * p + ph) * v * 4;
        let yy = y - h * v * (0.97 + 0.035 * sin(p * 3 + ph)),
          r = (steam ? 1.6 : 6) + v * (steam ? 13 : 26);
        let a = amount * (0.58 + 0.42 * sin(18 * v - 5 * p + ph)) * (1 - v) ** 1.45 * ease(j * 14);
        glow(xx, yy, r, a, 'fog', r * 1.39);
      }
    }
    c.restore();
  }
  // Distance samples set focal blur, projected size, lateral parallax and fall speed.
  // Integer altitude wraps happen beyond the frame. Every flake also experiences the same gust.
  const snow = Array.from({ length: 1710 }, (_, i) => {
    let id = 101 * i,
      near = i > 1671,
      depth = near ? 0.9 + 0.1 * random(id) : pow(random(id), 2.8) * 0.86;
    let n = 1 + Math.round(1.22 + depth * 4.3 + random(id + 8) * 1.7);
    return {
      x: random(id + 1) * 2100 - 223,
      y: random(id + 2),
      depth,
      phase: random(id + 3) * T,
      n,
      r: (0.84 + depth * 2.96 + random(id + 4) * 1.03) * (near ? 2.58 : 1),
      a: (0.35 + 0.62 * random(id + 5)) * (near ? 0.51 : 0.97),
      f: 3 + floor(5 * random(id + 7)),
      vel: random(id + 97),
      near,
    };
  });
  function flurries(p) {
    c.save();
    const gust = 29 * sin(p * 3) + 19 * sin(p * 5 + 0.7) + 11 * sin(p * 9),
      boost = cos(p * 2 + 1.4);
    const upl = 8 * cos(3 * p) + 11 * sin(5 * p + 1);
    for (let i = 0; i < snow.length; i++) {
      let { x, y, depth: z, phase: a, n, r, a: b, f, vel, near } = snow[i];
      let u = (y + (n * p) / T) % 1;
      let yy = u * 936 - 65 + z * upl + z * 6 * sin(f * p + a);
      if (yy < 5 || yy > 825) continue;
      let xx =
        x +
        (u - 0.5) * (96 + 150 * z) +
        gust * (0.23 + z * 0.91) +
        (6 + z * 30) * sin(a + f * p) +
        4 * sin(a + p * 18);
      if (xx < 49 || xx > 1623) continue;
      let fade =
        (0.79 + 0.18 * sin(a + p * (8 + f)) + 0.03 * cos(25 * p + i)) * (0.95 + boost * 0.05);
      let flakeColor = near ? 'bokeh' : 'ice';
      // Backlight close to the lanterns.
      if (
        yy > 430 &&
        ((abs(xx - 1118) < (yy - 408) * 0.42 && yy < 738) ||
          (xx - 358) ** 2 + (yy - 568) ** 2 < 70 ** 2 ||
          (xx - 674) ** 2 + (yy - 638) ** 2 < 55 ** 2)
      )
        flakeColor = 'honey';
      glow(xx, yy, r, b * fade, flakeColor, r * (1.16 + 0.18 * vel));
    }
    c.restore();
  }

  function hearth(p) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let [x, y, s, phase] of [
      [84.8, 674, 0.99, 0.3],
      [182.3, 731, 0.87, 2.7],
    ]) {
      let w =
        0.45 * sin(p * 49 + phase) +
        0.23 * cos(p * 83 + 4 * phase) +
        0.36 * sin(p * 19 + phase) +
        0.12 * sin(p * 199 + phase);
      let flick =
        0.35 * sin(p * 64 + phase) +
        0.2 * cos(p * 103 + phase) +
        0.35 * sin(p * 28 + phase) +
        0.2 * cos(p * 156 + phase);
      glow(x + w * 4, y - 17, 121, 0.29 + w * 0.08 + flick * 0.12, 'fire', 154);
      glow(x, y + 18, 65, 0.23 + 0.07 * flick, 'honey', 121);
      glow(157 + 40 * w, 883, 231, 0.069 + 0.034 * flick, 'fire', 33);
      glow(x, y - 12, 37, 0.53 + 0.23 * w, 'fire', 48);
      c.save();
      c.translate(x, y);
      c.scale(s, s * (1 + 0.085 * flick));
      c.globalAlpha = 0.91;
      let lean = 5 * w,
        tip = -46 - 4 * flick;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-12, -7, -3 + lean * 0.45, -32, lean, tip);
      c.bezierCurveTo(lean + 2, -34, 13 + w, -10, 2, 0);
      c.closePath();
      let g = c.createLinearGradient(0, 0, 0, -51);
      g.addColorStop(0, 'rgba(106,167,255,.5)');
      g.addColorStop(0.33, '#fff9ac');
      g.addColorStop(0.83, '#ff961f');
      g.addColorStop(1, 'rgba(255,81,6,.08)');
      c.fillStyle = g;
      c.fill();
      c.restore();
    }
    const fairy = [
      [48, 165],
      [73, 126],
      [62, 27],
      [145, 2],
      [205, 13],
      [1444, 6],
      [1488, 39],
      [1506, 2],
      [1606, 30],
      [1646, 53],
      [1645, 142],
      [1544, 87],
    ];
    fairy.forEach(([x, y], i) => {
      let a = 0.32 + 0.19 * cos(i * 1.64 + p * 4) + 0.087 * sin(i * 14 + p * 7);
      glow(x, y, 41, a, 'fire');
      star(x, y, 15, a * 0.85, 0.47, 'fire');
    });
    for (let [x, y] of [
      [174, 149],
      [1594, 217],
    ]) {
      let k = 0.63 + 0.33 * sin(p * 6 + x);
      glow(x - 9, y - 8, 12, k * 0.58, 'ruby');
      star(x - 11, y - 10, 7, k * 0.81, -0.12, 'fire');
    }
    glow(1537, 722, 94, 0.099 + 0.034 * sin(p * 5), 'honey', 16);
    c.restore();
    smoke(1524, 726, 126, -18, p, 0.19, 2, true);
    smoke(1538, 724, 100, 8, p, 0.09, 7, true);
  }
  let latest = -1;
  function paint(time) {
    let t = ((time % seconds) + seconds) % seconds;
    if (!Number.isFinite(t) || Math.abs(t - latest) < 0.000001) return;
    latest = t;
    let p = (T * t) / seconds;
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.imageSmoothingEnabled = true;
    c.drawImage(plate, 0, 0, W, H);
    c.save();
    c.clip(panes);
    heavens(t, p);
    smoke(405, 432, 121, 65, p, 0.057, 11);
    smoke(328, 464, 90, 53, p, 0.036, 4);
    smoke(690, 545, 117, 65, p, 0.062, 7);
    smoke(1597, 407, 108, 50, p, 0.058, 2);
    twinkle(p, t);
    ride.draw(t);
    magic(t);
    flurries(p);
    c.restore();
    hearth(p);
  }
  return paint;
};
