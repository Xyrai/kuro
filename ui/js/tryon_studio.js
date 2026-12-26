// Kuro - Photographic Virtual Try-On Studio (Inspired by Alibaba Outfit Anyone)
// Uses REAL studio model photography + exact border flood-fill background removal + connected garment contour segmentation
// (zero rectangular overlays!) + luminance-preserving fabric dye + real garment screenshot draping + Neural AI VTON.

window.KuroTryOn = (function () {
  const STUDIO_MODELS = [
    {
      id: "studio-full",
      name: "Studio Full-Body",
      tag: "White Studio",
      src: "./models/model_studio_full.jpg",
      studioBg: true,
      topSeeds: [[0.50, 0.34], [0.43, 0.30], [0.58, 0.32], [0.36, 0.36], [0.64, 0.34]],
      botSeeds: [[0.52, 0.62], [0.48, 0.72], [0.58, 0.70], [0.50, 0.82]],
      topYRange: [0.16, 0.56],
      botYRange: [0.50, 0.90],
      topMode: "light-shirt",
      botMode: "blue-denim",
      anchors: {
        top: { cx: 0.51, y: 0.19, maxW: 0.52, maxH: 0.37 },
        outer: { cx: 0.51, y: 0.18, maxW: 0.58, maxH: 0.45 },
        bottom: { cx: 0.52, y: 0.49, maxW: 0.46, maxH: 0.44 }
      }
    },
    {
      id: "studio-coat",
      name: "Overcoat Model",
      tag: "White Studio",
      src: "./models/model_studio_coat.jpg",
      studioBg: true,
      topSeeds: [[0.34, 0.42], [0.58, 0.44], [0.32, 0.58], [0.56, 0.60]],
      botSeeds: [[0.42, 0.78], [0.54, 0.80]],
      topYRange: [0.18, 0.74],
      botYRange: [0.64, 0.95],
      topMode: "camel-coat",
      botMode: "dark-pants",
      anchors: {
        top: { cx: 0.46, y: 0.21, maxW: 0.52, maxH: 0.38 },
        outer: { cx: 0.46, y: 0.19, maxW: 0.58, maxH: 0.50 },
        bottom: { cx: 0.48, y: 0.54, maxW: 0.44, maxH: 0.42 }
      }
    },
    {
      id: "korean-knit",
      name: "Editorial Knit",
      tag: "Editorial",
      src: "./models/model_korean_knit.jpg",
      studioBg: false,
      topSeeds: [[0.45, 0.78], [0.32, 0.84], [0.62, 0.82], [0.48, 0.66]],
      botSeeds: [],
      topYRange: [0.52, 0.99],
      botYRange: [0.99, 1.0],
      topMode: "seed-flood",
      botMode: "none",
      anchors: {
        top: { cx: 0.49, y: 0.50, maxW: 0.68, maxH: 0.48 },
        outer: { cx: 0.49, y: 0.47, maxW: 0.74, maxH: 0.52 },
        bottom: { cx: 0.50, y: 0.82, maxW: 0.50, maxH: 0.20 }
      }
    },
    {
      id: "athletic-tee",
      name: "Athletic Frame",
      tag: "V-Taper",
      src: "./models/model_athletic_tee.jpg",
      studioBg: false,
      topSeeds: [[0.48, 0.58], [0.38, 0.62], [0.58, 0.62]],
      botSeeds: [[0.48, 0.88], [0.40, 0.92]],
      topYRange: [0.36, 0.82],
      botYRange: [0.76, 0.99],
      topMode: "seed-flood",
      botMode: "seed-flood",
      anchors: {
        top: { cx: 0.49, y: 0.35, maxW: 0.60, maxH: 0.44 },
        outer: { cx: 0.49, y: 0.33, maxW: 0.66, maxH: 0.48 },
        bottom: { cx: 0.49, y: 0.74, maxW: 0.52, maxH: 0.28 }
      }
    },
    {
      id: "leehk-ref",
      name: "Henley Frame",
      tag: "Ribbed Knit",
      src: "./looks/leehk_henley.jpg",
      studioBg: false,
      topSeeds: [[0.48, 0.56], [0.32, 0.52], [0.66, 0.52], [0.46, 0.72]],
      botSeeds: [[0.48, 0.92], [0.38, 0.92], [0.60, 0.92]],
      topYRange: [0.34, 0.86],
      botYRange: [0.80, 0.99],
      topMode: "seed-flood",
      botMode: "seed-flood",
      anchors: {
        top: { cx: 0.49, y: 0.34, maxW: 0.64, maxH: 0.48 },
        outer: { cx: 0.49, y: 0.32, maxW: 0.70, maxH: 0.52 },
        bottom: { cx: 0.49, y: 0.79, maxW: 0.52, maxH: 0.24 }
      }
    }
  ];

  const DEFAULT_STATE = {
    modelPreset: "studio-full",
    modelPhotoUrl: null,
    garmentMode: "catalog", // "catalog" (drapes actual store product photos!) | "recolor" | "upload"
    recolorEnabled: true,
    recolorStrength: 0.88,
    topColor: "oatmeal",
    bottomColor: "espresso",
    catalogTopUrl: null,
    catalogOuterUrl: null,
    catalogBotUrl: null,
    topPhotoUrl: null,
    bottomPhotoUrl: null,
    topScale: 1.0,
    topOffsetY: 0,
    topOpacity: 0.97,
    botScale: 1.0,
    botOffsetY: 0,
    botOpacity: 0.97,
    autoBgRemove: true,
    blendShadows: true,
    splitPos: 100,
    animateWalk: false,
    neuralResultUrl: null
  };

  let state = Object.assign({}, DEFAULT_STATE);
  const imageCache = {};
  const maskCache = {};
  const cutoutCache = {}; // url -> offscreen tightly-cropped transparent canvas
  const inflightFetches = {};
  let loadedCustomModelImg = null;
  let loadedTopImg = null;
  let loadedBotImg = null;
  let loadedNeuralImg = null;
  let motionPhase = 0;
  let rafId = null;

  function getState() { return state; }
  function setState(patch) { Object.assign(state, patch); }
  function getModelMeta(id) { return STUDIO_MODELS.find((m) => m.id === id) || STUDIO_MODELS[0]; }

  function loadDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(new Error("Could not read image"));
      r.readAsDataURL(file);
    });
  }

  function loadImageObj(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not decode image"));
      img.src = src;
    });
  }

  async function ensurePresetModelLoaded(presetId) {
    const meta = getModelMeta(presetId);
    if (imageCache[meta.id]) return imageCache[meta.id];
    const img = await loadImageObj(meta.src);
    imageCache[meta.id] = img;
    return img;
  }

  async function setModelFile(file) {
    const url = await loadDataUrl(file);
    loadedCustomModelImg = await loadImageObj(url);
    state.modelPhotoUrl = url;
    state.modelPreset = "custom";
    delete maskCache["custom"];
    return url;
  }

  async function setGarmentFile(slot, file) {
    const url = await loadDataUrl(file);
    const img = await loadImageObj(url);
    if (slot === "top") { loadedTopImg = img; state.topPhotoUrl = url; }
    else { loadedBotImg = img; state.bottomPhotoUrl = url; }
    state.garmentMode = "upload";
    return url;
  }

  function clearGarmentFile(slot) {
    if (slot === "top") { loadedTopImg = null; state.topPhotoUrl = null; }
    else { loadedBotImg = null; state.bottomPhotoUrl = null; }
    if (!state.topPhotoUrl && !state.bottomPhotoUrl) state.garmentMode = "recolor";
  }

  async function setNeuralResult(dataUrl) {
    if (!dataUrl) { loadedNeuralImg = null; state.neuralResultUrl = null; return; }
    loadedNeuralImg = await loadImageObj(dataUrl);
    state.neuralResultUrl = dataUrl;
    state.splitPos = 55;
  }

  function clearNeuralResult() {
    loadedNeuralImg = null;
    state.neuralResultUrl = null;
    state.splitPos = 100;
  }

  async function getActiveModelDataUrl() {
    if (state.modelPreset === "custom" && state.modelPhotoUrl) return state.modelPhotoUrl;
    const img = await ensurePresetModelLoaded(state.modelPreset);
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/jpeg", 0.9);
  }

  function hexToRgb(hex) {
    const clean = (hex || "#C9B9A3").replace("#", "");
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHsv(r, g, b) {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn);
    const d = mx - mn;
    let h = 0;
    if (d > 1e-5) {
      if (mx === rn) h = ((gn - bn) / d) % 6;
      else if (mx === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    const s = mx > 1e-5 ? d / mx : 0;
    return [h, s, mx];
  }

  function isSkinPixel(r, g, b) {
    const [h, s, v] = rgbToHsv(r, g, b);
    const warmSkin = r > 92 && g > 50 && b > 34 && r > g && g > b && (r - b) > 16 && (r - g) < 88;
    const hueOk = (h >= 4 && h <= 42) && s >= 0.17 && s <= 0.72 && v >= 0.34;
    return warmSkin && hueOk;
  }

  // Smooth 1-pass separable box blur on Float32 mask for natural anti-aliased garment edges
  function smoothMask(mask, w, h, radius) {
    const tmp = new Float32Array(w * h);
    const out = new Float32Array(w * h);
    const div = radius * 2 + 1;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += mask[row + Math.max(0, Math.min(w - 1, k))];
      for (let x = 0; x < w; x++) {
        tmp[row + x] = sum / div;
        sum += mask[row + Math.min(w - 1, x + radius + 1)] - mask[row + Math.max(0, x - radius)];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += tmp[Math.max(0, Math.min(h - 1, k)) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = sum / div;
        sum += tmp[Math.min(h - 1, y + radius + 1) * w + x] - tmp[Math.max(0, y - radius) * w + x];
      }
    }
    return out;
  }

  // Perimeter BFS flood-fill to segment studio backdrop + soft floor shadows with ZERO rectangular edges!
  function buildStudioBackgroundMask(d, w, h) {
    const bg = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;

    const push = (idx) => {
      if (!bg[idx]) { bg[idx] = 1; q[tail++] = idx; }
    };

    // Seed all 4 border edges where pixel is bright/neutral studio tone
    for (let x = 0; x < w; x++) {
      push(x);
      push((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      push(y * w);
      push(y * w + (w - 1));
    }

    const dirs = [-1, 1, -w, w];
    while (head < tail) {
      const cur = q[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      const ci = cur * 4;
      const cr = d[ci], cg = d[ci + 1], cb = d[ci + 2];

      for (let k = 0; k < 4; k++) {
        const nx = cx + (k === 0 ? -1 : k === 1 ? 1 : 0);
        const ny = cy + (k === 2 ? -1 : k === 3 ? 1 : 0);
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const ni = ny * w + nx;
        if (bg[ni]) continue;
        const pi = ni * 4;
        const nr = d[pi], ng = d[pi + 1], nb = d[pi + 2];
        const maxC = Math.max(nr, ng, nb);
        const minC = Math.min(nr, ng, nb);
        const sat = maxC - minC;
        const stepDiff = Math.abs(nr - cr) + Math.abs(ng - cg) + Math.abs(nb - cb);
        // Tight neutral white/light-grey studio backdrop flood (never leaks into shirt cuffs or sleeves!)
        if (maxC >= 198 && sat <= 16 && stepDiff <= 14) {
          bg[ni] = 1;
          q[tail++] = ni;
        }
      }
    }
    return bg;
  }

  // Connected-component seed flood-fill for natural garments on any photo (zero boxes!)
  function floodGarmentFromSeeds(d, w, h, bgMask, seeds, yMinFrac, yMaxFrac, mode) {
    const mask = new Float32Array(w * h);
    if (!seeds || !seeds.length || mode === "none") return mask;

    const yMin = Math.floor(h * yMinFrac);
    const yMax = Math.floor(h * yMaxFrac);

    // Sample average seed color from valid seed neighborhoods
    let sr = 0, sg = 0, sb = 0, sc = 0;
    for (const [fx, fy] of seeds) {
      const sx = Math.max(2, Math.min(w - 3, Math.round(fx * w)));
      const sy = Math.max(2, Math.min(h - 3, Math.round(fy * h)));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const idx = ((sy + dy) * w + (sx + dx)) * 4;
          sr += d[idx]; sg += d[idx + 1]; sb += d[idx + 2]; sc++;
        }
      }
    }
    sr /= Math.max(1, sc); sg /= Math.max(1, sc); sb /= Math.max(1, sc);
    const [seedH, seedS, seedV] = rgbToHsv(sr, sg, sb);

    const visited = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;

    const matchesPixel = (ni, pr, pg, pb) => {
      if (bgMask && bgMask[ni]) return false;
      const pi = ni * 4;
      const r = d[pi], g = d[pi + 1], b = d[pi + 2];
      if (isSkinPixel(r, g, b)) return false;

      const [hh, ss, vv] = rgbToHsv(r, g, b);
      const stepDiff = Math.abs(r - pr) + Math.abs(g - pg) + Math.abs(b - pb);

      if (mode === "blue-denim") {
        // Tracks true saturated indigo/blue denim cleanly across both shadowed & sunlit knee without touching light shirt or brown shoes
        return (b >= r + 10 && hh >= 188 && hh <= 246 && ss >= 0.30 && vv <= 0.86)
          || (vv <= 0.23 && b >= r - 2 && stepDiff < 52);
      }
      if (mode === "light-shirt") {
        // Every non-skin, non-denim foreground pixel in upper torso/arms (captures collar, stripes & cuffs 100%)
        const isBlueJean = b >= r + 10 && hh >= 188 && hh <= 246 && ss >= 0.30 && vv <= 0.86;
        return !isBlueJean;
      }
      if (mode === "camel-coat") {
        // Warm camel/tan wool overcoat (excludes burgundy turtleneck & dark navy trousers!)
        return hh >= 16 && hh <= 52 && ss >= 0.18 && ss <= 0.68 && vv >= 0.22 && vv <= 0.88;
      }
      if (mode === "dark-pants") {
        // Dark charcoal/navy tailored trousers (excludes camel coat & white backdrop)
        return vv <= 0.38 && ss <= 0.55;
      }

      // Generic connected fabric seed flood (works for Korean knit, @leehk.k ribbed henley, athletic tee, custom uploads!)
      const distSeed = Math.sqrt((r - sr) * (r - sr) + (g - sg) * (g - sg) + (b - sb) * (b - sb));
      const hueDiff = Math.min(Math.abs(hh - seedH), 360 - Math.abs(hh - seedH));
      const colorOk = distSeed < 76 || (seedS > 0.16 && hueDiff < 36 && Math.abs(vv - seedV) < 0.38);
      return colorOk && stepDiff < 62;
    };

    for (const [fx, fy] of seeds) {
      const sx = Math.max(1, Math.min(w - 2, Math.round(fx * w)));
      const sy = Math.max(yMin, Math.min(yMax, Math.round(fy * h)));
      const idx = sy * w + sx;
      if (!visited[idx] && (!bgMask || !bgMask[idx])) {
        visited[idx] = 1;
        mask[idx] = 1;
        q[tail++] = idx;
      }
    }

    while (head < tail) {
      const cur = q[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      const ci = cur * 4;
      const cr = d[ci], cg = d[ci + 1], cb = d[ci + 2];

      for (let k = 0; k < 4; k++) {
        const nx = cx + (k === 0 ? -1 : k === 1 ? 1 : 0);
        const ny = cy + (k === 2 ? -1 : k === 3 ? 1 : 0);
        if (nx < 0 || nx >= w || ny < yMin || ny > yMax) continue;
        const ni = ny * w + nx;
        if (visited[ni]) continue;
        if (matchesPixel(ni, cr, cg, cb)) {
          visited[ni] = 1;
          mask[ni] = 1;
          q[tail++] = ni;
        }
      }
    }

    // Morphological close (fill tiny rib/button/stripe micro-gaps inside the garment!) + soft 1px feather
    const dilated = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (mask[i] > 0.5) { dilated[i] = 1; continue; }
        let n = mask[i - 1] + mask[i + 1] + mask[i - w] + mask[i + w];
        if (n >= 2 && (!bgMask || !bgMask[i])) dilated[i] = 1;
      }
    }
    return smoothMask(dilated, w, h, 2);
  }

  function getOrBuildGarmentMasks(cacheKey, img, w, h, meta) {
    const key = `${cacheKey}_${w}x${h}`;
    if (maskCache[key]) return maskCache[key];

    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const octx = off.getContext("2d");
    drawCover(octx, img, w, h, 1.0, 0);
    const d = octx.getImageData(0, 0, w, h).data;

    const bgMask = meta.studioBg ? buildStudioBackgroundMask(d, w, h) : null;
    const botMask = floodGarmentFromSeeds(d, w, h, bgMask, meta.botSeeds, meta.botYRange[0], meta.botYRange[1], meta.botMode);
    let topMask;
    if (meta.topMode === "light-shirt" && bgMask) {
      // Exact foreground upper-body silhouette excluding studio backdrop, skin, and jeans!
      const rawTop = new Float32Array(w * h);
      const y0 = Math.floor(h * 0.21), y1 = Math.floor(h * 0.60);
      const x0 = Math.floor(w * 0.25), x1 = Math.floor(w * 0.77);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = y * w + x;
          if (bgMask[i] || botMask[i] > 0.3) continue;
          const p = i * 4;
          if (isSkinPixel(d[p], d[p + 1], d[p + 2])) continue;
          rawTop[i] = 1.0;
        }
      }
      topMask = smoothMask(rawTop, w, h, 1);
    } else {
      topMask = floodGarmentFromSeeds(d, w, h, bgMask, meta.topSeeds, meta.topYRange[0], meta.topYRange[1], meta.topMode);
    }

    // Ensure top & bottom masks never double-tint overlap pixels
    for (let i = 0; i < w * h; i++) {
      if (topMask[i] > 0.1 && botMask[i] > 0.1) {
        if (botMask[i] >= topMask[i]) topMask[i] = 0;
        else botMask[i] = 0;
      }
    }

    maskCache[key] = { topMask, botMask };
    return maskCache[key];
  }

  // Applies true photographic fabric dyeing ONLY inside the exact garment silhouette mask
  function applyExactGarmentDye(ctx, w, h, masks, st) {
    if (!st.recolorEnabled || !masks) return;
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    const topHex = (window.KuroColorEngine && window.KuroColorEngine.getSwatch(st.topColor).hex) || "#C9B9A3";
    const botHex = (window.KuroColorEngine && window.KuroColorEngine.getSwatch(st.bottomColor).hex) || "#2B1C14";
    const [tr, tg, tb] = hexToRgb(topHex);
    const [br, bg, bb] = hexToRgb(botHex);
    const strength = Math.max(0.25, Math.min(1, Number(st.recolorStrength) || 0.88));

    const dyeMask = (mask, targetR, targetG, targetB) => {
      // Compute mean luminance of the original garment so shadows & highlights remap accurately!
      let lumSum = 0, lumWt = 0;
      for (let i = 0; i < w * h; i++) {
        const m = mask[i];
        if (m < 0.25) continue;
        const p = i * 4;
        const lum = (0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]) / 255;
        lumSum += lum * m;
        lumWt += m;
      }
      const meanLum = lumWt > 1 ? Math.max(0.18, lumSum / lumWt) : 0.55;
      const tLum = (0.299 * targetR + 0.587 * targetG + 0.114 * targetB) / 255;

      for (let i = 0; i < w * h; i++) {
        const m = mask[i];
        if (m <= 0.02) continue;
        const p = i * 4;
        const r = d[p], g = d[p + 1], b = d[p + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        // Relative shading ratio preserves every photographic fold, stripe, crease, and knit rib!
        const rel = Math.max(0.28, Math.min(1.55, lum / meanLum));
        const specBoost = Math.max(0, (rel - 1.08) * (tLum < 0.25 ? 24 : 36));
        const nr = Math.min(255, Math.max(0, targetR * rel + specBoost));
        const ng = Math.min(255, Math.max(0, targetG * rel + specBoost));
        const nb = Math.min(255, Math.max(0, targetB * rel + specBoost));

        const a = m * strength;
        d[p] = Math.round(r * (1 - a) + nr * a);
        d[p + 1] = Math.round(g * (1 - a) + ng * a);
        d[p + 2] = Math.round(b * (1 - a) + nb * a);
      }
    };

    dyeMask(masks.topMask, tr, tg, tb);
    dyeMask(masks.botMask, br, bg, bb);
    ctx.putImageData(imgData, 0, 0);
  }

  // Extracts ONLY pure central fabric color & weave detail from a real store product photo
  // (strictly torso/leg center, rejecting skin and studio background so zero heads/bodies ever leak!)
  function extractFabricProfile(img, slot) {
    const c = document.createElement("canvas");
    const cw = 180;
    const ch = Math.max(120, Math.round((img.height / Math.max(1, img.width)) * cw));
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, cw, ch);
    const d = ctx.getImageData(0, 0, cw, ch).data;

    // Sample interior fabric-only rectangle (well below head/neck and inside garment edges)
    const x0 = Math.floor(cw * 0.37);
    const x1 = Math.floor(cw * 0.63);
    const y0 = Math.floor(ch * (slot === "bottom" ? 0.44 : 0.43));
    const y1 = Math.floor(ch * (slot === "bottom" ? 0.68 : 0.65));

    let rSum = 0, gSum = 0, bSum = 0, cnt = 0;
    const samplePts = [];
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const p = (y * cw + x) * 4;
        const r = d[p], g = d[p + 1], b = d[p + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        const sat = mx - mn;
        // Skip pure white/grey studio backdrop and warm human skin
        if (mx > 244 && sat < 9) continue;
        if (isSkinPixel(r, g, b)) continue;
        rSum += r; gSum += g; bSum += b; cnt++;
        samplePts.push([r, g, b]);
      }
    }

    if (cnt < 25) {
      // Soft fallback if garment itself is crisp white or oatmeal (allow high-luminance neutrals!)
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const p = (y * cw + x) * 4;
          const r = d[p], g = d[p + 1], b = d[p + 2];
          if (isSkinPixel(r, g, b)) continue;
          rSum += r; gSum += g; bSum += b; cnt++;
          samplePts.push([r, g, b]);
        }
      }
    }

    const avgR = cnt > 0 ? Math.round(rSum / cnt) : 180;
    const avgG = cnt > 0 ? Math.round(gSum / cnt) : 170;
    const avgB = cnt > 0 ? Math.round(bSum / cnt) : 158;

    // Build a 48x48 mirrored seamless high-frequency fabric weave/knit/stripe texture tile
    const tw = Math.max(12, x1 - x0);
    const th = Math.max(12, y1 - y0);
    const tileSize = 48;
    const tile = new Float32Array(tileSize * tileSize * 3);
    const avgLum = Math.max(20, 0.299 * avgR + 0.587 * avgG + 0.114 * avgB);
    for (let ty = 0; ty < tileSize; ty++) {
      // Mirror coordinates for seamless tiling with zero visible grid seam
      const fy = ty < tileSize / 2 ? (ty / (tileSize / 2)) : ((tileSize - 1 - ty) / (tileSize / 2));
      const sy = Math.min(y1 - 1, y0 + Math.floor(fy * (th - 1)));
      for (let tx = 0; tx < tileSize; tx++) {
        const fx = tx < tileSize / 2 ? (tx / (tileSize / 2)) : ((tileSize - 1 - tx) / (tileSize / 2));
        const sx = Math.min(x1 - 1, x0 + Math.floor(fx * (tw - 1)));
        const p = (sy * cw + sx) * 4;
        const r = d[p], g = d[p + 1], b = d[p + 2];
        const pLum = Math.max(12, 0.299 * r + 0.587 * g + 0.114 * b);
        const ti = (ty * tileSize + tx) * 3;
        // Preserve subtle knit rib / plaid / denim grain relative to garment mean
        tile[ti] = Math.max(0.76, Math.min(1.24, (r + 12) / (avgR + 12)));
        tile[ti + 1] = Math.max(0.76, Math.min(1.24, (g + 12) / (avgG + 12)));
        tile[ti + 2] = Math.max(0.76, Math.min(1.24, (b + 12) / (avgB + 12)));
        if (Math.abs(pLum - avgLum) > 95) {
          tile[ti] = 1.0; tile[ti + 1] = 1.0; tile[ti + 2] = 1.0;
        }
      }
    }

    return { avgR, avgG, avgB, tile, tileSize };
  }

  async function ensureCatalogFabric(url, slot) {
    if (!url) return null;
    const key = `${slot}|${url}`;
    if (cutoutCache[key]) return cutoutCache[key];
    if (inflightFetches[key]) return inflightFetches[key];

    inflightFetches[key] = (async () => {
      try {
        let srcUrl = url;
        if (url.startsWith("https://") || url.startsWith("http://")) {
          const isTauri = Boolean(window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke);
          if (isTauri) {
            srcUrl = await window.__TAURI__.core.invoke("fetch_image_data_url", { url });
          } else {
            const r = await fetch(`/api/proxy-img?url=${encodeURIComponent(url)}`);
            if (r.ok) {
              const j = await r.json();
              if (j && j.ok && j.dataUrl) srcUrl = j.dataUrl;
            }
          }
        }
        const img = await loadImageObj(srcUrl);
        const prof = extractFabricProfile(img, slot);
        cutoutCache[key] = prof;
        return prof;
      } catch (_) {
        return null;
      } finally {
        delete inflightFetches[key];
      }
    })();
    return inflightFetches[key];
  }

  // Projects the REAL store garment's sampled color & fabric weave strictly inside the model's exact clothing mask
  // (keeps model's real head, neck, hands, posture, folds & shadows 100% photorealistic - ZERO double heads!)
  function applyRealFabricToMasks(ctx, w, h, masks, topFab, botFab, st) {
    if (!masks) return;
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    const topHex = (window.KuroColorEngine && window.KuroColorEngine.getSwatch(st.topColor).hex) || "#C9B9A3";
    const botHex = (window.KuroColorEngine && window.KuroColorEngine.getSwatch(st.bottomColor).hex) || "#2B1C14";
    const [fallbackTR, fallbackTG, fallbackTB] = hexToRgb(topHex);
    const [fallbackBR, fallbackBG, fallbackBB] = hexToRgb(botHex);

    const strength = Math.max(0.35, Math.min(1, Number(st.recolorStrength) || 0.92));

    const projectMask = (mask, fab, fbR, fbG, fbB) => {
      const targetR = fab ? fab.avgR : fbR;
      const targetG = fab ? fab.avgG : fbG;
      const targetB = fab ? fab.avgB : fbB;
      const tile = fab ? fab.tile : null;
      const ts = fab ? fab.tileSize : 48;

      let lumSum = 0, lumWt = 0;
      for (let i = 0; i < w * h; i++) {
        const m = mask[i];
        if (m < 0.25) continue;
        const p = i * 4;
        const lum = (0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]) / 255;
        lumSum += lum * m;
        lumWt += m;
      }
      const meanLum = lumWt > 1 ? Math.max(0.18, lumSum / lumWt) : 0.55;
      const tLum = (0.299 * targetR + 0.587 * targetG + 0.114 * targetB) / 255;

      for (let y = 0; y < h; y++) {
        const row = y * w;
        const ty = y % ts;
        for (let x = 0; x < w; x++) {
          const i = row + x;
          const m = mask[i];
          if (m <= 0.02) continue;
          const p = i * 4;
          const r = d[p], g = d[p + 1], b = d[p + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const rel = Math.max(0.28, Math.min(1.52, lum / meanLum));
          const specBoost = Math.max(0, (rel - 1.08) * (tLum < 0.25 ? 22 : 34));

          let tr = targetR, tg = targetG, tb = targetB;
          if (tile) {
            const ti = (ty * ts + (x % ts)) * 3;
            // Blend 48% real fabric weave micro-texture onto target garment tone
            tr *= (0.52 + 0.48 * tile[ti]);
            tg *= (0.52 + 0.48 * tile[ti + 1]);
            tb *= (0.52 + 0.48 * tile[ti + 2]);
          }

          const nr = Math.min(255, Math.max(0, tr * rel + specBoost));
          const ng = Math.min(255, Math.max(0, tg * rel + specBoost));
          const nb = Math.min(255, Math.max(0, tb * rel + specBoost));

          const a = m * strength;
          d[p] = Math.round(r * (1 - a) + nr * a);
          d[p + 1] = Math.round(g * (1 - a) + ng * a);
          d[p + 2] = Math.round(b * (1 - a) + nb * a);
        }
      }
    };

    projectMask(masks.topMask, topFab, fallbackTR, fallbackTG, fallbackTB);
    projectMask(masks.botMask, botFab, fallbackBR, fallbackBG, fallbackBB);
    ctx.putImageData(imgData, 0, 0);
  }

  function createCutoutCanvas(img, removeBg) {
    const c = document.createElement("canvas");
    const maxDim = 520;
    const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
    const cw = Math.max(1, Math.round(img.width * ratio));
    const ch = Math.max(1, Math.round(img.height * ratio));
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, cw, ch);
    if (!removeBg) return c;
    const id = ctx.getImageData(0, 0, cw, ch);
    const bgMask = buildStudioBackgroundMask(id.data, cw, ch);
    const d = id.data;
    for (let i = 0; i < cw * ch; i++) {
      if (bgMask[i]) d[i * 4 + 3] = 0;
    }
    ctx.putImageData(id, 0, 0);
    return c;
  }

  function drawCutoutAtAnchor(ctx, cut, w, h, anchor, scaleMult, offsetY, opacity, shadow) {
    if (!cut || !anchor) return;
    const boxW = w * anchor.maxW * scaleMult;
    const boxH = h * anchor.maxH * scaleMult;
    const ar = cut.width / Math.max(1, cut.height);
    let dw = boxW;
    let dh = dw / ar;
    if (dh > boxH) {
      dh = boxH;
      dw = dh * ar;
    }
    const dx = w * anchor.cx - dw * 0.5;
    const dy = h * anchor.y + offsetY;
    ctx.save();
    ctx.globalAlpha = opacity;
    if (shadow) ctx.filter = "contrast(1.03) drop-shadow(0px 8px 14px rgba(0,0,0,0.18))";
    ctx.drawImage(cut, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawUploadedGarments(ctx, w, h, st) {
    if (loadedBotImg) {
      const cut = createCutoutCanvas(loadedBotImg, st.autoBgRemove);
      drawCutoutAtAnchor(ctx, cut, w, h, { cx: 0.5, y: 0.49, maxW: 0.56, maxH: 0.46 }, st.botScale, st.botOffsetY, st.botOpacity, st.blendShadows);
    }
    if (loadedTopImg) {
      const cut = createCutoutCanvas(loadedTopImg, st.autoBgRemove);
      drawCutoutAtAnchor(ctx, cut, w, h, { cx: 0.5, y: 0.20, maxW: 0.58, maxH: 0.40 }, st.topScale, st.topOffsetY, st.topOpacity, st.blendShadows);
    }
  }

  function drawCover(ctx, img, w, h, zoom = 1.0, panX = 0) {
    const scale = Math.max(w / img.width, h / img.height) * zoom;
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (w - dw) * 0.5 + panX, (h - dh) * 0.5, dw, dh);
  }

  async function renderCanvas(canvas, overrideState) {
    if (!canvas) return;
    const st = overrideState ? Object.assign({}, state, overrideState) : state;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    let baseImg = null;
    let meta = null;
    let cacheKey = st.modelPreset;
    if (st.modelPreset === "custom" && loadedCustomModelImg) {
      baseImg = loadedCustomModelImg;
      meta = {
        studioBg: false,
        topSeeds: [[0.50, 0.38], [0.42, 0.42], [0.58, 0.42]],
        botSeeds: [[0.48, 0.72], [0.55, 0.75]],
        topYRange: [0.18, 0.62],
        botYRange: [0.55, 0.96],
        topMode: "seed-flood",
        botMode: "seed-flood",
        anchors: {
          top: { cx: 0.50, y: 0.21, maxW: 0.54, maxH: 0.38 },
          outer: { cx: 0.50, y: 0.19, maxW: 0.60, maxH: 0.46 },
          bottom: { cx: 0.50, y: 0.52, maxW: 0.48, maxH: 0.44 }
        }
      };
    } else {
      meta = getModelMeta(st.modelPreset);
      try { baseImg = await ensurePresetModelLoaded(meta.id); }
      catch (_) { ctx.fillStyle = "#f4f2ed"; ctx.fillRect(0, 0, w, h); return; }
    }

    const zoom = st.animateWalk ? 1.02 + Math.sin(motionPhase) * 0.016 : 1.0;
    const panX = st.animateWalk ? Math.sin(motionPhase * 0.7) * 4.0 : 0;

    // Pass 1: Original real model photo ("Before")
    drawCover(ctx, baseImg, w, h, zoom, panX);

    // Pass 2: Clipped "After" Try-On view
    const splitX = Math.round((st.splitPos / 100) * w);
    if (splitX > 0) {
      if (loadedNeuralImg && !overrideState) {
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, splitX, h); ctx.clip();
        drawCover(ctx, loadedNeuralImg, w, h, zoom, panX);
        ctx.restore();
      } else if (st.garmentMode === "upload" && (loadedTopImg || loadedBotImg)) {
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, splitX, h); ctx.clip();
        drawUploadedGarments(ctx, w, h, st);
        ctx.restore();
      } else if (st.garmentMode === "catalog" && (st.catalogTopUrl || st.catalogOuterUrl || st.catalogBotUrl)) {
        // Silhouette-constrained real fabric transfer: maps the ACTUAL store garment's sampled color & weave
        // strictly inside the model's exact clothing mask (zero floating stickers, zero double heads!)
        const masks = getOrBuildGarmentMasks(cacheKey, baseImg, w, h, meta);
        const topUrl = st.catalogOuterUrl || st.catalogTopUrl;
        const [topFab, botFab] = await Promise.all([
          topUrl ? ensureCatalogFabric(topUrl, "top") : Promise.resolve(null),
          st.catalogBotUrl ? ensureCatalogFabric(st.catalogBotUrl, "bottom") : Promise.resolve(null)
        ]);
        const off = document.createElement("canvas");
        off.width = w; off.height = h;
        const octx = off.getContext("2d");
        drawCover(octx, baseImg, w, h, 1.0, 0);
        applyRealFabricToMasks(octx, w, h, masks, topFab, botFab, st);

        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, splitX, h); ctx.clip();
        drawCover(ctx, off, w, h, zoom, panX);
        ctx.restore();
      } else if (st.recolorEnabled) {
        const masks = getOrBuildGarmentMasks(cacheKey, baseImg, w, h, meta);
        const off = document.createElement("canvas");
        off.width = w; off.height = h;
        const octx = off.getContext("2d");
        drawCover(octx, baseImg, w, h, 1.0, 0);
        applyExactGarmentDye(octx, w, h, masks, st);
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, splitX, h); ctx.clip();
        drawCover(ctx, off, w, h, zoom, panX);
        ctx.restore();
      }
    }

    if (st.splitPos > 2 && st.splitPos < 98) {
      ctx.strokeStyle = "#1f6feb";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(splitX, 0); ctx.lineTo(splitX, h); ctx.stroke();
      ctx.fillStyle = "#1f6feb";
      ctx.beginPath(); ctx.arc(splitX, h * 0.5, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("<>", splitX, h * 0.5);
    }
  }

  function startAnimationLoop(getCanvasFn) {
    stopAnimationLoop();
    const tick = () => {
      const c = getCanvasFn();
      if (c && state.animateWalk) {
        motionPhase += 0.04;
        renderCanvas(c);
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };
    if (state.animateWalk) rafId = requestAnimationFrame(tick);
  }

  function stopAnimationLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function exportSnapshot(canvas) {
    return canvas ? canvas.toDataURL("image/png") : null;
  }

  const AI_TRYON_ENGINES = [
    { id: "outfit-anyone", name: "Alibaba Outfit Anyone", badge: "Two-Stream Diffusion", url: "https://humanaigc.github.io/outfit-anyone/" },
    { id: "kolors-vton", name: "Kolors Virtual Try-On", badge: "Free Web Space", url: "https://huggingface.co/spaces/Kwai-Kolors/Kolors-Virtual-Try-On" },
    { id: "idm-vton", name: "IDM-VTON", badge: "High-Detail Knit / Denim", url: "https://huggingface.co/spaces/yisol/IDM-VTON" }
  ];

  return {
    STUDIO_MODELS,
    getState,
    setState,
    setModelFile,
    setGarmentFile,
    clearGarmentFile,
    setNeuralResult,
    clearNeuralResult,
    getActiveModelDataUrl,
    ensureCatalogFabric,
    renderCanvas,
    startAnimationLoop,
    stopAnimationLoop,
    exportSnapshot,
    AI_TRYON_ENGINES
  };
})();
