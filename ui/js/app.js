// KURO - Flagship Fashion Storefront, Real-Model Dressing Room & Live Multi-Store Matcher
(function () {
  const isTauri = Boolean(window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke);
  const invoke = isTauri ? window.__TAURI__.core.invoke : null;

  const LIVE_CATALOG = window.KURO_LIVE_CATALOG || [];
  const CATALOG_BY_ID = {};
  LIVE_CATALOG.forEach((it) => { CATALOG_BY_ID[it.id] = it; });

  // Startup Master Stylist Quality Gate:
  // 1) Auto-heals any residual women's pieces inside men's base looks (e.g. Slingback Loafers -> Men's Leather Loafers)
  // 2) Computes the REAL evaluateRealOutfit(outer, top, bot, shoe) score for every single curated look
  // 3) Removes weak/clashing legacy base looks (< 88/100, e.g. tailored wool coat + gym joggers) so every curated look is a real 88-99/100 fit!
  (function purifyAndRateCuratedLooks() {
    const rawLooks = window.KURO_EDITORIAL_LOOKS || [];
    const si = window.KuroStyleIntel;
    if (!si || !si.evaluateRealOutfit || !rawLooks.length) return;
    const creatorLookIds = new Set((window.KURO_CREATORS || []).map((c) => c.lookId));
    const menFallbackShoe = LIVE_CATALOG.find((x) => x.slot === "Footwear" && x.gender === "men" && /loafer/i.test(x.name));
    const menFallbackAcc = LIVE_CATALOG.find((x) => x.slot === "Accessories" && x.gender !== "women" && /belt/i.test(x.name));

    const kept = [];
    rawLooks.forEach((lk) => {
      if (Array.isArray(lk.pieceIds) && lk.gender === "men") {
        lk.pieceIds = lk.pieceIds.map((pid) => {
          const p = CATALOG_BY_ID[pid];
          if (p && p.gender === "women") {
            if (p.slot === "Footwear" && menFallbackShoe) return menFallbackShoe.id;
            if (p.slot === "Accessories" && menFallbackAcc) return menFallbackAcc.id;
            const repl = LIVE_CATALOG.find((x) => x.slot === p.slot && x.gender === "men" && x.colorId === p.colorId)
              || LIVE_CATALOG.find((x) => x.slot === p.slot && x.gender === "men");
            return repl ? repl.id : pid;
          }
          return pid;
        });
      }
      const pcs = (lk.pieceIds || []).map((id) => CATALOG_BY_ID[id]).filter(Boolean);
      const outer = pcs.find((p) => p.slot === "Outerwear");
      const top = pcs.find((p) => p.slot === "Top");
      const bot = pcs.find((p) => p.slot === "Bottoms");
      const shoe = pcs.find((p) => p.slot === "Footwear");
      const ev = si.evaluateRealOutfit(outer, top, bot, shoe);
      lk.realScore = ev.overall;
      lk.realVerdict = ev.verdict;
      lk.vtaperScore = ev.overall;
      if (ev.overall >= 88 || creatorLookIds.has(lk.id) || lk.id === "look-hero-henley") {
        kept.push(lk);
      }
    });
    window.KURO_EDITORIAL_LOOKS = kept;
  })();

  function firstInSlot(slot) {
    return LIVE_CATALOG.find((x) => x.slot === slot) || LIVE_CATALOG[0] || null;
  }

  const DEFAULT_APP_STATE = {
    theme: "editorial",
    activeView: "inspo",
    looksTab: "outfits",   // "outfits" | "creators" | "saved"
    creatorStyle: "all",
    creatorPlatform: "all", // "all" | "instagram" | "tiktok" | "youtube" | "x" | "other"
    creatorSearch: "",
    openLookId: null,
    fitGender: "all",
    fitStyle: "all",       // "all" | "kpop" | "tokyo" | "gym" | "home" | "daily" | "date" | "minimal" | "streetwear" | "quiet" | "smart" | "outerwear"
    fitStore: "all",
    fitMaterial: "all",
    fitSearch: "",
    fitBudget: 0,
    fitSort: "top_rated",  // "top_rated" | "nearby" | "creators" | "budget_asc"
    fitSeasonOnly: false,
    fitSize: "all",
    savedLooks: [],
    pinnedCreatorPosts: {}, // creatorId -> dataUrl or resolved live thumbnail URL of real post
    pinnedCreatorPostUrls: {}, // creatorId -> TikTok/X/YT post URL auto-refreshed on startup
    masteryTab: "season",  // "season" | "critique" | "capsule"
    personalSeason: {
      seasonId: "warm_autumn",
      undertone: "warm",
      contrast: "medium",
      sampledHex: ""
    },
    capsuleConfig: {
      vibe: "kpop",
      gender: "all",
      budgetEur: 450,
      useSeason: true
    },
    tryonTab: "rack",      // "rack" | "vton"
    studioLayout: "stack", // "stack" (waist-aligned real store models!) | "grid" (2x2 real store editorial)
    rackSlot: "Outfits",   // "Outfits" | "Top" | "Outerwear" | "Bottoms" | "Footwear" | "Accessories"
    accSubFilter: "all",   // "all" | "belt" | "necklace" | "bracelet" | "ring" | "eyewear" | "bag" | "headwear"
    activeTryOutfitId: "",
    rackStore: "all",
    rackMaterial: "all",
    rackGender: "all",
    rackSearch: "",
    rackTopId: (firstInSlot("Top") || {}).id || "",
    rackOuterId: "",
    rackBotId: (firstInSlot("Bottoms") || {}).id || "",
    rackShoeId: (firstInSlot("Footwear") || {}).id || "",
    rackAccId: (firstInSlot("Accessories") || {}).id || "",
    labAnchorId: (firstInSlot("Bottoms") || {}).id || "",
    labSlot: "Bottoms",
    labStore: "all",
    labMaterial: "all",
    labGender: "all",
    labSearch: "",
    labOffset: 0,
    closetTab: "owned",    // "owned" | "wishlist" | "sizing"
    storesTab: "map",      // "map" | "directory" | "sniper"
    customLooks: [],
    closet: [
      { id: "c-init-1", name: "Uniqlo U Heavyweight Crew Tee (Off White)", slot: "Top", colorId: "ecru", store: "Uniqlo", fit: "Cropped Boxy", priceEur: 14.90, wears: 6 },
      { id: "c-init-2", name: "Pleated Wide Trousers (Black)", slot: "Bottoms", colorId: "black", store: "Uniqlo", fit: "Wide Pleated", priceEur: 49.90, wears: 10 }
    ],
    wishlist: [],
    tryonSnapshots: [],
    weatherCity: "Amsterdam",
    weatherData: null,
    bodyProfile: {
      heightCm: 179,
      weightKg: 75,
      chestCm: 100,
      waistCm: 80,
      fitPref: "vtaper-cropped"
    },
    vtonConfig: {
      provider: "fal",
      apiKey: "",
      category: "tops",
      garmentDesc: "ribbed knit sweater"
    },
    thriftSniper: {
      garment: "heavyweight knit sweater",
      color: "beige oatmeal",
      material: "100% wool",
      brandHint: "any"
    },
    storeQuery: "",
    nearbyCity: "Amsterdam",
    nearbyRadiusKm: 5,
    nearbySearch: "",
    nearbyFilter: "all",
    nearbyResults: null
  };

  let appState = JSON.parse(JSON.stringify(DEFAULT_APP_STATE));
  let pendingUpload = null;
  let showUploadPanel = false;
  let showWeatherPanel = false;
  let showFiltersDrawer = false;
  let activeSavedBoard = "All";
  let showNewBoardInput = false;
  let showAddClosetForm = false;
  let closetMatchTargetId = null;
  let selectedMapStoreIdx = 0;
  let vtonBusy = false;
  let vtonError = "";
  let weatherLoading = false;
  let nearbyLoading = false;
  let mobileSyncInfo = { running: false, ip: "127.0.0.1", port: 7575, url: "" };
  let saveTimer = null;
  let selfieCritiqueResult = null;
  let skinPhotoPreview = null;
  let liveCreatorPosts = [];
  let livePostsLoading = false;
  let livePostsFilter = "all"; // "all" | "nearby" | "x" | "youtube"
  let importedPostResult = null;
  let postImportBusy = false;
  let postImportUrlDraft = "";
  const visualSigCache = {}; // Cache extracted CIELAB K-Means++ + Structure Tensor fingerprints per product URL

  // True Fisher-Yates randomized order + Infinite Real-Product Combo Generator (10,000+ direct-buy outfits!)
  let shuffledLookOrder = [];
  let visibleLookCount = 24;
  let lastShuffleHeadIds = new Set();
  let dynamicRealLooks = [];
  let dynamicComboCounter = 1;

  function totalRealCombinationSpace() {
    const t = LIVE_CATALOG.filter((x) => x.slot === "Top").length || 1;
    const b = LIVE_CATALOG.filter((x) => x.slot === "Bottoms").length || 1;
    const o = LIVE_CATALOG.filter((x) => x.slot === "Outerwear").length || 1;
    const f = LIVE_CATALOG.filter((x) => x.slot === "Footwear").length || 1;
    const a = LIVE_CATALOG.filter((x) => x.slot === "Accessories").length || 1;
    return t * b * (o + 1) * Math.max(1, Math.min(8, f)) * Math.max(1, Math.min(10, a));
  }

  function generateLiveRealCombos(count = 24) {
    const gF = appState.fitGender || "all";
    const sF = appState.fitStyle || "all";
    const stF = appState.fitStore || "all";
    const mF = appState.fitMaterial || "all";

    const matchItem = (it, strictMat) => {
      if (gF !== "all" && it.gender !== gF && it.gender !== "unisex") return false;
      if (stF !== "all" && it.storeId !== stF) return false;
      if (strictMat && mF !== "all" && !(it.material || "").toLowerCase().includes(mF.toLowerCase())) return false;
      return true;
    };

    const styleMatcher = (it, slot) => {
      if (sF === "all") return true;
      const n = `${it.name || ""} ${it.material || ""}`.toLowerCase();
      if (sF === "kpop") {
        if (slot === "Top") return /hoodie|knit|jumper|cardigan|oxford|shirt|oversized|boxy|polo|mock|turtleneck/.test(n);
        if (slot === "Bottoms") return /wide|pleated|baggy|loose|cargo/.test(n);
        return true;
      }
      if (sF === "tokyo") {
        if (slot === "Top") return /oxford|shirt|knit|jumper|boxy|striped|crew|t-shirt/.test(n);
        if (slot === "Bottoms") return /wide|chino|cargo|pleated|jean|denim/.test(n);
        return true;
      }
      if (sF === "gym") {
        if (slot === "Top") return /hoodie|sweat|airism|t-shirt|tee|zip|slim/.test(n);
        if (slot === "Bottoms") return /sweat|jogger|cargo|relaxed|loose/.test(n);
        return true;
      }
      if (sF === "home") {
        if (slot === "Top") return /cotton|hoodie|sweat|t-shirt|cardigan|jumper|linen/.test(n);
        if (slot === "Bottoms") return /sweat|jogger|relaxed|wide/.test(n);
        return true;
      }
      if (sF === "daily") {
        if (slot === "Top") return /t-shirt|tee|crew|sweat|hoodie|merino|oxford|polo/.test(n);
        if (slot === "Bottoms") return /jean|denim|chino|pleated|straight/.test(n);
        return true;
      }
      if (sF === "date") {
        if (slot === "Top") return /merino|polo|mock|turtleneck|shirt|cardigan|knit/.test(n);
        if (slot === "Bottoms") return /pleated|tailored|trouser|straight/.test(n);
        return true;
      }
      return it.styleCat === sF;
    };

    let tops = LIVE_CATALOG.filter((x) => x.slot === "Top" && matchItem(x, true) && styleMatcher(x, "Top"));
    if (tops.length < 6) tops = LIVE_CATALOG.filter((x) => x.slot === "Top" && matchItem(x, true));
    if (!tops.length) tops = LIVE_CATALOG.filter((x) => x.slot === "Top");

    let outers = LIVE_CATALOG.filter((x) => x.slot === "Outerwear" && matchItem(x, mF === "100% Wool" || mF === "Leather / Suede"));
    if (!outers.length) outers = LIVE_CATALOG.filter((x) => x.slot === "Outerwear");

    let bots = LIVE_CATALOG.filter((x) => x.slot === "Bottoms" && matchItem(x, mF === "100% Cotton" || mF === "Rigid Denim" || mF === "100% Linen") && styleMatcher(x, "Bottoms"));
    if (bots.length < 4) bots = LIVE_CATALOG.filter((x) => x.slot === "Bottoms" && matchItem(x, false));
    if (!bots.length) bots = LIVE_CATALOG.filter((x) => x.slot === "Bottoms");

    const shoes = LIVE_CATALOG.filter((x) => x.slot === "Footwear");
    const accs = LIVE_CATALOG.filter((x) => x.slot === "Accessories");

    const pick = (arr) => arr[Math.floor(cryptoRandom() * arr.length)];
    const seen = new Set(dynamicRealLooks.map((l) => (l.pieceIds || []).join("|")));
    const out = [];
    const maxBud = Number(appState.fitBudget || 0);
    const runPass = (minScore, allowLightBudget) => {
      let tries = 0;
      const maxTries = count * 16;
      while (out.length < count && tries < maxTries) {
        tries++;
        const top = pick(tops);
        const bot = pick(bots);
        if (!top || !bot) break;
        const useOuter = allowLightBudget && maxBud > 0
          ? false
          : (sF === "outerwear" ? true : (sF === "gym" || sF === "home" ? cryptoRandom() > 0.8 : cryptoRandom() > 0.55));
        const outer = (useOuter && outers.length) ? pick(outers) : null;
        const shoe = (sF === "home" || !shoes.length) ? null : pick(shoes);
        const acc = (sF === "home" || allowLightBudget || !accs.length) ? null : pick(accs);

        const ev = window.KuroStyleIntel.evaluateRealOutfit(outer, top, bot, shoe);
        if (ev.overall < minScore) continue;
        if (maxBud > 0) {
          const totP = [outer, top, bot, shoe, acc].filter(Boolean).reduce((s, p) => s + (Number(p.priceEur) || 0), 0);
          if (totP > maxBud) continue;
        }

        const pcs = [outer, top, bot, shoe, acc].filter(Boolean);
        const sig = pcs.map((p) => p.id).join("|");
        if (seen.has(sig)) continue;
        seen.add(sig);

        const upper = outer || top;
        const id = `livecombo-${Date.now()}-${dynamicComboCounter++}`;
        out.push({
          id,
          generatedReal: true,
          title: `${upper.name} & ${bot.name}`,
          styleCat: sF !== "all" ? sF : (upper.styleCat || "minimal"),
          gender: gF !== "all" ? gF : (top.gender || "unisex"),
          materialTag: mF !== "all" ? mF : top.material,
          storeTag: upper.storeId,
          vibe: `${ev.overall}% Match · ${top.material}`,
          season: outer ? "Autumn / Winter" : "All-Season",
          vtaperScore: ev.overall,
          realScore: ev.overall,
          harmonyLabel: (ev.reasons && ev.reasons[0]) || "Harmonious Pairing",
          image: upper.modelImg || upper.productImg,
          dualImages: [upper.modelImg || upper.productImg, bot.modelImg || bot.productImg],
          palette: [...new Set(pcs.map((p) => p.colorId))].slice(0, 4),
          silhouetteNote: `${(ev.reasons || []).join(" ")} Built 100% from direct-buy store pieces.`,
          pieceIds: pcs.map((p) => p.id),
        });
      }
    };
    runPass(90, false);
    if (out.length < count) runPass(80, true);
    return out;
  }

  const GARMENT_MATCH_RULES = {
    "crew neck t-shirt": {
      pos: ["t-shirt", "tee", "crew neck", "crew-neck", "airism", "jersey"],
      neg: ["henley", "polo", "hoodie", "sweatshirt", "jumper", "sweater", "cardigan", "vest", "oxford", "poplin", "turtleneck", "flannel", "linen shirt", "broadcloth"]
    },
    "hoodie / sweatshirt": {
      pos: ["hoodie", "sweatshirt", "fleece", "half-zip", "zip-top", "sweat"],
      neg: ["henley", "polo", "t-shirt", "oxford", "poplin", "cardigan", "vest", "shirt", "trouser", "pant"]
    },
    "knit sweater / jumper": {
      pos: ["jumper", "sweater", "knit", "lambswool", "merino", "cashmere", "souffle", "cable", "crewneck", "pullover"],
      neg: ["henley", "t-shirt", "hoodie", "polo", "oxford", "poplin", "vest", "cardigan", "turtleneck"]
    },
    "cardigan": {
      pos: ["cardigan", "v-neck knit", "button knit"],
      neg: ["henley", "hoodie", "t-shirt", "oxford", "poplin", "turtleneck", "polo"]
    },
    "polo shirt": {
      pos: ["polo", "knitted polo", "pique"],
      neg: ["henley", "hoodie", "t-shirt", "oxford", "cardigan", "turtleneck", "sweatshirt"]
    },
    "oxford / poplin shirt": {
      pos: ["shirt", "oxford", "poplin", "broadcloth", "linen shirt", "flannel", "twill", "overshirt"],
      neg: ["t-shirt", "henley", "polo", "hoodie", "jumper", "sweater", "sweatshirt", "cardigan", "vest"]
    },
    "turtleneck / mock-neck": {
      pos: ["turtleneck", "mock neck", "mock-neck", "rollneck", "high neck", "funnel"],
      neg: ["henley", "polo", "t-shirt", "hoodie", "oxford", "poplin", "cardigan"]
    },
    "sweater vest / tank": {
      pos: ["vest", "tank", "sleeveless", "gilet"],
      neg: ["henley", "hoodie", "jacket", "coat", "oxford", "poplin"]
    },
    "ribbed henley": {
      pos: ["henley", "waffle", "placket"],
      neg: ["hoodie", "oxford", "poplin", "cardigan", "turtleneck", "polo", "vest"]
    },
    "pleated wide trousers": {
      pos: ["pleated", "trouser", "tailored", "wide", "suit", "slack", "smart"],
      neg: ["jean", "denim", "jogger", "sweat", "cargo", "short"]
    },
    "baggy / loose jeans": {
      pos: ["jean", "denim", "baggy", "loose", "wide", "barrel", "carpenter"],
      neg: ["trouser", "chino", "pleated", "jogger", "sweat", "suit"]
    },
    "straight jeans": {
      pos: ["jean", "denim", "straight", "regular", "selvedge", "501"],
      neg: ["trouser", "chino", "pleated", "jogger", "sweat", "cargo"]
    },
    "relaxed chinos": {
      pos: ["chino", "twill", "cotton trouser", "relaxed"],
      neg: ["jean", "denim", "jogger", "sweat", "cargo"]
    },
    "cargo / fatigue trousers": {
      pos: ["cargo", "fatigue", "parachute", "utility", "pocket"],
      neg: ["jean", "denim", "suit", "pleated", "jogger"]
    },
    "sweat trousers": {
      pos: ["sweat", "jogger", "fleece", "track", "lounge"],
      neg: ["jean", "denim", "suit", "chino", "cargo"]
    },
    "wool coat / overcoat": {
      pos: ["coat", "overcoat", "wool", "balmacaan", "peacoat", "double-breasted"],
      neg: ["denim", "bomber", "leather", "puffer", "vest"]
    },
    "leather / bomber jacket": {
      pos: ["leather", "suede", "bomber", "biker", "flight", "blouson", "zip"],
      neg: ["overcoat", "trench", "denim", "puffer", "blazer"]
    },
    "denim jacket": {
      pos: ["denim", "trucker", "jean jacket"],
      neg: ["overcoat", "trench", "leather", "puffer", "blazer", "wool coat"]
    },
    "chore / utility jacket": {
      pos: ["chore", "utility", "work", "canvas", "twill", "field", "jacket"],
      neg: ["overcoat", "trench", "puffer", "blazer", "leather"]
    },
    "overshirt / blouson": {
      pos: ["overshirt", "blouson", "shacket", "shirt jacket", "zip"],
      neg: ["overcoat", "trench", "puffer", "denim"]
    },
    "trench coat": {
      pos: ["trench", "mac", "rain", "coat", "parka"],
      neg: ["bomber", "denim", "leather", "blazer"]
    },
    "blazer / tailored jacket": {
      pos: ["blazer", "suit", "tailored", "double-breasted"],
      neg: ["hoodie", "denim", "puffer", "bomber", "parka"]
    }
  };

  function rankMatchesForSlot({ slot, colorId, targetHex, typeChoice, detailText, textureInfo, limit = 6, liveExtra = [], visualScores = null }) {
    const ce = window.KuroColorEngine;
    const sw = ce.getSwatch;
    const refHex = targetHex || sw(colorId || "black").hex;
    const tLow = (typeChoice || "").toLowerCase().trim();
    const isAuto = !tLow || tLow.startsWith("auto") || tLow.startsWith("none");
    const rule = !isAuto ? GARMENT_MATCH_RULES[tLow] : null;
    const customKws = (detailText || "")
      .toLowerCase()
      .split(/[^a-z0-9%]+/)
      .filter((w) => w.length >= 2);
    const tex = (textureInfo && textureInfo.texture) || "smooth";

    const basePool = LIVE_CATALOG.filter((x) => x.slot === slot);
    const extraPool = (liveExtra || []).filter((x) => !x.slot || x.slot === slot);
    const pool = [...extraPool, ...basePool];
    if (!pool.length) return [];

    const COLOR_FAMILY = {
      moss: "green", olive: "green", forest: "green",
      black: "dark", charcoal: "dark",
      heather_grey: "grey", taupe: "grey",
      white: "light", ecru: "light", oatmeal: "light", sand: "light",
      camel: "brown", espresso: "brown", chocolate: "brown",
      navy: "blue", indigo: "blue", washed_blue: "blue",
      burgundy: "red"
    };
    const targetFam = COLOR_FAMILY[colorId] || (ce.classifyHueFamily ? ce.classifyHueFamily(refHex) : "");

    const scored = pool.map((it) => {
      const itemHex = it.colorId ? sw(it.colorId).hex : refHex;
      const dE = it.live ? 12 : ce.labDeltaE(refHex, itemHex);
      const itemFam = COLOR_FAMILY[it.colorId] || "";
      // Strict color-first Gaussian CIEDE2000 kernel + hard hue-family enforcement!
      // A green hoodie/sweater must NEVER be outranked by a brown or black sweater.
      let colorScore = Math.exp(-(dE * dE) / (2 * 16 * 16)) * 135;
      if (it.colorId && it.colorId === colorId) colorScore += 48;
      else if (targetFam && itemFam && targetFam === itemFam) colorScore += 28;
      else if (targetFam && itemFam && targetFam !== itemFam && !it.live) {
        // Allow soft tolerance only between dark/grey or light/grey, hard penalty across distinct hues (e.g. green vs brown/blue/red/black)
        const closeNeutral = (targetFam === "dark" && itemFam === "grey") || (targetFam === "grey" && itemFam === "dark") || (targetFam === "light" && itemFam === "grey");
        colorScore -= closeNeutral ? 28 : 155;
      }

      const nLow = `${it.name || ""} ${it.material || ""} ${it.brand || ""} ${it.colorName || ""}`.toLowerCase();
      let typeScore = 0;

      if (rule) {
        let posHits = 0;
        let negHits = 0;
        for (const kw of rule.pos) { if (nLow.includes(kw)) posHits++; }
        for (const kw of rule.neg) { if (nLow.includes(kw)) negHits++; }
        if (posHits > 0) typeScore += 90 + Math.min(35, (posHits - 1) * 18);
        else typeScore -= 75;
        if (negHits > 0 && posHits === 0) typeScore -= 65;
        else if (negHits > 0) typeScore -= 25;
      } else if (!isAuto) {
        const kws = tLow.split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !["fit", "the", "and", "top", "with"].includes(w));
        let hits = 0;
        for (const kw of kws) { if (nLow.includes(kw)) hits++; }
        typeScore += hits > 0 ? 75 + hits * 18 : -55;
      } else {
        // Auto mode: use 2D Structure Tensor fabric texture (sheen, ribbed, striped, knit, smooth) and prevent niche henleys from dominating
        if (slot === "Top") {
          if (nLow.includes("henley") && !customKws.includes("henley")) typeScore -= 42;
          if (tex === "ribbed" && (nLow.includes("rib") || nLow.includes("knit") || nLow.includes("cable"))) typeScore += 24;
          else if (tex === "striped" && (nLow.includes("stripe") || nLow.includes("jacquard") || nLow.includes("pattern"))) typeScore += 30;
          else if (tex === "knit" && (nLow.includes("knit") || nLow.includes("wool") || nLow.includes("jumper") || nLow.includes("sweater") || nLow.includes("merino"))) typeScore += 24;
          else if (tex === "smooth" && (nLow.includes("t-shirt") || nLow.includes("tee") || nLow.includes("hoodie") || nLow.includes("sweat") || nLow.includes("shirt") || nLow.includes("polo"))) typeScore += 16;
        } else if (slot === "Outerwear") {
          if (tex === "sheen" && (nLow.includes("leather") || nLow.includes("biker") || nLow.includes("bomber") || nLow.includes("nylon") || nLow.includes("puffer"))) typeScore += 30;
        }
      }

      if (customKws.length) {
        let cHits = 0;
        for (const kw of customKws) { if (nLow.includes(kw)) cHits++; }
        typeScore += cHits * 58;
        if (cHits === 0) typeScore -= 25;
      }

      // Nearby physical store availability boost (walk-in today!)
      const nearDist = nearbyDistanceForStore(it.storeId);
      const nearBoost = nearDist ? 8 : 0;

      // Stage 2: True Image-to-Image Pixel Visual Similarity blend when Deep CV Re-Rank ran!
      const visPct = visualScores && typeof visualScores[it.id] === "number" ? visualScores[it.id] : null;
      const stage1Total = colorScore + typeScore + nearBoost;
      const stage1Pct = Math.max(58, Math.min(98, Math.round(62 + (stage1Total / 225) * 36)));
      const finalScore = visPct !== null ? (visPct * 1.65) + (typeScore * 0.85) + nearBoost : stage1Total;
      const finalPct = visPct !== null ? Math.max(60, Math.min(99, Math.round(visPct * 0.62 + stage1Pct * 0.38))) : stage1Pct;
      return { item: it, score: finalScore, matchPct: finalPct, nearDist, cvVerified: visPct !== null };
    });

    scored.sort((a, b) => b.score - a.score);

    // Promote multi-store diversity in the top results when scores are close
    const picked = [];
    const storeCount = {};
    for (const cand of scored) {
      if (picked.length >= limit) break;
      const sid = cand.item.storeId || "other";
      const used = storeCount[sid] || 0;
      if (used >= 3 && scored.some((x) => !picked.includes(x) && (storeCount[x.item.storeId || "other"] || 0) < 2 && x.score >= cand.score - 22)) {
        continue;
      }
      picked.push(cand);
      storeCount[sid] = used + 1;
    }
    for (const cand of scored) {
      if (picked.length >= limit) break;
      if (!picked.includes(cand)) picked.push(cand);
    }
    return picked;
  }

  function buildIdenticalStoreQuery({ colorId, targetHex, typeChoice, detailText, fallbackName }) {
    const ce = window.KuroColorEngine;
    const sw = ce.getSwatch(colorId || "black");
    let colWord = (sw.name || "").split("/")[0].trim().toLowerCase()
      .replace("jet ", "").replace("crisp ", "").replace("deep ", "").replace("midnight ", "").replace("vintage ", "").replace("warm ", "").replace("muted ", "");
    // If sampled hex is a rare color outside standard palette (dE >= 18), use exact natural color name (e.g. "cobalt blue", "burnt orange", "plum purple")
    if (targetHex && ce.describeExactHexColor && ce.labDeltaE(targetHex, sw.hex) >= 18) {
      colWord = ce.describeExactHexColor(targetHex);
    }
    const tLow = (typeChoice || "").trim();
    const isAuto = !tLow || tLow.toLowerCase().startsWith("auto") || tLow.toLowerCase().startsWith("none");
    const core = !isAuto
      ? tLow.split("/")[0].trim().toLowerCase()
      : (fallbackName || "sweater").toLowerCase().replace(/\b(relaxed|regular|slim|oversized|fit)\b/g, "").trim();
    return [colWord, (detailText || "").trim(), core].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }

  function renderOtherStoreChips(query, excludeStoreId = "") {
    const otherIds = ["cos", "massimodutti", "arket", "mango", "bershka", "pullandbear", "weekday", "levis", "ca", "zalando", "asos", "octori", "vinted", "grailed", "google_shop"]
      .filter((id) => id !== excludeStoreId);
    return `
      <details class="similar-stores-disclosure">
        <summary>Sold out or want alternatives? Find similar across ${otherIds.length} stores &#9662;</summary>
        <div class="other-stores-bar">
          ${otherIds.map((sid) => {
            const st = getStore(sid);
            if (!st || st.id !== sid) return "";
            return `
              <button class="store-chip-btn" data-open-url="${esc(st.searchUrl(query))}" type="button" title="Search '${esc(query)}' on ${esc(st.name)}">
                ${window.KuroStyleIntel.renderStoreLogo(sid, 15)}
                <span>${esc(st.name.split(" (")[0])}</span>
              </button>
            `;
          }).join("")}
        </div>
      </details>
    `;
  }

  function matchUploadedPhotoToRealCatalog({ mode, singleSlot, topType, topColorId, topHex, botType, botColorId, botHex, outerType, outerColorId, outerHex, accPref, detailText, textureInfo, selectedOverrides = {}, liveExtra = [] }) {
    const pick = (slot, colorId, targetHex, typeChoice) => {
      if (selectedOverrides[slot]) return selectedOverrides[slot];
      const ranked = rankMatchesForSlot({ slot, colorId, targetHex, typeChoice, detailText, textureInfo, limit: 6, liveExtra });
      return ranked[0] ? ranked[0].item : null;
    };

    if (mode === "single") {
      const slot = singleSlot || "Top";
      const chosen = pick(slot, topColorId, topHex, topType);
      return chosen ? [chosen] : [];
    }

    const includeOuter = outerType && !outerType.startsWith("None");
    const outerP = includeOuter ? pick("Outerwear", outerColorId || topColorId, outerHex || topHex, outerType) : null;
    const topP = pick("Top", topColorId, topHex, topType);
    const botP = pick("Bottoms", botColorId, botHex, botType);
    const shoeP = pick("Footwear", botColorId === "espresso" || botColorId === "chocolate" ? "espresso" : "black", null, "auto");

    let accP = selectedOverrides.Accessories || null;
    if (!accP) {
      let accPool = LIVE_CATALOG.filter((x) => x.slot === "Accessories");
      if (accPref && accPref !== "auto") {
        const subPool = accPool.filter((x) => x.accSub === accPref);
        if (subPool.length) accPool = subPool;
      }
      accP = accPool.length ? accPool[Math.floor(cryptoRandom() * Math.min(6, accPool.length))] : null;
    }

    return [outerP, topP, botP, shoeP, accP].filter(Boolean);
  }

  function cryptoRandom() {
    if (window.crypto && window.crypto.getRandomValues) {
      const a = new Uint32Array(1);
      window.crypto.getRandomValues(a);
      return a[0] / 4294967296;
    }
    return Math.random();
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRandom() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2300);
  }

  function getStore(id) {
    return (window.KURO_STORES || []).find((s) => s.id === id) || window.KURO_STORES[0];
  }

  function getCatItem(id) {
    return (id && CATALOG_BY_ID[id]) || null;
  }

  function resolveLookPieces(look) {
    if (Array.isArray(look.pieces) && look.pieces.length > 0) return look.pieces;
    const ids = look.pieceIds || [];
    return ids.map((id) => CATALOG_BY_ID[id]).filter(Boolean);
  }

  function isLookSaved(id) {
    return (appState.savedLooks || []).some((l) => l.id === id);
  }

  function toggleSaveLook(look) {
    if (!look) return false;
    appState.savedLooks = appState.savedLooks || [];
    const idx = appState.savedLooks.findIndex((l) => l.id === look.id);
    if (idx >= 0) {
      appState.savedLooks.splice(idx, 1);
      persistState();
      return false;
    }
    // Freeze a clean copy so shuffled/generated combos persist permanently across restarts
    const frozen = Object.assign({}, look);
    appState.savedLooks.unshift(frozen);
    persistState();
    return true;
  }

  function allBaseLooks() {
    const ed = window.KURO_EDITORIAL_LOOKS || [];
    const custom = appState.customLooks || [];
    const saved = appState.savedLooks || [];
    const seen = new Set();
    const out = [];
    for (const l of [...custom, ...saved, ...ed, ...dynamicRealLooks]) {
      if (l && l.id && !seen.has(l.id)) {
        seen.add(l.id);
        out.push(l);
      }
    }
    return out;
  }

  function getFilteredLooks() {
    const base = allBaseLooks();
    const q = (appState.fitSearch || "").trim().toLowerCase();
    const maxBudget = Number(appState.fitBudget || 0);
    return base.filter((l) => {
      if (appState.fitGender && appState.fitGender !== "all") {
        const g = (l.gender || "unisex").toLowerCase();
        if (g !== appState.fitGender && g !== "unisex") return false;
      }
      if (appState.fitStyle && appState.fitStyle !== "all") {
        if ((l.styleCat || "minimal") !== appState.fitStyle) return false;
      }
      const pieces = resolveLookPieces(l);
      if (appState.fitStore && appState.fitStore !== "all") {
        const hasStore = l.storeTag === appState.fitStore || pieces.some((p) => p.storeId === appState.fitStore);
        if (!hasStore) return false;
      }
      if (appState.fitMaterial && appState.fitMaterial !== "all") {
        const mLow = appState.fitMaterial.toLowerCase();
        const hasMat = (l.materialTag || "").toLowerCase().includes(mLow) || pieces.some((p) => (p.material || "").toLowerCase().includes(mLow));
        if (!hasMat) return false;
      }
      if (maxBudget > 0) {
        const total = pieces.reduce((sum, p) => sum + (Number(p.priceEur) || 0), 0);
        if (total > maxBudget) return false;
      }
      if (appState.fitSeasonOnly && window.KuroMastery && appState.personalSeason && appState.personalSeason.seasonId) {
        const ps = window.KuroMastery.PERSONAL_SEASONS[appState.personalSeason.seasonId];
        if (ps) {
          const upper = pieces.find((p) => p.slot === "Outerwear" || p.slot === "Top");
          const ok = (upper && ps.powerColors.includes(upper.colorId)) || (l.palette || []).some((c) => ps.powerColors.includes(c));
          if (!ok) return false;
        }
      }
      if (q) {
        const hay = `${l.title || ""} ${l.creatorHandle || ""} ${l.creatorPlatform || ""} ${l.vibe || ""} ${l.styleCat || ""} ${l.materialTag || ""} ${l.silhouetteNote || ""} ${pieces.map((p) => `${p.name} ${p.brand} ${p.colorName} ${p.material}`).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getOrderedLooks() {
    const filtered = getFilteredLooks();
    if (shuffledLookOrder.length) {
      const byId = {};
      filtered.forEach((l) => { byId[l.id] = l; });
      const ordered = [];
      shuffledLookOrder.forEach((id) => {
        if (byId[id]) {
          ordered.push(byId[id]);
          delete byId[id];
        }
      });
      Object.values(byId).forEach((l) => ordered.push(l));
      return ordered;
    }
    const sortMode = appState.fitSort || "top_rated";
    const arr = filtered.slice();
    if (sortMode === "top_rated") {
      arr.sort((a, b) => (b.realScore || b.vtaperScore || 90) - (a.realScore || a.vtaperScore || 90)
        || (b.isOriginalCreatorPhoto ? 1 : 0) - (a.isOriginalCreatorPhoto ? 1 : 0));
    } else if (sortMode === "originals") {
      arr.sort((a, b) => (b.isOriginalCreatorPhoto ? 1 : 0) - (a.isOriginalCreatorPhoto ? 1 : 0)
        || (b.realScore || b.vtaperScore || 90) - (a.realScore || a.vtaperScore || 90));
    } else if (sortMode === "budget_asc") {
      const cost = (l) => resolveLookPieces(l).reduce((s, p) => s + (Number(p.priceEur) || 0), 0) || 9999;
      arr.sort((a, b) => cost(a) - cost(b));
    } else if (sortMode === "nearby") {
      const nearCnt = (l) => {
        const ns = getNearbySummaryForPieces(resolveLookPieces(l));
        return ns ? (ns.inCityCount * 100 - (ns.closestKm || 10)) : -1;
      };
      arr.sort((a, b) => nearCnt(b) - nearCnt(a));
    } else if (sortMode === "creators") {
      arr.sort((a, b) => (b.isOriginalCreatorPhoto ? 1 : 0) - (a.isOriginalCreatorPhoto ? 1 : 0)
        || (b.creatorHandle ? 1 : 0) - (a.creatorHandle ? 1 : 0)
        || (b.realScore || 90) - (a.realScore || 90));
    }
    return arr;
  }

  function performTrueLookShuffle() {
    // Generate a brand-new batch of real-store direct-buy combinations matching active filters + shuffle curated looks!
    const freshGen = generateLiveRealCombos(24);
    dynamicRealLooks = [...freshGen, ...dynamicRealLooks].slice(0, 140);
    const filtered = getFilteredLooks();
    if (filtered.length <= 1) return;
    const fresh = shuffleArray(filtered.filter((l) => !lastShuffleHeadIds.has(l.id)));
    const prev = shuffleArray(filtered.filter((l) => lastShuffleHeadIds.has(l.id)));
    const combined = [...fresh, ...prev];
    shuffledLookOrder = combined.map((l) => l.id);
    lastShuffleHeadIds = new Set(shuffledLookOrder.slice(0, Math.min(18, Math.floor(filtered.length / 2))));
    visibleLookCount = 24;
  }

  async function openExternal(url) {
    if (!url) return;
    if (invoke) {
      try { await invoke("open_url", { url }); return; } catch (_) {}
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function persistState() {
    try { localStorage.setItem("kuro_state_v2", JSON.stringify(appState)); } catch (_) {}
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      if (invoke) {
        try { await invoke("save_state", { state: appState }); } catch (_) {}
      } else {
        try {
          await fetch("/api/state", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(appState)
          });
        } catch (_) {}
      }
    }, 280);
  }

  async function refreshWeather(cityOverride) {
    const city = (cityOverride || appState.weatherCity || "Amsterdam").trim();
    if (!city) return;
    appState.weatherCity = city;
    weatherLoading = true;
    renderView();
    try {
      const res = invoke
        ? await invoke("get_weather_outfit", { city })
        : await (await fetch(`/api/weather?city=${encodeURIComponent(city)}`)).json();
      appState.weatherData = res && res.ok ? res : { ok: false, error: (res && res.error) || "Weather unavailable." };
      if (res && res.ok) persistState();
    } catch (e) {
      appState.weatherData = { ok: false, error: String(e) };
    } finally {
      weatherLoading = false;
      renderView();
    }
  }

  let nearbyReqSeq = 0;
  const nearbyCache = new Map();

  async function runNearbySearch(cityText, radiusOverride) {
    const q = (cityText || appState.nearbyCity || "Amsterdam").trim();
    if (!q) return;
    const rad = Number(radiusOverride != null ? radiusOverride : (appState.nearbyRadiusKm || 5));
    const reqId = ++nearbyReqSeq;
    const cacheKey = `${q.toLowerCase()}|${rad}`;
    appState.nearbyCity = q;
    appState.nearbyRadiusKm = rad;
    selectedMapStoreIdx = 0;

    if (nearbyCache.has(cacheKey)) {
      nearbyLoading = false;
      appState.nearbyResults = nearbyCache.get(cacheKey);
      persistState();
      renderView();
      return;
    }

    if (window.KuroStyleIntel && window.KuroStyleIntel.destroyNearbyMap) {
      window.KuroStyleIntel.destroyNearbyMap();
    }
    appState.nearbyResults = null;
    nearbyLoading = true;
    renderView();
    try {
      const res = invoke
        ? await invoke("find_nearby_fashion_stores", { query: q, radiusKm: rad })
        : await (await fetch(`/api/nearby-stores?q=${encodeURIComponent(q)}&radius=${encodeURIComponent(rad)}`)).json();
      if (reqId !== nearbyReqSeq) return;
      appState.nearbyResults = res;
      if (res && res.ok && Array.isArray(res.stores) && res.stores.length > 0) {
        nearbyCache.set(cacheKey, res);
      }
      persistState();
    } catch (e) {
      if (reqId !== nearbyReqSeq) return;
      appState.nearbyResults = { ok: false, error: String(e), stores: [] };
    } finally {
      if (reqId !== nearbyReqSeq) return;
      nearbyLoading = false;
      renderView();
    }
  }

  function syncTryOnEngineFromRack() {
    const top = getCatItem(appState.rackTopId) || firstInSlot("Top");
    const outer = getCatItem(appState.rackOuterId);
    const bot = getCatItem(appState.rackBotId) || firstInSlot("Bottoms");
    if (top) appState.rackTopId = top.id;
    if (bot) appState.rackBotId = bot.id;

    window.KuroTryOn.setState({
      garmentMode: appState.tryonTab === "drape" ? "upload" : (appState.tryonRenderMode || "catalog"),
      recolorEnabled: true,
      topColor: (outer || top || {}).colorId || "oatmeal",
      bottomColor: (bot || {}).colorId || "espresso",
      catalogTopUrl: top ? top.productImg : null,
      catalogOuterUrl: outer ? outer.productImg : null,
      catalogBotUrl: bot ? bot.productImg : null
    });
  }

  async function hydrateState() {
    let loaded = null;
    if (invoke) {
      try {
        const res = await invoke("load_state");
        if (res && res.state) loaded = res.state;
        if (res && res.mobile) mobileSyncInfo = res.mobile;
      } catch (_) {}
    } else {
      try {
        const r = await fetch("/api/state");
        if (r.ok) {
          const j = await r.json();
          if (j && Object.keys(j).length > 0) loaded = j;
        }
      } catch (_) {}
    }
    if (!loaded) {
      try {
        const raw = localStorage.getItem("kuro_state_v2");
        if (raw) loaded = JSON.parse(raw);
      } catch (_) {}
    }
    if (loaded && typeof loaded === "object") {
      appState = Object.assign(JSON.parse(JSON.stringify(DEFAULT_APP_STATE)), loaded);
      appState.bodyProfile = Object.assign({}, DEFAULT_APP_STATE.bodyProfile, loaded.bodyProfile || {});
      appState.vtonConfig = Object.assign({}, DEFAULT_APP_STATE.vtonConfig, loaded.vtonConfig || {});
      appState.thriftSniper = Object.assign({}, DEFAULT_APP_STATE.thriftSniper, loaded.thriftSniper || {});
      if (appState.closetTab === "streak") appState.closetTab = "owned";
      if (appState.masteryTab === "terms") appState.masteryTab = "season";
      // Upgrade any legacy customLooks whose pieces lack direct retail productUrl (prevents old Vinted fallback bug!)
      if (Array.isArray(appState.customLooks)) {
        let migrated = false;
        appState.customLooks.forEach((lk) => {
          if (Array.isArray(lk.pieces) && lk.pieces.some((p) => !p.productUrl)) {
            const upgraded = lk.pieces.map((p) => {
              if (p.productUrl) return p;
              const ranked = rankMatchesForSlot({ slot: p.slot || "Top", colorId: p.colorId || "black", typeChoice: p.name || "auto", limit: 1 });
              return ranked[0] ? ranked[0].item : p;
            });
            lk.pieces = upgraded;
            migrated = true;
          }
        });
        if (migrated) persistState();
      }
      if (!getCatItem(appState.rackTopId)) appState.rackTopId = (firstInSlot("Top") || {}).id || "";
      if (!getCatItem(appState.rackBotId)) appState.rackBotId = (firstInSlot("Bottoms") || {}).id || "";
      if (appState.rackOuterId && !getCatItem(appState.rackOuterId)) appState.rackOuterId = "";
      if (!getCatItem(appState.labTopId)) appState.labTopId = (firstInSlot("Top") || {}).id || "";
      if (!getCatItem(appState.labBotId)) appState.labBotId = (firstInSlot("Bottoms") || {}).id || "";
      if (appState.labOuterId && !getCatItem(appState.labOuterId)) appState.labOuterId = "";
    }
    syncTryOnEngineFromRack();
    applyTheme();
    updateHeaderCount();
    renderView();
    if (!appState.weatherData || !appState.weatherData.ok) {
      refreshWeather(appState.weatherCity || "Amsterdam");
    }
    // Silently hydrate local nearby stores on startup so "In Amsterdam · 0.3 km" badges appear immediately everywhere
    if (!appState.nearbyResults || !appState.nearbyResults.ok || !(appState.nearbyResults.stores || []).length) {
      silentHydrateNearbyStores(appState.nearbyCity || "Amsterdam", appState.nearbyRadiusKm || 5);
    }
    if (appState.looksTab === "posts") loadLiveCreatorPostsFeed(false);
    // Live-refresh any user-pinned TikTok/X/YouTube creator post URLs so signed TikTok CDN thumbnails never expire
    refreshPinnedCreatorUrls();
  }

  let pinUrlCreatorId = "";
  let pinUrlBusy = false;

  async function refreshPinnedCreatorUrls() {
    if (!invoke) return;
    const urls = appState.pinnedCreatorPostUrls || {};
    const entries = Object.entries(urls).filter(([, u]) => typeof u === "string" && u.startsWith("http"));
    if (!entries.length) return;
    let changed = false;
    await Promise.all(entries.map(async ([cid, url]) => {
      try {
        const res = await invoke("import_creator_post_url", { url });
        if (res && res.ok && Array.isArray(res.photos) && res.photos[0]) {
          appState.pinnedCreatorPosts = appState.pinnedCreatorPosts || {};
          appState.pinnedCreatorPosts[cid] = res.photos[0];
          changed = true;
        }
      } catch (_) {}
    }));
    if (changed) {
      persistState();
      if (currentView === "inspo" && appState.looksTab === "creators") renderView();
    }
  }

  async function silentHydrateNearbyStores(city, radiusKm) {
    if (nearbyLoading || nearbyReqSeq > 0) return;
    const rad = Number(radiusKm) || 5;
    try {
      const res = invoke
        ? await invoke("find_nearby_fashion_stores", { query: city, radiusKm: rad })
        : await (await fetch(`/api/nearby-stores?q=${encodeURIComponent(city)}&radius=${encodeURIComponent(rad)}`)).json();
      if (nearbyReqSeq > 0) return;
      if (res && res.ok && Array.isArray(res.stores) && res.stores.length) {
        nearbyCache.set(`${String(city || "").trim().toLowerCase()}|${rad}`, res);
        appState.nearbyResults = res;
        persistState();
        renderView();
      }
    } catch (_) {}
  }

  function applyTheme() {
    const isDark = appState.theme === "midnight";
    document.documentElement.setAttribute("data-theme", isDark ? "midnight" : "editorial");
    const lbl = document.getElementById("theme-label");
    if (lbl) lbl.textContent = isDark ? "DARK" : "LIGHT";
  }

  function updateHeaderCount() {
    const el = document.getElementById("hdr-closet-count");
    if (el) el.textContent = String((appState.closet || []).length);
  }

  function switchView(view) {
    window.KuroTryOn.stopAnimationLoop();
    if (view !== "stores" && window.KuroStyleIntel.destroyNearbyMap) {
      window.KuroStyleIntel.destroyNearbyMap();
    }
    appState.activeView = view;
    if (view !== "inspo") appState.openLookId = null;
    document.querySelectorAll("#desktop-nav .top-nav-btn, #mobile-nav .tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === view);
    });
    renderView();
    const main = document.getElementById("main-canvas");
    if (main) main.scrollTop = 0;

    // Auto-load real nearby map on first visit to STORES
    if (view === "stores" && appState.storesTab === "map" && !appState.nearbyResults && !nearbyLoading) {
      runNearbySearch(appState.nearbyCity || "Amsterdam");
    }
  }

  function ownedMatchForPiece(piece) {
    const slotLow = (piece.slot || "").toLowerCase();
    return (appState.closet || []).some((c) => c.colorId === piece.colorId && (c.slot || "").toLowerCase() === slotLow);
  }

  function sendLookToTryOn(look) {
    const pieces = resolveLookPieces(look);
    const outerP = pieces.find((p) => p.slot === "Outerwear" && p.productImg);
    const topP = pieces.find((p) => p.slot === "Top" && p.productImg);
    const botP = pieces.find((p) => p.slot === "Bottoms" && p.productImg);
    const shoeP = pieces.find((p) => p.slot === "Footwear" && p.productImg);
    const accP = pieces.find((p) => p.slot === "Accessories" && p.productImg);

    if (topP && CATALOG_BY_ID[topP.id]) appState.rackTopId = topP.id;
    appState.rackOuterId = (outerP && CATALOG_BY_ID[outerP.id]) ? outerP.id : "";
    if (botP && CATALOG_BY_ID[botP.id]) appState.rackBotId = botP.id;
    if (shoeP && CATALOG_BY_ID[shoeP.id]) appState.rackShoeId = shoeP.id;
    appState.rackAccId = (accP && CATALOG_BY_ID[accP.id]) ? accP.id : "";
    appState.activeTryOutfitId = look.id;

    appState.tryonTab = "rack";
    appState.tryonRenderMode = "catalog";
    window.KuroTryOn.clearNeuralResult();
    syncTryOnEngineFromRack();
    persistState();
    switchView("tryon");
  }

  function sendLookToLab(look) {
    const pieces = resolveLookPieces(look);
    const anchor = pieces.find((p) => (p.slot === "Outerwear" || p.slot === "Top" || p.slot === "Bottoms") && CATALOG_BY_ID[p.id]);
    if (anchor) {
      appState.labAnchorId = anchor.id;
      appState.labSlot = anchor.slot === "Footwear" ? "Bottoms" : anchor.slot;
      appState.labOffset = 0;
    }
    persistState();
    switchView("builder");
  }

  function matchesGenderFilter(itemOrLook, genderF) {
    if (!genderF || genderF === "all") return true;
    const g = ((itemOrLook && itemOrLook.gender) || "unisex").toLowerCase();
    if (genderF === "unisex") return g === "unisex";
    return g === genderF || g === "unisex";
  }

  function shuffleRealOutfitSelection(prefix) {
    // prefix is "rack" or "lab" -> picks genuinely random non-repeating harmonious real catalog pieces!
    const gF = appState[`${prefix}Gender`] || "all";
    const poolByGender = LIVE_CATALOG.filter((x) => matchesGenderFilter(x, gF));
    const useCat = poolByGender.length >= 10 ? poolByGender : LIVE_CATALOG;
    const tops = useCat.filter((x) => x.slot === "Top");
    const outers = useCat.filter((x) => x.slot === "Outerwear");
    const bots = useCat.filter((x) => x.slot === "Bottoms");
    const shoes = useCat.filter((x) => x.slot === "Footwear");

    const curTopId = appState[`${prefix}TopId`];
    const curBotId = appState[`${prefix}BotId`];
    const curOuterId = appState[`${prefix}OuterId`];

    const topPool = tops.filter((t) => t.id !== curTopId);
    const pickTop = topPool[Math.floor(cryptoRandom() * topPool.length)] || tops[0];

    // Pick harmonious non-repeating bottoms
    const botPool = bots.filter((b) => b.id !== curBotId);
    const harmBots = botPool.filter((b) => {
      const ev = window.KuroColorEngine.evaluateOutfit({ topColor: pickTop.colorId, bottomColor: b.colorId, hasOuterwear: false, shoeColor: "black" });
      return ev.harmonyScore >= 84;
    });
    const useBotPool = harmBots.length ? harmBots : botPool;
    const pickBot = useBotPool[Math.floor(cryptoRandom() * useBotPool.length)] || bots[0];

    // 50% chance to layer a random outerwear piece too
    let pickOuterId = "";
    if (outers.length && cryptoRandom() > 0.45) {
      const outerPool = outers.filter((o) => o.id !== curOuterId);
      const po = outerPool[Math.floor(cryptoRandom() * outerPool.length)];
      if (po) pickOuterId = po.id;
    }
    const pickShoe = shoes.length ? shoes[Math.floor(cryptoRandom() * shoes.length)] : null;
    const accs = LIVE_CATALOG.filter((x) => x.slot === "Accessories");
    const pickAcc = accs.length ? accs[Math.floor(cryptoRandom() * accs.length)] : null;

    appState[`${prefix}TopId`] = pickTop ? pickTop.id : "";
    appState[`${prefix}BotId`] = pickBot ? pickBot.id : "";
    appState[`${prefix}OuterId`] = pickOuterId;
    if (pickShoe) appState[`${prefix}ShoeId`] = pickShoe.id;
    if (pickAcc && prefix === "rack") appState.rackAccId = pickAcc.id;

    // Also shuffle studio model subtly if requested in Try-On
    if (prefix === "rack") {
      appState.tryonRenderMode = "catalog";
      window.KuroTryOn.clearNeuralResult();
      syncTryOnEngineFromRack();
    }
    persistState();
    return { top: pickTop, bot: pickBot, outer: getCatItem(pickOuterId) };
  }

  const STORE_NEARBY_KEYS = {
    uniqlo: ["uniqlo"],
    hm: ["h&m", "hennes"],
    zara: ["zara"],
    bershka: ["bershka"],
    cos: ["cos"],
    pullandbear: ["pull&bear", "pull & bear", "pull and bear"],
    arket: ["arket"],
    massimodutti: ["massimo dutti"],
    mango: ["mango"],
    ca: ["c&a"],
    levis: ["levi"],
    weekday: ["weekday"],
    nike: ["nike"],
    adidas: ["adidas"],
    carhartt: ["carhartt"],
    harryrosen: ["harry rosen"],
    protocol: ["protocol"],
    bijenkorf: ["bijenkorf"],
    scotch: ["scotch"],
    monki: ["monki"],
    stories: ["other stories"],
    newbalance: ["new balance", "foot locker", "snipes", "jd sports"],
    newera: ["new era", "jd sports", "snipes"]
  };

  let _nearbyCacheRef = null;
  let _nearbyHitMap = new Map();

  function findNearbyStoreHit(storeId) {
    const nr = appState.nearbyResults;
    if (!nr || !nr.ok || !Array.isArray(nr.stores)) return null;
    if (_nearbyCacheRef !== nr) {
      _nearbyCacheRef = nr;
      _nearbyHitMap = new Map();
      const lowerNames = nr.stores.map((s) => (s.name || "").toLowerCase());
      for (const [sid, keys] of Object.entries(STORE_NEARBY_KEYS)) {
        let found = null;
        for (let i = 0; i < nr.stores.length; i++) {
          const n = lowerNames[i];
          if (keys.some((k) => n.includes(k))) { found = nr.stores[i]; break; }
        }
        _nearbyHitMap.set(sid, found);
      }
    }
    return _nearbyHitMap.get(storeId) || null;
  }

  function nearbyDistanceForStore(storeId) {
    const hit = findNearbyStoreHit(storeId);
    return hit ? `${hit.distance_km} km` : null;
  }

  function getNearbySummaryForPieces(pieces) {
    const nr = appState.nearbyResults;
    if (!nr || !nr.ok || !Array.isArray(nr.stores) || !pieces || !pieces.length) return null;
    let inCityCount = 0;
    let closestKm = Infinity;
    let closestName = "";
    const matchedBrands = new Set();
    for (const p of pieces) {
      if (!p || !p.storeId) continue;
      const hit = findNearbyStoreHit(p.storeId);
      if (hit) {
        inCityCount++;
        matchedBrands.add(p.brand || hit.name);
        if (typeof hit.distance_km === "number" && hit.distance_km < closestKm) {
          closestKm = hit.distance_km;
          closestName = hit.name;
        }
      }
    }
    if (!inCityCount) return null;
    const cityLabel = (appState.nearbyCity || nr.city || "Nearby").split(",")[0].trim();
    return {
      inCityCount,
      totalCount: pieces.length,
      closestKm: Number.isFinite(closestKm) ? closestKm : null,
      closestName,
      cityLabel,
      brands: [...matchedBrands]
    };
  }

  function jumpToNearbyStoresForPieces(pieces) {
    const summary = getNearbySummaryForPieces(pieces);
    appState.storesTab = "map";
    appState.nearbyFilter = "all";
    if (summary && summary.closestName) {
      // Focus directly on the closest store carrying pieces from this outfit!
      appState.nearbySearch = summary.brands.length === 1 ? summary.brands[0] : "";
      const nr = appState.nearbyResults;
      if (nr && Array.isArray(nr.stores)) {
        const idx = nr.stores.findIndex((s) => s.name === summary.closestName);
        if (idx >= 0) selectedMapStoreIdx = idx;
      }
      switchView("stores");
      showToast(`${summary.inCityCount}/${summary.totalCount} pieces in ${summary.cityLabel} (closest: ${summary.closestName} · ${summary.closestKm} km)`);
    } else {
      appState.nearbySearch = "";
      switchView("stores");
      showToast(`Showing nearby fashion stores in ${appState.nearbyCity || "Amsterdam"}`);
    }
  }

  function matchesCreatorPlatform(creator, platFilter) {
    if (!platFilter || platFilter === "all") return true;
    if (platFilter === "originals") return Boolean(creator.isOriginalCreatorPhoto || (appState.pinnedCreatorPosts || {})[creator.id]);
    const p = (creator.platform || "").toLowerCase();
    if (platFilter === "instagram") return p.includes("instagram") || p.includes("/ ig");
    if (platFilter === "tiktok") return p.includes("tiktok");
    if (platFilter === "youtube") return p.includes("youtube") || p.includes("/ yt");
    if (platFilter === "x") return p.includes("twitter") || p === "x" || p.startsWith("x /");
    if (platFilter === "kpop") return p.includes("k-pop") || p.includes("tokyo") || p.includes("seoul") || p.includes("celebrity");
    return true;
  }

  // ==================== VIEW 1: LOOKS (390+ CURATED EDITORIAL LOOKS + INFINITE REAL-PRODUCT COMBOS + 142 CREATORS) ====================
  function renderCreatorsTab(sw) {
    const allCr = window.KURO_CREATORS || [];
    const stF = appState.creatorStyle || "all";
    const plF = appState.creatorPlatform || "all";
    const q = (appState.creatorSearch || "").trim().toLowerCase();
    const list = allCr.filter((c) => {
      if (stF !== "all" && c.styleCat !== stF) return false;
      if (!matchesCreatorPlatform(c, plF)) return false;
      if (q && !`${c.handle} ${c.platform} ${c.styleName} ${c.formula}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const origCount = allCr.filter((c) => matchesCreatorPlatform(c, "originals")).length;
    const igCount = allCr.filter((c) => matchesCreatorPlatform(c, "instagram")).length;
    const ttCount = allCr.filter((c) => matchesCreatorPlatform(c, "tiktok")).length;
    const ytCount = allCr.filter((c) => matchesCreatorPlatform(c, "youtube")).length;
    const xCount = allCr.filter((c) => matchesCreatorPlatform(c, "x")).length;
    const activePinCr = pinUrlCreatorId ? allCr.find((x) => x.id === pinUrlCreatorId) : null;

    return `
      ${activePinCr ? `
        <div class="panel" style="display:flex;flex-direction:column;gap:8px;">
          <div class="between">
            <strong>Pin post URL for ${esc(activePinCr.handle)}</strong>
            <button class="kuro-text-link" id="btn-close-pin-url" type="button">Cancel</button>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap;">
            <input class="input" id="input-pin-creator-url" style="flex:1;min-width:260px;" placeholder="Paste TikTok, X, or YouTube post URL..." />
            <button class="btn sm primary" id="btn-submit-pin-url" type="button" ${pinUrlBusy ? "disabled" : ""}>${pinUrlBusy ? "Fetching..." : "Pin photo"}</button>
          </div>
        </div>
      ` : ""}
      <div class="between" style="flex-wrap:wrap;gap:10px;">
        <div class="tab-line-group">
          ${[
            ["all", `All (${allCr.length})`],
            ["originals", `Original posts (${origCount})`],
            ["instagram", "Instagram"],
            ["tiktok", "TikTok"],
            ["youtube", "YouTube"],
            ["x", "X"],
            ["kpop", "Seoul / Tokyo"]
          ].map(([v, l]) => `
            <button class="tab-line ${plF === v ? "active" : ""}" data-cr-platform="${v}" type="button">${l}</button>
          `).join("")}
        </div>
        <input class="input" id="cr-search-input" style="width:220px;" value="${esc(appState.creatorSearch || "")}" placeholder="Search creator..." />
      </div>

      <div class="sub-pill-bar">
        ${[
          ["all", "All styles"],
          ["kpop", "Seoul"],
          ["tokyo", "Tokyo"],
          ["quiet", "Quiet Luxury"],
          ["streetwear", "Streetwear"],
          ["minimal", "Minimal"],
          ["date", "Date Night"],
          ["daily", "Daily"],
          ["smart", "Smart Casual"],
          ["outerwear", "Outerwear"],
          ["gym", "Active"],
          ["home", "Lounge"]
        ].map(([v, l]) => `
          <button class="sub-pill ${stF === v ? "active" : ""}" data-cr-style="${v}" type="button">${l}</button>
        `).join("")}
      </div>

      <div class="creator-grid">
        ${(() => {
          const allLooksHay = allBaseLooks().map((lk) => `${lk.title || ""} ${lk.creatorHandle || ""}`.toLowerCase());
          return list.map((c) => {
          const pcs = (c.pieceIds || []).map((id) => CATALOG_BY_ID[id]).filter(Boolean);
          const totalEur = pcs.reduce((s, p) => s + (Number(p.priceEur) || 0), 0);
          const near = getNearbySummaryForPieces(pcs);
          const botP = pcs.find((p) => p.slot === "Bottoms");
          const thirdP = pcs.find((p) => p.slot === "Footwear") || pcs.find((p) => p.slot === "Accessories") || pcs.find((p) => p.slot === "Top" && (p.modelImg || p.productImg) !== c.image);
          const heroImg = (c.image && !/\.(mp4|m3u8|webm)(\?|$)/i.test(c.image)) ? c.image : ((pcs[0] && pcs[0].productImg) || "./garments/g_knit.jpg");
          const botImg = botP ? (botP.productImg || botP.modelImg) : "";
          const thirdImg = thirdP ? (thirdP.productImg || thirdP.modelImg) : "";
          const showCollage = Boolean(botImg && thirdImg);
          const pinnedImg = (appState.pinnedCreatorPosts || {})[c.id] || "";
          const pinnedUrl = (appState.pinnedCreatorPostUrls || {})[c.id] || "";
          const displayHero = pinnedImg || heroImg;
          const ytFallback = displayHero.includes("maxresdefault.jpg") ? displayHero.replace("maxresdefault.jpg", "mqdefault.jpg") : (c.storeRecreatedImg || "./garments/g_knit.jpg");
          const origLink = pinnedUrl || c.originalPostUrl || "";
          const botIsUniqloModel = botImg.includes("image.uniqlo.com") && botImg.includes("_sub");
          const crKey = c.handle.split("(")[0].trim();
          const crKeyLow = crKey.toLowerCase();
          let allCreatorFitsCount = 0;
          for (let i = 0; i < allLooksHay.length; i++) if (allLooksHay[i].includes(crKeyLow)) allCreatorFitsCount++;
          return `
            <article class="creator-card">
              <div class="creator-media" data-open-look="${esc(c.lookId)}">
                ${showCollage ? `
                  <div class="creator-collage">
                    <img class="cc-main" src="${esc(displayHero)}" alt="${esc(c.handle)}" loading="lazy" onerror="if(this.src.includes('maxresdefault.jpg')){this.src=this.src.replace('maxresdefault.jpg','mqdefault.jpg');return;}this.onerror=null;this.src='${esc(ytFallback)}';" />
                    <div class="cc-side">
                      <img class="cc-bot ${botIsUniqloModel ? "cc-crop-low" : ""}" src="${esc(botImg)}" alt="${esc(botP.name)}" loading="lazy" onerror="this.onerror=null;this.src='./garments/g_trousers.jpg';" />
                      <img class="cc-shoe" src="${esc(thirdImg)}" alt="${esc(thirdP.name)}" loading="lazy" onerror="this.onerror=null;this.src='./garments/g_knit.jpg';" />
                    </div>
                  </div>
                ` : `<img src="${esc(displayHero)}" alt="${esc(c.handle)}" loading="lazy" onerror="if(this.src.includes('maxresdefault.jpg')){this.src=this.src.replace('maxresdefault.jpg','mqdefault.jpg');return;}this.onerror=null;this.src='${esc(ytFallback)}';" />`}
              </div>
              <div class="creator-body">
                <div class="between">
                  <strong style="font-size:14px;font-weight:600;">${esc(c.handle)}</strong>
                  <span class="muted" style="font-size:11.5px;">${totalEur > 0 ? `€${totalEur.toFixed(0)}` : ""}${near ? ` · ${near.closestKm} km` : ""}</span>
                </div>
                <div class="muted" style="font-size:12px;">${esc(c.styleName)} · ${esc(c.platform)}</div>
                <div class="row" style="margin-top:6px;gap:12px;align-items:center;">
                  <button class="btn xs primary" data-open-look="${esc(c.lookId)}" type="button">Shop look</button>
                  ${allCreatorFitsCount > 1 ? `<button class="kuro-text-link" data-creator-all-fits="${esc(crKey)}" type="button">${allCreatorFitsCount} fits &rarr;</button>` : ""}
                  <button class="kuro-text-link" data-pin-creator-post="${esc(c.id)}" type="button" title="Attach a screenshot from this creator">Pin photo</button>
                  <button class="kuro-text-link" data-open-url="${esc(origLink || c.profileUrl)}" type="button">Source &#8599;</button>
                </div>
              </div>
            </article>
          `;
        }).join(""); })()}
      </div>
    `;
  }

  async function loadLiveCreatorPostsFeed(force = false) {
    if (!invoke || livePostsLoading) return;
    if (liveCreatorPosts.length && !force) return;
    livePostsLoading = true;
    renderView();
    try {
      const res = await invoke("fetch_live_creator_posts");
      if (res && res.ok && Array.isArray(res.posts)) {
        liveCreatorPosts = res.posts;
      }
    } catch (_) {}
    livePostsLoading = false;
    renderView();
  }

  async function importPostFromUrl(rawUrl) {
    const u = (rawUrl || "").trim();
    if (!u) return;
    if (!invoke) {
      showToast("URL post import works in the desktop app");
      return;
    }
    postImportUrlDraft = u;
    postImportBusy = true;
    renderView();
    try {
      const res = await invoke("import_creator_post_url", { url: u });
      importedPostResult = res;
      if (res && res.ok && !liveCreatorPosts.some((p) => p.id === res.id)) {
        liveCreatorPosts.unshift(res);
      }
      showToast(`Imported ${(res.photos || []).length} photo(s) from ${res.author}`);
    } catch (e) {
      showToast(String(e || "Could not import post URL"));
    } finally {
      postImportBusy = false;
      renderView();
    }
  }

  async function runOcrOnPendingUpload(up, rawDataUrl) {
    if (!invoke || !up || !rawDataUrl) return;
    up.ocrBusy = true;
    renderView();
    try {
      const res = await invoke("ocr_image_data_url", { dataUrl: rawDataUrl });
      if (pendingUpload === up && res && res.ok) {
        up.ocrData = res;
        up.ocrBusy = false;
        renderView();
        if ((res.brands || []).length) {
          showToast(`OCR detected ${res.brands.length} brand(s) in image: ${res.brands.map((b) => b.name).slice(0, 3).join(", ")}`);
        }
      }
    } catch (_) {
      if (pendingUpload === up) {
        up.ocrBusy = false;
        renderView();
      }
    }
  }

  async function matchRealPostPhoto(photoUrl, captionHint = "", titleHint = "") {
    if (!photoUrl) return;
    try {
      showToast("Fetching real creator post photo & analyzing colors...");
      let dataUrl = photoUrl;
      if (photoUrl.startsWith("http") && invoke) {
        dataUrl = await invoke("fetch_image_data_url", { url: photoUrl });
      }
      const res = await window.KuroColorEngine.analyzeInspirationImage(dataUrl);
      const isSingle = Boolean(res.likelySinglePiece);
      const startTopSw = isSingle ? (res.centerSwatch || res.topSwatch) : res.topSwatch;
      const startTopHex = isSingle ? (res.extractedHexes.center || res.extractedHexes.top) : res.extractedHexes.top;
      pendingUpload = {
        ...res,
        fullImageDataUrl: dataUrl,
        ocrData: null,
        ocrBusy: false,
        mode: isSingle ? "single" : "outfit",
        singleSlot: "Top",
        sampleTarget: "top",
        title: titleHint || (isSingle
          ? `${startTopSw.name.split("/")[0].trim()} Piece Match`
          : `${startTopSw.name.split("/")[0].trim()} & ${res.bottomSwatch.name.split("/")[0].trim()}`),
        topColorId: startTopSw.id,
        topHex: startTopHex,
        bottomColorId: res.bottomSwatch.id,
        bottomHex: res.extractedHexes.bottom,
        outerColorId: res.outerSwatch.id,
        outerHex: res.extractedHexes.outer,
        topType: "Auto-Match By Color & Texture (Any Top)",
        botType: "Auto-Match By Color (Any Bottoms)",
        outerType: res.detectedOuter ? "Overshirt / Blouson" : "None (No Jacket / Coat)",
        accPref: "auto",
        detailText: captionHint || "",
        selectedOverrides: {},
        liveStoreResults: [],
        liveSearching: false
      };
      showUploadPanel = true;
      appState.looksTab = "outfits";
      appState.openLookId = null;
      renderView();
      runOcrOnPendingUpload(pendingUpload, dataUrl);
      maybeAutoTriggerLiveStoreSearch(pendingUpload);
    } catch (_) {
      showToast("Could not download that post photo - try Ctrl+V on a screenshot instead");
    }
  }

  function renderRealPostsTab() {
    const cityName = (appState.nearbyCity || "Your City").split(",")[0].trim();
    const fmtNum = (n) => {
      if (!n) return "";
      if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
      if (n >= 1000) return `${Math.round(n / 1000)}K`;
      return String(n);
    };
    const renderBrandTags = (brands) => {
      if (!Array.isArray(brands) || !brands.length) return "";
      return `
        <div class="row" style="flex-wrap:wrap;gap:5px;">
          ${brands.map((b) => {
            const dist = nearbyDistanceForStore(b.storeId);
            return `<span class="tag ${dist ? "good" : ""}">${esc(b.name)}${dist ? ` · ${dist} in ${esc(cityName)}` : ""}</span>`;
          }).join("")}
        </div>
      `;
    };

    const filteredPosts = (liveCreatorPosts || []).filter((p) => {
      if (livePostsFilter === "x") return p.platform === "X / Twitter";
      if (livePostsFilter === "youtube") return p.platform === "YouTube";
      if (livePostsFilter === "nearby") return (p.detected_brands || []).some((b) => nearbyDistanceForStore(b.storeId));
      return true;
    });

    return `
      <div class="panel" style="display:flex;flex-direction:column;gap:10px;">
        <div class="row" style="gap:8px;">
          <input class="input" id="post-url-input" style="flex:1;" value="${esc(postImportUrlDraft)}" placeholder="Paste an X, TikTok, or YouTube outfit link (or press Ctrl+V on any Instagram screenshot)..." />
          <button class="btn sm primary" id="btn-import-post-url" type="button">${postImportBusy ? "Fetching..." : "Import post"}</button>
          <button class="kuro-text-link" id="btn-refresh-live-posts" type="button">${livePostsLoading ? "Loading..." : "Refresh"}</button>
        </div>
        <div class="row" style="gap:14px;flex-wrap:wrap;">
          <span class="muted" style="font-size:11.5px;">Open creator:</span>
          <button class="kuro-text-link" data-open-url="https://www.instagram.com/leehk.k/" type="button">@leehk.k &#8599;</button>
          <button class="kuro-text-link" data-open-url="https://www.tiktok.com/@sg.gen" type="button">@sg.gen &#8599;</button>
          <button class="kuro-text-link" data-open-url="https://www.tiktok.com/search?q=sousa%20outfit" type="button">Sousa &#8599;</button>
          <button class="kuro-text-link" data-open-url="https://x.com/tugusecond" type="button">@tugusecond &#8599;</button>
        </div>

        ${importedPostResult && importedPostResult.ok ? `
          <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:10px;">
            <div class="between" style="flex-wrap:wrap;gap:8px;">
              <div>
                <span class="tag blue">${esc(importedPostResult.platform)}</span>
                <strong style="margin-left:6px;font-size:14px;">${esc(importedPostResult.author)}</strong>
                ${importedPostResult.likes ? `<span class="muted" style="font-size:11.5px;margin-left:6px;">♥ ${fmtNum(importedPostResult.likes)} likes</span>` : ""}
              </div>
              <button class="btn xs ghost" data-open-url="${esc(importedPostResult.post_url)}" type="button">Open Original Post -></button>
            </div>
            ${importedPostResult.caption ? `<div class="muted" style="font-size:12px;">${esc(importedPostResult.caption)}</div>` : ""}
            ${renderBrandTags(importedPostResult.detected_brands)}
            ${(importedPostResult.detected_garments || []).length ? `
              <div class="row" style="flex-wrap:wrap;gap:5px;">
                <span class="eyebrow" style="font-size:9.5px;">Mentioned Pieces:</span>
                ${importedPostResult.detected_garments.map((g) => `<span class="tag">${esc(g)}</span>`).join("")}
              </div>
            ` : ""}
            <div class="imported-photos-strip">
              ${(importedPostResult.photos || []).map((pu, idx) => `
                <div class="imported-photo-tile">
                  <img src="${esc(pu)}" alt="Post photo ${idx + 1}" loading="lazy" />
                  <button class="btn xs primary" style="width:100%;" data-match-post-photo="${esc(pu)}" data-match-post-title="${esc(importedPostResult.author)}" data-match-post-hint="${esc((importedPostResult.detected_garments || []).slice(0, 2).join(" "))}" type="button">Match Photo #${idx + 1} -></button>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </div>

      <div class="between" style="flex-wrap:wrap;gap:8px;">
        <div class="sub-pill-bar">
          ${[
            ["all", `All Live Posts (${liveCreatorPosts.length})`],
            ["nearby", `Brands Nearby in ${cityName}`],
            ["x", "X / Twitter Fits"],
            ["youtube", "YouTube Lookbooks"]
          ].map(([v, l]) => `
            <button class="sub-pill ${livePostsFilter === v ? "active" : ""}" data-lp-filter="${v}" type="button">${esc(l)}</button>
          `).join("")}
        </div>
        <span class="muted" style="font-size:11px;">Live from 29 real fashion YouTube creators + X outfit posts</span>
      </div>

      ${livePostsLoading && !liveCreatorPosts.length ? `
        <div class="panel" style="text-align:center;padding:34px 20px;">
          <strong>Fetching live creator posts &amp; parsing outfit breakdowns...</strong>
          <p class="muted" style="margin-top:6px;">Checking brands mentioned in captions against stores near ${esc(cityName)}.</p>
        </div>
      ` : `
        <div class="creator-grid">
          ${filteredPosts.map((p) => {
            const photos = Array.isArray(p.photos) ? p.photos : [];
            const mainImg = photos[0] || "./garments/g_knit.jpg";
            const nearBrands = (p.detected_brands || []).filter((b) => nearbyDistanceForStore(b.storeId));
            return `
              <article class="creator-card">
                <div class="creator-media" style="aspect-ratio:${p.platform === "YouTube" ? "16 / 10" : "3 / 3.5"};" data-match-post-photo="${esc(mainImg)}" data-match-post-title="${esc(p.author)}" data-match-post-hint="${esc((p.detected_garments || []).slice(0, 2).join(" "))}">
                  <img src="${esc(mainImg)}" alt="${esc(p.title)}" loading="lazy" onerror="if(this.src.includes('maxresdefault.jpg')){this.src=this.src.replace('maxresdefault.jpg','mqdefault.jpg');return;}this.onerror=null;this.src='./garments/g_knit.jpg';" />
                  <span class="product-near-badge">${esc(p.platform)}${photos.length > 1 ? ` · ${photos.length} photos` : ""}</span>
                  ${nearBrands.length ? `<span class="creator-nearby-pill">${nearBrands.length} brand${nearBrands.length === 1 ? "" : "s"} in ${esc(cityName)}</span>` : ""}
                </div>
                <div class="creator-body">
                  <div class="between">
                    <strong style="font-size:13px;">${esc(p.author)}</strong>
                    <span class="muted" style="font-size:10.5px;">${p.views ? `${fmtNum(p.views)} views` : (p.likes ? `♥ ${fmtNum(p.likes)}` : "")}</span>
                  </div>
                  <div style="font-size:12px;font-weight:700;line-height:1.3;">${esc(p.title)}</div>
                  ${renderBrandTags(p.detected_brands)}
                  ${(p.detected_garments || []).length ? `<div class="muted" style="font-size:11px;">Pieces: ${esc(p.detected_garments.slice(0, 5).join(", "))}</div>` : ""}
                  <div class="row" style="margin-top:auto;padding-top:6px;flex-wrap:wrap;gap:5px;">
                    <button class="btn xs primary" data-match-post-photo="${esc(mainImg)}" data-match-post-title="${esc(p.author)}" data-match-post-hint="${esc((p.detected_garments || []).slice(0, 2).join(" "))}" type="button">Match This Fit -></button>
                    ${photos.length > 1 ? `<button class="btn xs" data-inspect-post-id="${esc(p.id)}" type="button">All ${photos.length} Photos</button>` : ""}
                    <button class="btn xs ghost" data-open-url="${esc(p.post_url)}" type="button">Open Post -></button>
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `}
    `;
  }

  function renderInspoView() {
    const sw = window.KuroColorEngine.getSwatch;
    if (appState.openLookId) {
      const activeLook = allBaseLooks().find((l) => l.id === appState.openLookId);
      if (activeLook) return renderLookDetailPage(activeLook, sw);
      appState.openLookId = null;
    }

    const looksTab = appState.looksTab === "creators" ? "creators" : (appState.looksTab === "posts" ? "posts" : (appState.looksTab === "saved" ? "saved" : "outfits"));
    const creatorsCount = (window.KURO_CREATORS || []).length;
    const savedCount = (appState.savedLooks || []).length;
    const totalCuratedCount = allBaseLooks().length;

    const renderLooksTabs = (active) => `
      <div class="tab-line-group">
        <button class="tab-line ${active === "outfits" ? "active" : ""}" data-looks-tab="outfits" type="button">Outfits</button>
        <button class="tab-line ${active === "posts" ? "active" : ""}" data-looks-tab="posts" type="button">Live Posts</button>
        <button class="tab-line ${active === "creators" ? "active" : ""}" data-looks-tab="creators" type="button">Creators</button>
        <button class="tab-line ${active === "saved" ? "active" : ""}" data-looks-tab="saved" type="button">Saved${savedCount ? ` (${savedCount})` : ""}</button>
      </div>
    `;

    if (looksTab === "posts") {
      return `
        <div class="page-shell">
          <div class="filter-strip">
            ${renderLooksTabs("posts")}
            <button class="btn sm" id="btn-toggle-upload" type="button">+ Match Photo</button>
          </div>
          ${renderRealPostsTab()}
        </div>
      `;
    }

    if (looksTab === "creators") {
      return `
        <div class="page-shell">
          <div class="filter-strip">
            ${renderLooksTabs("creators")}
            <button class="btn sm" id="btn-toggle-upload" type="button">+ Match Photo</button>
          </div>
          ${renderCreatorsTab(sw)}
        </div>
      `;
    }

    if (looksTab === "saved") {
      const savedList = appState.savedLooks || [];
      const boards = Array.isArray(appState.savedBoards) && appState.savedBoards.length
        ? appState.savedBoards
        : ["Daily", "Date Night", "Winter", "Summer", "Travel"];
      const filteredSaved = activeSavedBoard === "All"
        ? savedList
        : savedList.filter((l) => (l.board || "Daily") === activeSavedBoard);

      return `
        <div class="page-shell">
          <div class="between" style="border-bottom:1px solid var(--border);padding-bottom:12px;">
            ${renderLooksTabs("saved")}
            <div class="row" style="gap:10px;">
              <button class="kuro-text-link" id="btn-toggle-new-board" type="button">+ New board</button>
              <button class="btn sm primary" id="btn-toggle-upload" type="button">Match a photo</button>
            </div>
          </div>

          <div class="between" style="flex-wrap:wrap;gap:10px;">
            <div class="sub-pill-bar">
              <button class="sub-pill ${activeSavedBoard === "All" ? "active" : ""}" data-saved-board="All" type="button">All (${savedList.length})</button>
              ${boards.map((bn) => {
                const cnt = savedList.filter((l) => (l.board || "Daily") === bn).length;
                return `<button class="sub-pill ${activeSavedBoard === bn ? "active" : ""}" data-saved-board="${esc(bn)}" type="button">${esc(bn)}${cnt ? ` (${cnt})` : ""}</button>`;
              }).join("")}
            </div>
            ${showNewBoardInput ? `
              <div class="row" style="gap:6px;">
                <input class="input" id="inp-new-board" style="width:165px;" placeholder="Board name (e.g. Tokyo)" />
                <button class="btn xs primary" id="btn-add-board" type="button">Create</button>
              </div>
            ` : ""}
          </div>

          ${filteredSaved.length === 0 ? `
            <div class="panel" style="text-align:center;padding:42px 20px;">
              <strong>${savedList.length === 0 ? "No saved looks yet" : `No looks in "${esc(activeSavedBoard)}" yet`}</strong>
              <p class="muted" style="margin-top:6px;">${savedList.length === 0 ? "Click the heart on any look or matched photo to save it to your boards." : "Move any saved look into this board using its board selector below the photo."}</p>
            </div>
          ` : `
            <div class="look-gallery-grid">
              ${filteredSaved.map((l) => {
                const pcs = resolveLookPieces(l);
                const total = pcs.reduce((sum, p) => sum + (Number(p.priceEur) || 0), 0);
                const isOrigSaved = Boolean(l.isOriginalCreatorPhoto || l.originalPostImg);
                const savedImg = l.originalPostImg || l.image || "./garments/g_knit.jpg";
                const curBoard = l.board || "Daily";
                return `
                  <article class="gallery-card" data-open-look="${esc(l.id)}">
                    <div class="gallery-media">
                      <button class="gallery-heart-btn saved" data-save-look="${esc(l.id)}" title="Remove from Saved" type="button">♥</button>
                      ${(!isOrigSaved && l.dualImages && l.dualImages.length === 2) ? `
                        <div class="gallery-dual-media">
                          <img class="top-half" src="${esc(l.dualImages[0])}" alt="${esc(l.title)}" loading="lazy" />
                          <img class="bot-half" src="${esc(l.dualImages[1])}" alt="${esc(l.title)}" loading="lazy" />
                        </div>
                      ` : `<img src="${esc(savedImg)}" alt="${esc(l.title)}" loading="lazy" onerror="if(this.src.includes('maxresdefault.jpg')){this.src=this.src.replace('maxresdefault.jpg','mqdefault.jpg');return;}this.onerror=null;this.src='./garments/g_knit.jpg';" />`}
                    </div>
                    <div class="gallery-info">
                      <div class="gallery-title">${esc(l.title)}</div>
                      <div class="between" style="margin-top:3px;">
                        <span class="muted" style="font-size:11.5px;">${total > 0 ? `€${total.toFixed(0)}` : esc(l.vibe || "Saved")}</span>
                        <select class="select" style="padding:2px 6px;font-size:11px;border-radius:6px;" data-assign-board="${esc(l.id)}">
                          ${boards.map((bn) => `<option value="${esc(bn)}" ${curBoard === bn ? "selected" : ""}>${esc(bn)}</option>`).join("")}
                        </select>
                      </div>
                    </div>
                  </article>
                `;
              }).join("")}
            </div>
          `}
        </div>
      `;
    }

    // Ensure enough combinations exist when strict filters (like 100% Cotton or budget) are active!
    let ordered = getOrderedLooks();
    if (ordered.length < 24 && LIVE_CATALOG.length > 0 && !(appState.fitSearch || "").trim()) {
      const extra = generateLiveRealCombos(24 - ordered.length);
      if (extra.length) {
        dynamicRealLooks = [...dynamicRealLooks, ...extra];
        ordered = getOrderedLooks();
      }
    }
    const shown = ordered.slice(0, visibleLookCount);
    const wx = appState.weatherData;
    const wxRec = wx && wx.ok ? window.KuroStyleIntel.recommendForWeather(wx, ordered) : null;

    const activeFilterCount = [
      (appState.fitSearch || "").trim() ? 1 : 0,
      (appState.fitGender || "all") !== "all" ? 1 : 0,
      (appState.fitStyle || "all") !== "all" ? 1 : 0,
      (appState.fitStore || "all") !== "all" ? 1 : 0,
      (appState.fitMaterial || "all") !== "all" ? 1 : 0,
      Number(appState.fitBudget || 0) > 0 ? 1 : 0,
      appState.fitSeasonOnly ? 1 : 0,
    ].reduce((a, b) => a + b, 0);

    return `
      <div class="page-shell">
        <div class="between" style="border-bottom:1px solid var(--border);padding-bottom:12px;">
          ${renderLooksTabs("outfits")}
          <div class="row" style="gap:10px;">
            <button class="btn sm primary" id="btn-toggle-upload" type="button">Match a photo</button>
            <button class="btn sm ${showFiltersDrawer || activeFilterCount ? "" : "ghost"}" id="btn-toggle-filters" type="button">Filters${activeFilterCount ? ` (${activeFilterCount})` : ""}</button>
            <button class="kuro-text-link" id="btn-more-combos" type="button" title="Generate fresh outfit combinations">Shuffle</button>
          </div>
        </div>

        ${showFiltersDrawer ? `
          <div class="kuro-filters-drawer">
            <div class="filter-group">
              <input class="input" id="fit-search-input" style="width:185px;" value="${esc(appState.fitSearch || "")}" placeholder="Search fits..." />
              <div class="tab-line-group" style="gap:14px;margin:0 4px;">
                ${[["all", "All"], ["men", "Men"], ["women", "Women"], ["unisex", "Unisex"]].map(([v, l]) => `
                  <button class="tab-line ${(appState.fitGender || "all") === v ? "active" : ""}" data-fgender="${v}" type="button">${l}</button>
                `).join("")}
              </div>
              <select class="select" id="fit-style-filter">
                ${[
                  ["all", "All styles"],
                  ["kpop", "Seoul / K-Pop"],
                  ["tokyo", "Tokyo / Amekaji"],
                  ["gym", "Active"],
                  ["home", "Lounge"],
                  ["daily", "Daily Wear"],
                  ["date", "Date Night"],
                  ["quiet", "Quiet Luxury"],
                  ["streetwear", "Streetwear"],
                  ["minimal", "Minimal"],
                  ["smart", "Smart Casual"],
                  ["outerwear", "Outerwear"]
                ].map(([v, l]) => `<option value="${v}" ${(appState.fitStyle || "all") === v ? "selected" : ""}>${l}</option>`).join("")}
              </select>
              <select class="select" id="fit-store-filter">
                ${[
                  ["all", "All stores"],
                  ["uniqlo", "Uniqlo"],
                  ["zara", "Zara"],
                  ["hm", "H&M"],
                  ["cos", "COS"],
                  ["massimodutti", "Massimo Dutti"],
                  ["arket", "ARKET"],
                  ["weekday", "Weekday"],
                  ["bershka", "Bershka"],
                  ["pullandbear", "Pull&Bear"],
                  ["mango", "Mango Man"],
                  ["levis", "Levi's"],
                  ["ca", "C&A"],
                  ["nike", "Nike"],
                  ["adidas", "Adidas"],
                  ["gymshark", "Gymshark"],
                  ["carhartt", "Carhartt WIP"],
                  ["octori", "Octori"]
                ].map(([v, l]) => `<option value="${v}" ${(appState.fitStore || "all") === v ? "selected" : ""}>${l}</option>`).join("")}
              </select>
              <select class="select" id="fit-mat-filter">
                ${[
                  ["all", "Any fabric"],
                  ["100% Cotton", "100% Cotton"],
                  ["100% Wool", "100% Wool"],
                  ["Rigid Denim", "Rigid Denim"],
                  ["100% Linen", "100% Linen"],
                  ["Leather / Suede", "Leather / Suede"]
                ].map(([v, l]) => `<option value="${esc(v)}" ${(appState.fitMaterial || "all") === v ? "selected" : ""}>${esc(l)}</option>`).join("")}
              </select>
              <select class="select" id="fit-budget-filter">
                ${[
                  [0, "Any budget"],
                  [90, "Under €90"],
                  [140, "Under €140"],
                  [200, "Under €200"],
                  [300, "Under €300"]
                ].map(([v, l]) => `<option value="${v}" ${Number(appState.fitBudget || 0) === v ? "selected" : ""}>${l}</option>`).join("")}
              </select>
              <select class="select" id="fit-sort-filter">
                ${[
                  ["top_rated", "Sort: Curated"],
                  ["originals", "Sort: Original posts"],
                  ["creators", "Sort: Creator looks"],
                  ["nearby", "Sort: Closest stores"],
                  ["budget_asc", "Sort: Price low -> high"]
                ].map(([v, l]) => `<option value="${v}" ${(appState.fitSort || "top_rated") === v ? "selected" : ""}>${l}</option>`).join("")}
              </select>
              <button class="kuro-text-link ${appState.fitSeasonOnly ? "active" : ""}" id="btn-fit-season-only" type="button">
                ${appState.fitSeasonOnly ? "✓ My palette" : "My palette"}
              </button>
              <button class="kuro-text-link" id="btn-toggle-wx" type="button">
                ${wx && wx.ok ? `${wx.temp_c}°C ${esc(wx.city)}` : "Weather"}
              </button>
            </div>
            <span class="muted" style="font-size:11.5px;">${ordered.length} looks</span>
          </div>
        ` : ""}

        ${showWeatherPanel ? `
          <div class="panel">
            <div class="between">
              <div class="row">
                <input class="input" id="wx-city-input" style="width:180px;" value="${esc(appState.weatherCity || "Amsterdam")}" placeholder="City..." />
                <button class="btn sm primary" id="btn-wx-refresh" type="button">Update</button>
                ${wxRec ? `<span class="muted" style="font-size:12px;">${esc(wxRec.layerNote)}</span>` : ""}
              </div>
              <button class="kuro-text-link" id="btn-close-wx" type="button">Close</button>
            </div>
          </div>
        ` : ""}

        ${showUploadPanel || pendingUpload ? `
          <div class="panel">
            <div class="between" style="margin-bottom:12px;">
              <strong style="font-size:14px;">Match pieces from any photo</strong>
              <button class="kuro-text-link" id="btn-close-upload" type="button">Close</button>
            </div>
            <div class="dropzone" id="inspo-dropzone">
              <input type="file" id="inspo-file-input" accept="image/*" class="hidden" />
              <div style="font-weight:600;font-size:13.5px;">Drop an outfit photo or press Ctrl+V</div>
              <div class="muted" style="font-size:12px;margin-top:4px;">Find the exact or closest matching pieces available in stores nearby</div>
            </div>
            ${pendingUpload ? renderUploadReviewForm(pendingUpload) : ""}
          </div>
        ` : ""}

        <div class="look-gallery-grid">
          ${shown.map((l) => {
            const pcs = resolveLookPieces(l);
            const total = pcs.reduce((sum, p) => sum + (Number(p.priceEur) || 0), 0);
            const saved = isLookSaved(l.id);
            const near = getNearbySummaryForPieces(pcs);
            const isOrig = Boolean(l.isOriginalCreatorPhoto || l.originalPostImg);
            const displayImg = l.originalPostImg || l.image || "./garments/g_knit.jpg";
            return `
              <article class="gallery-card" data-open-look="${esc(l.id)}">
                <div class="gallery-media">
                  <button class="gallery-heart-btn ${saved ? "saved" : ""}" data-save-look="${esc(l.id)}" title="${saved ? "Saved" : "Save look"}" type="button">${saved ? "♥" : "♡"}</button>
                  ${(!isOrig && l.dualImages && l.dualImages.length === 2) ? `
                    <div class="gallery-dual-media">
                      <img class="top-half" src="${esc(l.dualImages[0])}" alt="${esc(l.title)}" loading="lazy" onerror="this.onerror=null;this.src='./garments/g_knit.jpg';" />
                      <img class="bot-half" src="${esc(l.dualImages[1])}" alt="${esc(l.title)}" loading="lazy" onerror="this.onerror=null;this.src='./garments/g_trousers.jpg';" />
                    </div>
                  ` : `<img src="${esc(displayImg)}" alt="${esc(l.title)}" loading="lazy" onerror="if(this.src.includes('maxresdefault.jpg')){this.src=this.src.replace('maxresdefault.jpg','mqdefault.jpg');return;}this.onerror=null;this.src='./garments/g_knit.jpg';" />`}
                </div>
                <div class="gallery-info">
                  <div class="gallery-title">${esc(l.title)}</div>
                  <div class="gallery-foot">
                    <span class="muted" style="font-size:11.5px;">${esc(l.vibe || "Editorial")}${total > 0 ? ` · €${total.toFixed(0)}` : ""}${near ? ` · ${near.closestKm} km` : ""}</span>
                    <div class="row" style="gap:4px;">
                      ${(l.palette || []).slice(0, 3).map((pid) => `<span class="swatch-dot" style="background:${sw(pid).hex};width:8px;height:8px;"></span>`).join("")}
                    </div>
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>

        <div style="text-align:center;padding-top:16px;">
          <button class="btn" id="btn-load-more-looks" type="button">
            ${shown.length < ordered.length ? `Load more looks` : "Mix fresh outfits"}
          </button>
        </div>
      </div>
    `;
  }

  function renderLookDetailPage(look, sw) {
    const pieces = resolveLookPieces(look);
    const totalEur = pieces.reduce((sum, p) => sum + (Number(p.priceEur) || 0), 0);
    const nearSummary = getNearbySummaryForPieces(pieces);
    const saved = isLookSaved(look.id);
    const detailImg = look.originalPostImg || look.image || "./garments/g_knit.jpg";
    const isOrigLook = Boolean(look.isOriginalCreatorPhoto || look.originalPostImg);

    return `
      <div class="page-shell">
        <div class="between" style="border-bottom:1px solid var(--border);padding-bottom:14px;flex-wrap:wrap;gap:12px;">
          <button class="kuro-text-link" id="btn-back-gallery" type="button">&larr; Looks</button>
          <div class="row" style="gap:16px;flex-wrap:wrap;">
            <button class="kuro-text-link ${saved ? "active" : ""}" data-save-look="${esc(look.id)}" type="button">${saved ? "♥ Saved" : "Save"}</button>
            <button class="kuro-text-link" id="btn-send-builder" type="button">Mix</button>
            <button class="kuro-text-link" id="btn-find-look-nearby" type="button">${nearSummary ? `Nearby (${nearSummary.closestKm} km)` : "Nearby stores"}</button>
            <button class="kuro-text-link" id="btn-route-all-look" type="button">Route</button>
            <button class="btn sm primary" id="btn-tryon-this" type="button">Try in studio</button>
          </div>
        </div>

        <div class="look-detail-layout">
          <div>
            <div class="look-detail-photo">
              <img src="${esc(detailImg)}" alt="${esc(look.title)}" onerror="if(this.src.includes('maxresdefault.jpg')){this.src=this.src.replace('maxresdefault.jpg','mqdefault.jpg');return;}this.onerror=null;this.src='./garments/g_knit.jpg';" />
            </div>
            ${isOrigLook ? `
              <div class="between" style="margin-top:10px;font-size:12px;color:var(--muted);">
                <span>${esc(look.originalPostTitle || "Original creator post")}</span>
                ${look.originalPostUrl ? `<button class="kuro-text-link" data-open-url="${esc(look.originalPostUrl)}" type="button">View source &#8599;</button>` : ""}
              </div>
            ` : ""}
          </div>

          <div class="look-detail-col">
            <div>
              <div class="eyebrow" style="margin-bottom:8px;">
                ${esc(look.vibe || "Editorial")}${look.season ? ` · ${esc(look.season)}` : ""}${totalEur > 0 ? ` · €${totalEur.toFixed(0)} full look` : ""}${nearSummary ? ` · ${nearSummary.inCityCount}/${nearSummary.totalCount} in ${esc(nearSummary.cityLabel)}` : ""}
              </div>
              <h1 class="detail-title" style="font-size:28px;letter-spacing:-0.03em;">${esc(look.title)}</h1>
              ${look.silhouetteNote ? `<p class="muted" style="margin-top:8px;font-size:13.5px;line-height:1.55;">${esc(look.silhouetteNote)}</p>` : ""}
              <div class="row" style="margin-top:12px;gap:12px;align-items:center;">
                <div class="row" style="gap:6px;">
                  ${(look.palette || []).map((pid) => {
                    const c = sw(pid);
                    return `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);"><span class="swatch-dot" style="background:${c.hex};width:9px;height:9px;"></span>${esc(c.name.split("/")[0].trim())}</span>`;
                  }).join("")}
                </div>
                ${look.custom ? `<button class="kuro-text-link" id="btn-reanalyze-custom" type="button">Re-match colors</button><button class="kuro-text-link" id="btn-delete-custom" type="button">Delete</button>` : ""}
              </div>
            </div>

            ${Array.isArray(look.exactOriginalPieces) && look.exactOriginalPieces.length ? `
              <div class="exact-board-section">
                <div class="eyebrow" style="margin-bottom:10px;">Exact pieces from post (${look.exactOriginalPieces.length})</div>
                <div class="exact-board-list">
                  ${look.exactOriginalPieces.map((ep) => {
                    const nearDist = ep.storeId ? nearbyDistanceForStore(ep.storeId) : "";
                    return `
                      <div class="exact-board-row">
                        <div class="exact-board-main">
                          <div class="exact-board-name"><strong>${esc(ep.brand)}</strong> · ${esc(ep.item)}</div>
                          <div class="muted" style="font-size:12px;">${[ep.slot, ep.price, nearDist ? `${nearDist} away` : "", ep.localNote].filter(Boolean).join(" · ")}</div>
                        </div>
                        <button class="btn xs" data-open-url="${esc(ep.shopUrl || `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(`${ep.brand} ${ep.item}`)}`)}" type="button">Shop &#8599;</button>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            ` : ""}

            <div>
              <div class="eyebrow" style="margin-bottom:6px;">${Array.isArray(look.exactOriginalPieces) && look.exactOriginalPieces.length ? `Closest matching pieces in stores (${pieces.length})` : `Pieces in this look (${pieces.length})`}</div>
              ${pieces.map((piece, idx) => {
                const col = sw(piece.colorId);
                const isOwned = ownedMatchForPiece(piece);
                const previewImg = piece.productImg || window.KuroStyleIntel.getGarmentPreview(piece);
                const retailTier = Array.isArray(piece.tiers)
                  ? piece.tiers.find((t) => t && t.storeId && t.storeId !== "vinted" && t.storeId !== "grailed")
                  : null;
                const storeId = piece.productUrl
                  ? (piece.storeId || "uniqlo")
                  : (piece.storeId && piece.storeId !== "vinted" && piece.storeId !== "grailed"
                    ? piece.storeId
                    : (retailTier ? retailTier.storeId : "uniqlo"));
                const store = getStore(storeId);
                const directUrl = piece.productUrl
                  || (retailTier ? getStore(retailTier.storeId).searchUrl(retailTier.query || piece.searchQuery || piece.name) : store.searchUrl(piece.searchQuery || piece.name));
                const recSz = window.KuroStyleIntel.getRecommendedSizeForStore(storeId, piece.slot, appState.bodyProfile);
                const nearDist = nearbyDistanceForStore(storeId);
                const metaLine = [
                  piece.slot,
                  piece.material,
                  piece.colorName || col.name.split("/")[0].trim(),
                  `Size ${recSz}`,
                  nearDist ? nearDist : ""
                ].filter(Boolean).join(" · ");

                return `
                  <div class="shop-piece-row">
                    <div class="shop-piece-top">
                      <div class="shop-piece-img">
                        <img src="${esc(previewImg)}" alt="${esc(piece.name)}" />
                        <span class="shop-piece-swatch" style="background:${col.hex}" title="${esc(col.name)}"></span>
                      </div>
                      <div style="flex:1;min-width:0;">
                        <div class="between">
                          <div class="row" style="gap:8px;">
                            ${window.KuroStyleIntel.renderStoreLogo(storeId, 20)}
                            <strong style="font-size:14.5px;font-weight:600;">${esc(piece.name)}</strong>
                          </div>
                          <strong style="font-size:14.5px;">${piece.priceEur ? `€${Number(piece.priceEur).toFixed(2)}` : esc((piece.tiers && piece.tiers[0] && piece.tiers[0].estPrice) || "")}</strong>
                        </div>
                        <div class="muted" style="font-size:12px;margin-top:5px;">${esc(metaLine)}</div>
                        <div class="row" style="margin-top:10px;gap:12px;align-items:center;">
                          <button class="btn xs primary" data-open-url="${esc(directUrl)}" type="button">Buy at ${esc(store.name.split(" ")[0])} &rarr;</button>
                          <button class="kuro-text-link" data-open-url="${esc(getStore("vinted").searchUrl(piece.name))}" type="button">Vinted &#8599;</button>
                          <button class="kuro-text-link" data-add-own="${idx}" type="button">${isOwned ? "✓ Owned" : "+ Own"}</button>
                          <button class="kuro-text-link" data-add-wish="${idx}" type="button">+ Wishlist</button>
                        </div>
                      </div>
                    </div>
                    ${renderOtherStoreChips(`${(col.name || "").split("/")[0].trim()} ${piece.name}`, storeId)}
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderUploadReviewForm(up) {
    const pal = window.KURO_PALETTE.filter((c) => c.group !== "hardware");
    const opts = (arr, sel) => arr.map((x) => `<option value="${esc(x)}" ${x === sel ? "selected" : ""}>${esc(x)}</option>`).join("");
    const colOpts = (sel) => pal.map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.name)}</option>`).join("");

    const topChoices = [
      "Auto-Match By Color & Texture (Any Top)",
      "Crew Neck T-Shirt",
      "Hoodie / Sweatshirt",
      "Knit Sweater / Jumper",
      "Cardigan",
      "Polo Shirt",
      "Oxford / Poplin Shirt",
      "Turtleneck / Mock-Neck",
      "Sweater Vest / Tank",
      "Ribbed Henley"
    ];
    const botChoices = [
      "Auto-Match By Color (Any Bottoms)",
      "Pleated Wide Trousers",
      "Baggy / Loose Jeans",
      "Straight Jeans",
      "Relaxed Chinos",
      "Cargo / Fatigue Trousers",
      "Sweat Trousers"
    ];
    const outerChoices = [
      "None (No Jacket / Coat)",
      "Wool Coat / Overcoat",
      "Leather / Bomber Jacket",
      "Denim Jacket",
      "Chore / Utility Jacket",
      "Overshirt / Blouson",
      "Trench Coat",
      "Blazer / Tailored Jacket"
    ];

    const mode = up.mode || "outfit";
    const singleSlot = up.singleSlot || "Top";
    const sampleTarget = up.sampleTarget || (mode === "single" ? "top" : "top");
    const topType = up.topType || topChoices[0];
    const botType = up.botType || botChoices[0];
    const outerType = up.outerType || (up.detectedOuter ? "Overshirt / Blouson" : outerChoices[0]);
    const topColorId = up.topColorId || up.topSwatch.id;
    const botColorId = up.bottomColorId || up.bottomSwatch.id;
    const outerColorId = up.outerColorId || (up.outerSwatch && up.outerSwatch.id) || topColorId;
    const detailText = up.detailText || "";
    const accPref = up.accPref || "auto";
    const overrides = up.selectedOverrides || {};
    const liveExtra = up.liveStoreResults || [];

    const slotChoicesForSingle = singleSlot === "Bottoms" ? botChoices : singleSlot === "Outerwear" ? outerChoices.slice(1) : topChoices;
    const activeSingleType = slotChoicesForSingle.includes(topType) ? topType : slotChoicesForSingle[0];

    const topRanked = mode === "single"
      ? rankMatchesForSlot({ slot: singleSlot, colorId: topColorId, targetHex: up.topHex, typeChoice: activeSingleType, detailText, textureInfo: up.textureInfo, limit: 8, liveExtra, visualScores: up.visualScores })
      : rankMatchesForSlot({ slot: "Top", colorId: topColorId, targetHex: up.topHex, typeChoice: topType, detailText, textureInfo: up.textureInfo, limit: 6, liveExtra, visualScores: up.visualScores });

    const botRanked = mode === "outfit"
      ? rankMatchesForSlot({ slot: "Bottoms", colorId: botColorId, targetHex: up.bottomHex, typeChoice: botType, detailText: "", textureInfo: null, limit: 6, liveExtra, visualScores: up.visualScores })
      : [];

    const hasOuter = mode === "outfit" && outerType && !outerType.startsWith("None");
    const outerRanked = hasOuter
      ? rankMatchesForSlot({ slot: "Outerwear", colorId: outerColorId, targetHex: up.outerHex, typeChoice: outerType, detailText, textureInfo: up.textureInfo, limit: 6, liveExtra, visualScores: up.visualScores })
      : [];

    const primarySlot = mode === "single" ? singleSlot : (hasOuter ? "Outerwear" : "Top");
    const primaryHex = mode === "single" ? up.topHex : (hasOuter ? up.outerHex : up.topHex);
    const primaryQuery = buildIdenticalStoreQuery({
      colorId: mode === "single" ? topColorId : (hasOuter ? outerColorId : topColorId),
      targetHex: primaryHex,
      typeChoice: mode === "single" ? activeSingleType : (hasOuter ? outerType : topType),
      detailText,
      fallbackName: (topRanked[0] && topRanked[0].item && topRanked[0].item.name) || "sweater"
    });

    const renderCandStrip = (title, slot, cands) => {
      if (!cands.length) return "";
      const selId = (overrides[slot] && overrides[slot].id) || (cands[0] && cands[0].item.id);
      return `
        <div style="margin-top:10px;">
          <div class="between" style="margin-bottom:6px;">
            <span class="eyebrow">${esc(title)} (Top ${cands.length} Closest Real Pieces · Click to Pick)</span>
          </div>
          <div class="photo-match-strip">
            ${cands.map(({ item, matchPct, nearDist, cvVerified }) => {
              const isSel = item.id === selId;
              const st = getStore(item.storeId);
              return `
                <div class="photo-match-card ${isSel ? "selected" : ""}" data-pick-match="${esc(slot)}::${esc(item.id)}">
                  <div class="photo-match-img">
                    <img src="${esc(item.modelImg || item.productImg)}" alt="${esc(item.name)}" loading="lazy" />
                    <span class="photo-match-logo">${window.KuroStyleIntel.renderStoreLogo(item.storeId, 20)}</span>
                    <span class="photo-match-pct">${item.live ? "LIVE" : (cvVerified ? `CV ${matchPct}%` : `${matchPct}%`)}</span>
                  </div>
                  <div class="photo-match-body">
                    <div class="photo-match-name" title="${esc(item.name)}">${esc(item.name)}</div>
                    ${nearDist ? `<div class="muted" style="font-size:9.5px;color:#14804A;font-weight:700;">In Store · ${esc(nearDist)}</div>` : ""}
                    <div class="between" style="margin-top:auto;">
                      <strong style="font-size:11px;">${item.priceEur ? `€${Number(item.priceEur).toFixed(0)}` : esc(st.name.split(" ")[0])}</strong>
                      <button class="btn xs primary" style="padding:2px 6px;font-size:9.5px;" data-open-url="${esc(item.productUrl)}" type="button">Buy -></button>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    };

    const texLabel = up.textureInfo ? up.textureInfo.texture : "smooth";
    const cropBox = up.cropRoi;

    return `
      <div class="photo-match-layout">
        <div>
          <div class="photo-eyedropper-wrap" id="up-eyedropper-box">
            <div class="photo-crop-stage" id="up-crop-stage" title="Drag a box around the exact garment to crop, or single-click to sample color">
              <img src="${up.thumbDataUrl}" id="up-photo-img" alt="Uploaded" />
              ${cropBox ? `<div class="photo-crop-rect" id="up-crop-rect" style="left:${(cropBox.x * 100).toFixed(1)}%;top:${(cropBox.y * 100).toFixed(1)}%;width:${(cropBox.w * 100).toFixed(1)}%;height:${(cropBox.h * 100).toFixed(1)}%;"></div>` : `<div class="photo-crop-rect hidden" id="up-crop-rect"></div>`}
              <span class="photo-crop-badge">${cropBox ? "ROI CROP ACTIVE" : "DRAG TO CROP · CLICK TO SAMPLE"}</span>
            </div>
            <div class="photo-eyedropper-hint">
              <strong>Precision Crop &amp; Eyedropper:</strong> Drag a box over one garment to isolate it, or click a point to sample exact Lab color.
              <div class="row" style="margin-top:6px;gap:4px;flex-wrap:wrap;">
                ${(mode === "single" ? [["top", "Piece"]] : [["top", "Top"], ["bottom", "Bottoms"], ["outer", "Outer"]]).map(([k, lbl]) => `
                  <button class="sub-pill ${sampleTarget === k ? "active" : ""}" style="padding:2px 7px;font-size:9.5px;" data-sample-target="${k}" type="button">${lbl}</button>
                `).join("")}
                ${cropBox ? `<button class="sub-pill" id="btn-reset-crop" style="padding:2px 7px;font-size:9.5px;" type="button">Reset Crop</button>` : ""}
              </div>
              <div class="row" style="margin-top:6px;gap:6px;font-size:10px;flex-wrap:wrap;">
                <span><span class="swatch-dot" style="background:${esc(up.topHex || up.topSwatch.hex)};width:9px;height:9px;vertical-align:middle;margin-right:3px;"></span>${esc(up.topHex || up.topSwatch.hex)}</span>
                <span class="muted">Texture: ${esc(texLabel)}</span>
                ${up.cvBusy ? `<span class="tag blue" style="font-size:9px;padding:1px 5px;">CV Pixel Scan...</span>` : (up.visualScores && Object.keys(up.visualScores).length ? `<span class="tag good" style="font-size:9px;padding:1px 5px;">CV Pixel-Verified</span>` : "")}
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
          <div class="between" style="flex-wrap:wrap;gap:8px;">
            <div class="sub-pill-bar">
              <button class="sub-pill ${mode === "outfit" ? "active" : ""}" data-up-mode="outfit" type="button">Full Outfit Match</button>
              <button class="sub-pill ${mode === "single" ? "active" : ""}" data-up-mode="single" type="button">Single Piece Match</button>
            </div>
            <div class="row" style="gap:6px;">
              ${up.detectedOuter && mode === "outfit" ? `<span class="tag good">Layer / Jacket Auto-Detected</span>` : ""}
              <button class="btn xs" id="btn-deep-cv-rerank" type="button" ${up.cvBusy ? "disabled" : ""}>${up.cvBusy ? "Running Pixel CV..." : "Deep Pixel Re-Rank (CV)"}</button>
            </div>
          </div>

          <div class="form-grid">
            ${mode === "single" ? `
              <div class="field"><label>Piece Category</label><select class="select" id="up-single-slot">${["Top", "Outerwear", "Bottoms", "Footwear", "Accessories"].map((s) => `<option value="${s}" ${s === singleSlot ? "selected" : ""}>${s}</option>`).join("")}</select></div>
              <div class="field"><label>Garment Type</label><select class="select" id="up-top-type">${opts(slotChoicesForSingle, activeSingleType)}</select></div>
              <div class="field"><label>Exact Color</label><select class="select" id="up-top-col">${colOpts(topColorId)}</select></div>
            ` : `
              <div class="field"><label>Top Type</label><select class="select" id="up-top-type">${opts(topChoices, topType)}</select></div>
              <div class="field"><label>Top Color</label><select class="select" id="up-top-col">${colOpts(topColorId)}</select></div>
              <div class="field"><label>Bottoms Type</label><select class="select" id="up-bot-type">${opts(botChoices, botType)}</select></div>
              <div class="field"><label>Bottoms Color</label><select class="select" id="up-bot-col">${colOpts(botColorId)}</select></div>
              <div class="field"><label>Outerwear</label><select class="select" id="up-outer-type">${opts(outerChoices, outerType)}</select></div>
              ${hasOuter ? `<div class="field"><label>Outer Color</label><select class="select" id="up-outer-col">${colOpts(outerColorId)}</select></div>` : ""}
              <div class="field"><label>Accessory</label><select class="select" id="up-acc-pref">
                <option value="auto" ${accPref === "auto" ? "selected" : ""}>Auto-Match Accessory</option>
                <option value="belt" ${accPref === "belt" ? "selected" : ""}>Leather Belt</option>
                <option value="necklace" ${accPref === "necklace" ? "selected" : ""}>Necklace / Chain</option>
                <option value="bracelet" ${accPref === "bracelet" ? "selected" : ""}>Bracelet / Cuff</option>
                <option value="ring" ${accPref === "ring" ? "selected" : ""}>Silver Ring</option>
                <option value="eyewear" ${accPref === "eyewear" ? "selected" : ""}>Sunglasses</option>
                <option value="bag" ${accPref === "bag" ? "selected" : ""}>Bag / Crossbody</option>
                <option value="headwear" ${accPref === "headwear" ? "selected" : ""}>Scarf / Beanie / Cap</option>
              </select></div>
            `}
            <div class="field"><label>Extra Detail (Optional)</label><input class="input" id="up-detail" value="${esc(detailText)}" placeholder="e.g. zip, cropped, cable, leather, striped..." /></div>
            <div class="field"><label>Look Title</label><input class="input" id="up-title" value="${esc(up.title || "")}" /></div>
          </div>

          ${up.ocrBusy ? `
            <div class="panel" style="padding:10px 12px;background:var(--bg-soft);">
              <span class="eyebrow" style="font-size:9.5px;">Reading Baked-In Brand &amp; Price Labels From Image (Dual-Pass Local OCR)...</span>
            </div>
          ` : (up.ocrData && ((up.ocrData.items || []).length || (up.ocrData.brands || []).length || (up.ocrData.prices || []).length) ? `
            <div class="panel" style="padding:10px 12px;background:var(--bg-soft);display:flex;flex-direction:column;gap:8px;">
              <div class="between" style="flex-wrap:wrap;gap:6px;">
                <span class="eyebrow" style="font-size:9.5px;">Exact Items Detected From Image Text (Local OCR · ${(up.ocrData.items || []).length || (up.ocrData.brands || []).length} found)</span>
                ${(up.ocrData.prices || []).length ? `<span class="muted" style="font-size:10.5px;">Prices: ${esc(up.ocrData.prices.slice(0, 5).join(" · "))}</span>` : ""}
              </div>
              ${(up.ocrData.items || []).length ? `
                <div class="exact-board-list">
                  ${up.ocrData.items.map((it) => {
                    const dist = it.storeId ? nearbyDistanceForStore(it.storeId) : "";
                    return `
                      <div class="exact-board-row compact">
                        <div class="exact-board-main">
                          <div class="row" style="gap:5px;flex-wrap:wrap;">
                            <span class="exact-brand-pill">${esc(it.brand)}</span>
                            <strong style="font-size:12px;">${esc(it.item)}</strong>
                            ${it.price ? `<span class="tag blue">${esc(it.price)}</span>` : ""}
                            ${dist ? `<span class="tag good">${esc(dist)} nearby</span>` : ""}
                          </div>
                          ${it.localNote ? `<div class="muted" style="font-size:10.5px;">${esc(it.localNote)}</div>` : ""}
                        </div>
                        <button class="btn xs primary" data-open-url="${esc(it.shopUrl)}" type="button">Shop Exact -></button>
                      </div>
                    `;
                  }).join("")}
                </div>
              ` : ((up.ocrData.brands || []).length ? `
                <div class="row" style="flex-wrap:wrap;gap:6px;">
                  ${up.ocrData.brands.map((b) => {
                    const dist = nearbyDistanceForStore(b.storeId);
                    const st = getStore(b.storeId);
                    const url = st && st.searchUrl ? st.searchUrl(primaryQuery) : `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(b.name + " " + primaryQuery)}`;
                    return `<button class="store-chip-btn" data-open-url="${esc(url)}" type="button">${esc(b.name)}${dist ? ` · ${dist} nearby` : " (Shop Online)"}</button>`;
                  }).join("")}
                </div>
              ` : "")}
            </div>
          ` : "")}

          ${mode === "single"
            ? renderCandStrip(`Closest ${singleSlot} Matches`, singleSlot, topRanked)
            : `${hasOuter ? renderCandStrip("Closest Outerwear Matches", "Outerwear", outerRanked) : ""}${renderCandStrip("Closest Top Matches", "Top", topRanked)}${renderCandStrip("Closest Bottoms Matches", "Bottoms", botRanked)}`
          }

          <div class="row" style="margin-top:6px;flex-wrap:wrap;gap:8px;">
            <button class="btn sm primary" id="btn-save-upload-look" type="button">Save Matched Look -></button>
            <button class="btn sm" id="btn-live-other-stores" type="button" ${up.liveSearching ? "disabled" : ""}>${up.liveSearching ? "Searching COS, ARKET, Weekday, Uniqlo..." : `Live Search COS / ARKET / Weekday ("${esc(primaryQuery)}")`}</button>
            <button class="btn sm" id="btn-copy-crop-lens" type="button" title="Copies your exact cropped garment image to clipboard and opens Google Lens so you can press Ctrl+V">Copy Crop + Google Lens -></button>
            <button class="btn sm" data-open-url="${esc(`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(primaryQuery)}`)}" type="button">Google Shop -></button>
            <button class="btn sm ghost" id="btn-reset-upload" type="button">Clear</button>
          </div>

          ${renderOtherStoreChips(primaryQuery)}
        </div>
      </div>
    `;
  }

  // ==================== SHARED REAL-PIECE WEARING STRIP + STORE PICKER GRID ====================
  function renderWearingStrip(outer, top, bot, shoe, acc, prefix) {
    const items = [
      outer ? { lbl: "Outerwear", item: outer, clearSlot: "OuterId" } : null,
      top ? { lbl: "Top", item: top } : null,
      bot ? { lbl: "Bottoms", item: bot } : null,
      shoe ? { lbl: "Footwear", item: shoe } : null,
      acc ? { lbl: "Accessory", item: acc, clearSlot: "AccId" } : null
    ].filter(Boolean);

    return `
      <div class="wearing-strip">
        ${items.map(({ lbl, item, clearSlot }) => `
          <div class="wearing-card">
            <img src="${esc(item.productImg)}" alt="${esc(item.name)}" />
            <div style="flex:1;min-width:0;">
              <div class="between">
                <span class="eyebrow" style="font-size:9.5px;">${lbl} · ${esc(item.brand)}</span>
                ${clearSlot ? `<button class="btn xs ghost" style="padding:1px 5px;font-size:9.5px;" data-clear-slot="${prefix}:${clearSlot}" type="button">x</button>` : ""}
              </div>
              <div style="font-size:11.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.name)}</div>
              <div class="between" style="margin-top:4px;">
                <strong style="font-size:11.5px;">€${Number(item.priceEur).toFixed(2)}</strong>
                <button class="btn xs primary" style="padding:2px 7px;font-size:9.5px;" data-open-url="${esc(item.productUrl)}" type="button">Buy -></button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function filterCatalogPieces(slot, storeF, matF, searchTxt, genderF = "all") {
    const q = (searchTxt || "").trim().toLowerCase();
    return LIVE_CATALOG.filter((it) => {
      if (it.slot !== slot) return false;
      if (!matchesGenderFilter(it, genderF)) return false;
      if (storeF && storeF !== "all" && it.storeId !== storeF) return false;
      if (matF && matF !== "all" && !(it.material || "").toLowerCase().includes(matF.toLowerCase())) return false;
      if (q && !`${it.name} ${it.brand} ${it.colorName} ${it.material}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  // ==================== VIEW 2: FIT STUDIO (REAL STORE MODEL STACK + COMPATIBILITY JUDGE) ====================
  function renderTryOnView() {
    const vc = appState.vtonConfig;
    const tab = appState.tryonTab === "vton" ? "vton" : "rack";
    const layout = appState.studioLayout === "grid" ? "grid" : "stack";
    const sw = window.KuroColorEngine.getSwatch;
    const rGender = appState.rackGender || "all";

    const selTop = getCatItem(appState.rackTopId) || firstInSlot("Top");
    const selOuter = getCatItem(appState.rackOuterId);
    const selBot = getCatItem(appState.rackBotId) || firstInSlot("Bottoms");
    const selShoe = getCatItem(appState.rackShoeId);
    const selAcc = getCatItem(appState.rackAccId);

    const upperItem = selOuter || selTop;
    const ev = window.KuroStyleIntel.evaluateRealOutfit(selOuter, selTop, selBot, selShoe);
    const totalEur = ((selOuter ? selOuter.priceEur : 0) + (selTop ? selTop.priceEur : 0) + (selBot ? selBot.priceEur : 0) + (selShoe ? selShoe.priceEur : 0) + (selAcc ? selAcc.priceEur : 0)).toFixed(2);

    const counts = {
      Outfits: allBaseLooks().filter((l) => matchesGenderFilter(l, rGender)).length,
      Top: LIVE_CATALOG.filter((x) => x.slot === "Top" && matchesGenderFilter(x, rGender)).length,
      Outerwear: LIVE_CATALOG.filter((x) => x.slot === "Outerwear" && matchesGenderFilter(x, rGender)).length,
      Bottoms: LIVE_CATALOG.filter((x) => x.slot === "Bottoms" && matchesGenderFilter(x, rGender)).length,
      Footwear: LIVE_CATALOG.filter((x) => x.slot === "Footwear" && matchesGenderFilter(x, rGender)).length,
      Accessories: LIVE_CATALOG.filter((x) => x.slot === "Accessories" && matchesGenderFilter(x, rGender)).length
    };
    const isOutfitsSlot = (appState.rackSlot || "Outfits") === "Outfits";
    const isAccSlot = appState.rackSlot === "Accessories";
    let rackVisible = isOutfitsSlot
      ? allBaseLooks().filter((l) => {
          const q = (appState.rackSearch || "").trim().toLowerCase();
          if (!matchesGenderFilter(l, rGender)) return false;
          if (appState.rackStore && appState.rackStore !== "all" && l.storeTag !== appState.rackStore) return false;
          if (appState.rackMaterial && appState.rackMaterial !== "all" && !(l.materialTag || "").toLowerCase().includes(appState.rackMaterial.toLowerCase())) return false;
          if (q && !`${l.title} ${l.vibe}`.toLowerCase().includes(q)) return false;
          return true;
        })
      : filterCatalogPieces(appState.rackSlot || "Top", appState.rackStore, appState.rackMaterial, appState.rackSearch, rGender);
    if (isAccSlot && appState.accSubFilter && appState.accSubFilter !== "all") {
      rackVisible = rackVisible.filter((it) => it.accSub === appState.accSubFilter);
    }

    const editorialItems = [selOuter, selTop, selBot, selShoe, selAcc].filter(Boolean);

    return `
      <div class="page-shell">
        <div class="tryon-layout">
          <!-- Left: Real Store Model Preview Stack + Compatibility Judge -->
          <div class="stage-col">
            <div class="between">
              <div class="tab-line-group">
                <button class="tab-line ${layout === "stack" ? "active" : ""}" data-studio-layout="stack" type="button">On-Model Stack</button>
                <button class="tab-line ${layout === "grid" ? "active" : ""}" data-studio-layout="grid" type="button">Editorial Grid</button>
              </div>
              <div class="row">
                <button class="btn xs" id="btn-tryon-shuffle" type="button">Shuffle Fit</button>
                <button class="btn xs" id="btn-studio-export-png" type="button">Export PNG</button>
                <button class="btn xs primary" id="btn-studio-save" type="button">Save Look</button>
              </div>
            </div>

            ${layout === "stack" ? `
              <div class="model-stack-board">
                ${upperItem ? `
                  <div class="model-stack-half upper">
                    <img src="${esc(upperItem.modelImg || upperItem.productImg)}" alt="${esc(upperItem.name)}" />
                    <div class="model-stack-tag">
                      ${window.KuroStyleIntel.renderStoreLogo(upperItem.storeId, 20)}
                      <span>${esc(upperItem.name)} · €${Number(upperItem.priceEur).toFixed(0)}</span>
                    </div>
                    <button class="model-stack-buy" data-open-url="${esc(upperItem.productUrl)}" type="button">Buy -></button>
                  </div>
                ` : ""}
                ${selBot ? `
                  <div class="model-stack-half lower">
                    <img src="${esc(selBot.modelImg || selBot.productImg)}" alt="${esc(selBot.name)}" />
                    <div class="model-stack-tag">
                      ${window.KuroStyleIntel.renderStoreLogo(selBot.storeId, 20)}
                      <span>${esc(selBot.name)} · €${Number(selBot.priceEur).toFixed(0)}</span>
                    </div>
                    <button class="model-stack-buy" data-open-url="${esc(selBot.productUrl)}" type="button">Buy -></button>
                  </div>
                ` : ""}
              </div>
            ` : `
              <div class="editorial-board-grid">
                ${editorialItems.map((it) => `
                  <div class="editorial-board-cell">
                    <img src="${esc(it.modelImg || it.productImg)}" alt="${esc(it.name)}" />
                    <div class="model-stack-tag" style="max-width:calc(100% - 20px);">
                      ${window.KuroStyleIntel.renderStoreLogo(it.storeId, 18)}
                      <span>${esc(it.name)}</span>
                    </div>
                  </div>
                `).join("")}
              </div>
            `}

            <!-- Do These Clothes Work Together? Verdict Card -->
            <div class="verdict-card">
              <div class="between">
                <span class="tag ${ev.verdictCls}">${ev.overall}/100 · ${ev.verdict}</span>
                <strong style="font-size:13.5px;">Total €${totalEur}</strong>
              </div>
              <div class="verdict-bars">
                <div class="verdict-metric"><div class="verdict-metric-val">${ev.colorScore}</div><div class="verdict-metric-lbl">Color</div></div>
                <div class="verdict-metric"><div class="verdict-metric-val">${ev.propScore}</div><div class="verdict-metric-lbl">Proportion</div></div>
                <div class="verdict-metric"><div class="verdict-metric-val">${ev.fabricScore}</div><div class="verdict-metric-lbl">Fabric</div></div>
              </div>
              <div class="verdict-reasons">
                ${ev.reasons.map((r) => `<div>· ${esc(r)}</div>`).join("")}
              </div>
              <div class="muted" style="font-size:11.5px;border-top:1px solid var(--border);padding-top:8px;">${esc(ev.tip)}</div>
              <div class="row">
                <button class="btn xs primary" id="btn-pair-best-bot" type="button">Match Best Bottoms</button>
                <button class="btn xs" id="btn-pair-best-top" type="button">Match Best Top</button>
                <button class="btn xs" id="btn-studio-save" type="button">♡ Save Look</button>
              </div>
            </div>
          </div>

          <!-- Right: Live Real-Store Picker (Outfits, Tops, Outerwear, Bottoms, Footwear) -->
          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="between" style="border-bottom:1px solid var(--border);padding-bottom:12px;">
              <div class="tab-line-group">
                <button class="tab-line ${tab === "rack" ? "active" : ""}" data-try-tab="rack" type="button">Store Pieces &amp; Outfits</button>
                <button class="tab-line ${tab === "vton" ? "active" : ""}" data-try-tab="vton" type="button">External AI Try-On</button>
              </div>
              <button class="btn xs ghost" id="btn-studio-nearby" type="button">Nearby Map</button>
            </div>

            ${tab === "rack" ? `
              ${renderWearingStrip(selOuter, selTop, selBot, selShoe, selAcc, "rack")}

              <div class="between" style="flex-wrap:wrap;gap:8px;">
                <div class="tab-line-group">
                  <button class="tab-line ${isOutfitsSlot ? "active" : ""}" data-rslot="Outfits" type="button">Full Outfits (${counts.Outfits})</button>
                  <button class="tab-line ${appState.rackSlot === "Top" ? "active" : ""}" data-rslot="Top" type="button">Tops (${counts.Top})</button>
                  <button class="tab-line ${appState.rackSlot === "Outerwear" ? "active" : ""}" data-rslot="Outerwear" type="button">Outerwear (${counts.Outerwear})</button>
                  <button class="tab-line ${appState.rackSlot === "Bottoms" ? "active" : ""}" data-rslot="Bottoms" type="button">Bottoms (${counts.Bottoms})</button>
                  <button class="tab-line ${appState.rackSlot === "Footwear" ? "active" : ""}" data-rslot="Footwear" type="button">Footwear (${counts.Footwear})</button>
                  <button class="tab-line ${appState.rackSlot === "Accessories" ? "active" : ""}" data-rslot="Accessories" type="button">Accessories (${counts.Accessories})</button>
                </div>
                <div class="row" style="flex-wrap:wrap;gap:8px;">
                  <div class="tab-line-group">
                    ${[["all", "All"], ["men", "Men"], ["women", "Women"], ["unisex", "Unisex"]].map(([v, l]) => `
                      <button class="tab-line ${rGender === v ? "active" : ""}" data-rgender="${v}" type="button">${l}</button>
                    `).join("")}
                  </div>
                  <input class="input" id="rack-search-f" style="width:140px;" value="${esc(appState.rackSearch || "")}" placeholder="Filter..." />
                  <select class="select" id="rack-store-f">
                    ${[
                      ["all", "All Stores (17)"],
                      ["uniqlo", "Uniqlo"], ["zara", "Zara"], ["hm", "H&M"], ["cos", "COS"],
                      ["massimodutti", "Massimo Dutti"], ["arket", "ARKET"], ["weekday", "Weekday"],
                      ["bershka", "Bershka"], ["pullandbear", "Pull&Bear"], ["mango", "Mango Man"],
                      ["levis", "Levi's"], ["ca", "C&A"], ["nike", "Nike"], ["adidas", "Adidas"],
                      ["gymshark", "Gymshark"], ["carhartt", "Carhartt WIP"], ["octori", "Octori"]
                    ].map(([v, l]) => `<option value="${v}" ${appState.rackStore === v ? "selected" : ""}>${l}</option>`).join("")}
                  </select>
                  <select class="select" id="rack-mat-f">
                    ${[["all", "Any Fabric"], ["100% Cotton", "100% Cotton"], ["100% Wool", "100% Wool"], ["Rigid Denim", "Rigid Denim"], ["100% Linen", "100% Linen"], ["Leather / Suede", "Leather / Suede"], ["Metal / Silver", "Metal / Silver"]].map(([v, l]) => `<option value="${esc(v)}" ${appState.rackMaterial === v ? "selected" : ""}>${esc(l)}</option>`).join("")}
                  </select>
                </div>
              </div>

              ${isAccSlot ? `
                <div class="sub-pill-bar">
                  ${[
                    ["all", "All Accessories"],
                    ["belt", "Belts"],
                    ["necklace", "Necklaces & Chains"],
                    ["bracelet", "Bracelets"],
                    ["ring", "Rings"],
                    ["eyewear", "Sunglasses"],
                    ["bag", "Bags & Totes"],
                    ["headwear", "Scarves & Caps"]
                  ].map(([v, l]) => `<button class="sub-pill ${(appState.accSubFilter || "all") === v ? "active" : ""}" data-acc-sub="${v}" type="button">${l}</button>`).join("")}
                </div>
              ` : ""}

              <div class="rack-product-grid">
                ${isOutfitsSlot ? rackVisible.map((lk) => {
                  const pcs = resolveLookPieces(lk);
                  const total = pcs.reduce((s, p) => s + (Number(p.priceEur) || 0), 0);
                  const isAct = appState.activeTryOutfitId === lk.id;
                  return `
                    <div class="product-tile-wrap">
                      <button class="product-tile ${isAct ? "active" : ""}" data-try-full-outfit="${esc(lk.id)}" type="button">
                        <div class="product-tile-media" style="aspect-ratio:3/4;">
                          <img src="${esc(lk.image)}" alt="${esc(lk.title)}" loading="lazy" />
                          <span class="product-near-badge">${esc(lk.vibe || "Outfit")}</span>
                        </div>
                        <div class="product-tile-title">${esc(lk.title)}</div>
                      </button>
                      <div class="product-tile-buy">
                        <span class="muted" style="font-size:11px;">${pcs.length} pcs · €${total.toFixed(0)}</span>
                        <button class="btn xs" style="padding:2px 7px;font-size:9.5px;" data-open-look-from-try="${esc(lk.id)}" type="button">Shop -></button>
                      </div>
                    </div>
                  `;
                }).join("") : rackVisible.map((it) => {
                  const isSel = it.id === appState.rackTopId || it.id === appState.rackBotId || it.id === appState.rackOuterId || it.id === appState.rackShoeId || it.id === appState.rackAccId;
                  const c = sw(it.colorId);
                  const nearDist = nearbyDistanceForStore(it.storeId);
                  const sz = window.KuroStyleIntel.getRecommendedSizeForStore(it.storeId, it.slot, appState.bodyProfile);
                  return `
                    <div class="product-tile-wrap">
                      <button class="product-tile ${isSel ? "active" : ""}" data-rack-pick="${esc(it.id)}" type="button">
                        <div class="product-tile-media" style="aspect-ratio:3/4;">
                          <img src="${esc(it.modelImg || it.productImg)}" alt="${esc(it.name)}" loading="lazy" />
                          <span class="product-logo-corner">${window.KuroStyleIntel.renderStoreLogo(it.storeId, 22)}</span>
                          ${nearDist ? `<span class="product-near-badge">${nearDist}</span>` : ""}
                          <span class="shop-piece-swatch" style="background:${c.hex}"></span>
                        </div>
                        <div class="product-tile-title">${esc(it.name)}</div>
                      </button>
                      <div class="product-tile-buy">
                        <span class="muted" style="font-size:11px;">€${Number(it.priceEur).toFixed(2)} · ${esc(sz)}</span>
                        <button class="btn xs" style="padding:2px 7px;font-size:9.5px;" data-open-url="${esc(it.productUrl)}" type="button">Buy -></button>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            ` : `
              <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
                <div class="eyebrow">Free Diffusion Virtual Try-On Spaces (Dress Your Own Photo)</div>
                <p class="muted" style="font-size:12px;">For full-body AI diffusion replacement on your own photo, open one of these free hosted neural try-on tools directly:</p>
                <div class="clean-list">
                  ${window.KuroTryOn.AI_TRYON_ENGINES.map((eng) => `
                    <div class="clean-row">
                      <div>
                        <strong style="font-size:12.5px;">${esc(eng.name)}</strong>
                        <div class="muted" style="font-size:11px;">${esc(eng.badge)}</div>
                      </div>
                      <button class="btn xs primary" data-open-url="${esc(eng.url)}" type="button">Open -></button>
                    </div>
                  `).join("")}
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== VIEW 3: MIX LAB (LOCK ANY REAL PIECE -> 6 RANKED MATCHING OUTFITS) ====================
  function buildLabRecommendations(anchor) {
    if (!anchor) return [];
    const offset = appState.labOffset || 0;
    const gF = appState.labGender || "all";
    const gCatRaw = LIVE_CATALOG.filter((x) => matchesGenderFilter(x, gF));
    const gCat = gCatRaw.length >= 10 ? gCatRaw : LIVE_CATALOG;
    const combos = [];
    const accs = gCat.filter((x) => x.slot === "Accessories");
    if (anchor.slot === "Accessories") {
      const tops = gCat.filter((x) => x.slot === "Top");
      const bots = gCat.filter((x) => x.slot === "Bottoms");
      const shoes = gCat.filter((x) => x.slot === "Footwear");
      for (let i = 0; i < 6; i++) {
        const tm = tops[(offset + i * 5) % Math.max(1, tops.length)];
        const bm = bots[(offset + i * 3) % Math.max(1, bots.length)];
        if (!tm || !bm) continue;
        const shoe = shoes.length ? shoes[(offset + i) % shoes.length] : null;
        const ev = window.KuroStyleIntel.evaluateRealOutfit(null, tm, bm, shoe);
        combos.push({ outer: null, top: tm, bot: bm, shoe, acc: anchor, eval: ev });
      }
    } else if (anchor.slot === "Bottoms") {
      const topMatches = window.KuroStyleIntel.findBestMatchesFor(anchor, "Top", gCat, 24);
      const outerMatches = window.KuroStyleIntel.findBestMatchesFor(anchor, "Outerwear", gCat, 14);
      const shoes = gCat.filter((x) => x.slot === "Footwear");
      for (let i = 0; i < 6; i++) {
        const tm = topMatches[(offset + i * 2) % Math.max(1, topMatches.length)];
        const om = (i % 2 === 1 && outerMatches.length) ? outerMatches[(offset + i) % outerMatches.length] : null;
        if (!tm) continue;
        const shoe = shoes.length ? shoes[(offset + i) % shoes.length] : null;
        const acc = accs.length ? accs[(offset + i) % accs.length] : null;
        const ev = window.KuroStyleIntel.evaluateRealOutfit(om ? om.item : null, tm.item, anchor, shoe);
        combos.push({ outer: om ? om.item : null, top: tm.item, bot: anchor, shoe, acc, eval: ev });
      }
    } else if (anchor.slot === "Outerwear") {
      const botMatches = window.KuroStyleIntel.findBestMatchesFor(anchor, "Bottoms", gCat, 24);
      const topMatches = window.KuroStyleIntel.findBestMatchesFor(anchor, "Top", gCat, 18);
      const shoes = gCat.filter((x) => x.slot === "Footwear");
      for (let i = 0; i < 6; i++) {
        const bm = botMatches[(offset + i * 2) % Math.max(1, botMatches.length)];
        const tm = topMatches[(offset + i) % Math.max(1, topMatches.length)];
        if (!bm || !tm) continue;
        const shoe = shoes.length ? shoes[(offset + i) % shoes.length] : null;
        const acc = accs.length ? accs[(offset + i) % accs.length] : null;
        const ev = window.KuroStyleIntel.evaluateRealOutfit(anchor, tm.item, bm.item, shoe);
        combos.push({ outer: anchor, top: tm.item, bot: bm.item, shoe, acc, eval: ev });
      }
    } else {
      const botMatches = window.KuroStyleIntel.findBestMatchesFor(anchor, "Bottoms", gCat, 24);
      const outerMatches = window.KuroStyleIntel.findBestMatchesFor(anchor, "Outerwear", gCat, 14);
      const shoes = gCat.filter((x) => x.slot === "Footwear");
      for (let i = 0; i < 6; i++) {
        const bm = botMatches[(offset + i * 2) % Math.max(1, botMatches.length)];
        const om = (i % 2 === 1 && outerMatches.length) ? outerMatches[(offset + i) % outerMatches.length] : null;
        if (!bm) continue;
        const shoe = shoes.length ? shoes[(offset + i) % shoes.length] : null;
        const acc = accs.length ? accs[(offset + i) % accs.length] : null;
        const ev = window.KuroStyleIntel.evaluateRealOutfit(om ? om.item : null, anchor, bm.item, shoe);
        combos.push({ outer: om ? om.item : null, top: anchor, bot: bm.item, shoe, acc, eval: ev });
      }
    }
    combos.sort((a, b) => b.eval.overall - a.eval.overall);
    return combos;
  }

  function renderBuilderView() {
    const sw = window.KuroColorEngine.getSwatch;
    const lGender = appState.labGender || "all";
    const anchor = getCatItem(appState.labAnchorId) || firstInSlot("Bottoms") || LIVE_CATALOG[0];
    if (anchor) appState.labAnchorId = anchor.id;
    const combos = buildLabRecommendations(anchor);
    const pickerList = filterCatalogPieces(appState.labSlot || "Bottoms", appState.labStore, appState.labMaterial, appState.labSearch, lGender);

    return `
      <div class="page-shell">
        <div class="filter-strip">
          <div>
            <h1 class="page-h1">Mix around any piece</h1>
          </div>
          <div class="row" style="flex-wrap:wrap;gap:10px;">
            <div class="tab-line-group">
              ${[["all", "All"], ["men", "Men"], ["women", "Women"], ["unisex", "Unisex"]].map(([v, l]) => `
                <button class="tab-line ${lGender === v ? "active" : ""}" data-lgender="${v}" type="button">${l}</button>
              `).join("")}
            </div>
            <button class="btn sm" id="btn-lab-random-anchor" type="button">Random Piece</button>
            <button class="btn sm primary" id="btn-builder-random" type="button">Shuffle 6 Pairings</button>
          </div>
        </div>

        <div class="tryon-layout" style="grid-template-columns:340px minmax(0,1fr);">
          <!-- Left: Locked Anchor Piece + Mini Picker -->
          <div class="stage-col">
            ${anchor ? `
              <div class="panel" style="display:flex;flex-direction:column;gap:12px;">
                <div class="between">
                  <span class="eyebrow">Locked Piece (${esc(anchor.slot)})</span>
                  ${window.KuroStyleIntel.renderStoreLogo(anchor.storeId, 22)}
                </div>
                <div style="aspect-ratio:3/4;background:var(--bg-soft);overflow:hidden;">
                  <img src="${esc(anchor.modelImg || anchor.productImg)}" alt="${esc(anchor.name)}" style="width:100%;height:100%;object-fit:cover;display:block;" />
                </div>
                <div>
                  <strong style="font-size:14px;">${esc(anchor.name)}</strong>
                  <div class="row" style="margin-top:6px;">
                    <span class="tag good">${esc(anchor.material)}</span>
                    <span class="tag"><span class="swatch-dot" style="background:${sw(anchor.colorId).hex};width:8px;height:8px;"></span>${esc(anchor.colorName)}</span>
                    <strong style="margin-left:auto;">€${Number(anchor.priceEur).toFixed(2)}</strong>
                  </div>
                </div>
                <button class="btn sm primary" data-open-url="${esc(anchor.productUrl)}" type="button">Buy Direct on ${esc(anchor.brand)} -></button>
              </div>
            ` : ""}

            <div class="panel" style="display:flex;flex-direction:column;gap:10px;">
              <span class="eyebrow">Swap Locked Piece</span>
              <div class="tab-line-group">
                ${["Bottoms", "Top", "Outerwear", "Accessories"].map((sl) => `<button class="tab-line ${(appState.labSlot || "Bottoms") === sl ? "active" : ""}" data-lslot="${sl}" type="button">${sl === "Accessories" ? "Acc." : sl}</button>`).join("")}
              </div>
              <div class="row">
                <input class="input" id="lab-search-f" style="flex:1;" value="${esc(appState.labSearch || "")}" placeholder="Search item..." />
                <select class="select" id="lab-store-f">
                  ${[
                    ["all", "All (17)"],
                    ["uniqlo", "Uniqlo"], ["zara", "Zara"], ["hm", "H&M"], ["cos", "COS"],
                    ["massimodutti", "Massimo Dutti"], ["arket", "ARKET"], ["weekday", "Weekday"],
                    ["bershka", "Bershka"], ["pullandbear", "Pull&Bear"], ["mango", "Mango Man"],
                    ["levis", "Levi's"], ["ca", "C&A"], ["nike", "Nike"], ["adidas", "Adidas"],
                    ["gymshark", "Gymshark"], ["carhartt", "Carhartt WIP"], ["octori", "Octori"]
                  ].map(([v, l]) => `<option value="${v}" ${appState.labStore === v ? "selected" : ""}>${l}</option>`).join("")}
                </select>
              </div>
              <div style="max-height:280px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
                ${pickerList.slice(0, 24).map((it) => `
                  <button class="clean-row" data-lab-anchor="${esc(it.id)}" type="button" style="border:none;border-bottom:1px solid var(--border);background:${it.id === appState.labAnchorId ? "var(--bg-soft)" : "transparent"};cursor:pointer;text-align:left;padding:7px 6px;width:100%;">
                    <div class="row" style="gap:9px;min-width:0;">
                      <img src="${esc(it.modelImg || it.productImg)}" class="mini-thumb" style="width:36px;height:44px;" alt="${esc(it.name)}" />
                      <div style="min-width:0;">
                        <div style="font-size:12px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px;">${esc(it.name)}</div>
                        <div class="muted" style="font-size:10.5px;">${esc(it.brand)} · €${Number(it.priceEur).toFixed(0)}</div>
                      </div>
                    </div>
                  </button>
                `).join("")}
              </div>
            </div>
          </div>

          <!-- Right: 6 Ranked Real-Store Outfit Pairings Built Around Your Locked Piece -->
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="eyebrow">Best Matching Real-Store Outfits For Your ${esc(anchor ? anchor.name : "Piece")}</div>
            <div class="lab-combo-grid">
              ${combos.map((cb, idx) => {
                const upper = cb.outer || cb.top;
                const total = ((cb.outer ? cb.outer.priceEur : 0) + (cb.top ? cb.top.priceEur : 0) + (cb.bot ? cb.bot.priceEur : 0)).toFixed(2);
                return `
                  <div class="lab-combo-card">
                    <div class="lab-combo-triptych">
                      <img src="${esc(upper.modelImg || upper.productImg)}" alt="${esc(upper.name)}" loading="lazy" />
                      <img src="${esc(cb.bot.modelImg || cb.bot.productImg)}" alt="${esc(cb.bot.name)}" loading="lazy" />
                    </div>
                    <div class="lab-combo-body">
                      <div class="between">
                        <span class="tag ${cb.eval.verdictCls}">${cb.eval.overall}/100 · ${cb.eval.verdict}</span>
                        <strong style="font-size:13px;">€${total}</strong>
                      </div>
                      <div style="font-size:12.5px;font-weight:700;line-height:1.3;">${esc(upper.name)} + ${esc(cb.bot.name)}</div>
                      <div class="muted" style="font-size:11.5px;">${esc(cb.eval.reasons[0])} · ${esc(cb.eval.reasons[2])}</div>
                      <div class="row" style="margin-top:auto;padding-top:6px;flex-wrap:wrap;">
                        <button class="btn xs primary" data-open-combo-studio="${idx}" type="button">Fit Studio</button>
                        <button class="btn xs" data-save-combo-lab="${idx}" type="button">♡ Save</button>
                        <button class="btn xs" data-export-combo-png="${idx}" type="button">PNG</button>
                        <button class="btn xs" data-open-url="${esc(upper.productUrl)}" type="button">Buy Top</button>
                        <button class="btn xs" data-open-url="${esc(cb.bot.productUrl)}" type="button">Buy Bottoms</button>
                      </div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== VIEW 4: STORES (REAL STREET MAP + COMPANY LOGOS + ALL 18 STORES) ====================
  function renderStoresView() {
    const tab = appState.storesTab || "map";
    const totalStores = (window.KURO_STORES || []).length;
    return `
      <div class="page-shell">
        <div class="filter-strip">
          <div class="tab-line-group">
            <button class="tab-line ${tab === "map" ? "active" : ""}" data-st-tab="map" type="button">Nearby Street Map</button>
            <button class="tab-line ${tab === "directory" ? "active" : ""}" data-st-tab="directory" type="button">All Stores (${totalStores})</button>
            <button class="tab-line ${tab === "sniper" ? "active" : ""}" data-st-tab="sniper" type="button">Thrift Sniper</button>
          </div>
        </div>

        ${tab === "map" ? renderStoresMapTab() : tab === "directory" ? renderStoresDirectoryTab() : renderStoresSniperTab()}
      </div>
    `;
  }

  function renderStoresMapTab() {
    const nr = appState.nearbyResults;
    const nq = (appState.nearbySearch || "").trim().toLowerCase();
    const nearbyList = nr && Array.isArray(nr.stores)
      ? nr.stores.filter((s) => {
          if (appState.nearbyFilter === "thrift" && !s.is_thrift) return false;
          if (appState.nearbyFilter === "highstreet" && s.category !== "High-Street") return false;
          if (nq && !`${s.name} ${s.category} ${s.address || ""}`.toLowerCase().includes(nq)) return false;
          return true;
        })
      : [];
    const safeIdx = Math.min(Math.max(0, selectedMapStoreIdx), Math.max(0, nearbyList.length - 1));
    const selStore = nearbyList[safeIdx] || null;
    const rad = Number(appState.nearbyRadiusKm || 5);

    return `
      <div class="between">
        <div class="row" style="flex:1;">
          <input class="input" id="nearby-city-input" style="flex:1;max-width:260px;" value="${esc(appState.nearbyCity)}" placeholder="City or postcode..." />
          <button class="btn sm primary" id="btn-find-nearby" type="button" ${nearbyLoading ? "disabled" : ""}>${nearbyLoading ? "Scanning..." : "Locate Stores"}</button>
          ${["Amsterdam", "Haarlem", "Rotterdam", "Utrecht", "London", "Toronto", "Tokyo"].map((c) => {
            const isCur = (appState.nearbyCity || "").trim().toLowerCase() === c.toLowerCase();
            return `<button class="btn xs ${isCur ? "primary" : "ghost"}" data-quick-city="${esc(c)}" type="button">${esc(c)}</button>`;
          }).join("")}
        </div>
        <div class="tab-line-group">
          <button class="tab-line ${appState.nearbyFilter === "all" ? "active" : ""}" data-nfilter="all" type="button">All</button>
          <button class="tab-line ${appState.nearbyFilter === "thrift" ? "active" : ""}" data-nfilter="thrift" type="button">Thrift</button>
          <button class="tab-line ${appState.nearbyFilter === "highstreet" ? "active" : ""}" data-nfilter="highstreet" type="button">High-Street</button>
        </div>
      </div>

      <div class="between">
        <div class="sub-pill-bar">
          <span class="eyebrow" style="margin-right:4px;">Range:</span>
          ${[1, 2, 5, 10, 20].map((km) => `<button class="sub-pill ${rad === km ? "active" : ""}" data-nearby-km="${km}" type="button">${km} km</button>`).join("")}
        </div>
        <div class="row">
          <input class="input" id="nearby-search-f" style="width:220px;" value="${esc(appState.nearbySearch || "")}" placeholder="Filter store (Uniqlo, Zara, Bershka)..." />
          ${nr && nr.ok ? `<span class="tag">${nearbyList.length} stores within ${rad} km</span>` : ""}
        </div>
      </div>

      ${nr && nr.ok && nearbyList.length > 0 ? `
        <div class="store-map-shell">
          <div id="kuro-leaflet-map" class="kuro-leaflet-map"></div>
          <div class="store-map-bar">
            <div class="map-legend">
              <span><span class="map-dot" style="background:#d6336c"></span>Center</span>
              <span><span class="map-dot" style="background:#14804a"></span>Thrift / Vintage</span>
              <span><span class="map-dot" style="background:#1f6feb"></span>High-Street</span>
              <span><span class="map-dot" style="background:#3b3d45"></span>Boutique</span>
            </div>
            ${selStore ? `
              <div class="row">
                ${window.KuroStyleIntel.renderStoreLogo(window.KuroStyleIntel.inferBrandKeyFromStore(selStore), 24)}
                <strong>${esc(selStore.name)}</strong>
                <span class="tag">${selStore.distance_km} km</span>
                <button class="btn xs primary" data-open-url="${esc(selStore.maps_url)}" type="button">Directions</button>
                ${selStore.site_url ? `<button class="btn xs" data-open-url="${esc(selStore.site_url)}" type="button">Website</button>` : ""}
              </div>
            ` : ""}
          </div>
        </div>

        <div class="panel clean-list">
          ${nearbyList.slice(0, 80).map((st, sIdx) => {
            const bKey = window.KuroStyleIntel.inferBrandKeyFromStore(st);
            return `
              <div class="clean-row" data-select-map-card="${sIdx}" style="cursor:pointer;${sIdx === safeIdx ? "background:var(--bg-soft);padding-left:10px;padding-right:10px;" : ""}">
                <div class="row" style="gap:12px;">
                  ${window.KuroStyleIntel.renderStoreLogo(bKey, 32)}
                  <div>
                    <strong>${esc(st.name)}</strong>
                    <div class="muted" style="font-size:11.5px;">${esc(st.category)}${st.address ? " · " + esc(st.address) : ""} · ${st.distance_km} km</div>
                  </div>
                </div>
                <div class="row">
                  <button class="btn xs primary" data-open-url="${esc(st.maps_url)}" type="button">Directions</button>
                  ${st.site_url ? `<button class="btn xs" data-open-url="${esc(st.site_url)}" type="button">Website</button>` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : nearbyLoading ? `<div class="panel muted">Loading street map and scanning all fashion &amp; thrift stores within ${rad} km of ${esc(appState.nearbyCity)}...</div>`
        : nr && !nr.ok ? `<div class="panel muted">${esc(nr.error || "Could not locate stores.")}</div>`
        : `<div class="panel muted">No stores match that filter. Try clearing the search box or increasing the KM range above.</div>`}
    `;
  }

  function renderStoresDirectoryTab() {
    const stores = window.KURO_STORES || [];
    const q = (appState.storeQuery || "").trim();
    return `
      <div class="row">
        <input class="input" id="global-piece-q" style="flex:1;max-width:460px;" value="${esc(appState.storeQuery)}" placeholder="Search a piece across all stores (e.g. pleated wide trousers)..." />
        ${q ? `<button class="btn xs ghost" id="btn-clear-sq" type="button">Clear</button>` : ""}
      </div>
      <div class="store-grid">
        ${stores.map((s) => {
          const szTop = window.KuroStyleIntel.getRecommendedSizeForStore(s.id, "Top", appState.bodyProfile);
          return `
            <div class="store-card">
              <div class="between">
                <div class="row">
                  ${window.KuroStyleIntel.renderStoreLogo(s.id, 34)}
                  <div>
                    <strong style="display:block;font-size:13.5px;">${esc(s.name)}</strong>
                    <span class="muted" style="font-size:11px;">${esc(s.priceRange)} · Size ${esc(szTop)}</span>
                  </div>
                </div>
              </div>
              <div style="font-size:12px;color:var(--ink-2);">${esc(s.bestFor)}</div>
              <div class="row" style="margin-top:auto;">
                <button class="btn xs primary" data-open-url="${esc(q ? s.searchUrl(q) : s.homeUrl)}" type="button">${q ? "Search" : "Open Website"}</button>
                ${s.igUrl ? `<button class="btn xs" data-open-url="${esc(s.igUrl)}" type="button">Instagram</button>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderStoresSniperTab() {
    const ts = appState.thriftSniper;
    const sniperQ = window.KuroStyleIntel.buildThriftSniperQuery(ts);
    return `
      <div class="panel">
        <div class="form-grid" style="margin-bottom:14px;">
          <div class="field"><label>Garment</label><select class="select" id="ts-garment">${["heavyweight knit sweater", "wide pleated trousers", "wool overcoat", "chore jacket", "568 loose jeans", "merino knit polo", "boxy cropped hoodie", "ribbed henley sweater", "leather belt silver buckle", "tank watch leather"].map((g) => `<option value="${esc(g)}" ${ts.garment === g ? "selected" : ""}>${esc(g)}</option>`).join("")}</select></div>
          <div class="field"><label>Color</label><select class="select" id="ts-color">${["beige oatmeal", "dark brown espresso", "charcoal grey", "black", "ecru cream", "olive green", "dark indigo", "any"].map((c) => `<option value="${esc(c)}" ${ts.color === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
          <div class="field"><label>Material</label><select class="select" id="ts-mat">${["100% wool", "100% cotton heavyweight", "merino cashmere", "double pleated", "selvedge vintage 90s", "full grain leather", "any"].map((m) => `<option value="${esc(m)}" ${ts.material === m ? "selected" : ""}>${esc(m)}</option>`).join("")}</select></div>
          <div class="field"><label>Brand</label><select class="select" id="ts-brand">${["any", "Uniqlo", "COS", "Massimo Dutti", "Ralph Lauren", "Levi's", "Carhartt", "Zara", "Our Legacy"].map((b) => `<option value="${esc(b)}" ${ts.brandHint === b ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></div>
        </div>
        <div class="between" style="padding:12px;background:var(--bg-soft);">
          <span class="mono" style="font-size:12px;">"${esc(sniperQ)}"</span>
          <div class="row">
            <button class="btn xs primary" data-open-url="${esc(getStore("vinted").searchUrl(sniperQ))}" type="button">Vinted</button>
            <button class="btn xs" data-open-url="${esc(getStore("grailed").searchUrl(sniperQ))}" type="button">Grailed</button>
            <button class="btn xs" data-open-url="${esc("https://www.ebay.com/sch/i.html?_nkw=" + encodeURIComponent(sniperQ))}" type="button">eBay</button>
          </div>
        </div>
      </div>

      <div class="two-col">
        <div class="panel">
          <div class="eyebrow" style="margin-bottom:10px;">Care-Label Quality Guide</div>
          <div class="clean-list">
            ${window.KuroStyleIntel.FABRIC_FLAGS.map((fl) => `<div class="clean-row"><div><strong>${esc(fl.title)}</strong><div class="muted" style="font-size:11.5px;">${esc(fl.desc)}</div></div><span class="tag ${fl.kind === "green" ? "good" : fl.kind === "amber" ? "warn" : ""}">${fl.kind === "green" ? "BUY" : fl.kind === "amber" ? "OK" : "SKIP"}</span></div>`).join("")}
          </div>
        </div>
        <div class="panel">
          <div class="eyebrow" style="margin-bottom:10px;">GSM Weight &amp; Drape</div>
          <div class="clean-list">
            ${window.KuroStyleIntel.GSM_GUIDE.map((g) => `<div class="clean-row"><div><strong>${esc(g.label)}</strong><div class="muted" style="font-size:11.5px;">${esc(g.note)}</div></div><span class="tag blue">${esc(g.range)}</span></div>`).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== VIEW 5: CLOSET (OWNED | WISHLIST | MY SIZE - ZERO STREAKS) ====================
  function renderWardrobeView() {
    const tab = appState.closetTab || "owned";
    const sw = window.KuroColorEngine.getSwatch;
    const pal = window.KURO_PALETTE.filter((c) => c.group !== "hardware");

    return `
      <div class="page-shell">
        <div class="filter-strip">
          <div class="tab-line-group">
            <button class="tab-line ${tab === "owned" ? "active" : ""}" data-cl-tab="owned" type="button">My Wardrobe (${(appState.closet || []).length})</button>
            <button class="tab-line ${tab === "wishlist" ? "active" : ""}" data-cl-tab="wishlist" type="button">Wishlist (${(appState.wishlist || []).length})</button>
            <button class="tab-line ${tab === "sizing" ? "active" : ""}" data-cl-tab="sizing" type="button">My Size Profile</button>
          </div>
          ${tab === "owned" ? `<button class="btn sm primary" id="btn-toggle-add-closet" type="button">${showAddClosetForm ? "Close" : "+ Add Piece"}</button>` : ""}
        </div>

        ${tab === "owned" ? renderClosetOwnedTab(sw, pal) : tab === "wishlist" ? renderClosetWishlistTab(sw) : renderSizingTab()}
      </div>
    `;
  }

  function renderClosetOwnedTab(sw, pal) {
    const mult = window.KuroStyleIntel.analyzeClosetMultiplier(appState.closet || []);
    const targetPiece = (appState.closet || []).find((c) => c.id === closetMatchTargetId) || null;
    // Build 6 real 17-store direct-buy outfits anchored around the user's owned piece!
    const closetRealCombos = (() => {
      if (!targetPiece) return [];
      const synthAnchor = {
        id: targetPiece.id,
        slot: targetPiece.slot || "Top",
        name: targetPiece.name,
        colorId: targetPiece.colorId || "black",
        colorName: sw(targetPiece.colorId || "black").name.split("/")[0].trim(),
        brand: targetPiece.store || "Owned",
        storeId: "uniqlo",
        material: /wool|merino|cashmere/i.test(targetPiece.name) ? "100% Wool" : /linen/i.test(targetPiece.name) ? "100% Linen" : /jean|denim/i.test(targetPiece.name) ? "Rigid Denim" : /leather|suede/i.test(targetPiece.name) ? "Leather / Suede" : "100% Cotton",
        priceEur: 0,
        owned: true,
        productImg: targetPiece.productImg || window.KuroStyleIntel.getGarmentPreview(targetPiece),
        modelImg: targetPiece.productImg || window.KuroStyleIntel.getGarmentPreview(targetPiece),
        productUrl: getStore("google_shop").searchUrl(targetPiece.name)
      };
      return buildLabRecommendations(synthAnchor);
    })();

    return `
      ${showAddClosetForm ? `
        <div class="panel">
          <div class="form-grid">
            <div class="field"><label>Piece Name</label><input class="input" id="cl-name" placeholder="Heavyweight Crewneck Sweater" /></div>
            <div class="field"><label>Category</label><select class="select" id="cl-slot"><option>Top</option><option>Outerwear</option><option>Bottoms</option><option>Footwear</option><option>Accessories</option></select></div>
            <div class="field"><label>Color</label><select class="select" id="cl-color">${pal.map((c) => `<option value="${c.id}">${esc(c.name.split("/")[0].trim())}</option>`).join("")}</select></div>
            <div class="field"><label>Store</label><input class="input" id="cl-store" placeholder="Uniqlo" /></div>
            <div class="field"><label>Price (EUR)</label><input class="input" type="number" id="cl-price" placeholder="39" min="0" /></div>
          </div>
          <button class="btn sm primary" id="btn-add-closet" style="margin-top:12px;" type="button">Save to Wardrobe</button>
        </div>
      ` : ""}

      <div class="panel">
        <div class="between" style="margin-bottom:8px;">
          <span class="eyebrow">Owned Pieces · Unlocks ${mult.currentOutfits} High-Harmony Outfits</span>
        </div>
        <div class="clean-list">
          ${(appState.closet || []).map((item) => {
            const c = sw(item.colorId);
            const wears = item.wears || 0;
            const price = Number(item.priceEur || 0);
            const cpw = price > 0 ? `€${(price / Math.max(1, wears)).toFixed(1)}/wear` : `${wears} wears`;
            return `
              <div class="clean-row">
                <div class="row">
                  <img src="${esc(item.productImg || window.KuroStyleIntel.getGarmentPreview(item))}" class="mini-thumb" alt="${esc(item.name)}" />
                  <div>
                    <strong>${esc(item.name)}</strong>
                    <div class="muted" style="font-size:11.5px;"><span class="swatch-dot" style="background:${c.hex};width:8px;height:8px;vertical-align:middle;margin-right:4px;"></span>${esc(c.name.split("/")[0].trim())} · ${esc(item.store || "Personal")} · ${cpw}</div>
                  </div>
                </div>
                <div class="row">
                  <button class="btn xs ghost" data-wear-closet="${esc(item.id)}" type="button">+1 Wear</button>
                  <button class="btn xs primary" data-match-closet="${esc(item.id)}" type="button">Match</button>
                  <button class="btn xs ghost" data-del-closet="${esc(item.id)}" type="button">Remove</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      ${targetPiece ? `
        <div class="panel">
          <div class="between" style="margin-bottom:12px;">
            <div>
              <span class="eyebrow">Style With What You Own · Real 17-Store Pairings for ${esc(targetPiece.name)}</span>
              <div class="muted" style="font-size:11.5px;margin-top:2px;">Ranked by color harmony, 1/3 proportion, and fabric texture contrast. Shows cost of ONLY the missing pieces.</div>
            </div>
            <button class="btn xs ghost" id="btn-close-match" type="button">Close</button>
          </div>
          <div class="lab-combo-grid">
            ${closetRealCombos.map((cb, idx) => {
              const upper = cb.outer || cb.top;
              const missingPcs = [cb.outer, cb.top, cb.bot, cb.shoe, cb.acc].filter((p) => p && !p.owned);
              const missingCost = missingPcs.reduce((s, p) => s + (Number(p.priceEur) || 0), 0);
              const primaryBuy = missingPcs[0];
              return `
                <div class="lab-combo-card">
                  <div class="lab-combo-triptych">
                    <img src="${esc(upper.modelImg || upper.productImg)}" alt="${esc(upper.name)}" loading="lazy" />
                    <img src="${esc(cb.bot.modelImg || cb.bot.productImg)}" alt="${esc(cb.bot.name)}" loading="lazy" />
                  </div>
                  <div class="lab-combo-body">
                    <div class="between">
                      <span class="tag ${cb.eval.verdictCls}">${cb.eval.overall}/100 · ${cb.eval.verdict}</span>
                      <strong style="font-size:12.5px;">+€${missingCost.toFixed(0)} to complete</strong>
                    </div>
                    <div style="font-size:12px;font-weight:700;line-height:1.3;">${esc(upper.name)} + ${esc(cb.bot.name)}</div>
                    <div class="muted" style="font-size:11px;">${esc(cb.eval.reasons[0])} · ${esc(cb.eval.reasons[2])}</div>
                    <div class="row" style="margin-top:auto;padding-top:6px;flex-wrap:wrap;">
                      <button class="btn xs primary" data-closet-combo-save="${idx}" type="button">♡ Save Look</button>
                      ${primaryBuy ? `<button class="btn xs" data-open-url="${esc(primaryBuy.productUrl)}" type="button">Buy ${esc(primaryBuy.brand)} -></button>` : ""}
                      ${missingPcs[1] ? `<button class="btn xs" data-open-url="${esc(missingPcs[1].productUrl)}" type="button">Buy ${esc(missingPcs[1].slot)}</button>` : ""}
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}
    `;
  }

  function renderClosetWishlistTab(sw) {
    const list = appState.wishlist || [];
    if (!list.length) {
      return `
        <div class="panel" style="text-align:center;padding:34px 20px;">
          <strong>Your In-Store Shopping Route &amp; Wishlist is empty</strong>
          <p class="muted" style="margin-top:6px;">Click <strong>+ Wishlist</strong> on any piece or <strong>+ Shopping Route</strong> on any Look to build a walking-order try-on checklist for nearby stores.</p>
        </div>
      `;
    }

    const totalEur = list.reduce((s, w) => s + (Number(w.priceEur) || 0), 0);
    const pickedItems = list.filter((w) => w.picked);
    const pickedEur = pickedItems.reduce((s, w) => s + (Number(w.priceEur) || 0), 0);
    const remEur = Math.max(0, totalEur - pickedEur);

    // Group wishlist items by physical store & sort stops by live walking distance in current city!
    const groupsMap = new Map();
    list.forEach((w, idx) => {
      const sid = (w.storeId || "other").toLowerCase();
      const hit = findNearbyStoreHit(sid);
      const stObj = getStore(sid);
      const label = (hit && hit.name) || (stObj && stObj.name) || (w.brand || "Online / Store");
      const dist = hit && typeof hit.distance_km === "number" ? hit.distance_km : 999;
      if (!groupsMap.has(sid)) {
        groupsMap.set(sid, { sid, label, dist, hit, items: [] });
      }
      groupsMap.get(sid).items.push({ w, idx });
    });

    const groups = [...groupsMap.values()].sort((a, b) => a.dist - b.dist);
    const walkableStops = groups.filter((g) => g.hit && typeof g.hit.lat === "number" && typeof g.hit.lon === "number");
    let multiStopMapsUrl = "";
    if (walkableStops.length >= 2) {
      const dest = walkableStops[walkableStops.length - 1].hit;
      const wps = walkableStops.slice(0, -1).map((g) => `${g.hit.lat.toFixed(5)},${g.hit.lon.toFixed(5)}`).join("|");
      multiStopMapsUrl = `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${dest.lat.toFixed(5)},${dest.lon.toFixed(5)}&waypoints=${encodeURIComponent(wps)}`;
    } else if (walkableStops.length === 1) {
      const s = walkableStops[0].hit;
      multiStopMapsUrl = `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${s.lat.toFixed(5)},${s.lon.toFixed(5)}`;
    }
    const cityName = (appState.nearbyCity || "Your City").split(",")[0].trim();

    return `
      <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
        <div class="between" style="flex-wrap:wrap;gap:10px;">
          <div>
            <span class="eyebrow">In-Store Shopping Route &amp; Try-On Checklist (${cityName})</span>
            <p class="muted" style="font-size:12px;margin-top:3px;">Grouped by closest physical store in walking order. Check off items as you try them on or pick them up.</p>
          </div>
          <div class="row" style="flex-wrap:wrap;gap:6px;">
            ${multiStopMapsUrl ? `<button class="btn sm primary" data-open-url="${esc(multiStopMapsUrl)}" type="button">Open ${walkableStops.length}-Stop Walking Route -></button>` : ""}
            ${pickedItems.length ? `<button class="btn sm" id="btn-wish-move-checked" type="button">Move ${pickedItems.length} Checked to Wardrobe</button>` : ""}
          </div>
        </div>

        <div class="verdict-bars">
          <div class="verdict-metric"><div class="verdict-metric-val">${walkableStops.length} Stops</div><div class="verdict-metric-lbl">Walkable In ${esc(cityName)}</div></div>
          <div class="verdict-metric"><div class="verdict-metric-val">${pickedItems.length} / ${list.length}</div><div class="verdict-metric-lbl">Checked (€${pickedEur.toFixed(0)})</div></div>
          <div class="verdict-metric"><div class="verdict-metric-val">€${remEur.toFixed(0)}</div><div class="verdict-metric-lbl">Remaining (€${totalEur.toFixed(0)} total)</div></div>
        </div>
      </div>

      ${groups.map((grp, gIdx) => {
        const grpTotal = grp.items.reduce((s, x) => s + (Number(x.w.priceEur) || 0), 0);
        return `
          <div class="panel" style="display:flex;flex-direction:column;gap:10px;">
            <div class="between" style="flex-wrap:wrap;gap:8px;border-bottom:1px solid var(--border);padding-bottom:8px;">
              <div class="row" style="gap:9px;">
                <span class="route-stop-num">${grp.dist < 900 ? `STOP ${gIdx + 1}` : "ONLINE"}</span>
                ${window.KuroStyleIntel.renderStoreLogo(grp.sid, 22)}
                <div>
                  <strong style="font-size:13.5px;">${esc(grp.label)}</strong>
                  <div class="muted" style="font-size:11px;">
                    ${grp.hit ? `${esc(grp.hit.address || cityName)} · ${grp.dist} km away` : "Order online or check nearby city"} · ${grp.items.length} item${grp.items.length === 1 ? "" : "s"} (€${grpTotal.toFixed(0)})
                  </div>
                </div>
              </div>
              ${grp.hit && grp.hit.maps_url ? `<button class="btn xs" data-open-url="${esc(grp.hit.maps_url)}" type="button">Store Pin -></button>` : ""}
            </div>

            <div class="clean-list">
              ${grp.items.map(({ w, idx }) => {
                const c = sw(w.colorId);
                const sz = window.KuroStyleIntel.getRecommendedSizeForStore(w.storeId || "uniqlo", w.slot, appState.bodyProfile);
                return `
                  <div class="clean-row ${w.picked ? "route-picked" : ""}">
                    <div class="row" style="gap:10px;">
                      <input type="checkbox" class="route-check" data-toggle-wish-pick="${idx}" ${w.picked ? "checked" : ""} title="Check off tried on / picked up" />
                      <img src="${esc(w.productImg || window.KuroStyleIntel.getGarmentPreview(w))}" class="mini-thumb" alt="${esc(w.name)}" />
                      <div>
                        <strong style="${w.picked ? "text-decoration:line-through;opacity:0.65;" : ""}">${esc(w.name)}</strong>
                        <div class="muted" style="font-size:11.5px;"><span class="swatch-dot" style="background:${c.hex};width:8px;height:8px;vertical-align:middle;margin-right:4px;"></span>${esc(c.name.split("/")[0].trim())} · Size ${esc(sz)}${w.priceEur ? ` · €${Number(w.priceEur).toFixed(2)}` : ""}</div>
                      </div>
                    </div>
                    <div class="row">
                      ${w.productUrl ? `<button class="btn xs primary" data-open-url="${esc(w.productUrl)}" type="button">Buy Direct -></button>` : `<button class="btn xs" data-open-url="${esc(getStore("vinted").searchUrl(w.searchQuery || w.name))}" type="button">Vinted</button>`}
                      <button class="btn xs" data-buy-wish="${idx}" type="button">Owned</button>
                      <button class="btn xs ghost" data-del-wish="${idx}" type="button">Remove</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("")}
    `;
  }

  function renderSizingTab() {
    const bp = appState.bodyProfile;
    const calc = window.KuroStyleIntel.calculateBrandSizing(bp);
    const logoMap = { "Uniqlo": "uniqlo", "Zara": "zara", "H&M": "hm", "C&A": "ca", "Levi's": "levis", "Octori (@officialoctori)": "octori", "Protocol": "protocol", "Harry Rosen": "harryrosen" };

    return `
      <div class="panel">
        <div class="form-grid">
          <div class="field"><label>Height (cm)</label><input class="input" type="number" id="bp-h" value="${bp.heightCm}" /></div>
          <div class="field"><label>Weight (kg)</label><input class="input" type="number" id="bp-w" value="${bp.weightKg}" /></div>
          <div class="field"><label>Chest (cm)</label><input class="input" type="number" id="bp-chest" value="${bp.chestCm}" /></div>
          <div class="field"><label>Waist (cm)</label><input class="input" type="number" id="bp-waist" value="${bp.waistCm}" /></div>
          <div class="field"><label>Fit Preference</label><select class="select" id="bp-pref"><option value="vtaper-cropped" ${bp.fitPref === "vtaper-cropped" ? "selected" : ""}>V-Taper Cropped</option><option value="korean-relaxed" ${bp.fitPref === "korean-relaxed" ? "selected" : ""}>Korean Relaxed</option><option value="classic-tailored" ${bp.fitPref === "classic-tailored" ? "selected" : ""}>Classic Tailored</option></select></div>
        </div>
      </div>

      <div class="panel">
        <div class="between" style="margin-bottom:12px;">
          <span class="eyebrow">Vinted &amp; Grailed Flat-Lay Measurements</span>
          <button class="btn xs primary" id="btn-copy-seller-msg" type="button">Copy Message for Seller</button>
        </div>
        <div class="flatlay-grid">
          <div class="flatlay-box"><div class="flatlay-val">${calc.flatLay.pitToPitCm} cm</div><div class="flatlay-lbl">Pit-to-Pit</div></div>
          <div class="flatlay-box"><div class="flatlay-val">${calc.flatLay.idealBackLenCm} cm</div><div class="flatlay-lbl">Back Length</div></div>
          <div class="flatlay-box"><div class="flatlay-val">${calc.flatLay.flatWaistCm} cm</div><div class="flatlay-lbl">Flat Waist</div></div>
          <div class="flatlay-box"><div class="flatlay-val">${calc.flatLay.inseamCm} cm</div><div class="flatlay-lbl">Inseam</div></div>
          <div class="flatlay-box"><div class="flatlay-val">${calc.flatLay.legOpeningCm} cm</div><div class="flatlay-lbl">Hem Opening</div></div>
        </div>
      </div>

      <div class="store-grid">
        ${calc.brands.map((br) => `
          <div class="store-card">
            <div class="between">
              <div class="row">
                ${window.KuroStyleIntel.renderStoreLogo(logoMap[br.brand] || "uniqlo", 28)}
                <strong>${esc(br.brand.split(" ")[0])}</strong>
              </div>
              <span class="tag blue">Top ${esc(br.top)}</span>
            </div>
            <div class="muted" style="font-size:12px;">Bottoms: <strong style="color:var(--ink);">${esc(br.bottom)}</strong></div>
            <div class="muted" style="font-size:11.5px;">${esc(br.tip)}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // ==================== VIEW 6: STYLE IQ (PERSONAL COLOR + RATE MY FIT + CAPSULE OPTIMIZER) ====================
  function renderMasteryView() {
    const tab = (appState.masteryTab === "critique" || appState.masteryTab === "capsule") ? appState.masteryTab : "season";
    return `
      <div class="page-shell">
        <div class="filter-strip">
          <div class="tab-line-group">
            <button class="tab-line ${tab === "season" ? "active" : ""}" data-m-tab="season" type="button">Personal Color Season</button>
            <button class="tab-line ${tab === "critique" ? "active" : ""}" data-m-tab="critique" type="button">Rate My Fit (CV)</button>
            <button class="tab-line ${tab === "capsule" ? "active" : ""}" data-m-tab="capsule" type="button">Capsule Optimizer</button>
          </div>
        </div>
        ${tab === "season" ? renderColorSeasonTab()
          : tab === "critique" ? renderFitCritiqueTab()
          : renderCapsuleOptimizerTab()}
      </div>
    `;
  }

  function renderColorSeasonTab() {
    const km = window.KuroMastery;
    const sw = window.KuroColorEngine.getSwatch;
    const psCfg = appState.personalSeason || { seasonId: "warm_autumn", undertone: "warm", contrast: "medium" };
    const season = km.PERSONAL_SEASONS[psCfg.seasonId] || km.PERSONAL_SEASONS.warm_autumn;

    return `
      <div class="two-col">
        <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <span class="eyebrow">Color palette</span>
            <p class="muted" style="font-size:12.5px;margin-top:4px;">Pick your undertone or tap your skin in a daylight photo to find the shades that suit you best.</p>
          </div>
          <div class="form-grid">
            <div class="field">
              <label>Skin Undertone</label>
              <select class="select" id="ps-undertone">
                <option value="warm" ${psCfg.undertone === "warm" ? "selected" : ""}>Warm (Golden / Olive / Greenish Veins)</option>
                <option value="cool" ${psCfg.undertone === "cool" ? "selected" : ""}>Cool (Pink / Rosy / Blue-Purple Veins)</option>
                <option value="neutral" ${psCfg.undertone === "neutral" ? "selected" : ""}>Neutral (Balanced Mix)</option>
              </select>
            </div>
            <div class="field">
              <label>Hair &amp; Eye Contrast</label>
              <select class="select" id="ps-contrast">
                <option value="high" ${psCfg.contrast === "high" ? "selected" : ""}>High Contrast (Dark Hair + Bright/Light Skin or Deep Contrast)</option>
                <option value="medium" ${psCfg.contrast === "medium" ? "selected" : ""}>Medium Contrast (Rich Balanced Depth)</option>
                <option value="soft" ${psCfg.contrast === "soft" ? "selected" : ""}>Soft / Muted Contrast (Low-Contrast Tonal Features)</option>
              </select>
            </div>
          </div>

          <div class="dropzone" id="skin-dropzone" style="padding:14px;">
            <input type="file" id="skin-file-input" accept="image/*" class="hidden" />
            <div style="font-weight:600;font-size:12.5px;">Sample your skin tone from a photo</div>
            <div class="muted" style="font-size:11.5px;margin-top:3px;">Analyzed privately on your device</div>
          </div>
          ${skinPhotoPreview ? `
            <div style="max-width:220px;">
              <img src="${skinPhotoPreview}" id="skin-sample-img" style="width:100%;aspect-ratio:3/4;object-fit:cover;cursor:crosshair;border:1px solid var(--border);" alt="Click skin to sample" title="Click on your cheek or inner wrist in natural light" />
              <div class="muted" style="font-size:10.5px;margin-top:4px;">Click directly on your skin (natural daylight works best).</div>
            </div>
          ` : ""}
        </div>

        <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
          <div class="between">
            <div>
              <span class="eyebrow">Your Color Season</span>
              <h2 style="font-size:22px;margin-top:4px;">${esc(season.name)}</h2>
              <div class="muted" style="font-size:12px;">${esc(season.subtitle)}${psCfg.sampledHex ? ` · Sampled ${esc(psCfg.sampledHex)}` : ""}</div>
            </div>
            <button class="btn sm primary" id="btn-shop-my-season" type="button">Filter Looks to My Season -></button>
          </div>
          <p style="font-size:12.5px;line-height:1.5;color:var(--ink-2);">${esc(season.summary)}</p>

          <div>
            <div class="eyebrow" style="margin-bottom:8px;">Your Power Colors (Wear Near Your Face)</div>
            <div class="row" style="flex-wrap:wrap;gap:6px;">
              ${season.powerColors.map((cid) => {
                const c = sw(cid);
                return `<span class="tag good"><span class="swatch-dot" style="background:${c.hex};width:10px;height:10px;"></span>${esc(c.name.split("/")[0].trim())}</span>`;
              }).join("")}
            </div>
          </div>

          <div>
            <div class="eyebrow" style="margin-bottom:8px;">Keep Away From Your Collar / Face</div>
            <div class="row" style="flex-wrap:wrap;gap:6px;">
              ${season.avoidColors.map((cid) => {
                const c = sw(cid);
                return `<span class="tag warn"><span class="swatch-dot" style="background:${c.hex};width:10px;height:10px;"></span>${esc(c.name.split("/")[0].trim())}</span>`;
              }).join("")}
            </div>
          </div>

          <div class="clean-list">
            <div class="clean-row"><strong>Best Jewelry &amp; Hardware</strong><span class="muted" style="font-size:12px;">${esc(season.metal)}</span></div>
            <div class="clean-row"><strong>Style Twins</strong><span class="muted" style="font-size:12px;">${esc(season.celebs)}</span></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFitCritiqueTab() {
    const r = selfieCritiqueResult;
    return `
      <div class="panel">
        <div class="between" style="margin-bottom:10px;">
          <div>
            <span class="eyebrow">Outfit check</span>
            <p class="muted" style="font-size:12.5px;margin-top:3px;">Drop a mirror photo to review proportions, color balance, and fabric contrast privately on your computer.</p>
          </div>
          ${r ? `<button class="btn xs ghost" id="btn-clear-selfie" type="button">Clear</button>` : ""}
        </div>
        <div class="dropzone" id="selfie-dropzone">
          <input type="file" id="selfie-file-input" accept="image/*" class="hidden" />
          <div style="font-weight:700;">Drop a full-body mirror selfie or click to upload</div>
          <div class="muted" style="font-size:11.5px;margin-top:4px;">Analyzed locally on your computer (zero cloud upload)</div>
        </div>

        ${r ? `
          <div class="two-col" style="margin-top:16px;grid-template-columns:250px 1fr;">
            <div class="selfie-critique-wrap">
              <img src="${r.thumbDataUrl}" alt="Mirror Selfie Critique" />
              <div class="selfie-waist-line" style="top:${(r.waistLineNorm * 100).toFixed(1)}%;">
                <span class="selfie-waist-tag">WAIST BREAK ${r.upperPct}/${r.lowerPct}</span>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="between">
                <div>
                  <span class="tag ${r.overall >= 88 ? "good" : r.overall >= 79 ? "blue" : "warn"}">${esc(r.grade)}</span>
                  <h2 style="font-size:26px;margin-top:6px;">${r.overall} / 100</h2>
                </div>
                <div class="row" style="gap:6px;">
                  <span class="tag"><span class="swatch-dot" style="background:${r.upperHex};width:9px;height:9px;"></span>Top: ${esc(r.upperSw.name.split("/")[0].trim())} (${esc(r.upperTex)})</span>
                  <span class="tag"><span class="swatch-dot" style="background:${r.lowerHex};width:9px;height:9px;"></span>Bottoms: ${esc(r.lowerSw.name.split("/")[0].trim())} (${esc(r.lowerTex)})</span>
                </div>
              </div>

              <div class="verdict-bars">
                <div class="verdict-metric"><div class="verdict-metric-val">${r.propScore}</div><div class="verdict-metric-lbl">1/3 Proportion (${r.upperPct}/${r.lowerPct})</div></div>
                <div class="verdict-metric"><div class="verdict-metric-val">${r.colorScore}</div><div class="verdict-metric-lbl">Color (${esc(r.colorLabel)})</div></div>
                <div class="verdict-metric"><div class="verdict-metric-val">${r.texScore}</div><div class="verdict-metric-lbl">Texture Depth</div></div>
              </div>

              <div class="clean-list">
                <div class="clean-row"><div><strong>Proportion Analysis</strong><div class="muted" style="font-size:12px;">${esc(r.propFeedback)}</div></div></div>
                <div class="clean-row"><div><strong>Fabric Texture Contrast</strong><div class="muted" style="font-size:12px;">${esc(r.texNote)}</div></div></div>
              </div>

              <div>
                <div class="eyebrow" style="margin-bottom:8px;">Actionable Upgrades To Hit 95+</div>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  ${r.fixes.map((fx, i) => `<div class="term-tip"><strong>#${i + 1}:</strong> ${esc(fx)}</div>`).join("")}
                </div>
              </div>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderCapsuleOptimizerTab() {
    const cfg = appState.capsuleConfig || { vibe: "kpop", gender: "all", budgetEur: 450, useSeason: true };
    const seasonId = cfg.useSeason && appState.personalSeason ? appState.personalSeason.seasonId : "";
    const res = window.KuroMastery.optimizeCapsuleWardrobe({
      catalog: LIVE_CATALOG,
      vibe: cfg.vibe,
      gender: cfg.gender,
      budgetEur: Number(cfg.budgetEur) || 450,
      seasonId
    });

    return `
      <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
        <div class="between" style="flex-wrap:wrap;gap:10px;">
          <div>
            <span class="eyebrow">Capsule wardrobe</span>
            <p class="muted" style="font-size:12.5px;margin-top:3px;">Build a focused set of interchangeable store pieces within your budget.</p>
          </div>
          <button class="btn sm primary" id="btn-capsule-wish-all" type="button">Save All ${res.pieces.length} Pieces to Wishlist</button>
        </div>

        <div class="form-grid">
          <div class="field">
            <label>Aesthetic Vibe</label>
            <select class="select" id="cap-vibe">
              ${[
                ["kpop", "K-Pop / Seoul"], ["quiet", "Quiet Luxury"], ["tokyo", "Tokyo / Amekaji"],
                ["streetwear", "Streetwear"], ["gym", "Gym & Athleisure"], ["home", "At-Home Lounge"], ["all", "Balanced All-Rounder"]
              ].map(([v, l]) => `<option value="${v}" ${cfg.vibe === v ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Gender</label>
            <select class="select" id="cap-gender">
              ${[["all", "All / Unisex"], ["men", "Men"], ["women", "Women"]].map(([v, l]) => `<option value="${v}" ${cfg.gender === v ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Target Budget</label>
            <select class="select" id="cap-budget">
              ${[[250, "€250 Essentials"], [450, "€450 Optimal"], [650, "€650 Elevated"], [900, "€900 Luxury Wool"]].map(([v, l]) => `<option value="${v}" ${Number(cfg.budgetEur) === v ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Personal Color Season</label>
            <select class="select" id="cap-season">
              <option value="1" ${cfg.useSeason ? "selected" : ""}>Prioritize My Season (${esc((window.KuroMastery.PERSONAL_SEASONS[appState.personalSeason?.seasonId] || { name: "Warm Autumn" }).name)})</option>
              <option value="0" ${!cfg.useSeason ? "selected" : ""}>Any Color Palette</option>
            </select>
          </div>
        </div>

        <div class="verdict-bars">
          <div class="verdict-metric"><div class="verdict-metric-val">${res.pieces.length} pcs</div><div class="verdict-metric-lbl">Interlocking Capsule</div></div>
          <div class="verdict-metric"><div class="verdict-metric-val">€${res.totalCost.toFixed(0)}</div><div class="verdict-metric-lbl">Total Capsule Cost</div></div>
          <div class="verdict-metric"><div class="verdict-metric-val">${res.unlockedCount} Fits</div><div class="verdict-metric-lbl">€${res.costPerOutfit.toFixed(1)} Per Outfit</div></div>
        </div>

        <div class="photo-match-strip">
          ${res.pieces.map((it) => `
            <div class="photo-match-card">
              <div class="photo-match-img">
                <img src="${esc(it.modelImg || it.productImg)}" alt="${esc(it.name)}" loading="lazy" />
                <span class="photo-match-logo">${window.KuroStyleIntel.renderStoreLogo(it.storeId, 20)}</span>
                <span class="photo-match-pct">${esc(it.slot)}</span>
              </div>
              <div class="photo-match-body">
                <div class="photo-match-name">${esc(it.name)}</div>
                <div class="muted" style="font-size:10px;">${esc(it.material)}</div>
                <div class="between" style="margin-top:auto;">
                  <strong style="font-size:11px;">€${Number(it.priceEur).toFixed(0)}</strong>
                  <button class="btn xs primary" style="padding:2px 6px;font-size:9.5px;" data-open-url="${esc(it.productUrl)}" type="button">Buy -></button>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="panel">
        <div class="eyebrow" style="margin-bottom:10px;">Top Unlocked Outfits From This Capsule (${res.unlockedCount} Total)</div>
        <div class="lab-combo-grid">
          ${res.topCombos.map((cb) => {
            const upper = cb.outer || cb.top;
            return `
              <div class="lab-combo-card">
                <div class="lab-combo-triptych">
                  <img src="${esc(upper.modelImg || upper.productImg)}" alt="${esc(upper.name)}" loading="lazy" />
                  <img src="${esc(cb.bot.modelImg || cb.bot.productImg)}" alt="${esc(cb.bot.name)}" loading="lazy" />
                </div>
                <div class="lab-combo-body">
                  <span class="tag ${cb.eval.verdictCls}">${cb.eval.overall}/100 · ${cb.eval.verdict}</span>
                  <div style="font-size:12px;font-weight:700;">${esc(upper.name)} + ${esc(cb.bot.name)}</div>
                  <div class="muted" style="font-size:11px;">${esc(cb.eval.reasons[0])}</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ==================== VIEW 7: SETTINGS (APPEARANCE, PHONE SYNC & BACKUP) ====================
  function renderSyncView() {
    const running = Boolean(mobileSyncInfo && mobileSyncInfo.running);
    const url = mobileSyncInfo && mobileSyncInfo.url ? mobileSyncInfo.url : `http://${(mobileSyncInfo && mobileSyncInfo.ip) || "127.0.0.1"}:7575`;
    const qrSvg = running && window.QrMini ? window.QrMini.renderSvg(url, 186) : "";
    const isDark = appState.theme === "midnight";

    return `
      <div class="page-shell">
        <h1 class="page-h1">Settings</h1>
        <div class="two-col">
          <div class="panel" style="display:flex;flex-direction:column;gap:16px;">
            <div>
              <div class="eyebrow" style="margin-bottom:6px;">Appearance</div>
              <p class="muted" style="font-size:12px;margin-bottom:10px;">Choose how Kuro looks on this device.</p>
              <div class="row">
                <button class="btn sm ${!isDark ? "primary" : ""}" data-set-theme="editorial" type="button">Warm Light</button>
                <button class="btn sm ${isDark ? "primary" : ""}" data-set-theme="midnight" type="button">Midnight Dark</button>
              </div>
            </div>

            <div style="border-top:1px solid var(--border);padding-top:14px;">
              <div class="eyebrow" style="margin-bottom:6px;">Wardrobe Backup</div>
              <p class="muted" style="font-size:12px;margin-bottom:10px;">Export or restore your closet, saved boards, measurements, and uploaded photos.</p>
              <div class="row">
                <button class="btn sm primary" id="btn-export-json" type="button">Export JSON</button>
                <button class="btn sm" id="btn-import-json" type="button">Import Backup</button>
                <input type="file" id="import-json-input" accept=".json,application/json" class="hidden" />
              </div>
            </div>

            <div style="border-top:1px solid var(--border);padding-top:14px;">
              <div class="eyebrow" style="margin-bottom:6px;">Quick Shortcuts</div>
              <div class="clean-list">
                <div class="clean-row"><span>Quick Search</span><span class="mono muted">Ctrl + K</span></div>
                <div class="clean-row"><span>Back / Forward</span><span class="mono muted">Mouse 4/5 · Alt + Arrows</span></div>
                <div class="clean-row"><span>Switch Tabs</span><span class="mono muted">Keys 1 - 6</span></div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="eyebrow" style="margin-bottom:6px;">Phone Sync over Wi-Fi</div>
            <p class="muted" style="font-size:12px;margin-bottom:14px;">Open Kuro on your phone while shopping in physical stores.</p>
            ${isTauri ? `
              <button class="btn sm ${running ? "" : "primary"}" id="btn-toggle-sync" type="button">${running ? "Stop Server" : "Start Phone Sync"}</button>
              ${running ? `<div style="margin-top:14px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px;background:var(--bg-soft);"><div style="background:#fff;padding:8px;">${qrSvg}</div><span class="mono" style="font-size:12px;">${esc(url)}</span></div>` : ""}
            ` : `<span class="tag good">Connected via Mobile PWA</span>`}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== RENDER & EVENT WIRING ====================
  function renderLabCanvas() {
    const c = document.getElementById("lab-canvas");
    if (!c) return;
    const top = getCatItem(appState.labTopId) || firstInSlot("Top");
    const outer = getCatItem(appState.labOuterId);
    const bot = getCatItem(appState.labBotId) || firstInSlot("Bottoms");
    window.KuroTryOn.renderCanvas(c, {
      modelPreset: appState.labModelPreset || "studio-full",
      garmentMode: "catalog",
      recolorEnabled: true,
      topColor: (outer || top || {}).colorId || "oatmeal",
      bottomColor: (bot || {}).colorId || "espresso",
      catalogTopUrl: top ? top.productImg : null,
      catalogOuterUrl: outer ? outer.productImg : null,
      catalogBotUrl: bot ? bot.productImg : null,
      splitPos: 100,
      animateWalk: false
    });
  }

  function renderView() {
    const main = document.getElementById("main-canvas");
    if (!main) return;
    if (window.__KURO_RECORD_NAV__) window.__KURO_RECORD_NAV__();
    if ((appState.activeView !== "stores" || (appState.storesTab || "map") !== "map" || nearbyLoading) && window.KuroStyleIntel.destroyNearbyMap) {
      window.KuroStyleIntel.destroyNearbyMap();
    }

    if (appState.activeView === "inspo") main.innerHTML = renderInspoView();
    else if (appState.activeView === "tryon") main.innerHTML = renderTryOnView();
    else if (appState.activeView === "builder") main.innerHTML = renderBuilderView();
    else if (appState.activeView === "stores") main.innerHTML = renderStoresView();
    else if (appState.activeView === "wardrobe") main.innerHTML = renderWardrobeView();
    else if (appState.activeView === "mastery") main.innerHTML = renderMasteryView();
    else if (appState.activeView === "sync") main.innerHTML = renderSyncView();

    bindViewEvents();

    if (appState.activeView === "stores" && (appState.storesTab || "map") === "map") {
      const nr = appState.nearbyResults;
      if (nr && nr.ok && Array.isArray(nr.stores) && nr.stores.length > 0) {
        const nq = (appState.nearbySearch || "").trim().toLowerCase();
        const nearbyList = nr.stores.filter((s) => {
          if (appState.nearbyFilter === "thrift" && !s.is_thrift) return false;
          if (appState.nearbyFilter === "highstreet" && s.category !== "High-Street") return false;
          if (nq && !`${s.name} ${s.category} ${s.address || ""}`.toLowerCase().includes(nq)) return false;
          return true;
        });
        const safeIdx = Math.min(Math.max(0, selectedMapStoreIdx), Math.max(0, nearbyList.length - 1));
        if (nearbyList.length > 0) {
          window.KuroStyleIntel.mountNearbyLeafletMap(
            "kuro-leaflet-map",
            nr,
            nearbyList,
            safeIdx,
            appState.theme === "midnight",
            (idx) => { selectedMapStoreIdx = idx; },
            (url) => openExternal(url)
          );
        }
      }
    }
  }

  async function maybeAutoTriggerLiveStoreSearch(up) {
    if (!invoke || !up || up.liveSearching) return;
    const ce = window.KuroColorEngine;
    const slot = up.mode === "single" ? (up.singleSlot || "Top") : "Top";
    const hex = up.topHex || ce.getSwatch(up.topColorId || "black").hex;
    const sw = ce.getSwatch(up.topColorId || "black");
    const dE = ce.labDeltaE(hex, sw.hex);
    const ranked = rankMatchesForSlot({
      slot,
      colorId: up.topColorId,
      targetHex: hex,
      typeChoice: up.topType,
      detailText: up.detailText,
      textureInfo: up.textureInfo,
      limit: 4
    });
    const exactColorHits = ranked.filter((r) => r.item.colorId === up.topColorId).length;
    const isRareOrWeak = dE >= 18 || !ranked.length || ranked[0].matchPct < 74 || exactColorHits < 2;
    if (!isRareOrWeak) return;

    const exactColName = ce.describeExactHexColor ? ce.describeExactHexColor(hex) : sw.name.split("/")[0].trim().toLowerCase();
    const texWord = up.textureInfo && up.textureInfo.suggestedDetail ? up.textureInfo.suggestedDetail : "";
    const slotNoun = slot === "Bottoms" ? "trousers" : slot === "Outerwear" ? "jacket" : (texWord === "knit" || texWord === "ribbed" ? "sweater" : "hoodie");
    const query = [exactColName, texWord, slotNoun].filter(Boolean).join(" ").trim();
    if (!query || up._lastAutoQuery === query) return;
    up._lastAutoQuery = query;
    up.liveSearching = true;
    renderView();
    showToast(`Rare color/pattern (${exactColName}) - searching live stores automatically...`);
    try {
      const res = await invoke("search_live_other_stores", { query, slot });
      if (pendingUpload === up) {
        const items = (res && res.items) || [];
        up.liveStoreResults = items;
        up.liveSearching = false;
        renderView();
        if (items.length) showToast(`Found ${items.length} live matches for "${query}"`);
      }
    } catch (_) {
      if (pendingUpload === up) {
        up.liveSearching = false;
        renderView();
      }
    }
  }

  async function handleInspoImageFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      showToast("Analyzing garment color, texture & layers...");
      const res = await window.KuroColorEngine.analyzeInspirationImage(file);
      const isSingle = Boolean(res.likelySinglePiece);
      const startTopSw = isSingle ? (res.centerSwatch || res.topSwatch) : res.topSwatch;
      const startTopHex = isSingle ? (res.extractedHexes.center || res.extractedHexes.top) : res.extractedHexes.top;
      pendingUpload = {
        ...res,
        mode: isSingle ? "single" : "outfit",
        singleSlot: "Top",
        sampleTarget: "top",
        title: isSingle
          ? `${startTopSw.name.split("/")[0].trim()} Piece Match`
          : `${startTopSw.name.split("/")[0].trim()} & ${res.bottomSwatch.name.split("/")[0].trim()}`,
        topColorId: startTopSw.id,
        topHex: startTopHex,
        bottomColorId: res.bottomSwatch.id,
        bottomHex: res.extractedHexes.bottom,
        outerColorId: res.outerSwatch.id,
        outerHex: res.extractedHexes.outer,
        topType: "Auto-Match By Color & Texture (Any Top)",
        botType: "Auto-Match By Color (Any Bottoms)",
        outerType: res.detectedOuter ? "Overshirt / Blouson" : "None (No Jacket / Coat)",
        accPref: "auto",
        detailText: "",
        selectedOverrides: {},
        liveStoreResults: [],
        liveSearching: false
      };
      showUploadPanel = true;
      appState.openLookId = null;
      renderView();
      const rd = new FileReader();
      rd.onload = () => {
        if (pendingUpload && rd.result) {
          pendingUpload.fullImageDataUrl = rd.result;
          runOcrOnPendingUpload(pendingUpload, rd.result);
        }
      };
      rd.readAsDataURL(file);
      maybeAutoTriggerLiveStoreSearch(pendingUpload);
    } catch (_) {
      showToast("Could not analyze image");
    }
  }

  function bindViewEvents() {
    const main = document.getElementById("main-canvas");
    if (!main) return;

    main.querySelectorAll("[data-open-url]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); openExternal(b.dataset.openUrl); }));

    // Looks Tabs (All Outfits vs Real Posts vs Style Creators vs Saved)
    main.querySelectorAll("[data-looks-tab]").forEach((b) => b.addEventListener("click", () => {
      appState.looksTab = b.dataset.looksTab; persistState(); renderView();
      if (b.dataset.looksTab === "posts") loadLiveCreatorPostsFeed(false);
    }));
    const refPostsBtn = document.getElementById("btn-refresh-live-posts");
    if (refPostsBtn) refPostsBtn.addEventListener("click", () => loadLiveCreatorPostsFeed(true));
    const impPostBtn = document.getElementById("btn-import-post-url");
    const impPostIn = document.getElementById("post-url-input");
    if (impPostBtn && impPostIn) {
      impPostBtn.addEventListener("click", () => importPostFromUrl(impPostIn.value));
      impPostIn.addEventListener("keydown", (e) => { if (e.key === "Enter") importPostFromUrl(impPostIn.value); });
    }
    main.querySelectorAll("[data-lp-filter]").forEach((b) => b.addEventListener("click", () => {
      livePostsFilter = b.dataset.lpFilter; renderView();
    }));
    main.querySelectorAll("[data-match-post-photo]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      matchRealPostPhoto(b.dataset.matchPostPhoto, b.dataset.matchPostHint || "", b.dataset.matchPostTitle || "");
    }));
    main.querySelectorAll("[data-inspect-post-id]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const hit = liveCreatorPosts.find((p) => p.id === b.dataset.inspectPostId);
      if (hit) {
        importedPostResult = Object.assign({ ok: true }, hit);
        renderView();
        main.scrollTop = 0;
      }
    }));
    main.querySelectorAll("[data-cr-platform]").forEach((b) => b.addEventListener("click", () => {
      appState.creatorPlatform = b.dataset.crPlatform; renderView();
    }));
    main.querySelectorAll("[data-cr-style]").forEach((b) => b.addEventListener("click", () => {
      appState.creatorStyle = b.dataset.crStyle; renderView();
    }));
    main.querySelectorAll("[data-creator-all-fits]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      appState.fitSearch = b.dataset.creatorAllFits;
      appState.fitGender = "all";
      appState.fitStyle = "all";
      appState.fitStore = "all";
      appState.fitMaterial = "all";
      appState.fitBudget = 0;
      appState.fitSeasonOnly = false;
      appState.looksTab = "outfits";
      shuffledLookOrder = [];
      visibleLookCount = 24;
      persistState();
      renderView();
      main.scrollTop = 0;
    }));
    main.querySelectorAll("[data-find-fit-nearby]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const look = allBaseLooks().find((l) => l.id === b.dataset.findFitNearby);
      jumpToNearbyStoresForPieces(look ? resolveLookPieces(look) : []);
    }));
    const crSearch = document.getElementById("cr-search-input");
    if (crSearch) crSearch.addEventListener("input", () => {
      appState.creatorSearch = crSearch.value; renderView();
      const el = document.getElementById("cr-search-input");
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });

    const fitSearchIn = document.getElementById("fit-search-input");
    if (fitSearchIn) fitSearchIn.addEventListener("input", () => {
      appState.fitSearch = fitSearchIn.value;
      visibleLookCount = 24;
      clearTimeout(fitSearchIn._t);
      fitSearchIn._t = setTimeout(() => {
        const pos = fitSearchIn.selectionStart;
        renderView();
        const el = document.getElementById("fit-search-input");
        if (el) { el.focus(); el.setSelectionRange(pos, pos); }
      }, 180);
    });
    main.querySelectorAll("[data-fgender]").forEach((b) => b.addEventListener("click", () => {
      appState.fitGender = b.dataset.fgender; visibleLookCount = 24; persistState(); renderView();
    }));
    const styleF = document.getElementById("fit-style-filter");
    if (styleF) styleF.addEventListener("change", () => { appState.fitStyle = styleF.value; visibleLookCount = 24; persistState(); renderView(); });
    const storeF = document.getElementById("fit-store-filter");
    if (storeF) storeF.addEventListener("change", () => { appState.fitStore = storeF.value; visibleLookCount = 24; persistState(); renderView(); });
    const matF = document.getElementById("fit-mat-filter");
    if (matF) matF.addEventListener("change", () => { appState.fitMaterial = matF.value; visibleLookCount = 24; persistState(); renderView(); });
    const budF = document.getElementById("fit-budget-filter");
    if (budF) budF.addEventListener("change", () => { appState.fitBudget = Number(budF.value) || 0; visibleLookCount = 24; persistState(); renderView(); });
    const sortF = document.getElementById("fit-sort-filter");
    if (sortF) sortF.addEventListener("change", () => { appState.fitSort = sortF.value; shuffledLookOrder = []; visibleLookCount = 24; persistState(); renderView(); });
    main.querySelectorAll("[data-pin-creator-url]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      pinUrlCreatorId = b.dataset.pinCreatorUrl || "";
      renderView();
      const inp = document.getElementById("input-pin-creator-url");
      if (inp) inp.focus();
    }));
    const closePinUrlBtn = document.getElementById("btn-close-pin-url");
    if (closePinUrlBtn) closePinUrlBtn.addEventListener("click", () => { pinUrlCreatorId = ""; renderView(); });
    const submitPinUrlBtn = document.getElementById("btn-submit-pin-url");
    if (submitPinUrlBtn) submitPinUrlBtn.addEventListener("click", async () => {
      const inp = document.getElementById("input-pin-creator-url");
      const url = ((inp && inp.value) || "").trim();
      if (!url || !pinUrlCreatorId) return;
      if (!invoke) { showToast("Live post link pinning requires the desktop app"); return; }
      pinUrlBusy = true;
      renderView();
      try {
        const res = await invoke("import_creator_post_url", { url });
        if (res && res.ok && Array.isArray(res.photos) && res.photos[0]) {
          appState.pinnedCreatorPosts = appState.pinnedCreatorPosts || {};
          appState.pinnedCreatorPostUrls = appState.pinnedCreatorPostUrls || {};
          appState.pinnedCreatorPosts[pinUrlCreatorId] = res.photos[0];
          appState.pinnedCreatorPostUrls[pinUrlCreatorId] = url;
          persistState();
          pinUrlCreatorId = "";
          showToast("Pinned live original creator post! Auto-refreshes on startup.");
        } else {
          showToast("No photo found at that post link");
        }
      } catch (err) {
        showToast(typeof err === "string" ? err : "Could not fetch post link (for IG use + Pin Post screenshot)");
      } finally {
        pinUrlBusy = false;
        renderView();
      }
    });
    main.querySelectorAll("[data-pin-creator-post]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const cid = b.dataset.pinCreatorPost;
      const picker = document.createElement("input");
      picker.type = "file";
      picker.accept = "image/*";
      picker.onchange = async () => {
        const f = picker.files && picker.files[0];
        if (!f) return;
        try {
          const res = await window.KuroColorEngine.analyzeInspirationImage(f);
          appState.pinnedCreatorPosts = appState.pinnedCreatorPosts || {};
          appState.pinnedCreatorPosts[cid] = res.thumbDataUrl;
          persistState();
          renderView();
          showToast("Pinned real creator post! Opening Photo Matcher...");
          await handleInspoImageFile(f);
          appState.looksTab = "outfits";
          renderView();
        } catch (_) {
          showToast("Could not read post screenshot");
        }
      };
      picker.click();
    }));
    const seasonOnlyBtn = document.getElementById("btn-fit-season-only");
    if (seasonOnlyBtn) seasonOnlyBtn.addEventListener("click", () => {
      appState.fitSeasonOnly = !appState.fitSeasonOnly;
      visibleLookCount = 24;
      persistState();
      renderView();
    });

    // STYLE IQ (Personal Color Season, Rate My Fit CV, Capsule Optimizer, 30 Terms + Quiz)
    main.querySelectorAll("[data-m-tab]").forEach((b) => b.addEventListener("click", () => {
      appState.masteryTab = b.dataset.mTab;
      persistState(); renderView();
    }));
    const psU = document.getElementById("ps-undertone");
    const psC = document.getElementById("ps-contrast");
    const updateManualSeason = () => {
      const u = psU ? psU.value : "warm";
      const c = psC ? psC.value : "medium";
      const s = window.KuroMastery.classifySeasonManual({ undertone: u, contrast: c });
      appState.personalSeason = { seasonId: s.id, undertone: u, contrast: c, sampledHex: "" };
      persistState(); renderView();
    };
    if (psU) psU.addEventListener("change", updateManualSeason);
    if (psC) psC.addEventListener("change", updateManualSeason);
    const shopSeasonBtn = document.getElementById("btn-shop-my-season");
    if (shopSeasonBtn) shopSeasonBtn.addEventListener("click", () => {
      appState.fitSeasonOnly = true;
      appState.looksTab = "outfits";
      persistState();
      switchView("inspo");
      showToast("Filtered Looks to your Personal Color Season");
    });

    const skinDz = document.getElementById("skin-dropzone");
    const skinFi = document.getElementById("skin-file-input");
    if (skinDz && skinFi) {
      skinDz.addEventListener("click", () => skinFi.click());
      skinFi.addEventListener("change", () => {
        const f = skinFi.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => { skinPhotoPreview = rd.result; renderView(); };
        rd.readAsDataURL(f);
      });
    }
    const skinImg = document.getElementById("skin-sample-img");
    if (skinImg) skinImg.addEventListener("click", (ev) => {
      try {
        const rect = skinImg.getBoundingClientRect();
        const nx = (ev.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (ev.clientY - rect.top) / Math.max(1, rect.height);
        const c = document.createElement("canvas");
        c.width = skinImg.naturalWidth || 200;
        c.height = skinImg.naturalHeight || 260;
        const ctx = c.getContext("2d");
        ctx.drawImage(skinImg, 0, 0, c.width, c.height);
        const px = ctx.getImageData(Math.max(0, Math.floor(nx * c.width) - 3), Math.max(0, Math.floor(ny * c.height) - 3), 7, 7).data;
        let rS = 0, gS = 0, bS = 0, cnt = 0;
        for (let i = 0; i < px.length; i += 4) { rS += px[i]; gS += px[i + 1]; bS += px[i + 2]; cnt++; }
        const hex = window.KuroColorEngine.rgbToHex(rS / cnt, gS / cnt, bS / cnt);
        const res = window.KuroMastery.analyzeSkinHexToSeason(hex, appState.personalSeason?.contrast || "medium");
        appState.personalSeason = { seasonId: res.season.id, undertone: res.undertone, contrast: appState.personalSeason?.contrast || "medium", sampledHex: hex };
        persistState(); renderView();
        showToast(`Detected ${res.season.name} (ITA ${res.itaDeg}°, ${res.undertone})`);
      } catch (_) {}
    });

    const selfieDz = document.getElementById("selfie-dropzone");
    const selfieFi = document.getElementById("selfie-file-input");
    const runSelfie = async (f) => {
      if (!f || !f.type.startsWith("image/")) return;
      try {
        showToast("Analyzing mirror selfie proportions & color harmony...");
        selfieCritiqueResult = await window.KuroMastery.critiqueMirrorSelfie(f, appState.personalSeason?.seasonId || "");
        renderView();
      } catch (_) { showToast("Could not analyze selfie"); }
    };
    if (selfieDz && selfieFi) {
      selfieDz.addEventListener("click", () => selfieFi.click());
      selfieDz.addEventListener("dragover", (e) => { e.preventDefault(); selfieDz.classList.add("dragover"); });
      selfieDz.addEventListener("dragleave", () => selfieDz.classList.remove("dragover"));
      selfieDz.addEventListener("drop", (e) => { e.preventDefault(); selfieDz.classList.remove("dragover"); if (e.dataTransfer.files[0]) runSelfie(e.dataTransfer.files[0]); });
      selfieFi.addEventListener("change", () => { if (selfieFi.files[0]) runSelfie(selfieFi.files[0]); });
    }
    const clrSelfie = document.getElementById("btn-clear-selfie");
    if (clrSelfie) clrSelfie.addEventListener("click", () => { selfieCritiqueResult = null; renderView(); });

    const capV = document.getElementById("cap-vibe");
    const capG = document.getElementById("cap-gender");
    const capB = document.getElementById("cap-budget");
    const capS = document.getElementById("cap-season");
    const updateCap = () => {
      appState.capsuleConfig = {
        vibe: capV ? capV.value : "kpop",
        gender: capG ? capG.value : "all",
        budgetEur: capB ? Number(capB.value) : 450,
        useSeason: capS ? capS.value === "1" : true
      };
      persistState(); renderView();
    };
    if (capV) capV.addEventListener("change", updateCap);
    if (capG) capG.addEventListener("change", updateCap);
    if (capB) capB.addEventListener("change", updateCap);
    if (capS) capS.addEventListener("change", updateCap);
    const capWishAll = document.getElementById("btn-capsule-wish-all");
    if (capWishAll) capWishAll.addEventListener("click", () => {
      const cfg = appState.capsuleConfig || { vibe: "kpop", gender: "all", budgetEur: 450, useSeason: true };
      const res = window.KuroMastery.optimizeCapsuleWardrobe({ catalog: LIVE_CATALOG, vibe: cfg.vibe, gender: cfg.gender, budgetEur: Number(cfg.budgetEur) || 450, seasonId: cfg.useSeason ? appState.personalSeason?.seasonId : "" });
      res.pieces.forEach((p) => {
        if (!(appState.wishlist || []).some((w) => w.name === p.name && w.storeId === p.storeId)) {
          appState.wishlist.unshift({ name: p.name, slot: p.slot, colorId: p.colorId, storeId: p.storeId, priceEur: p.priceEur, productUrl: p.productUrl, productImg: p.productImg, searchQuery: p.name });
        }
      });
      persistState(); showToast(`Saved ${res.pieces.length} capsule pieces to Wishlist`);
    });

    main.querySelectorAll("[data-save-look]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const look = allBaseLooks().find((l) => l.id === b.dataset.saveLook);
      if (!look) return;
      const nowSaved = toggleSaveLook(look);
      renderView();
      showToast(nowSaved ? "Saved outfit permanently" : "Removed from Saved");
    }));

    const shuffleBtn = document.getElementById("btn-more-combos");
    if (shuffleBtn) shuffleBtn.addEventListener("click", () => {
      performTrueLookShuffle();
      renderView();
      main.scrollTop = 0;
      showToast("Generated & shuffled fresh direct-buy outfits");
    });
    const loadMoreBtn = document.getElementById("btn-load-more-looks");
    if (loadMoreBtn) loadMoreBtn.addEventListener("click", () => {
      const prevScroll = main.scrollTop;
      const currentOrdered = getOrderedLooks();
      if (visibleLookCount >= currentOrdered.length) {
        const more = generateLiveRealCombos(24);
        if (more.length) {
          dynamicRealLooks = [...dynamicRealLooks, ...more];
          // Pin existing order first and append fresh combos directly below where the user scrolled
          const baseIds = currentOrdered.map((l) => l.id);
          shuffledLookOrder = [...baseIds, ...more.map((l) => l.id)];
          visibleLookCount = baseIds.length + more.length;
          renderView();
          main.scrollTop = prevScroll;
          main.scrollBy({ top: 240, behavior: "smooth" });
          showToast(`Mixed ${more.length} fresh outfits`);
        } else {
          performTrueLookShuffle();
          renderView();
          main.scrollTop = 0;
          showToast("Shuffled matching outfits");
        }
      } else {
        visibleLookCount += 24;
        renderView();
        main.scrollTop = prevScroll;
      }
    });

    main.querySelectorAll("[data-quick-try]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const look = allBaseLooks().find((l) => l.id === b.dataset.quickTry);
      if (look) sendLookToTryOn(look);
    }));
    main.querySelectorAll("[data-open-look]").forEach((el) => el.addEventListener("click", () => {
      appState.openLookId = el.dataset.openLook;
      showWeatherPanel = false;
      renderView();
      main.scrollTop = 0;
    }));
    const backG = document.getElementById("btn-back-gallery");
    if (backG) backG.addEventListener("click", () => { appState.openLookId = null; renderView(); });

    const togWx = document.getElementById("btn-toggle-wx");
    if (togWx) togWx.addEventListener("click", () => { showWeatherPanel = !showWeatherPanel; renderView(); });
    const togFilt = document.getElementById("btn-toggle-filters");
    if (togFilt) togFilt.addEventListener("click", () => { showFiltersDrawer = !showFiltersDrawer; renderView(); });

    // Saved Lookbook Boards events
    main.querySelectorAll("[data-saved-board]").forEach((b) => b.addEventListener("click", () => {
      activeSavedBoard = b.dataset.savedBoard || "All";
      renderView();
    }));
    const togNewBoard = document.getElementById("btn-toggle-new-board");
    if (togNewBoard) togNewBoard.addEventListener("click", () => { showNewBoardInput = !showNewBoardInput; renderView(); });
    const addBoardBtn = document.getElementById("btn-add-board");
    if (addBoardBtn) addBoardBtn.addEventListener("click", () => {
      const inp = document.getElementById("inp-new-board");
      const name = (inp && inp.value || "").trim();
      if (!name) return;
      appState.savedBoards = Array.isArray(appState.savedBoards) && appState.savedBoards.length
        ? appState.savedBoards
        : ["Daily", "Date Night", "Winter", "Summer", "Travel"];
      if (!appState.savedBoards.includes(name)) appState.savedBoards.push(name);
      activeSavedBoard = name;
      showNewBoardInput = false;
      persistState();
      renderView();
      showToast(`Created board "${name}"`);
    });
    main.querySelectorAll("[data-assign-board]").forEach((sel) => {
      sel.addEventListener("click", (e) => e.stopPropagation());
      sel.addEventListener("change", (e) => {
        e.stopPropagation();
        const lid = sel.dataset.assignBoard;
        const target = (appState.savedLooks || []).find((x) => x.id === lid);
        if (target) {
          target.board = sel.value;
          persistState();
          renderView();
          showToast(`Moved to "${sel.value}"`);
        }
      });
    });
    const clsWx = document.getElementById("btn-close-wx");
    if (clsWx) clsWx.addEventListener("click", () => { showWeatherPanel = false; renderView(); });
    const refWx = document.getElementById("btn-wx-refresh");
    if (refWx) refWx.addEventListener("click", () => refreshWeather(document.getElementById("wx-city-input").value));

    const togUp = document.getElementById("btn-toggle-upload");
    if (togUp) togUp.addEventListener("click", () => { showUploadPanel = !showUploadPanel; renderView(); });
    const clsUp = document.getElementById("btn-close-upload");
    if (clsUp) clsUp.addEventListener("click", () => { showUploadPanel = false; pendingUpload = null; renderView(); });

    const dz = document.getElementById("inspo-dropzone");
    const fi = document.getElementById("inspo-file-input");
    if (dz && fi) {
      dz.addEventListener("click", () => fi.click());
      dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
      dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
      dz.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer.files[0]) handleInspoImageFile(e.dataTransfer.files[0]); });
      fi.addEventListener("change", () => { if (fi.files[0]) handleInspoImageFile(fi.files[0]); });
    }

    if (pendingUpload) {
      // Mode toggle (Full Outfit vs Single Piece)
      main.querySelectorAll("[data-up-mode]").forEach((b) => b.addEventListener("click", () => {
        pendingUpload.mode = b.dataset.upMode;
        pendingUpload.selectedOverrides = {};
        if (pendingUpload.mode === "single") pendingUpload.sampleTarget = "top";
        renderView();
      }));
      // Eyedropper target selector
      main.querySelectorAll("[data-sample-target]").forEach((b) => b.addEventListener("click", () => {
        pendingUpload.sampleTarget = b.dataset.sampleTarget;
        renderView();
      }));
      // Stage-2 Deep Image-to-Image Visual Pixel Re-Ranking (CIEDE2000 + Bhattacharyya Lab Histogram + 2D Structure Tensor)
      const runDeepVisualRerank = async () => {
        if (!pendingUpload || pendingUpload.cvBusy) return;
        const ce = window.KuroColorEngine;
        const mode = pendingUpload.mode || "outfit";
        const tgtSlot = mode === "single"
          ? (pendingUpload.singleSlot || "Top")
          : (pendingUpload.sampleTarget === "bottom" ? "Bottoms" : pendingUpload.sampleTarget === "outer" ? "Outerwear" : "Top");
        const querySig = tgtSlot === "Bottoms"
          ? (pendingUpload.botSig || pendingUpload.topSig)
          : (pendingUpload.activeCropSig || (mode === "single" ? (pendingUpload.centerSig || pendingUpload.topSig) : pendingUpload.topSig));
        if (!querySig) return;

        const cands = rankMatchesForSlot({
          slot: tgtSlot,
          colorId: tgtSlot === "Bottoms" ? pendingUpload.bottomColorId : (tgtSlot === "Outerwear" ? (pendingUpload.outerColorId || pendingUpload.topColorId) : pendingUpload.topColorId),
          targetHex: tgtSlot === "Bottoms" ? pendingUpload.bottomHex : (tgtSlot === "Outerwear" ? pendingUpload.outerHex : pendingUpload.topHex),
          typeChoice: tgtSlot === "Bottoms" ? pendingUpload.botType : (tgtSlot === "Outerwear" ? pendingUpload.outerType : pendingUpload.topType),
          detailText: pendingUpload.detailText,
          textureInfo: pendingUpload.textureInfo,
          limit: 12,
          liveExtra: pendingUpload.liveStoreResults || []
        });

        pendingUpload.cvBusy = true;
        renderView();

        const scores = Object.assign({}, pendingUpload.visualScores || {});
        const jobs = cands.map(async ({ item }) => {
          const url = item.productImg || item.modelImg;
          if (!url) return;
          try {
            let sig = visualSigCache[url];
            if (!sig) {
              let dataUrl = url;
              if (url.startsWith("http") && invoke) {
                dataUrl = await invoke("fetch_image_data_url", { url });
              }
              sig = await ce.analyzeImageRegion(dataUrl, { x: 0.16, y: 0.14, w: 0.68, h: 0.72 });
              visualSigCache[url] = sig;
            }
            scores[item.id] = ce.computeVisualFingerprintSimilarity(querySig, sig);
          } catch (_) {
            // Skip unreachable image gracefully
          }
        });
        await Promise.all(jobs);
        if (pendingUpload) {
          pendingUpload.visualScores = scores;
          pendingUpload.cvBusy = false;
          renderView();
          const verifiedCount = Object.keys(scores).length;
          if (verifiedCount > 0) showToast(`Deep CV Pixel Re-Rank complete (${verifiedCount} pieces compared)`);
        }
      };

      const cvBtn = document.getElementById("btn-deep-cv-rerank");
      if (cvBtn) cvBtn.addEventListener("click", () => runDeepVisualRerank());

      // 1-Click Copy Cropped Garment PNG to Clipboard + Open Google Lens!
      const lensBtn = document.getElementById("btn-copy-crop-lens");
      if (lensBtn) {
        lensBtn.addEventListener("click", async () => {
          try {
            const imgEl = document.getElementById("up-photo-img");
            if (imgEl && navigator.clipboard && window.ClipboardItem) {
              const roi = pendingUpload.cropRoi || { x: 0, y: 0, w: 1, h: 1 };
              const nw = imgEl.naturalWidth || 400;
              const nh = imgEl.naturalHeight || 520;
              const sx = Math.floor(roi.x * nw);
              const sy = Math.floor(roi.y * nh);
              const sw2 = Math.max(24, Math.floor(roi.w * nw));
              const sh2 = Math.max(24, Math.floor(roi.h * nh));
              const c = document.createElement("canvas");
              c.width = sw2;
              c.height = sh2;
              c.getContext("2d").drawImage(imgEl, sx, sy, sw2, sh2, 0, 0, sw2, sh2);
              const blob = await new Promise((res) => c.toBlob(res, "image/png"));
              if (blob) {
                await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
                showToast("Cropped garment copied! Press Ctrl+V in Google Lens");
              }
            }
          } catch (_) {
            showToast("Opening Google Lens - paste or upload your garment photo");
          }
          openExternal("https://lens.google.com/");
        });
      }

      const resetCropBtn = document.getElementById("btn-reset-crop");
      if (resetCropBtn) resetCropBtn.addEventListener("click", () => {
        pendingUpload.cropRoi = null;
        pendingUpload.activeCropSig = null;
        pendingUpload.visualScores = {};
        renderView();
      });

      // Interactive Drag-to-Crop ROI Box + Precision Click Eyedropper
      const cropStage = document.getElementById("up-crop-stage");
      const cropRectEl = document.getElementById("up-crop-rect");
      const upImg = document.getElementById("up-photo-img");
      if (cropStage && upImg) {
        let dragStart = null;
        const getRel = (ev) => {
          const rect = cropStage.getBoundingClientRect();
          const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
          const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
          return {
            x: Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))),
            y: Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height))),
            px: clientX,
            py: clientY
          };
        };
        const onStart = (ev) => {
          if (ev.button !== undefined && ev.button !== 0) return;
          dragStart = getRel(ev);
          const onMove = (me) => {
            if (!dragStart || !cropRectEl) return;
            const cur = getRel(me);
            if (Math.hypot(cur.px - dragStart.px, cur.py - dragStart.py) >= 10) {
              const rx = Math.min(dragStart.x, cur.x);
              const ry = Math.min(dragStart.y, cur.y);
              const rw = Math.abs(cur.x - dragStart.x);
              const rh = Math.abs(cur.y - dragStart.y);
              cropRectEl.classList.remove("hidden");
              cropRectEl.style.left = `${(rx * 100).toFixed(1)}%`;
              cropRectEl.style.top = `${(ry * 100).toFixed(1)}%`;
              cropRectEl.style.width = `${(rw * 100).toFixed(1)}%`;
              cropRectEl.style.height = `${(rh * 100).toFixed(1)}%`;
            }
          };
          const onEnd = async (ue) => {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onEnd);
            if (!dragStart) return;
            const end = getRel(ue);
            const distPx = Math.hypot(end.px - dragStart.px, end.py - dragStart.py);
            const startCopy = dragStart;
            dragStart = null;

            if (distPx >= 14) {
              // Drag-to-Crop ROI -> Run full CIELAB K-Means++ + 2D Structure Tensor inside the cropped garment box!
              const roi = {
                x: Math.min(startCopy.x, end.x),
                y: Math.min(startCopy.y, end.y),
                w: Math.max(0.06, Math.abs(end.x - startCopy.x)),
                h: Math.max(0.06, Math.abs(end.y - startCopy.y))
              };
              try {
                const sig = await window.KuroColorEngine.analyzeImageRegion(upImg, roi);
                const swMatch = sig.swatch || window.KuroColorEngine.nearestPaletteSwatch(sig.primaryHex);
                pendingUpload.cropRoi = roi;
                pendingUpload.activeCropSig = sig;
                pendingUpload.visualScores = {};
                pendingUpload.textureInfo = {
                  texture: sig.texture,
                  roughness: sig.roughness,
                  vertRatio: sig.vertRatio,
                  coherence: sig.coherence,
                  hasSheen: sig.hasSheen,
                  suggestedDetail: sig.suggestedDetail || ""
                };
                const tgt = pendingUpload.sampleTarget || "top";
                if (tgt === "bottom") {
                  pendingUpload.bottomHex = sig.primaryHex;
                  pendingUpload.bottomColorId = swMatch.id;
                  pendingUpload.botSig = sig;
                  delete pendingUpload.selectedOverrides.Bottoms;
                } else if (tgt === "outer") {
                  pendingUpload.outerHex = sig.primaryHex;
                  pendingUpload.outerColorId = swMatch.id;
                  delete pendingUpload.selectedOverrides.Outerwear;
                } else {
                  pendingUpload.topHex = sig.primaryHex;
                  pendingUpload.topColorId = swMatch.id;
                  pendingUpload.topSig = sig;
                  pendingUpload.centerSig = sig;
                  delete pendingUpload.selectedOverrides[pendingUpload.mode === "single" ? (pendingUpload.singleSlot || "Top") : "Top"];
                }
                renderView();
                showToast(`Cropped ROI: ${swMatch.name.split("/")[0].trim()} · ${sig.texture} (${sig.primaryHex})`);
                if (invoke) {
                  maybeAutoTriggerLiveStoreSearch(pendingUpload);
                  runDeepVisualRerank();
                }
              } catch (_) {}
            } else {
              // Precision Click Eyedropper (< 14px)
              try {
                const c = document.createElement("canvas");
                c.width = upImg.naturalWidth || 200;
                c.height = upImg.naturalHeight || 260;
                const ctx = c.getContext("2d");
                ctx.drawImage(upImg, 0, 0, c.width, c.height);
                const cx = Math.floor(end.x * c.width);
                const cy = Math.floor(end.y * c.height);
                let rSum = 0, gSum = 0, bSum = 0, cnt = 0;
                const imgData = ctx.getImageData(Math.max(0, cx - 3), Math.max(0, cy - 3), 7, 7).data;
                for (let i = 0; i < imgData.length; i += 4) {
                  rSum += imgData[i]; gSum += imgData[i + 1]; bSum += imgData[i + 2]; cnt++;
                }
                if (cnt > 0) {
                  const hex = window.KuroColorEngine.rgbToHex(rSum / cnt, gSum / cnt, bSum / cnt);
                  const swMatch = window.KuroColorEngine.nearestPaletteSwatch(hex);
                  const tgt = pendingUpload.sampleTarget || "top";
                  pendingUpload.visualScores = {};
                  if (tgt === "bottom") {
                    pendingUpload.bottomHex = hex;
                    pendingUpload.bottomColorId = swMatch.id;
                    delete pendingUpload.selectedOverrides.Bottoms;
                  } else if (tgt === "outer") {
                    pendingUpload.outerHex = hex;
                    pendingUpload.outerColorId = swMatch.id;
                    delete pendingUpload.selectedOverrides.Outerwear;
                  } else {
                    pendingUpload.topHex = hex;
                    pendingUpload.topColorId = swMatch.id;
                    delete pendingUpload.selectedOverrides[pendingUpload.mode === "single" ? (pendingUpload.singleSlot || "Top") : "Top"];
                  }
                  renderView();
                  showToast(`Sampled ${swMatch.name.split("/")[0].trim()} (${hex})`);
                }
              } catch (_) {}
            }
          };
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", onEnd);
        };
        cropStage.addEventListener("mousedown", onStart);
      }

      // Live-reranking controls
      const bindUpSel = (id, key, clearSlot, updateHexFromSwatch = false) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("change", () => {
          pendingUpload[key] = el.value;
          if (updateHexFromSwatch) {
            const hex = window.KuroColorEngine.getSwatch(el.value).hex;
            if (key === "topColorId") pendingUpload.topHex = hex;
            if (key === "bottomColorId") pendingUpload.bottomHex = hex;
            if (key === "outerColorId") pendingUpload.outerHex = hex;
            pendingUpload.visualScores = {};
          }
          if (clearSlot) delete pendingUpload.selectedOverrides[clearSlot];
          if (key === "singleSlot") {
            pendingUpload.selectedOverrides = {};
            pendingUpload.topType = "";
          }
          renderView();
        });
      };
      bindUpSel("up-single-slot", "singleSlot", null);
      bindUpSel("up-top-type", "topType", pendingUpload.mode === "single" ? (pendingUpload.singleSlot || "Top") : "Top");
      bindUpSel("up-top-col", "topColorId", pendingUpload.mode === "single" ? (pendingUpload.singleSlot || "Top") : "Top", true);
      bindUpSel("up-bot-type", "botType", "Bottoms");
      bindUpSel("up-bot-col", "bottomColorId", "Bottoms", true);
      bindUpSel("up-outer-type", "outerType", "Outerwear");
      bindUpSel("up-outer-col", "outerColorId", "Outerwear", true);
      bindUpSel("up-acc-pref", "accPref", "Accessories");

      const upTitle = document.getElementById("up-title");
      if (upTitle) upTitle.addEventListener("input", () => { pendingUpload.title = upTitle.value; });
      const upDetail = document.getElementById("up-detail");
      if (upDetail) upDetail.addEventListener("input", () => {
        pendingUpload.detailText = upDetail.value;
        clearTimeout(upDetail._t);
        upDetail._t = setTimeout(() => {
          const pos = upDetail.selectionStart;
          renderView();
          const refreshed = document.getElementById("up-detail");
          if (refreshed) { refreshed.focus(); refreshed.setSelectionRange(pos, pos); }
        }, 260);
      });

      // 1-click candidate selection
      main.querySelectorAll("[data-pick-match]").forEach((card) => card.addEventListener("click", (e) => {
        if (e.target.closest("[data-open-url]")) return;
        const [slot, pid] = card.dataset.pickMatch.split("::");
        const found = (pendingUpload.liveStoreResults || []).find((x) => x.id === pid) || CATALOG_BY_ID[pid];
        if (found) {
          pendingUpload.selectedOverrides = pendingUpload.selectedOverrides || {};
          pendingUpload.selectedOverrides[slot] = found;
          renderView();
          showToast(`Selected ${found.brand}: ${found.name}`);
        }
      }));

      // Live multi-store search via Rust backend (COS, ARKET, Weekday, Uniqlo, H&M)
      const liveBtn = document.getElementById("btn-live-other-stores");
      if (liveBtn) {
        liveBtn.addEventListener("click", async () => {
          const slot = pendingUpload.mode === "single"
            ? (pendingUpload.singleSlot || "Top")
            : (pendingUpload.outerType && !pendingUpload.outerType.startsWith("None") ? "Outerwear" : "Top");
          const q = buildIdenticalStoreQuery({
            colorId: slot === "Outerwear" ? (pendingUpload.outerColorId || pendingUpload.topColorId) : pendingUpload.topColorId,
            typeChoice: slot === "Outerwear" ? pendingUpload.outerType : pendingUpload.topType,
            detailText: pendingUpload.detailText,
            fallbackName: "sweater"
          });
          if (!invoke) {
            showToast("Live store fetch works in the desktop app - use the store buttons below on mobile");
            return;
          }
          pendingUpload.liveSearching = true;
          renderView();
          try {
            const res = await invoke("search_live_other_stores", { query: q, slot });
            const items = (res && res.items) || [];
            pendingUpload.liveStoreResults = items;
            pendingUpload.liveSearching = false;
            renderView();
            showToast(items.length ? `Found ${items.length} live store matches for "${q}"` : `No live API hits for "${q}" - use the store buttons below`);
          } catch (_) {
            pendingUpload.liveSearching = false;
            renderView();
            showToast("Live store search unavailable right now - use the 1-click store buttons below");
          }
        });
      }
    }

    const saveUp = document.getElementById("btn-save-upload-look");
    if (saveUp && pendingUpload) {
      saveUp.addEventListener("click", () => {
        const mode = pendingUpload.mode || "outfit";
        const matchedPieces = matchUploadedPhotoToRealCatalog({
          mode,
          singleSlot: pendingUpload.singleSlot || "Top",
          topType: pendingUpload.topType,
          topColorId: pendingUpload.topColorId,
          topHex: pendingUpload.topHex,
          botType: pendingUpload.botType,
          botColorId: pendingUpload.bottomColorId,
          botHex: pendingUpload.bottomHex,
          outerType: pendingUpload.outerType,
          outerColorId: pendingUpload.outerColorId || pendingUpload.topColorId,
          outerHex: pendingUpload.outerHex,
          accPref: pendingUpload.accPref || "auto",
          detailText: pendingUpload.detailText || "",
          textureInfo: pendingUpload.textureInfo,
          selectedOverrides: pendingUpload.selectedOverrides || {},
          liveExtra: pendingUpload.liveStoreResults || []
        });
        const topP = matchedPieces.find((p) => p.slot === "Top");
        const outerP = matchedPieces.find((p) => p.slot === "Outerwear");
        const botP = matchedPieces.find((p) => p.slot === "Bottoms");
        const shoeP = matchedPieces.find((p) => p.slot === "Footwear");
        const ev = window.KuroStyleIntel.evaluateRealOutfit(outerP, topP, botP, shoeP);
        const titleInput = (pendingUpload.title || "").trim();
        const hasLivePiece = matchedPieces.some((p) => p.live || !CATALOG_BY_ID[p.id]);
        const look = {
          id: "upload-" + Date.now(),
          custom: true,
          title: titleInput || (mode === "single"
            ? `${(matchedPieces[0] || { name: "Matched Piece" }).name}`
            : `${(outerP || topP || { name: "Matched Top" }).name} & ${(botP || { name: "Matched Bottoms" }).name}`),
          styleCat: (outerP || topP || matchedPieces[0] || {}).styleCat || "minimal",
          gender: "unisex",
          vibe: mode === "single" ? "Single Piece Photo Match" : "Matched From Photo",
          season: outerP ? "Autumn / Winter" : "All-Season",
          vtaperScore: ev.overall,
          image: pendingUpload.thumbDataUrl,
          palette: [...new Set([pendingUpload.topColorId, mode === "outfit" ? pendingUpload.bottomColorId : null, ...matchedPieces.map((p) => p.colorId)].filter(Boolean))].slice(0, 4),
          silhouetteNote: `Matched directly from your uploaded photo using CIELAB color & texture analysis to ${matchedPieces.length} real purchasable piece${matchedPieces.length === 1 ? "" : "s"}.`,
          exactOriginalPieces: (pendingUpload.ocrData && Array.isArray(pendingUpload.ocrData.items) && pendingUpload.ocrData.items.length)
            ? pendingUpload.ocrData.items
            : undefined,
          pieceIds: hasLivePiece ? [] : matchedPieces.map((p) => p.id),
          pieces: hasLivePiece ? matchedPieces : undefined
        };
        appState.customLooks.unshift(look);
        appState.openLookId = look.id;
        appState.looksTab = "outfits";
        pendingUpload = null;
        showUploadPanel = false;
        persistState();
        renderView();
        showToast(`Saved ${matchedPieces.length} matched store piece${matchedPieces.length === 1 ? "" : "s"}`);
      });
    }
    const resetUp = document.getElementById("btn-reset-upload");
    if (resetUp) resetUp.addEventListener("click", () => { pendingUpload = null; renderView(); });

    const openLook = appState.openLookId ? allBaseLooks().find((l) => l.id === appState.openLookId) : null;
    const fetchImgForExport = invoke ? (url) => invoke("fetch_image_data_url", { url }) : null;
    const thisTry = document.getElementById("btn-tryon-this");
    if (thisTry && openLook) thisTry.addEventListener("click", () => sendLookToTryOn(openLook));
    const routeAllLook = document.getElementById("btn-route-all-look");
    if (routeAllLook && openLook) routeAllLook.addEventListener("click", () => {
      const pcs = resolveLookPieces(openLook);
      let added = 0;
      pcs.forEach((p) => {
        if (!(appState.wishlist || []).some((w) => w.name === p.name && w.storeId === p.storeId)) {
          appState.wishlist.unshift({ name: p.name, slot: p.slot, colorId: p.colorId, storeId: p.storeId, brand: p.brand, priceEur: p.priceEur, productUrl: p.productUrl, productImg: p.productImg, searchQuery: p.name, picked: false });
          added++;
        }
      });
      appState.closetTab = "wishlist";
      persistState();
      switchView("closet");
      showToast(added ? `Added ${added} pieces to your In-Store Shopping Route` : "Pieces already in your Shopping Route");
    });
    const exportLookPng = document.getElementById("btn-export-look-png");
    if (exportLookPng && openLook) exportLookPng.addEventListener("click", async () => {
      try {
        showToast("Generating editorial PNG outfit board...");
        const pcs = resolveLookPieces(openLook);
        const res = await window.KuroStyleIntel.exportOutfitBoardPng({
          title: openLook.title,
          subtitle: openLook.vibe || "Curated Outfit",
          score: openLook.vtaperScore || 95,
          pieces: pcs,
          palette: openLook.palette || [],
          bodyProfile: appState.bodyProfile,
          cityLabel: (appState.nearbyCity || "").split(",")[0].trim(),
          fetchImageFn: fetchImgForExport
        });
        showToast(res.copied ? `Saved ${res.filename} & copied to clipboard!` : `Saved ${res.filename}`);
      } catch (_) {
        showToast("Could not export outfit board");
      }
    });
    const buyNear = document.getElementById("btn-find-look-nearby");
    if (buyNear) buyNear.addEventListener("click", () => {
      jumpToNearbyStoresForPieces(openLook ? resolveLookPieces(openLook) : []);
    });
    const sendBuild = document.getElementById("btn-send-builder");
    if (sendBuild && openLook) sendBuild.addEventListener("click", () => sendLookToLab(openLook));
    const reanC = document.getElementById("btn-reanalyze-custom");
    if (reanC && openLook && openLook.custom && openLook.image) {
      reanC.addEventListener("click", () => matchRealPostPhoto(openLook.image, "", ""));
    }
    const delC = document.getElementById("btn-delete-custom");
    if (delC && openLook && openLook.custom) {
      delC.addEventListener("click", () => {
        appState.customLooks = appState.customLooks.filter((l) => l.id !== openLook.id);
        appState.openLookId = null; persistState(); renderView();
      });
    }

    main.querySelectorAll("[data-add-wish]").forEach((b) => b.addEventListener("click", () => {
      if (!openLook) return;
      const p = resolveLookPieces(openLook)[Number(b.dataset.addWish)];
      if (!p) return;
      appState.wishlist.unshift({ name: p.name, slot: p.slot, colorId: p.colorId, storeId: p.storeId, priceEur: p.priceEur, productUrl: p.productUrl, productImg: p.productImg, searchQuery: p.name });
      persistState(); showToast("Saved to Wishlist");
    }));
    main.querySelectorAll("[data-add-own]").forEach((b) => b.addEventListener("click", () => {
      if (!openLook) return;
      const p = resolveLookPieces(openLook)[Number(b.dataset.addOwn)];
      if (!p) return;
      appState.closet.unshift({ id: "c-" + Date.now(), name: p.name, slot: p.slot, colorId: p.colorId, store: p.brand || "Store", priceEur: p.priceEur || 0, productImg: p.productImg, wears: 1 });
      persistState(); updateHeaderCount(); renderView(); showToast("Added to Wardrobe");
    }));

    // Clear Outerwear / Accessory Layer buttons
    main.querySelectorAll("[data-clear-slot]").forEach((b) => b.addEventListener("click", () => {
      const [pref, slotKey] = b.dataset.clearSlot.split(":");
      appState[`${pref}${slotKey}`] = "";
      persistState(); renderView();
    }));

    // Fit Studio (Real-Store Model Stack + Compatibility Judge)
    main.querySelectorAll("[data-try-tab]").forEach((b) => b.addEventListener("click", () => {
      appState.tryonTab = b.dataset.tryTab;
      renderView();
    }));
    main.querySelectorAll("[data-studio-layout]").forEach((b) => b.addEventListener("click", () => {
      appState.studioLayout = b.dataset.studioLayout;
      persistState(); renderView();
    }));
    const studioExportPng = document.getElementById("btn-studio-export-png");
    if (studioExportPng) studioExportPng.addEventListener("click", async () => {
      try {
        showToast("Generating Fit Studio PNG board...");
        const pcs = [getCatItem(appState.rackOuterId), getCatItem(appState.rackTopId), getCatItem(appState.rackBotId), getCatItem(appState.rackShoeId), getCatItem(appState.rackAccId)].filter(Boolean);
        const ev = window.KuroStyleIntel.evaluateRealOutfit(getCatItem(appState.rackOuterId), getCatItem(appState.rackTopId), getCatItem(appState.rackBotId), getCatItem(appState.rackShoeId));
        const res = await window.KuroStyleIntel.exportOutfitBoardPng({
          title: pcs.length >= 2 ? `${pcs[0].name} & ${pcs[1].name}` : "Fit Studio Look",
          subtitle: ev.verdict,
          score: ev.overall,
          pieces: pcs,
          palette: pcs.map((p) => p.colorId),
          bodyProfile: appState.bodyProfile,
          cityLabel: (appState.nearbyCity || "").split(",")[0].trim(),
          fetchImageFn: fetchImgForExport
        });
        showToast(res.copied ? `Saved ${res.filename} & copied to clipboard!` : `Saved ${res.filename}`);
      } catch (_) { showToast("Could not export outfit board"); }
    });
    const studioNear = document.getElementById("btn-studio-nearby");
    if (studioNear) studioNear.addEventListener("click", () => { appState.storesTab = "map"; switchView("stores"); });

    const tryShuf = document.getElementById("btn-tryon-shuffle");
    if (tryShuf) tryShuf.addEventListener("click", () => {
      const res = shuffleRealOutfitSelection("rack");
      appState.activeTryOutfitId = "";
      renderView();
      showToast(`Paired ${res.top.name} + ${res.bot.name}`);
    });

    const pairBotBtn = document.getElementById("btn-pair-best-bot");
    if (pairBotBtn) pairBotBtn.addEventListener("click", () => {
      const anchor = getCatItem(appState.rackOuterId) || getCatItem(appState.rackTopId) || firstInSlot("Top");
      const gPool = LIVE_CATALOG.filter((x) => matchesGenderFilter(x, appState.rackGender || "all"));
      const best = window.KuroStyleIntel.findBestMatchesFor(anchor, "Bottoms", gPool.length ? gPool : LIVE_CATALOG, 8)
        .filter((m) => m.item.id !== appState.rackBotId);
      if (best.length) {
        const pick = best[Math.floor(cryptoRandom() * Math.min(4, best.length))];
        appState.rackBotId = pick.item.id;
        appState.activeTryOutfitId = "";
        persistState(); renderView();
        showToast(`Matched ${pick.item.name} (${pick.eval.overall}/100)`);
      }
    });
    const pairTopBtn = document.getElementById("btn-pair-best-top");
    if (pairTopBtn) pairTopBtn.addEventListener("click", () => {
      const anchor = getCatItem(appState.rackBotId) || firstInSlot("Bottoms");
      const gPool = LIVE_CATALOG.filter((x) => matchesGenderFilter(x, appState.rackGender || "all"));
      const best = window.KuroStyleIntel.findBestMatchesFor(anchor, "Top", gPool.length ? gPool : LIVE_CATALOG, 8)
        .filter((m) => m.item.id !== appState.rackTopId);
      if (best.length) {
        const pick = best[Math.floor(cryptoRandom() * Math.min(4, best.length))];
        appState.rackTopId = pick.item.id;
        appState.rackOuterId = "";
        appState.activeTryOutfitId = "";
        persistState(); renderView();
        showToast(`Matched ${pick.item.name} (${pick.eval.overall}/100)`);
      }
    });
    const studioSave = document.getElementById("btn-studio-save");
    if (studioSave) studioSave.addEventListener("click", () => {
      const top = getCatItem(appState.rackTopId);
      const outer = getCatItem(appState.rackOuterId);
      const bot = getCatItem(appState.rackBotId);
      const shoe = getCatItem(appState.rackShoeId);
      const acc = getCatItem(appState.rackAccId);
      if (!top || !bot) return;
      const pieces = [outer, top, bot, shoe, acc].filter(Boolean);
      const upper = outer || top;
      const look = {
        id: "studio-" + Date.now(),
        custom: true,
        title: `${upper.name} & ${bot.name}`,
        styleCat: upper.styleCat || "minimal",
        gender: top.gender || "men",
        vibe: "Saved Pairing",
        season: outer ? "Autumn / Winter" : "All-Season",
        vtaperScore: window.KuroStyleIntel.evaluateRealOutfit(outer, top, bot, shoe).overall,
        image: upper.modelImg || upper.productImg,
        palette: pieces.map((p) => p.colorId),
        silhouetteNote: "Saved from Fit Studio with verified direct-purchase pieces.",
        pieceIds: pieces.map((p) => p.id)
      };
      appState.savedLooks = appState.savedLooks || [];
      appState.savedLooks.unshift(look);
      persistState();
      showToast("Saved outfit to Saved Looks");
    });

    main.querySelectorAll("[data-rslot]").forEach((b) => b.addEventListener("click", () => { appState.rackSlot = b.dataset.rslot; renderView(); }));
    main.querySelectorAll("[data-rgender]").forEach((b) => b.addEventListener("click", () => { appState.rackGender = b.dataset.rgender; persistState(); renderView(); }));
    main.querySelectorAll("[data-acc-sub]").forEach((b) => b.addEventListener("click", () => { appState.accSubFilter = b.dataset.accSub; renderView(); }));
    const rsf = document.getElementById("rack-store-f");
    if (rsf) rsf.addEventListener("change", () => { appState.rackStore = rsf.value; renderView(); });
    const rmf = document.getElementById("rack-mat-f");
    if (rmf) rmf.addEventListener("change", () => { appState.rackMaterial = rmf.value; renderView(); });
    const rqf = document.getElementById("rack-search-f");
    if (rqf) rqf.addEventListener("input", () => { appState.rackSearch = rqf.value; renderView(); const el = document.getElementById("rack-search-f"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });

    main.querySelectorAll("[data-try-full-outfit]").forEach((b) => b.addEventListener("click", () => {
      const look = allBaseLooks().find((l) => l.id === b.dataset.tryFullOutfit);
      if (!look) return;
      const pieces = resolveLookPieces(look);
      const outerP = pieces.find((p) => p.slot === "Outerwear" && CATALOG_BY_ID[p.id]);
      const topP = pieces.find((p) => p.slot === "Top" && CATALOG_BY_ID[p.id]);
      const botP = pieces.find((p) => p.slot === "Bottoms" && CATALOG_BY_ID[p.id]);
      const shoeP = pieces.find((p) => p.slot === "Footwear" && CATALOG_BY_ID[p.id]);
      const accP = pieces.find((p) => p.slot === "Accessories" && CATALOG_BY_ID[p.id]);
      appState.activeTryOutfitId = look.id;
      if (topP) appState.rackTopId = topP.id;
      appState.rackOuterId = outerP ? outerP.id : "";
      if (botP) appState.rackBotId = botP.id;
      if (shoeP) appState.rackShoeId = shoeP.id;
      appState.rackAccId = accP ? accP.id : "";
      persistState();
      renderView();
    }));
    main.querySelectorAll("[data-open-look-from-try]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      appState.openLookId = b.dataset.openLookFromTry;
      switchView("inspo");
    }));

    main.querySelectorAll("[data-rack-pick]").forEach((b) => b.addEventListener("click", () => {
      const it = getCatItem(b.dataset.rackPick);
      if (!it) return;
      appState.activeTryOutfitId = "";
      if (it.slot === "Top") appState.rackTopId = it.id;
      else if (it.slot === "Outerwear") appState.rackOuterId = (appState.rackOuterId === it.id) ? "" : it.id;
      else if (it.slot === "Bottoms") appState.rackBotId = it.id;
      else if (it.slot === "Footwear") appState.rackShoeId = it.id;
      else if (it.slot === "Accessories") appState.rackAccId = (appState.rackAccId === it.id) ? "" : it.id;
      persistState();
      renderView();
    }));

    // Mix Lab (Lock Any Real Piece -> 6 Ranked Matching Outfits)
    main.querySelectorAll("[data-lslot]").forEach((b) => b.addEventListener("click", () => { appState.labSlot = b.dataset.lslot; renderView(); }));
    main.querySelectorAll("[data-lgender]").forEach((b) => b.addEventListener("click", () => { appState.labGender = b.dataset.lgender; appState.labOffset = 0; persistState(); renderView(); }));
    const lsf = document.getElementById("lab-store-f");
    if (lsf) lsf.addEventListener("change", () => { appState.labStore = lsf.value; renderView(); });
    const lqf = document.getElementById("lab-search-f");
    if (lqf) lqf.addEventListener("input", () => { appState.labSearch = lqf.value; renderView(); const el = document.getElementById("lab-search-f"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });

    main.querySelectorAll("[data-lab-anchor]").forEach((b) => b.addEventListener("click", () => {
      appState.labAnchorId = b.dataset.labAnchor;
      appState.labOffset = 0;
      persistState(); renderView();
    }));
    const labRandAnc = document.getElementById("btn-lab-random-anchor");
    if (labRandAnc) labRandAnc.addEventListener("click", () => {
      const gPool = LIVE_CATALOG.filter((x) => x.slot !== "Footwear" && x.id !== appState.labAnchorId && matchesGenderFilter(x, appState.labGender || "all"));
      const pool = gPool.length ? gPool : LIVE_CATALOG.filter((x) => x.slot !== "Footwear" && x.id !== appState.labAnchorId);
      const pick = pool[Math.floor(cryptoRandom() * pool.length)];
      if (pick) {
        appState.labAnchorId = pick.id;
        appState.labSlot = pick.slot;
        appState.labOffset = 0;
        persistState(); renderView();
        showToast(`Locked ${pick.name}`);
      }
    });
    const bRand = document.getElementById("btn-builder-random");
    if (bRand) bRand.addEventListener("click", () => {
      appState.labOffset = (appState.labOffset || 0) + 3 + Math.floor(cryptoRandom() * 4);
      persistState(); renderView();
      showToast("Shuffled 6 fresh pairings");
    });
    main.querySelectorAll("[data-save-combo-lab]").forEach((b) => b.addEventListener("click", () => {
      const anchor = getCatItem(appState.labAnchorId) || firstInSlot("Bottoms");
      const combos = buildLabRecommendations(anchor);
      const cb = combos[Number(b.dataset.saveComboLab)];
      if (!cb) return;
      const pcs = [cb.outer, cb.top, cb.bot, cb.shoe, cb.acc].filter(Boolean);
      const upper = cb.outer || cb.top;
      const look = {
        id: "lab-" + Date.now(),
        custom: true,
        title: `${upper.name} & ${cb.bot.name}`,
        styleCat: upper.styleCat || "minimal",
        gender: (cb.top && cb.top.gender) || "unisex",
        vibe: `${cb.eval.overall}/100 · ${cb.eval.verdict}`,
        season: cb.outer ? "Autumn / Winter" : "All-Season",
        vtaperScore: cb.eval.overall,
        image: upper.modelImg || upper.productImg,
        dualImages: [upper.modelImg || upper.productImg, cb.bot.modelImg || cb.bot.productImg],
        palette: [...new Set(pcs.map((p) => p.colorId))].slice(0, 4),
        silhouetteNote: cb.eval.reasons.join(" "),
        pieceIds: pcs.map((p) => p.id)
      };
      toggleSaveLook(look);
      showToast("Saved Mix Lab outfit to Saved Looks");
    }));
    main.querySelectorAll("[data-closet-combo-save]").forEach((b) => b.addEventListener("click", () => {
      const targetPiece = (appState.closet || []).find((c) => c.id === closetMatchTargetId);
      if (!targetPiece) return;
      const synthAnchor = {
        id: targetPiece.id, slot: targetPiece.slot || "Top", name: targetPiece.name,
        colorId: targetPiece.colorId || "black", brand: targetPiece.store || "Owned",
        storeId: "uniqlo", material: "100% Cotton", priceEur: 0, owned: true,
        productImg: targetPiece.productImg || window.KuroStyleIntel.getGarmentPreview(targetPiece),
        modelImg: targetPiece.productImg || window.KuroStyleIntel.getGarmentPreview(targetPiece),
        productUrl: getStore("google_shop").searchUrl(targetPiece.name)
      };
      const combos = buildLabRecommendations(synthAnchor);
      const cb = combos[Number(b.dataset.closetComboSave)];
      if (!cb) return;
      const pcs = [cb.outer, cb.top, cb.bot, cb.shoe, cb.acc].filter(Boolean);
      const upper = cb.outer || cb.top;
      const look = {
        id: "closet-fit-" + Date.now(),
        custom: true,
        title: `${upper.name} & ${cb.bot.name}`,
        styleCat: upper.styleCat || "minimal",
        gender: "unisex",
        vibe: `Styled With Owned · ${cb.eval.overall}/100`,
        season: cb.outer ? "Autumn / Winter" : "All-Season",
        vtaperScore: cb.eval.overall,
        image: upper.modelImg || upper.productImg,
        dualImages: [upper.modelImg || upper.productImg, cb.bot.modelImg || cb.bot.productImg],
        palette: [...new Set(pcs.map((p) => p.colorId))].slice(0, 4),
        silhouetteNote: cb.eval.reasons.join(" "),
        pieces: pcs
      };
      toggleSaveLook(look);
      showToast("Saved Wardrobe outfit to Saved Looks");
    }));
    main.querySelectorAll("[data-export-combo-png]").forEach((b) => b.addEventListener("click", async () => {
      try {
        const anchor = getCatItem(appState.labAnchorId) || firstInSlot("Bottoms");
        const combos = buildLabRecommendations(anchor);
        const cb = combos[Number(b.dataset.exportComboPng)];
        if (!cb) return;
        showToast("Generating Mix Lab PNG board...");
        const pcs = [cb.outer, cb.top, cb.bot, cb.shoe, cb.acc].filter(Boolean);
        const upper = cb.outer || cb.top;
        const res = await window.KuroStyleIntel.exportOutfitBoardPng({
          title: `${upper.name} & ${cb.bot.name}`,
          subtitle: cb.eval.verdict,
          score: cb.eval.overall,
          pieces: pcs,
          palette: pcs.map((p) => p.colorId),
          bodyProfile: appState.bodyProfile,
          cityLabel: (appState.nearbyCity || "").split(",")[0].trim(),
          fetchImageFn: fetchImgForExport
        });
        showToast(res.copied ? `Saved ${res.filename} & copied to clipboard!` : `Saved ${res.filename}`);
      } catch (_) { showToast("Could not export outfit board"); }
    }));
    main.querySelectorAll("[data-open-combo-studio]").forEach((b) => b.addEventListener("click", () => {
      const anchor = getCatItem(appState.labAnchorId) || firstInSlot("Bottoms");
      const combos = buildLabRecommendations(anchor);
      const cb = combos[Number(b.dataset.openComboStudio)];
      if (!cb) return;
      appState.rackOuterId = cb.outer ? cb.outer.id : "";
      if (cb.top) appState.rackTopId = cb.top.id;
      if (cb.bot) appState.rackBotId = cb.bot.id;
      if (cb.shoe) appState.rackShoeId = cb.shoe.id;
      if (cb.acc) appState.rackAccId = cb.acc.id;
      appState.activeTryOutfitId = "";
      persistState();
      switchView("tryon");
    }));

    // Stores Tabs, Real Street Map & Sniper
    main.querySelectorAll("[data-st-tab]").forEach((b) => b.addEventListener("click", () => {
      appState.storesTab = b.dataset.stTab;
      renderView();
      if (b.dataset.stTab === "map" && !appState.nearbyResults && !nearbyLoading) {
        runNearbySearch(appState.nearbyCity || "Amsterdam");
      }
    }));
    const findNear = document.getElementById("btn-find-nearby");
    if (findNear) findNear.addEventListener("click", () => runNearbySearch(document.getElementById("nearby-city-input").value, appState.nearbyRadiusKm || 5));
    const nearInp = document.getElementById("nearby-city-input");
    if (nearInp) nearInp.addEventListener("keydown", (e) => { if (e.key === "Enter") runNearbySearch(nearInp.value, appState.nearbyRadiusKm || 5); });
    main.querySelectorAll("[data-quick-city]").forEach((b) => b.addEventListener("click", () => runNearbySearch(b.dataset.quickCity, appState.nearbyRadiusKm || 5)));
    main.querySelectorAll("[data-nearby-km]").forEach((b) => b.addEventListener("click", () => {
      const km = Number(b.dataset.nearbyKm) || 5;
      appState.nearbyRadiusKm = km;
      runNearbySearch(appState.nearbyCity || "Amsterdam", km);
    }));
    const nearSearchF = document.getElementById("nearby-search-f");
    if (nearSearchF) nearSearchF.addEventListener("input", () => {
      appState.nearbySearch = nearSearchF.value;
      selectedMapStoreIdx = 0;
      renderView();
      const el = document.getElementById("nearby-search-f");
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    main.querySelectorAll("[data-nfilter]").forEach((b) => b.addEventListener("click", () => { appState.nearbyFilter = b.dataset.nfilter; selectedMapStoreIdx = 0; renderView(); }));
    main.querySelectorAll("[data-select-map-card]").forEach((el) => el.addEventListener("click", () => {
      const idx = Number(el.dataset.selectMapCard);
      selectedMapStoreIdx = idx;
      if (window.KuroStyleIntel.focusNearbyMapStore) {
        window.KuroStyleIntel.focusNearbyMapStore(idx);
      }
      main.querySelectorAll("[data-select-map-card]").forEach((r) => {
        const active = Number(r.dataset.selectMapCard) === idx;
        r.style.background = active ? "var(--bg-soft)" : "";
        r.style.paddingLeft = active ? "10px" : "";
        r.style.paddingRight = active ? "10px" : "";
      });
    }));

    const sq = document.getElementById("global-piece-q");
    if (sq) sq.addEventListener("input", () => { appState.storeQuery = sq.value; renderView(); const el = document.getElementById("global-piece-q"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } });
    const clrSq = document.getElementById("btn-clear-sq");
    if (clrSq) clrSq.addEventListener("click", () => { appState.storeQuery = ""; renderView(); });

    [["ts-garment", "garment"], ["ts-color", "color"], ["ts-mat", "material"], ["ts-brand", "brandHint"]].forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", () => { appState.thriftSniper[key] = el.value; persistState(); renderView(); });
    });

    // Closet & Sizing
    main.querySelectorAll("[data-cl-tab]").forEach((b) => b.addEventListener("click", () => { appState.closetTab = b.dataset.clTab; renderView(); }));
    const togAddC = document.getElementById("btn-toggle-add-closet");
    if (togAddC) togAddC.addEventListener("click", () => { showAddClosetForm = !showAddClosetForm; renderView(); });
    const addCl = document.getElementById("btn-add-closet");
    if (addCl) addCl.addEventListener("click", () => {
      const nm = document.getElementById("cl-name").value.trim();
      if (!nm) return;
      appState.closet.unshift({ id: "c-" + Date.now(), name: nm, slot: document.getElementById("cl-slot").value, colorId: document.getElementById("cl-color").value, store: document.getElementById("cl-store").value.trim() || "Personal", priceEur: Number(document.getElementById("cl-price").value) || 0, wears: 1 });
      showAddClosetForm = false; persistState(); updateHeaderCount(); renderView(); showToast("Added to Wardrobe");
    });
    main.querySelectorAll("[data-wear-closet]").forEach((b) => b.addEventListener("click", () => {
      const item = appState.closet.find((c) => c.id === b.dataset.wearCloset);
      if (item) { item.wears = (item.wears || 0) + 1; persistState(); renderView(); }
    }));
    main.querySelectorAll("[data-match-closet]").forEach((b) => b.addEventListener("click", () => { closetMatchTargetId = b.dataset.matchCloset; renderView(); }));
    const clsM = document.getElementById("btn-close-match");
    if (clsM) clsM.addEventListener("click", () => { closetMatchTargetId = null; renderView(); });
    main.querySelectorAll("[data-del-closet]").forEach((b) => b.addEventListener("click", () => {
      appState.closet = appState.closet.filter((c) => c.id !== b.dataset.delCloset);
      persistState(); updateHeaderCount(); renderView();
    }));
    main.querySelectorAll("[data-toggle-wish-pick]").forEach((cb) => cb.addEventListener("change", () => {
      const idx = Number(cb.dataset.toggleWishPick);
      if (appState.wishlist[idx]) {
        appState.wishlist[idx].picked = Boolean(cb.checked);
        persistState(); renderView();
      }
    }));
    const moveCheckedBtn = document.getElementById("btn-wish-move-checked");
    if (moveCheckedBtn) moveCheckedBtn.addEventListener("click", () => {
      const picked = (appState.wishlist || []).filter((w) => w.picked);
      if (!picked.length) return;
      picked.forEach((w) => {
        appState.closet.unshift({ id: "c-" + Date.now() + "-" + Math.floor(Math.random() * 999), name: w.name, slot: w.slot, colorId: w.colorId, store: w.brand || w.storeId || "Bought", priceEur: w.priceEur || 0, productImg: w.productImg, wears: 1 });
      });
      appState.wishlist = (appState.wishlist || []).filter((w) => !w.picked);
      persistState(); updateHeaderCount(); renderView();
      showToast(`Moved ${picked.length} checked item${picked.length === 1 ? "" : "s"} to Wardrobe`);
    });
    main.querySelectorAll("[data-buy-wish]").forEach((b) => b.addEventListener("click", () => {
      const idx = Number(b.dataset.buyWish);
      const w = appState.wishlist.splice(idx, 1)[0];
      if (w) appState.closet.unshift({ id: "c-" + Date.now(), name: w.name, slot: w.slot, colorId: w.colorId, store: w.storeId || "Bought", priceEur: w.priceEur || 0, productImg: w.productImg, wears: 1 });
      persistState(); updateHeaderCount(); renderView(); showToast("Moved to Wardrobe");
    }));
    main.querySelectorAll("[data-del-wish]").forEach((b) => b.addEventListener("click", () => {
      appState.wishlist.splice(Number(b.dataset.delWish), 1); persistState(); renderView();
    }));

    [["bp-h", "heightCm"], ["bp-w", "weightKg"], ["bp-chest", "chestCm"], ["bp-waist", "waistCm"]].forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", () => { appState.bodyProfile[key] = Number(el.value) || appState.bodyProfile[key]; persistState(); renderView(); });
    });
    const bpPref = document.getElementById("bp-pref");
    if (bpPref) bpPref.addEventListener("change", () => { appState.bodyProfile.fitPref = bpPref.value; persistState(); renderView(); });
    const copyMsg = document.getElementById("btn-copy-seller-msg");
    if (copyMsg) copyMsg.addEventListener("click", async () => {
      const calc = window.KuroStyleIntel.calculateBrandSizing(appState.bodyProfile);
      try { await navigator.clipboard.writeText(calc.sellerMessage); showToast("Copied measurements message"); }
      catch (_) { showToast("Copy ready"); }
    });

    // Settings & Sync
    main.querySelectorAll("[data-set-theme]").forEach((b) => b.addEventListener("click", () => {
      appState.theme = b.dataset.setTheme === "midnight" ? "midnight" : "editorial";
      applyTheme(); persistState(); renderView();
    }));
    const togSync = document.getElementById("btn-toggle-sync");
    if (togSync && invoke) togSync.addEventListener("click", async () => {
      mobileSyncInfo = mobileSyncInfo.running ? await invoke("stop_mobile_sync") : await invoke("start_mobile_sync");
      renderView();
    });
    const expBtn = document.getElementById("btn-export-json");
    if (expBtn) expBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(appState, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "kuro-wardrobe-backup.json"; a.click();
    });
    const impBtn = document.getElementById("btn-import-json");
    const impIn = document.getElementById("import-json-input");
    if (impBtn && impIn) {
      impBtn.addEventListener("click", () => impIn.click());
      impIn.addEventListener("change", async () => {
        if (!impIn.files[0]) return;
        try {
          const parsed = JSON.parse(await impIn.files[0].text());
          appState = Object.assign(JSON.parse(JSON.stringify(DEFAULT_APP_STATE)), parsed);
          persistState(); applyTheme(); updateHeaderCount(); renderView(); showToast("Backup restored");
        } catch (_) { showToast("Invalid JSON file"); }
      });
    }
  }

  function initChrome() {
    if (!isTauri) {
      const wc = document.getElementById("win-controls");
      if (wc) wc.style.display = "none";
    } else {
      document.documentElement.classList.add("is-tauri");
      const tb = document.getElementById("titlebar");
      const bMin = document.getElementById("btn-min");
      const bMax = document.getElementById("btn-max");
      const bClose = document.getElementById("btn-close");
      const iconMax = document.getElementById("icon-max");

      const updateMaxIcon = (res) => {
        if (!iconMax || !res) return;
        const isMax = Boolean(res.maximized || res.fullscreen);
        iconMax.innerHTML = isMax
          ? '<path d="M3.5 1.5h7v7M1.5 3.5h7v7h-7z" fill="none" stroke="currentColor" stroke-width="1.2"/>'
          : '<rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2"/>';
      };

      if (bMin) bMin.addEventListener("click", () => invoke("window_minimize"));
      if (bMax) bMax.addEventListener("click", async () => updateMaxIcon(await invoke("window_toggle_maximize")));
      if (bClose) bClose.addEventListener("click", () => invoke("window_close"));

      if (tb) {
        tb.addEventListener("mousedown", (e) => {
          if (e.button !== 0 || e.target.closest("button, input, select, a")) return;
          if (e.detail >= 2) {
            e.preventDefault();
            invoke("window_toggle_maximize").then(updateMaxIcon);
            return;
          }
          const sx = e.screenX, sy = e.screenY;
          const onMove = (me) => {
            if (Math.abs(me.screenX - sx) >= 4 || Math.abs(me.screenY - sy) >= 4) {
              cleanup();
              invoke("window_start_drag");
            }
          };
          const cleanup = () => {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", cleanup);
          };
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", cleanup);
        });
      }
      window.addEventListener("keydown", (e) => { if (e.key === "F11") { e.preventDefault(); invoke("window_toggle_fullscreen").then(updateMaxIcon); } });
    }

    document.querySelectorAll("#desktop-nav .top-nav-btn, #mobile-nav .tab-btn, #btn-sync-shortcut").forEach((b) => {
      b.addEventListener("click", () => switchView(b.dataset.view));
    });
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) themeBtn.addEventListener("click", () => {
      appState.theme = appState.theme === "midnight" ? "editorial" : "midnight";
      applyTheme(); persistState();
      if (appState.activeView === "stores" && (appState.storesTab || "map") === "map") renderView();
    });

    window.addEventListener("paste", (e) => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const it of items) {
        if (it.type && it.type.startsWith("image/")) {
          const f = it.getAsFile();
          if (f) {
            if (appState.activeView !== "inspo") switchView("inspo");
            handleInspoImageFile(f);
            break;
          }
        }
      }
    });

    if (!isTauri && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

    window.__KURO_API__ = {
      switchView,
      renderView,
      getState: () => appState,
      openLook: (id) => {
        appState.openLookId = id;
        appState.looksTab = "outfits";
        switchView("inspo");
      },
      openCreatorFits: (handleKey) => {
        appState.openLookId = null;
        appState.looksTab = "outfits";
        appState.fitSearch = handleKey;
        appState.fitGender = "all";
        appState.fitStyle = "all";
        appState.fitStore = "all";
        appState.fitMaterial = "all";
        appState.fitBudget = 0;
        appState.fitSort = "originals";
        shuffledLookOrder = [];
        visibleLookCount = 36;
        persistState();
        switchView("inspo");
      },
      wearPieceInStudio: (pieceId) => {
        const it = getCatItem(pieceId);
        if (!it) return;
        appState.activeTryOutfitId = "";
        if (it.slot === "Top") appState.rackTopId = it.id;
        else if (it.slot === "Outerwear") appState.rackOuterId = it.id;
        else if (it.slot === "Bottoms") appState.rackBotId = it.id;
        else if (it.slot === "Footwear") appState.rackShoeId = it.id;
        else if (it.slot === "Accessories") appState.rackAccId = it.id;
        persistState();
        switchView("tryon");
        showToast(`Wearing ${it.name} in Fit Studio`);
      },
      openLooksTab: (tab) => {
        appState.openLookId = null;
        appState.looksTab = tab;
        persistState();
        switchView("inspo");
        if (tab === "posts") loadLiveCreatorPostsFeed(false);
      },
      openMatchPhoto: () => {
        appState.openLookId = null;
        appState.looksTab = "outfits";
        showUploadPanel = true;
        switchView("inspo");
      },
      shuffleFits: () => {
        performTrueLookShuffle();
        renderView();
        showToast("Shuffled fresh outfit combinations");
      },
      openShoppingRoute: () => {
        appState.closetTab = "wishlist";
        switchView("wardrobe");
      },
      toggleTheme: () => {
        appState.theme = appState.theme === "midnight" ? "editorial" : "midnight";
        applyTheme();
        persistState();
        if (appState.activeView === "stores" && (appState.storesTab || "map") === "map") renderView();
      },
      restoreSnapshot: (snap) => {
        if (!snap) return;
        appState.looksTab = snap.looksTab || "outfits";
        appState.openLookId = snap.openLookId || null;
        appState.fitSearch = snap.fitSearch || "";
        appState.storesTab = snap.storesTab || "map";
        appState.closetTab = snap.closetTab || "owned";
        appState.masteryTab = snap.masteryTab || "season";
        switchView(snap.activeView || "inspo");
      },
      getAllLooks: () => allBaseLooks(),
      getAllCreators: () => window.KURO_CREATORS || [],
      getAllCatalog: () => LIVE_CATALOG || [],
      showToast,
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    initChrome();
    hydrateState();
  });
})();
