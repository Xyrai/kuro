// Kuro - Personal Color Season Analyzer, Mirror Selfie Fit Critique CV, Combinatorial Capsule Optimizer
// & Practical Garment / Silhouette Intelligence
window.KuroMastery = (function () {
  const PERSONAL_SEASONS = {
    cool_winter: {
      id: "cool_winter",
      name: "Cool Winter",
      subtitle: "High Contrast · Cool Undertone",
      summary: "Crisp high-contrast cool tones sharpen your jawline and eyes. Avoid muddy warm yellows or washed-out beige near your face.",
      powerColors: ["black", "white", "charcoal", "navy", "burgundy", "forest", "heather_grey", "indigo"],
      avoidColors: ["camel", "sand", "oatmeal", "olive"],
      metal: "Brushed Silver, Platinum, White Gold, Steel",
      celebs: "Cha Eun-woo, Jennie (BLACKPINK), Jungkook, Kendall Jenner, Hyunjin"
    },
    warm_autumn: {
      id: "warm_autumn",
      name: "Warm Autumn",
      subtitle: "Rich Earth Depth · Warm Undertone",
      summary: "Warm earth neutrals and deep organic shades give your skin an effortless luxury glow. Swap stark optic white for ecru/cream.",
      powerColors: ["espresso", "oatmeal", "ecru", "camel", "olive", "forest", "chocolate", "sand", "burgundy"],
      avoidColors: ["white", "heather_grey"],
      metal: "Brushed Gold, Antique Brass, Warm Bronze, Espresso Leather",
      celebs: "V / Taehyung, @leehk.k, Hailey Bieber, Sofia Richie, Mingyu"
    },
    soft_summer: {
      id: "soft_summer",
      name: "Soft Summer",
      subtitle: "Muted & Harmonious · Cool/Neutral Undertone",
      summary: "Dusty, muted cool tones and soft tonal contrast look ultra-expensive on you without overpowering your features.",
      powerColors: ["heather_grey", "charcoal", "washed_blue", "navy", "taupe", "ecru", "indigo", "white"],
      avoidColors: ["camel", "chocolate", "burgundy"],
      metal: "Brushed Silver, Matte Steel, Soft Pewter",
      celebs: "Kentaro Sakaguchi, Sunghoon, Rose, Matilda Djerf, Timothee Chalamet"
    },
    bright_spring: {
      id: "bright_spring",
      name: "Clear Spring",
      subtitle: "Fresh Clarity · Warm/Neutral Undertone",
      summary: "Clean warm creams, crisp whites, fresh denim blues, and warm camel keep your complexion bright and energetic.",
      powerColors: ["ecru", "white", "washed_blue", "navy", "sand", "camel", "oatmeal", "olive", "black"],
      avoidColors: ["taupe", "charcoal"],
      metal: "Champagne Gold, Mixed Silver + Gold, Tan Leather",
      celebs: "Jang Wonyoung, Song Kang, Mark Lee, Byeon Woo-seok, David Laid"
    }
  };

  function classifySeasonManual({ undertone = "neutral", contrast = "medium" }) {
    if (undertone === "cool") return contrast === "soft" ? PERSONAL_SEASONS.soft_summer : PERSONAL_SEASONS.cool_winter;
    if (undertone === "warm") return contrast === "high" ? PERSONAL_SEASONS.bright_spring : PERSONAL_SEASONS.warm_autumn;
    return contrast === "high" ? PERSONAL_SEASONS.cool_winter : contrast === "soft" ? PERSONAL_SEASONS.soft_summer : PERSONAL_SEASONS.warm_autumn;
  }

  // Computes Individual Typology Angle (ITA deg) + Lab b*/a* undertone from a sampled skin RGB hex
  function analyzeSkinHexToSeason(hex, contrast = "medium") {
    const ce = window.KuroColorEngine;
    const rgb = ce.hexToRgb(hex);
    const [L, a, b] = ce.rgbToLab(rgb.r, rgb.g, rgb.b);
    const ita = Math.atan2(L - 50, Math.max(0.5, b)) * (180 / Math.PI);
    // Higher b* relative to a* indicates warm golden/olive undertone; lower b* / pinkish a* indicates cool undertone
    const warmRatio = b - a * 1.05;
    let undertone = "neutral";
    if (warmRatio >= 6.5) undertone = "warm";
    else if (warmRatio <= 2.0) undertone = "cool";

    const season = classifySeasonManual({ undertone, contrast });
    return {
      season,
      undertone,
      itaDeg: Math.round(ita),
      lab: [Math.round(L), Math.round(a), Math.round(b)],
      hex
    };
  }

  // ==================== MIRROR SELFIE "RATE MY FIT" CV CRITIQUE ENGINE ====================
  // Scans vertical horizontal bands to detect:
  // 1) Actual waist-break transition row (y=32%..66%) -> Rule of Thirds (1/3 to 2/3) ratio
  // 2) Upper vs Lower perceptual CIEDE2000 value contrast
  // 3) 3-Color Luxury Cap discipline
  // 4) Upper vs Lower 2D Structure Tensor texture contrast depth
  function critiqueMirrorSelfie(fileOrDataUrl, userSeasonId = "") {
    const ce = window.KuroColorEngine;
    return new Promise((resolve, reject) => {
      const runOnSrc = (src) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          try {
            const aw = 140;
            const ah = Math.max(150, Math.min(240, Math.round((img.height / Math.max(1, img.width)) * aw)));
            const ac = document.createElement("canvas");
            ac.width = aw;
            ac.height = ah;
            const actx = ac.getContext("2d");
            actx.drawImage(img, 0, 0, aw, ah);
            const data = actx.getImageData(0, 0, aw, ah).data;

            // Compute row-by-row mean Lab along central torso/leg column (x=28%..72%)
            const rowLabs = [];
            const x0 = Math.floor(aw * 0.30);
            const x1 = Math.floor(aw * 0.70);
            for (let y = 0; y < ah; y++) {
              let sL = 0, sA = 0, sB = 0, cnt = 0;
              for (let x = x0; x < x1; x += 2) {
                const i = (y * aw + x) * 4;
                if (data[i + 3] < 160) continue;
                const lab = ce.rgbToLab(data[i], data[i + 1], data[i + 2]);
                sL += lab[0]; sA += lab[1]; sB += lab[2]; cnt++;
              }
              rowLabs.push(cnt ? [sL / cnt, sA / cnt, sB / cnt] : [50, 0, 0]);
            }

            // Detect waist-break boundary inside garment span (y=16%..94%) by max window CIEDE2000 jump in y=34%..66%
            const bodyTop = Math.floor(ah * 0.16);
            const bodyBot = Math.floor(ah * 0.94);
            const bodyH = Math.max(20, bodyBot - bodyTop);
            let bestY = Math.floor(ah * 0.48);
            let bestJump = 0;
            const win = Math.max(4, Math.floor(ah * 0.04));
            for (let y = Math.floor(ah * 0.34); y < Math.floor(ah * 0.66); y++) {
              const above = rowLabs[Math.max(0, y - win)];
              const below = rowLabs[Math.min(ah - 1, y + win)];
              const jump = ce.ciede2000(above, below);
              if (jump > bestJump) {
                bestJump = jump;
                bestY = y;
              }
            }

            const waistFrac = Math.max(0.24, Math.min(0.62, (bestY - bodyTop) / bodyH));
            const upperPct = Math.round(waistFrac * 100);
            const lowerPct = 100 - upperPct;

            // Analyze upper & lower visual signatures around detected waist break
            const splitNorm = bestY / ah;
            const upperSig = ce.extractGarmentVisualSignature(data, aw, ah, {
              x: 0.24, y: 0.20, w: 0.52, h: Math.max(0.18, splitNorm - 0.22)
            });
            const lowerSig = ce.extractGarmentVisualSignature(data, aw, ah, {
              x: 0.24, y: Math.min(0.76, splitNorm + 0.03), w: 0.52, h: Math.max(0.18, 0.93 - (splitNorm + 0.03))
            });
            const shoeSig = ce.extractGarmentVisualSignature(data, aw, ah, {
              x: 0.24, y: 0.87, w: 0.52, h: 0.11
            });

            const upperSw = ce.nearestPaletteSwatch(upperSig.primaryHex);
            const lowerSw = ce.nearestPaletteSwatch(lowerSig.primaryHex);
            const shoeSw = ce.nearestPaletteSwatch(shoeSig.primaryHex);

            // 1. Proportion Score (Ideal Rule of Thirds: 33%..42% upper / 58%..67% lower)
            let propScore = 88;
            let propFeedback = "";
            if (bestJump < 8) {
              // Monochrome tonal column
              propScore = 93;
              propFeedback = "Clean tonal monochrome column elongates your frame seamlessly.";
            } else if (upperPct >= 31 && upperPct <= 42) {
              propScore = 97;
              propFeedback = `Textbook ${upperPct}/${lowerPct} Rule of Thirds split elongates your legs and sharpens shoulder width.`;
            } else if (upperPct > 42 && upperPct <= 49) {
              propScore = 84;
              propFeedback = `Waist break sits near ${upperPct}/${lowerPct} (close to 50/50). Tucking or cropping your top 3-4cm higher will instantly sharpen the 1/3 ratio.`;
            } else if (upperPct > 49) {
              propScore = 72;
              propFeedback = `Long upper line (${upperPct}/${lowerPct}) shortens your legs visually. Try a French tuck, belt, or cropped outer layer.`;
            } else {
              propScore = 91;
              propFeedback = `High cropped ${upperPct}/${lowerPct} waist break creates dramatic leg length.`;
            }

            // 2. Color Harmony & Value Contrast Score
            const pairDeltaE = ce.ciede2000(upperSig.primaryLab, lowerSig.primaryLab);
            const colorEv = ce.evaluateOutfit({
              topColor: upperSw.id,
              bottomColor: lowerSw.id,
              hasOuterwear: false,
              shoeColor: shoeSw.id,
              topFit: upperPct <= 43 ? "Cropped Boxy" : "Relaxed",
              bottomFit: "Wide Pleated"
            });
            let colorScore = colorEv.harmonyScore;
            if (pairDeltaE >= 28) colorScore = Math.min(98, colorScore + 5);
            const distinctIds = new Set([upperSw.id, lowerSw.id, shoeSw.id]);
            if (distinctIds.size <= 3) colorScore = Math.min(99, colorScore + 3);

            // Personal Color Season check
            let seasonNote = "";
            if (userSeasonId && PERSONAL_SEASONS[userSeasonId]) {
              const ps = PERSONAL_SEASONS[userSeasonId];
              if (ps.powerColors.includes(upperSw.id)) {
                colorScore = Math.min(99, colorScore + 4);
                seasonNote = `Top shade (${upperSw.name.split("/")[0].trim()}) is in your ${ps.name} power palette.`;
              } else if (ps.avoidColors.includes(upperSw.id)) {
                colorScore = Math.max(65, colorScore - 5);
                seasonNote = `Tip: ${upperSw.name.split("/")[0].trim()} sits outside your ${ps.name} face palette; frame your collar with ${ps.powerColors.slice(0, 2).map((c) => ce.getSwatch(c).name.split("/")[0].trim()).join(" or ")}.`;
              }
            }

            // 3. Texture Contrast Depth Score
            let texScore = 88;
            let texNote = `Upper texture read as ${upperSig.texture}; lower read as ${lowerSig.texture}.`;
            if (upperSig.texture !== lowerSig.texture) {
              texScore = 96;
              texNote = `Great editorial texture contrast (${upperSig.texture} top vs ${lowerSig.texture} bottoms) adds real visual depth.`;
            } else if (upperSig.texture === "ribbed" || upperSig.texture === "knit" || upperSig.texture === "sheen") {
              texScore = 92;
              texNote = `Visible ${upperSig.texture} fabric texture elevates the look above flat basics.`;
            } else {
              texScore = 82;
              texNote = "Both zones read smooth matte. Adding a ribbed knit, leather belt, suede shoe, or silver chain will add 0.1% texture depth.";
            }

            const overall = Math.max(55, Math.min(99, Math.round(propScore * 0.38 + colorScore * 0.37 + texScore * 0.25)));
            const grade = overall >= 93 ? "TOP 0.1% HEAD-TURNER"
              : overall >= 87 ? "STRONG EDITORIAL FIT"
              : overall >= 79 ? "CLEAN · EASY UPGRADES"
              : "NEEDS PROPORTION / COLOR TWEAK";

            const fixes = [];
            if (upperPct > 43 && bestJump >= 8) {
              fixes.push("Shorten the top hem 3-5cm (tuck, fold ribbed cuff inward, or layer a cropped jacket) to hit the 1/3 to 2/3 golden ratio.");
            }
            if (upperSig.texture === "smooth" && lowerSig.texture === "smooth") {
              fixes.push("Introduce one tactile contrast piece: heavy ribbed knitwear, suede loafers, full-grain leather belt, or brushed silver chain.");
            }
            if (pairDeltaE < 14 && upperSig.texture === lowerSig.texture) {
              fixes.push("Low value contrast + flat texture: peek 1.5cm of crisp ecru/white tee at the collar or waist to cleanly separate top and bottoms.");
            }
            if (seasonNote) fixes.push(seasonNote);
            if (fixes.length < 2) {
              fixes.push("Match belt leather + watch strap + shoe tone, and keep metal hardware (buckle, ring, chain) unified for a luxury finish.");
            }

            // Build display thumbnail
            const tw = Math.min(420, img.width);
            const th = Math.round((img.height / Math.max(1, img.width)) * tw);
            const tc = document.createElement("canvas");
            tc.width = tw;
            tc.height = th;
            tc.getContext("2d").drawImage(img, 0, 0, tw, th);

            resolve({
              thumbDataUrl: tc.toDataURL("image/jpeg", 0.85),
              overall,
              grade,
              propScore,
              colorScore,
              texScore,
              upperPct,
              lowerPct,
              waistLineNorm: splitNorm,
              upperSw,
              lowerSw,
              shoeSw,
              upperHex: upperSig.primaryHex,
              lowerHex: lowerSig.primaryHex,
              upperTex: upperSig.texture,
              lowerTex: lowerSig.texture,
              propFeedback,
              texNote,
              colorLabel: colorEv.harmonyLabel,
              fixes
            });
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("Could not decode selfie."));
        img.src = src;
      };
      if (typeof fileOrDataUrl === "string") runOnSrc(fileOrDataUrl);
      else {
        const rd = new FileReader();
        rd.onload = () => runOnSrc(rd.result);
        rd.onerror = () => reject(new Error("Failed to read file."));
        rd.readAsDataURL(fileOrDataUrl);
      }
    });
  }

  // ==================== COMBINATORIAL CAPSULE WARDROBE OPTIMIZER ====================
  // Greedy set-cover optimization over the 597-item catalog:
  // Selects 3 Tops + 2 Bottoms + 1 Outerwear + 1 Footwear + 1 Accessory within budget
  // maximizing total >= 90/100 outfits unlocked per Euro!
  function optimizeCapsuleWardrobe({ catalog, vibe = "all", gender = "all", budgetEur = 450, seasonId = "" }) {
    const si = window.KuroStyleIntel;
    const season = seasonId ? PERSONAL_SEASONS[seasonId] : null;
    const powerSet = season ? new Set(season.powerColors) : null;

    const filterSlot = (slot) => {
      let pool = catalog.filter((x) => {
        if (x.slot !== slot) return false;
        if (gender !== "all" && x.gender && x.gender !== gender && x.gender !== "unisex") return false;
        return true;
      });
      if (vibe !== "all") {
        const vibePool = pool.filter((x) => {
          const n = `${x.name} ${x.material} ${x.styleCat || ""}`.toLowerCase();
          if (x.styleCat === vibe) return true;
          if (vibe === "kpop") return /knit|hoodie|cardigan|pleated|wide|baggy|coat|blouson|oxford/.test(n);
          if (vibe === "tokyo") return /oxford|chore|utility|chino|denim|cargo|trench|wide/.test(n);
          if (vibe === "gym") return /hoodie|sweat|airism|jogger|dri-fit|compression|t-shirt|sneaker/.test(n);
          if (vibe === "home") return /cotton|hoodie|sweat|cardigan|linen|jogger|relaxed/.test(n);
          if (vibe === "quiet") return /wool|merino|cashmere|pleated|loafer|coat|polo|linen/.test(n);
          if (vibe === "streetwear") return /boxy|oversized|baggy|hoodie|leather|denim|cargo/.test(n);
          return false;
        });
        if (vibePool.length >= 4) pool = vibePool;
      }
      return pool;
    };

    const tops = filterSlot("Top");
    const bots = filterSlot("Bottoms");
    const outers = filterSlot("Outerwear");
    const shoes = filterSlot("Footwear");
    const accs = filterSlot("Accessories");

    // Score each candidate's versatility against the opposite slot + season power colors + price efficiency
    const scoreBot = (b) => {
      let avg = 0;
      const sample = tops.slice(0, 24);
      for (const t of sample) avg += si.evaluateRealOutfit(null, t, b, null).overall;
      avg = sample.length ? avg / sample.length : 88;
      const neutBonus = ["black", "espresso", "charcoal", "navy", "indigo", "heather_grey"].includes(b.colorId) ? 5 : 0;
      const pricePenalty = Math.max(0, ((Number(b.priceEur) || 50) - budgetEur * 0.16) * 0.08);
      return avg + neutBonus - pricePenalty;
    };
    const rankedBots = bots.map((b) => ({ it: b, s: scoreBot(b) })).sort((a, b) => b.s - a.s);
    const chosenBots = [];
    for (const r of rankedBots) {
      if (chosenBots.length >= 2) break;
      if (chosenBots.some((x) => x.colorId === r.it.colorId)) continue;
      if ((Number(r.it.priceEur) || 40) > budgetEur * 0.25 && chosenBots.length > 0) continue;
      chosenBots.push(r.it);
    }
    if (!chosenBots.length && rankedBots[0]) chosenBots.push(rankedBots[0].it);

    // Pick 3 Tops that maximize average compatibility with chosenBots + season power colors + distinct shades
    const rankedTops = tops.map((t) => {
      let sum = 0;
      for (const b of chosenBots) sum += si.evaluateRealOutfit(null, t, b, null).overall;
      const avg = chosenBots.length ? sum / chosenBots.length : 88;
      const seasonBonus = powerSet && powerSet.has(t.colorId) ? 7 : 0;
      const pricePenalty = Math.max(0, ((Number(t.priceEur) || 35) - budgetEur * 0.14) * 0.09);
      return { it: t, s: avg + seasonBonus - pricePenalty };
    }).sort((a, b) => b.s - a.s);

    const chosenTops = [];
    let spent = chosenBots.reduce((s, x) => s + (Number(x.priceEur) || 0), 0);
    for (const r of rankedTops) {
      if (chosenTops.length >= 3) break;
      if (chosenTops.some((x) => x.colorId === r.it.colorId)) continue;
      const p = Number(r.it.priceEur) || 30;
      if (spent + p <= budgetEur * 0.68 || chosenTops.length < 2) {
        chosenTops.push(r.it);
        spent += p;
      }
    }

    // Pick 1 Outerwear that bridges all chosen tops & bottoms within remaining budget
    const remForOuter = Math.max(45, budgetEur - spent - 85);
    const rankedOuters = outers
      .filter((o) => (Number(o.priceEur) || 70) <= remForOuter * 1.15)
      .map((o) => {
        let sum = 0, cnt = 0;
        for (const t of chosenTops) for (const b of chosenBots) { sum += si.evaluateRealOutfit(o, t, b, null).overall; cnt++; }
        const seasonBonus = powerSet && powerSet.has(o.colorId) ? 5 : 0;
        return { it: o, s: (cnt ? sum / cnt : 88) + seasonBonus };
      })
      .sort((a, b) => b.s - a.s);
    const chosenOuter = rankedOuters[0] ? rankedOuters[0].it : (outers[0] || null);
    if (chosenOuter) spent += Number(chosenOuter.priceEur) || 0;

    // Pick 1 Shoe & 1 Accessory fitting remaining budget
    const shoeTarget = chosenBots.some((b) => b.colorId === "espresso") ? "espresso" : "black";
    const rankedShoes = shoes
      .map((sh) => ({ it: sh, s: (sh.colorId === shoeTarget ? 20 : 10) - Math.max(0, (Number(sh.priceEur) || 70) - Math.max(40, budgetEur - spent)) * 0.2 }))
      .sort((a, b) => b.s - a.s);
    const chosenShoe = vibe === "home" ? null : (rankedShoes[0] ? rankedShoes[0].it : null);
    if (chosenShoe) spent += Number(chosenShoe.priceEur) || 0;

    const chosenAcc = accs.find((a) => (Number(a.priceEur) || 20) <= Math.max(30, budgetEur - spent)) || accs[0] || null;
    if (chosenAcc) spent += Number(chosenAcc.priceEur) || 0;

    // Enumerate all unlocked high-harmony combinations (>= 88/100)
    const unlockedCombos = [];
    const outerOpts = chosenOuter ? [null, chosenOuter] : [null];
    for (const o of outerOpts) {
      for (const t of chosenTops) {
        for (const b of chosenBots) {
          const ev = si.evaluateRealOutfit(o, t, b, chosenShoe);
          if (ev.overall >= 88) {
            unlockedCombos.push({ outer: o, top: t, bot: b, shoe: chosenShoe, acc: chosenAcc, eval: ev });
          }
        }
      }
    }
    unlockedCombos.sort((a, b) => b.eval.overall - a.eval.overall);
    const pieces = [...(chosenOuter ? [chosenOuter] : []), ...chosenTops, ...chosenBots, ...(chosenShoe ? [chosenShoe] : []), ...(chosenAcc ? [chosenAcc] : [])];
    const totalCost = pieces.reduce((s, p) => s + (Number(p.priceEur) || 0), 0);

    return {
      pieces,
      totalCost,
      unlockedCount: unlockedCombos.length,
      costPerOutfit: unlockedCombos.length ? (totalCost / unlockedCombos.length) : totalCost,
      topCombos: unlockedCombos.slice(0, 6)
    };
  }

  // ==================== PRACTICAL GARMENT & SILHOUETTE INTELLIGENCE ====================
  // Applies fashion construction, silhouette, and retail-tier intelligence directly onto items & looks
  function classifyGarmentMeta(piece) {
    if (!piece) return { construction: "Ready-to-Wear", silhouette: "Balanced", tier: "Retail", tip: "" };
    const n = `${piece.name || ""} ${piece.material || ""}`.toLowerCase();
    const st = (piece.storeId || "").toLowerCase();

    let construction = "Ready-to-Wear";
    if (/linen/.test(n)) construction = "Resort Linen";
    else if (/cashmere|merino|lambswool|wool/.test(n)) construction = "Tailored Wool";
    else if (/knit|ribbed|cardigan|jumper|sweater|cable|waffle/.test(n)) construction = "Knitwear";
    else if (/selvedge|rigid|denim|jean/.test(n)) construction = "Rigid Denim";
    else if (/leather|suede/.test(n)) construction = "Leather / Suede";
    else if (/fleece|terry|sweat|hoodie/.test(n)) construction = "Heavy Fleece";
    else if (/poplin|oxford|broadcloth|twill|chino/.test(n)) construction = "Crisp Woven";

    let silhouette = "Balanced Cut";
    if (/cropped|boxy|blouson|bomber|racer/.test(n)) silhouette = "1/3 Boxy Cropped";
    else if (/wide|baggy|loose|pleated|barrel|parachute|culotte/.test(n)) silhouette = "Wide Drape";
    else if (/trench|overcoat|long coat|a-line/.test(n)) silhouette = "A-Line Flow";
    else if (/oversized|relaxed|drop/.test(n)) silhouette = "Relaxed Architectural";
    else if (/slim|fitted|compression|mini/.test(n)) silhouette = "Sculpted Fit";

    let tier = "High-Street";
    if (["uniqlo", "cos", "arket", "octori"].includes(st)) tier = "DTC Specialist";
    else if (["massimodutti", "carhartt", "levis", "mango", "zara"].includes(st)) tier = "Elevated Retail";
    else if (["nike", "adidas", "gymshark"].includes(st)) tier = "Activewear Lab";

    return { construction, silhouette, tier };
  }

  function classifyLookSilhouette(look, pieces) {
    const names = `${(look && look.title) || ""} ${(look && look.vibe) || ""} ${(pieces || []).map((p) => p.name || "").join(" ")}`.toLowerCase();
    if (/linen|resort|cruise|cuban/.test(names)) return "Resort Drape";
    if (/trench|overcoat|wool coat/.test(names)) return "A-Line Elongated";
    if (/cropped|blouson|bomber|leather|boxy/.test(names) && /wide|pleated|baggy|loose/.test(names)) return "1/3 Boxy + Wide";
    if (/compression|dri-fit|gym|pilates|pump|athletic/.test(names)) return "V-Taper Athleisure";
    if (/lounge|home|wfh|fleece/.test(names)) return "Relaxed Cozy";
    if (/pleated|tailored|merino|loafer/.test(names)) return "Tailored 1/3 Column";
    if (/baggy|cargo|skate|y2k|street/.test(names)) return "Wide Street Proportions";
    return "1/3 V-Taper";
  }

  return {
    PERSONAL_SEASONS,
    classifySeasonManual,
    analyzeSkinHexToSeason,
    critiqueMirrorSelfie,
    optimizeCapsuleWardrobe,
    classifyGarmentMeta,
    classifyLookSilhouette
  };
})();
