/*!
 * liquid-glass-kit v1.0.0  —  kaca cair (liquid glass) realistis, tanpa dependensi.
 *
 * PIPELINE FISIKA (urutan tetap, tiap tahap berdiri sendiri supaya rumus tidak saling campur):
 *   [1] Geometri   SDF bentuk (rounded-rect / elips) -> jarak ke tepi + normal 2D
 *   [2] Permukaan  profil tinggi bezel h(u), u = jarak/bezel (0 di tepi, 1 di datar) -> kemiringan -> sudut θ
 *   [3] Refraksi   hukum Snell  sinθ = n·sinθt  -> defleksi δ = θ-θt -> peta pergeseran (feDisplacementMap)
 *   [4] Dispersi   R/G/B dibelokkan dengan skala sedikit berbeda (pelangi di tepi)
 *   [5] Optik      Fresnel (Schlick) · pantulan lingkungan (chrome) · Beer-Lambert (serapan/tint)
 *   [6] Cahaya     Lambert bevel (terang/gelap) · spekular rim · pendar · kaustik di sisi berlawanan
 *   [7] Kedalaman  bayangan luar 3 lapis (kontak / umbra / penumbra) searah cahaya, skala = thickness
 * Refraksi memakai backdrop-filter:url(#svg) -> hanya Chromium. Safari/Firefox otomatis: blur biasa + semua cahaya.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else if (typeof define === "function" && define.amd) define(factory);
  else root.LiquidGlass = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg", RAD = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isNum = v => typeof v === "number" && isFinite(v);

  /* ---------- KONFIGURASI ---------- */
  const defaults = {
    /* bentuk */
    template: "capsule", width: undefined, height: undefined, radius: "auto",
    /* refraksi */
    refraction: 26,     // px pembelokan maksimum di tepi        0-80
    bezel: 24,          // lebar tepi lengkung (px)              4-60 (maks. setengah sisi terpendek)
    slope: 0.95,        // batas kemiringan pergeseran (px/px). <1 = tanpa lipatan & tanpa efek tangga; >1 = pusaran cair
    ior: 1.5,           // indeks bias kaca (Snell)              1-2.5
    surface: "squircle",// squircle | circle | concave | lip
    dispersion: 0.05,   // dispersi warna / pelangi              0-0.4
    magnify: 0,         // pembesaran lensa di tengah            0-0.5
    /* latar */
    blur: 1, saturate: 1.6, brightness: 1.06,
    /* tampilan */
    tint: "#ffffff", tintOpacity: 0.05, // warna & kepekatan isi kaca
    absorb: 0.08,       // serapan Beer-Lambert (makin tebal makin berwarna)   0-1
    specular: 0.8,      // kilau garis tepi                      0-1.5
    rim: 1.5,           // tebal garis kilau (px)                0.4-6
    glow: 0.5,          // pendar tepi + kaustik                 0-1.5
    chrome: 0.4,        // pantulan lingkungan ala logam di tepi 0-1.5
    /* warna ketebalan: "manual" = warna tetap (tint/shadowColor), "auto" = per piksel mengikuti latar */
    tintMode: "manual", shadowColorMode: "manual",
    adaptRadius: 14,    // seberapa luas latar yang dirata-rata untuk warna auto (px)   2-40
    aberration: 2,      // aberasi kromatik lensa: geser merah/biru ke arah tepi (px)   0-12
    /* tarikan elastis */
    elastic: false,
    elasticSettle: 0.9, // detik sampai diam; makin besar makin lama memantul            0.2-6
    elasticBounce: 2,   // frekuensi pantulan (Hz); pegas dengan momentum lepasan jari   1-6
    elasticSquash: 0.45,// menipis di sisi tegak lurus saat ditarik (volume terjaga)    0-0.8
    touchGlow: 0.8,     // kilau putih yang mengikuti jari saat disentuh/ditarik         0-1
    elasticMax: 60,     // batas tarikan (px)
    elasticOffCenter: 0.35, // pengaruh posisi pegang yang tidak di tengah              0-1
    /* kedalaman 3D */
    thickness: 18,      // tebal kaca (px): bayangan, bayangan bevel, serapan   0-80
    shadow: 0.5,        // kekuatan bayangan luar                0-1.5
    shadowColor: "#000000",
    lightAngle: -35,    // arah sumber cahaya (derajat; 0 = atas, 90 = kanan, -35 = kiri-atas)
    interactive: false, // true/"pointer": cahaya mengikuti pointer; "tilt": mengikuti kemiringan HP
    edge: 0.35,         // garis tepi tajam 1px (CSS, tampil juga di Safari/Firefox)  0-2
    /* gaya Apple */
    variant: "regular", // regular (berembun) | clear (bening)
    appearance: "light",// light | dark | auto (ikut sistem)
    press: false,       // true / angka (mis. 0.06): membesar dengan pantulan pegas + kilau di titik sentuh
    materialize: 0,     // ms: lensing muncul bertahap saat dibuat (Apple tidak fade-in)
    /* lain-lain */
    fallbackBlur: 10,   // blur untuk browser non-Chromium
    clip: true,         // potong isi mengikuti sudut
    parent: null, content: null, className: "", element: null
  };

  /* preset gaya Apple: dipakai hanya untuk konstanta yang tidak Anda isi sendiri */
  const VARIANT = { regular: { blur: 2, tintOpacity: 0.07 }, clear: { blur: 0, tintOpacity: 0, absorb: 0, glow: 0.35, specular: 1 } };
  const APPEAR = { light: {}, dark: { tint: "#0a0c14", tintOpacity: 0.2, absorb: 0.25, brightness: 0.9, specular: 0.6, shadow: 0.7 } };

  /* template = nilai awal bentuk; tambah sendiri: LiquidGlass.templates.kartu = {...} */
  const templates = {
    custom:   { width: 200, height: 120, radius: 24 },
    box:      { width: 160, height: 160, radius: 20 },
    card:     { width: 300, height: 190, radius: 28 },
    longbox:  { width: 360, height: 72,  radius: 18 },
    capsule:  { width: 240, height: 64,  radius: (w, h) => h / 2 },
    circle:   { width: 120, height: 120, radius: (w, h) => Math.min(w, h) / 2 },
    squircle: { width: 160, height: 160, radius: (w, h) => Math.min(w, h) * 0.36 },
    ellipse:  { width: 220, height: 140, shape: "ellipse" }
  };

  /* ---------- [1] GEOMETRI ---------- */
  // mengembalikan jarak ke tepi (dist>=0 di dalam) dan normal keluar (nx,ny)
  function shapeAt(shape, x, y, hw, hh, r, o) {
    if (shape === "ellipse") {
      const k0 = Math.hypot(x / hw, y / hh), k1 = Math.hypot(x / (hw * hw), y / (hh * hh));
      if (k1 < 1e-9) { o.d = Math.min(hw, hh); o.nx = 0; o.ny = 0; return; }
      o.d = -(k0 * (k0 - 1)) / k1; o.nx = x / (hw * hw) / k1; o.ny = y / (hh * hh) / k1; return;
    }
    const qx = Math.abs(x) - (hw - r), qy = Math.abs(y) - (hh - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), out = Math.hypot(ox, oy), sx = Math.sign(x || 1), sy = Math.sign(y || 1);
    o.d = -(out + Math.min(Math.max(qx, qy), 0) - r);
    if (out > 0) { o.nx = ox / out * sx; o.ny = oy / out * sy; }
    else if (qx > qy) { o.nx = sx; o.ny = 0; } else { o.nx = 0; o.ny = sy; }
  }

  /* ---------- [2] PERMUKAAN: [tinggi, kemiringan] pada u (0 tepi .. 1 datar) ---------- */
  const SURF = {
    squircle: u => { const w = 1 - u, h4 = Math.max(1 - w ** 4, 1e-6); return [h4 ** 0.25, w ** 3 * h4 ** -0.75]; },
    circle:   u => { const w = 1 - u, h2 = Math.max(1 - w * w, 1e-6); return [Math.sqrt(h2), w / Math.sqrt(h2)]; }
  };
  SURF.concave = SURF.squircle;
  // lip: tepi menonjol (cembung) lalu melandai cekung di belakangnya -> kemiringan berbalik tanda
  SURF.lip = u => { const p = SURF.squircle(u); return [p[0], p[1] - 0.55 * Math.sin(Math.PI * u) ** 2 * (1 - u)]; };

  /* ---------- [3] REFRAKSI: tabel pembelokan Snell, dinormalkan 0..1 ---------- */
  // hasil dalam PIKSEL per langkah jarak dari tepi; kenaikan dibatasi `cap` px/px (slope) agar peta tidak "melipat"
  function refractTable(surface, n, cap, bezel, ref) {
    const N = 256, f = SURF[surface] || SURF.squircle, raw = new Float32Array(N + 1), out = new Float32Array(N + 1);
    let mx = 0;
    for (let i = 0; i <= N; i++) {
      const th = Math.atan(f(Math.max(i / N, 0.002))[1]);
      raw[i] = Math.tan(th - Math.asin(Math.min(1, Math.sin(th) / Math.max(n, 1.0001))));   // Snell: δ = θ - θt
      mx = Math.max(mx, Math.abs(raw[i]));
    }
    const step = bezel / N * cap;
    for (let i = N; i >= 0; i--) {                                                        // dari dalam (0 px) ke tepi
      const px = mx > 0 ? raw[i] / mx * ref : 0, prev = i === N ? 0 : out[i + 1];
      out[i] = Math.min(prev + step, Math.max(prev - step, px));
    }
    return out;
  }

  /* ---------- hitung dua peta piksel (murni, tanpa DOM; bisa diuji di Node) ----------
     disp : peta pergeseran RGBA (R=x, G=y)       -> hanya bergantung bentuk + optik
     light: lapisan tint/bayangan/cahaya RGBA     -> bergantung tampilan + arah cahaya */
  function hex(c) {
    c = String(c).trim();
    if (c[0] === "#") { if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) || 0); }
    const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [255, 255, 255];
  }
  function computeDisp(w, h, r, shape, c, scale) {
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale)), data = new Uint8ClampedArray(cw * ch * 4);
    const hw = w / 2, hh = h / 2, bezel = clamp(c.bezel, 1, Math.min(w, h) / 2), tab = refractTable(c.surface, c.ior, c.slope, bezel, c.refraction), sgn = c.surface === "concave" ? -1 : 1;
    const magPx = c.magnify * Math.max(w, h) / 2, o = {}, o2 = {}, r2 = Math.min(r + bezel, Math.min(w, h) / 2);
    let tm = 0; for (let i = 0; i < tab.length; i++) tm = Math.max(tm, Math.abs(tab[i]));
    const S = Math.max(tm + magPx, 1);
    for (let py = 0; py < ch; py++) for (let px = 0; px < cw; px++) {
      const x = (px + 0.5) / scale - hw, y = (py + 0.5) / scale - hh, k = (py * cw + px) * 4;
      shapeAt(shape, x, y, hw, hh, r, o);
      let vx = 0, vy = 0;                                    // pergeseran dalam px
      if (o.d >= 0 && o.d < bezel) {
        // arah dari persegi berradius lebih besar -> belokan sudut mulus (tanpa "punggung" di sudut)
        let dx = o.nx, dy = o.ny; if (shape !== "ellipse" && r2 > r) { shapeAt(shape, x, y, hw, hh, r2, o2); dx = o2.nx; dy = o2.ny; }
        const m = tab[Math.min(256, Math.round(o.d / bezel * 256))] * sgn; vx = -dx * m; vy = -dy * m;
      }
      if (c.magnify && o.d >= 0) { vx -= x / hw * magPx; vy -= y / hh * magPx; }
      data[k] = Math.round(127.5 + 127.5 * clamp(vx / S, -1, 1)); data[k + 1] = Math.round(127.5 + 127.5 * clamp(vy / S, -1, 1)); data[k + 2] = 128; data[k + 3] = 255;
    }
    return { data, cw, ch, S };
  }
  function computeLight(w, h, r, shape, c, scale) {
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale)), data = new Uint8ClampedArray(cw * ch * 4);
    const hw = w / 2, hh = h / 2, bezel = clamp(c.bezel, 1, Math.min(w, h) / 2), f = SURF[c.surface] || SURF.squircle, sgn = c.surface === "concave" ? -1 : 1;
    const a = c.lightAngle * RAD, Lx = Math.sin(a), Ly = -Math.cos(a), ce = 0.766, se = 0.643;      // cahaya elevasi 40°
    const L = [Lx * ce, Ly * ce, se], Fl = (() => { const v = [-Lx * ce, -Ly * ce, 0.5], n = Math.hypot(...v); return v.map(q => q / n); })();
    const n = Math.max(c.ior, 1.0001), R0 = ((n - 1) / (n + 1)) ** 2, tk = clamp(c.thickness / bezel, 0.4, 2), tn = c.thickness / 24;
    const tint = hex(c.tint), sh = hex(c.shadowColor), o = {};
    const autoT = c.tintMode === "auto", autoS = c.shadowColorMode === "auto", mask = autoT || autoS ? new Uint8ClampedArray(cw * ch * 4) : null;
    for (let py = 0; py < ch; py++) for (let px = 0; px < cw; px++) {
      const x = (px + 0.5) / scale - hw, y = (py + 0.5) / scale - hh, k = (py * cw + px) * 4;
      shapeAt(shape, x, y, hw, hh, r, o);
      if (o.d < -0.5) continue;
      const cov = clamp(o.d + 0.5, 0, 1), d0 = Math.max(o.d, 0);
      let hn = 1, th = 0;
      if (d0 < bezel) { const p = f(Math.max(d0 / bezel, 0.002)); hn = p[0]; th = Math.atan(p[1] * tk); }
      const st = Math.sin(th), ct = Math.cos(th);
      const n3x = o.nx * st * sgn, n3y = o.ny * st * sgn, n3z = ct;                                   // normal permukaan 3D
      /* [5] optik */
      const F = R0 + (1 - R0) * (1 - ct) ** 5;                                                       // Fresnel (Schlick)
      const cosT = Math.sqrt(1 - (st / n) ** 2), path = hn * c.thickness / cosT;                     // panjang jalur di kaca
      const aAbs = 1 - Math.exp(-c.absorb * path / 24);                                              // Beer-Lambert
      const rx = 2 * ct * n3x, ry = 2 * ct * n3y, rz = 2 * ct * ct - 1;                              // vektor pantul
      const key = Math.max(0, rx * L[0] + ry * L[1] + rz * L[2]) ** 24, fill = 0.55 * Math.max(0, rx * Fl[0] + ry * Fl[1] + rz * Fl[2]) ** 16;
      const env = Math.min(1, key + fill + 0.3 * (1 - clamp(rz, 0, 1)) ** 2);                        // lingkungan (softbox + horizon)
      const Fc = Math.min(1, Math.pow(F, 0.6));
      /* [6] cahaya */
      const dl = n3x * L[0] + n3y * L[1] + n3z * L[2] - L[2];                                        // Lambert relatif datar
      const lit2 = (o.nx * Lx + o.ny * Ly) ** 2, opp = Math.max(0, -(o.nx * Lx + o.ny * Ly)) ** 2;
      const aSpec = Math.exp(-d0 / Math.max(0.2, c.rim)) * (0.22 + 0.78 * lit2) * c.specular;
      const aGlow = Math.exp(-d0 / (bezel * 0.55)) * (0.05 + 0.2 * lit2) * c.glow;
      const aCaus = Math.exp(-d0 / (bezel * 0.45)) * opp * c.glow * 0.18 * Math.min(1, tn);
      const aLit = Math.max(0, dl) * 0.22 * c.glow, aRefL = Fc * c.chrome * env * 1.1;
      const aShade = Math.max(0, -dl) * (0.05 + 0.14 * Math.min(1, tn)), aRefD = Fc * c.chrome * (1 - env) * 0.2;
      const aL = 1 - (1 - Math.min(1, aSpec)) * (1 - aGlow) * (1 - aCaus) * (1 - aLit) * (1 - Math.min(1, aRefL));
      let aD = 1 - (1 - Math.min(1, aShade)) * (1 - Math.min(1, aRefD));
      let aT = Math.min(1, c.tintOpacity + aAbs);
      if (mask) {                                            // bagian auto diwarnai di dalam filter, bukan di lapisan ini
        if (autoT) { mask[k] = aT * cov * 255; aT = 0; }
        if (autoS) { mask[k + 1] = Math.min(1, aD + 0.3 * Math.min(1, tn) * (1 - hn)) * cov * 255; aD = 0; }
        mask[k + 3] = 255;
      }
      /* komposit: tint -> gelap -> terang (alpha lurus) */
      const a1 = aD + aT * (1 - aD), c1 = a1 > 0 ? aT * (1 - aD) / a1 : 0, a2 = aL + a1 * (1 - aL);
      for (let i = 0; i < 3; i++) {
        const col1 = tint[i] * c1 + sh[i] * (a1 > 0 ? aD / a1 : 0);
        data[k + i] = a2 > 0 ? (255 * aL + col1 * a1 * (1 - aL)) / a2 : 0;
      }
      data[k + 3] = a2 * cov * 255;
    }
    return { data, mask, cw, ch };
  }
  /* aberasi lateral: medan radial yang tumbuh kuadratis dari pusat (lensa nyata) */
  function computeCA(w, h, scale) {
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale)), data = new Uint8ClampedArray(cw * ch * 4);
    for (let py = 0; py < ch; py++) for (let px = 0; px < cw; px++) {
      const x = (px + 0.5) / cw * 2 - 1, y = (py + 0.5) / ch * 2 - 1, q = Math.min(1, x * x + y * y), k = (py * cw + px) * 4;
      data[k] = 127.5 + 127.5 * x * q; data[k + 1] = 127.5 + 127.5 * y * q; data[k + 2] = 128; data[k + 3] = 255;
    }
    return { data, cw, ch };
  }

  /* ---------- DOM ---------- */
  let uid = 0, svgRoot = null;
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const brands = typeof navigator !== "undefined" && navigator.userAgentData ? navigator.userAgentData.brands.map(b => b.brand).join() : "";
  const supported = typeof document !== "undefined" && (/Chromium/.test(brands) || (/Chrome\/\d+/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua))) &&
    !!(window.CSS && CSS.supports("backdrop-filter", "url(#a)"));
  const svgEl = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function defsRoot() {
    if (svgRoot && svgRoot.isConnected) return svgRoot;
    const s = svgEl("svg", { width: 0, height: 0, "aria-hidden": "true" }); s.style.cssText = "position:absolute;width:0;height:0;pointer-events:none";
    svgRoot = svgEl("defs", {}); s.appendChild(svgRoot); document.body.appendChild(s); return svgRoot;
  }
  function toURL(m) {
    const cv = document.createElement("canvas"); cv.width = m.cw; cv.height = m.ch;
    const g = cv.getContext("2d"), im = g.createImageData(m.cw, m.ch); im.data.set(m.data); g.putImageData(im, 0, 0); return cv.toDataURL("image/png");
  }
  function buildFilter(id, w, h, mapURL, S, c, caURL, maskURL) {
    const f = svgEl("filter", { id, filterUnits: "userSpaceOnUse", x: 0, y: 0, width: w, height: h, "color-interpolation-filters": "sRGB" });
    f.appendChild(svgEl("feGaussianBlur", { in: "SourceGraphic", stdDeviation: c.blur, edgeMode: "duplicate", result: "b0" }));
    // latar yang diterima filter berhenti di tepi kotak; blur memudarkan alpha tepi -> kunci alpha = 1 (cegah garis putih di rim)
    f.appendChild(svgEl("feColorMatrix", { in: "b0", type: "matrix", values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1", result: "bl" }));
    f.appendChild(svgEl("feImage", { href: mapURL, x: 0, y: 0, width: w, height: h, preserveAspectRatio: "none", result: "map" }));
    const sc = S * 2, dp = c.dispersion, ab = c.aberration;
    const disp = (src, map, scale, res) => svgEl("feDisplacementMap", { in: src, in2: map, scale, "data-s": scale, xChannelSelector: "R", yChannelSelector: "G", result: res });
    if (ab > 0) f.appendChild(svgEl("feImage", { href: caURL, x: 0, y: 0, width: w, height: h, preserveAspectRatio: "none", result: "ca" }));
    if (dp > 0 || ab > 0) {                                  // [4] biru dibiaskan lebih kuat daripada merah (seperti kaca asli)
      [["R", -1, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"], ["G", 0, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"], ["B", 1, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"]].forEach(([ch, m, mat]) => {
        f.appendChild(disp("bl", "map", sc * (1 + m * dp), "d" + ch));
        let src = "d" + ch;
        if (ab > 0 && m) { f.appendChild(disp(src, "ca", m * ab * 2, "a" + ch)); src = "a" + ch; }
        f.appendChild(svgEl("feColorMatrix", { in: src, type: "matrix", values: mat, result: "c" + ch }));
      });
      f.appendChild(svgEl("feBlend", { in: "cR", in2: "cG", mode: "screen", result: "rg" }));
      f.appendChild(svgEl("feBlend", { in: "rg", in2: "cB", mode: "screen", result: "disp" }));
    } else f.appendChild(disp("bl", "map", sc, "disp"));
    f.appendChild(svgEl("feColorMatrix", { in: "disp", type: "saturate", values: c.saturate, result: "sat" }));
    const ct = svgEl("feComponentTransfer", { in: "sat" });
    ["R", "G", "B"].forEach(ch => ct.appendChild(svgEl("feFunc" + ch, { type: "linear", slope: c.brightness })));
    f.appendChild(ct);
    if (maskURL) {                                           // [5b] tint & bayangan ketebalan dari piksel latar itu sendiri
      ct.setAttribute("result", "base");
      const add = (n, a) => f.appendChild(svgEl(n, a));
      const lin = (inp, slope, intercept, res) => { const t = svgEl("feComponentTransfer", { in: inp, result: res }); ["R", "G", "B"].forEach(k => t.appendChild(svgEl("feFunc" + k, { type: "linear", slope, intercept }))); f.appendChild(t); };
      add("feGaussianBlur", { in: "base", stdDeviation: c.adaptRadius, edgeMode: "duplicate", result: "soft" });
      add("feColorMatrix", { in: "soft", type: "saturate", values: 1.8, result: "amb" });
      lin("amb", 0.65, 0.35, "tc"); lin("amb", 0.28, 0, "sc");
      add("feImage", { href: maskURL, x: 0, y: 0, width: w, height: h, preserveAspectRatio: "none", result: "mk" });
      add("feColorMatrix", { in: "mk", type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0", result: "mt" });
      add("feColorMatrix", { in: "mk", type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 1 0 0 0", result: "ms" });
      add("feComposite", { in: "tc", in2: "mt", operator: "in", result: "tl" });
      add("feComposite", { in: "sc", in2: "ms", operator: "in", result: "sl" });
      const mg = svgEl("feMerge", {}); ["base", "tl", "sl"].forEach(i => mg.appendChild(svgEl("feMergeNode", { in: i }))); f.appendChild(mg);
    }
    return f;
  }
  const px = v => typeof v === "number" ? v + "px" : v;

  /* ---------- API UTAMA ---------- */
  function create(a, b) {
    const userSet = typeof a === "string" ? Object.assign({}, b, { template: a }) : Object.assign({}, a);
    const mq = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    // urutan prioritas: defaults < variant < appearance < konstanta Anda
    const resolve = () => {
      const vr = userSet.variant || defaults.variant, ap0 = userSet.appearance || defaults.appearance, ap = ap0 === "auto" ? (mq && mq.matches ? "dark" : "light") : ap0;
      return Object.assign({}, defaults, VARIANT[vr], APPEAR[ap], userSet);
    };
    let cfg = resolve(), tpl = templates[cfg.template] || templates.custom;
    const el = cfg.element ? (typeof cfg.element === "string" ? document.querySelector(cfg.element) : cfg.element) : document.createElement("div");
    const id = "lg-" + (++uid), shape = () => tpl.shape || "rect";
    let filter = null, dispKey = "", lightKey = "", raf = 0, ro = null, maskURL = null, destroyed = false, ramped = false, overlay = "", pressed = false, hot = null;
    if (cfg.className) el.className += (el.className ? " " : "") + cfg.className;
    el.classList.add("liquid-glass");

    function sizeStyles() {                                // lebar/tinggi: angka -> px, string -> apa adanya, kosong -> template
      let W = cfg.width, H = cfg.height;
      if (cfg.template === "circle") { if (W === undefined) W = H; if (H === undefined) H = W; }
      if (W === undefined) W = tpl.width; if (H === undefined) H = tpl.height;
      if (W !== "auto") el.style.width = px(W); else el.style.removeProperty("width");
      if (H !== "auto") el.style.height = px(H); else el.style.removeProperty("height");
    }
    function radiusFor(w, h) {
      const r = cfg.radius !== "auto" && isNum(cfg.radius) ? cfg.radius : (typeof tpl.radius === "function" ? tpl.radius(w, h) : (tpl.radius !== undefined ? tpl.radius : Math.min(w, h) / 2));
      return clamp(r, 0, Math.min(w, h) / 2);
    }
    function dprScale(w, h) { return Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1.2e6 / Math.max(1, w * h))); }

    function style(w, h, r) {                              // [7] kedalaman: bayangan 3 lapis + garis tepi tajam, searah cahaya
      const t = cfg.thickness, s = cfg.shadow, ang = cfg.lightAngle * RAD, Lx = Math.sin(ang), Ly = -Math.cos(ang), ox = -Lx * t * 0.35, oy = -Ly * t * 0.35, sc = hex(cfg.shadowColor).join(","), e = cfg.edge;
      const sd = [];
      if (e > 0) sd.push(`inset ${-Lx}px ${-Ly}px 0 0 rgba(255,255,255,${Math.min(1, 0.6 * e)})`, `inset ${Lx}px ${Ly}px 0 0 rgba(255,255,255,${Math.min(1, 0.25 * e)})`, `inset 0 0 0 1px rgba(255,255,255,${Math.min(1, 0.1 * e)})`);
      if (s > 0 && t > 0) sd.push(
        `${ox * 0.15}px ${oy * 0.15 + 1}px ${Math.max(1, t * 0.15)}px rgba(${sc},${0.3 * s})`,
        `${ox}px ${oy}px ${t * 1.2}px ${-t * 0.1}px rgba(${sc},${0.28 * s})`,
        `${ox * 2.2}px ${oy * 2.2}px ${t * 3}px ${-t * 0.2}px rgba(${sc},${0.2 * s})`);
      const S = el.style;
      S.boxSizing = "border-box"; S.boxShadow = sd.join(",") || "none"; S.borderRadius = shape() === "ellipse" ? "50%" : r + "px";
      S.overflow = cfg.clip ? "hidden" : ""; S.backgroundRepeat = "no-repeat"; S.backgroundSize = "100% 100%";
    }
    function paintBg() { el.style.backgroundImage = overlay; }
    function materialize() {                               // lensing muncul bertahap (bukan fade-in)
      ramped = true; const t0 = performance.now(), T = cfg.materialize;
      const tick = now => {
        if (destroyed) return;
        const k = Math.min(1, (now - t0) / T), ease = 1 - (1 - k) ** 3;
        if (filter) filter.querySelectorAll("feDisplacementMap").forEach(n => n.setAttribute("scale", parseFloat(n.getAttribute("data-s")) * ease));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    function render() {
      raf = 0; if (destroyed) return;
      const w = el.offsetWidth, h = el.offsetHeight; if (!(w > 2 && h > 2)) return;
      const r = radiusFor(w, h), sc = dprScale(w, h), c = Object.assign({}, cfg, { bezel: clamp(cfg.bezel, 1, Math.min(w, h) / 2) });
      style(w, h, r);
      const dk = [w, h, r, shape(), c.bezel, c.ior, c.surface, c.refraction, c.slope, c.magnify, sc].join("|");
      const lk = [dk, c.thickness, c.absorb, c.tint, c.tintOpacity, c.specular, c.rim, c.glow, c.chrome, c.shadowColor, c.lightAngle.toFixed(0), c.tintMode, c.shadowColorMode].join("|");
      if (!supported) c.tintMode = c.shadowColorMode = "manual";
      if (lk !== lightKey) {
        const lm = computeLight(w, h, r, shape(), c, sc);
        overlay = `url("${toURL(lm)}")`; maskURL = lm.mask ? toURL({ data: lm.mask, cw: lm.cw, ch: lm.ch }) : null; lightKey = lk; paintBg();
      }
      let mapURL = null, S = 1;
      if (supported) {
        if (dk !== dispKey || !filter) { const m = computeDisp(w, h, r, shape(), c, sc); mapURL = toURL(m); S = m.S; dispKey = dk; }
        else mapURL = filter._map, S = filter._S;
        const key = [dk, c.blur, c.dispersion, c.saturate, c.brightness, c.aberration, c.adaptRadius, maskURL ? lk : ""].join("|");
        if (!filter || filter._key !== key) {
          if (filter) filter.remove();
          filter = buildFilter(id, w, h, mapURL, S, c, c.aberration > 0 ? toURL(computeCA(w, h, sc)) : null, maskURL); filter._map = mapURL; filter._S = S; filter._key = key; defsRoot().appendChild(filter);
        }
        el.style.webkitBackdropFilter = el.style.backdropFilter = `url(#${id})`;
        if (c.materialize > 0 && !ramped) materialize();
      } else {
        el.style.webkitBackdropFilter = el.style.backdropFilter = `blur(${Math.max(c.blur, c.fallbackBlur)}px) saturate(${c.saturate}) brightness(${c.brightness})`;
      }
    }
    const schedule = () => { if (!raf && !destroyed) raf = requestAnimationFrame(render); };

    /* cahaya mengikuti pointer / kemiringan perangkat */
    const setLight = ang => { if (ang !== Math.round(cfg.lightAngle)) { cfg.lightAngle = userSet.lightAngle = ang; schedule(); } };
    function onMove(e) {
      const b = el.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      if (Math.hypot(dx, dy) >= 1) setLight(Math.round(Math.atan2(dx, -dy) / RAD / 3) * 3);
    }
    function onTilt(e) { if (e.gamma != null && e.beta != null) setLight(Math.round(Math.atan2(e.gamma, 45 - e.beta) / RAD / 3) * 3); }
    function bindInteractive() {
      document.removeEventListener("pointermove", onMove); window.removeEventListener("deviceorientation", onTilt);
      if (cfg.interactive === "tilt") window.addEventListener("deviceorientation", onTilt);
      else if (cfg.interactive) document.addEventListener("pointermove", onMove, { passive: true });
    }

    /* sentuhan terpadu ala Apple: kilau putih mengikuti jari + tekan (pegas) + tarikan elastis (pegas 2D, membawa momentum lepasan).
       Satu loop rAF, hanya transform/opacity -> ringan, tanpa render ulang peta kaca. */
    const amt = () => cfg.press === true ? 0.06 : (+cfg.press || (cfg.elastic ? 0.04 : 0));
    const local = e => { const b = el.getBoundingClientRect(); return { x: (e.clientX - b.left) / (b.width || 1) * el.offsetWidth, y: (e.clientY - b.top) / (b.height || 1) * el.offsetHeight }; };
    let ex = 0, ey = 0, evx = 0, evy = 0, ps = 1, pv = 0, tsc = 1, grab = null, held = false, pid = null, running = false, aT = 0, mvT = 0;
    let fx = null, gl = null, gx = 0, gy = 0, tx = 0, ty = 0, gR = 60;
    function ensureFx() {
      if (!fx) {
        fx = document.createElement("div"); fx.className = "lg-fx"; fx.setAttribute("aria-hidden", "true");
        fx.style.cssText = "position:absolute;left:0;top:0;right:0;bottom:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1";
        gl = document.createElement("div");
        gl.style.cssText = "position:absolute;left:0;top:0;border-radius:50%;opacity:0;pointer-events:none;will-change:transform,opacity;background:radial-gradient(circle closest-side,rgba(255,255,255,.62),rgba(255,255,255,.28) 42%,rgba(255,255,255,0))";
        fx.appendChild(gl);
      }
      if (fx.parentNode !== el) el.insertBefore(fx, el.firstChild);
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
    }
    function paintT() {                                    // transformasi akhir = tarikan (stretch + squash) x skala tekan
      let M = null;
      if (grab && grab.u && (ex || ey)) {
        const ux = grab.u[0], uy = grab.u[1], H = Math.abs(ux) * grab.hw + Math.abs(uy) * grab.hh, L = Math.max(H, grab.x * ux + grab.y * uy + H);
        let x = ex, y = ey; const along = x * ux + y * uy;
        if (along < -0.6 * L) { const k = -0.6 * L / along; x *= k; y *= k; }            // jangan sampai terbalik
        const a = 1 + x * ux / L, b = y * ux / L, c = x * uy / L, d = 1 + y * uy / L, e = x * H / L, f = y * H / L;   // sisi seberang tertambat
        const sf = Math.max(0.4, 1 + (x * ux + y * uy) / L), q = Math.pow(sf, -cfg.elasticSquash) - 1;               // meregang -> menipis di sisi tegak lurus
        const q11 = 1 + q * uy * uy, q12 = -q * ux * uy, q22 = 1 + q * ux * ux;
        M = [q11 * a + q12 * b, q12 * a + q22 * b, q11 * c + q12 * d, q12 * c + q22 * d, q11 * e + q12 * f, q12 * e + q22 * f];
      }
      if (M) { for (let i = 0; i < 6; i++) M[i] *= ps; el.style.transform = "matrix(" + M.join(",") + ")"; }
      else el.style.transform = Math.abs(ps - 1) < 5e-4 ? "" : "scale(" + ps + ")";
    }
    function kick() { if (!running) { running = true; aT = performance.now(); requestAnimationFrame(anim); } }
    function anim(now) {
      if (destroyed) { running = false; return; }
      const dt = Math.min(0.034, Math.max(0.001, (now - aT) / 1000)); aT = now;
      const n = Math.ceil(dt / 0.006), h = dt / n, al = 4.6 / Math.max(0.1, cfg.elasticSettle), wd = 2 * Math.PI * cfg.elasticBounce, K = wd * wd + al * al, C = 2 * al;
      for (let i = 0; i < n; i++) {
        if (!held) { evx += (-K * ex - C * evx) * h; evy += (-K * ey - C * evy) * h; ex += evx * h; ey += evy * h; }   // pegas teredam 2D
        pv += (-380 * (ps - tsc) - 21 * pv) * h; ps += pv * h;                                                          // pegas skala tekan (sedikit overshoot)
      }
      const gk = 1 - Math.exp(-dt / 0.045); gx += (tx - gx) * gk; gy += (ty - gy) * gk;                                  // kilau mengikuti jari dengan sedikit tertinggal
      if (gl) gl.style.transform = "translate3d(" + (gx - gR) + "px," + (gy - gR) + "px,0)";
      paintT();
      if (!held && Math.hypot(ex, ey) < 0.04 && Math.hypot(evx, evy) < 0.5 && Math.abs(ps - tsc) < 4e-4 && Math.abs(pv) < 0.02 && Math.hypot(tx - gx, ty - gy) < 0.5) {
        ex = ey = evx = evy = 0; ps = tsc; paintT(); running = false; return;
      }
      requestAnimationFrame(anim);
    }
    function pDown(e) {
      if (e.button > 0 || held) return;
      held = true; pid = e.pointerId; tsc = 1 + amt(); mvT = 0; evx = evy = 0;
      const p = local(e);
      if (cfg.touchGlow > 0) {
        ensureFx(); gR = clamp(Math.min(el.offsetWidth, el.offsetHeight) * 0.9, 36, 150);
        gl.style.width = gl.style.height = gR * 2 + "px"; gx = tx = p.x; gy = ty = p.y;
        gl.style.transform = "translate3d(" + (gx - gR) + "px," + (gy - gR) + "px,0)";
        gl.style.transition = "opacity .1s ease-out"; gl.style.opacity = clamp(cfg.touchGlow, 0, 1);
      }
      if (cfg.elastic) {
        const hw = el.offsetWidth / 2, hh = el.offsetHeight / 2, x = clamp(p.x - hw, -hw, hw), y = clamp(p.y - hh, -hh, hh);
        // Sumbu deformasi ditentukan oleh arah gerakan jari, bukan posisi sentuhan awal.
        grab = { x, y, hw, hh, u: null, px0: e.clientX - ex, py0: e.clientY - ey };
      }
      window.addEventListener("pointermove", pMove); window.addEventListener("pointerup", pUp); window.addEventListener("pointercancel", pUp);
      kick();
    }
    function pMove(e) {
      if (e.pointerId !== pid) return;
      const p = local(e); tx = p.x; ty = p.y;
      if (!(cfg.elastic && grab)) return;
      let dx = e.clientX - grab.px0, dy = e.clientY - grab.py0;
      const k = cfg.elasticOffCenter, ox = grab.x / grab.hw, oy = grab.y / grab.hh, ax = Math.abs(dx), ay = Math.abs(dy);
      if (ay >= ax) dx += ox * k * ay; else dy += oy * k * ax;                           // posisi pegang meleset dari tengah -> komponen menyamping
      const len = Math.hypot(dx, dy), max = cfg.elasticMax;
      if (len > 0) { const f = max * Math.tanh(len / max) / len; dx *= f; dy *= f; }     // makin jauh makin berat
      // Perbarui sumbu pada setiap gerakan agar tarikan dapat berbelok bebas mengikuti jari.
      // Gunakan arah perpindahan mentah (sebelum pembatasan elastis) agar orientasi tetap akurat.
      const directionLen = Math.hypot(e.clientX - grab.px0, e.clientY - grab.py0);
      if (directionLen > 3) grab.u = [(e.clientX - grab.px0) / directionLen, (e.clientY - grab.py0) / directionLen];
      const now = performance.now(), dt = Math.max(0.004, (now - (mvT || now - 16)) / 1000);
      evx = 0.5 * evx + 0.5 * (dx - ex) / dt; evy = 0.5 * evy + 0.5 * (dy - ey) / dt; mvT = now;
      ex = dx; ey = dy;
    }
    function pUp(e) {
      if (e && e.pointerId !== pid) return;
      held = false; pid = null; tsc = 1;
      if (performance.now() - mvT > 90) evx = evy = 0;                                    // berhenti dulu sebelum lepas: tanpa momentum
      else { const v = Math.hypot(evx, evy), m = 1800; if (v > m) { evx *= m / v; evy *= m / v; } evx *= 0.7; evy *= 0.7; }
      if (gl) { gl.style.transition = "opacity .55s ease-out"; gl.style.opacity = 0; }
      window.removeEventListener("pointermove", pMove); window.removeEventListener("pointerup", pUp); window.removeEventListener("pointercancel", pUp);
      kick();
    }
    function bindPointer() {
      el.removeEventListener("pointerdown", pDown);
      if (cfg.elastic || amt() > 0 || cfg.touchGlow > 0) el.addEventListener("pointerdown", pDown);
      if (!cfg.elastic) grab = null;
      el.style.touchAction = cfg.elastic ? "none" : ""; el.style.userSelect = el.style.webkitUserSelect = cfg.elastic ? "none" : "";
    }
    const onScheme = () => { cfg = resolve(); dispKey = lightKey = ""; schedule(); };
    if (mq && mq.addEventListener) mq.addEventListener("change", onScheme);

    sizeStyles(); bindInteractive(); bindPointer();
    if (cfg.content != null) { if (typeof cfg.content === "string") el.innerHTML = cfg.content; else el.appendChild(cfg.content); }
    if (!cfg.element) { const p = typeof cfg.parent === "string" ? document.querySelector(cfg.parent) : cfg.parent; if (p) p.appendChild(el); }
    if (window.ResizeObserver) { ro = new ResizeObserver(schedule); ro.observe(el); }
    window.addEventListener("resize", schedule);
    schedule();

    return {
      el, get config() { return Object.assign({}, cfg); },
      supported,
      set(patch) {
        Object.assign(userSet, patch); cfg = resolve();
        if ("template" in patch) tpl = templates[cfg.template] || templates.custom;
        if ("width" in patch || "height" in patch || "template" in patch) sizeStyles();
        bindInteractive(); bindPointer(); dispKey = lightKey = ""; schedule(); return this;
      },
      resize(w, h) { return this.set({ width: w, height: h }); },
      refresh() { dispKey = lightKey = ""; schedule(); return this; },
      destroy() {
        destroyed = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); window.removeEventListener("resize", schedule);
        document.removeEventListener("pointermove", onMove); window.removeEventListener("deviceorientation", onTilt);
        el.removeEventListener("pointerdown", pDown); window.removeEventListener("pointermove", pMove); window.removeEventListener("pointerup", pUp); window.removeEventListener("pointercancel", pUp); if (fx) fx.remove(); el.style.touchAction = el.style.userSelect = ""; if (mq && mq.removeEventListener) mq.removeEventListener("change", onScheme);
        if (filter) filter.remove();
        ["backdropFilter", "webkitBackdropFilter", "backgroundImage", "boxShadow", "transform", "transition"].forEach(k => el.style[k] = ""); el.classList.remove("liquid-glass");
        if (!cfg.element && el.parentNode) el.parentNode.removeChild(el);
      }
    };
  }

  return {
    create, createLiquidGlass: create, templates, defaults, supported, presets: { variant: VARIANT, appearance: APPEAR },
    setDefaults(p) { return Object.assign(defaults, p); },
    _compute: { computeDisp, computeLight }                // untuk pengujian
  };
});
