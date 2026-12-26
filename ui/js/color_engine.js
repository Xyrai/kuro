// Kuro - Client-Side Photo Palette Extractor, Color Harmony Engine & Live SVG Silhouette Builder

window.KuroColorEngine = (function () {
  function hexToRgb(hex) {
    const clean = (hex || "#141518").replace("#", "");
    const n = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHex(r, g, b) {
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return "#" + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function rgbToLab(r, g, b) {
    let sr = r / 255, sg = g / 255, sb = b / 255;
    sr = sr > 0.04045 ? Math.pow((sr + 0.055) / 1.055, 2.4) : sr / 12.92;
    sg = sg > 0.04045 ? Math.pow((sg + 0.055) / 1.055, 2.4) : sg / 12.92;
    sb = sb > 0.04045 ? Math.pow((sb + 0.055) / 1.055, 2.4) : sb / 12.92;
    let x = (sr * 0.4124 + sg * 0.3576 + sb * 0.1805) / 0.95047;
    let y = (sr * 0.2126 + sg * 0.7152 + sb * 0.0722) / 1.00000;
    let z = (sr * 0.0193 + sg * 0.1192 + sb * 0.9505) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : (7.787 * t) + 16 / 116);
    x = f(x); y = f(y); z = f(z);
    return [(116 * y) - 16, 500 * (x - y), 200 * (y - z)];
  }

  // Gold-standard textile CIEDE2000 perceptual color difference (dE00)
  function ciede2000(lab1, lab2) {
    const [L1, a1, b1] = lab1;
    const [L2, a2, b2] = lab2;
    const avgL = (L1 + L2) * 0.5;
    const C1 = Math.sqrt(a1 * a1 + b1 * b1);
    const C2 = Math.sqrt(a2 * a2 + b2 * b2);
    const avgC = (C1 + C2) * 0.5;
    const avgC7 = Math.pow(avgC, 7);
    const G = 0.5 * (1 - Math.sqrt(avgC7 / (avgC7 + Math.pow(25, 7))));
    const a1p = a1 * (1 + G);
    const a2p = a2 * (1 + G);
    const C1p = Math.sqrt(a1p * a1p + b1 * b1);
    const C2p = Math.sqrt(a2p * a2p + b2 * b2);
    const hAngle = (b, a) => {
      if (a === 0 && b === 0) return 0;
      const deg = Math.atan2(b, a) * (180 / Math.PI);
      return deg >= 0 ? deg : deg + 360;
    };
    const h1p = hAngle(b1, a1p);
    const h2p = hAngle(b2, a2p);
    const dLp = L2 - L1;
    const dCp = C2p - C1p;
    let dhp = 0;
    if (C1p * C2p !== 0) {
      const diff = h2p - h1p;
      if (Math.abs(diff) <= 180) dhp = diff;
      else if (diff > 180) dhp = diff - 360;
      else dhp = diff + 360;
    }
    const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp * 0.5) * (Math.PI / 180));
    const avgCp = (C1p + C2p) * 0.5;
    let avghp = h1p + h2p;
    if (C1p * C2p !== 0) {
      if (Math.abs(h1p - h2p) <= 180) avghp *= 0.5;
      else if (avghp < 360) avghp = (avghp + 360) * 0.5;
      else avghp = (avghp - 360) * 0.5;
    }
    const T = 1 - 0.17 * Math.cos((avghp - 30) * Math.PI / 180)
      + 0.24 * Math.cos((2 * avghp) * Math.PI / 180)
      + 0.32 * Math.cos((3 * avghp + 6) * Math.PI / 180)
      - 0.20 * Math.cos((4 * avghp - 63) * Math.PI / 180);
    const dTheta = 30 * Math.exp(-Math.pow((avghp - 275) / 25, 2));
    const avgCp7 = Math.pow(avgCp, 7);
    const RC = 2 * Math.sqrt(avgCp7 / (avgCp7 + Math.pow(25, 7)));
    const avgL50sq = Math.pow(avgL - 50, 2);
    const SL = 1 + (0.015 * avgL50sq) / Math.sqrt(20 + avgL50sq);
    const SC = 1 + 0.045 * avgCp;
    const SH = 1 + 0.015 * avgCp * T;
    const RT = -Math.sin((2 * dTheta) * Math.PI / 180) * RC;
    const tL = dLp / SL;
    const tC = dCp / SC;
    const tH = dHp / SH;
    return Math.sqrt(tL * tL + tC * tC + tH * tH + RT * tC * tH);
  }

  function labDeltaE(hexA, hexB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    return ciede2000(rgbToLab(a.r, a.g, a.b), rgbToLab(b.r, b.g, b.b));
  }

  function colorDist(a, b) {
    return ciede2000(rgbToLab(a.r, a.g, a.b), rgbToLab(b.r, b.g, b.b));
  }

  function getSwatch(id) {
    const list = window.KURO_PALETTE || [];
    return list.find((s) => s.id === id) || list[0] || { id: "black", name: "Jet Black", hex: "#141518", group: "neutral", temp: "neutral", light: 0.08, bestWith: ["white", "oatmeal"] };
  }

  // Accurate retailer-friendly color name for ANY sampled hex (handles rare colors like cobalt, burnt orange, purple, pink, mustard, teal!)
  function describeExactHexColor(hex) {
    const rgb = hexToRgb(hex);
    const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) * 0.5;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    if (s < 0.12) {
      if (l < 0.16) return "black";
      if (l < 0.34) return "charcoal";
      if (l < 0.68) return "grey";
      if (l < 0.88) return "cream";
      return "white";
    }
    if (h < 15 || h >= 345) return l < 0.32 ? "burgundy" : (s > 0.45 ? "red" : "dusty pink");
    if (h < 38) return l < 0.28 ? "brown" : (s > 0.45 ? "burnt orange" : "camel");
    if (h < 62) return l > 0.72 ? "cream" : (s > 0.42 ? "mustard yellow" : "beige");
    if (h < 155) return l < 0.25 ? "forest green" : (h < 95 ? "moss green" : "emerald green");
    if (h < 195) return "teal";
    if (h < 250) return l < 0.25 ? "navy" : (s > 0.45 ? "cobalt blue" : "blue");
    if (h < 295) return l < 0.35 ? "plum purple" : "lavender";
    return l > 0.65 ? "pink" : "magenta";
  }

  function classifyHueFamily(rgbOrHex) {
    const rgb = typeof rgbOrHex === "string" ? hexToRgb(rgbOrHex) : rgbOrHex;
    const [L, a, b] = rgbToLab(rgb.r, rgb.g, rgb.b);
    const C = Math.hypot(a, b);
    // Truly achromatic neutrals (black, charcoal, grey, white) NEVER drift into warm brown or green
    if (C < 7.5 || (Math.abs(rgb.r - rgb.g) <= 8 && Math.abs(rgb.g - rgb.b) <= 8 && Math.abs(rgb.r - rgb.b) <= 10)) {
      if (L < 34) return "dark_neutral";
      if (L > 78) return "light_neutral";
      return "mid_neutral";
    }
    const hue = ((Math.atan2(b, a) * 180 / Math.PI) + 360) % 360;
    // Green family (moss, sage, olive, forest)
    if ((a < -2.2 && b > 4) || (rgb.g >= rgb.r - 2 && rgb.g > rgb.b + 10) || (hue >= 92 && hue <= 178 && C >= 9)) {
      return "green";
    }
    // Blue family (navy, indigo, washed blue)
    if (b < -7 || (hue >= 195 && hue <= 295 && C >= 9)) {
      return "blue";
    }
    // Burgundy / Red family
    if ((a > 12 && (hue <= 42 || hue >= 320)) || (rgb.r > rgb.g + 26 && rgb.r > rgb.b + 20 && L < 50)) {
      return "red";
    }
    // Warm earth / cream / sand / camel / brown
    if (L >= 68) return "light_warm";
    return "brown";
  }

  function nearestPaletteSwatch(hex) {
    const rgb = hexToRgb(hex);
    const lab = rgbToLab(rgb.r, rgb.g, rgb.b);
    const fam = classifyHueFamily(rgb);
    const SWATCH_FAM = {
      black: "dark_neutral", charcoal: "dark_neutral",
      heather_grey: "mid_neutral", taupe: "mid_neutral",
      white: "light_neutral", ecru: "light_warm", oatmeal: "light_warm", sand: "light_warm",
      camel: "brown", espresso: "brown", chocolate: "brown",
      navy: "blue", indigo: "blue", washed_blue: "blue",
      moss: "green", olive: "green", forest: "green",
      burgundy: "red"
    };
    let best = window.KURO_PALETTE[0];
    let bestD = Infinity;
    for (const s of window.KURO_PALETTE) {
      if (s.group === "hardware") continue;
      let d = ciede2000(lab, rgbToLab(...Object.values(hexToRgb(s.hex))));
      const sf = SWATCH_FAM[s.id] || "mid_neutral";
      // Strict perceptual hue-family discipline so greens never map to espresso & charcoal never maps to brown!
      if (fam === "green") {
        if (sf === "green") d -= 18;
        else d += 26;
      } else if (fam === "dark_neutral") {
        if (sf === "dark_neutral") d -= 14;
        else if (sf === "brown" || sf === "green" || sf === "red") d += 18;
      } else if (fam === "blue") {
        if (sf === "blue") d -= 14;
        else if (sf === "brown" || sf === "green") d += 20;
      } else if (fam === "red") {
        if (sf === "red") d -= 14;
        else if (sf === "green" || sf === "blue") d += 22;
      } else if (fam === "brown") {
        if (sf === "brown") d -= 8;
        else if (sf === "green" || sf === "blue") d += 20;
      }
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best;
  }

  // Strict YCbCr skin detector so warm neutral fabrics (oatmeal, ecru, cream, sand, beige) are NEVER mistaken for skin
  function isSkinTone(r, g, b) {
    if (r < 120 || g < 60 || b < 45 || r <= g || g <= b) return false;
    if ((r - g) < 22 || (r - b) < 38) return false;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    return cb >= 77 && cb <= 124 && cr >= 138 && cr <= 172;
  }

  function dominantZoneColor(pixels, w, h, y0Frac, y1Frac, x0Frac, x1Frac) {
    const y0 = Math.floor(h * y0Frac);
    const y1 = Math.floor(h * y1Frac);
    const x0 = Math.floor(w * x0Frac);
    const x1 = Math.floor(w * x1Frac);

    const samples = [];
    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const idx = (y * w + x) * 4;
        const a = pixels[idx + 3];
        if (a < 180) continue;
        const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2];
        // Ignore pure white background borders or obvious skin patches
        if (r > 246 && g > 246 && b > 246) continue;
        if (isSkinTone(r, g, b)) continue;
        samples.push([r, g, b]);
      }
    }
    if (samples.length < 12) {
      // Fallback without skin filter
      for (let y = y0; y < y1; y += 3) {
        for (let x = x0; x < x1; x += 3) {
          const idx = (y * w + x) * 4;
          samples.push([pixels[idx], pixels[idx + 1], pixels[idx + 2]]);
        }
      }
    }
    if (!samples.length) return "#2E3138";

    // Fast 3-cluster k-means quantization (6 iterations)
    const k = Math.min(3, samples.length);
    const centers = [];
    for (let i = 0; i < k; i++) {
      const s = samples[Math.floor((i * samples.length) / k)];
      centers.push([s[0], s[1], s[2]]);
    }
    const counts = new Array(k).fill(0);
    for (let iter = 0; iter < 6; iter++) {
      const sums = Array.from({ length: k }, () => [0, 0, 0]);
      counts.fill(0);
      for (const p of samples) {
        let bi = 0, bd = Infinity;
        for (let c = 0; c < k; c++) {
          const dr = p[0] - centers[c][0];
          const dg = p[1] - centers[c][1];
          const db = p[2] - centers[c][2];
          const d = dr * dr + dg * dg + db * db;
          if (d < bd) { bd = d; bi = c; }
        }
        sums[bi][0] += p[0];
        sums[bi][1] += p[1];
        sums[bi][2] += p[2];
        counts[bi]++;
      }
      for (let c = 0; c < k; c++) {
        if (counts[c] > 0) {
          centers[c][0] = sums[c][0] / counts[c];
          centers[c][1] = sums[c][1] / counts[c];
          centers[c][2] = sums[c][2] / counts[c];
        }
      }
    }
    let bestC = 0;
    for (let c = 1; c < k; c++) {
      if (counts[c] > counts[bestC]) bestC = c;
    }
    return rgbToHex(centers[bestC][0], centers[bestC][1], centers[bestC][2]);
  }

  // ==================== TOP-TIER CV VISUAL GARMENT SIGNATURE ENGINE ====================
  // Combines:
  // 1) Border-Distance CIEDE2000 Foreground Segmentation + Center Gaussian Prior
  // 2) Weighted K-Means++ in Perceptual CIELAB (L*, a*, b*) Space (k=4)
  // 3) 2D Structure Tensor (Jxx, Jxy, Jyy -> eigenvalues, coherence, orientation) for Rib / Stripe / Knit / Smooth
  // 4) 24-bin Perceptual Lab Color Histogram (Bhattacharyya Similarity) + Specular Sheen Detector
  function extractGarmentVisualSignature(pixels, w, h, roi = null) {
    const x0 = Math.max(1, Math.floor(w * (roi ? roi.x : 0.16)));
    const y0 = Math.max(1, Math.floor(h * (roi ? roi.y : 0.18)));
    const x1 = Math.min(w - 2, Math.floor(w * (roi ? roi.x + roi.w : 0.84)));
    const y1 = Math.min(h - 2, Math.floor(h * (roi ? roi.y + roi.h : 0.84)));
    const rw = Math.max(4, x1 - x0);
    const rh = Math.max(4, y1 - y0);

    // 1. Estimate background Lab color from image corners / outer border
    const bgSamples = [];
    const pushBg = (px, py) => {
      const i = (py * w + px) * 4;
      if (pixels[i + 3] < 120) return;
      bgSamples.push(rgbToLab(pixels[i], pixels[i + 1], pixels[i + 2]));
    };
    for (let x = 2; x < w - 2; x += Math.max(4, Math.floor(w / 14))) {
      pushBg(x, 2);
      pushBg(x, h - 3);
    }
    for (let y = 2; y < h - 2; y += Math.max(4, Math.floor(h / 14))) {
      pushBg(2, y);
      pushBg(w - 3, y);
    }
    let bgLab = [92, 0, 0];
    if (bgSamples.length) {
      let sL = 0, sA = 0, sB = 0;
      for (const l of bgSamples) { sL += l[0]; sA += l[1]; sB += l[2]; }
      bgLab = [sL / bgSamples.length, sA / bgSamples.length, sB / bgSamples.length];
    }

    // 2. Collect foreground-weighted Lab pixels + 24-bin Lab histogram + 2D Structure Tensor
    const fgPixels = [];
    const hist = new Float32Array(24); // 8 L* bins + 8 a* bins + 8 b* bins
    let histSum = 0;
    let jxx = 0, jyy = 0, jxy = 0, gradCount = 0;
    let sheenCount = 0, darkCount = 0;
    const lums = [];

    const lumAt = (px, py) => {
      const i = (py * w + px) * 4;
      return 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    };

    const step = (rw * rh > 7500) ? 2 : 1;
    const cx = x0 + rw * 0.5;
    const cy = y0 + rh * 0.5;

    for (let y = y0; y < y1; y += step) {
      for (let x = x0; x < x1; x += step) {
        const i = (y * w + x) * 4;
        if (pixels[i + 3] < 180) continue;
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        if (!roi && r > 246 && g > 246 && b > 246) continue;
        if (!roi && isSkinTone(r, g, b)) continue;

        const lab = rgbToLab(r, g, b);
        const bgD = ciede2000(lab, bgLab);
        // Reject pure white/near-white background canvas pixels (e.g. white text sidebars on outfit boards) on auto ROIs
        const isAutoRoi = !roi || roi.auto === true;
        if (isAutoRoi && bgLab[0] > 86 && lab[0] > 91 && Math.hypot(lab[1], lab[2]) < 6 && bgD < 9) continue;
        // When user explicitly dragged a manual ROI, keep nearly all pixels inside; otherwise downweight background-matching pixels
        const dxn = (x - cx) / (rw * 0.5);
        const dyn = (y - cy) / (rh * 0.5);
        const centerPrior = Math.exp(-0.65 * (dxn * dxn + dyn * dyn));
        const bgWeight = !isAutoRoi ? (bgD < 6.5 ? 0.25 : 1.0) : (bgD < 10.5 ? 0.08 : Math.min(1.0, bgD / 22));
        const weight = Math.max(0.04, centerPrior * bgWeight);

        if (weight >= 0.18 || fgPixels.length < 30) {
          fgPixels.push({ lab, r, g, b, w: weight });
          const Lbin = Math.max(0, Math.min(7, Math.floor((lab[0] / 100.1) * 8)));
          const Abin = Math.max(0, Math.min(7, Math.floor(((lab[1] + 64) / 128.1) * 8)));
          const Bbin = Math.max(0, Math.min(7, Math.floor(((lab[2] + 64) / 128.1) * 8)));
          hist[Lbin] += weight;
          hist[8 + Abin] += weight;
          hist[16 + Bbin] += weight;
          histSum += weight;

          const L = 0.299 * r + 0.587 * g + 0.114 * b;
          lums.push(L);
          if (L < 55) darkCount++;

          const gx = (lumAt(x + 1, y) - lumAt(x - 1, y)) * 0.5;
          const gy = (lumAt(x, y + 1) - lumAt(x, y - 1)) * 0.5;
          jxx += gx * gx * weight;
          jyy += gy * gy * weight;
          jxy += gx * gy * weight;
          gradCount += weight;
          if (L > 180 && (Math.abs(gx) + Math.abs(gy)) > 16) sheenCount++;
        }
      }
    }

    if (fgPixels.length < 10) {
      const fallbackHex = dominantZoneColor(pixels, w, h, y0 / h, y1 / h, x0 / w, x1 / w);
      const rgb = hexToRgb(fallbackHex);
      const lab = rgbToLab(rgb.r, rgb.g, rgb.b);
      return {
        primaryHex: fallbackHex,
        primaryLab: lab,
        secondaryHex: fallbackHex,
        secondaryLab: lab,
        primaryWeight: 1,
        secondaryWeight: 0,
        isMultiColor: false,
        hist: Array.from(hist),
        texture: "smooth",
        coherence: 0,
        roughness: 0,
        vertRatio: 1,
        hasSheen: false,
        medianL: lab[0],
        aspect: rw / rh
      };
    }

    // Normalize 3-channel 24-bin histogram
    if (histSum > 0) {
      for (let k = 0; k < 24; k++) hist[k] = hist[k] / histSum;
    }

    // 3. Weighted K-Means++ in Perceptual CIELAB Space (k = 4)
    const k = Math.min(4, fgPixels.length);
    const centers = [];
    // Seed 0: highest-weight pixel near center
    let firstIdx = 0;
    for (let i = 1; i < fgPixels.length; i++) {
      if (fgPixels[i].w > fgPixels[firstIdx].w) firstIdx = i;
    }
    centers.push(fgPixels[firstIdx].lab.slice());

    // Remaining seeds via deterministic farthest-point Lab K-Means++
    for (let c = 1; c < k; c++) {
      let bestI = 0, bestD = -1;
      for (let i = 0; i < fgPixels.length; i += Math.max(1, Math.floor(fgPixels.length / 220))) {
        let minD = Infinity;
        for (const ctr of centers) {
          const dL = fgPixels[i].lab[0] - ctr[0];
          const dA = fgPixels[i].lab[1] - ctr[1];
          const dB = fgPixels[i].lab[2] - ctr[2];
          const d = dL * dL + dA * dA + dB * dB;
          if (d < minD) minD = d;
        }
        const weightedD = minD * fgPixels[i].w;
        if (weightedD > bestD) { bestD = weightedD; bestI = i; }
      }
      centers.push(fgPixels[bestI].lab.slice());
    }

    const clusterW = new Float64Array(k);
    const rgbSums = Array.from({ length: k }, () => [0, 0, 0]);
    for (let iter = 0; iter < 8; iter++) {
      const labSums = Array.from({ length: k }, () => [0, 0, 0]);
      clusterW.fill(0);
      for (let c = 0; c < k; c++) rgbSums[c] = [0, 0, 0];
      for (const p of fgPixels) {
        let bi = 0, bd = Infinity;
        for (let c = 0; c < k; c++) {
          const dL = p.lab[0] - centers[c][0];
          const dA = p.lab[1] - centers[c][1];
          const dB = p.lab[2] - centers[c][2];
          const d = dL * dL + dA * dA + dB * dB;
          if (d < bd) { bd = d; bi = c; }
        }
        labSums[bi][0] += p.lab[0] * p.w;
        labSums[bi][1] += p.lab[1] * p.w;
        labSums[bi][2] += p.lab[2] * p.w;
        rgbSums[bi][0] += p.r * p.w;
        rgbSums[bi][1] += p.g * p.w;
        rgbSums[bi][2] += p.b * p.w;
        clusterW[bi] += p.w;
      }
      for (let c = 0; c < k; c++) {
        if (clusterW[c] > 0) {
          centers[c][0] = labSums[c][0] / clusterW[c];
          centers[c][1] = labSums[c][1] / clusterW[c];
          centers[c][2] = labSums[c][2] / clusterW[c];
        }
      }
    }

    const totalW = clusterW.reduce((a, b) => a + b, 0) || 1;
    const rankedClusters = centers
      .map((lab, idx) => {
        const wFrac = clusterW[idx] / totalW;
        const chroma = Math.hypot(lab[1], lab[2]);
        // On textured/cable-knit chromatic garments (like green knits), dark fold shadows shouldn't beat the real colored yarn!
        const chromaScore = wFrac * (1 + Math.min(0.65, Math.max(0, chroma - 11) / 36));
        return {
          lab,
          w: wFrac,
          chromaScore,
          hex: clusterW[idx] > 0
            ? rgbToHex(rgbSums[idx][0] / clusterW[idx], rgbSums[idx][1] / clusterW[idx], rgbSums[idx][2] / clusterW[idx])
            : "#2E3138"
        };
      })
      .sort((a, b) => b.chromaScore - a.chromaScore);

    const primary = rankedClusters[0];
    const secondary = rankedClusters.find((c, i) => i > 0 && c.w >= 0.14 && ciede2000(c.lab, primary.lab) >= 14) || primary;
    const isMultiColor = secondary !== primary && secondary.w >= 0.18 && ciede2000(secondary.lab, primary.lab) >= 18;

    // 4. 2D Structure Tensor eigenvalues -> anisotropy/coherence + directional frequency
    const gDen = Math.max(1, gradCount);
    const Jxx = jxx / gDen;
    const Jyy = jyy / gDen;
    const Jxy = jxy / gDen;
    const trace = Jxx + Jyy;
    const disc = Math.sqrt(Math.max(0, (Jxx - Jyy) * (Jxx - Jyy) + 4 * Jxy * Jxy));
    const lam1 = (trace + disc) * 0.5;
    const lam2 = Math.max(0, (trace - disc) * 0.5);
    const coherence = trace > 1e-4 ? (lam1 - lam2) / (lam1 + lam2) : 0;
    const roughness = Math.sqrt(trace);
    const vertRatio = Math.sqrt(Jxx + 0.1) / Math.sqrt(Jyy + 0.1);
    const sheenFrac = sheenCount / Math.max(1, fgPixels.length);
    const darkFrac = darkCount / Math.max(1, fgPixels.length);
    const isDirectional = roughness >= 11.5 && coherence >= 0.24 && (vertRatio >= 1.25 || vertRatio <= 0.78);
    const hasSheen = !isDirectional && darkFrac >= 0.45 && sheenFrac >= 0.03 && sheenFrac <= 0.24;

    let texture = "smooth";
    let suggestedDetail = "";
    if (roughness >= 11.5 && coherence >= 0.24 && vertRatio >= 1.25) {
      texture = "ribbed";
      suggestedDetail = "ribbed";
    } else if (roughness >= 11.5 && coherence >= 0.24 && vertRatio <= 0.78) {
      texture = "striped";
      suggestedDetail = "striped";
    } else if (hasSheen) {
      texture = "sheen";
      suggestedDetail = "leather";
    } else if (roughness >= 13.5) {
      texture = "knit";
      suggestedDetail = "knit";
    } else if (roughness >= 8.2) {
      texture = "textured";
    }

    lums.sort((a, b) => a - b);
    const medianL = lums.length ? lums[Math.floor(lums.length * 0.5)] : 128;

    return {
      primaryHex: primary.hex,
      primaryLab: primary.lab,
      secondaryHex: secondary.hex,
      secondaryLab: secondary.lab,
      primaryWeight: Math.round(primary.w * 100) / 100,
      secondaryWeight: secondary !== primary ? Math.round(secondary.w * 100) / 100 : 0,
      isMultiColor,
      hist: Array.from(hist),
      texture,
      coherence: Math.round(coherence * 100) / 100,
      roughness: Math.round(roughness * 10) / 10,
      vertRatio: Math.round(vertRatio * 100) / 100,
      hasSheen,
      suggestedDetail,
      medianL: Math.round(medianL),
      aspect: Math.round((rw / rh) * 100) / 100
    };
  }

  // Extract visual signature directly from any loaded Image / DataURL + optional normalized ROI {x,y,w,h}
  function analyzeImageRegion(imgOrDataUrl, roi = null) {
    return new Promise((resolve, reject) => {
      const run = (img) => {
        try {
          const aw = 140;
          const ah = Math.max(120, Math.min(220, Math.round((img.height / Math.max(1, img.width)) * aw)));
          const ac = document.createElement("canvas");
          ac.width = aw;
          ac.height = ah;
          const actx = ac.getContext("2d");
          actx.drawImage(img, 0, 0, aw, ah);
          const data = actx.getImageData(0, 0, aw, ah).data;
          const sig = extractGarmentVisualSignature(data, aw, ah, roi);
          sig.swatch = nearestPaletteSwatch(sig.primaryHex);
          resolve(sig);
        } catch (err) {
          reject(err);
        }
      };
      if (typeof imgOrDataUrl !== "string") {
        run(imgOrDataUrl);
      } else {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => run(img);
        img.onerror = () => reject(new Error("Image decode failed"));
        img.src = imgOrDataUrl;
      }
    });
  }

  // True Image-to-Image Visual Similarity (0..100):
  // 45% CIEDE2000 Primary Color + 28% Bhattacharyya 24-bin Lab Histogram + 17% Structure-Tensor Texture + 10% Secondary/Pattern Alignment
  function computeVisualFingerprintSimilarity(sigA, sigB) {
    if (!sigA || !sigB) return 0;
    const dE = ciede2000(sigA.primaryLab, sigB.primaryLab);
    // Sharp Gaussian perceptual kernel (sigma = 17 dE00)
    const colorSim = Math.exp(-(dE * dE) / (2 * 17 * 17));

    // Bhattacharyya coefficient across the 3 normalized 8-bin Lab channels
    let bc = 0;
    if (sigA.hist && sigB.hist && sigA.hist.length === 24 && sigB.hist.length === 24) {
      for (let i = 0; i < 24; i++) {
        bc += Math.sqrt(Math.max(0, sigA.hist[i] * sigB.hist[i]));
      }
      bc = Math.min(1, bc / 3);
    } else {
      bc = colorSim;
    }

    // Structure tensor texture similarity
    const roughSim = Math.exp(-Math.pow((sigA.roughness - sigB.roughness) / 9.5, 2));
    const cohSim = 1 - Math.min(1, Math.abs((sigA.coherence || 0) - (sigB.coherence || 0)) * 1.4);
    const texBonus = sigA.texture === sigB.texture ? 1.0 : ((sigA.texture === "ribbed" && sigB.texture === "knit") || (sigA.texture === "knit" && sigB.texture === "ribbed")) ? 0.72 : 0.35;
    const texSim = roughSim * 0.45 + cohSim * 0.25 + texBonus * 0.30;

    // Multi-color / sheen alignment
    let patSim = 0.75;
    if (sigA.isMultiColor === sigB.isMultiColor) {
      patSim = sigA.isMultiColor
        ? Math.exp(-Math.pow(ciede2000(sigA.secondaryLab, sigB.secondaryLab) / 24, 2))
        : 1.0;
    } else {
      patSim = 0.35;
    }
    if (sigA.hasSheen !== sigB.hasSheen) patSim *= 0.75;

    const total = (colorSim * 0.46) + (bc * 0.28) + (texSim * 0.16) + (patSim * 0.10);
    return Math.max(0, Math.min(100, Math.round(total * 100)));
  }

  function analyzeFabricTexture(pixels, w, h, y0Frac, y1Frac, x0Frac, x1Frac) {
    const y0 = Math.max(1, Math.floor(h * y0Frac));
    const y1 = Math.min(h - 2, Math.floor(h * y1Frac));
    const x0 = Math.max(1, Math.floor(w * x0Frac));
    const x1 = Math.min(w - 2, Math.floor(w * x1Frac));
    let gxSum = 0, gySum = 0, sheenCount = 0, darkCount = 0, lumSum = 0, count = 0;
    const lum = (x, y) => {
      const i = (y * w + x) * 4;
      return 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    };
    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const i = (y * w + x) * 4;
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        if (r > 246 && g > 246 && b > 246) continue;
        if (isSkinTone(r, g, b)) continue;
        const L = 0.299 * r + 0.587 * g + 0.114 * b;
        lumSum += L;
        if (L < 55) darkCount++;
        const gx = Math.abs(lum(x + 1, y) - lum(x - 1, y));
        const gy = Math.abs(lum(x, y + 1) - lum(x, y - 1));
        gxSum += gx;
        gySum += gy;
        if (L > 180 && (gx + gy) > 18) sheenCount++;
        count++;
      }
    }
    if (count < 20) return { texture: "smooth", roughness: 0, vertRatio: 1, hasSheen: false, suggestedDetail: "" };
    const avgGx = gxSum / count;
    const avgGy = gySum / count;
    const roughness = (avgGx + avgGy) * 0.5;
    const vertRatio = avgGx / Math.max(0.5, avgGy);
    const sheenFrac = sheenCount / count;
    const darkFrac = darkCount / count;
    const hasSheen = sheenFrac >= 0.045 && darkFrac >= 0.22;

    let texture = "smooth";
    let suggestedDetail = "";
    if (hasSheen) {
      texture = "sheen";
      suggestedDetail = "leather";
    } else if (roughness >= 12.5 && vertRatio >= 1.24) {
      texture = "ribbed";
      suggestedDetail = "ribbed";
    } else if (roughness >= 12.5 && vertRatio <= 0.78) {
      texture = "striped";
      suggestedDetail = "striped";
    } else if (roughness >= 14.2) {
      texture = "knit";
      suggestedDetail = "knit";
    } else if (roughness >= 8.5) {
      texture = "textured";
    }
    return {
      texture,
      roughness: Math.round(roughness * 10) / 10,
      vertRatio: Math.round(vertRatio * 100) / 100,
      hasSheen,
      suggestedDetail
    };
  }

  // Analyzes an uploaded image File/Blob or DataURL -> returns compact thumbnail + Lab-matched palette + texture + single-piece/layer detection
  function analyzeInspirationImage(fileOrDataUrl) {
    return new Promise((resolve, reject) => {
      const loadImg = (src) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          try {
            // 1. Analysis canvas (140x180)
            const aw = 140;
            const ah = Math.max(120, Math.min(220, Math.round((img.height / Math.max(1, img.width)) * aw)));
            const ac = document.createElement("canvas");
            ac.width = aw;
            ac.height = ah;
            const actx = ac.getContext("2d");
            actx.drawImage(img, 0, 0, aw, ah);
            const data = actx.getImageData(0, 0, aw, ah).data;

            // Adaptive vertical band segmentation: detects BOTH full-body photos AND neck-down/cropped outfit checks!
            const rowLabs = [];
            const rowBgDists = [];
            const bgCornerLabs = [];
            for (const [bx, by] of [[3, 3], [aw - 4, 3], [3, ah - 4], [aw - 4, ah - 4], [3, Math.floor(ah * 0.5)], [aw - 4, Math.floor(ah * 0.5)]]) {
              const bi = (by * aw + bx) * 4;
              bgCornerLabs.push(rgbToLab(data[bi], data[bi + 1], data[bi + 2]));
            }
            const meanBgLab = [
              bgCornerLabs.reduce((s, l) => s + l[0], 0) / bgCornerLabs.length,
              bgCornerLabs.reduce((s, l) => s + l[1], 0) / bgCornerLabs.length,
              bgCornerLabs.reduce((s, l) => s + l[2], 0) / bgCornerLabs.length
            ];
            // Detect split outfit-board collages (e.g. outfit on left half + white brand/price sidebar on right half, or vice versa)
            const halfStats = (hx0, hx1) => {
              let fg = 0, white = 0, tot = 0;
              for (let y = Math.floor(ah * 0.08); y < Math.floor(ah * 0.90); y += 2) {
                for (let x = Math.floor(aw * hx0); x < Math.floor(aw * hx1); x += 2) {
                  const i = (y * aw + x) * 4;
                  const r = data[i], g = data[i + 1], b = data[i + 2];
                  tot++;
                  if (r > 236 && g > 236 && b > 236) white++;
                  else if (ciede2000(rgbToLab(r, g, b), meanBgLab) > 14) fg++;
                }
              }
              return { fgFrac: fg / Math.max(1, tot), whiteFrac: white / Math.max(1, tot) };
            };
            const leftSt = halfStats(0.04, 0.50);
            const rightSt = halfStats(0.50, 0.96);
            let colX0 = 0.24, colW = 0.52;
            let flankL0 = 0.10, flankL1 = 0.28, flankR0 = 0.72, flankR1 = 0.90;
            if (rightSt.whiteFrac >= 0.52 && leftSt.fgFrac >= 0.30 && leftSt.fgFrac > rightSt.fgFrac * 1.35) {
              // Left-outfit + right-sidebar board (like Japanese/Korean X & IG fit breakdowns!)
              colX0 = 0.06; colW = 0.42;
              flankL0 = 0.05; flankL1 = 0.18; flankR0 = 0.36; flankR1 = 0.48;
            } else if (leftSt.whiteFrac >= 0.52 && rightSt.fgFrac >= 0.30 && rightSt.fgFrac > leftSt.fgFrac * 1.35) {
              // Right-outfit + left-sidebar board
              colX0 = 0.52; colW = 0.42;
              flankL0 = 0.52; flankL1 = 0.64; flankR0 = 0.82; flankR1 = 0.95;
            }

            for (let y = 0; y < ah; y++) {
              let sL = 0, sA = 0, sB = 0, cnt = 0;
              for (let x = Math.floor(aw * colX0); x < Math.floor(aw * (colX0 + colW)); x += 2) {
                const i = (y * aw + x) * 4;
                if (data[i + 3] < 160) continue;
                const r = data[i], g = data[i + 1], b = data[i + 2];
                if (isSkinTone(r, g, b)) continue;
                if (meanBgLab[0] > 86 && r > 236 && g > 236 && b > 236) continue;
                const lb = rgbToLab(r, g, b);
                sL += lb[0]; sA += lb[1]; sB += lb[2]; cnt++;
              }
              const rl = cnt ? [sL / cnt, sA / cnt, sB / cnt] : meanBgLab;
              rowLabs.push(rl);
              rowBgDists.push(ciede2000(rl, meanBgLab));
            }
            // If upper rows (y=5%..20%) already contain strong non-background garment (neck-down photo), start top ROI higher!
            let topGarmentStart = 0.20;
            let earlyFgRows = 0;
            for (let y = Math.floor(ah * 0.05); y < Math.floor(ah * 0.20); y++) {
              if (rowBgDists[y] > 14) earlyFgRows++;
            }
            if (earlyFgRows >= Math.floor(ah * 0.09)) topGarmentStart = 0.05;

            // Detect real waist break between y=26%..66% via max CIEDE2000 perceptual jump between above & below windows
            const win = Math.max(5, Math.floor(ah * 0.07));
            let waistRow = Math.floor(ah * 0.52);
            let bestJump = 0;
            for (let y = Math.floor(ah * 0.26); y < Math.floor(ah * 0.66); y++) {
              const a0 = Math.max(0, y - win * 2), a1 = Math.max(a0 + 1, y - 2);
              const b0 = Math.min(ah - 2, y + 2), b1 = Math.min(ah - 1, y + win * 2);
              const avgLab = (r0, r1) => {
                let L = 0, A = 0, B = 0, n = 0;
                for (let k = r0; k <= r1; k++) { L += rowLabs[k][0]; A += rowLabs[k][1]; B += rowLabs[k][2]; n++; }
                return [L / Math.max(1, n), A / Math.max(1, n), B / Math.max(1, n)];
              };
              const jump = ciede2000(avgLab(a0, a1), avgLab(b0, b1));
              if (jump > bestJump) { bestJump = jump; waistRow = y; }
            }
            const waistFrac = bestJump >= 11 ? (waistRow / ah) : 0.54;
            const topY = Math.min(topGarmentStart, Math.max(0.04, waistFrac - 0.30));
            const topH = Math.max(0.18, Math.min(0.38, waistFrac - topY - 0.02));
            const botY = Math.min(0.70, waistFrac + 0.03);
            const botH = Math.max(0.20, Math.min(0.36, 0.88 - botY));

            // Core garment regions using advanced CIELAB K-Means++ + Structure Tensor engine
            const centerSig = extractGarmentVisualSignature(data, aw, ah, { x: colX0, y: 0.18, w: colW, h: 0.62, auto: true });
            const topSig = extractGarmentVisualSignature(data, aw, ah, { x: colX0, y: topY, w: colW, h: topH, auto: true });
            const botSig = extractGarmentVisualSignature(data, aw, ah, { x: colX0, y: botY, w: colW, h: botH, auto: true });

            const centerHex = centerSig.primaryHex;
            const upperHex = topSig.primaryHex;
            const lowerHex = botSig.primaryHex;
            const leftOuterHex = dominantZoneColor(data, aw, ah, topY, topY + topH, flankL0, flankL1);
            const rightOuterHex = dominantZoneColor(data, aw, ah, topY, topY + topH, flankR0, flankR1);
            const outerHex = labDeltaE(leftOuterHex, upperHex) >= labDeltaE(rightOuterHex, upperHex) ? leftOuterHex : rightOuterHex;

            const topSwatch = nearestPaletteSwatch(upperHex);
            const bottomSwatch = nearestPaletteSwatch(lowerHex);
            const outerSwatch = nearestPaletteSwatch(outerHex);
            const centerSwatch = nearestPaletteSwatch(centerHex);

            // Structure tensor fabric texture from torso signature
            const textureInfo = {
              texture: topSig.texture,
              roughness: topSig.roughness,
              vertRatio: topSig.vertRatio,
              coherence: topSig.coherence,
              hasSheen: topSig.hasSheen,
              suggestedDetail: topSig.suggestedDetail || ""
            };

            // Detect open outerwear layer when shoulder flanks contrast clearly with center chest
            const leftDiff = labDeltaE(leftOuterHex, upperHex);
            const rightDiff = labDeltaE(rightOuterHex, upperHex);
            const flanksAgree = labDeltaE(leftOuterHex, rightOuterHex) < 16;
            const detectedOuter = flanksAgree && leftDiff > 19 && rightDiff > 19 && outerSwatch.id !== topSwatch.id;

            // Detect single-garment product shot (uniform light background corners + same upper/lower color)
            const cornerLight = (() => {
              let lightCount = 0;
              const pts = [[3, 3], [aw - 4, 3], [3, ah - 4], [aw - 4, ah - 4], [3, Math.floor(ah / 2)], [aw - 4, Math.floor(ah / 2)]];
              for (const [cx, cy] of pts) {
                const i = (cy * aw + cx) * 4;
                if (data[i] > 215 && data[i + 1] > 215 && data[i + 2] > 215) lightCount++;
              }
              return lightCount >= 4;
            })();
            const upperLowerDelta = labDeltaE(upperHex, lowerHex);
            const likelySinglePiece = cornerLight && upperLowerDelta < 15;

            // 2. Compact display thumbnail (max 440px wide JPEG)
            const tw = Math.min(440, img.width);
            const th = Math.round((img.height / Math.max(1, img.width)) * tw);
            const tc = document.createElement("canvas");
            tc.width = tw;
            tc.height = th;
            const tctx = tc.getContext("2d");
            tctx.drawImage(img, 0, 0, tw, th);
            const thumbDataUrl = tc.toDataURL("image/jpeg", 0.85);

            resolve({
              thumbDataUrl,
              extractedHexes: { top: upperHex, bottom: lowerHex, outer: outerHex, center: centerHex },
              topSwatch,
              bottomSwatch,
              outerSwatch,
              centerSwatch,
              topSig,
              botSig,
              centerSig,
              textureInfo,
              detectedOuter,
              likelySinglePiece
            });
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("Could not decode image."));
        img.src = src;
      };

      if (typeof fileOrDataUrl === "string") {
        loadImg(fileOrDataUrl);
      } else {
        const reader = new FileReader();
        reader.onload = () => loadImg(reader.result);
        reader.onerror = () => reject(new Error("Failed to read file."));
        reader.readAsDataURL(fileOrDataUrl);
      }
    });
  }

  // Evaluates Color Harmony (0-100) + V-Taper Silhouette Proportion Score (0-100)
  function evaluateOutfit(outfit) {
    const topC = getSwatch(outfit.topColor);
    const botC = getSwatch(outfit.bottomColor);
    const outC = outfit.hasOuterwear ? getSwatch(outfit.outerColor) : null;
    const shoeC = getSwatch(outfit.shoeColor);

    let score = 68;
    const notes = [];
    let label = "Balanced Minimalist";

    const topPairsBot = (topC.bestWith || []).includes(botC.id) || (botC.bestWith || []).includes(topC.id);
    if (topPairsBot) {
      score += 18;
      notes.push(`${topC.name} + ${botC.name} is a proven high-harmony pairing.`);
    } else if (topC.id === botC.id) {
      score += 14;
      label = "Full Monochrome";
      notes.push(`Tonal monochrome ${topC.name}: vary fabric texture (e.g. ribbed knit + wool twill) so it reads intentional.`);
    } else {
      score -= 8;
      notes.push(`${topC.name} and ${botC.name} fight slightly. Anchor one side with Charcoal, Espresso, Black, or Ecru.`);
    }

    const lightDelta = Math.abs((topC.light || 0.5) - (botC.light || 0.5));
    if (lightDelta >= 0.42) {
      score += 8;
      label = topC.group === "earth" || botC.group === "earth" || topC.group === "warm-neutral"
        ? "Warm Earth-Tonal Contrast"
        : "High-Contrast Editorial";
      notes.push("Strong value contrast cleanly defines the waist break and highlights upper-body width.");
    } else if (lightDelta <= 0.14 && topC.id !== botC.id) {
      score += 4;
      label = "Soft Tonal Gradient";
    }

    if (outC) {
      const outPairsTop = (outC.bestWith || []).includes(topC.id) || outC.group === "neutral";
      const outPairsBot = (outC.bestWith || []).includes(botC.id) || outC.group === "neutral";
      if (outPairsTop && outPairsBot) {
        score += 6;
        notes.push(`${outC.name} outerwear bridges top and bottoms cohesively.`);
      } else {
        score -= 6;
        notes.push(`Try switching outerwear to Charcoal, Jet Black, or Espresso to tie all 3 layers together.`);
      }
    }

    // Shoe cohesion check (sandwich rule or grounded dark base)
    if (shoeC.id === "black" || shoeC.id === "espresso" || shoeC.id === topC.id || (outC && shoeC.id === outC.id) || shoeC.id === botC.id) {
      score += 4;
      notes.push(`Footwear (${shoeC.name}) grounds the silhouette cleanly.`);
    } else {
      score -= 4;
      notes.push(`Match footwear closer to your trousers or outerwear (${botC.name} / Jet Black) for a cleaner finish.`);
    }

    // V-Taper Silhouette Proportion Score
    let vtaper = 74;
    const topFit = outfit.topFit || "Cropped Boxy";
    const botFit = outfit.bottomFit || "Wide Pleated";
    if (topFit === "Cropped Boxy" || topFit === "Fitted / Tucked") vtaper += 14;
    else if (topFit === "Relaxed") vtaper += 7;
    else vtaper -= 6;

    if (botFit === "Wide Pleated" || botFit === "Baggy Straight") vtaper += 10;
    else if (botFit === "Relaxed Straight") vtaper += 6;
    else vtaper -= 6;

    if (outfit.hasOuterwear && (outfit.outerType || "").toLowerCase().includes("cropped")) {
      vtaper += 4;
    }

    score = Math.max(40, Math.min(99, Math.round(score)));
    vtaper = Math.max(50, Math.min(99, Math.round(vtaper)));

    return {
      harmonyScore: score,
      vtaperScore: vtaper,
      harmonyLabel: label,
      notes
    };
  }

  // Suggests 3 complete high-harmony outfits given a single owned/locked piece!
  function suggestPairingsForPiece(piece) {
    const slot = (piece.slot || "Top").toLowerCase();
    const sw = getSwatch(piece.colorId || "oatmeal");
    const partners = (sw.bestWith || ["black", "espresso", "ecru", "charcoal"]).slice(0, 4);

    if (slot === "bottoms" || slot === "trousers" || slot === "denim") {
      const c1 = partners[0] || "oatmeal";
      const c2 = partners[1] || "ecru";
      const c3 = partners[2] || "charcoal";
      return [
        {
          title: "Quiet-Luxury V-Taper (@leehk.k Formula)",
          topColor: c1,
          topType: "Heavyweight Ribbed Crewneck Knit",
          outerColor: null,
          outerType: null,
          bottomColor: sw.id,
          bottomType: piece.name,
          shoeColor: sw.temp === "warm" ? "espresso" : "black",
          shoeType: sw.temp === "warm" ? "Espresso Suede Loafers" : "Chunky Black Leather Loafers",
          stores: ["uniqlo", "hm", "zara", "cos", "vinted"]
        },
        {
          title: "Tokyo / Seoul Layered Minimalist (@sg.gen Formula)",
          topColor: "ecru",
          topType: "Heavyweight Boxy Crew Tee",
          outerColor: c3 === sw.id ? "charcoal" : c3,
          outerType: "Cropped Wool Blouson",
          bottomColor: sw.id,
          bottomType: piece.name,
          shoeColor: "black",
          shoeType: "Minimalist Leather Derbies",
          stores: ["zara", "uniqlo", "grailed", "octori"]
        },
        {
          title: "Smart-Casual Contrast (Sousa Formula)",
          topColor: c2,
          topType: "Cropped Zip Knit Polo",
          outerColor: null,
          outerType: null,
          bottomColor: sw.id,
          bottomType: piece.name,
          shoeColor: "black",
          shoeType: "Chunky Black Leather Loafers",
          stores: ["zara", "protocol", "hm", "ca"]
        }
      ];
    }

    if (slot === "outerwear" || slot === "jacket") {
      const b1 = partners.find((p) => ["black", "charcoal", "espresso", "indigo", "olive"].includes(p)) || "black";
      const b2 = partners.find((p) => p !== b1 && ["espresso", "heather_grey", "sand", "olive", "charcoal"].includes(p)) || "charcoal";
      return [
        {
          title: "Clean Layered Streetwear",
          outerColor: sw.id,
          outerType: piece.name,
          topColor: "ecru",
          topType: "Heavyweight Boxy Crew Tee",
          bottomColor: b1,
          bottomType: "Baggy Wide-Leg Denim (568 Fit)",
          shoeColor: "black",
          shoeType: "Retro Low-Profile Suede Sneakers",
          stores: ["uniqlo", "levis", "octori", "vinted"]
        },
        {
          title: "Elevated Tailored Contrast",
          outerColor: sw.id,
          outerType: piece.name,
          topColor: "oatmeal",
          topType: "Ribbed Mock-Neck Knit Sweater",
          bottomColor: b2,
          bottomType: "High-Rise Wide Pleated Trousers",
          shoeColor: b2 === "espresso" ? "espresso" : "black",
          shoeType: "Chunky Black Leather Loafers",
          stores: ["uniqlo", "zara", "protocol", "harryrosen"]
        },
        {
          title: "Thrift-Flip Heritage Mix",
          outerColor: sw.id,
          outerType: piece.name,
          topColor: "white",
          topType: "Heavyweight Boxy Long-Sleeve Tee",
          bottomColor: "olive",
          bottomType: "Wide Vintage Fatigue Trousers",
          shoeColor: "black",
          shoeType: "Minimalist Leather Derbies",
          stores: ["vinted", "grailed", "hm", "ca"]
        }
      ];
    }

    // Default: Top / Knit / Hoodie / Shirt
    const bot1 = partners.find((p) => ["espresso", "black", "charcoal", "navy", "olive"].includes(p)) || "espresso";
    const bot2 = partners.find((p) => p !== bot1 && ["heather_grey", "indigo", "charcoal", "black", "sand"].includes(p)) || "charcoal";
    const bot3 = partners.find((p) => p !== bot1 && p !== bot2) || "indigo";
    return [
      {
        title: "Signature Earth-Tonal V-Taper (@leehk.k Style)",
        topColor: sw.id,
        topType: piece.name,
        outerColor: null,
        outerType: null,
        bottomColor: bot1,
        bottomType: "High-Rise Wide Pleated Trousers",
        shoeColor: bot1 === "espresso" ? "espresso" : "black",
        shoeType: bot1 === "espresso" ? "Espresso Suede Loafers" : "Chunky Black Leather Loafers",
        stores: ["uniqlo", "zara", "hm", "harryrosen", "vinted"]
      },
      {
        title: "Boxy Streetwear Layer (Sousa / Octori Style)",
        topColor: sw.id,
        topType: piece.name,
        outerColor: "charcoal",
        outerType: "Cropped Wool Blouson",
        bottomColor: bot2,
        bottomType: "Baggy Wide-Leg Denim (568 Fit)",
        shoeColor: "black",
        shoeType: "Retro Low-Profile Suede Sneakers",
        stores: ["levis", "octori", "zara", "v0pc0k"]
      },
      {
        title: "Vintage Flea-Market Contrast (@sg.gen Style)",
        topColor: sw.id,
        topType: piece.name,
        outerColor: "washed_blue",
        outerType: "Vintage Levi's Type III Denim Jacket",
        bottomColor: bot3,
        bottomType: "Wide Vintage Fatigue Trousers",
        shoeColor: "black",
        shoeType: "Minimalist Leather Derbies",
        stores: ["vinted", "grailed", "levis", "ca"]
      }
    ];
  }

  // Builds a custom full piece blueprint from an uploaded inspiration photo + chosen garment types
  function buildCustomLookFromAnalysis({ title, creator, sourceUrl, thumbDataUrl, topColorId, bottomColorId, outerColorId, includeOuter, topType, bottomType, outerType, shoeType, shoeColorId }) {
    const topSw = getSwatch(topColorId);
    const botSw = getSwatch(bottomColorId);
    const outSw = includeOuter ? getSwatch(outerColorId) : null;
    const shoeSw = getSwatch(shoeColorId || (botSw.temp === "warm" ? "espresso" : "black"));

    const evalRes = evaluateOutfit({
      topColor: topSw.id,
      bottomColor: botSw.id,
      hasOuterwear: !!includeOuter,
      outerColor: outSw ? outSw.id : "charcoal",
      shoeColor: shoeSw.id,
      topFit: "Cropped Boxy",
      bottomFit: "Wide Pleated",
      outerType: outerType || ""
    });

    const pieces = [];
    if (includeOuter && outSw) {
      const q = `men ${outSw.name.split("/")[0].trim().toLowerCase()} ${outerType.toLowerCase()}`;
      pieces.push({
        slot: "Outerwear",
        name: `${outSw.name.split("/")[0].trim()} ${outerType}`,
        colorId: outSw.id,
        fitSpec: "Matched from uploaded inspiration outer layer; structured boxy shoulder drape",
        searchQuery: q,
        tiers: [
          { tier: "High-Street", storeId: "zara", label: `Zara ${outerType}`, estPrice: "EUR 79 - 119", query: q },
          { tier: "High-Street", storeId: "uniqlo", label: `Uniqlo ${outerType}`, estPrice: "EUR 59 - 79", query: q },
          { tier: "Thrift", storeId: "vinted", label: `Vinted ${outSw.name.split("/")[0].trim()} ${outerType}`, estPrice: "EUR 28 - 55", query: q },
          { tier: "Archive", storeId: "grailed", label: `Grailed ${outerType}`, estPrice: "EUR 65+", query: q }
        ]
      });
    }

    const topQ = `men ${topSw.name.split("/")[0].trim().toLowerCase()} ${topType.toLowerCase()}`;
    pieces.push({
      slot: "Top",
      storeId: "uniqlo",
      name: `${topSw.name.split("/")[0].trim()} ${topType}`,
      colorId: topSw.id,
      fitSpec: "Matched directly from photo upper zone; cropped or tucked cleanly at waistband for V-taper",
      searchQuery: topQ,
      tiers: [
        { tier: "High-Street", storeId: "uniqlo", label: `Uniqlo ${topType}`, estPrice: "EUR 24 - 49", query: topQ },
        { tier: "High-Street", storeId: "hm", label: `H&M ${topType}`, estPrice: "EUR 25 - 45", query: topQ },
        { tier: "High-Street", storeId: "zara", label: `Zara ${topType}`, estPrice: "EUR 39 - 59", query: topQ },
        { tier: "Thrift", storeId: "vinted", label: `Vinted ${topSw.name.split("/")[0].trim()} ${topType}`, estPrice: "EUR 15 - 30", query: topQ },
        { tier: "Niche", storeId: "octori", label: `Octori ${topType}`, estPrice: "EUR 45 - 85", query: topType.toLowerCase() },
        { tier: "Elevated", storeId: "harryrosen", label: `Harry Rosen ${topType}`, estPrice: "EUR 140+", query: topQ }
      ]
    });

    const botQ = `men ${botSw.name.split("/")[0].trim().toLowerCase()} ${bottomType.toLowerCase()}`;
    const isDenim = bottomType.toLowerCase().includes("denim");
    pieces.push({
      slot: "Bottoms",
      storeId: isDenim ? "levis" : "uniqlo",
      name: `${botSw.name.split("/")[0].trim()} ${bottomType}`,
      colorId: botSw.id,
      fitSpec: "Matched directly from photo lower zone; high-rise relaxed wide silhouette",
      searchQuery: botQ,
      tiers: [
        ...(isDenim
          ? [{ tier: "Denim", storeId: "levis", label: `Levi's ${bottomType}`, estPrice: "EUR 99 - 119", query: `${botSw.name.split("/")[0].trim().toLowerCase()} loose relaxed jeans` }]
          : [{ tier: "High-Street", storeId: "uniqlo", label: `Uniqlo Wide Pleated Trousers`, estPrice: "EUR 49", query: botQ }]),
        { tier: "High-Street", storeId: "zara", label: `Zara ${bottomType}`, estPrice: "EUR 49", query: botQ },
        { tier: "Budget", storeId: "ca", label: `C&A ${bottomType}`, estPrice: "EUR 35", query: botQ },
        { tier: "Thrift", storeId: "vinted", label: `Vinted ${botSw.name.split("/")[0].trim()} ${bottomType}`, estPrice: "EUR 18 - 35", query: botQ },
        { tier: "Elevated", storeId: "protocol", label: `Protocol ${bottomType}`, estPrice: "EUR 110", query: botQ }
      ]
    });

    const shoeQ = `men ${shoeSw.name.split("/")[0].trim().toLowerCase()} ${shoeType.toLowerCase()}`;
    pieces.push({
      slot: "Footwear",
      storeId: "zara",
      name: `${shoeSw.name.split("/")[0].trim()} ${shoeType}`,
      colorId: shoeSw.id,
      fitSpec: "Grounded footwear tone matched to trouser/hardware palette",
      searchQuery: shoeQ,
      tiers: [
        { tier: "High-Street", storeId: "zara", label: `Zara ${shoeType}`, estPrice: "EUR 69 - 89", query: shoeQ },
        { tier: "All Stores", storeId: "google_shop", label: `Compare Prices Online`, estPrice: "All Budgets", query: shoeQ },
        { tier: "Thrift", storeId: "vinted", label: `Vinted ${shoeType}`, estPrice: "EUR 35 - 65", query: shoeQ }
      ]
    });

    return {
      id: "custom-" + Date.now(),
      custom: true,
      title: title || `${topSw.name.split("/")[0].trim()} & ${botSw.name.split("/")[0].trim()} Fit Match`,
      creator: creator || "Uploaded Inspiration",
      platform: "Custom Upload",
      sourceUrl: sourceUrl || "",
      image: thumbDataUrl || null,
      vibe: evalRes.harmonyLabel,
      season: "Custom Match",
      vtaperScore: evalRes.vtaperScore,
      harmonyLabel: evalRes.harmonyLabel,
      palette: [outSw ? outSw.id : null, topSw.id, botSw.id, shoeSw.id].filter(Boolean),
      silhouetteNote: evalRes.notes.join(" "),
      stylingTips: [
        `Upper zone detected as ${topSw.name} (${topSw.hex}); lower zone matched to ${botSw.name} (${botSw.hex}).`,
        "Use the Vinted & Grailed thrift links first to find 100% natural cotton/wool pieces at 70% off retail.",
        "Keep belt and watch strap matched to your footwear or trouser shade for an effortless finish."
      ],
      pieces
    };
  }

  // Editorial minimalist SVG silhouette preview for Builder & non-photo Lookbooks
  function renderSilhouetteSvg(outfit, compact = false) {
    const topHex = getSwatch(outfit.topColor).hex;
    const botHex = getSwatch(outfit.bottomColor).hex;
    const outHex = outfit.hasOuterwear ? getSwatch(outfit.outerColor).hex : null;
    const shoeHex = getSwatch(outfit.shoeColor || "black").hex;
    const beltHex = outfit.bottomColor === "espresso" || outfit.bottomColor === "chocolate" || outfit.bottomColor === "sand" ? "#3B2418" : "#181A20";
    const isWide = (outfit.bottomFit || "Wide Pleated").toLowerCase().includes("wide") || (outfit.bottomFit || "").toLowerCase().includes("baggy");
    const isCropped = (outfit.topFit || "Cropped Boxy").toLowerCase().includes("cropped") || (outfit.topFit || "").toLowerCase().includes("fitted");

    const topBottomY = isCropped ? 148 : 162;
    const legOuterL = isWide ? 72 : 82;
    const legOuterR = isWide ? 168 : 158;
    const legHemL = isWide ? 66 : 84;
    const legHemR = isWide ? 174 : 156;

    const strokeCol = "rgba(255,255,255,0.22)";
    const vb = compact ? "24 16 192 288" : "0 0 240 320";

    return `
      <svg viewBox="${vb}" class="silhouette-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Outfit Silhouette Preview">
        <defs>
          <linearGradient id="bgShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#12141c"/>
            <stop offset="100%" stop-color="#090a0e"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="240" height="320" rx="12" fill="url(#bgShade)"/>
        <!-- Subtle Rule of Thirds guide lines -->
        <line x1="22" y1="${topBottomY}" x2="218" y2="${topBottomY}" stroke="rgba(88,101,242,0.28)" stroke-dasharray="3 4" stroke-width="1"/>
        <!-- Minimal Head / Neck -->
        <circle cx="120" cy="40" r="14" fill="#1e222d" stroke="rgba(255,255,255,0.12)" stroke-width="1.2"/>
        <rect x="113" y="53" width="14" height="10" rx="3" fill="#1e222d"/>

        <!-- Base Top (V-Taper Broad Shoulders -> Tapered Waist) -->
        <path d="M 96 62 L 66 74 L 50 132 L 70 136 L 82 96 L 86 ${topBottomY} L 154 ${topBottomY} L 158 96 L 170 136 L 190 132 L 174 74 L 144 62 Q 120 71 96 62 Z"
              fill="${topHex}" stroke="${strokeCol}" stroke-width="1.4" stroke-linejoin="round"/>
        <!-- Subtle vertical rib / placket detail -->
        <line x1="120" y1="68" x2="120" y2="104" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>
        <circle cx="120" cy="76" r="1.8" fill="rgba(0,0,0,0.45)"/>
        <circle cx="120" cy="86" r="1.8" fill="rgba(0,0,0,0.45)"/>
        <circle cx="120" cy="96" r="1.8" fill="rgba(0,0,0,0.45)"/>

        ${outHex ? `
        <!-- Open Cropped / Structured Outerwear Layer -->
        <path d="M 94 61 L 62 74 L 46 138 L 68 142 L 80 96 L 81 ${topBottomY + 4} L 106 ${topBottomY + 4} L 105 70 Z"
              fill="${outHex}" stroke="${strokeCol}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M 146 61 L 178 74 L 194 138 L 172 142 L 160 96 L 159 ${topBottomY + 4} L 134 ${topBottomY + 4} L 135 70 Z"
              fill="${outHex}" stroke="${strokeCol}" stroke-width="1.4" stroke-linejoin="round"/>
        ` : ""}

        <!-- Watch accent on wrist -->
        <rect x="52" y="128" width="14" height="5" rx="2" fill="#4A3224"/>
        <rect x="56" y="126.5" width="6" height="8" rx="1.5" fill="#D4D9E2" stroke="#141518" stroke-width="0.8"/>

        <!-- Belt + Brushed Silver Buckle -->
        <rect x="85" y="${topBottomY - 1}" width="70" height="8" rx="2" fill="${beltHex}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
        <rect x="114" y="${topBottomY - 1.5}" width="12" height="9" rx="1.5" fill="none" stroke="#CFD5DF" stroke-width="1.8"/>

        <!-- Trousers (High-Rise Wide or Relaxed) -->
        <path d="M 85 ${topBottomY + 7} L 155 ${topBottomY + 7} L ${legOuterR} 214 L ${legHemR} 274 L 130 274 L 122 192 L 118 192 L 110 274 L ${legHemL} 274 L ${legOuterL} 214 Z"
              fill="${botHex}" stroke="${strokeCol}" stroke-width="1.4" stroke-linejoin="round"/>
        <!-- Pleat lines -->
        <line x1="102" y1="${topBottomY + 12}" x2="${isWide ? 94 : 99}" y2="232" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
        <line x1="138" y1="${topBottomY + 12}" x2="${isWide ? 146 : 141}" y2="232" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>

        <!-- Footwear -->
        <path d="M ${legHemL + 4} 274 L 108 274 L 106 289 Q 86 293 ${legHemL - 2} 288 Z" fill="${shoeHex}" stroke="${strokeCol}" stroke-width="1.2"/>
        <path d="M 132 274 L ${legHemR - 4} 274 L ${legHemR + 2} 288 Q 154 293 134 289 Z" fill="${shoeHex}" stroke="${strokeCol}" stroke-width="1.2"/>
      </svg>
    `;
  }

  return {
    hexToRgb,
    rgbToHex,
    rgbToLab,
    ciede2000,
    labDeltaE,
    describeExactHexColor,
    classifyHueFamily,
    extractGarmentVisualSignature,
    analyzeImageRegion,
    computeVisualFingerprintSimilarity,
    getSwatch,
    nearestPaletteSwatch,
    analyzeInspirationImage,
    evaluateOutfit,
    suggestPairingsForPiece,
    buildCustomLookFromAnalysis,
    renderSilhouetteSvg
  };
})();
