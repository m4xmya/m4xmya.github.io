/* "Controller engaged": the picture at any moment, for a screen of any size and shape. No clock and no sound in here: draw(t) draws
   the moment t (in seconds), so the page can play it, slow it down or stand still in it. The drawing is the app's icon, in the icon's
   own 108 units, under a camera that starts close to its buttons and flies back until the whole A is seen. */
window.ENGAGE = (() => {
  /* the beats, in seconds: the three sounds have theirs at the same moments */
  const T = { HIT: .24, LATCH: .33, PAD: .46, B: [.58, .66, .74], OUT: .86, LAND: 1.10, DIVE: 1.80, HOME: 2.24, OVER: 2.31, END: 2.62, HOLD: 1.79 };
  /* [when, how long in ms, how strong]: for the controller's motors, or the phone's */
  const RUMBLE = [[.24, 90, 1], [.33, 20, .4], [.46, 30, .5], [.58, 25, .35], [.66, 25, .4], [.74, 25, .45], [1.10, 160, .7], [2.24, 20, .25]];
  const EXT = 'M46.12,30.47 L61.88,30.47 A6.84,6.84 0 0 1 68.27,34.86 L80.16,65.68 A9.31,9.31 0 0 1 74.63,77.8 A9.31,9.31 0 0 1 62.39,71.07 L61.8,68.42 A2.85,2.85 0 0 0 59.02,66.19 L48.98,66.19 A2.85,2.85 0 0 0 46.2,68.42 L45.61,71.07 A9.31,9.31 0 0 1 33.37,77.8 A9.31,9.31 0 0 1 27.84,65.68 L39.73,34.86 A6.84,6.84 0 0 1 46.12,30.47 Z';
  const SEAM = 54.58, MID = 58.05, WIDE = 38, PAD = [41.27, 60.2], BUTTONS = [[63.12, 62.96], [66.73, 56.78], [70.34, 62.96]];
  /* what the icon's own colours do not say. lit: a pressed D-pad, lit2: a pressed button, low: the side of a button, mark: the crosses and dots */
  const LOOK = {
    BONE: { mid: '#F1ECE2', hot: '#FF4B2B', lit: '#FF4B2B', lit2: '#FFD9CF', low: '#B4AC9B', mark: '#BDB5A4', text: '#F4EFE2' },
    ORANGE: { mid: '#1C1715', hot: '#FF7A2F', lit: '#FFE9D2', lit2: '#FF7A2F', low: '#050404', mark: '#5A4337', text: '#1D1512' },
    LIME: { mid: '#181D12', hot: '#C8F23A', lit: '#F6FFD6', lit2: '#F6FFD6', low: '#040602', mark: '#4C5A2C', text: '#161F00' },
    SUNSET: { mid: '#FF6A3D', slant: 1, hot: '#FFF0C9', lit: '#FFF0C9', lit2: '#FFF0C9', low: '#8E1546', mark: '#B32A3F', text: '#FFD9DF' },
    ICE: { mid: '#49C4FF', slant: 1, hot: '#FFFFFF', lit: '#FFFFFF', lit2: '#FFFFFF', low: '#0B3F9E', mark: '#1560C8', text: '#CDEBFF' },
    RED: { mid: '#E33824', hot: '#FFF3E2', lit: '#FFC24A', lit2: '#FFC24A', low: '#8F1609', mark: '#A81E10', text: '#3A0B07' },
  };
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
  const out = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const mix = (a, b, u) => a + (b - a) * u;
  const press = (s) => s < 0 ? 0 : s < .035 ? s / .035 : Math.exp(-(s - .035) / .085);
  const kick = (s, a, fall, turn) => s < 0 ? 0 : a * Math.exp(-s / fall) * Math.sin(s * 2 * Math.PI / turn);

  /* how far apart the two halves are: `far` on the way in, a small jump back after the hit, then closed */
  const apart = (t, far, jump) => t < T.HIT ? far * (1 - Math.pow(clamp(t / T.HIT), 1.9))
    : t < T.LATCH ? jump * Math.sin(Math.PI * (t - T.HIT) / (T.LATCH - T.HIT)) : Math.max(0, kick(t - T.LATCH, jump / 6, .03, .09));
  const shake = (t) => kick(t - T.HIT, 15, .075, .105) + kick(t - T.LATCH, 5, .05, .08) + kick(t - T.PAD, 6, .05, .12) + kick(t - T.LAND, 9, .07, .12);

  /** @param scr the screen. In it: [data-e=…] elements of the picture, and the app in two boxes: `clip` (cut to the A's screen) and `inner` (made small) */
  function make(scr) {
    const e = {};
    scr.querySelectorAll('[data-e]').forEach((x) => { e[x.dataset.e] = x; });
    const pen = e.field.getContext('2d');
    let W = 0, H = 0, tall = false, U0 = 1, U1 = 1, aX = 0, aY = 0, q = 1, dpr = 1, look = LOOK.BONE, outline = [], full = [];
    const at = (k, v) => e[k].setAttribute('transform', v), seen = (k, v) => { e[k].style.opacity = v; };

    /** Again whenever the screen has another size. */
    function size() {
      W = scr.clientWidth; H = scr.clientHeight;
      if (!W || !H) return;
      tall = H > W * .85; q = tall ? W / 432 : W / 960; aX = W / 2; U0 = W / WIDE;
      U1 = tall ? Math.min(W * .0127, H * .01) : Math.min(H * .0126, W * .0061);
      scr.querySelectorAll('svg[data-big]').forEach((s) => { s.setAttribute('width', W + 80); s.setAttribute('height', H + 80); s.setAttribute('viewBox', `-40 -40 ${W + 80} ${H + 80}`); });
      dpr = Math.min(2, devicePixelRatio || 1); e.field.width = W * dpr; e.field.height = H * dpr;

      const w = WIDE / 2 + 6, h = WIDE / 2 * H / W + 6;
      const tab = `V${MID - 2.6} h1.6 a.8 .8 0 0 1 .8 .8 v3.6 a.8 .8 0 0 1 -.8 .8 H${SEAM} V${MID + h}`;
      const half = (x) => `M${x} ${MID - h} H${SEAM} ${tab} H${x} Z`;
      for (const k of ['topL', 'bandL']) e[k].setAttribute('d', half(SEAM - w));
      for (const k of ['topR', 'bandR']) e[k].setAttribute('d', half(SEAM + w));
      e.seam.setAttribute('d', `M${SEAM} ${MID - h} ${tab}`);

      /* the outline of the A and of the full screen, point for point, so that one can become the other */
      const p = e.echo1, len = p.getTotalLength(), n = 180, first = 54 - 46.12, fw = w - 2, fh = h - 2, all = 4 * (fw + fh);
      outline = Array.from({ length: n }, (_, i) => { const c = p.getPointAtLength((first + len * i / n) % len); return [c.x, c.y]; });
      full = Array.from({ length: n }, (_, i) => {
        let d = all * i / n;
        if (d < fw) return [SEAM + d, MID - fh];
        if ((d -= fw) < 2 * fh) return [SEAM + fw, MID - fh + d];
        if ((d -= 2 * fh) < 2 * fw) return [SEAM + fw - d, MID + fh];
        if ((d -= 2 * fw) < 2 * fh) return [SEAM - fw, MID + fh - d];
        return [SEAM - fw + d - 2 * fh, MID - fh];
      });

      /* the words: at the two sides of the A, or under it */
      const set = (k, o) => Object.assign(e[k].style, { left: '', right: '', textAlign: '', ...o }), px = (v) => v + 'px';
      const small = Math.max(13, 18 * q);
      if (tall) {
        const f = Math.min(W * .139, H * .085), gap = Math.max(12, 36 * q) * Math.min(1, H / W / 1.5), under = Math.max(10, 24 * q) * Math.min(1, H / W / 1.5);
        aY = (H - (47.3 * U1 + gap + 2 * f + under + small * 1.35)) / 2 + 23.65 * U1;
        const y = aY + 23.65 * U1 + gap;
        e.words.style.fontSize = px(f);
        set('word1', { left: 0, right: 0, textAlign: 'center', top: px(y) }); set('word2', { left: 0, right: 0, textAlign: 'center', top: px(y + f) });
        set('name', { left: '4%', right: '4%', textAlign: 'center', top: px(y + 2 * f + under), fontSize: px(small) });
      } else {
        aY = H / 2 - 14 * q;
        const side = 24.6 * U1 + .025 * W, f = Math.min(W * .0535, (W / 2 - side - .03 * W) / 4.4);
        e.words.style.fontSize = px(f);
        set('word1', { right: px(W / 2 + side), top: px(aY - .32 * f) }); set('word2', { left: px(W / 2 + side), top: px(aY - .32 * f) });
        set('name', { left: '4%', right: '4%', textAlign: 'center', top: px(aY + 23.7 * U1 + Math.max(16, 33 * q)), fontSize: px(small) });
      }
    }

    /** The colours that the page's own variables do not have. */
    function paint(accent) {
      look = LOOK[accent] || LOOK.BONE;
      for (const k of ['hot', 'lit', 'lit2', 'low', 'text']) e.eng.style.setProperty('--e-' + k, look[k]);
      e.eng.style.setProperty('--e-mid', look.mid);
      e.eng.style.setProperty('--e-ring', look.lit === look.lit2 ? look.lit : 'var(--btn)');
      const v = look.slant ? [32, 32, 76, 80] : [54, 30, 54, 78];
      ['x1', 'y1', 'x2', 'y2'].forEach((k, i) => e.fill.setAttribute(k, v[i]));
    }

    function draw(t) {
      if (!W) size();
      if (!W) return;
      /* the camera: a point of the drawing, where it is on the screen, and the pixels of one unit */
      let U = U0, px = W / 2 + (54 - SEAM) * U0, py = H / 2 + (54.1 - MID) * U0, G = 1;
      const back = clamp((t - T.OUT) / (T.LAND - T.OUT)), m = smooth(back / .62), s0 = Math.max(23.6 * U1 / W, 13.3 * U1 / H);
      let homeS = s0, homeY = tall ? H * .37 : H / 2;
      if (t >= T.OUT) {
        U = U0 * Math.pow(U1 / U0, Math.pow(back, 2.1));
        const w = (U0 - U) / (U0 - U1);
        px = mix(px, aX, w); py = mix(py, aY, w);
      }
      if (t >= T.LAND) { const s = t - T.LAND; U = U1 * (1 - .13 * Math.exp(-s / .10) * Math.sin(s * 2 * Math.PI / .34)); px = aX; py = aY; }
      if (t >= T.DIVE) {
        const K = 1.15 * Math.max(W / 14.6, H / 12.4) / U1, v = clamp((t - T.DIVE) / (T.OVER - T.DIVE));
        G = Math.pow(K, Math.pow(v, 2.4)) * (1 - .05 * Math.sin(Math.PI * clamp(v / .4)));
        U = U1 * G; homeS = Math.min(1, s0 * G);
        const w = clamp((G - 1) / (1 / s0 - 1)), sy = mix(aY + (43.5 - 54.1) * U1, H / 2, w);
        px = aX; py = sy + (54.1 - 43.5) * U; homeY = mix(homeY, H / 2, w);
      }
      const cam = `translate(${px - 54 * U} ${py - 54.1 * U}) scale(${U})`;
      at('cam1', cam); at('cam2', cam); at('echo', cam);

      /* the hit, the catch, every press and the landing shake what is on the screen */
      const sx = kick(t - T.PAD, -5, .05, .13) + kick(t - T.B[0], 3, .04, .1) + kick(t - T.B[1], 4, .04, .1) + kick(t - T.B[2], 5, .04, .1);
      e.rig.style.transform = t >= T.DIVE ? 'none' : `translate(${sx * q}px, ${shake(t) * q}px) scale(${t < T.HIT ? 1 : 1 + .045 * Math.exp(-(t - T.HIT) / .055)})`;

      /* the two halves */
      const gap = apart(t, W / 2 + 40, 17 * q), d = gap / U0, halves = t < T.OUT, band = .24;
      at('topL', `translate(${-d} 0)`); at('topR', `translate(${d} 0)`);
      at('bandL', `translate(${-d + band} 0)`); at('bandR', `translate(${d - band} 0)`);
      for (const k of ['topL', 'topR', 'bandL', 'bandR']) e[k].style.display = halves ? '' : 'none';
      seen('seam', t >= T.HIT && halves && gap <= .5 ? 1 - smooth((t - T.PAD) / (T.B[2] - T.PAD)) : 0);
      seen('ground', t >= T.HIT && t < T.OVER ? 1 : 0);
      seen('hot', t >= T.HIT && t < T.OUT ? 1 : 0);

      /* one body: from the full screen to the A */
      for (const k of ['body', 'under', 'shade']) e[k].style.display = halves ? 'none' : '';
      if (!halves) {
        const path = m >= 1 ? EXT : 'M' + outline.map((c, i) => mix(full[i][0], c[0], m).toFixed(2) + ' ' + mix(full[i][1], c[1], m).toFixed(2)).join('L') + 'Z';
        for (const k of ['body', 'under', 'shade']) e[k].setAttribute('d', path);
        at('under', `translate(0 ${1.5 * m})`); at('shade', `translate(0 ${3.6 * m})`);
      }
      seen('lcd', smooth((t - T.OUT) / .07));

      /* the buttons slide on with the hit, then they are pressed */
      const slip = t < T.HIT ? 0 : 1.5 * Math.exp(-(t - T.HIT) / .06) * Math.sin((t - T.HIT) * 2 * Math.PI / .2), flat = 1 - m, dp = press(t - T.PAD);
      at('capsL', `translate(${-d + slip} 0)`); at('capsR', `translate(${d - slip} 0)`);
      at('dpad', `translate(0 ${.56 * dp * flat})`); seen('dpadLit', dp); seen('dpadLow', flat);
      T.B.forEach((b, i) => { const p = press(t - b); at('b' + i, `translate(0 ${.56 * p * flat})`); seen('lit' + i, p); seen('low' + i, flat); });
      [T.PAD, ...T.B].forEach((b, i) => {
        const s = (t - b) / .38, c = e['ring' + i], on = s >= 0 && s < 1 && flat > 0;
        c.setAttribute('r', on ? mix(i ? 2.2 : 4.5, i ? 13 : 19, out(s)) : 0);
        c.setAttribute('stroke-width', on ? 1.5 * Math.pow(1 - s, 1.4) : 0);
        c.setAttribute('opacity', on ? flat : 0);
      });
      waves(t, d);

      /* the landing sends the A's own outline over the ground, and the words out from behind it */
      const L = t - T.LAND;
      ['echo1', 'echo2'].forEach((k, i) => {
        const s = (L - i * .07) / .55, on = s > 0 && s < 1, z = mix(1, i ? 2.1 : 3, out(s));
        at(k, `translate(${54 * (1 - z)} ${54.1 * (1 - z)}) scale(${z})`);
        e[k].setAttribute('stroke-width', on ? 2.4 * Math.pow(1 - s, 1.5) / z : 0);
        e[k].setAttribute('opacity', on ? .75 * (1 - s) : 0);
      });
      const come = L < 0 ? 0 : 1 - Math.exp(-L / .075) * Math.cos(L * 2 * Math.PI / .42), wide = tall ? 0 : 150 * q, low = tall ? -70 * q : 0;
      e.word1.style.transform = `translate(${wide * (1 - come)}px, ${low * (1 - come)}px)`;
      e.word2.style.transform = `translate(${-wide * (1 - come)}px, ${low * (1 - come)}px)`;
      const gone = 1 - smooth((t - T.DIVE - .12) / .2);
      seen('word1', L < 0 ? 0 : clamp(L / .05) * gone); seen('word2', L < 0 ? 0 : clamp((L - (tall ? .05 : 0)) / .05) * gone);
      seen('name', smooth((L - .16) / .2) * gone);
      e.name.style.translate = `0 ${12 * (1 - out((L - .16) / .3))}px`;
      e.words.style.transform = `translate(${aX * (1 - G)}px, ${aY * (1 - G)}px) scale(${G})`;
      e.words.style.display = L < 0 || gone <= 0 ? 'none' : '';   // letters as tall as the phone are not painted for nothing

      /* the app: under it all, then inside the A's own screen, then everywhere */
      const inside = t >= T.OUT && t < T.OVER;
      e.clip.style.zIndex = inside ? 3 : 1;
      e.clip.style.pointerEvents = 'none';
      if (inside) {
        const X = (x) => (px + (x - 54) * U).toFixed(2), Y = (y) => (py + (y - 54.1) * U).toFixed(2), r = (2.47 * U).toFixed(2), arc = `A${r} ${r} 0 0 1`;
        e.clip.style.clipPath = `path('M${X(46.4)} ${Y(36.83)} L${X(61.6)} ${Y(36.83)} ${arc} ${X(64.01)} ${Y(38.79)} L${X(65.8)} ${Y(47.15)} ${arc} ${X(63.39)} ${Y(50.13)} L${X(44.61)} ${Y(50.13)} ${arc} ${X(42.2)} ${Y(47.15)} L${X(43.99)} ${Y(38.79)} ${arc} ${X(46.4)} ${Y(36.83)} Z')`;
        seen('clip', smooth((L - .10) / .16));
        e.inner.style.transform = `translate(${px - W / 2 * homeS}px, ${py + (43.5 - 54.1) * U - homeY * homeS}px) scale(${homeS})`;
      } else {
        const z = t < T.HIT ? 1 - .07 * Math.pow(clamp(t / T.HIT), 1.9) : 1;
        e.clip.style.clipPath = 'none'; seen('clip', 1);
        e.inner.style.transform = `translate(${W / 2 * (1 - z)}px, ${H / 2 * (1 - z)}px) scale(${z})`;
      }
      e.eng.style.visibility = t <= 0 || t >= T.OVER ? 'hidden' : 'visible';
    }

    /** Nothing of it is left on the screen. */
    function hide() {
      e.eng.style.visibility = 'hidden';
      for (const k of ['clip', 'inner']) e[k].removeAttribute('style');
    }

    /* small crosses and dots, there only while a wave goes through them */
    function waves(t, d) {
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, W, H);
      if (t < T.HIT || t >= T.OUT + .06) return;
      pen.fillStyle = look.mark;
      pen.globalAlpha = 1 - clamp((t - T.OUT) / .06);
      const from = [[T.HIT, SEAM, MID, 1.25, 62, 3.1, .16], [T.PAD, ...PAD, .7, 44, 2.2, .14], ...T.B.map((b, i) => [b, ...BUTTONS[i], .55, 40, 1.9, .12])];
      const step = 2.05, nx = Math.ceil(W / U0 / step / 2) + 1, ny = Math.ceil(H / U0 / step / 2) + 1;
      for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
        const x = SEAM + (i + (j & 1) / 2) * step, y = MID + j * step * .87, right = x - SEAM;
        let a = 0, dx = 0, dy = 0;
        for (const [when, ox, oy, amp, speed, width, fall] of from) {
          const s = t - when;
          if (s < 0) continue;
          const ex = x - ox, ey = (y - oy) * (when === T.HIT ? .45 : 1), r = Math.hypot(ex, ey) || 1;
          const v = amp * Math.exp(-(((r - s * speed) / width) ** 2)) * Math.exp(-s / (fall * 2.6));
          a += v; dx += ex / r * v; dy += ey / r * v;
        }
        if (a < .04) continue;
        if (d > .02 && (Math.abs(right) < 1.2 || Math.abs(y - MID) < 3.4 && right > 0 && right < 3.6)) continue;   // the gap stays clean
        const z = Math.min(a, 1.2) * .52 * U0, X = W / 2 + (x + dx * .8 - SEAM + (right > 0 ? d : -d)) * U0, Y = H / 2 + (y + dy * .8 - MID) * U0;
        if ((i + j) & 1) { pen.beginPath(); pen.arc(X, Y, z * .72, 0, 7); pen.fill(); }
        else { pen.fillRect(X - z, Y - z * .34, z * 2, z * .68); pen.fillRect(X - z * .34, Y - z, z * .68, z * 2); }
      }
    }

    return { size, paint, draw, hide, name: (text) => { e.name.textContent = text; } };
  }
  return { T, RUMBLE, make, apart, shake };
})();
