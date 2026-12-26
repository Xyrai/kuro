// Kuro - Combinatorial Infinite Outfit Generator (1,000,000+ High-Harmony Purchasable Combinations)
// Supports real-time filtering by Gender (Men / Women / Unisex), Material (100% Cotton / 100% Wool / Linen / Rigid Denim / Leather),
// Aesthetic Vibe, and Live Size Injection across Uniqlo, H&M, C&A, Zara, Levi's, Octori, Protocol, Harry Rosen, v0pc0k, Vinted & Grailed.

window.KuroOutfitEngine = (function () {
  const TOPS = [
    { name: "Chunky Ribbed Raglan Henley", material: "100% Cotton", gsm: "450gsm Fisherman Rib", genders: ["men", "unisex"], vibes: ["leehk", "quiet", "thrift"], stores: ["hm", "uniqlo", "zara", "ca", "vinted"], img: "./looks/leehk_henley.jpg" },
    { name: "Heavyweight Boxy Crew Tee", material: "100% Cotton", gsm: "280gsm Combed Cotton", genders: ["men", "women", "unisex"], vibes: ["sggen", "sousa", "street"], stores: ["uniqlo", "octori", "hm", "v0pc0k", "vinted"], img: "./looks/look_sousa_hoodie.jpg" },
    { name: "Cropped Zip Knit Polo", material: "100% Merino Wool", gsm: "12-Gauge Fine Knit", genders: ["men", "women", "unisex"], vibes: ["sousa", "leehk", "quiet"], stores: ["zara", "hm", "protocol", "harryrosen", "vinted"], img: "./looks/look_sousa_knit.jpg" },
    { name: "Heavyweight Cropped Boxy Hoodie", material: "100% Cotton", gsm: "500gsm French Terry", genders: ["men", "women", "unisex"], vibes: ["sousa", "sggen", "street"], stores: ["octori", "uniqlo", "hm", "v0pc0k", "grailed"], img: "./looks/look_sousa_hoodie.jpg" },
    { name: "Ribbed Mock-Neck Sweater", material: "100% Wool", gsm: "Mid-Weight Lambswool", genders: ["men", "women", "unisex"], vibes: ["leehk", "quiet", "seoul"], stores: ["uniqlo", "zara", "ca", "harryrosen", "vinted"], img: "./looks/look_overcoat.jpg" },
    { name: "Waffle Thermal Henley", material: "100% Cotton", gsm: "310gsm Textured Waffle", genders: ["men", "unisex"], vibes: ["thrift", "leehk", "sggen"], stores: ["uniqlo", "hm", "ca", "vinted"], img: "./looks/leehk_henley.jpg" },
    { name: "Relaxed Oxford Button-Down", material: "100% Cotton", gsm: "Heavy Brushed Oxford", genders: ["men", "women", "unisex"], vibes: ["quiet", "oldmoney", "sggen"], stores: ["uniqlo", "hm", "protocol", "harryrosen", "vinted"], img: "./looks/look_old_money.jpg" },
    { name: "Fine Merino Knit Polo", material: "100% Merino Wool", gsm: "Extra-Fine Merino", genders: ["men", "women", "unisex"], vibes: ["quiet", "oldmoney", "leehk"], stores: ["uniqlo", "ca", "zara", "harryrosen", "vinted"], img: "./looks/look_sousa_knit.jpg" },
    { name: "Linen Camp-Collar Shirt", material: "100% Linen", gsm: "Breathable Washed Linen", genders: ["men", "women", "unisex"], vibes: ["oldmoney", "quiet", "leehk"], stores: ["uniqlo", "zara", "hm", "harryrosen", "vinted"], img: "./looks/look_old_money.jpg" },
    { name: "Cable-Knit Fisherman Crewneck", material: "100% Wool", gsm: "Heavy Heritage Knit", genders: ["men", "women", "unisex"], vibes: ["leehk", "thrift", "oldmoney"], stores: ["vinted", "grailed", "zara", "ca", "harryrosen"], img: "./looks/leehk_henley.jpg" },
    { name: "Boxy Ribbed Cardigan", material: "100% Wool", gsm: "Chunky Brushed Wool", genders: ["men", "women", "unisex"], vibes: ["sggen", "seoul", "thrift"], stores: ["zara", "uniqlo", "vinted", "grailed"], img: "./looks/look_sousa_knit.jpg" },
    { name: "Cropped Knit Tank / Vest Layer", material: "100% Cotton", gsm: "Structured Ribbed Knit", genders: ["women", "unisex"], vibes: ["seoul", "quiet", "sggen"], stores: ["zara", "hm", "uniqlo", "vinted"], img: "./looks/look_sousa_knit.jpg" },
    { name: "Oversized Poplin Studio Shirt", material: "100% Cotton", gsm: "Crisp 140gsm Poplin", genders: ["women", "unisex", "men"], vibes: ["seoul", "quiet", "sggen"], stores: ["uniqlo", "zara", "hm", "protocol"], img: "./looks/look_old_money.jpg" },
    { name: "Heavyweight Striped Long-Sleeve", material: "100% Cotton", gsm: "290gsm Jersey", genders: ["men", "women", "unisex"], vibes: ["sggen", "thrift", "street"], stores: ["uniqlo", "hm", "vinted", "grailed"], img: "./looks/look_sggen_chore.jpg" },
    { name: "Half-Zip Heavyweight Fleece", material: "100% Cotton", gsm: "440gsm Brushed Fleece", genders: ["men", "women", "unisex"], vibes: ["sousa", "street", "sggen"], stores: ["octori", "uniqlo", "hm", "vinted"], img: "./looks/look_sousa_hoodie.jpg" }
  ];

  const OUTERWEAR = [
    { name: "Cropped Wool Zip Blouson", material: "100% Wool", gsm: "Structured Brushed Wool", genders: ["men", "women", "unisex"], vibes: ["seoul", "sggen", "sousa"], stores: ["zara", "uniqlo", "protocol", "grailed"], img: "./looks/look_seoul_jacket.jpg" },
    { name: "Washed Canvas Chore Jacket", material: "100% Cotton", gsm: "12oz Duck Canvas", genders: ["men", "women", "unisex"], vibes: ["sggen", "thrift", "street"], stores: ["uniqlo", "zara", "vinted", "grailed"], img: "./looks/look_sggen_chore.jpg" },
    { name: "Vintage Levi's Type III Trucker", material: "Rigid Denim", gsm: "14oz Selvedge Cotton", genders: ["men", "women", "unisex"], vibes: ["thrift", "sggen", "street"], stores: ["levis", "vinted", "grailed"], img: "./looks/look_thrift_jacket.jpg" },
    { name: "Tailored Wool Overcoat", material: "100% Wool", gsm: "Heavy Melton Wool", genders: ["men", "women", "unisex"], vibes: ["quiet", "oldmoney", "seoul"], stores: ["zara", "ca", "protocol", "harryrosen", "vinted"], img: "./looks/look_overcoat.jpg" },
    { name: "Boxy Leather Moto / Bomber", material: "Leather / Suede", gsm: "Full-Grain Calfskin", genders: ["men", "women", "unisex"], vibes: ["sousa", "seoul", "thrift"], stores: ["zara", "grailed", "vinted", "v0pc0k", "harryrosen"], img: "./looks/look_thrift_jacket.jpg" },
    { name: "Suede Cropped Harrington", material: "Leather / Suede", gsm: "Supple Goat Suede", genders: ["men", "women", "unisex"], vibes: ["leehk", "quiet", "oldmoney"], stores: ["zara", "harryrosen", "protocol", "vinted"], img: "./looks/look_seoul_jacket.jpg" },
    { name: "Relaxed Cotton Trench Coat", material: "100% Cotton", gsm: "Water-Repellent Gabardine", genders: ["men", "women", "unisex"], vibes: ["seoul", "sggen", "quiet"], stores: ["uniqlo", "zara", "ca", "vinted"], img: "./looks/look_sggen_chore.jpg" },
    { name: "Heavyweight Wool Overshirt", material: "100% Wool", gsm: "Brushed Twill Flannel", genders: ["men", "women", "unisex"], vibes: ["leehk", "sggen", "sousa"], stores: ["uniqlo", "hm", "zara", "vinted"], img: "./looks/look_seoul_jacket.jpg" },
    { name: "Relaxed Linen Summer Blazer", material: "100% Linen", gsm: "Unstructured Drape Linen", genders: ["men", "women", "unisex"], vibes: ["oldmoney", "quiet"], stores: ["zara", "uniqlo", "protocol", "harryrosen"], img: "./looks/look_old_money.jpg" }
  ];

  const BOTTOMS = [
    { name: "High-Rise Wide Pleated Trousers", material: "100% Wool", gsm: "Fluid Tailored Drape", genders: ["men", "women", "unisex"], vibes: ["leehk", "sousa", "quiet", "seoul"], stores: ["uniqlo", "zara", "hm", "protocol", "harryrosen", "vinted"] },
    { name: "Levi's 568 Stay Loose Denim", material: "Rigid Denim", gsm: "100% Cotton 14oz Denim", genders: ["men", "unisex"], vibes: ["sggen", "sousa", "street", "thrift"], stores: ["levis", "vinted", "grailed", "octori"] },
    { name: "Baggy High-Waist Straight Jeans", material: "Rigid Denim", gsm: "100% Cotton Non-Stretch", genders: ["women", "unisex"], vibes: ["sggen", "seoul", "street"], stores: ["levis", "zara", "uniqlo", "hm", "vinted"] },
    { name: "Wide Vintage Fatigue Trousers", material: "100% Cotton", gsm: "Heavy Cotton Sateen", genders: ["men", "women", "unisex"], vibes: ["sggen", "thrift", "street"], stores: ["uniqlo", "zara", "vinted", "grailed"] },
    { name: "Pleated Wide Relaxed Chinos", material: "100% Cotton", gsm: "Heavy Brushed Twill", genders: ["men", "women", "unisex"], vibes: ["leehk", "oldmoney", "quiet"], stores: ["uniqlo", "hm", "ca", "zara", "vinted"] },
    { name: "Levi's 555 Relaxed Straight Denim", material: "Rigid Denim", gsm: "13.5oz Vintage Wash", genders: ["men", "women", "unisex"], vibes: ["sousa", "thrift", "leehk"], stores: ["levis", "vinted", "zara"] },
    { name: "Relaxed Linen Wide Trousers", material: "100% Linen", gsm: "Airy Full-Length Linen", genders: ["men", "women", "unisex"], vibes: ["oldmoney", "quiet", "leehk"], stores: ["uniqlo", "zara", "hm", "vinted"] },
    { name: "Double-Knee Canvas Work Pants", material: "100% Cotton", gsm: "12oz Rigid Work Canvas", genders: ["men", "women", "unisex"], vibes: ["sggen", "street", "thrift"], stores: ["vinted", "grailed", "hm", "octori"] },
    { name: "Wide Wale Corduroy Trousers", material: "100% Cotton", gsm: "Heavy 8-Wale Corduroy", genders: ["men", "women", "unisex"], vibes: ["leehk", "thrift", "sggen"], stores: ["uniqlo", "zara", "vinted", "ca"] },
    { name: "Heavyweight Baggy Sweatpants", material: "100% Cotton", gsm: "480gsm Open-Hem Terry", genders: ["men", "women", "unisex"], vibes: ["sousa", "street"], stores: ["octori", "uniqlo", "hm", "v0pc0k"] }
  ];

  const FOOTWEAR = [
    { name: "Chunky Black Leather Penny Loafers", colorId: "black", material: "Leather / Suede", stores: ["zara", "vinted", "harryrosen", "google_shop"] },
    { name: "Espresso Suede Penny Loafers", colorId: "espresso", material: "Leather / Suede", stores: ["zara", "vinted", "harryrosen", "google_shop"] },
    { name: "Minimalist Track-Sole Leather Derbies", colorId: "black", material: "Leather / Suede", stores: ["zara", "grailed", "harryrosen", "google_shop"] },
    { name: "Retro Low-Profile Suede Sneakers", colorId: "charcoal", material: "Leather / Suede", stores: ["google_shop", "vinted", "grailed"] },
    { name: "Sleek Black Leather Chelsea Boots", colorId: "black", material: "Leather / Suede", stores: ["zara", "vinted", "harryrosen", "google_shop"] },
    { name: "Vintage Mesh & Suede Runners", colorId: "heather_grey", material: "Leather / Suede", stores: ["google_shop", "vinted", "grailed"] }
  ];

  const ACCESSORIES = [
    { name: "Silver Rectangular Tank Watch + Leather Belt", slot: "Watch", colorId: "silver", stores: ["google_shop", "vinted", "grailed", "uniqlo"] },
    { name: "Acetate Statement Glasses + Silver Band Ring", slot: "Accessories", colorId: "silver", stores: ["zara", "vinted", "google_shop"] },
    { name: "Minimalist Silver Chain + Full-Grain Leather Belt", slot: "Belt", colorId: "silver", stores: ["uniqlo", "levis", "vinted", "harryrosen"] },
    { name: "Heritage Check Wool Scarf + Brushed Silver Ring", slot: "Accessories", colorId: "charcoal", stores: ["uniqlo", "zara", "vinted"] }
  ];

  // Fast deterministic PRNG so pagination / shuffle feels crisp and reproducible
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function totalCombinationSpace() {
    // Tops * (Outerwear + 1) * Bottoms * Footwear * Accessories * ~28 harmonious color pairs * 3 genders
    return TOPS.length * (OUTERWEAR.length + 1) * BOTTOMS.length * FOOTWEAR.length * ACCESSORIES.length * 28 * 3;
  }

  function buildSearchQuery(gender, colorName, material, garmentName, sizeTag) {
    const parts = [];
    if (gender && gender !== "all") parts.push(gender);
    if (colorName) parts.push(colorName.split("/")[0].trim().toLowerCase());
    if (material && material !== "all") parts.push(material.toLowerCase().replace("100% ", "").replace(" / ", " "));
    parts.push(garmentName.toLowerCase());
    if (sizeTag && sizeTag !== "all") parts.push(`size ${sizeTag}`);
    return parts.join(" ").replace(/\s+/g, " ").trim();
  }

  // Generates a batch of rich, unique, verified high-harmony purchasable outfits matching active filters!
  function generateOutfitBatch({ gender = "all", material = "all", vibe = "all", size = "all", seed = 42, count = 12 }) {
    const rand = mulberry32(seed);
    const swList = (window.KURO_PALETTE || []).filter((c) => c.group !== "hardware");
    const getSw = window.KuroColorEngine.getSwatch;

    const filterList = (list, checkMat) => {
      let out = list.filter((it) => {
        const gOk = gender === "all" || !it.genders || it.genders.includes(gender);
        const mOk = !checkMat || material === "all" || it.material.toLowerCase().includes(material.toLowerCase());
        const vOk = vibe === "all" || !it.vibes || it.vibes.includes(vibe);
        return gOk && mOk && vOk;
      });
      if (!out.length) {
        // Soft fallback relaxing vibe first, keeping gender & material priority
        out = list.filter((it) => (gender === "all" || !it.genders || it.genders.includes(gender)) && (!checkMat || material === "all" || it.material.toLowerCase().includes(material.toLowerCase())));
      }
      return out.length ? out : list;
    };

    const topsPool = filterList(TOPS, true);
    const outPool = filterList(OUTERWEAR, false);
    const botsPool = filterList(BOTTOMS, material === "Rigid Denim" || material === "100% Linen" || material === "100% Cotton");

    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const results = [];
    const seenKeys = new Set();

    let guard = 0;
    while (results.length < count && guard < count * 18) {
      guard++;
      const top = pick(topsPool);
      const bot = pick(botsPool);
      const useOuter = rand() > 0.44;
      const outer = useOuter ? pick(outPool) : null;
      const acc = pick(ACCESSORIES);

      const topSw = pick(swList);
      const partners = (topSw.bestWith || ["espresso", "black", "charcoal", "navy", "olive"]).filter((p) => p !== "silver");
      const botColorId = partners[Math.floor(rand() * partners.length)] || "black";
      const botSw = getSw(botColorId);

      let outerSw = null;
      if (outer) {
        const outerChoices = ["charcoal", "black", "espresso", "navy", "olive", "camel", "washed_blue"].filter((c) => c !== topSw.id);
        outerSw = getSw(pick(outerChoices));
      }

      const shoe = botSw.temp === "warm"
        ? (rand() > 0.4 ? FOOTWEAR[1] : FOOTWEAR[0])
        : pick([FOOTWEAR[0], FOOTWEAR[2], FOOTWEAR[3], FOOTWEAR[4], FOOTWEAR[5]]);

      const ev = window.KuroColorEngine.evaluateOutfit({
        topColor: topSw.id,
        bottomColor: botSw.id,
        hasOuterwear: Boolean(outer),
        outerColor: outerSw ? outerSw.id : "charcoal",
        shoeColor: shoe.colorId,
        topFit: "Cropped Boxy",
        bottomFit: "Wide Pleated",
        outerType: outer ? outer.name : ""
      });
      if (ev.harmonyScore < 84) continue;

      const sig = `${top.name}|${topSw.id}|${bot.name}|${botSw.id}|${outer ? outer.name : ""}`;
      if (seenKeys.has(sig)) continue;
      seenKeys.add(sig);

      const gLabel = gender === "all" ? "Unisex" : gender.charAt(0).toUpperCase() + gender.slice(1);
      const makeTiers = (item, colorSw, slot) => {
        const q = buildSearchQuery(gender === "all" ? "" : gender, colorSw.name, item.material, item.name, size);
        const tierPrices = {
          vinted: ["Thrift", "EUR 14 - 32"],
          grailed: ["Archive", "EUR 35 - 95"],
          ca: ["Budget", "EUR 19 - 45"],
          hm: ["High-Street", "EUR 24 - 49"],
          uniqlo: ["High-Street", "EUR 29 - 59"],
          zara: ["High-Street", "EUR 39 - 89"],
          levis: ["Denim", "EUR 89 - 119"],
          octori: ["Niche", "EUR 45 - 95"],
          v0pc0k: ["Archive", "EUR 55 - 120"],
          protocol: ["Elevated", "EUR 95 - 180"],
          harryrosen: ["Luxury", "EUR 150+"],
          google_shop: ["Compare", "All Budgets"]
        };
        return (item.stores || ["uniqlo", "zara", "vinted"]).slice(0, 4).map((sid) => {
          const [tier, estPrice] = tierPrices[sid] || ["Shop", "EUR 35 - 75"];
          return {
            tier,
            storeId: sid,
            label: `${colorSw.name.split("/")[0].trim()} ${item.name}`,
            estPrice,
            query: q
          };
        });
      };

      const pieces = [];
      if (outer && outerSw) {
        pieces.push({
          slot: "Outerwear",
          name: `${outerSw.name.split("/")[0].trim()} ${outer.name}`,
          colorId: outerSw.id,
          material: outer.material,
          fitSpec: `${outer.material} · ${outer.gsm} · ${gLabel}`,
          searchQuery: buildSearchQuery(gender === "all" ? "" : gender, outerSw.name, outer.material, outer.name, size),
          tiers: makeTiers(outer, outerSw, "Outerwear")
        });
      }
      pieces.push({
        slot: "Top",
        name: `${topSw.name.split("/")[0].trim()} ${top.name}`,
        colorId: topSw.id,
        material: top.material,
        fitSpec: `${top.material} · ${top.gsm} · ${gLabel}`,
        searchQuery: buildSearchQuery(gender === "all" ? "" : gender, topSw.name, top.material, top.name, size),
        tiers: makeTiers(top, topSw, "Top")
      });
      pieces.push({
        slot: "Bottoms",
        name: `${botSw.name.split("/")[0].trim()} ${bot.name}`,
        colorId: botSw.id,
        material: bot.material,
        fitSpec: `${bot.material} · ${bot.gsm} · ${gLabel}`,
        searchQuery: buildSearchQuery(gender === "all" ? "" : gender, botSw.name, bot.material, bot.name, size),
        tiers: makeTiers(bot, botSw, "Bottoms")
      });
      pieces.push({
        slot: "Footwear",
        name: shoe.name,
        colorId: shoe.colorId,
        material: shoe.material,
        fitSpec: `${shoe.material} · Grounded silhouette finish`,
        searchQuery: buildSearchQuery(gender === "all" ? "" : gender, "", "", shoe.name, ""),
        tiers: makeTiers(shoe, getSw(shoe.colorId), "Footwear")
      });
      pieces.push({
        slot: acc.slot,
        name: acc.name,
        colorId: acc.colorId,
        material: "Metal / Leather",
        fitSpec: "Coordinated hardware & waist finish",
        searchQuery: acc.name.toLowerCase(),
        tiers: makeTiers(acc, getSw(acc.colorId), acc.slot)
      });

      results.push({
        id: `gen-${seed}-${results.length}`,
        generated: true,
        gender: gLabel,
        materialTag: top.material,
        title: `${topSw.name.split("/")[0].trim()} ${top.name.split(" ").slice(-2).join(" ")} & ${botSw.name.split("/")[0].trim()} ${bot.name.split(" ").slice(-2).join(" ")}`,
        creator: `${gLabel} · ${top.material}`,
        platform: `Combo #${(seed * 13 + results.length + 101).toLocaleString()}`,
        sourceUrl: "",
        image: (outer && outer.img) || top.img || "./looks/leehk_henley.jpg",
        vibe: ev.harmonyLabel,
        season: outer ? "Autumn / Winter" : "All-Season",
        vtaperScore: ev.vtaperScore,
        harmonyLabel: ev.harmonyLabel,
        palette: [outerSw ? outerSw.id : null, topSw.id, botSw.id, shoe.colorId].filter(Boolean),
        silhouetteNote: `${ev.harmonyLabel} (${ev.harmonyScore}/100 harmony). Built with ${top.material} top + ${bot.material} bottoms for clean 1/3 to 2/3 proportion.`,
        stylingTips: [
          `Fabric match: ${top.material} (${top.gsm}) paired with ${bot.material} (${bot.gsm}).`,
          `Color harmony scored ${ev.harmonyScore}/100 with ${ev.vtaperScore}/100 V-taper silhouette balance.`,
          "Use the Vinted & Grailed chips to snipe 100% natural fibers at 60-80% off retail, or tap Stores -> Nearby Map to buy locally."
        ],
        pieces
      });
    }
    return results;
  }

  return {
    totalCombinationSpace,
    generateOutfitBatch
  };
})();
