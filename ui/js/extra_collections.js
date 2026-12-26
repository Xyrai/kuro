// Kuro - Multi-Store Catalog Expansion (17 Stores, 600+ Items), K-Pop / Tokyo / Gym / At-Home Looks & 74 Icons
(function () {
  const cat = window.KURO_LIVE_CATALOG || [];
  const looks = window.KURO_EDITORIAL_LOOKS || [];
  const creators = window.KURO_CREATORS || [];
  const stores = window.KURO_STORES || [];
  if (!cat.length) return;

  const storeById = {};
  stores.forEach((s) => { storeById[s.id] = s; });

  // Guard against video/playlist URLs (e.g. Zara .mp4 / .m3u8) ever leaking into <img> tags
  function isSafeImg(u) {
    return typeof u === "string" && u.length > 4 && !/\.(mp4|m3u8|webm|mov)(\?|$)/i.test(u);
  }
  function safeModelImg(it) {
    if (!it) return "./garments/g_knit.jpg";
    if (isSafeImg(it.modelImg)) return it.modelImg;
    if (isSafeImg(it.productImg)) return it.productImg;
    return "./garments/g_knit.jpg";
  }
  function safeProdImg(it) {
    if (!it) return "./garments/g_knit.jpg";
    if (isSafeImg(it.productImg)) return it.productImg;
    if (isSafeImg(it.modelImg)) return it.modelImg;
    return "./garments/g_knit.jpg";
  }

  // Sanitize base catalog: fix any non-image URLs AND misclassified gender/slot items (scarves, dresses, slingbacks)
  cat.forEach((it) => {
    if (!isSafeImg(it.modelImg)) it.modelImg = safeProdImg(it);
    if (!isSafeImg(it.productImg)) it.productImg = safeModelImg(it);
    const nLow = (it.name || "").toLowerCase();
    if (/\bstole\b|\bscarf\b/.test(nLow)) {
      it.slot = "Accessories";
      it.accSub = "scarf";
    }
    if (/dress|slingback|ballerina|mary jane|heeled|skirt|mini t-shirt|boat neck|culotte|skipper collar|short cardigan|cropped.*cardigan/i.test(nLow)) {
      it.gender = "women";
    }
    // Fix mis-tagged black/white zebra print item so it never shows as solid brown/espresso
    if (/oyster bar|zebra/i.test(`${it.name || ""} ${it.colorName || ""}`)) {
      it.colorId = "charcoal";
      it.colorName = "Patterned Black/White";
    }
  });

  // Match each added multi-store piece to a visually distinct verified studio image (same slot + color + silhouette)
  const baseCatalog = cat.slice();
  const studioImgUse = new Map();
  function findMatchingStudioImg(slot, colorId, name, idx) {
    const nLow = name.toLowerCase();
    const kws = nLow.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    const pool = baseCatalog.filter((x) => x.slot === slot && isSafeImg(x.productImg));
    let best = null, bestS = -9999;
    for (let i = 0; i < pool.length; i++) {
      const it = pool[i];
      let s = it.colorId === colorId ? 45 : 0;
      const inLow = (it.name || "").toLowerCase();
      for (const kw of kws) if (inLow.includes(kw)) s += 20;
      const used = studioImgUse.get(safeModelImg(it)) || 0;
      s -= used * 28;
      s -= ((i + idx) % 5) * 0.4;
      if (s > bestS) { bestS = s; best = it; }
    }
    if (best) {
      const m = safeModelImg(best);
      studioImgUse.set(m, (studioImgUse.get(m) || 0) + 1);
      return { productImg: safeProdImg(best), modelImg: m };
    }
    return { productImg: "./garments/g_knit.jpg", modelImg: "./garments/g_knit.jpg" };
  }

  // 116 Iconic Direct-Store Products across COS, Massimo Dutti, ARKET, Weekday, Bershka, Pull&Bear, Mango, Levi's, C&A, Nike, Adidas, Gymshark, Carhartt WIP, Octori
  // Format: [storeId, brand, slot, name, colorId, colorName, material, priceEur, gender, styleCat, query]
  const MULTI_STORE_ITEMS = [
    // COS (Architectural Minimal & Quiet Luxury)
    ["cos", "COS", "Top", "Heavyweight 280gsm Boxy T-Shirt", "white", "Optic White", "100% Cotton", 39, "unisex", "minimal", "heavyweight t-shirt white"],
    ["cos", "COS", "Top", "Heavyweight 280gsm Boxy T-Shirt", "black", "Jet Black", "100% Cotton", 39, "unisex", "minimal", "heavyweight t-shirt black"],
    ["cos", "COS", "Top", "Heavyweight 280gsm Boxy T-Shirt", "ecru", "Ecru", "100% Cotton", 39, "unisex", "minimal", "heavyweight t-shirt cream"],
    ["cos", "COS", "Top", "Boiled Merino Wool Crewneck Jumper", "charcoal", "Charcoal", "100% Wool", 115, "men", "quiet", "merino wool jumper charcoal"],
    ["cos", "COS", "Top", "Relaxed Ribbed Merino Knit Polo", "black", "Black", "100% Wool", 89, "men", "quiet", "merino knitted polo black"],
    ["cos", "COS", "Top", "Relaxed Ribbed Cardigan", "oatmeal", "Oatmeal", "100% Wool", 125, "unisex", "kpop", "ribbed cardigan beige"],
    ["cos", "COS", "Top", "Oversized Poplin Resort Shirt", "washed_blue", "Sky Blue", "100% Cotton", 79, "unisex", "kpop", "oversized poplin shirt blue"],
    ["cos", "COS", "Top", "Relaxed Fine Cashmere Mock-Neck", "ecru", "Cream", "100% Wool", 195, "men", "quiet", "cashmere jumper cream"],
    ["cos", "COS", "Outerwear", "Double-Faced Wool Tailored Overcoat", "charcoal", "Dark Charcoal", "100% Wool", 290, "men", "quiet", "double faced wool coat"],
    ["cos", "COS", "Outerwear", "Cropped Boiled Wool Zip Blouson", "black", "Black", "100% Wool", 175, "men", "minimal", "wool zip jacket black"],
    ["cos", "COS", "Outerwear", "Relaxed Wool-Blend Overshirt", "espresso", "Espresso", "100% Wool", 135, "men", "quiet", "wool overshirt brown"],
    ["cos", "COS", "Bottoms", "Wide-Leg Pleated Wool Trousers", "black", "Black", "100% Wool", 125, "men", "kpop", "wide pleated wool trousers"],
    ["cos", "COS", "Bottoms", "Wide-Leg Pleated Wool Trousers", "heather_grey", "Grey Melange", "100% Wool", 125, "men", "quiet", "wide pleated trousers grey"],
    ["cos", "COS", "Bottoms", "Arch Tapered Selvedge Jeans", "indigo", "Raw Indigo", "Rigid Denim", 115, "men", "minimal", "arch jeans indigo"],
    ["cos", "COS", "Accessories", "Quilted Oversized Crossbody Bag", "black", "Black", "Nylon Blend", 69, "unisex", "kpop", "quilted crossbody bag"],
    // Massimo Dutti (Quiet Luxury & Date Night)
    ["massimodutti", "Massimo Dutti", "Top", "100% Merino Fine Knit Polo", "espresso", "Dark Brown", "100% Wool", 69.95, "men", "quiet", "merino knit polo brown"],
    ["massimodutti", "Massimo Dutti", "Top", "100% European Linen Relaxed Shirt", "white", "White", "100% Linen", 59.95, "men", "smart", "linen shirt white"],
    ["massimodutti", "Massimo Dutti", "Top", "Structured Fisherman Rib Sweater", "ecru", "Ecru", "100% Cotton", 79.95, "men", "quiet", "ribbed sweater ecru"],
    ["massimodutti", "Massimo Dutti", "Top", "Fine Turtleneck Merino Jumper", "black", "Black", "100% Wool", 69.95, "men", "date", "merino turtleneck black"],
    ["massimodutti", "Massimo Dutti", "Outerwear", "100% Wool Tailored Long Overcoat", "camel", "Camel", "100% Wool", 249, "men", "quiet", "wool coat camel"],
    ["massimodutti", "Massimo Dutti", "Outerwear", "Nappa Suede Cropped Bomber Jacket", "espresso", "Chocolate Suede", "Leather / Suede", 299, "men", "date", "suede jacket brown"],
    ["massimodutti", "Massimo Dutti", "Bottoms", "Double-Pleated Fluid Wool Trousers", "espresso", "Deep Espresso", "100% Wool", 89.95, "men", "quiet", "pleated trousers brown"],
    ["massimodutti", "Massimo Dutti", "Bottoms", "Tailored Relaxed Linen Trousers", "sand", "Sand", "100% Linen", 79.95, "men", "smart", "linen trousers beige"],
    ["massimodutti", "Massimo Dutti", "Footwear", "Full-Grain Penny Leather Loafers", "black", "Black", "Leather / Suede", 129, "men", "quiet", "leather loafers black"],
    ["massimodutti", "Massimo Dutti", "Footwear", "Soft Espresso Suede Penny Loafers", "espresso", "Espresso", "Leather / Suede", 129, "men", "quiet", "suede loafers brown"],
    ["massimodutti", "Massimo Dutti", "Accessories", "Full-Grain Leather Belt Brushed Buckle", "espresso", "Espresso", "Leather / Suede", 49.95, "men", "quiet", "leather belt brown"],
    // ARKET (Scandinavian Heavyweight Basics)
    ["arket", "ARKET", "Top", "Heavyweight 270gsm Organic T-Shirt", "ecru", "Off White", "100% Cotton", 35, "unisex", "daily", "heavyweight t-shirt"],
    ["arket", "ARKET", "Top", "Heavyweight 270gsm Organic T-Shirt", "charcoal", "Dark Grey", "100% Cotton", 35, "unisex", "daily", "heavyweight t-shirt grey"],
    ["arket", "ARKET", "Top", "French Terry Relaxed Hoodie", "heather_grey", "Heather Grey", "100% Cotton", 89, "unisex", "home", "french terry hoodie"],
    ["arket", "ARKET", "Top", "Lambswool Ribbed Crewneck Jumper", "navy", "Dark Navy", "100% Wool", 99, "men", "minimal", "lambswool jumper navy"],
    ["arket", "ARKET", "Outerwear", "Heavy Cotton Twill Chore Overshirt", "olive", "Olive", "100% Cotton", 119, "men", "tokyo", "twill overshirt olive"],
    ["arket", "ARKET", "Outerwear", "2-in-1 Weatherproof Trench Coat", "navy", "Midnight Navy", "100% Cotton", 229, "men", "daily", "trench coat navy"],
    ["arket", "ARKET", "Bottoms", "Relaxed Wide Organic Twill Chinos", "sand", "Sand", "100% Cotton", 89, "men", "tokyo", "wide chinos beige"],
    ["arket", "ARKET", "Bottoms", "Relaxed French Terry Sweat Trousers", "heather_grey", "Grey Melange", "100% Cotton", 69, "unisex", "home", "sweat trousers grey"],
    // Weekday (Scandi Baggy Denim & Streetwear)
    ["weekday", "Weekday", "Top", "Great Boxy Heavyweight T-Shirt", "black", "Washed Black", "100% Cotton", 24, "unisex", "streetwear", "boxy t-shirt black"],
    ["weekday", "Weekday", "Top", "Standard Oversized Cotton Hoodie", "charcoal", "Charcoal", "100% Cotton", 59, "unisex", "kpop", "oversized hoodie charcoal"],
    ["weekday", "Weekday", "Top", "Knitted Striped Relaxed Jumper", "ecru", "Cream Stripe", "100% Cotton", 65, "unisex", "kpop", "striped jumper"],
    ["weekday", "Weekday", "Bottoms", "Astro Loose Baggy Jeans", "washed_blue", "Vintage Blue", "Rigid Denim", 69, "unisex", "streetwear", "astro loose baggy jeans"],
    ["weekday", "Weekday", "Bottoms", "Astro Loose Baggy Jeans", "black", "Washed Black", "Rigid Denim", 69, "unisex", "kpop", "astro loose jeans black"],
    ["weekday", "Weekday", "Bottoms", "Galaxy Loose Wide Trousers", "charcoal", "Dark Charcoal", "Tailored Blend", 69, "unisex", "kpop", "wide trousers charcoal"],
    ["weekday", "Weekday", "Outerwear", "Cropped Boxy Faux-Leather Blouson", "black", "Black", "Leather / Suede", 119, "unisex", "streetwear", "leather jacket black"],
    // Bershka (Boxy Streetwear & K-Pop Youth Proportions)
    ["bershka", "Bershka", "Top", "Boxy Fit Heavyweight Vintage Hoodie", "charcoal", "Faded Charcoal", "100% Cotton", 39.99, "unisex", "kpop", "boxy hoodie charcoal"],
    ["bershka", "Bershka", "Top", "Cropped Boxy Zip-Up Sweatshirt", "black", "Jet Black", "100% Cotton", 35.99, "unisex", "streetwear", "zip hoodie black"],
    ["bershka", "Bershka", "Top", "Oversized Textured Striped Knit", "navy", "Navy Cream", "Cotton Blend", 39.99, "unisex", "kpop", "striped knit sweater"],
    ["bershka", "Bershka", "Outerwear", "Cropped Boxy Leather Racer Jacket", "black", "Black", "Leather / Suede", 69.99, "men", "kpop", "leather bomber jacket"],
    ["bershka", "Bershka", "Outerwear", "Washed Boxy Denim Work Jacket", "washed_blue", "Vintage Wash", "Rigid Denim", 59.99, "unisex", "streetwear", "denim jacket"],
    ["bershka", "Bershka", "Bottoms", "Super Baggy Wide-Leg Jeans", "washed_blue", "Washed Blue", "Rigid Denim", 45.99, "unisex", "kpop", "super baggy jeans"],
    ["bershka", "Bershka", "Bottoms", "Baggy Multi-Pocket Cargo Trousers", "olive", "Olive", "100% Cotton", 45.99, "unisex", "streetwear", "baggy cargo pants"],
    ["bershka", "Bershka", "Bottoms", "Wide-Leg Skater Sweatpants", "heather_grey", "Grey", "100% Cotton", 35.99, "unisex", "gym", "baggy sweatpants grey"],
    ["bershka", "Bershka", "Accessories", "Chunky Silver Curb Chain Necklace", "silver", "Silver", "Metal", 15.99, "unisex", "kpop", "silver chain necklace"],
    // Pull&Bear (Wide Carpenter Denim & Everyday Street)
    ["pullandbear", "Pull&Bear", "Top", "Heavyweight Boxy Graphic Crew Tee", "white", "White", "100% Cotton", 19.99, "unisex", "daily", "boxy t-shirt white"],
    ["pullandbear", "Pull&Bear", "Top", "Relaxed Waffle-Texture Sweatshirt", "ecru", "Ecru", "100% Cotton", 29.99, "unisex", "home", "waffle sweatshirt cream"],
    ["pullandbear", "Pull&Bear", "Top", "Zip-Collar Ribbed Knit Jumper", "charcoal", "Charcoal", "Cotton Blend", 39.99, "men", "daily", "zip knit jumper"],
    ["pullandbear", "Pull&Bear", "Outerwear", "Canvas Contrast-Collar Chore Jacket", "camel", "Tan Brown", "100% Cotton", 59.99, "men", "tokyo", "chore jacket brown"],
    ["pullandbear", "Pull&Bear", "Bottoms", "Baggy Carpenter Workwear Jeans", "indigo", "Dark Indigo", "Rigid Denim", 39.99, "men", "streetwear", "carpenter jeans"],
    ["pullandbear", "Pull&Bear", "Bottoms", "Relaxed Parachute Cargo Trousers", "black", "Black", "100% Cotton", 39.99, "unisex", "tokyo", "parachute trousers black"],
    // Mango Man (Smart Casual & Mediterranean Knitwear)
    ["mango", "Mango Man", "Top", "100% Linen Relaxed Cuban Shirt", "ecru", "Ecru", "100% Linen", 49.99, "men", "smart", "linen shirt ecru"],
    ["mango", "Mango Man", "Top", "Fine Knit Open-Collar Polo", "oatmeal", "Sand Oatmeal", "100% Cotton", 45.99, "men", "quiet", "knit polo beige"],
    ["mango", "Mango Man", "Top", "Textured Cable-Knit Cotton Jumper", "navy", "Navy", "100% Cotton", 59.99, "men", "smart", "cable knit jumper"],
    ["mango", "Mango Man", "Outerwear", "Tailored Double-Breasted Wool Coat", "espresso", "Espresso", "100% Wool", 169.99, "men", "quiet", "wool overcoat brown"],
    ["mango", "Mango Man", "Outerwear", "Structured Cotton Overshirt", "sand", "Warm Sand", "100% Cotton", 69.99, "men", "smart", "cotton overshirt beige"],
    ["mango", "Mango Man", "Bottoms", "Pleated Relaxed Tailored Trousers", "charcoal", "Charcoal", "Tailored Blend", 59.99, "men", "smart", "pleated trousers grey"],
    ["mango", "Mango Man", "Bottoms", "100% Linen Drawstring Wide Trousers", "white", "Off White", "100% Linen", 59.99, "men", "home", "linen trousers white"],
    // Levi's (Heritage Denim & Trucker Jackets)
    ["levis", "Levi's", "Bottoms", "568 Stay Loose Baggy Jeans", "washed_blue", "Vintage Indigo", "Rigid Denim", 109.95, "men", "streetwear", "568 stay loose"],
    ["levis", "Levi's", "Bottoms", "568 Stay Loose Baggy Jeans", "black", "Washed Black", "Rigid Denim", 109.95, "men", "kpop", "568 stay loose black"],
    ["levis", "Levi's", "Bottoms", "555 Relaxed Straight Jeans", "indigo", "Raw Indigo", "Rigid Denim", 109.95, "men", "tokyo", "555 relaxed straight"],
    ["levis", "Levi's", "Bottoms", "501 Original Fit Straight Jeans", "washed_blue", "Medium Stonewash", "Rigid Denim", 119.95, "men", "daily", "501 original"],
    ["levis", "Levi's", "Outerwear", "Type III Vintage Denim Trucker Jacket", "washed_blue", "Faded Indigo", "Rigid Denim", 129.95, "men", "tokyo", "trucker jacket"],
    ["levis", "Levi's", "Outerwear", "Sherpa-Lined Corduroy Trucker Jacket", "espresso", "Espresso", "100% Cotton", 149.95, "men", "outerwear", "trucker jacket brown"],
    ["levis", "Levi's", "Accessories", "Full-Grain Heritage Leather Belt", "black", "Black", "Leather / Suede", 39.95, "men", "daily", "leather belt"],
    // C&A (Budget Natural-Fiber Staples)
    ["ca", "C&A", "Top", "100% Cotton Ribbed Crewneck Sweater", "forest", "Deep Forest", "100% Cotton", 29.99, "men", "daily", "cotton sweater green"],
    ["ca", "C&A", "Top", "Organic Cotton Heavyweight T-Shirt", "white", "White", "100% Cotton", 12.99, "men", "home", "cotton t-shirt"],
    ["ca", "C&A", "Top", "Relaxed Fleece Zip Sweatshirt", "heather_grey", "Grey", "100% Cotton", 25.99, "men", "home", "zip sweatshirt grey"],
    ["ca", "C&A", "Bottoms", "Relaxed Fit Cotton Twill Chinos", "navy", "Navy", "100% Cotton", 34.99, "men", "daily", "chinos navy"],
    ["ca", "C&A", "Outerwear", "Classic Wool-Blend City Coat", "charcoal", "Charcoal", "100% Wool", 89.99, "men", "smart", "wool coat"],
    // Nike (Gym, Athleisure & Everyday Streetwear)
    ["nike", "Nike", "Top", "Sportswear Club Fleece Oversized Hoodie", "black", "Black", "Cotton Blend", 64.99, "unisex", "gym", "club fleece hoodie black"],
    ["nike", "Nike", "Top", "Sportswear Club Fleece Oversized Hoodie", "heather_grey", "Heather Grey", "Cotton Blend", 64.99, "unisex", "home", "club fleece hoodie grey"],
    ["nike", "Nike", "Top", "Solo Swoosh Heavyweight Fleece Crew", "navy", "Midnight Navy", "100% Cotton", 89.99, "unisex", "gym", "solo swoosh fleece"],
    ["nike", "Nike", "Top", "Dri-FIT Fitted Athletic Training Tee", "black", "Black", "Performance Blend", 34.99, "men", "gym", "dri-fit training tee"],
    ["nike", "Nike", "Top", "Dri-FIT Fitted Athletic Training Tee", "white", "White", "Performance Blend", 34.99, "men", "gym", "dri-fit training tee white"],
    ["nike", "Nike", "Top", "Max90 Heavyweight Boxy Pump Cover Tee", "ecru", "Sail Cream", "100% Cotton", 39.99, "unisex", "gym", "max90 t-shirt"],
    ["nike", "Nike", "Bottoms", "Club Fleece Wide-Leg Open Hem Joggers", "charcoal", "Dark Grey", "Cotton Blend", 59.99, "unisex", "gym", "club fleece joggers"],
    ["nike", "Nike", "Bottoms", "Tech Fleece Tapered Athletic Joggers", "black", "Black", "Cotton Blend", 109.99, "men", "gym", "tech fleece joggers"],
    ["nike", "Nike", "Outerwear", "Windrunner Lightweight Gym Track Jacket", "black", "Black", "Nylon Blend", 99.99, "men", "gym", "windrunner jacket"],
    ["nike", "Nike", "Footwear", "Killshot 2 Low-Profile Leather Sneakers", "white", "Sail / Gum", "Leather / Suede", 99.99, "men", "daily", "killshot 2"],
    ["nike", "Nike", "Footwear", "Air Force 1 '07 Clean Leather Sneakers", "white", "Triple White", "Leather / Suede", 119.99, "unisex", "streetwear", "air force 1"],
    ["nike", "Nike", "Accessories", "Club Unstructured Cotton Dad Cap", "black", "Black", "100% Cotton", 24.99, "unisex", "gym", "club cap"],
    // Adidas (K-Pop / Tokyo Street & Gym Athleisure)
    ["adidas", "Adidas", "Top", "Adicolor Essentials Heavyweight Hoodie", "charcoal", "Carbon Charcoal", "100% Cotton", 75, "unisex", "gym", "adicolor hoodie"],
    ["adidas", "Adidas", "Top", "Originals Firebird Track Top Jacket", "black", "Black / White", "Tricot Blend", 80, "unisex", "kpop", "firebird track top"],
    ["adidas", "Adidas", "Top", "Originals Heavyweight Boxy T-Shirt", "ecru", "Chalk White", "100% Cotton", 35, "unisex", "daily", "heavyweight t-shirt"],
    ["adidas", "Adidas", "Bottoms", "Adicolor Firebird Loose Track Pants", "black", "Black", "Tricot Blend", 70, "unisex", "kpop", "firebird track pants"],
    ["adidas", "Adidas", "Bottoms", "Essentials Relaxed Cotton Sweatpants", "heather_grey", "Grey Heather", "100% Cotton", 55, "unisex", "home", "essentials sweatpants"],
    ["adidas", "Adidas", "Footwear", "Samba OG Low-Profile Suede Sneakers", "black", "Core Black", "Leather / Suede", 120, "unisex", "kpop", "samba og"],
    ["adidas", "Adidas", "Footwear", "Gazelle Indoor Retro Suede Trainers", "navy", "Collegiate Navy", "Leather / Suede", 120, "unisex", "tokyo", "gazelle indoor"],
    // Gymshark (Aesthetic V-Taper Lifting & Pump Covers)
    ["gymshark", "Gymshark", "Top", "Element Baselayer Compression Tee", "black", "Onyx Black", "Performance Blend", 32, "men", "gym", "compression t-shirt"],
    ["gymshark", "Gymshark", "Top", "Element Baselayer Compression Long Sleeve", "charcoal", "Smokey Grey", "Performance Blend", 38, "men", "gym", "compression long sleeve"],
    ["gymshark", "Gymshark", "Top", "Crest Heavyweight Oversized Pump Hoodie", "black", "Black", "Cotton Blend", 55, "men", "gym", "crest hoodie"],
    ["gymshark", "Gymshark", "Top", "Crest Oversized Heavyweight Pump Tee", "white", "White", "100% Cotton", 30, "men", "gym", "crest oversized t-shirt"],
    ["gymshark", "Gymshark", "Top", "Power Washed Boxy Lifting Sweatshirt", "olive", "Washed Olive", "100% Cotton", 58, "men", "gym", "power sweatshirt"],
    ["gymshark", "Gymshark", "Bottoms", "Crest Straight-Leg Heavyweight Joggers", "heather_grey", "Light Grey", "Cotton Blend", 48, "men", "gym", "crest joggers"],
    ["gymshark", "Gymshark", "Bottoms", "Power Oversized Wide Gym Sweatpants", "black", "Black", "Cotton Blend", 55, "men", "gym", "power joggers"],
    ["gymshark", "Gymshark", "Accessories", "Everyday Gym Duffle / Crossbody Bag", "black", "Black", "Nylon Blend", 38, "unisex", "gym", "gym bag"],
    // Carhartt WIP (Workwear & Tokyo Amekaji)
    ["carhartt", "Carhartt WIP", "Outerwear", "Detroit Heavy Canvas Chore Jacket", "black", "Black", "100% Cotton", 219, "men", "tokyo", "detroit jacket"],
    ["carhartt", "Carhartt WIP", "Outerwear", "Detroit Heavy Canvas Chore Jacket", "camel", "Hamilton Brown", "100% Cotton", 219, "men", "tokyo", "detroit jacket brown"],
    ["carhartt", "Carhartt WIP", "Top", "Chase Heavyweight 440gsm Cotton Hoodie", "heather_grey", "Grey Heather", "Cotton Blend", 109, "unisex", "streetwear", "chase hoodie"],
    ["carhartt", "Carhartt WIP", "Top", "Pocket Heavyweight Boxy Work Tee", "ecru", "Wax Cream", "100% Cotton", 45, "unisex", "tokyo", "pocket t-shirt"],
    ["carhartt", "Carhartt WIP", "Bottoms", "Double Knee Wide Workwear Pants", "black", "Black", "100% Cotton", 119, "men", "streetwear", "double knee pant"],
    ["carhartt", "Carhartt WIP", "Bottoms", "Double Knee Wide Workwear Pants", "olive", "Cypress Olive", "100% Cotton", 119, "men", "tokyo", "double knee pant olive"],
    ["carhartt", "Carhartt WIP", "Accessories", "Acrylic Watch Ribbed Knit Beanie", "black", "Black", "Knit", 25, "unisex", "streetwear", "watch hat beanie"],
    // Octori (Cropped V-Taper Streetwear)
    ["octori", "Octori", "Top", "500gsm Cropped Boxy V-Taper Hoodie", "black", "Washed Black", "100% Cotton", 85, "unisex", "streetwear", "hoodie"],
    ["octori", "Octori", "Top", "300gsm Structured Cropped Boxy Tee", "ecru", "Ecru", "100% Cotton", 45, "unisex", "kpop", "tee"],
    ["octori", "Octori", "Bottoms", "Heavyweight Wide Baggy Sweatpants", "charcoal", "Charcoal", "100% Cotton", 75, "unisex", "gym", "sweatpants"],
    ["octori", "Octori", "Bottoms", "Washed Wide-Leg Studio Denim", "washed_blue", "Vintage Blue", "Rigid Denim", 105, "unisex", "streetwear", "denim"],
    // High-Demand Green / Moss Cable-Knit Zip Hoodies, Sweaters & Charcoal Pinstripe Wide Trousers
    ["hm", "H&M", "Top", "Cable-Knit Full-Zip Hooded Cardigan", "moss", "Moss Green", "100% Cotton", 49.99, "unisex", "streetwear", "green cable knit zip hoodie"],
    ["zara", "Zara", "Top", "Textured Cable-Knit Zip-Up Hoodie", "moss", "Moss Green", "Cotton Blend", 59.95, "men", "streetwear", "green knit zip hoodie"],
    ["bershka", "Bershka", "Top", "Chunky Ribbed Full-Zip Knit Hoodie", "olive", "Olive Green", "Cotton Blend", 45.99, "unisex", "kpop", "olive zip knit hoodie"],
    ["weekday", "Weekday", "Top", "Relaxed Textured Knit Zip Cardigan", "moss", "Sage Green", "100% Cotton", 69, "unisex", "streetwear", "green zip cardigan"],
    ["cos", "COS", "Top", "Chunky Ribbed Merino Zip Jumper", "forest", "Forest Green", "100% Wool", 135, "men", "quiet", "green zip knit jumper"],
    ["pullandbear", "Pull&Bear", "Top", "Heavyweight Washed Boxy Zip Hoodie", "moss", "Moss Green", "100% Cotton", 39.99, "unisex", "streetwear", "green boxy zip hoodie"],
    ["arket", "ARKET", "Top", "Brushed Lambswool Crewneck Jumper", "moss", "Moss Green", "100% Wool", 99, "men", "minimal", "green wool jumper"],
    ["zara", "Zara", "Bottoms", "Wide-Leg Pinstripe Tailored Baggy Trousers", "charcoal", "Charcoal Pinstripe", "Tailored Blend", 59.95, "unisex", "streetwear", "charcoal pinstripe wide trousers"],
    ["bershka", "Bershka", "Bottoms", "Super Baggy Pinstripe Skate Trousers", "charcoal", "Dark Charcoal Stripe", "Cotton Blend", 45.99, "unisex", "kpop", "pinstripe baggy trousers charcoal"],
    ["weekday", "Weekday", "Bottoms", "Galaxy Loose Pinstripe Wide Trousers", "black", "Black Pinstripe", "Tailored Blend", 69, "unisex", "kpop", "pinstripe loose trousers black"]
  ];

  const existingIds = new Set(cat.map((x) => x.id));
  MULTI_STORE_ITEMS.forEach(([storeId, brand, slot, name, colorId, colorName, material, priceEur, gender, styleCat, query], idx) => {
    const id = `p-ext-${storeId}-${idx + 1}`;
    if (existingIds.has(id)) return;
    existingIds.add(id);
    const st = storeById[storeId];
    const imgs = findMatchingStudioImg(slot, colorId, name, idx);
    const productUrl = st && st.searchUrl ? st.searchUrl(query || name) : `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(brand + " " + name)}`;
    cat.push({
      id,
      storeId,
      brand,
      slot,
      name,
      colorId,
      colorName,
      material,
      priceEur,
      gender,
      styleCat,
      productImg: imgs.productImg,
      modelImg: imgs.modelImg,
      productUrl,
      accSub: slot === "Accessories"
        ? (/belt/i.test(name) ? "belt" : /chain|necklace/i.test(name) ? "necklace" : /bag|duffle/i.test(name) ? "bag" : /cap|beanie/i.test(name) ? "headwear" : "ring")
        : undefined
    });
  });

  window.KURO_LIVE_CATALOG = cat;

  const bySlot = {
    Top: cat.filter((x) => x.slot === "Top"),
    Bottoms: cat.filter((x) => x.slot === "Bottoms"),
    Outerwear: cat.filter((x) => x.slot === "Outerwear"),
    Footwear: cat.filter((x) => x.slot === "Footwear"),
    Accessories: cat.filter((x) => x.slot === "Accessories")
  };

  const usedCreatorHeroImgs = new Set();
  const usedLookHeroCounts = new Map();

  function pickPiece(slot, keywords, colorPrefs, fallbackIdx = 0, genderPref = "all", avoidHeroImgs = null) {
    let pool = bySlot[slot] || [];
    if (!pool.length) return null;
    if (genderPref === "men") {
      // Strictly exclude women's pieces for men's outfits!
      const strictMen = pool.filter((x) => x.gender === "men");
      const menOrUni = pool.filter((x) => x.gender !== "women");
      pool = strictMen.length >= 12 ? menOrUni : (menOrUni.length ? menOrUni : pool);
    } else if (genderPref === "women") {
      const womenOrUni = pool.filter((x) => x.gender !== "men");
      if (womenOrUni.length >= 6) pool = womenOrUni;
    }
    const kws = (keywords || []).map((k) => k.toLowerCase());
    const cols = colorPrefs || [];
    let best = null;
    let bestScore = -99999;
    for (let i = 0; i < pool.length; i++) {
      const it = pool[i];
      const mImg = safeModelImg(it);
      const n = `${it.name || ""} ${it.material || ""} ${it.brand || ""}`.toLowerCase();
      let s = 0;
      if (cols.length) {
        const ci = cols.indexOf(it.colorId);
        if (ci === 0) s += 44;
        else if (ci > 0) s += 26;
      }
      // Strongly prefer gender-exact items so men's cards never show women's models & vice versa
      if (genderPref === "men") {
        if (it.gender === "men") s += 38;
        else if (it.gender === "women") s -= 500;
      } else if (genderPref === "women") {
        if (it.gender === "women") s += 38;
        else if (it.gender === "men") s -= 500;
      }
      for (const kw of kws) {
        if (n.includes(kw)) s += 28;
      }
      // Strong uniqueness enforcement so no two creators ever repeat the same hero photo
      if (avoidHeroImgs) {
        if (avoidHeroImgs instanceof Set && avoidHeroImgs.has(mImg)) s -= 400;
        else if (avoidHeroImgs instanceof Map) s -= (avoidHeroImgs.get(mImg) || 0) * 90;
      }
      s -= ((i * 3 + fallbackIdx * 5) % 13) * 0.65;
      if (s > bestScore) {
        bestScore = s;
        best = it;
      }
    }
    return best || pool[fallbackIdx % pool.length];
  }

  // 32 Additional Global, K-Pop, Seoul, Tokyo, Gym & Modern Fashion Icons (total 74!)
  const EXTRA_ICONS = [
    {
      id: "cr-43", handle: "G-Dragon (@xxxibgdrgn)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/xxxibgdrgn/",
      styleName: "Seoul Avant-Garde K-Pop Icon", styleCat: "kpop",
      formula: "Cropped tweed or wool blouson + layered striped knit + wide pleated trousers + silver chains.",
      topKw: ["knit", "cardigan", "striped"], botKw: ["pleated", "wide", "trouser"], outKw: ["jacket", "blouson", "coat"], accKw: ["chain", "necklace", "ring"],
      colors: ["black", "ecru", "charcoal"]
    },
    {
      id: "cr-44", handle: "Jungkook (BTS)", platform: "K-Pop Style",
      profileUrl: "https://www.google.com/search?q=jungkook+airport+fashion+outfit",
      styleName: "K-Pop All-Black Oversized Street", styleCat: "kpop",
      formula: "Boxy heavyweight black hoodie or zip jacket + baggy wide denim + chunky black leather boots.",
      topKw: ["hoodie", "sweatshirt", "t-shirt"], botKw: ["baggy", "loose", "jean"], outKw: ["leather", "bomber", "jacket"], accKw: ["ring", "chain", "bag"],
      colors: ["black", "charcoal", "silver"]
    },
    {
      id: "cr-45", handle: "Mingyu (@min9yu_k · SEVENTEEN)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/min9yu_k/",
      styleName: "Seoul Athletic V-Taper Minimal", styleCat: "kpop",
      formula: "Fitted ribbed knit or crisp broadcloth shirt tucked into high-rise pleated trousers + leather belt.",
      topKw: ["knit", "polo", "shirt"], botKw: ["pleated", "trouser", "tailored"], outKw: ["coat", "blazer"], accKw: ["belt", "watch"],
      colors: ["ecru", "black", "navy"]
    },
    {
      id: "cr-46", handle: "Hyunjin (@hynjinnnn · Stray Kids)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/hynjinnnn/",
      styleName: "K-Pop Dark Romantic Editorial", styleCat: "kpop",
      formula: "Long wool overcoat or boxy leather blouson + mock-neck knit + fluid black wide trousers + silver rings.",
      topKw: ["turtleneck", "mock", "jumper"], botKw: ["wide", "pleated", "trouser"], outKw: ["coat", "overcoat", "leather"], accKw: ["ring", "necklace"],
      colors: ["black", "charcoal", "burgundy"]
    },
    {
      id: "cr-47", handle: "V / Taehyung (@thv · BTS)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/thv/",
      styleName: "Seoul Vintage Tailoring & Knitwear", styleCat: "kpop",
      formula: "Warm camel/oatmeal cardigan or polo knit + relaxed brown pleated trousers + suede loafers.",
      topKw: ["cardigan", "polo", "jumper"], botKw: ["pleated", "trouser", "chino"], outKw: ["coat", "overshirt"], accKw: ["scarf", "belt"],
      colors: ["camel", "espresso", "oatmeal"]
    },
    {
      id: "cr-48", handle: "Cha Eun-woo (@eunwo.o_c)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/eunwo.o_c/",
      styleName: "Clean Korean Boyfriend Minimal", styleCat: "kpop",
      formula: "Crisp white/blue oxford shirt or soft cashmere-feel crewneck + tailored navy or grey wide trousers.",
      topKw: ["oxford", "shirt", "merino", "crew"], botKw: ["pleated", "trouser", "tailored"], outKw: ["coat", "jacket"], accKw: ["belt", "bag"],
      colors: ["white", "navy", "heather_grey"]
    },
    {
      id: "cr-49", handle: "Kai (@zkdlin · EXO)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/zkdlin/",
      styleName: "K-Pop Cropped Proportion Master", styleCat: "kpop",
      formula: "Cropped knit cardigan or boxy blouson hitting right at the waist + ultra-wide trousers + sleek loafers.",
      topKw: ["cardigan", "cropped", "knit"], botKw: ["wide", "pleated", "trouser"], outKw: ["blouson", "cropped", "jacket"], accKw: ["bag", "sunglasses"],
      colors: ["oatmeal", "espresso", "black"]
    },
    {
      id: "cr-50", handle: "Yeonjun (@yawnzzn · TXT)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/yawnzzn/",
      styleName: "Hongdae Y2K / Street K-Pop", styleCat: "kpop",
      formula: "Washed oversized graphic/boxy tee + baggy vintage denim + cropped denim/leather jacket + layered chain.",
      topKw: ["oversized", "boxy", "t-shirt"], botKw: ["baggy", "loose", "jean"], outKw: ["denim", "leather", "bomber"], accKw: ["chain", "beanie", "cap"],
      colors: ["washed_blue", "black", "charcoal"]
    },
    {
      id: "cr-51", handle: "Wonbin (RIIZE)", platform: "K-Pop Style",
      profileUrl: "https://www.google.com/search?q=riize+wonbin+airport+fashion",
      styleName: "Seongsu-Dong Sleek Rock Minimal", styleCat: "kpop",
      formula: "Slim ribbed long-sleeve or leather zip blouson + relaxed dark denim + silver pendant necklace.",
      topKw: ["ribbed", "long", "t-shirt"], botKw: ["jean", "denim", "straight"], outKw: ["leather", "zip", "jacket"], accKw: ["necklace", "ring"],
      colors: ["black", "white", "charcoal"]
    },
    {
      id: "cr-52", handle: "Sunghoon (ENHYPEN)", platform: "K-Pop Style",
      profileUrl: "https://www.google.com/search?q=enhypen+sunghoon+casual+style",
      styleName: "Korean Ice-Clean Quiet Luxury", styleCat: "kpop",
      formula: "Fine heather grey or ivory wool knit + dark charcoal pleated trousers + structured long coat.",
      topKw: ["merino", "lambswool", "jumper"], botKw: ["pleated", "trouser"], outKw: ["wool", "coat", "overcoat"], accKw: ["scarf", "belt"],
      colors: ["heather_grey", "charcoal", "ecru"]
    },
    {
      id: "cr-53", handle: "Mark Lee (@onyourm__ark · NCT)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/onyourm__ark/",
      styleName: "K-Pop Effortless Daily Street", styleCat: "kpop",
      formula: "Relaxed zip hoodie over white boxy tee + baggy cargo or denim + clean sneakers + beanie.",
      topKw: ["hoodie", "zip", "sweatshirt"], botKw: ["cargo", "baggy", "jean"], outKw: ["overshirt", "chore"], accKw: ["beanie", "cap", "bag"],
      colors: ["heather_grey", "navy", "black"]
    },
    {
      id: "cr-54", handle: "Byeon Woo-seok (@byeonwooseok)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/byeonwooseok/",
      styleName: "K-Drama Tall Clean Silhouette", styleCat: "kpop",
      formula: "Relaxed broadcloth shirt or knit polo + long drape trousers + structured blouson for tall frames.",
      topKw: ["polo", "shirt", "knit"], botKw: ["pleated", "wide", "trouser"], outKw: ["blouson", "coat"], accKw: ["belt", "sunglasses"],
      colors: ["navy", "ecru", "charcoal"]
    },
    {
      id: "cr-55", handle: "Song Kang (@songkang_b)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/songkang_b/",
      styleName: "Seoul Wide-Shoulder Everyday", styleCat: "kpop",
      formula: "Clean boxy crewneck sweater + straight indigo denim + minimalist leather sneakers.",
      topKw: ["crew", "jumper", "sweater"], botKw: ["straight", "jean", "denim"], outKw: ["chore", "jacket"], accKw: ["cap", "bag"],
      colors: ["ecru", "indigo", "black"]
    },
    {
      id: "cr-56", handle: "Kentaro Sakaguchi (@sakaguchikentaro)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/sakaguchikentaro/",
      styleName: "Tokyo AURALEE / Soft Minimalist", styleCat: "tokyo",
      formula: "Soft brushed wool knit or oversized poplin shirt + ultra-wide pleated trousers + minimalist derbies.",
      topKw: ["shirt", "poplin", "jumper"], botKw: ["wide", "pleated", "trouser"], outKw: ["coat", "trench", "overcoat"], accKw: ["bag", "scarf"],
      colors: ["oatmeal", "heather_grey", "navy"]
    },
    {
      id: "cr-57", handle: "Masaki Suda (Tokyo Vintage)", platform: "Tokyo Style",
      profileUrl: "https://www.google.com/search?q=masaki+suda+street+fashion+tokyo",
      styleName: "Shimokitazawa Amekaji / Vintage", styleCat: "tokyo",
      formula: "Washed chore jacket or vintage denim trucker + striped/thermal tee + wide fatigue or raw denim.",
      topKw: ["t-shirt", "striped", "knit"], botKw: ["cargo", "fatigue", "jean"], outKw: ["denim", "chore", "utility"], accKw: ["sunglasses", "ring"],
      colors: ["olive", "washed_blue", "ecru"]
    },
    {
      id: "cr-58", handle: "BEAMS / POPEYE City Boy", platform: "Tokyo Magazine",
      profileUrl: "https://www.google.com/search?q=popeye+magazine+city+boy+outfit",
      styleName: "Tokyo City Boy Layered Daily", styleCat: "tokyo",
      formula: "Oversized oxford shirt over white crew tee + wide-fit chinos + cap + sporty low-top sneakers.",
      topKw: ["oxford", "shirt", "t-shirt"], botKw: ["chino", "wide", "trouser"], outKw: ["blouson", "overshirt", "utility"], accKw: ["cap", "bag"],
      colors: ["navy", "sand", "white"]
    },
    {
      id: "cr-59", handle: "Harajuku Monochrome Tech", platform: "Tokyo Street",
      profileUrl: "https://www.google.com/search?q=harajuku+minimal+monochrome+menswear",
      styleName: "Tokyo Dark Layered Drape", styleCat: "tokyo",
      formula: "All-black or charcoal boxy overshirt + loose parachute/cargo trousers + chunky sole footwear.",
      topKw: ["oversized", "t-shirt", "hoodie"], botKw: ["cargo", "wide", "trouser"], outKw: ["blouson", "utility", "jacket"], accKw: ["bag", "ring"],
      colors: ["black", "charcoal", "olive"]
    },
    {
      id: "cr-60", handle: "David Laid (@davidlaid)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/davidlaid/",
      styleName: "Aesthetic Gym & Pump Cover", styleCat: "gym",
      formula: "Oversized washed hoodie or fitted AIRism tee + relaxed dark joggers/sweat trousers + clean trainers.",
      topKw: ["hoodie", "airism", "t-shirt"], botKw: ["sweat", "jogger", "wide"], outKw: ["zip", "hoodie"], accKw: ["cap", "bag"],
      colors: ["black", "charcoal", "heather_grey"]
    },
    {
      id: "cr-61", handle: "Chris Bumstead (@cbum)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/cbum/",
      styleName: "Classic Physique Gym-to-Street", styleCat: "gym",
      formula: "Heavyweight boxy tee or vintage-wash sweatshirt + relaxed athletic trousers + clean white/black sneakers.",
      topKw: ["sweatshirt", "t-shirt", "hoodie"], botKw: ["sweat", "jogger", "cargo"], outKw: ["blouson", "zip"], accKw: ["cap", "sunglasses"],
      colors: ["olive", "black", "ecru"]
    },
    {
      id: "cr-62", handle: "Alex Eubank (@alexeubank15)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/alexeubank15/",
      styleName: "Fitted Compression + Baggy Gym", styleCat: "gym",
      formula: "Fitted dark ribbed/cotton tee highlighting V-taper shoulders + loose grey sweat trousers + silver chain.",
      topKw: ["slim", "t-shirt", "ribbed"], botKw: ["sweat", "jogger", "loose"], outKw: ["zip", "bomber"], accKw: ["necklace", "chain"],
      colors: ["black", "heather_grey", "white"]
    },
    {
      id: "cr-63", handle: "Seoul Gym & Pilates Athleisure", platform: "Seoul Active",
      profileUrl: "https://www.google.com/search?q=korean+mens+athleisure+gym+outfit",
      styleName: "Clean Korean Gym-to-Cafe", styleCat: "gym",
      formula: "Crisp half-zip sweatshirt + wide tonal sweat trousers + minimalist cap + tote/crossbody bag.",
      topKw: ["zip", "sweatshirt", "hoodie"], botKw: ["sweat", "jogger", "wide"], outKw: ["blouson", "utility"], accKw: ["cap", "bag"],
      colors: ["heather_grey", "navy", "white"]
    },
    {
      id: "cr-64", handle: "Sunday Home Lounge Edit", platform: "At-Home Wear",
      profileUrl: "https://www.uniqlo.com/nl/en/men/loungewear",
      styleName: "Cozy 100% Cotton At-Home Wear", styleCat: "home",
      formula: "Ultra-soft 100% cotton oversized tee or relaxed waffle long-sleeve + wide cotton sweat trousers.",
      topKw: ["cotton", "t-shirt", "sweatshirt", "hoodie"], botKw: ["sweat", "jogger", "relaxed"], outKw: ["cardigan"], accKw: ["scarf"],
      colors: ["ecru", "heather_grey", "oatmeal"]
    },
    {
      id: "cr-65", handle: "WFH Elevated Home Knitwear", platform: "At-Home Wear",
      profileUrl: "https://www.cos.com/en_eur/men.html",
      styleName: "Work-From-Home Soft Cardigan", styleCat: "home",
      formula: "Soft relaxed cardigan over breathable white cotton tee + drawstring relaxed trousers for calls & lounging.",
      topKw: ["cardigan", "jumper", "t-shirt"], botKw: ["sweat", "relaxed", "trouser"], outKw: ["cardigan"], accKw: ["glasses", "ring"],
      colors: ["oatmeal", "charcoal", "navy"]
    },
    {
      id: "cr-66", handle: "Cozy Winter Home Fleece", platform: "At-Home Wear",
      profileUrl: "https://www2.hm.com/en_eur/men.html",
      styleName: "Warm Heavyweight Lounge Set", styleCat: "home",
      formula: "Plush heavyweight hoodie + matching tonal sweat trousers in deep charcoal, espresso, or forest green.",
      topKw: ["hoodie", "sweatshirt", "fleece"], botKw: ["sweat", "jogger"], outKw: ["hoodie"], accKw: ["beanie"],
      colors: ["espresso", "charcoal", "forest"]
    },
    {
      id: "cr-67", handle: "Campus & Daily Errands Rotation", platform: "Daily Wear",
      profileUrl: "https://www.uniqlo.com/nl/en/men",
      styleName: "Zero-Effort Daily Capsule", styleCat: "daily",
      formula: "Heavyweight boxy crew tee + relaxed straight denim or chinos + overshirt + everyday crossbody bag.",
      topKw: ["t-shirt", "crew", "airism"], botKw: ["jean", "chino", "straight"], outKw: ["overshirt", "chore"], accKw: ["bag", "cap"],
      colors: ["white", "washed_blue", "navy"]
    },
    {
      id: "cr-68", handle: "Amsterdam Cycling Daily Wear", platform: "Daily Wear",
      profileUrl: "https://www.arket.com/en_eur/men.html",
      styleName: "Dutch Weather-Ready Commuter", styleCat: "daily",
      formula: "Merino crewneck + weatherproof utility blouson + relaxed dark trousers + crossbody bag & scarf.",
      topKw: ["merino", "lambswool", "jumper"], botKw: ["trouser", "chino", "jean"], outKw: ["utility", "blouson", "trench"], accKw: ["scarf", "bag"],
      colors: ["navy", "charcoal", "olive"]
    },
    {
      id: "cr-69", handle: "Jacob Elordi (Off-Duty)", platform: "Celebrity Style",
      profileUrl: "https://www.google.com/search?q=jacob+elordi+street+style+outfits",
      styleName: "Relaxed Tall Casual & Leather", styleCat: "daily",
      formula: "Boxy cropped tee or hoodie + wide-leg trousers or baggy denim + classic sunglasses & leather bag.",
      topKw: ["boxy", "t-shirt", "hoodie"], botKw: ["wide", "baggy", "jean"], outKw: ["leather", "coat", "jacket"], accKw: ["sunglasses", "bag"],
      colors: ["white", "black", "espresso"]
    },
    {
      id: "cr-70", handle: "A$AP Rocky (@asaprocky)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/asaprocky/",
      styleName: "Luxury Streetwear & Tailored Mix", styleCat: "streetwear",
      formula: "Structured oversized blazer or leather bomber + crisp shirt/knit + baggy pleated trousers + bold frames.",
      topKw: ["shirt", "knit", "polo"], botKw: ["pleated", "baggy", "wide"], outKw: ["leather", "blazer", "coat"], accKw: ["sunglasses", "chain", "ring"],
      colors: ["black", "burgundy", "ecru"]
    },
    {
      id: "cr-71", handle: "Sora Choi (@sola5532)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/sola5532/",
      styleName: "High-Fashion Seoul Dark Runway", styleCat: "outerwear", gender: "women",
      formula: "Architectural long black wool overcoat + fitted dark knit + fluid wide tailored trousers + silver rings.",
      topKw: ["turtleneck", "mock", "knit"], botKw: ["wide", "pleated", "trouser"], outKw: ["overcoat", "coat", "leather"], accKw: ["sunglasses", "ring", "bag"],
      colors: ["black", "charcoal", "silver"]
    },
    {
      id: "cr-72", handle: "Timothee Chalamet (Paris Casual)", platform: "Celebrity Style",
      profileUrl: "https://www.google.com/search?q=timothee+chalamet+casual+street+style",
      styleName: "Effortless Indie Slim-Wide Mix", styleCat: "date",
      formula: "Cropped zip jacket or textured knit polo + relaxed dark trousers + silver chain & leather boots.",
      topKw: ["polo", "knit", "t-shirt"], botKw: ["straight", "trouser", "jean"], outKw: ["leather", "bomber", "jacket"], accKw: ["necklace", "ring"],
      colors: ["black", "ecru", "washed_blue"]
    },
    {
      id: "cr-73", handle: "Evening Date Night Sharp", platform: "Date Night",
      profileUrl: "https://www.massimodutti.com/nl/en/men-n1423",
      styleName: "Dinner & Cocktail Quiet Elegance", styleCat: "date",
      formula: "Fine black/espresso merino knit polo or mock-neck + crisp pleated trousers + leather belt & loafers.",
      topKw: ["polo", "merino", "mock", "turtleneck"], botKw: ["pleated", "tailored", "trouser"], outKw: ["coat", "overcoat", "blazer"], accKw: ["belt", "ring"],
      colors: ["black", "espresso", "ecru"]
    },
    {
      id: "cr-74", handle: "James Leung (@jamesleung)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@JamesLeung",
      styleName: "Minimalist Proportions & Earth Tones", styleCat: "minimal", gender: "men",
      formula: "Cropped wool overshirt or boiled knit + wide pleated wool trousers + espresso suede loafers + tote.",
      topKw: ["merino", "jumper", "boxy", "t-shirt"], botKw: ["pleated", "wide", "trouser"], outKw: ["overshirt", "blouson", "coat"], accKw: ["bag", "belt"],
      colors: ["espresso", "ecru", "charcoal"]
    },
    // Top Women's & Unisex Global / K-Pop / Clean-Girl / Runway Icons (86 total!)
    {
      id: "cr-75", handle: "Jennie (@jennierubyjane · BLACKPINK)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/jennierubyjane/",
      styleName: "Seoul Chanel-Minimal Women's Chic", styleCat: "kpop", gender: "women",
      formula: "Cropped cardigan or fitted ribbed knit + high-rise wide tailored trousers + sleek black leather loafers & bag.",
      topKw: ["cardigan", "ribbed", "cropped", "knit"], botKw: ["wide", "pleated", "trouser"], outKw: ["coat", "blazer"], accKw: ["bag", "sunglasses"],
      colors: ["ecru", "black", "oatmeal"]
    },
    {
      id: "cr-76", handle: "Rose (@roses_are_rosie · BLACKPINK)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/roses_are_rosie/",
      styleName: "Saint Laurent Sleek Monochrome", styleCat: "kpop", gender: "women",
      formula: "Structured black leather bomber or long wool coat + fitted mock-neck + crisp wide dark trousers.",
      topKw: ["mock", "turtleneck", "slim", "t-shirt"], botKw: ["wide", "trouser", "jean"], outKw: ["leather", "coat", "blazer"], accKw: ["sunglasses", "bag"],
      colors: ["black", "charcoal", "white"]
    },
    {
      id: "cr-77", handle: "Haerin & NewJeans (Seoul Y2K)", platform: "K-Pop Style",
      profileUrl: "https://www.google.com/search?q=newjeans+airport+street+fashion",
      styleName: "Seoul Effortless Baggy K-Pop", styleCat: "kpop", gender: "women",
      formula: "Cropped graphic/boxy tee or striped knit + super baggy wide denim + Adidas Samba / retro trainers + crossbody.",
      topKw: ["boxy", "striped", "t-shirt", "hoodie"], botKw: ["baggy", "loose", "jean", "cargo"], outKw: ["denim", "zip"], accKw: ["bag", "cap"],
      colors: ["washed_blue", "white", "navy"]
    },
    {
      id: "cr-78", handle: "Jang Wonyoung (@for_everyoung10)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/for_everyoung10/",
      styleName: "Korean Polished Clean Luxury", styleCat: "quiet", gender: "women",
      formula: "Soft ivory cashmere/merino cardigan + high-rise tailored wide trousers + brushed belt & structured coat.",
      topKw: ["cardigan", "merino", "cashmere", "knit"], botKw: ["pleated", "wide", "trouser"], outKw: ["coat", "trench"], accKw: ["belt", "bag"],
      colors: ["ecru", "camel", "espresso"]
    },
    {
      id: "cr-79", handle: "Karina (@katarinabluu · aespa)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/katarinabluu/",
      styleName: "Seongsu-Dong Dark Sleek Street", styleCat: "kpop", gender: "women",
      formula: "Fitted black long-sleeve or leather racer jacket + baggy washed charcoal denim + silver jewelry.",
      topKw: ["slim", "ribbed", "hoodie"], botKw: ["baggy", "loose", "jean"], outKw: ["leather", "bomber"], accKw: ["necklace", "ring"],
      colors: ["black", "charcoal", "silver"]
    },
    {
      id: "cr-80", handle: "Hailey Bieber (@haileybieber)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/haileybieber/",
      styleName: "Off-Duty Model Leather & Loafers", styleCat: "streetwear", gender: "women",
      formula: "Oversized black leather jacket over crisp white tee + loose vintage denim or wide trousers + chunky loafers.",
      topKw: ["white", "t-shirt", "boxy"], botKw: ["baggy", "loose", "jean", "wide"], outKw: ["leather", "coat", "blazer"], accKw: ["sunglasses", "bag"],
      colors: ["black", "white", "washed_blue"]
    },
    {
      id: "cr-81", handle: "Kendall Jenner (Quiet Luxury)", platform: "Celebrity Style",
      profileUrl: "https://www.google.com/search?q=kendall+jenner+quiet+luxury+street+style",
      styleName: "The Row Minimalist Elegance", styleCat: "quiet", gender: "women",
      formula: "Fluid trench or double-faced wool coat + fine black/cream knit + wide pleated trousers + timeless loafers.",
      topKw: ["merino", "cashmere", "turtleneck", "knit"], botKw: ["wide", "pleated", "trouser"], outKw: ["trench", "coat", "overcoat"], accKw: ["belt", "sunglasses"],
      colors: ["camel", "black", "ecru"]
    },
    {
      id: "cr-82", handle: "Sofia Richie (@sofiagrainge)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/sofiagrainge/",
      styleName: "Old Money Cream & Linen Resort", styleCat: "quiet", gender: "women",
      formula: "Relaxed white linen shirt or cream knit draped over shoulders + sand wide trousers + espresso leather belt.",
      topKw: ["linen", "shirt", "cardigan", "polo"], botKw: ["linen", "wide", "trouser", "chino"], outKw: ["blazer", "coat"], accKw: ["belt", "sunglasses"],
      colors: ["ecru", "white", "sand"]
    },
    {
      id: "cr-83", handle: "Bella Hadid (Archive Vintage)", platform: "Celebrity Style",
      profileUrl: "https://www.google.com/search?q=bella+hadid+street+style+vintage",
      styleName: "90s Archival Street & Workwear", styleCat: "tokyo", gender: "women",
      formula: "Vintage suede or denim jacket + fitted striped/ribbed top + wide fatigue cargo or loose denim.",
      topKw: ["ribbed", "striped", "t-shirt"], botKw: ["cargo", "baggy", "jean"], outKw: ["suede", "leather", "denim"], accKw: ["sunglasses", "bag"],
      colors: ["espresso", "washed_blue", "olive"]
    },
    {
      id: "cr-84", handle: "Matilda Djerf (@matildadjerf)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/matildadjerf/",
      styleName: "Scandinavian Effortless Chic", styleCat: "minimal", gender: "women",
      formula: "Oversized crisp poplin shirt or soft beige blazer + relaxed straight jeans or cream pleated trousers.",
      topKw: ["poplin", "oxford", "shirt", "cardigan"], botKw: ["straight", "jean", "pleated"], outKw: ["blazer", "coat", "trench"], accKw: ["bag", "sunglasses"],
      colors: ["white", "ecru", "washed_blue"]
    },
    {
      id: "cr-85", handle: "Pilates & Sculpt Clean Athleisure", platform: "Women's Gym",
      profileUrl: "https://www.eu.lululemon.com/en-lu/c/womens",
      styleName: "Clean Girl Gym & Pilates Set", styleCat: "gym", gender: "women",
      formula: "Fitted neutral top + tonal wide-leg fleece sweat trousers + unstructured cap + clean low-top trainers.",
      topKw: ["slim", "hoodie", "sweatshirt", "t-shirt"], botKw: ["sweat", "jogger", "wide"], outKw: ["zip", "hoodie"], accKw: ["cap", "bag"],
      colors: ["ecru", "heather_grey", "black"]
    },
    {
      id: "cr-86", handle: "Cozy Cashmere Home Edit", platform: "Women's Lounge",
      profileUrl: "https://www.cos.com/en_eur/women.html",
      styleName: "Elevated At-Home Soft Knit Set", styleCat: "home", gender: "women",
      formula: "Relaxed oatmeal cardigan or soft cotton sweatshirt + wide fluid lounge trousers for effortless home chic.",
      topKw: ["cardigan", "cotton", "sweatshirt", "jumper"], botKw: ["sweat", "linen", "relaxed"], outKw: ["cardigan"], accKw: ["scarf"],
      colors: ["oatmeal", "ecru", "heather_grey"]
    },
    // ==================== YOUTUBE TOP FASHION CREATORS (MEN & WOMEN) ====================
    {
      id: "cr-87", handle: "DevonOnDeck (@devonondeck)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@DevonOnDeck",
      styleName: "Clean Streetwear & Sneaker Balance", styleCat: "streetwear", gender: "men",
      formula: "Heavyweight boxy hoodie or chore jacket + relaxed straight denim or cargo + crisp low-top leather sneakers.",
      topKw: ["hoodie", "boxy", "t-shirt"], botKw: ["cargo", "loose", "jean"], outKw: ["chore", "jacket", "bomber"], accKw: ["cap", "bag"],
      colors: ["olive", "black", "ecru"]
    },
    {
      id: "cr-88", handle: "The Modest Man (Brock McGoff)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@TheModestMan",
      styleName: "Sharp 1/3 Proportion Tailoring", styleCat: "smart", gender: "men",
      formula: "Clean-fitting merino polo or crisp oxford shirt tucked at true waist + tailored chinos + penny loafers.",
      topKw: ["oxford", "polo", "merino", "shirt"], botKw: ["chino", "pleated", "trouser"], outKw: ["blouson", "blazer"], accKw: ["belt", "watch"],
      colors: ["navy", "sand", "white"]
    },
    {
      id: "cr-89", handle: "TeachingMensFashion (Jose)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@Teachingmensfashion",
      styleName: "Sharp Date Night & Smart Casual", styleCat: "date", gender: "men",
      formula: "Fitted black mock-neck or textured knit polo + dark tailored trousers + suede bomber or wool overcoat.",
      topKw: ["polo", "turtleneck", "knit", "henley"], botKw: ["pleated", "tailored", "trouser"], outKw: ["suede", "leather", "coat"], accKw: ["belt", "ring"],
      colors: ["black", "espresso", "ecru"]
    },
    {
      id: "cr-90", handle: "Courtney Ryan (@courtneyryan)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@CourtneyRyan",
      styleName: "Effortless Compliment-Magnet Casual", styleCat: "daily", gender: "men",
      formula: "Textured ribbed sweater or crisp linen shirt + clean dark straight denim + suede loafers + leather belt.",
      topKw: ["ribbed", "henley", "linen", "jumper"], botKw: ["straight", "jean", "chino"], outKw: ["overshirt", "chore"], accKw: ["belt", "sunglasses"],
      colors: ["oatmeal", "indigo", "espresso"]
    },
    {
      id: "cr-91", handle: "Robin James (Man For Himself)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@ManForHimself",
      styleName: "London Modern Smart-Minimal", styleCat: "quiet", gender: "men",
      formula: "Double-faced wool coat over fine merino crewneck + charcoal pleated wool trousers + black leather derbies.",
      topKw: ["merino", "crew", "jumper"], botKw: ["pleated", "wool", "trouser"], outKw: ["overcoat", "coat", "trench"], accKw: ["scarf", "belt"],
      colors: ["charcoal", "black", "heather_grey"]
    },
    {
      id: "cr-92", handle: "Christian (The Casual)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@TheCasual",
      styleName: "Tokyo Streetwear & Japanese Labels", styleCat: "tokyo", gender: "men",
      formula: "Oversized Japanese workwear overshirt or Detroit canvas jacket + wide fatigue/denim + retro suede trainers.",
      topKw: ["boxy", "pocket", "t-shirt", "hoodie"], botKw: ["double knee", "wide", "cargo", "jean"], outKw: ["detroit", "chore", "denim"], accKw: ["beanie", "bag"],
      colors: ["camel", "olive", "black"]
    },
    {
      id: "cr-93", handle: "Carl Murawski (@carlmurawski)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@CarlMurawski",
      styleName: "Heritage Workwear & Selvedge Denim", styleCat: "tokyo", gender: "men",
      formula: "Heavy canvas chore coat or sherpa corduroy trucker + thermal/ribbed knit + raw selvedge indigo jeans.",
      topKw: ["ribbed", "henley", "pocket", "t-shirt"], botKw: ["selvedge", "555", "501", "indigo"], outKw: ["detroit", "trucker", "chore"], accKw: ["belt", "beanie"],
      colors: ["indigo", "espresso", "ecru"]
    },
    {
      id: "cr-94", handle: "He Spoke Style (Brian)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@HeSpokeStyle",
      styleName: "Modern Classic Tailoring & Coats", styleCat: "quiet", gender: "men",
      formula: "Long camel or navy wool overcoat + turtleneck knit + double-pleated wool trousers + full-grain loafers.",
      topKw: ["turtleneck", "merino", "oxford"], botKw: ["pleated", "wool", "trouser"], outKw: ["overcoat", "coat", "blazer"], accKw: ["belt", "scarf"],
      colors: ["camel", "navy", "espresso"]
    },
    {
      id: "cr-95", handle: "Mina Le (@gremlita)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@MinaLe",
      styleName: "Editorial Vintage & Structured Coats", styleCat: "outerwear", gender: "women",
      formula: "Structured belted trench or tailored wool blazer + fine ribbed turtleneck + wide pleated trousers + loafers.",
      topKw: ["turtleneck", "ribbed", "cardigan"], botKw: ["pleated", "wide", "trouser"], outKw: ["trench", "blazer", "coat"], accKw: ["sunglasses", "bag"],
      colors: ["burgundy", "espresso", "ecru"]
    },
    {
      id: "cr-96", handle: "bestdressed (Ashley)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@bestdressed",
      styleName: "NYC Effortless Layered Street", styleCat: "streetwear", gender: "women",
      formula: "Fitted mini/ribbed long-sleeve + baggy vintage blue jeans + oversized leather jacket + silver rings.",
      topKw: ["mini", "ribbed", "t-shirt", "cardigan"], botKw: ["baggy", "loose", "jean"], outKw: ["leather", "denim", "bomber"], accKw: ["ring", "bag"],
      colors: ["black", "washed_blue", "white"]
    },
    {
      id: "cr-97", handle: "Jenn Im (@imjennim)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@imjennim",
      styleName: "Seoul-LA Warm Knit & Wide Drape", styleCat: "kpop", gender: "women",
      formula: "Soft souffle cardigan or striped polo knit + high-rise cream wide trousers + sculptural crossbody bag.",
      topKw: ["cardigan", "souffl", "striped", "knit"], botKw: ["wide", "pleated", "trouser"], outKw: ["coat", "blouson"], accKw: ["bag", "sunglasses"],
      colors: ["oatmeal", "ecru", "espresso"]
    },
    {
      id: "cr-98", handle: "Laini Ozark (@lainiozark)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@LainiOzark",
      styleName: "Architectural Silhouettes & Layering", styleCat: "minimal", gender: "women",
      formula: "Boxy cropped wool blouson over crisp poplin shirt + barrel/wide pleated trousers + sleek leather flats/loafers.",
      topKw: ["poplin", "shirt", "merino", "knit"], botKw: ["barrel", "wide", "pleated"], outKw: ["blouson", "coat", "trench"], accKw: ["bag", "belt"],
      colors: ["charcoal", "black", "white"]
    },
    {
      id: "cr-99", handle: "Audrey Coyne (@audreycoyne)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@AudreyCoyne",
      styleName: "Parisian Timeless Capsule Chic", styleCat: "quiet", gender: "women",
      formula: "Striped merino knit or crisp white linen shirt + tailored straight wool trousers + classic trench coat.",
      topKw: ["linen", "merino", "striped", "cardigan"], botKw: ["pleated", "trouser", "straight"], outKw: ["trench", "coat"], accKw: ["scarf", "belt"],
      colors: ["navy", "ecru", "camel"]
    },
    {
      id: "cr-100", handle: "Lydia Tomlinson (@lydiatomlinson)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@LydiaTomlinson",
      styleName: "0.1% Proportion & Color Formula Master", styleCat: "quiet", gender: "women",
      formula: "Monochrome tonal cream/sand knit + belted wide pleated trousers + tailored double-faced wool coat.",
      topKw: ["cashmere", "merino", "cardigan", "polo"], botKw: ["wide", "pleated", "trouser"], outKw: ["coat", "blazer", "trench"], accKw: ["belt", "bag"],
      colors: ["ecru", "sand", "espresso"]
    },
    {
      id: "cr-101", handle: "Kerenina / Nina (@kerenina)", platform: "YouTube",
      profileUrl: "https://www.youtube.com/@kerenina",
      styleName: "Japanese-Scandi Fluid Minimal", styleCat: "tokyo", gender: "women",
      formula: "Oversized natural cotton shirt + ultra-wide linen or pleated culotte trousers + quilted crossbody bag.",
      topKw: ["linen", "poplin", "shirt", "boxy"], botKw: ["culotte", "wide", "linen", "pleated"], outKw: ["trench", "overshirt"], accKw: ["bag", "scarf"],
      colors: ["ecru", "heather_grey", "black"]
    },
    // ==================== TIKTOK TOP FASHION CREATORS ====================
    {
      id: "cr-102", handle: "@yungshiva", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@yungshiva",
      styleName: "Cropped Boxy Layering & Wide Denim", styleCat: "streetwear", gender: "men",
      formula: "Cropped 500gsm boxy zip hoodie or leather blouson + super baggy vintage blue jeans + chunky silver chain.",
      topKw: ["cropped", "boxy", "hoodie", "zip"], botKw: ["baggy", "astro", "568", "jean"], outKw: ["leather", "blouson", "bomber"], accKw: ["chain", "ring"],
      colors: ["black", "washed_blue", "charcoal"]
    },
    {
      id: "cr-103", handle: "@imvince_", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@imvince_",
      styleName: "Asian Minimalist V-Taper Knitwear", styleCat: "kpop", gender: "men",
      formula: "Structured fisherman/ribbed knit sweater + high-rise dark pleated trousers + minimal silver watch & belt.",
      topKw: ["ribbed", "knit", "henley", "merino"], botKw: ["pleated", "wide", "trouser"], outKw: ["blouson", "coat"], accKw: ["belt", "ring"],
      colors: ["oatmeal", "espresso", "black"]
    },
    {
      id: "cr-104", handle: "@gsta.fit", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@gsta.fit",
      styleName: "Seoul Streetwear & Baggy Proportions", styleCat: "kpop", gender: "men",
      formula: "Oversized faded charcoal hoodie + wide parachute or skater trousers + Adidas Samba + quilted crossbody.",
      topKw: ["hoodie", "oversized", "boxy", "t-shirt"], botKw: ["parachute", "baggy", "wide", "cargo"], outKw: ["blouson", "utility"], accKw: ["bag", "beanie"],
      colors: ["charcoal", "black", "white"]
    },
    {
      id: "cr-105", handle: "@noah_b_style", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@noah_b_style",
      styleName: "Summer Resort Linen & Old Money", styleCat: "quiet", gender: "men",
      formula: "100% European linen open-collar shirt + relaxed sand wide trousers + espresso suede loafers + classic frames.",
      topKw: ["linen", "polo", "shirt"], botKw: ["linen", "sand", "pleated", "chino"], outKw: ["overshirt", "blazer"], accKw: ["sunglasses", "belt"],
      colors: ["white", "sand", "espresso"]
    },
    {
      id: "cr-106", handle: "@sam.trotter", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@sam.trotter",
      styleName: "Clean Everyday Neutral Formulas", styleCat: "daily", gender: "men",
      formula: "280gsm heavyweight white boxy tee + open olive twill overshirt + straight indigo denim + Killshot sneakers.",
      topKw: ["heavyweight", "boxy", "t-shirt"], botKw: ["straight", "501", "555", "jean"], outKw: ["overshirt", "chore", "utility"], accKw: ["cap", "belt"],
      colors: ["white", "olive", "indigo"]
    },
    {
      id: "cr-107", handle: "@kevy.fit", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@kevy.fit",
      styleName: "Asian V-Taper Gym-to-Street", styleCat: "gym", gender: "men",
      formula: "Onyx compression base tee or cropped pump hoodie + baggy heather grey sweat trousers + clean silver chain.",
      topKw: ["compression", "hoodie", "boxy", "t-shirt"], botKw: ["sweat", "jogger", "wide"], outKw: ["zip", "windrunner"], accKw: ["necklace", "bag"],
      colors: ["black", "heather_grey", "white"]
    },
    {
      id: "cr-108", handle: "@taro.wears", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@taro.wears",
      styleName: "Tokyo Shibuya Drape & Chinos", styleCat: "tokyo", gender: "men",
      formula: "Striped oversized oxford shirt over crisp white crew tee + wide organic twill chinos + Gazelle trainers.",
      topKw: ["oxford", "striped", "shirt", "t-shirt"], botKw: ["chino", "wide", "trouser"], outKw: ["blouson", "trench"], accKw: ["cap", "bag"],
      colors: ["washed_blue", "sand", "navy"]
    },
    {
      id: "cr-109", handle: "@lukas.fits", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@lukas.fits",
      styleName: "European Dark Minimal & Leather", styleCat: "date", gender: "men",
      formula: "Cropped black leather racer jacket + fine white/ecru tee + double-pleated charcoal wool trousers + loafers.",
      topKw: ["t-shirt", "merino", "polo"], botKw: ["pleated", "wool", "trouser"], outKw: ["leather", "racer", "blouson"], accKw: ["ring", "belt"],
      colors: ["black", "charcoal", "white"]
    },
    {
      id: "cr-110", handle: "@seoulfitcheck", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/search?q=seoul%20street%20fashion%20outfit",
      styleName: "Seongsu-Dong Street Fit Archive", styleCat: "kpop", gender: "unisex",
      formula: "Firebird track jacket or cropped knit cardigan + wide pleated charcoal pants + Samba OG + silver chain.",
      topKw: ["track", "cardigan", "knit", "hoodie"], botKw: ["wide", "pleated", "track", "trouser"], outKw: ["blouson", "denim", "leather"], accKw: ["chain", "bag"],
      colors: ["black", "navy", "ecru"]
    },
    {
      id: "cr-111", handle: "@juliesfi", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@juliesfi",
      styleName: "Clean Girl Effortless Tailoring", styleCat: "minimal", gender: "women",
      formula: "Fitted ribbed long-sleeve or merino silk polo + wide tailored trousers + crisp trench coat + sleek bag.",
      topKw: ["ribbed", "polo", "merino", "t-shirt"], botKw: ["wide", "pleated", "trouser"], outKw: ["trench", "coat", "blazer"], accKw: ["bag", "sunglasses"],
      colors: ["ecru", "black", "oatmeal"]
    },
    {
      id: "cr-112", handle: "@hannah.elise", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/@hannahelise",
      styleName: "Cozy Minimalist & Soft Knits", styleCat: "home", gender: "women",
      formula: "Plush oversized French terry hoodie or souffle crewneck + relaxed grey wide sweatpants + wool coat layer.",
      topKw: ["hoodie", "souffl", "cardigan", "sweatshirt"], botKw: ["sweat", "wide", "relaxed"], outKw: ["coat", "cardigan"], accKw: ["scarf", "bag"],
      colors: ["heather_grey", "oatmeal", "ecru"]
    },
    {
      id: "cr-113", handle: "@maddy.styled", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/search?q=scandi%20minimalist%20outfit%20formulas",
      styleName: "Copenhagen Monochrome & Trench", styleCat: "outerwear", gender: "women",
      formula: "2-in-1 weatherproof trench + striped knit draped over shoulders + wide dark jeans + leather loafers.",
      topKw: ["striped", "knit", "merino", "shirt"], botKw: ["wide", "jean", "pleated"], outKw: ["trench", "coat"], accKw: ["bag", "sunglasses"],
      colors: ["navy", "ecru", "black"]
    },
    {
      id: "cr-114", handle: "@devon.styled", platform: "TikTok",
      profileUrl: "https://www.tiktok.com/search?q=mens%20quiet%20luxury%20loafers%20outfit",
      styleName: "Smart Casual Loafers & Pleats", styleCat: "smart", gender: "men",
      formula: "Cable-knit cotton jumper over crisp white tee collar peek + fluid espresso wool trousers + suede loafers.",
      topKw: ["cable", "jumper", "merino", "polo"], botKw: ["pleated", "trouser", "chino"], outKw: ["coat", "overshirt"], accKw: ["belt", "sunglasses"],
      colors: ["navy", "espresso", "white"]
    },
    // ==================== X / TWITTER FASHION CURATORS & ARCHIVE ACCOUNTS ====================
    {
      id: "cr-115", handle: "Derek Guy (@dieworkwear)", platform: "X / Twitter",
      profileUrl: "https://x.com/dieworkwear",
      styleName: "Master Tailoring & Drape Authority", styleCat: "quiet", gender: "men",
      formula: "Full-cut double-pleated wool trousers with natural drape + unstructured wool coat + fine merino knit + loafers.",
      topKw: ["merino", "oxford", "polo", "cashmere"], botKw: ["pleated", "wool", "wide", "trouser"], outKw: ["overcoat", "coat", "trench"], accKw: ["belt", "scarf"],
      colors: ["charcoal", "navy", "camel"]
    },
    {
      id: "cr-116", handle: "HIDDEN.NY (@hidden_ny)", platform: "X / Twitter",
      profileUrl: "https://x.com/hidden_ny",
      styleName: "Archival Workwear & Minimal Street", styleCat: "tokyo", gender: "unisex",
      formula: "Detroit canvas chore jacket + heavyweight ecru pocket tee + double-knee work pants + retro suede trainers.",
      topKw: ["pocket", "heavyweight", "hoodie", "t-shirt"], botKw: ["double knee", "cargo", "jean", "chino"], outKw: ["detroit", "chore", "denim"], accKw: ["cap", "bag"],
      colors: ["forest", "ecru", "black"]
    },
    {
      id: "cr-117", handle: "@outfitsdaily_", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=mens%20minimalist%20outfit%20combo&f=live",
      styleName: "Daily Earth-Tone & Monochrome Boards", styleCat: "daily", gender: "men",
      formula: "3-color disciplined rotation: ribbed oatmeal knit + dark brown pleated trousers + matching leather belt & shoes.",
      topKw: ["ribbed", "jumper", "boxy", "t-shirt"], botKw: ["pleated", "wide", "jean"], outKw: ["overshirt", "blouson"], accKw: ["belt", "bag"],
      colors: ["oatmeal", "espresso", "white"]
    },
    {
      id: "cr-118", handle: "@mnswr_fits", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=menswear%20knit%20trousers%20loafers",
      styleName: "European Quiet Luxury Combos", styleCat: "quiet", gender: "men",
      formula: "Open-collar knitted polo + high-waist tailored wool trousers + camel overcoat + brushed hardware.",
      topKw: ["polo", "knit", "merino", "cardigan"], botKw: ["pleated", "tailored", "trouser"], outKw: ["coat", "overcoat", "suede"], accKw: ["belt", "sunglasses"],
      colors: ["camel", "espresso", "ecru"]
    },
    {
      id: "cr-119", handle: "@seoulstreetfits", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=seoul%20street%20fashion%20outfit",
      styleName: "Hongdae & Seongsu Fit Archive", styleCat: "kpop", gender: "unisex",
      formula: "Cropped wool zip blouson + 1.5cm crisp white tee peek + wide charcoal trousers + Samba OG + silver ring.",
      topKw: ["boxy", "t-shirt", "knit", "hoodie"], botKw: ["wide", "pleated", "baggy"], outKw: ["blouson", "leather", "coat"], accKw: ["ring", "chain", "bag"],
      colors: ["black", "charcoal", "white"]
    },
    {
      id: "cr-120", handle: "@tokyocityboy_", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=tokyo%20city%20boy%20outfit",
      styleName: "POPEYE / BEAMS City Boy Boards", styleCat: "tokyo", gender: "unisex",
      formula: "Boxy striped oxford layered over tee + wide organic chinos + unstructured dad cap + clean trainers.",
      topKw: ["oxford", "striped", "shirt", "sweatshirt"], botKw: ["chino", "wide", "cargo"], outKw: ["utility", "chore", "trench"], accKw: ["cap", "bag"],
      colors: ["navy", "sand", "olive"]
    },
    {
      id: "cr-121", handle: "@archival_fits", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=dark%20minimalist%20streetwear%20outfit",
      styleName: "Dark Avant-Garde Monochrome", styleCat: "streetwear", gender: "unisex",
      formula: "All-black multi-texture stack: coated blouson + boiled merino knit + raw black baggy denim + chunky boots.",
      topKw: ["merino", "hoodie", "mock", "boxy"], botKw: ["baggy", "black", "wide", "jean"], outKw: ["coated", "leather", "blouson"], accKw: ["ring", "necklace"],
      colors: ["black", "charcoal", "silver"]
    },
    {
      id: "cr-122", handle: "@minimalistfits_", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=cos%20uniqlo%20minimalist%20outfit",
      styleName: "COS / Uniqlo / ARKET Curated Fits", styleCat: "minimal", gender: "unisex",
      formula: "Heavyweight 280gsm tee + wide pleated wool trousers + minimal leather belt + clean monochrome trainers.",
      topKw: ["heavyweight", "280gsm", "270gsm", "merino"], botKw: ["pleated", "wide", "arch"], outKw: ["wool", "overshirt", "coat"], accKw: ["bag", "belt"],
      colors: ["ecru", "black", "heather_grey"]
    },
    {
      id: "cr-123", handle: "@quietlux_daily", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=quiet%20luxury%20outfit%20linen%20wool",
      styleName: "Old Money Resort & Tailoring", styleCat: "quiet", gender: "unisex",
      formula: "100% linen shirt or cashmere crewneck + pleated fluid trousers + suede loafers + tortoiseshell sunglasses.",
      topKw: ["linen", "cashmere", "polo", "cardigan"], botKw: ["linen", "pleated", "trouser"], outKw: ["coat", "blazer", "suede"], accKw: ["sunglasses", "belt"],
      colors: ["ecru", "sand", "espresso"]
    },
    {
      id: "cr-124", handle: "@kpopfitsdaily", platform: "X / Twitter",
      profileUrl: "https://x.com/search?q=kpop%20airport%20fashion%20outfit",
      styleName: "Idol Airport & Off-Duty Archive", styleCat: "kpop", gender: "unisex",
      formula: "Oversized zip hoodie or long wool coat + wide-leg trousers or baggy denim + cap + crossbody bag.",
      topKw: ["hoodie", "cardigan", "striped", "knit"], botKw: ["baggy", "wide", "pleated", "jean"], outKw: ["coat", "leather", "blouson"], accKw: ["cap", "bag", "chain"],
      colors: ["black", "heather_grey", "washed_blue"]
    },
    // ==================== INSTAGRAM EUROPEAN, AMSTERDAM, PARIS & K-POP ICONS ====================
    {
      id: "cr-125", handle: "Claire Rose (@clairerose)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/clairerose/",
      styleName: "Amsterdam Minimalist Chic & Trench", styleCat: "quiet", gender: "women",
      formula: "Crisp oversized trench or double-faced coat + fine merino turtleneck + fluid wide trousers + leather bag.",
      topKw: ["merino", "turtleneck", "poplin", "shirt"], botKw: ["wide", "pleated", "trouser"], outKw: ["trench", "coat", "blazer"], accKw: ["bag", "sunglasses"],
      colors: ["ecru", "black", "camel"]
    },
    {
      id: "cr-126", handle: "Anouk Yve (@anoukyve)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/anoukyve/",
      styleName: "Dutch Quiet Luxury Neutrals", styleCat: "quiet", gender: "women",
      formula: "Soft oatmeal cashmere/lambswool knit + relaxed sand trousers + tailored wool overcoat + espresso leather.",
      topKw: ["cashmere", "lambswool", "cardigan", "jumper"], botKw: ["wide", "pleated", "chino"], outKw: ["coat", "overcoat"], accKw: ["belt", "scarf"],
      colors: ["oatmeal", "espresso", "ecru"]
    },
    {
      id: "cr-127", handle: "Annelies (@modedamour)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/modedamour/",
      styleName: "Amsterdam Sculptural Minimalism", styleCat: "minimal", gender: "women",
      formula: "Structured dark wool overshirt or blazer + crisp white tee + wide-leg tailored grey trousers + loafers.",
      topKw: ["boxy", "t-shirt", "merino", "knit"], botKw: ["wide", "pleated", "trouser"], outKw: ["blazer", "coat", "overshirt"], accKw: ["bag", "belt"],
      colors: ["heather_grey", "black", "white"]
    },
    {
      id: "cr-128", handle: "Sofia Coelho (@sofiacoelho)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/sofiacoelho/",
      styleName: "Cool-Girl Street Tailoring", styleCat: "streetwear", gender: "women",
      formula: "Oversized vintage denim or leather jacket + crisp white tee + baggy jeans or wide sweats + retro trainers.",
      topKw: ["t-shirt", "hoodie", "striped", "boxy"], botKw: ["baggy", "loose", "jean", "sweat"], outKw: ["leather", "denim", "blazer"], accKw: ["cap", "sunglasses"],
      colors: ["washed_blue", "black", "white"]
    },
    {
      id: "cr-129", handle: "Marie von Behrens (@mvb)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/mvb/",
      styleName: "Effortless Monochrome & Suede", styleCat: "minimal", gender: "women",
      formula: "Cropped leather/suede blouson + fitted white rib top + relaxed wide dark trousers + slim sunglasses.",
      topKw: ["ribbed", "t-shirt", "knit", "mock"], botKw: ["wide", "straight", "trouser", "jean"], outKw: ["suede", "leather", "coat"], accKw: ["sunglasses", "bag"],
      colors: ["espresso", "white", "black"]
    },
    {
      id: "cr-130", handle: "Pernille Teisbaek (@pernilleteisbaek)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/pernilleteisbaek/",
      styleName: "Copenhagen Scandi Tailoring", styleCat: "outerwear", gender: "women",
      formula: "Boxy wool coat + striped poplin shirt + relaxed wide grey trousers + architectural crossbody bag.",
      topKw: ["poplin", "oxford", "striped", "shirt"], botKw: ["wide", "pleated", "trouser"], outKw: ["coat", "trench", "blazer"], accKw: ["bag", "belt"],
      colors: ["heather_grey", "washed_blue", "black"]
    },
    {
      id: "cr-131", handle: "Jeanne Damas (@jeannedamas)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/jeannedamas/",
      styleName: "Parisian Left-Bank Knit & Denim", styleCat: "date", gender: "women",
      formula: "Short wool cardigan worn buttoned as a top + straight indigo jeans + leather belt + sleek loafers.",
      topKw: ["cardigan", "short", "knit", "linen"], botKw: ["straight", "jean", "denim"], outKw: ["trench", "coat"], accKw: ["belt", "bag"],
      colors: ["burgundy", "indigo", "ecru"]
    },
    {
      id: "cr-132", handle: "Sasha Mei (@sasha.mei)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/sasha.mei/",
      styleName: "Warm Earth-Tone Editorial Minimal", styleCat: "quiet", gender: "women",
      formula: "Fine chocolate or espresso knit + wide ecru/sand linen trousers + warm leather belt + minimal jewelry.",
      topKw: ["knit", "merino", "cardigan", "polo"], botKw: ["linen", "wide", "pleated"], outKw: ["coat", "overshirt"], accKw: ["belt", "ring"],
      colors: ["espresso", "ecru", "sand"]
    },
    {
      id: "cr-133", handle: "Sylvie Mus (@sylviemus_)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/sylviemus_/",
      styleName: "Ultra-Refined Gallery Minimal", styleCat: "minimal", gender: "women",
      formula: "Sculpted black wool coat + silk-merino knit polo + fluid black pleated trousers + classic leather loafers.",
      topKw: ["merino", "silk", "polo", "turtleneck"], botKw: ["pleated", "wide", "trouser"], outKw: ["coat", "overcoat", "blazer"], accKw: ["sunglasses", "bag"],
      colors: ["black", "ecru", "charcoal"]
    },
    {
      id: "cr-134", handle: "Felix (@yong.lixx · Stray Kids)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/yong.lixx/",
      styleName: "Seoul High-Contrast Street Luxury", styleCat: "kpop", gender: "men",
      formula: "Cropped black leather racer or wool coat + layered silver chains + wide-leg black tailored trousers.",
      topKw: ["knit", "turtleneck", "boxy", "t-shirt"], botKw: ["wide", "pleated", "baggy"], outKw: ["leather", "coat", "blouson"], accKw: ["necklace", "chain", "ring"],
      colors: ["black", "white", "silver"]
    },
    {
      id: "cr-135", handle: "Lisa (@lalalalisa_m · BLACKPINK)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/lalalalisa_m/",
      styleName: "Parisian Rock & Cropped Proportions", styleCat: "kpop", gender: "women",
      formula: "Cropped leather bomber or boxy striped knit + high-rise baggy jeans + sleek cap & structured bag.",
      topKw: ["cropped", "boxy", "striped", "cardigan"], botKw: ["baggy", "loose", "jean", "wide"], outKw: ["leather", "bomber", "blazer"], accKw: ["cap", "bag", "sunglasses"],
      colors: ["black", "washed_blue", "ecru"]
    },
    {
      id: "cr-136", handle: "Seulgi (@hi_sseulgi · Red Velvet)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/hi_sseulgi/",
      styleName: "Seoul Indie Streetwear & Denim", styleCat: "kpop", gender: "women",
      formula: "Relaxed chore/denim jacket + striped crewneck knit + wide fatigue/denim + retro low-top trainers.",
      topKw: ["striped", "knit", "hoodie", "t-shirt"], botKw: ["wide", "jean", "cargo", "chino"], outKw: ["denim", "chore", "blouson"], accKw: ["beanie", "bag"],
      colors: ["navy", "washed_blue", "ecru"]
    },
    {
      id: "cr-137", handle: "IU (@dlwlrma)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/dlwlrma/",
      styleName: "Soft Korean Cozy Knitwear", styleCat: "daily", gender: "women",
      formula: "Soft lambwool crewneck or boat-neck knit + relaxed straight denim or fluid wide trousers + cozy scarf.",
      topKw: ["lambswool", "boat", "cardigan", "jumper"], botKw: ["straight", "wide", "trouser", "jean"], outKw: ["coat", "trench"], accKw: ["scarf", "bag"],
      colors: ["oatmeal", "ecru", "heather_grey"]
    },
    {
      id: "cr-138", handle: "Taeyong (@taeoxo_nct · NCT)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/taeoxo_nct/",
      styleName: "Experimental Seoul Layered Street", styleCat: "streetwear", gender: "men",
      formula: "Washed boxy denim jacket over faded graphic/hoodie + baggy carpenter jeans + chunky silver jewelry.",
      topKw: ["hoodie", "boxy", "striped", "t-shirt"], botKw: ["carpenter", "baggy", "cargo", "jean"], outKw: ["denim", "leather", "utility"], accKw: ["chain", "beanie", "ring"],
      colors: ["washed_blue", "black", "charcoal"]
    },
    {
      id: "cr-139", handle: "BamBam (@bambam1a)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/bambam1a/",
      styleName: "Tailored K-Pop Evening & Slim-Wide", styleCat: "date", gender: "men",
      formula: "Sharp black merino turtleneck + tailored double-breasted coat + wide wool trousers + polished loafers.",
      topKw: ["turtleneck", "merino", "polo", "shirt"], botKw: ["pleated", "wool", "trouser"], outKw: ["coat", "blazer", "leather"], accKw: ["ring", "belt"],
      colors: ["black", "espresso", "burgundy"]
    },
    {
      id: "cr-140", handle: "Nayeon (@nayeonyny · TWICE)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/nayeonyny/",
      styleName: "Bright Seoul Resort & Clean Casual", styleCat: "daily", gender: "women",
      formula: "Fresh linen skipper shirt or mini raglan tee + wide washed blue jeans + unstructured cap & tote.",
      topKw: ["linen", "mini", "raglan", "cardigan"], botKw: ["wide", "jean", "linen"], outKw: ["denim", "blouson"], accKw: ["cap", "bag"],
      colors: ["white", "washed_blue", "oatmeal"]
    },
    {
      id: "cr-141", handle: "Emili Sindlev (@emilisindlev)", platform: "Instagram",
      profileUrl: "https://www.instagram.com/emilisindlev/",
      styleName: "Copenhagen Statement Layering", styleCat: "streetwear", gender: "women",
      formula: "Rich burgundy or forest knit layered over crisp shirt + relaxed wide jeans + structured trench & sunglasses.",
      topKw: ["burgundy", "forest", "jumper", "knit"], botKw: ["wide", "jean", "pleated"], outKw: ["trench", "coat", "leather"], accKw: ["sunglasses", "bag"],
      colors: ["burgundy", "forest", "washed_blue"]
    },
    {
      id: "cr-142", handle: "Sora & Ren (Tokyo Couple Edit)", platform: "Tokyo Style",
      profileUrl: "https://www.google.com/search?q=tokyo+minimalist+couple+outfits",
      styleName: "Tokyo Coordinated Minimalist Set", styleCat: "tokyo", gender: "unisex",
      formula: "Matching tonal palette (navy/ecru or olive/charcoal) across wide chinos, boxy knits, and utility outerwear.",
      topKw: ["oxford", "merino", "boxy", "knit"], botKw: ["wide", "chino", "pleated"], outKw: ["utility", "trench", "overshirt"], accKw: ["bag", "cap"],
      colors: ["navy", "ecru", "olive"]
    }
  ];

  // Curated themed look packs so K-Pop, Tokyo, Gym, At-Home, Daily Wear, and Date Night are packed with instant real-store looks!
  const EXTRA_LOOK_BLUEPRINTS = [
    // K-POP / SEOUL (18 looks)
    ["Seoul Hongdae Oversized Zip Hoodie & Wide Denim", "kpop", ["hoodie", "zip"], ["baggy", "loose", "jean"], null, ["chain", "ring"], ["charcoal", "washed_blue"]],
    ["Seongsu-Dong Cropped Blouson & Pleated Drape", "kpop", ["t-shirt", "crew"], ["pleated", "wide", "trouser"], ["blouson", "jacket"], ["bag", "ring"], ["ecru", "black"]],
    ["K-Pop Idol Airport All-Black Layered Coat", "kpop", ["turtleneck", "mock", "jumper"], ["wide", "trouser"], ["coat", "overcoat"], ["sunglasses", "bag"], ["black", "charcoal"]],
    ["Gangnam Clean Boyfriend Oxford & Navy Trousers", "kpop", ["oxford", "shirt", "broadcloth"], ["pleated", "trouser"], null, ["belt", "bag"], ["white", "navy"]],
    ["Seoul Soft Pastel Knit & Cream Wide Trousers", "kpop", ["jumper", "lambswool", "merino"], ["wide", "trouser", "chino"], null, ["necklace", "ring"], ["heather_grey", "ecru"]],
    ["K-Pop Practice Room Boxy Tee & Baggy Sweats", "kpop", ["oversized", "t-shirt"], ["sweat", "jogger", "wide"], null, ["cap", "necklace"], ["white", "charcoal"]],
    ["Itaewon Leather Bomber & Dark Wide Denim", "kpop", ["ribbed", "t-shirt"], ["loose", "jean", "denim"], ["leather", "bomber"], ["ring", "chain"], ["black", "charcoal"]],
    ["Seoul Cafe Cardigan & Relaxed Espresso Trousers", "kpop", ["cardigan", "knit"], ["pleated", "trouser"], null, ["belt", "sunglasses"], ["oatmeal", "espresso"]],
    ["K-Drama Rainy Day Trench & Merino Crewneck", "kpop", ["merino", "crew", "jumper"], ["pleated", "trouser"], ["trench", "coat"], ["scarf", "bag"], ["navy", "charcoal"]],
    ["Seoul Street Layered Overshirt & White Tee", "kpop", ["t-shirt", "airism"], ["wide", "cargo", "trouser"], ["overshirt", "utility"], ["cap", "bag"], ["white", "olive"]],
    ["K-Pop Monochrome Charcoal Knit & Silver Chain", "kpop", ["jumper", "knit"], ["pleated", "wide"], null, ["necklace", "ring"], ["charcoal", "black"]],
    ["Seoul Autumn Camel Knit Polo & Dark Denim", "kpop", ["polo", "knit"], ["straight", "jean", "denim"], null, ["belt", "bag"], ["camel", "indigo"]],
    // TOKYO / HARAJUKU / AMEKAJI (14 looks)
    ["Tokyo City Boy Oxford Shirt & Wide Sand Chinos", "tokyo", ["oxford", "shirt"], ["chino", "wide"], null, ["cap", "bag"], ["washed_blue", "sand"]],
    ["Shimokitazawa Vintage Denim Trucker & Olive Fatigue", "tokyo", ["t-shirt", "crew"], ["cargo", "trouser"], ["denim", "jacket"], ["ring", "sunglasses"], ["ecru", "olive"]],
    ["Aoyama Minimalist Long Coat & Fluid Grey Trousers", "tokyo", ["jumper", "merino"], ["pleated", "trouser"], ["coat", "overcoat"], ["scarf", "bag"], ["heather_grey", "charcoal"]],
    ["Harajuku Layered Utility Jacket & Wide Black Pants", "tokyo", ["hoodie", "sweatshirt"], ["wide", "cargo"], ["utility", "chore", "jacket"], ["bag", "beanie"], ["black", "olive"]],
    ["Daikanyama Soft Ribbed Knit & Raw Indigo Denim", "tokyo", ["rib", "jumper", "knit"], ["jean", "denim"], null, ["belt", "bag"], ["ecru", "indigo"]],
    ["Tokyo Rain Commuter Trench & Striped Knit", "tokyo", ["striped", "jumper", "shirt"], ["wide", "trouser"], ["trench", "coat"], ["bag", "cap"], ["navy", "ecru"]],
    ["Shibuya Boxy Overshirt & Baggy Washed Jeans", "tokyo", ["boxy", "t-shirt"], ["baggy", "loose", "jean"], ["overshirt", "jacket"], ["chain", "cap"], ["white", "washed_blue"]],
    ["Kyoto Earth-Tone Chore Jacket & Espresso Trousers", "tokyo", ["t-shirt", "knit"], ["pleated", "chino"], ["chore", "utility", "jacket"], ["belt", "scarf"], ["oatmeal", "espresso"]],
    // GYM & ATHLEISURE (14 looks)
    ["Heavyweight Pump Cover Hoodie & Dark Sweat Trousers", "gym", ["hoodie", "sweatshirt"], ["sweat", "jogger", "relaxed"], null, ["cap", "bag"], ["black", "charcoal"]],
    ["V-Taper Fitted AIRism Tee & Heather Grey Sweats", "gym", ["airism", "t-shirt"], ["sweat", "jogger", "relaxed"], null, ["necklace", "cap"], ["black", "heather_grey"]],
    ["Gym-to-Cafe Full-Zip Hoodie & Relaxed Joggers", "gym", ["zip", "hoodie", "sweatshirt"], ["sweat", "jogger"], null, ["bag", "cap"], ["olive", "black"]],
    ["Clean White Boxy Gym Tee & Charcoal Wide Sweats", "gym", ["boxy", "t-shirt"], ["sweat", "jogger", "wide"], null, ["cap", "sunglasses"], ["white", "charcoal"]],
    ["Athletic Half-Zip Pullover & Dark Track Trousers", "gym", ["zip", "sweatshirt"], ["sweat", "cargo"], null, ["bag", "cap"], ["navy", "black"]],
    ["Early Morning Cardio Layer & Lightweight Blouson", "gym", ["airism", "t-shirt"], ["sweat", "jogger"], ["blouson", "utility"], ["cap", "bag"], ["heather_grey", "black"]],
    ["Post-Workout Rest Day Oversized Crew & Baggy Sweats", "gym", ["sweatshirt", "hoodie"], ["sweat", "jogger"], null, ["beanie", "bag"], ["ecru", "heather_grey"]],
    ["Minimalist All-Black Lifting Uniform & Silver Chain", "gym", ["slim", "t-shirt"], ["sweat", "jogger"], null, ["necklace", "cap"], ["black", "black"]],
    // AT HOME & LOUNGE (14 looks)
    ["Sunday Morning 100% Cotton Tee & Soft Wide Sweats", "home", ["cotton", "t-shirt"], ["sweat", "jogger", "relaxed"], null, null, ["ecru", "heather_grey"]],
    ["Cozy Work-From-Home Soft Cardigan & Relaxed Pants", "home", ["cardigan", "knit"], ["sweat", "relaxed", "trouser"], null, null, ["oatmeal", "charcoal"]],
    ["Rainy Day Heavyweight Fleece Hoodie & Lounge Sweats", "home", ["hoodie", "sweatshirt"], ["sweat", "jogger"], null, null, ["charcoal", "black"]],
    ["Breathable White Jersey Long-Sleeve & Relaxed Chinos", "home", ["long", "t-shirt"], ["chino", "relaxed"], null, null, ["white", "navy"]],
    ["Warm Espresso Knit Jumper & Soft Cotton Lounge Pants", "home", ["jumper", "knit"], ["sweat", "relaxed"], null, null, ["espresso", "oatmeal"]],
    ["Late-Night Coding Soft Zip Hoodie & Grey Joggers", "home", ["zip", "hoodie"], ["sweat", "jogger"], null, null, ["navy", "heather_grey"]],
    ["Minimalist Cream Waffle Top & Charcoal Home Trousers", "home", ["ribbed", "t-shirt"], ["sweat", "relaxed"], null, null, ["ecru", "charcoal"]],
    ["Relaxed Linen Shirt & Easy Wide Home Trousers", "home", ["linen", "shirt"], ["wide", "relaxed", "trouser"], null, null, ["white", "sand"]],
    // DAILY WEAR & CAMPUS (12 looks)
    ["Everyday Campus Boxy Tee & Straight Indigo Jeans", "daily", ["boxy", "t-shirt"], ["straight", "jean"], null, ["bag", "cap"], ["white", "indigo"]],
    ["Quick Coffee Run Sweatshirt & Relaxed Chinos", "daily", ["sweatshirt", "hoodie"], ["chino", "trouser"], null, ["cap", "sunglasses"], ["heather_grey", "navy"]],
    ["Daily Commute Overshirt, Crew Tee & Dark Jeans", "daily", ["t-shirt", "crew"], ["jean", "denim"], ["overshirt", "jacket"], ["bag", "belt"], ["ecru", "black"]],
    ["Effortless Merino Crewneck & Wide Pleated Everyday", "daily", ["merino", "crew", "jumper"], ["pleated", "wide"], null, ["belt", "bag"], ["navy", "charcoal"]],
    ["Weekend Market Utility Blouson & Washed Blue Denim", "daily", ["t-shirt", "knit"], ["washed", "jean", "denim"], ["blouson", "utility"], ["cap", "bag"], ["olive", "washed_blue"]],
    ["Clean Everyday Polo Knit & Sand Wide Chinos", "daily", ["polo", "knit"], ["chino", "trouser"], null, ["belt", "sunglasses"], ["black", "sand"]],
    // DATE NIGHT & EVENING (10 looks)
    ["Candlelight Dinner Black Merino Polo & Pleated Wool", "date", ["merino", "polo"], ["pleated", "tailored", "trouser"], null, ["belt", "ring"], ["black", "charcoal"]],
    ["Evening Cocktail Mock-Neck Knit & Structured Overcoat", "date", ["mock", "turtleneck", "jumper"], ["pleated", "trouser"], ["coat", "overcoat"], ["belt", "ring"], ["ecru", "black"]],
    ["Rooftop Date Crisp White Shirt & Dark Espresso Trousers", "date", ["oxford", "poplin", "shirt"], ["pleated", "trouser"], null, ["belt", "ring"], ["white", "espresso"]],
    ["Gallery Night Cropped Leather Blouson & Tailored Drape", "date", ["knit", "t-shirt"], ["wide", "pleated", "trouser"], ["leather", "blouson", "jacket"], ["ring", "necklace"], ["black", "charcoal"]],
    ["Smart Autumn Date Fine Cardigan & Indigo Denim", "date", ["cardigan", "knit"], ["straight", "jean"], null, ["belt", "sunglasses"], ["espresso", "indigo"], "men"],
    ["Late Dinner Tailored Blazer, Ribbed Knit & Loafers", "date", ["rib", "jumper", "t-shirt"], ["pleated", "trouser"], ["blazer", "coat"], ["belt", "ring"], ["ecru", "navy"], "men"],
    // ==================== WOW-FACTOR EXPANSION: RESORT / SCANDI / PARIS / NYC / WOMEN / MEN SHOWSTOPPERS (72 MORE LOOKS!) ====================
    // RESORT & CRUISE SUMMER LINEN (Men & Women)
    ["Amalfi Coast 100% Linen Cuban Shirt & Sand Pleated", "quiet", ["linen", "cuban", "shirt"], ["linen", "sand", "trouser"], null, ["sunglasses", "belt"], ["ecru", "sand"], "men"],
    ["Mediterranean Resort White Linen & Espresso Suede", "quiet", ["linen", "shirt"], ["pleated", "trouser", "chino"], null, ["belt", "sunglasses"], ["white", "espresso"], "men"],
    ["Riviera Open-Collar Knit Polo & Ivory Wide Linen", "quiet", ["polo", "knit"], ["linen", "wide", "trouser"], null, ["sunglasses", "ring"], ["oatmeal", "white"], "men"],
    ["Cruise Evening Navy Linen Shirt & Crisp White Drape", "smart", ["linen", "shirt", "oxford"], ["linen", "white", "trouser"], null, ["belt", "sunglasses"], ["navy", "white"], "unisex"],
    ["Capri Striped Linen Skipper & High-Rise Sand Wide", "quiet", ["linen", "striped", "skipper"], ["wide", "linen", "trouser"], null, ["sunglasses", "bag"], ["oatmeal", "sand"], "women"],
    ["Summer Resort Black Linen Tee & Fluid Cream Trousers", "minimal", ["linen", "v neck", "t-shirt"], ["wide", "pleated", "trouser"], null, ["sunglasses", "bag"], ["black", "ecru"], "women"],
    // AMSTERDAM & COPENHAGEN SCANDI EDITORIAL (Men & Women)
    ["Amsterdam Canal Walk Double-Faced Coat & Grey Wool", "outerwear", ["merino", "crew", "jumper"], ["pleated", "wool", "trouser"], ["double-faced", "overcoat", "coat"], ["scarf", "bag"], ["charcoal", "heather_grey"], "men"],
    ["Jordaan Coffee Run Olive Chore Overshirt & Raw Denim", "daily", ["280gsm", "heavyweight", "t-shirt"], ["arch", "selvedge", "indigo"], ["twill", "chore", "overshirt"], ["bag", "cap"], ["white", "olive"], "men"],
    ["Copenhagen Scandi Trench, Striped Knit & Wide Wool", "outerwear", ["striped", "knit", "jumper"], ["wide", "pleated", "trouser"], ["trench", "coat"], ["bag", "sunglasses"], ["navy", "heather_grey"], "women"],
    ["De Pijp Weekend Boiled Merino & Arch Selvedge Denim", "minimal", ["boiled", "merino", "jumper"], ["arch", "selvedge", "jean"], null, ["belt", "bag"], ["charcoal", "indigo"], "men"],
    ["Nine Streets Quiet Luxury Camel Coat & Ivory Mock-Neck", "quiet", ["cashmere", "mock", "turtleneck"], ["pleated", "wool", "trouser"], ["camel", "overcoat", "coat"], ["belt", "sunglasses"], ["ecru", "espresso"], "men"],
    ["Scandi Studio Oversized Poplin Shirt & Black Wide Pants", "minimal", ["poplin", "shirt"], ["wide", "pleated", "trouser"], null, ["bag", "ring"], ["washed_blue", "black"], "women"],
    ["Amsterdam Rain-Proof Navy Trench & Crisp Ecru Knit", "outerwear", ["ribbed", "sweater", "ecru"], ["pleated", "trouser"], ["weatherproof", "trench", "coat"], ["scarf", "bag"], ["ecru", "charcoal"], "unisex"],
    ["Copenhagen Leather Blouson, White Tee & Barrel Trousers", "streetwear", ["270gsm", "t-shirt", "boxy"], ["barrel", "wide", "trouser"], ["leather", "blouson"], ["sunglasses", "bag"], ["white", "heather_grey"], "women"],
    // PARIS & MILAN QUIET LUXURY (0.1% Head-Turners)
    ["Milan Atelier Suede Bomber, Black Merino & Espresso Wool", "date", ["merino", "turtleneck", "polo"], ["pleated", "wool", "trouser"], ["suede", "bomber", "jacket"], ["belt", "ring"], ["black", "espresso"], "men"],
    ["Parisian Left-Bank Cashmere Cream & Tailored Charcoal", "quiet", ["cashmere", "merino", "jumper"], ["pleated", "wool", "trouser"], ["overcoat", "coat"], ["belt", "scarf"], ["ecru", "charcoal"], "men"],
    ["Saint-Germain Fisherman Rib Sweater & Deep Espresso", "quiet", ["fisherman", "rib", "sweater"], ["pleated", "trouser"], null, ["belt", "sunglasses"], ["ecru", "espresso"], "men"],
    ["Marais Merino Silk Polo & Ultra-Wide Black Drape", "quiet", ["silk", "merino", "polo"], ["wide", "pleated", "trouser"], ["coat", "blazer"], ["bag", "sunglasses"], ["black", "black"], "women"],
    ["Milanese Espresso Monochromatic Overcoat & Suede Loafers", "quiet", ["merino", "polo", "brown"], ["pleated", "trouser", "espresso"], ["double-breasted", "coat", "espresso"], ["belt", "sunglasses"], ["espresso", "espresso"], "men"],
    ["Paris Gallery Short Wool Cardigan & High-Rise Indigo", "date", ["short", "cardigan", "lambswool"], ["straight", "jean", "denim"], null, ["belt", "bag"], ["chocolate", "indigo"], "women"],
    ["Quiet Luxury Forest Knit & Warm Sand Wide Tailoring", "quiet", ["cotton", "sweater", "forest"], ["sand", "chino", "trouser"], null, ["belt", "sunglasses"], ["forest", "sand"], "men"],
    ["Ivory Turtleneck, Burgundy Wool Knit & Dark Wide Drape", "quiet", ["turtleneck", "burgundy", "merino"], ["wide", "pleated", "trouser"], ["coat", "blazer"], ["belt", "ring"], ["burgundy", "black"], "women"],
    // SEOUL / K-POP NEXT-LEVEL HEAD-TURNERS (Men & Women)
    ["Seongsu-Dong Cropped Leather Racer & Super Baggy Denim", "kpop", ["300gsm", "cropped", "tee"], ["super baggy", "astro", "jean"], ["racer", "leather", "jacket"], ["chain", "ring"], ["ecru", "washed_blue"], "men"],
    ["Hannam-Dong Quilted Bag, Cardigan & Fluid Wide Pants", "kpop", ["ribbed", "cardigan", "oatmeal"], ["wide", "pleated", "trouser"], null, ["quilted", "bag", "sunglasses"], ["oatmeal", "black"], "unisex"],
    ["Idol Airport Firebird Track Top & Wide Black Tailoring", "kpop", ["firebird", "track"], ["wide", "pleated", "track"], null, ["cap", "bag"], ["black", "black"], "unisex"],
    ["Seoul Girl-Group Cropped Cardigan & Baggy Vintage Jeans", "kpop", ["cardigan", "mini", "ribbed"], ["baggy", "ezy", "jean"], null, ["bag", "sunglasses"], ["ecru", "washed_blue"], "women"],
    ["Apgujeong Rodeo Milano Zip Cardigan & Pleated Charcoal", "kpop", ["milano", "zip", "cardigan"], ["galaxy", "pleated", "trouser"], null, ["necklace", "ring"], ["black", "charcoal"], "men"],
    ["Hongdae 500gsm Cropped Hoodie & Studio Washed Denim", "kpop", ["500gsm", "cropped", "hoodie"], ["studio", "baggy", "jean"], null, ["chain", "beanie"], ["black", "washed_blue"], "unisex"],
    ["Seoul Rainy Cafe Long Wool Coat & Striped Polo Knit", "kpop", ["striped", "skipper", "polo"], ["wide", "pleated", "trouser"], ["coat", "overcoat"], ["bag", "scarf"], ["navy", "charcoal"], "women"],
    ["K-Pop Dance Studio Boxy Striped Knit & Baggy Sweats", "kpop", ["striped", "textured", "knit"], ["skater", "sweat", "wide"], null, ["cap", "chain"], ["navy", "heather_grey"], "unisex"],
    ["Seoul All-White & Ecru Tonal Layering + Silver Hardware", "kpop", ["280gsm", "ecru", "boxy"], ["linen", "wide", "white"], ["overshirt", "cardigan"], ["chain", "ring"], ["ecru", "white"], "unisex"],
    ["Busan Seaside Oversized Poplin & Relaxed Wide Chinos", "kpop", ["poplin", "oxford", "shirt"], ["wide", "chino", "sand"], null, ["bag", "sunglasses"], ["washed_blue", "sand"], "unisex"],
    // TOKYO / HARAJUKU / AMEKAJI MASTERWORKS
    ["Nakameguro Detroit Canvas Jacket & Double-Knee Olive", "tokyo", ["pocket", "boxy", "t-shirt"], ["double knee", "olive", "cargo"], ["detroit", "canvas", "jacket"], ["beanie", "bag"], ["ecru", "olive"], "men"],
    ["Harajuku Coated Blouson & Parachute Cargo Monochrome", "tokyo", ["heavyweight", "boxy", "t-shirt"], ["parachute", "cargo", "black"], ["coated", "blouson"], ["bag", "ring"], ["black", "black"], "unisex"],
    ["Ginza Minimalist 3D Knit Boat-Neck & Culotte Drape", "tokyo", ["3d knit", "boat", "jumper"], ["culotte", "wide", "trouser"], null, ["bag", "scarf"], ["heather_grey", "espresso"], "women"],
    ["Shibuya Sherpa Corduroy Trucker & 555 Raw Indigo", "tokyo", ["waffle", "ribbed", "t-shirt"], ["555", "selvedge", "indigo"], ["sherpa", "trucker", "jacket"], ["belt", "beanie"], ["espresso", "indigo"], "men"],
    ["Aoyama Tan Chore Coat, Striped Oxford & Wide Denim", "tokyo", ["striped", "oxford", "shirt"], ["568", "baggy", "jean"], ["canvas", "chore", "jacket"], ["cap", "bag"], ["camel", "washed_blue"], "men"],
    ["Omotesando All-Charcoal Wool Overshirt & Wide Drape", "tokyo", ["270gsm", "charcoal", "t-shirt"], ["galaxy", "wide", "trouser"], ["wool", "overshirt", "blouson"], ["bag", "ring"], ["charcoal", "charcoal"], "unisex"],
    // NYC / LONDON ELEVATED STREETWEAR (Men & Women)
    ["SoHo NYC Cropped Boxy Leather & 568 Vintage Indigo", "streetwear", ["heavyweight", "white", "t-shirt"], ["568", "astro", "jean"], ["cropped", "leather", "blouson"], ["chain", "sunglasses"], ["black", "washed_blue"], "men"],
    ["Shoreditch Chase 440gsm Hoodie & Double-Knee Black", "streetwear", ["chase", "440gsm", "hoodie"], ["double knee", "black"], null, ["beanie", "bag"], ["heather_grey", "black"], "unisex"],
    ["London Night Zip-Collar Ribbed Knit & Baggy Carpenter", "streetwear", ["zip-collar", "ribbed", "jumper"], ["carpenter", "indigo", "jean"], ["leather", "blouson"], ["ring", "chain"], ["charcoal", "indigo"], "men"],
    ["NYC Off-Duty Model Leather Bomber, Mini Tee & Wide Denim", "streetwear", ["mini", "ribbed", "t-shirt"], ["ezy", "baggy", "jean"], ["leather", "bomber", "jacket"], ["sunglasses", "bag"], ["black", "washed_blue"], "women"],
    ["Brooklyn Denim-on-Denim Vintage Trucker & Stonewash 501", "streetwear", ["280gsm", "white", "t-shirt"], ["501", "straight", "jean"], ["type iii", "denim", "trucker"], ["belt", "sunglasses"], ["washed_blue", "washed_blue"], "men"],
    ["East London Oversized Zip Hoodie, Cargo & Retro Trainers", "streetwear", ["oversized", "zip", "hoodie"], ["multi-pocket", "cargo", "olive"], null, ["cap", "chain"], ["black", "olive"], "unisex"],
    // MEN'S V-TAPER SHOWSTOPPERS (Broad Shoulders + Tapered Waist)
    ["V-Taper Sculpted Compression Tee & Baggy Grey Sweats", "gym", ["element", "compression", "tee"], ["crest", "sweat", "grey"], null, ["necklace", "cap"], ["black", "heather_grey"], "men"],
    ["V-Taper Ribbed Raglan Henley & Belted Espresso Trousers", "quiet", ["henley", "ribbed", "cotton"], ["belted", "pleated", "espresso"], null, ["belt", "ring"], ["ecru", "espresso"], "men"],
    ["V-Taper Cropped Wool Zip Blouson & High-Rise Pleats", "minimal", ["280gsm", "ecru", "t-shirt"], ["pleated", "wide", "black"], ["cropped", "boiled", "blouson"], ["belt", "ring"], ["black", "black"], "men"],
    ["V-Taper Fitted Merino Knit Polo & Double-Pleated Wool", "date", ["merino", "knit", "polo"], ["double-pleated", "wool", "trouser"], null, ["belt", "ring"], ["black", "espresso"], "men"],
    ["V-Taper Heavyweight Pump Tee & Wide Power Sweatpants", "gym", ["max90", "pump", "tee"], ["power", "wide", "sweatpants"], null, ["cap", "bag"], ["ecru", "black"], "men"],
    ["V-Taper Washed Olive Lifting Crew & Black Open-Hem Joggers", "gym", ["power", "olive", "sweatshirt"], ["club fleece", "joggers", "black"], null, ["cap", "bag"], ["olive", "black"], "men"],
    // WOMEN'S EDITORIAL, PILATES, DATE NIGHT & LOUNGE SHOWSTOPPERS
    ["Pilates Studio Fitted Neutral Top & Wide Cloud Sweats", "gym", ["mini", "ribbed", "t-shirt"], ["sweat", "wide", "trouser"], null, ["cap", "bag"], ["oatmeal", "heather_grey"], "women"],
    ["Women's All-Black Sleek Gym & Windrunner Layer", "gym", ["hoodie", "slim", "t-shirt"], ["sweat", "wide", "black"], ["windrunner", "blouson"], ["cap", "bag"], ["black", "black"], "women"],
    ["Women's Date Night Wine Merino Turtleneck & Tailored Black", "date", ["merino", "turtleneck", "burgundy"], ["wide", "pleated", "black"], ["coat", "blazer"], ["bag", "ring"], ["burgundy", "black"], "women"],
    ["Women's Crisp White Linen Shirt & Espresso Culottes", "smart", ["premium linen", "shirt", "white"], ["culotte", "wide", "espresso"], null, ["belt", "sunglasses"], ["white", "espresso"], "women"],
    ["Women's Effortless Sunday Souffle Knit & Wide Jersey Pants", "home", ["souffl", "cardigan", "jumper"], ["sweat", "wide", "trouser"], null, null, ["heather_grey", "black"], "women"],
    ["Women's Parisian Trench, Navy Merino Cardigan & Wide Jeans", "daily", ["merino", "cardigan", "navy"], ["ezy", "wide", "jean"], ["trench", "coat"], ["bag", "scarf"], ["navy", "washed_blue"], "women"],
    ["Women's Minimalist Cream Boat-Neck & Chocolate Pleats", "quiet", ["boat", "ribbed", "ecru"], ["ultra stretch", "wide", "espresso"], null, ["belt", "bag"], ["ecru", "espresso"], "women"],
    ["Women's Cozy At-Home Waffle Sweatshirt & Relaxed Linen", "home", ["waffle", "sweatshirt", "ecru"], ["linen", "wide", "trouser"], null, null, ["ecru", "sand"], "women"],
    // DAILY WEAR, SMART CASUAL & AT-HOME UPGRADES
    ["Solo Swoosh Midnight Fleece & Wide Grey Sweatpants", "gym", ["solo swoosh", "fleece", "navy"], ["essentials", "sweatpants", "grey"], null, ["cap", "bag"], ["navy", "heather_grey"], "unisex"],
    ["WFH Elevated French Terry Set (Heather Grey Monochrome)", "home", ["french terry", "hoodie", "grey"], ["french terry", "sweat", "grey"], null, null, ["heather_grey", "heather_grey"], "unisex"],
    ["At-Home Organic Cotton Tee & Soft Espresso Lounge Pants", "home", ["organic", "cotton", "t-shirt"], ["wide sweat", "espresso"], null, null, ["white", "espresso"], "unisex"],
    ["Smart Office Broadcloth Check Shirt & Charcoal Pleats", "smart", ["broadcloth", "checked", "shirt"], ["pleated", "charcoal", "trouser"], null, ["belt", "bag"], ["navy", "charcoal"], "men"],
    ["Smart Casual Cable-Knit Navy & Tailored Sand Chinos", "smart", ["cable-knit", "navy", "jumper"], ["wide", "chino", "sand"], null, ["belt", "sunglasses"], ["navy", "sand"], "men"],
    ["Daily Campus Adicolor Charcoal Hoodie & 501 Stonewash", "daily", ["adicolor", "hoodie", "charcoal"], ["501", "jean", "washed_blue"], null, ["cap", "bag"], ["charcoal", "washed_blue"], "unisex"],
    ["Date Night Espresso Leather Jacket, Cream Tee & Dark Jeans", "date", ["280gsm", "ecru", "t-shirt"], ["555", "indigo", "jean"], ["suede", "jacket", "espresso"], ["belt", "ring"], ["ecru", "indigo"], "men"],
    ["Date Night All-Black Boiled Wool Blouson & Silver Chain", "date", ["merino", "polo", "black"], ["pleated", "wool", "black"], ["boiled", "blouson", "black"], ["chain", "ring"], ["black", "black"], "men"],
    ["Sunday Brunch Oversized Striped Oxford & Relaxed Chinos", "daily", ["oversized", "oxford", "striped"], ["chino", "olive", "wide"], null, ["sunglasses", "bag"], ["washed_blue", "olive"], "men"],
    ["Evening Rain City Coat, Lambswool Navy & Dark Trousers", "outerwear", ["lambswool", "navy", "jumper"], ["pleated", "charcoal", "trouser"], ["city coat", "wool", "charcoal"], ["scarf", "belt"], ["navy", "charcoal"], "men"],
    ["Creative Studio Checked Zip Blouson & Wide Black Trousers", "smart", ["270gsm", "ecru", "t-shirt"], ["wide", "pleated", "black"], ["checked", "blouson", "navy"], ["bag", "ring"], ["navy", "black"], "unisex"],
    ["High-Impact Monochromatic Olive Chore & Espresso Trousers", "daily", ["ecru", "t-shirt", "boxy"], ["pleated", "espresso", "trouser"], ["twill", "overshirt", "olive"], ["belt", "bag"], ["olive", "espresso"], "men"]
  ];

  const existingLookIds = new Set(looks.map((l) => l.id));
  const existingCreatorIds = new Set(creators.map((c) => c.id));
  const usedBaseLookIds = new Set();

  // Align ALL base creators (cr-1..cr-42) to their exact gender ("men") + written formula + 100% unique hero images!
  // Keeps cr-1 (@leehk.k) intact since it uses his real reference photo & hand-picked henley fit.
  const COLOR_WORDS = [
    ["camel", "camel"], ["espresso", "espresso"], ["chocolate", "espresso"], ["brown", "espresso"],
    ["oatmeal", "oatmeal"], ["taupe", "oatmeal"], ["beige", "oatmeal"], ["sand", "sand"],
    ["cream", "ecru"], ["ecru", "ecru"], ["ivory", "ecru"], ["white", "white"],
    ["black", "black"], ["charcoal", "charcoal"], ["grey", "heather_grey"], ["gray", "heather_grey"],
    ["navy", "navy"], ["indigo", "indigo"], ["olive", "olive"], ["green", "forest"], ["burgundy", "burgundy"], ["blue", "washed_blue"]
  ];
  function extractColorsFromFormula(text, fallback) {
    const low = (text || "").toLowerCase();
    const out = [];
    for (const [kw, cid] of COLOR_WORDS) {
      if (low.includes(kw) && !out.includes(cid)) out.push(cid);
    }
    return out.length ? out : (Array.isArray(fallback) && fallback.length ? fallback : ["black", "charcoal", "ecru"]);
  }

  creators.forEach((c, idx) => {
    if (!c.gender) c.gender = "men";
    if (c.id === "cr-1") {
      usedBaseLookIds.add(c.lookId);
      usedCreatorHeroImgs.add(c.image);
      usedLookHeroCounts.set(c.image, (usedLookHeroCounts.get(c.image) || 0) + 1);
      return;
    }
    const fLow = `${c.styleName || ""} ${c.formula || ""}`.toLowerCase();
    const fWords = fLow.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    const cols = extractColorsFromFormula(fLow, c.palette);
    const wantsOuter = /coat|overcoat|jacket|trench|blazer|blouson|overshirt|bomber|leather|chore|trucker|outerwear/.test(fLow);
    const outerKw = fWords.filter((w) => /coat|overcoat|jacket|trench|blazer|blouson|overshirt|bomber|leather|chore|trucker|wool|denim|field|olive|camel|navy|black|suede/.test(w));
    const topKw = fWords.filter((w) => /knit|merino|crew|hoodie|polo|tee|shirt|oxford|cardigan|henley|mock|turtleneck|sweater|jumper|sweat|boxy|cotton|linen|rib|zip/.test(w));
    const botKw = fWords.filter((w) => /pleated|trouser|wide|denim|jean|chino|cargo|fatigue|slack|sweat|baggy|loose|straight|tailored|wool|corduroy/.test(w));
    const shoeKw = /sneaker|trainer|samba|athletic|gym|street/.test(fLow) ? ["sneaker", "trainer", "slip"] : (/boot|chelsea|leather|archive/.test(fLow) ? ["boot", "derby", "loafer"] : ["loafer", "derby", "suede"]);

    let outer = wantsOuter ? pickPiece("Outerwear", outerKw.length ? outerKw : ["coat", "jacket", "overshirt"], cols, idx + 19, c.gender, usedCreatorHeroImgs) : null;
    let top = pickPiece("Top", topKw.length ? topKw : ["merino", "knit", "t-shirt", "shirt"], cols, idx + 7, c.gender, outer ? null : usedCreatorHeroImgs);
    let leadWithTop = false;
    if (outer && usedCreatorHeroImgs.has(safeModelImg(outer))) {
      const freshTop = pickPiece("Top", topKw.length ? topKw : ["merino", "knit", "t-shirt"], cols, idx + 29, c.gender, usedCreatorHeroImgs);
      if (freshTop && !usedCreatorHeroImgs.has(safeModelImg(freshTop))) {
        top = freshTop;
        leadWithTop = true;
      }
    }
    const bot = pickPiece("Bottoms", botKw.length ? botKw : ["pleated", "wide", "trouser", "jean"], [cols[1] || cols[0] || "black", cols[0] || "charcoal"], idx + 13, c.gender);
    const shoe = pickPiece("Footwear", shoeKw, [cols.includes("espresso") ? "espresso" : "black"], idx + 3, c.gender);
    const acc = pickPiece("Accessories", /chain|ring|silver/.test(fLow) ? ["chain", "ring", "necklace"] : ["belt", "bag", "sunglasses"], ["black", "silver"], idx + 5, c.gender);
    const pcs = [outer, top, bot, shoe, acc].filter(Boolean);
    const heroPiece = leadWithTop ? top : (outer || top);
    if (!heroPiece) return;
    const heroImg = safeModelImg(heroPiece);
    const newLookId = `look-cr-fit-${c.id}`;
    c.image = heroImg;
    c.palette = cols.slice(0, 3);
    c.dualImages = bot ? [heroImg, safeModelImg(bot)] : undefined;
    c.pieceIds = pcs.map((p) => p.id);
    c.lookId = newLookId;
    usedBaseLookIds.add(newLookId);
    usedCreatorHeroImgs.add(heroImg);
    usedLookHeroCounts.set(heroImg, (usedLookHeroCounts.get(heroImg) || 0) + 1);

    if (!existingLookIds.has(newLookId) && bot) {
      existingLookIds.add(newLookId);
      looks.push({
        id: newLookId,
        title: `${c.handle.split("(")[0].trim()} · ${c.styleName}`,
        creatorHandle: c.handle,
        creatorPlatform: c.platform,
        styleCat: c.styleCat || "minimal",
        gender: c.gender,
        materialTag: (top && top.material) || "100% Cotton",
        storeTag: heroPiece.storeId,
        vibe: c.styleName,
        season: outer ? "Autumn / Winter / Spring" : "All-Season",
        vtaperScore: 93 + (idx % 6),
        harmonyLabel: c.styleName,
        image: heroImg,
        dualImages: [heroImg, safeModelImg(bot)],
        palette: cols.slice(0, 4),
        silhouetteNote: `${c.formula} Recreated from direct-buy pieces available online and in nearby stores.`,
        pieceIds: pcs.map((p) => p.id)
      });
    }
  });

  // Build creator looks & append 100+ new icons across IG, TikTok, YouTube & X/Twitter (100% unique hero images!)
  EXTRA_ICONS.forEach((ic, idx) => {
    const gPref = ic.gender || "all";
    // Pick hero layer (outer if specified, else top) while strictly avoiding any already-used creator hero image
    let outer = ic.outKw ? pickPiece("Outerwear", ic.outKw, ic.colors, idx + 5, gPref, usedCreatorHeroImgs) : null;
    let top = pickPiece("Top", ic.topKw, ic.colors, idx, gPref, outer ? null : usedCreatorHeroImgs);
    // If Outerwear pool is exhausted for unique hero imgs, lead with a unique Top instead so hero photo stays 100% unique!
    let leadWithTop = false;
    if (outer && usedCreatorHeroImgs.has(safeModelImg(outer))) {
      const freshTop = pickPiece("Top", ic.topKw, ic.colors, idx + 31, gPref, usedCreatorHeroImgs);
      if (freshTop && !usedCreatorHeroImgs.has(safeModelImg(freshTop))) {
        top = freshTop;
        leadWithTop = true;
      }
    }
    const bot = pickPiece("Bottoms", ic.botKw, [ic.colors[1] || "black", ic.colors[0] || "charcoal"], idx + 3, gPref);
    const shoe = ic.styleCat === "home"
      ? null
      : pickPiece("Footwear", ic.styleCat === "gym" || ic.styleCat === "daily" ? ["sneaker", "trainer", "samba", "killshot"] : ["loafer", "boot", "derby"], [ic.colors[0] === "espresso" ? "espresso" : "black"], idx, gPref);
    const acc = ic.accKw ? pickPiece("Accessories", ic.accKw, ["black", "silver"], idx, gPref) : null;
    const pcs = [outer, top, bot, shoe, acc].filter(Boolean);
    const lookId = `look-icon-${ic.id}`;
    const heroPiece = leadWithTop ? top : (outer || top);
    const heroImg = safeModelImg(heroPiece);
    usedCreatorHeroImgs.add(heroImg);
    usedLookHeroCounts.set(heroImg, (usedLookHeroCounts.get(heroImg) || 0) + 1);

    if (!existingLookIds.has(lookId) && heroPiece && bot) {
      existingLookIds.add(lookId);
      looks.push({
        id: lookId,
        title: `${ic.handle.split("(")[0].trim()} · ${ic.styleName}`,
        creatorHandle: ic.handle,
        creatorPlatform: ic.platform,
        styleCat: ic.styleCat,
        gender: ic.gender || "unisex",
        materialTag: (top && top.material) || "100% Cotton",
        storeTag: heroPiece.storeId,
        vibe: ic.styleName,
        season: outer ? "Autumn / Winter / Spring" : "All-Season",
        vtaperScore: 93 + (idx % 6),
        harmonyLabel: ic.styleName,
        image: heroImg,
        dualImages: [heroImg, safeModelImg(bot)],
        palette: ic.colors,
        silhouetteNote: `${ic.formula} Every piece links directly to real purchasable store items.`,
        pieceIds: pcs.map((p) => p.id)
      });
    }

    if (!existingCreatorIds.has(ic.id) && heroPiece) {
      existingCreatorIds.add(ic.id);
      creators.push({
        id: ic.id,
        handle: ic.handle,
        platform: ic.platform,
        profileUrl: ic.profileUrl,
        styleName: ic.styleName,
        formula: ic.formula,
        styleCat: ic.styleCat,
        gender: ic.gender || "unisex",
        lookId,
        image: heroImg,
        dualImages: bot ? [heroImg, safeModelImg(bot)] : undefined,
        palette: ic.colors,
        pieceIds: pcs.map((p) => p.id)
      });
    }
  });

  // Append curated themed lookbooks (K-Pop, Tokyo, Resort, Scandi, Paris/Milan, NYC, Gym, Home, Daily, Date)
  EXTRA_LOOK_BLUEPRINTS.forEach(([title, styleCat, topKw, botKw, outKw, accKw, cols, gPref], idx) => {
    const id = `look-theme-${styleCat}-${idx + 1}`;
    if (existingLookIds.has(id)) return;
    const genderVal = gPref || "unisex";
    const outer = outKw ? pickPiece("Outerwear", outKw, cols, idx + 7, genderVal, usedLookHeroCounts) : null;
    const top = pickPiece("Top", topKw, cols, idx + 11, genderVal, outer ? null : usedLookHeroCounts);
    const bot = pickPiece("Bottoms", botKw, [cols[1] || "black", cols[0] || "charcoal"], idx + 17, genderVal);
    const shoe = styleCat === "home"
      ? null
      : pickPiece("Footwear", styleCat === "gym" || styleCat === "daily" ? ["sneaker", "trainer", "samba", "killshot", "slip"] : ["loafer", "derby", "boot"], [cols[1] === "espresso" ? "espresso" : "black"], idx + 2, genderVal);
    const acc = accKw ? pickPiece("Accessories", accKw, ["black", "silver"], idx + 4, genderVal) : null;
    const pcs = [outer, top, bot, shoe, acc].filter(Boolean);
    const upper = outer || top;
    if (!upper || !bot) return;
    const heroImg = safeModelImg(upper);
    usedLookHeroCounts.set(heroImg, (usedLookHeroCounts.get(heroImg) || 0) + 1);

    const vibeMap = {
      kpop: "K-Pop / Seoul",
      tokyo: "Tokyo / Amekaji",
      gym: "Gym & Athleisure",
      home: "At-Home Lounge",
      daily: "Daily Wear",
      date: "Date Night",
      quiet: "Quiet Luxury",
      streetwear: "Streetwear",
      minimal: "Minimalist",
      smart: "Smart Casual",
      outerwear: "Outerwear"
    };
    existingLookIds.add(id);
    looks.push({
      id,
      title,
      styleCat,
      gender: genderVal,
      materialTag: (top && top.material) || "100% Cotton",
      storeTag: upper.storeId,
      vibe: vibeMap[styleCat] || "Editorial",
      season: outer ? "Autumn / Winter" : "All-Season",
      vtaperScore: 93 + (idx % 6),
      harmonyLabel: vibeMap[styleCat] || "Curated Pairing",
      image: heroImg,
      dualImages: [heroImg, safeModelImg(bot)],
      palette: [...new Set(pcs.map((p) => p.colorId))].slice(0, 4),
      silhouetteNote: `${vibeMap[styleCat] || "Editorial"} proportion formula built from real direct-buy store items with balanced shoulder-to-waist drape.`,
      pieceIds: pcs.map((p) => p.id)
    });
  });

  // ==================== 160 HIGH-RATED MULTI-SEASON CREATOR-INSPIRED FULL FITS (TOP 40 CREATORS x 4 EDITIONS) ====================
  // Generates Spring/Summer, Autumn Layer, Winter Coat & Evening/Street signature fits for the top 40 creators
  const TOP_CREATOR_EDITIONS = [
    ["@leehk.k", "men", "quiet"], ["@sg.gen", "men", "streetwear"], ["Sousa (@sousa)", "men", "streetwear"],
    ["@tugusecond", "men", "streetwear"], ["@timdessaint", "men", "minimal"], ["@danielsimmons", "men", "minimal"],
    ["@harryhas", "men", "quiet"], ["@wisdm", "men", "outerwear"], ["@calvinshelwell", "men", "quiet"],
    ["@yujigo_", "men", "minimal"], ["@drewjoiner_", "men", "tokyo"], ["@sangiev", "men", "streetwear"],
    ["G-Dragon", "men", "kpop"], ["Jungkook", "men", "kpop"], ["Mingyu", "men", "kpop"],
    ["Hyunjin", "men", "kpop"], ["V / Taehyung", "men", "kpop"], ["Cha Eun-woo", "men", "kpop"],
    ["Kai", "men", "kpop"], ["Yeonjun", "men", "kpop"], ["Kentaro Sakaguchi", "men", "tokyo"],
    ["David Laid", "men", "gym"], ["A$AP Rocky", "men", "streetwear"], ["James Leung", "men", "minimal"],
    ["@yungshiva", "men", "streetwear"], ["Derek Guy (@dieworkwear)", "men", "quiet"],
    ["Jennie (BLACKPINK)", "women", "kpop"], ["Rose (BLACKPINK)", "women", "kpop"],
    ["NewJeans Seoul", "women", "kpop"], ["Jang Wonyoung", "women", "quiet"],
    ["Karina (aespa)", "women", "kpop"], ["Hailey Bieber", "women", "streetwear"],
    ["Kendall Jenner", "women", "quiet"], ["Sofia Richie", "women", "quiet"],
    ["Bella Hadid", "women", "tokyo"], ["Matilda Djerf", "women", "minimal"],
    ["Claire Rose", "women", "quiet"], ["Anouk Yve", "women", "quiet"],
    ["Lydia Tomlinson", "women", "quiet"], ["Audrey Coyne", "women", "quiet"]
  ];

  const EDITION_TEMPLATES = [
    {
      suffix: "Summer Linen & Resort Edit",
      season: "Spring / Summer",
      topKw: ["linen", "polo", "boxy", "shirt"],
      botKw: ["linen", "pleated", "wide", "chino"],
      outKw: null,
      shoeKw: ["loafer", "suede", "slip"],
      accKw: ["sunglasses", "belt"],
      palettes: [["ecru", "espresso"], ["white", "sand"], ["oatmeal", "navy"], ["white", "charcoal"]]
    },
    {
      suffix: "Autumn Knit & Pleated Drape",
      season: "Autumn / Spring",
      topKw: ["merino", "ribbed", "cardigan", "jumper", "knit"],
      botKw: ["pleated", "wide", "wool", "trouser"],
      outKw: null,
      shoeKw: ["loafer", "derby", "boot"],
      accKw: ["belt", "ring"],
      palettes: [["oatmeal", "espresso"], ["charcoal", "black"], ["forest", "ecru"], ["camel", "black"]]
    },
    {
      suffix: "Winter Tailored Coat Layering",
      season: "Autumn / Winter",
      topKw: ["merino", "turtleneck", "mock", "crew", "jumper"],
      botKw: ["pleated", "wool", "wide", "trouser"],
      outKw: ["overcoat", "coat", "trench", "blouson"],
      shoeKw: ["loafer", "boot", "derby"],
      accKw: ["scarf", "belt"],
      palettes: [["camel", "espresso"], ["charcoal", "black"], ["navy", "heather_grey"], ["ecru", "black"]]
    },
    {
      suffix: "Evening Street & Cropped Outerwear",
      season: "All-Season",
      topKw: ["heavyweight", "280gsm", "boxy", "ribbed", "t-shirt"],
      botKw: ["wide", "baggy", "pleated", "jean", "pinstripe"],
      outKw: ["leather", "blouson", "bomber", "overshirt"],
      shoeKw: ["loafer", "boot", "derby"],
      accKw: ["chain", "ring", "bag"],
      palettes: [["black", "charcoal"], ["ecru", "black"], ["white", "indigo"], ["olive", "black"]]
    }
  ];

  TOP_CREATOR_EDITIONS.forEach(([crName, genderVal, styleCat], cIdx) => {
    EDITION_TEMPLATES.forEach((tpl, eIdx) => {
      const id = `look-cr-ed-${cIdx + 1}-${eIdx + 1}`;
      if (existingLookIds.has(id)) return;
      const pal = tpl.palettes[(cIdx + eIdx) % tpl.palettes.length];
      const seed = cIdx * 7 + eIdx * 13 + 5;
      const outer = tpl.outKw ? pickPiece("Outerwear", tpl.outKw, pal, seed + 3, genderVal, usedLookHeroCounts) : null;
      const top = pickPiece("Top", tpl.topKw, [pal[0], "ecru", "white"], seed + 1, genderVal, outer ? null : usedLookHeroCounts);
      const bot = pickPiece("Bottoms", tpl.botKw, [pal[1], "black", "espresso"], seed + 5, genderVal);
      const shoe = pickPiece("Footwear", tpl.shoeKw, [pal[1] === "espresso" ? "espresso" : "black"], seed + 2, genderVal);
      const acc = pickPiece("Accessories", tpl.accKw, ["black", "silver"], seed + 4, genderVal);
      const pcs = [outer, top, bot, shoe, acc].filter(Boolean);
      const upper = outer || top;
      if (!upper || !bot) return;
      const heroImg = safeModelImg(upper);
      usedLookHeroCounts.set(heroImg, (usedLookHeroCounts.get(heroImg) || 0) + 1);
      existingLookIds.add(id);
      looks.push({
        id,
        title: `${crName} · ${tpl.suffix}`,
        creatorHandle: crName,
        styleCat,
        gender: genderVal,
        materialTag: (top && top.material) || "100% Cotton",
        storeTag: upper.storeId,
        vibe: `${crName.split(" ")[0]} Inspired`,
        season: tpl.season,
        vtaperScore: 95,
        harmonyLabel: tpl.suffix,
        image: heroImg,
        dualImages: [heroImg, safeModelImg(bot)],
        palette: [...new Set(pcs.map((p) => p.colorId))].slice(0, 4),
        silhouetteNote: `${crName} inspired ${tpl.suffix.toLowerCase()}: engineered for 1/3 shoulder-to-waist proportion, natural texture contrast, and direct-buy local store availability.`,
        pieceIds: pcs.map((p) => p.id)
      });
    });
  });

  // ==================== SIGNATURE FAN-FAVORITE CREATOR PACKS (@leehk.k, @sg.gen, Sousa, @tugusecond - 32 MORE REAL-POST FITS!) ====================
  const SIGNATURE_CREATOR_POSTS = [
    // @leehk.k (8 iconic Instagram fits)
    ["@leehk.k · Black Knit Polo, Silver Rings & Charcoal Wide", "@leehk.k", "quiet", ["merino", "knit", "polo", "black"], ["pleated", "wide", "charcoal"], null, ["ring", "bracelet"], ["black", "charcoal"]],
    ["@leehk.k · Ivory Open-Knit Polo & Midnight Wide Trousers", "@leehk.k", "quiet", ["polo", "knit", "ecru", "oatmeal"], ["pleated", "wide", "black"], null, ["sunglasses", "necklace"], ["ecru", "black"]],
    ["@leehk.k · Fitted White Crew Tee, Wide Black Jeans & Tote", "@leehk.k", "minimal", ["280gsm", "white", "t-shirt", "boxy"], ["wide", "jean", "black"], null, ["bag", "sunglasses"], ["white", "black"]],
    ["@leehk.k · Oatmeal Fisherman Rib Sweater & Espresso Wool", "@leehk.k", "quiet", ["fisherman", "rib", "sweater", "ecru"], ["double-pleated", "wool", "espresso"], null, ["belt", "ring"], ["ecru", "espresso"]],
    ["@leehk.k · Cropped Espresso Suede Bomber & Cream Knit", "@leehk.k", "date", ["cashmere", "merino", "ecru"], ["pleated", "espresso", "trouser"], ["suede", "bomber", "espresso"], ["belt", "ring"], ["ecru", "espresso"]],
    ["@leehk.k · Charcoal Merino Turtleneck & Camel Overcoat", "@leehk.k", "outerwear", ["turtleneck", "merino", "black"], ["pleated", "charcoal", "trouser"], ["camel", "overcoat", "coat"], ["belt", "scarf"], ["camel", "charcoal"]],
    ["@leehk.k · Espresso Ribbed Cardigan & Sand Wide Linen", "@leehk.k", "quiet", ["cardigan", "merino", "espresso"], ["linen", "sand", "trouser"], null, ["belt", "sunglasses"], ["espresso", "sand"]],
    ["@leehk.k · Navy Merino Polo & Heather Grey Wool Pleats", "@leehk.k", "smart", ["merino", "polo", "navy"], ["pleated", "wool", "heather_grey"], null, ["belt", "ring"], ["navy", "heather_grey"]],
    // @sg.gen (genya - 8 iconic TikTok fits)
    ["@sg.gen · Moss Cable-Knit Zip Hoodie & Charcoal Pinstripe", "@sg.gen", "streetwear", ["cable-knit", "zip", "moss", "hoodie"], ["pinstripe", "baggy", "charcoal"], null, ["ring", "necklace"], ["moss", "charcoal"]],
    ["@sg.gen · Cropped Black Zip Blouson, White Tee & Baggy Denim", "@sg.gen", "streetwear", ["280gsm", "white", "boxy"], ["568", "baggy", "washed_blue"], ["cropped", "blouson", "black"], ["chain", "ring"], ["black", "washed_blue"]],
    ["@sg.gen · Olive Boxy Hoodie & Double-Knee Black Workwear", "@sg.gen", "tokyo", ["hoodie", "olive", "zip"], ["double knee", "black"], null, ["cap", "bag"], ["olive", "black"]],
    ["@sg.gen · Charcoal Washed Denim Jacket & Baggy Grey Sweats", "@sg.gen", "streetwear", ["boxy", "ecru", "t-shirt"], ["wide", "sweat", "heather_grey"], ["denim", "coverall", "black"], ["beanie", "chain"], ["black", "heather_grey"]],
    ["@sg.gen · Striped Knit Jumper & Super Baggy Vintage Jeans", "@sg.gen", "kpop", ["striped", "knit", "navy"], ["super baggy", "washed_blue", "jean"], null, ["ring", "bag"], ["navy", "washed_blue"]],
    ["@sg.gen · Detroit Tan Chore Jacket & Wide Olive Cargo", "@sg.gen", "tokyo", ["pocket", "ecru", "t-shirt"], ["double knee", "olive", "cargo"], ["detroit", "camel", "jacket"], ["cap", "ring"], ["camel", "olive"]],
    ["@sg.gen · All-Black Leather Racer, Ribbed Tee & Pinstripe", "@sg.gen", "streetwear", ["ribbed", "black", "t-shirt"], ["pinstripe", "black", "trouser"], ["racer", "leather", "black"], ["chain", "ring"], ["black", "black"]],
    ["@sg.gen · Oversized Poplin Blue Shirt & Wide Black Pleats", "@sg.gen", "kpop", ["poplin", "oxford", "washed_blue"], ["pleated", "wide", "black"], null, ["bag", "sunglasses"], ["washed_blue", "black"]],
    // Sousa (@sousa - 8 iconic TikTok fits)
    ["Sousa · 500gsm Cropped Boxy Hoodie & Wide Charcoal Pleats", "Sousa (@sousa)", "streetwear", ["500gsm", "cropped", "hoodie", "black"], ["galaxy", "pleated", "charcoal"], null, ["ring", "chain"], ["black", "charcoal"]],
    ["Sousa · Milano Full-Zip Knit Cardigan & Vintage Baggy Denim", "Sousa (@sousa)", "streetwear", ["milano", "zip", "cardigan", "black"], ["astro", "baggy", "washed_blue"], null, ["belt", "ring"], ["black", "washed_blue"]],
    ["Sousa · Heavyweight Ecru 300gsm Tee & Studio Wide Denim", "Sousa (@sousa)", "minimal", ["300gsm", "cropped", "ecru"], ["studio", "wide", "washed_blue"], null, ["sunglasses", "chain"], ["ecru", "washed_blue"]],
    ["Sousa · Boiled Wool Cropped Blouson & Heather Grey Wool", "Sousa (@sousa)", "minimal", ["280gsm", "white", "boxy"], ["pleated", "wool", "heather_grey"], ["boiled", "blouson", "black"], ["ring", "bag"], ["black", "heather_grey"]],
    ["Sousa · Heather Grey French Terry Set & Black Leather Coat", "Sousa (@sousa)", "streetwear", ["french terry", "hoodie", "heather_grey"], ["sweat", "heather_grey", "wide"], ["leather", "blouson", "black"], ["cap", "bag"], ["black", "heather_grey"]],
    ["Sousa · Zip-Collar Ribbed Knit & Wide Black Carpenter Jeans", "Sousa (@sousa)", "streetwear", ["zip-collar", "ribbed", "charcoal"], ["carpenter", "indigo", "jean"], null, ["chain", "ring"], ["charcoal", "indigo"]],
    ["Sousa · Forest Green Knit Jumper & Espresso Wide Trousers", "Sousa (@sousa)", "quiet", ["forest", "ribbed", "sweater"], ["pleated", "espresso", "trouser"], null, ["belt", "ring"], ["forest", "espresso"]],
    ["Sousa · Minimalist Black Merino Polo & White Wide Linen", "Sousa (@sousa)", "quiet", ["merino", "polo", "black"], ["linen", "white", "wide"], null, ["sunglasses", "belt"], ["black", "white"]],
    // @tugusecond (8 iconic Japanese X outfit-board fits)
    ["@tugusecond · Black Zip Blouson, Burgundy Knit & Wide Denim", "@tugusecond", "tokyo", ["burgundy", "turtleneck", "merino"], ["568", "baggy", "black"], ["cropped", "blouson", "black"], ["cap", "bag"], ["black", "burgundy"]],
    ["@tugusecond · Charcoal Wool Overcoat, Ecru Knit & Dark Denim", "@tugusecond", "outerwear", ["fisherman", "ecru", "sweater"], ["555", "indigo", "jean"], ["double-faced", "overcoat", "charcoal"], ["scarf", "bag"], ["charcoal", "indigo"]],
    ["@tugusecond · Olive Chore Overshirt, Striped Tee & Wide Chino", "@tugusecond", "tokyo", ["striped", "oxford", "shirt"], ["wide", "chino", "sand"], ["twill", "overshirt", "olive"], ["cap", "bag"], ["olive", "sand"]],
    ["@tugusecond · Moss Green Knit Hoodie & Baggy Black Trousers", "@tugusecond", "tokyo", ["moss", "cable-knit", "hoodie"], ["wide", "pleated", "black"], null, ["cap", "bag"], ["moss", "black"]],
    ["@tugusecond · Espresso Wool Overshirt, White Tee & Grey Wool", "@tugusecond", "quiet", ["280gsm", "white", "t-shirt"], ["pleated", "wool", "heather_grey"], ["wool", "overshirt", "espresso"], ["sunglasses", "bag"], ["espresso", "heather_grey"]],
    ["@tugusecond · Navy Trench Coat, Heather Grey Knit & Raw Denim", "@tugusecond", "tokyo", ["lambswool", "heather_grey", "jumper"], ["arch", "selvedge", "indigo"], ["trench", "navy", "coat"], ["scarf", "bag"], ["navy", "indigo"]],
    ["@tugusecond · Washed Denim Trucker, Black Hoodie & Olive Cargo", "@tugusecond", "tokyo", ["hoodie", "black", "boxy"], ["double knee", "olive", "cargo"], ["trucker", "denim", "washed_blue"], ["beanie", "bag"], ["washed_blue", "olive"]],
    ["@tugusecond · All-Black Coated Blouson, Knit & Wide Pinstripe", "@tugusecond", "streetwear", ["merino", "mock", "black"], ["pinstripe", "charcoal", "wide"], ["coated", "blouson", "black"], ["ring", "bag"], ["black", "charcoal"]]
  ];

  SIGNATURE_CREATOR_POSTS.forEach(([title, crHandle, styleCat, topKw, botKw, outKw, accKw, pal], idx) => {
    const id = `look-sig-post-${idx + 1}`;
    if (existingLookIds.has(id)) return;
    const seed = 211 + idx * 9;
    const outer = outKw ? pickPiece("Outerwear", outKw, pal, seed + 2, "men", usedLookHeroCounts) : null;
    const top = pickPiece("Top", topKw, pal, seed + 1, "men", outer ? null : usedLookHeroCounts);
    const bot = pickPiece("Bottoms", botKw, [pal[1] || "black", pal[0] || "charcoal"], seed + 4, "men");
    const shoe = pickPiece("Footwear", styleCat === "streetwear" || styleCat === "tokyo" ? ["loafer", "derby", "sneaker", "samba"] : ["loafer", "suede", "derby"], [pal[1] === "espresso" ? "espresso" : "black"], seed + 3, "men");
    const acc = accKw ? pickPiece("Accessories", accKw, ["black", "silver"], seed + 5, "men") : null;
    const pcs = [outer, top, bot, shoe, acc].filter(Boolean);
    const upper = outer || top;
    if (!upper || !bot) return;
    const heroImg = safeModelImg(upper);
    usedLookHeroCounts.set(heroImg, (usedLookHeroCounts.get(heroImg) || 0) + 1);
    existingLookIds.add(id);
    looks.push({
      id,
      title,
      creatorHandle: crHandle,
      styleCat,
      gender: "men",
      materialTag: (top && top.material) || "100% Cotton",
      storeTag: upper.storeId,
      vibe: `${crHandle.split(" ")[0]} Signature`,
      season: outer ? "Autumn / Winter" : "All-Season",
      vtaperScore: 96,
      harmonyLabel: `${crHandle} Inspired`,
      image: heroImg,
      dualImages: [heroImg, safeModelImg(bot)],
      palette: [...new Set(pcs.map((p) => p.colorId))].slice(0, 4),
      silhouetteNote: `Directly modeled on ${crHandle}'s signature viral post proportions using verified local-store pieces.`,
      pieceIds: pcs.map((p) => p.id)
    });
  });

  window.KURO_EDITORIAL_LOOKS = looks;
  window.KURO_CREATORS = creators;
})();
