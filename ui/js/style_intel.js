// Kuro - Style Intelligence: Brand Size Translator, Weather Outfit Matcher, Wardrobe Multiplier & Pro Thrift Sniper

window.KuroStyleIntel = (function () {
  const STAPLE_CANDIDATES = [
    { name: "Oatmeal Chunky Ribbed Raglan Henley", slot: "Top", colorId: "oatmeal", store: "H&M / Uniqlo / Vinted", estPrice: "EUR 25 - 45", query: "men oatmeal beige chunky ribbed henley sweater" },
    { name: "Deep Espresso Wide Pleated Trousers", slot: "Bottoms", colorId: "espresso", store: "Uniqlo / Zara / Vinted", estPrice: "EUR 28 - 49", query: "men dark brown espresso wide pleated trousers" },
    { name: "Heather Grey Wide Pleated Trousers", slot: "Bottoms", colorId: "heather_grey", store: "Uniqlo / Zara", estPrice: "EUR 35 - 49", query: "men grey wide pleated trousers" },
    { name: "Cropped Black Zip Knit Polo", slot: "Top", colorId: "black", store: "Zara / H&M / Protocol", estPrice: "EUR 35 - 55", query: "men black zip knit polo cropped" },
    { name: "Heavyweight Cropped Charcoal Hoodie", slot: "Top", colorId: "charcoal", store: "Octori / Uniqlo", estPrice: "EUR 49 - 85", query: "men heavyweight cropped boxy hoodie charcoal" },
    { name: "Washed Charcoal Cropped Wool Blouson", slot: "Outerwear", colorId: "charcoal", store: "Zara / Uniqlo / Grailed", estPrice: "EUR 69 - 110", query: "men cropped wool zip blouson charcoal" },
    { name: "Wide Vintage Olive Fatigue Trousers", slot: "Bottoms", colorId: "olive", store: "Uniqlo / Vinted", estPrice: "EUR 25 - 49", query: "men wide olive fatigue pleated trousers" },
    { name: "Levi's 568 Stay Loose Washed Black Denim", slot: "Bottoms", colorId: "charcoal", store: "Levi's / Vinted", estPrice: "EUR 35 - 109", query: "levis 568 stay loose washed black jeans" },
    { name: "Deep Forest Merino Knit Polo", slot: "Top", colorId: "forest", store: "Uniqlo / C&A / Harry Rosen", estPrice: "EUR 29 - 45", query: "men dark green merino knit polo" },
    { name: "Warm Sand Wide Pleated Chinos", slot: "Bottoms", colorId: "sand", store: "Uniqlo / H&M / Zara", estPrice: "EUR 35 - 49", query: "men beige sand wide pleated chinos" },
    { name: "Vintage Indigo Levi's Type III Jacket", slot: "Outerwear", colorId: "washed_blue", store: "Vinted / Levi's / Grailed", estPrice: "EUR 38 - 119", query: "vintage levis trucker jacket faded blue" },
    { name: "Cream Ribbed Mock-Neck Sweater", slot: "Top", colorId: "ecru", store: "Uniqlo / H&M", estPrice: "EUR 35 - 45", query: "men cream ecru ribbed mock neck sweater" },
    { name: "Tailored Dark Charcoal Wool Overcoat", slot: "Outerwear", colorId: "charcoal", store: "Zara / C&A / Harry Rosen", estPrice: "EUR 89 - 159", query: "men charcoal wool overcoat long tailored" },
    { name: "Raw Indigo Wide Straight Denim", slot: "Bottoms", colorId: "indigo", store: "Levi's / Uniqlo", estPrice: "EUR 49 - 109", query: "men wide straight raw dark indigo jeans" }
  ];

  // 1. BRAND SIZE TRANSLATOR + VINTED/GRAILED FLAT-LAY CM CALCULATOR
  function calculateBrandSizing(profile) {
    const h = Math.max(150, Math.min(215, Number(profile.heightCm) || 178));
    const w = Math.max(45, Math.min(145, Number(profile.weightKg) || 74));
    const chest = Math.max(82, Math.min(135, Number(profile.chestCm) || 98));
    const waist = Math.max(66, Math.min(120, Number(profile.waistCm) || 81));
    const fitPref = profile.fitPref || "vtaper-cropped"; // "vtaper-cropped" | "korean-relaxed" | "classic-tailored"

    const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
    let baseIdx = 2; // M
    if (chest < 91) baseIdx = 0;
    else if (chest < 97) baseIdx = 1;
    else if (chest < 104) baseIdx = 2;
    else if (chest < 111) baseIdx = 3;
    else if (chest < 119) baseIdx = 4;
    else baseIdx = 5;

    if (h >= 186 && baseIdx < 3) baseIdx++;
    if (h <= 169 && baseIdx > 1) baseIdx--;

    const pickSz = (idx) => sizes[Math.max(0, Math.min(sizes.length - 1, idx))];

    // Levi's & trouser waist inches + inseam
    const waistIn = Math.max(27, Math.min(42, Math.round(waist / 2.54)));
    const inseamIn = h < 171 ? 30 : h < 183 ? 32 : 34;
    const euTrouser = waistIn + 16; // e.g. W32 -> EU 48 (Zara EU 42 numeric scale uses waistIn + 10)
    const zaraPantEu = Math.min(48, Math.max(36, Math.round((waistIn + 10) / 2) * 2));
    const suitChest = Math.round((chest / 2.54) / 2) * 2;
    const suitLen = h < 173 ? "S" : h < 184 ? "R" : "L";

    const relaxedBump = fitPref === "korean-relaxed" ? 1 : 0;
    const croppedNote = fitPref === "vtaper-cropped"
      ? "Look for cropped hem hitting right at belt line (Rule of Thirds)."
      : fitPref === "korean-relaxed"
        ? "Size up 1 on tops for soft boxy shoulder drop."
        : "Keep clean tailored shoulder seam and neat hip length.";

    // Flat-lay garment measurements in cm (what to ask Vinted & Grailed sellers!)
    const easeP2P = fitPref === "korean-relaxed" ? 11 : fitPref === "vtaper-cropped" ? 8 : 6;
    const pitToPitCm = Math.round((chest / 2) + easeP2P);
    const idealBackLenCm = Math.round(h * (fitPref === "vtaper-cropped" ? 0.365 : fitPref === "korean-relaxed" ? 0.39 : 0.382));
    const shoulderCm = Math.round(pitToPitCm - 5);
    const flatWaistCm = Math.round(waist / 2 + (fitPref === "korean-relaxed" ? 1.5 : 0.5));
    const frontRiseCm = fitPref === "classic-tailored" ? 29 : 32;
    const inseamCm = Math.round(inseamIn * 2.54);
    const legOpeningCm = fitPref === "classic-tailored" ? "19 - 21" : "22 - 25";

    const brands = [
      {
        brand: "Uniqlo",
        top: pickSz(baseIdx + (fitPref === "korean-relaxed" ? 1 : 0)),
        bottom: `${pickSz(Math.min(5, Math.max(0, Math.round((waistIn - 28) / 2))))} (W${waistIn})`,
        tip: "Wide Pleated Trousers run true to waist. Uniqlo U Tees are already boxy; keep true size for V-taper."
      },
      {
        brand: "Zara",
        top: pickSz(baseIdx + relaxedBump),
        bottom: `EU ${zaraPantEu} (W${waistIn})`,
        tip: "Zara cropped jackets & knit henleys run slightly shorter at the waist, ideal for V-taper frames."
      },
      {
        brand: "H&M",
        top: pickSz(baseIdx),
        bottom: `EU ${euTrouser} / ${pickSz(baseIdx)}`,
        tip: "H&M 'Relaxed Fit' and 'Loose Fit' lines already include +4cm chest ease. Regular fit runs narrower."
      },
      {
        brand: "C&A",
        top: pickSz(baseIdx + (fitPref === "vtaper-cropped" ? 0 : 1)),
        bottom: `W${waistIn} / EU ${euTrouser}`,
        tip: "Classic European length. If knitwear feels long, fold the ribbed bottom cuff inward once."
      },
      {
        brand: "Levi's",
        top: pickSz(baseIdx + 1) + " (Trucker)",
        bottom: `W${waistIn} x L${inseamIn}`,
        tip: "568 Stay Loose & 555 Relaxed: buy true waist. Size up 1 on vintage Type III denim jackets for shoulder room."
      },
      {
        brand: "Octori (@officialoctori)",
        top: pickSz(baseIdx),
        bottom: `W${waistIn} / ${pickSz(baseIdx)}`,
        tip: "Pre-engineered cropped boxy silhouette. Stay true to size unless you want ultra-oversized sleeves."
      },
      {
        brand: "Protocol",
        top: pickSz(baseIdx + relaxedBump),
        bottom: `UK/US ${waistIn} (EU ${euTrouser})`,
        tip: "Tailored drape through seat and thigh; ask tailor for zero-break or slight single-break hem."
      },
      {
        brand: "Harry Rosen",
        top: `${suitChest}${suitLen} / ${pickSz(baseIdx)}`,
        bottom: `W${waistIn} (Tailored)`,
        tip: "Italian luxury knitwear runs slim; go 1 size up on slim Italian brands for athletic chest/shoulders."
      }
    ];

    const sellerMessage = `Hey! Love this piece. Could you share the flat-lay measurements in cm? Looking for roughly ${pitToPitCm - 2}-${pitToPitCm + 2}cm pit-to-pit and ${idealBackLenCm - 2}-${idealBackLenCm + 2}cm back length (or ${flatWaistCm}cm flat waist / ${legOpeningCm}cm hem for trousers). Thanks!`;

    return {
      croppedNote,
      brands,
      flatLay: {
        pitToPitCm,
        idealBackLenCm,
        shoulderCm,
        flatWaistCm,
        frontRiseCm,
        inseamCm,
        legOpeningCm
      },
      sellerMessage
    };
  }

  // 2. LIVE WEATHER -> MATCHING OUTFIT RECOMMENDER
  function recommendForWeather(wx, looks) {
    if (!wx || !wx.ok) return null;
    const bucket = wx.bucket || "cool";
    const rainy = Boolean(wx.is_rainy);
    const wind = Number(wx.wind_kmh || 0);

    let preferredIds = [];
    let layerNote = "";

    if (bucket === "cold") {
      preferredIds = ["monochrome-overcoat", "sggen-seoul-minimal", "sousa-boxy-street"];
      layerNote = rainy
        ? "Cold & wet: wear the wool overcoat or cropped wool blouson with leather Chelsea boots or chunky derbies (skip suede)."
        : "Cold & crisp: heavy wool overcoat over ribbed mock-neck knit or heavyweight 500gsm hoodie keeps warmth and structure.";
    } else if (bucket === "cool") {
      preferredIds = ["leehk-oatmeal-henley", "sggen-vintage-chore", "thrift-denim-layer", "sousa-boxy-street"];
      layerNote = rainy
        ? "Cool with rain: layer a chore/wool jacket over your knit and wear dark leather loafers or boots to avoid rain spots."
        : "Perfect knitwear weather! Chunky ribbed raglan henley or chore jacket over wide pleated trousers hits the sweet spot.";
    } else if (bucket === "mild") {
      preferredIds = ["sousa-quiet-vtaper", "earth-old-money", "leehk-oatmeal-henley"];
      layerNote = wind >= 22
        ? "Mild but breezy: fine merino knit polo or lightweight zip knit blocks wind cleanly without overheating."
        : "Mild conditions: breathable merino polo or textured zip knit with wide pleated trousers and loafers.";
    } else {
      preferredIds = ["earth-old-money", "sousa-quiet-vtaper", "sggen-vintage-chore"];
      layerNote = "Warm day: drop the outer layer and wear a heavyweight 280gsm boxy ecru/white tee or breathable knit polo with airy wide trousers.";
    }

    const picked = [];
    for (const id of preferredIds) {
      const found = (looks || []).find((l) => l.id === id);
      if (found) picked.push(found);
      if (picked.length >= 2) break;
    }
    if (picked.length < 2 && looks && looks.length) {
      for (const l of looks) {
        if (!picked.includes(l)) picked.push(l);
        if (picked.length >= 2) break;
      }
    }

    return { layerNote, picks: picked };
  }

  // 3. WARDROBE MULTIPLIER & "NEXT BEST PIECE TO BUY"
  function countClosetOutfits(closet) {
    const tops = closet.filter((c) => c.slot === "Top" || c.slot === "Outerwear");
    const bots = closet.filter((c) => c.slot === "Bottoms");
    let count = 0;
    const pairs = [];
    for (const t of tops) {
      for (const b of bots) {
        const ev = window.KuroColorEngine.evaluateOutfit({
          topColor: t.colorId,
          bottomColor: b.colorId,
          hasOuterwear: false,
          shoeColor: b.colorId === "espresso" ? "espresso" : "black",
          topFit: "Cropped Boxy",
          bottomFit: "Wide Pleated"
        });
        if (ev.harmonyScore >= 82) {
          count++;
          pairs.push({ top: t, bottom: b, score: ev.harmonyScore });
        }
      }
    }
    return { count, pairs };
  }

  function analyzeClosetMultiplier(closet) {
    const base = countClosetOutfits(closet || []);
    const recommendations = [];

    for (const cand of STAPLE_CANDIDATES) {
      const alreadySimilar = (closet || []).some(
        (c) => c.slot === cand.slot && c.colorId === cand.colorId
      );
      if (alreadySimilar) continue;

      const simulated = [...(closet || []), { id: "sim", ...cand }];
      const next = countClosetOutfits(simulated);
      const gain = next.count - base.count;
      recommendations.push({
        ...cand,
        unlockGain: gain,
        totalAfter: next.count
      });
    }

    recommendations.sort((a, b) => b.unlockGain - a.unlockGain);
    return {
      currentOutfits: base.count,
      topMatches: base.pairs.sort((a, b) => b.score - a.score).slice(0, 4),
      bestNextBuys: recommendations.slice(0, 3)
    };
  }

  // 4. PRO THRIFT SNIPER & FABRIC QUALITY GUIDE
  function buildThriftSniperQuery({ garment, color, material, brandHint }) {
    const parts = [];
    if (brandHint && brandHint !== "any") parts.push(brandHint);
    if (color && color !== "any") parts.push(color);
    if (material && material !== "any") parts.push(material);
    if (garment) parts.push(garment);
    parts.push("men");
    return parts.join(" ").replace(/\s+/g, " ").trim();
  }

  const GSM_GUIDE = [
    { range: "150 - 180 gsm", label: "Thin Base Layer", note: "Clings easily; avoid for standalone streetwear tees." },
    { range: "240 - 300 gsm", label: "Boxy Tee Sweet Spot", note: "Uniqlo U / Octori territory. Holds crisp shoulder structure & V-taper drape." },
    { range: "420 - 550 gsm", label: "Heavyweight Knit / Hoodie", note: "Chunky fisherman rib henleys & boxy hoodies that keep a structured silhouette." }
  ];

  const FABRIC_FLAGS = [
    { kind: "green", title: "100% Cotton / Merino / Lambswool / Wool Blend (>=60%)", desc: "Breathes cleanly, drapes naturally, and ages better over years of wear." },
    { kind: "green", title: "13oz - 15oz Rigid Non-Stretch Denim", desc: "Levi's 568/555/501 & vintage denim hold crisp wide hems without knee bagging." },
    { kind: "amber", title: "Poly-Viscose / Wool-Poly Tailored Blends (30-50%)", desc: "Great for Uniqlo & Zara wide pleated trousers: holds razor-sharp pleats & resists wrinkles." },
    { kind: "red", title: "100% Acrylic Knitwear (Skip!)", desc: "Traps heat, pills within 2 washes, and looks fuzzy/cheap next to natural yarn." }
  ];

  // 5. AUTHENTIC-STYLE CRISP SVG COMPANY LOGOS FOR ALL STORES & NEARBY MAP PINS
  function renderStoreLogo(storeId, size = 28) {
    const s = size;
    const key = String(storeId || "").toLowerCase();
    const map = {
      uniqlo: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#E60012"/><text x="18" y="16" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="9" font-weight="900" letter-spacing="0.5">UNI</text><text x="18" y="27" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="9" font-weight="900" letter-spacing="0.5">QLO</text></svg>`,
      hm: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#FFFFFF" stroke="#DDDCD6" stroke-width="1.4"/><text x="18" y="23" text-anchor="middle" fill="#CC071E" font-family="Georgia,serif" font-style="italic" font-size="13" font-weight="900">H&amp;M</text></svg>`,
      ca: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#182B54"/><ellipse cx="18" cy="18" rx="13" ry="9.5" fill="none" stroke="#E51937" stroke-width="2"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI,sans-serif" font-size="11" font-weight="900">C&amp;A</text></svg>`,
      zara: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-size="10" font-weight="700" letter-spacing="0.9">ZARA</text></svg>`,
      bershka: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="11.5" font-weight="900" letter-spacing="-0.3">BSK</text></svg>`,
      pullandbear: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1C1F24"/><text x="18" y="22" text-anchor="middle" fill="#F4F2EC" font-family="Segoe UI,sans-serif" font-size="11.5" font-weight="900">P&amp;B</text></svg>`,
      stradivarius: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#231F20"/><text x="18" y="23" text-anchor="middle" fill="#F2E9DF" font-family="Georgia,serif" font-style="italic" font-size="14" font-weight="700">Str</text></svg>`,
      cos: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#F4F3EF" stroke="#D5D4CE" stroke-width="1.2"/><text x="18" y="22" text-anchor="middle" fill="#111111" font-family="Helvetica Neue,sans-serif" font-size="11.5" font-weight="700" letter-spacing="1.2">COS</text></svg>`,
      arket: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1B1B1A"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="9" font-weight="700" letter-spacing="1">ARKET</text></svg>`,
      weekday: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#141414"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="12" font-weight="900">WK</text></svg>`,
      massimodutti: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#221E1B"/><text x="18" y="22.5" text-anchor="middle" fill="#E6DAC8" font-family="Georgia,serif" font-size="12.5" font-weight="700">MD</text></svg>`,
      mango: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#FFFFFF" stroke="#DDDCD6" stroke-width="1.2"/><text x="18" y="22" text-anchor="middle" fill="#111111" font-family="Helvetica Neue,sans-serif" font-size="9" font-weight="800" letter-spacing="0.6">MNG</text></svg>`,
      levis: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#C41230"/><path d="M5 10 H31 L28 24 Q18 28 8 24 Z" fill="#A90E27"/><text x="18" y="21.5" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI,sans-serif" font-size="9.5" font-weight="900">Levi's</text></svg>`,
      scotch: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1F2A38"/><text x="18" y="22" text-anchor="middle" fill="#F4EDE1" font-family="Georgia,serif" font-size="11" font-weight="700">S&amp;S</text></svg>`,
      suitsupply: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#172030"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="10.5" font-weight="800" letter-spacing="0.6">SUIT</text></svg>`,
      bijenkorf: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#F2B705"/><text x="18" y="22.5" text-anchor="middle" fill="#111111" font-family="Georgia,serif" font-size="12.5" font-weight="800">dB</text></svg>`,
      carhartt: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#D99B26"/><text x="18" y="23" text-anchor="middle" fill="#1A140A" font-family="Arial Black,sans-serif" font-size="14" font-weight="900">C</text></svg>`,
      patta: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><text x="18" y="22.5" text-anchor="middle" fill="#F5F3EE" font-family="Georgia,serif" font-style="italic" font-size="10.5" font-weight="900">Patta</text></svg>`,
      stussy: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#141414"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-style="italic" font-size="10" font-weight="900">Stussy</text></svg>`,
      acne: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#F2CFD7"/><text x="18" y="22" text-anchor="middle" fill="#111111" font-family="Helvetica Neue,sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.5">ACNE</text></svg>`,
      apc: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#F7F6F2" stroke="#D5D4CE" stroke-width="1.2"/><text x="18" y="22" text-anchor="middle" fill="#111111" font-family="Helvetica Neue,sans-serif" font-size="9.5" font-weight="800">A.P.C.</text></svg>`,
      samsoe: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#232528"/><text x="18" y="22.5" text-anchor="middle" fill="#F2EFE9" font-family="Helvetica Neue,sans-serif" font-size="11.5" font-weight="800">SØ</text></svg>`,
      nudie: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1F3048"/><text x="18" y="22" text-anchor="middle" fill="#E89A3C" font-family="Georgia,serif" font-style="italic" font-size="10" font-weight="800">nudie</text></svg>`,
      sandro: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#181818"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-size="8.5" font-weight="700" letter-spacing="0.6">SANDRO</text></svg>`,
      diesel: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#D41317"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="8.5" font-weight="900">DIESEL</text></svg>`,
      selected: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1E232B"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="11" font-weight="800">SLH</text></svg>`,
      americatoday: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1A325C"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="12" font-weight="900">AT</text></svg>`,
      drmartens: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><rect x="3" y="3" width="30" height="30" rx="5" fill="none" stroke="#F7D117" stroke-width="1.6" stroke-dasharray="3 2"/><text x="18" y="22.5" text-anchor="middle" fill="#F7D117" font-family="Arial Black,sans-serif" font-size="11.5" font-weight="900">DM</text></svg>`,
      vans: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#C9192E"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="10" font-weight="900">VANS</text></svg>`,
      converse: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><text x="18" y="23.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="15" font-weight="900">★</text></svg>`,
      lululemon: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#D31334"/><text x="18" y="23.5" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-size="16" font-weight="900">Ω</text></svg>`,
      gymshark: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#101820"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="12" font-weight="900">GS</text></svg>`,
      underarmour: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1D1D1D"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="12" font-weight="900">UA</text></svg>`,
      oysho: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#F0EBE3"/><text x="18" y="22" text-anchor="middle" fill="#1D1B19" font-family="Georgia,serif" font-size="8.5" font-weight="700">OYSHO</text></svg>`,
      monki: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#161616"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="8.5" font-weight="900">MONKI</text></svg>`,
      zipper: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#2A6F4E"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="11" font-weight="900">ZIP</text></svg>`,
      marbles: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1B6E5B"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-size="11.5" font-weight="800">MV</text></svg>`,
      bijons: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1E744B"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI,sans-serif" font-size="11.5" font-weight="900">BO</text></svg>`,
      urbanoutfitters: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#18181B"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="12.5" font-weight="900">UO</text></svg>`,
      primark: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#00A9E0"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI,sans-serif" font-size="12" font-weight="900">PMK</text></svg>`,
      jdsports: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><circle cx="18" cy="18" r="12" fill="#F7D117"/><text x="18" y="22" text-anchor="middle" fill="#111111" font-family="Arial Black,sans-serif" font-size="12" font-weight="900">JD</text></svg>`,
      footlocker: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><rect x="10" y="0" width="4" height="36" fill="#FFFFFF" opacity="0.22"/><rect x="22" y="0" width="4" height="36" fill="#FFFFFF" opacity="0.22"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="12" font-weight="900">FL</text></svg>`,
      snipes: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#F56600"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="10.5" font-weight="900">SNP</text></svg>`,
      nike: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><path d="M9 21 Q14 25 27 14 Q16 19 12 18 Q9 17 9 21 Z" fill="#FFFFFF"/></svg>`,
      adidas: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><path d="M8 25 L12 19 L15 25 Z M15 25 L19 15 L23 25 Z M22 25 L26 11 L30 25 Z" fill="#FFFFFF"/></svg>`,
      newbalance: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#CF0A2C"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-style="italic" font-size="13" font-weight="900">NB</text></svg>`,
      gstar: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1D2228"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="10.5" font-weight="900">RAW</text></svg>`,
      ralphlauren: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#0B1F3A"/><text x="18" y="22.5" text-anchor="middle" fill="#E6D5B8" font-family="Georgia,serif" font-size="13" font-weight="700">RL</text></svg>`,
      tommy: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#0A1D37"/><rect x="7" y="12" width="11" height="12" fill="#FFFFFF"/><rect x="18" y="12" width="11" height="12" fill="#CC0C2F"/></svg>`,
      calvinklein: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><text x="18" y="23" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="14" font-weight="500">cK</text></svg>`,
      lacoste: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#006A38"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-size="12" font-weight="700">LAC</text></svg>`,
      boss: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="9.5" font-weight="900" letter-spacing="0.8">BOSS</text></svg>`,
      wefashion: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#191919"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="12.5" font-weight="800">WE</text></svg>`,
      jackjones: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1A2639"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="11.5" font-weight="900">J&amp;J</text></svg>`,
      thesting: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1E1E1E"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="9.5" font-weight="800">STING</text></svg>`,
      costes: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#ECE7DF"/><text x="18" y="22" text-anchor="middle" fill="#1C1917" font-family="Georgia,serif" font-size="11" font-weight="700">CST</text></svg>`,
      tkmaxx: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#D51920"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="12" font-weight="900">TK</text></svg>`,
      pc: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#152238"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-size="11.5" font-weight="700">P&amp;C</text></svg>`,
      octori: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#14151A"/><circle cx="18" cy="18" r="9.5" fill="none" stroke="#EAE4D8" stroke-width="2.4"/><circle cx="18" cy="18" r="3" fill="#EAE4D8"/></svg>`,
      protocol: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#1E2430"/><text x="18" y="23.5" text-anchor="middle" fill="#F5F3EE" font-family="Georgia,serif" font-size="16" font-weight="700">P.</text></svg>`,
      harryrosen: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#16181F"/><rect x="3.5" y="3.5" width="29" height="29" rx="5" fill="none" stroke="#C5A36A" stroke-width="1.2"/><text x="18" y="22.5" text-anchor="middle" fill="#E5CE9E" font-family="Georgia,serif" font-size="12.5" font-weight="700">HR</text></svg>`,
      v0pc0k: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#191A20"/><text x="18" y="22" text-anchor="middle" fill="#9AE6B4" font-family="Consolas,monospace" font-size="10.5" font-weight="800">v0p</text></svg>`,
      vinted: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#007782"/><text x="18" y="24.5" text-anchor="middle" fill="#FFFFFF" font-family="Georgia,serif" font-style="italic" font-size="18" font-weight="900">V</text></svg>`,
      grailed: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111216"/><text x="18" y="24" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI,sans-serif" font-size="17" font-weight="900">G</text></svg>`,
      zalando: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#FF6900"/><text x="18" y="23.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="15" font-weight="900">Z</text></svg>`,
      asos: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#111111"/><text x="18" y="22" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="10.5" font-weight="800" letter-spacing="0.6">asos</text></svg>`,
      google_shop: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#FFFFFF" stroke="#DDDCD6" stroke-width="1.2"/><path d="M11 12 H20 L26 18 L18 26 L11 19 Z" fill="#1F6FEB"/><circle cx="15" cy="16" r="1.8" fill="#FFFFFF"/></svg>`,
      episode: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#146C43"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="11.5" font-weight="900">EP</text></svg>`,
      rataplan: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#0F766E"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI,sans-serif" font-size="11.5" font-weight="900">RP</text></svg>`,
      reshare: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#15803D"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI,sans-serif" font-size="11" font-weight="900">ReS</text></svg>`,
      kiloshop: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#166534"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black,sans-serif" font-size="11.5" font-weight="900">KG</text></svg>`,
      thrift: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#14804A"/><path d="M18 10 L26 20 H10 Z" fill="none" stroke="#FFFFFF" stroke-width="2"/><circle cx="18" cy="10" r="2.2" fill="#FFFFFF"/></svg>`,
      boutique: `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#3B3D45"/><rect x="11" y="13" width="14" height="13" rx="2" fill="none" stroke="#FFFFFF" stroke-width="1.8"/><path d="M14 13 V10.5 A4 4 0 0 1 22 10.5 V13" fill="none" stroke="#FFFFFF" stroke-width="1.8"/></svg>`
    };
    if (map[key]) return map[key];
    // Generate clean editorial monogram for any boutique/store name
    const initials = (storeId || "S").replace(/[^a-zA-Z0-9 ]/g, "").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "S";
    return `<svg width="${s}" height="${s}" viewBox="0 0 36 36"><rect width="36" height="36" rx="7" fill="#2A2C34"/><text x="18" y="22.5" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue,sans-serif" font-size="12.5" font-weight="800">${initials}</text></svg>`;
  }

  function inferBrandKeyFromStore(st) {
    if (st && st.brand_key) return st.brand_key;
    const n = String((st && st.name) || "").toLowerCase();
    const checks = [
      ["uniqlo", "uniqlo"], ["h&m", "hm"], ["zara", "zara"], ["bershka", "bershka"],
      ["pull&bear", "pullandbear"], ["pull & bear", "pullandbear"], ["stradivarius", "stradivarius"],
      ["c&a", "ca"], ["levi", "levis"], ["arket", "arket"], ["weekday", "weekday"],
      ["massimo dutti", "massimodutti"], ["mango", "mango"], ["scotch", "scotch"],
      ["suitsupply", "suitsupply"], ["bijenkorf", "bijenkorf"], ["carhartt", "carhartt"],
      ["urban outfitters", "urbanoutfitters"], ["primark", "primark"], ["jd sports", "jdsports"],
      ["foot locker", "footlocker"], ["snipes", "snipes"], ["nike", "nike"], ["adidas", "adidas"],
      ["new balance", "newbalance"], ["g-star", "gstar"], ["ralph lauren", "ralphlauren"],
      ["tommy", "tommy"], ["calvin klein", "calvinklein"], ["lacoste", "lacoste"],
      ["hugo", "boss"], ["boss", "boss"], ["jack & jones", "jackjones"], ["the sting", "thesting"],
      ["costes", "costes"], ["tk maxx", "tkmaxx"], ["episode", "episode"], ["rataplan", "rataplan"],
      ["reshare", "reshare"], ["kilo", "kiloshop"], ["patta", "patta"], ["stussy", "stussy"], ["stüssy", "stussy"],
      ["acne", "acne"], ["a.p.c", "apc"], ["samsoe", "samsoe"], ["samsøe", "samsoe"], ["nudie", "nudie"],
      ["sandro", "sandro"], ["diesel", "diesel"], ["selected", "selected"], ["america today", "americatoday"],
      ["dr. martens", "drmartens"], ["vans", "vans"], ["converse", "converse"], ["lululemon", "lululemon"],
      ["gymshark", "gymshark"], ["under armour", "underarmour"], ["oysho", "oysho"], ["monki", "monki"],
      ["zipper", "zipper"], ["marbles", "marbles"], ["bij ons", "bijons"]
    ];
    if (n === "cos" || n.startsWith("cos ")) return "cos";
    for (const [sub, k] of checks) if (n.includes(sub)) return k;
    if (st && st.is_thrift) return "thrift";
    return (st && st.name) || "boutique";
  }

  // 6. REAL GARMENT PREVIEW PHOTO + LIVE BRAND SIZE TAG PER ITEM
  function getGarmentPreview(piece) {
    const txt = ((piece && piece.name) || "").toLowerCase();
    const slot = ((piece && piece.slot) || "").toLowerCase();
    if (slot === "watch" || txt.includes("watch") || txt.includes("tank")) return "./garments/g_watch.jpg";
    if (slot === "belt" || slot === "accessories" || txt.includes("belt") || txt.includes("ring") || txt.includes("scarf")) return "./garments/g_acc.jpg";
    if (txt.includes("sneaker") || txt.includes("runner") || txt.includes("gazelle") || txt.includes("samba")) return "./garments/g_sneakers.jpg";
    if (txt.includes("suede") && (txt.includes("loafer") || slot === "footwear")) return "./garments/g_suede.jpg";
    if (slot === "footwear" || txt.includes("loafer") || txt.includes("derby") || txt.includes("boot")) return "./garments/g_loafers.jpg";
    if (txt.includes("denim") || txt.includes("jeans") || txt.includes("568") || txt.includes("555") || txt.includes("trucker")) return "./garments/g_denim.jpg";
    if (slot === "bottoms" || txt.includes("trouser") || txt.includes("chino") || txt.includes("slack") || txt.includes("fatigue")) return "./garments/g_trousers.jpg";
    if (txt.includes("hoodie")) return "./garments/g_hoodie.jpg";
    if (txt.includes("overcoat") || txt.includes("coat")) return "./garments/g_coat.jpg";
    if (slot === "outerwear" || txt.includes("jacket") || txt.includes("blouson") || txt.includes("chore")) return "./garments/g_jacket.jpg";
    if (txt.includes("tee") || txt.includes("t-shirt")) return "./garments/g_tee.jpg";
    return "./garments/g_knit.jpg";
  }

  function getRecommendedSizeForStore(storeId, slot, bodyProfile) {
    const calc = calculateBrandSizing(bodyProfile || {});
    const sl = (slot || "Top").toLowerCase();
    if (sl === "watch") return "24-28mm case";
    if (sl === "belt") return `${Math.round((Number(bodyProfile && bodyProfile.waistCm) || 80) + 10)} cm`;
    if (sl === "accessories") return "One Size";
    if (sl === "footwear") return "True to EU";

    if (storeId === "vinted" || storeId === "grailed") {
      return sl === "bottoms"
        ? `Waist ${calc.flatLay.flatWaistCm}cm · Hem ${calc.flatLay.legOpeningCm}cm`
        : `P2P ${calc.flatLay.pitToPitCm}cm · Len ${calc.flatLay.idealBackLenCm}cm`;
    }

    const nameKey = {
      uniqlo: "Uniqlo",
      zara: "Zara",
      hm: "H&M",
      ca: "C&A",
      levis: "Levi's",
      octori: "Octori",
      protocol: "Protocol",
      harryrosen: "Harry Rosen"
    }[storeId];
    const row = calc.brands.find((b) => nameKey && b.brand.startsWith(nameKey));
    if (!row) return sl === "bottoms" ? calc.brands[0].bottom : calc.brands[0].top;
    return sl === "bottoms" ? row.bottom : row.top;
  }

  // 7. REAL INTERACTIVE STREET MAP (LEAFLET + CARTODB TILES + COMPANY LOGO PINS)
  let activeLeafletMap = null;
  let activeLeafletMarkers = [];
  let activeMapTimer = null;

  function destroyNearbyMap() {
    if (activeMapTimer) {
      clearTimeout(activeMapTimer);
      activeMapTimer = null;
    }
    if (activeLeafletMap) {
      try { activeLeafletMap.remove(); } catch (_) {}
      activeLeafletMap = null;
      activeLeafletMarkers = [];
    }
  }

  function mountNearbyLeafletMap(containerId, nearbyData, stores, selectedIndex, isDark, onSelect, onOpenUrl) {
    destroyNearbyMap();
    const el = document.getElementById(containerId);
    if (!el || !window.L || !nearbyData || !nearbyData.ok) return;

    const cLat = Number(nearbyData.center_lat || 52.3676);
    const cLon = Number(nearbyData.center_lon || 4.9041);
    const map = window.L.map(el, {
      center: [cLat, cLon],
      zoom: 14,
      zoomControl: true,
      attributionControl: false
    });
    activeLeafletMap = map;

    // 100% FREE zero-API-key Esri minimalist vector-styled street tiles (Light & Dark + Reference Labels)
    const baseUrl = isDark
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
      : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
    const refUrl = isDark
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
      : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
    const colorStreetUrl = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";

    const minimalLayer = window.L.layerGroup([
      window.L.tileLayer(baseUrl, { maxZoom: 16 }),
      window.L.tileLayer(refUrl, { maxZoom: 16 })
    ]);
    const streetLayer = window.L.tileLayer(colorStreetUrl, { maxZoom: 18 });

    // Default to full crisp Color Street Map in light mode (shows canals, roads, street names clearly!) and Dark Gray Canvas in dark mode
    if (isDark) {
      minimalLayer.addTo(map);
    } else {
      streetLayer.addTo(map);
    }
    window.L.control.layers(
      { "Street Map": streetLayer, "Minimal Gray": minimalLayer },
      null,
      { position: "topright", collapsed: true }
    ).addTo(map);

    // Subtle city center marker
    const centerIcon = window.L.divIcon({
      className: "kuro-map-center",
      html: `<div class="kuro-center-dot"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    window.L.marker([cLat, cLon], { icon: centerIcon, interactive: false }).addTo(map);

    const bounds = window.L.latLngBounds([[cLat, cLon]]);
    activeLeafletMarkers = [];

    (stores || []).forEach((st, idx) => {
      const lat = Number(st.lat != null ? st.lat : cLat);
      const lon = Number(st.lon != null ? st.lon : cLon);
      bounds.extend([lat, lon]);

      const bKey = inferBrandKeyFromStore(st);
      const isSel = idx === selectedIndex;
      const logoSvg = renderStoreLogo(bKey, isSel ? 30 : 24);
      const ringCls = st.is_thrift ? "thrift" : st.category === "High-Street" ? "chain" : "boutique";

      const pinIcon = window.L.divIcon({
        className: `kuro-brand-pin-wrap ${isSel ? "selected" : ""}`,
        html: `<div class="kuro-brand-pin ${ringCls} ${isSel ? "selected" : ""}">${logoSvg}</div>`,
        iconSize: isSel ? [38, 38] : [30, 30],
        iconAnchor: isSel ? [19, 19] : [15, 15]
      });

      const marker = window.L.marker([lat, lon], { icon: pinIcon, zIndexOffset: isSel ? 900 : (st.category === "High-Street" ? 300 : 100) }).addTo(map);
      const escHtml = (v) => String(v || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      const popupHtml = `
        <div class="kuro-map-popup">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            ${renderStoreLogo(bKey, 26)}
            <div>
              <div style="font-weight:700;font-size:12.5px;line-height:1.2;">${escHtml(st.name)}</div>
              <div style="font-size:11px;opacity:0.72;">${escHtml(st.category)} · ${st.distance_km} km</div>
            </div>
          </div>
          ${st.address ? `<div style="font-size:11px;margin-bottom:8px;opacity:0.8;">${escHtml(st.address)}</div>` : ""}
          <div style="display:flex;gap:6px;">
            <button type="button" class="kuro-pop-btn primary" data-pop-url="${escHtml(st.maps_url)}">Directions</button>
            ${st.site_url ? `<button type="button" class="kuro-pop-btn" data-pop-url="${escHtml(st.site_url)}">Website</button>` : ""}
          </div>
        </div>
      `;
      marker.bindPopup(popupHtml, { closeButton: false, offset: [0, -14] });
      marker.on("click", () => {
        if (onSelect) onSelect(idx, false);
      });
      marker.on("popupopen", () => {
        setTimeout(() => {
          document.querySelectorAll(".kuro-pop-btn[data-pop-url]").forEach((btn) => {
            btn.onclick = (e) => {
              e.stopPropagation();
              if (onOpenUrl) onOpenUrl(btn.getAttribute("data-pop-url"));
            };
          });
        }, 0);
      });

      activeLeafletMarkers.push({ marker, lat, lon, idx });
    });

    if (stores && stores.length > 0 && bounds.isValid()) {
      map.fitBounds(bounds.pad(0.14), { maxZoom: 15, animate: false });
    }
    if (activeMapTimer) clearTimeout(activeMapTimer);
    activeMapTimer = setTimeout(() => {
      if (activeLeafletMap !== map) return;
      try {
        map.invalidateSize();
        if (activeLeafletMarkers[selectedIndex]) {
          activeLeafletMarkers[selectedIndex].marker.openPopup();
        }
      } catch (_) {}
    }, 120);
  }

  function focusNearbyMapStore(idx) {
    if (!activeLeafletMap || !activeLeafletMarkers[idx]) return;
    const m = activeLeafletMarkers[idx];
    activeLeafletMap.setView([m.lat, m.lon], Math.max(15, activeLeafletMap.getZoom()), { animate: true });
    m.marker.openPopup();
  }

  // 8. TOP-0.0001% MASTER EDITORIAL STYLIST ENGINE (COLOR + SANDWICH FRAMING + 1/3 PROPORTION + TEXTURE CONTRAST + FORMALITY)
  function evaluateRealOutfit(outer, top, bot, shoe) {
    const mainTop = outer || top;
    if (!mainTop || !bot) {
      return {
        overall: 90,
        verdict: "READY TO PAIR",
        verdictCls: "blue",
        colorScore: 90,
        propScore: 90,
        fabricScore: 90,
        reasons: ["Select a top and bottoms to evaluate color harmony, 1/3 proportion, and texture contrast."],
        tip: "Pair a structured knit or cropped jacket with high-rise wide pleated trousers for instant presence."
      };
    }

    const topCol = top ? top.colorId : mainTop.colorId;
    const outCol = outer ? outer.colorId : null;
    const botCol = bot.colorId;
    const shoeCol = shoe ? shoe.colorId : (botCol === "espresso" || botCol === "chocolate" ? "espresso" : "black");

    const colorEv = window.KuroColorEngine.evaluateOutfit({
      topColor: topCol,
      bottomColor: botCol,
      hasOuterwear: Boolean(outer),
      outerColor: outCol || "charcoal",
      shoeColor: shoeCol,
      topFit: "Cropped Boxy",
      bottomFit: "Wide Pleated"
    });

    // 1. Luxury Palette + 3-Color Cap + Sandwich Framing Law
    let colorScore = colorEv.harmonyScore;
    const distinctCols = new Set([topCol, outCol, botCol, shoeCol].filter(Boolean));
    const LUXURY_PAIRS = [
      ["oatmeal", "espresso"], ["ecru", "espresso"], ["ecru", "charcoal"], ["ecru", "black"],
      ["camel", "black"], ["camel", "espresso"], ["camel", "navy"], ["burgundy", "charcoal"],
      ["burgundy", "black"], ["forest", "ecru"], ["forest", "oatmeal"], ["navy", "sand"],
      ["navy", "ecru"], ["olive", "ecru"], ["olive", "black"], ["heather_grey", "black"],
      ["heather_grey", "charcoal"], ["washed_blue", "white"], ["washed_blue", "ecru"],
      ["white", "black"], ["white", "espresso"], ["black", "black"], ["ecru", "oatmeal"]
    ];
    const isLuxPair = LUXURY_PAIRS.some(([a, b]) => (mainTop.colorId === a && botCol === b) || (mainTop.colorId === b && botCol === a));
    if (isLuxPair) colorScore = Math.min(99, colorScore + 6);
    if (distinctCols.size <= 3) colorScore = Math.min(99, colorScore + 3);
    else colorScore = Math.max(55, colorScore - 7);

    // Sandwich method: footwear echoes top or outerwear color cleanly
    const sandwichMatch = shoe && (shoeCol === topCol || (outCol && shoeCol === outCol));
    if (sandwichMatch) colorScore = Math.min(99, colorScore + 4);

    // 2. Rule of Thirds Proportion Science + Formality Cohesion (Men & Women)
    const tName = `${outer ? outer.name : ""} ${top ? top.name : ""}`.toLowerCase();
    const bName = (bot.name || "").toLowerCase();
    const sName = (shoe ? shoe.name : "").toLowerCase();

    const isTopCroppedBoxy = /cropped|boxy|oversized|relaxed|blouson|bomber|cardigan|knit|jumper|sweater|hoodie/.test(tName);
    const isTopFitted = /slim|fitted|compression|ribbed|turtleneck|mock|polo|mini|vest/.test(tName);
    const isTopLong = /overcoat|trench|long coat|double-breasted|coat/.test(tName);
    const isBotWide = /wide|baggy|loose|pleated|barrel|cargo|relaxed|astro|568/.test(bName);
    const isBotSlim = /slim|skinny|tapered/.test(bName);
    const isBotSweat = /sweat|jogger|track/.test(bName);
    const isTopGym = /dri-fit|compression|baselayer|windrunner|pump/.test(tName);
    const isTopFormal = /suit|blazer|overcoat|merino|oxford|poplin|trench|cashmere/.test(tName);
    const isShoeFormal = /loafer|derby|oxford|heel|boot/.test(sName);
    const isShoeAthletic = /sneaker|trainer|samba|gazelle|killshot|air force/.test(sName);

    let propScore = 89;
    let propNote = "Balanced editorial proportion with clean shoulder-to-waist flow.";
    if ((isBotSweat && isTopFormal && !/hoodie|sweat/.test(tName)) || (isBotSweat && isShoeFormal)) {
      propScore = 62;
      propNote = "Formality clash: tailored pieces or dress shoes clash with sweat trousers.";
    } else if (isTopGym && (isTopLong || isShoeFormal || /pleated|wool/.test(bName))) {
      propScore = 64;
      propNote = "Athletic gym top clashes with formal tailoring; pair with relaxed joggers or cargos.";
    } else if (isTopFitted && isBotWide) {
      propScore = 98;
      propNote = "Golden 1/3 to 2/3 silhouette: fitted upper sharpens shoulder-to-waist taper over wide-leg volume.";
    } else if (isTopCroppedBoxy && isBotWide) {
      propScore = 97;
      propNote = "Runway proportion: cropped/boxy upper breaks cleanly at the waist into wide fluid legs.";
    } else if (isTopLong && isBotWide) {
      propScore = 96;
      propNote = "Tall editorial column: long coat over wide trousers visually adds height and presence.";
    } else if (isTopCroppedBoxy && isBotSlim) {
      propScore = 76;
      propNote = "Heavy boxy top over slim bottoms can look top-heavy; wider straight trousers balance better.";
    } else if (isBotSweat && (isTopGym || /hoodie|sweat|t-shirt|tee|cardigan/.test(tName)) && (!shoe || isShoeAthletic)) {
      propScore = 94;
      propNote = "Cohesive off-duty athleisure proportion with effortless comfort and structure.";
    } else if (isBotWide) {
      propScore = 93;
      propNote = "High-rise wide bottoms elongate the leg line and ground the silhouette cleanly.";
    }

    // 3. Texture Contrast Depth Law & Natural-Fiber Luxury Score
    const mTop = (mainTop.material || "100% Cotton").toLowerCase();
    const mBot = (bot.material || "Tailored Blend").toLowerCase();
    const isKnitTop = /rib|cable|knit|wool|merino|cashmere|lambswool|waffle|souffle|cardigan/.test(tName) || mTop.includes("wool");
    const isLeatherTop = /leather|suede|nappa/.test(tName) || mTop.includes("leather") || mTop.includes("suede");
    const isSmoothBot = mBot.includes("tailored") || mBot.includes("wool") || /pleated|suit/.test(bName);
    const isDenimBot = mBot.includes("denim") || /jean|denim/.test(bName);
    const isNaturalBoth = /cotton|wool|linen|denim|leather|suede/.test(mTop) && /cotton|wool|linen|denim|leather|suede|tailored/.test(mBot);

    let fabricScore = 89;
    let fabricNote = `${mainTop.material} pairs cleanly with ${bot.material} bottoms.`;
    if (mTop.includes("linen") && mBot.includes("wool")) {
      fabricScore = 70;
      fabricNote = "Seasonal clash: airy summer linen fights heavy winter wool; match fabric weights.";
    } else if (isLeatherTop && (isSmoothBot || isDenimBot || mBot.includes("cotton"))) {
      fabricScore = 98;
      fabricNote = `High-contrast luxury texture: structured leather/suede pops against matte ${bot.material}.`;
    } else if (isKnitTop && (isSmoothBot || isDenimBot)) {
      fabricScore = 97;
      fabricNote = `Rich knit texture against smooth ${bot.material} gives instant expensive editorial depth.`;
    } else if (mainTop.colorId === botCol && isKnitTop !== isSmoothBot) {
      fabricScore = 96;
      fabricNote = `Intentional tonal monochrome elevated by contrasting fabric textures.`;
    } else if (mTop.includes("cotton") && isDenimBot) {
      fabricScore = 95;
      fabricNote = "Crisp natural cotton and rigid denim deliver timeless everyday structure.";
    } else if (mTop.includes("linen") && (mBot.includes("linen") || mBot.includes("cotton") || isSmoothBot)) {
      fabricScore = 96;
      fabricNote = "Breathable resort-luxury texture pairing with fluid drape.";
    } else if (isNaturalBoth) {
      fabricScore = 93;
      fabricNote = `All-natural fiber drape (${mainTop.material} + ${bot.material}) reads elevated up close.`;
    }

    let overall = Math.max(50, Math.min(99, Math.round(colorScore * 0.42 + propScore * 0.33 + fabricScore * 0.25)));
    if (propScore <= 65) overall = Math.min(overall, 72);
    if (fabricScore <= 70) overall = Math.min(overall, 75);
    const verdict = overall >= 94 ? "HEAD-TURNER · TOP 0.1%"
      : overall >= 89 ? "EDITORIAL FIT"
      : overall >= 82 ? "CLEAN PAIRING"
      : overall >= 74 ? "DECENT CONTRAST"
      : "CLASH - TRY SWAPPING";
    const verdictCls = overall >= 89 ? "good" : overall >= 82 ? "blue" : "warn";

    const headlineColor = sandwichMatch
      ? `${colorEv.harmonyLabel} + Sandwich Color Framing`
      : (isLuxPair ? `${colorEv.harmonyLabel} (Signature Luxury Palette)` : colorEv.harmonyLabel);

    const tip = overall >= 94
      ? "Runway-grade color, 1/3 proportion, and texture contrast. Add a leather belt or silver chain/watch to finish."
      : overall >= 88
        ? "Strong cohesive fit. Keep hem break clean over footwear and match belt hardware to jewelry."
        : colorScore < 80
          ? "Colors fight slightly. Tap 'Match Best Bottoms' or 'Match Best Top' for instant tonal harmony."
          : propScore < 80
            ? "Upgrade silhouette balance by pairing structured/fitted tops with high-rise wide or relaxed-straight legs."
            : "Contrast matte and textured fabrics (e.g. ribbed knit + wool twill, or leather + rigid denim) for richer depth.";

    return {
      overall,
      verdict,
      verdictCls,
      colorScore,
      propScore,
      fabricScore,
      reasons: [headlineColor, propNote, fabricNote],
      tip
    };
  }

  function findBestMatchesFor(anchorItem, targetSlot, catalog, limit = 8) {
    if (!anchorItem || !Array.isArray(catalog)) return [];
    const cands = catalog.filter((it) => it.slot === targetSlot && it.id !== anchorItem.id);
    const scored = cands.map((cand) => {
      let ev;
      if (anchorItem.slot === "Bottoms") {
        ev = evaluateRealOutfit(targetSlot === "Outerwear" ? cand : null, targetSlot === "Top" ? cand : null, anchorItem, null);
      } else if (anchorItem.slot === "Outerwear") {
        ev = evaluateRealOutfit(anchorItem, targetSlot === "Top" ? cand : null, targetSlot === "Bottoms" ? cand : anchorItem, null);
      } else {
        ev = evaluateRealOutfit(targetSlot === "Outerwear" ? cand : null, anchorItem, targetSlot === "Bottoms" ? cand : null, null);
      }
      // Small bonus for cross-store variety and different color from anchor
      const diffColorBonus = cand.colorId !== anchorItem.colorId ? 2 : 0;
      return { item: cand, score: ev.overall + diffColorBonus, eval: ev };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }

  // 9. 1-CLICK SHAREABLE EDITORIAL OUTFIT BOARD PNG EXPORTER (1080x1350 4:5 MAGAZINE CARD)
  async function exportOutfitBoardPng({ title = "Kuro Editorial Fit", subtitle = "", score = 95, pieces = [], palette = [], bodyProfile = null, cityLabel = "", fetchImageFn = null }) {
    const W = 1080, H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Crisp editorial ivory background + architectural 2px border
    ctx.fillStyle = "#FAF9F6";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#141518";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    const loadImgSafe = async (url) => {
      if (!url) return null;
      let src = url;
      if (url.startsWith("http") && typeof fetchImageFn === "function") {
        try { src = await fetchImageFn(url); } catch (_) {}
      }
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    };

    const drawCover = (img, x, y, w, h, posY = 0.25) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.fillStyle = "#EFECE6";
      ctx.fillRect(x, y, w, h);
      if (img && img.width && img.height) {
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = x + (w - dw) * 0.5;
        const dy = y + (h - dh) * posY;
        ctx.drawImage(img, dx, dy, dw, dh);
      }
      ctx.restore();
      ctx.strokeStyle = "#DCD8CE";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);
    };

    // Header masthead
    const totalEur = pieces.reduce((s, p) => s + (Number(p && p.priceEur) || 0), 0);
    ctx.fillStyle = "#141518";
    ctx.font = "800 22px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("KURO  ·  EDITORIAL OUTFIT BOARD", 56, 78);

    ctx.fillStyle = "#6B6F76";
    ctx.font = "600 18px 'Segoe UI', Arial, sans-serif";
    const metaRight = `${score}/100  ·  €${totalEur.toFixed(0)}${cityLabel ? `  ·  ${cityLabel}` : ""}`;
    const mw = ctx.measureText(metaRight).width;
    ctx.fillText(metaRight, W - 56 - mw, 78);

    ctx.strokeStyle = "#141518";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(56, 98);
    ctx.lineTo(W - 56, 98);
    ctx.stroke();

    // Outfit Title & Subtitle
    ctx.fillStyle = "#141518";
    ctx.font = "800 36px 'Segoe UI', Arial, sans-serif";
    const cleanTitle = String(title || "Curated Outfit").slice(0, 44);
    ctx.fillText(cleanTitle, 56, 152);
    if (subtitle) {
      ctx.fillStyle = "#5A5E66";
      ctx.font = "500 19px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(String(subtitle).slice(0, 76), 56, 184);
    }

    // Load up to 4 distinct piece images
    const validPcs = pieces.filter(Boolean).slice(0, 5);
    const loadedImgs = await Promise.all(validPcs.slice(0, 4).map((p, idx) => loadImgSafe(idx === 0 ? (p.modelImg || p.productImg) : (p.productImg || p.modelImg))));

    // Editorial Photo Grid (y = 210..900 -> 690px tall)
    const gx = 56, gy = 212, gw = W - 112, gh = 680;
    if (loadedImgs.length >= 3) {
      const mainW = Math.round(gw * 0.56);
      const sideW = gw - mainW - 14;
      const halfH = Math.round((gh - 14) * 0.5);
      drawCover(loadedImgs[0], gx, gy, mainW, gh, 0.18);
      drawCover(loadedImgs[1], gx + mainW + 14, gy, sideW, halfH, 0.55);
      drawCover(loadedImgs[2], gx + mainW + 14, gy + halfH + 14, sideW, gh - halfH - 14, 0.50);
    } else if (loadedImgs.length === 2) {
      const halfW = Math.round((gw - 14) * 0.5);
      drawCover(loadedImgs[0], gx, gy, halfW, gh, 0.20);
      drawCover(loadedImgs[1], gx + halfW + 14, gy, gw - halfW - 14, gh, 0.65);
    } else if (loadedImgs[0]) {
      drawCover(loadedImgs[0], gx, gy, gw, gh, 0.22);
    }

    // Palette Swatch Strip (y = 928)
    const sw = window.KuroColorEngine && window.KuroColorEngine.getSwatch;
    let sx = 56;
    const palList = (palette && palette.length ? palette : validPcs.map((p) => p.colorId)).filter(Boolean).slice(0, 5);
    [...new Set(palList)].forEach((cid) => {
      const c = sw ? sw(cid) : { hex: "#141518", name: cid };
      ctx.fillStyle = c.hex;
      ctx.fillRect(sx, 922, 22, 22);
      ctx.strokeStyle = "#141518";
      ctx.lineWidth = 1;
      ctx.strokeRect(sx, 922, 22, 22);
      ctx.fillStyle = "#141518";
      ctx.font = "700 16px 'Segoe UI', Arial, sans-serif";
      const lbl = (c.name || cid).split("/")[0].trim().toUpperCase();
      ctx.fillText(lbl, sx + 30, 939);
      sx += 52 + ctx.measureText(lbl).width;
    });

    // Store-by-Store Piece Breakdown List (y = 975..1285)
    ctx.strokeStyle = "#DCD8CE";
    ctx.beginPath();
    ctx.moveTo(56, 964);
    ctx.lineTo(W - 56, 964);
    ctx.stroke();

    let rowY = 1004;
    validPcs.forEach((p, idx) => {
      const recSz = bodyProfile ? getRecommendedSizeForStore(p.storeId || "uniqlo", p.slot, bodyProfile) : "";
      ctx.fillStyle = "#141518";
      ctx.font = "800 18px 'Segoe UI', Arial, sans-serif";
      const tag = `${idx + 1}. ${(p.brand || "Store").toUpperCase()}  ·  ${p.slot}`;
      ctx.fillText(tag, 56, rowY);

      ctx.fillStyle = "#363940";
      ctx.font = "600 18px 'Segoe UI', Arial, sans-serif";
      const pName = String(p.name || "").slice(0, 44);
      ctx.fillText(pName, 325, rowY);

      const rightTxt = `${recSz ? `Size ${recSz}  ·  ` : ""}${p.priceEur ? `€${Number(p.priceEur).toFixed(2)}` : ""}`;
      ctx.fillStyle = "#141518";
      ctx.font = "700 18px 'Segoe UI', Arial, sans-serif";
      const rw = ctx.measureText(rightTxt).width;
      ctx.fillText(rightTxt, W - 56 - rw, rowY);

      rowY += 54;
    });

    // Footer
    ctx.fillStyle = "#777B84";
    ctx.font = "600 15px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Styled & matched with KURO  ·  Real nearby store pieces", 56, H - 46);

    const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    if (!blob) throw new Error("PNG export failed");
    const slug = String(title || "fit").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "outfit";
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = `kuro-${slug}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);

    let copied = false;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        copied = true;
      }
    } catch (_) {}
    return { filename: `kuro-${slug}.png`, copied };
  }

  return {
    calculateBrandSizing,
    recommendForWeather,
    analyzeClosetMultiplier,
    buildThriftSniperQuery,
    renderStoreLogo,
    inferBrandKeyFromStore,
    getGarmentPreview,
    getRecommendedSizeForStore,
    mountNearbyLeafletMap,
    focusNearbyMapStore,
    destroyNearbyMap,
    evaluateRealOutfit,
    findBestMatchesFor,
    exportOutfitBoardPng,
    GSM_GUIDE,
    FABRIC_FLAGS
  };
})();
