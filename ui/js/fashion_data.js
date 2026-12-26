// Kuro - Curated Store Directory (Verified Search URLs + Smart Query Normalizer), Menswear Palette & Creator Lookbooks

window.kuroCompactQuery = function (storeId, rawQuery) {
  const raw = String(rawQuery || "").toLowerCase().trim();
  if (!raw) return "sweater";

  // Store-specific exact catalog keyword mapping so links NEVER hit "0 results / item not found"
  if (storeId === "octori") {
    if (raw.includes("hoodie") || raw.includes("fleece")) return "hoodie";
    if (raw.includes("denim") || raw.includes("jean")) return "denim";
    if (raw.includes("sweat") || raw.includes("pant") || raw.includes("trouser")) return "sweatpants";
    if (raw.includes("jacket") || raw.includes("coat") || raw.includes("blouson")) return "jacket";
    if (raw.includes("shirt") || raw.includes("button")) return "shirt";
    return "tee";
  }

  if (storeId === "levis") {
    if (raw.includes("568")) return "568";
    if (raw.includes("555")) return "555";
    if (raw.includes("501")) return "501";
    if (raw.includes("trucker") || raw.includes("jacket")) return "trucker jacket";
    if (raw.includes("belt")) return "leather belt";
    if (raw.includes("loose") || raw.includes("baggy") || raw.includes("wide")) return "loose jeans";
    return "relaxed jeans";
  }

  if (storeId === "uniqlo") {
    if (raw.includes("pleated") || raw.includes("trouser") || raw.includes("slack")) return "pleated wide trousers";
    if (raw.includes("chino")) return "wide fit chino";
    if (raw.includes("cargo") || raw.includes("fatigue") || raw.includes("parachute")) return "wide cargo";
    if (raw.includes("jean") || raw.includes("denim")) return "wide straight jeans";
    if (raw.includes("henley") || raw.includes("waffle")) return "waffle";
    if (raw.includes("lambswool")) return "lambswool jumper";
    if (raw.includes("souffle")) return "souffle yarn";
    if (raw.includes("merino") && raw.includes("polo")) return "merino polo";
    if (raw.includes("merino") || raw.includes("mock") || raw.includes("ribbed") || raw.includes("sweater") || raw.includes("jumper")) return "sweater";
    if (raw.includes("linen")) return "premium linen shirt";
    if (raw.includes("blouson") || raw.includes("chore") || raw.includes("utility")) return "utility blouson";
    if (raw.includes("overshirt")) return "overshirt";
    if (raw.includes("coat")) return "coat";
    if (raw.includes("hoodie")) return "sweat hoodie";
    if (raw.includes("belt")) return "leather belt";
    if (raw.includes("scarf")) return "scarf";
    if (raw.includes("tee") || raw.includes("t-shirt")) return "crew neck t-shirt";
    return "wide trousers";
  }

  // Normalize fancy shade words to standard retailer color words & strip noisy adjectives/size tags
  let q = raw
    .replace(/\bsize\s+[a-z0-9]+\b/g, "")
    .replace(/\b100%\b/g, "")
    .replace(/\b(men|mens|women|womens|unisex|chunky|fisherman|raglan|heavyweight|high-rise|high rise|relaxed|tailored|structured|vintage|minimalist|elevated|wide-fit|wide-leg|double-pleated|stay loose|extra-fine|brushed|premium|clean|fluid|drape|archive|italian)\b/g, " ")
    .replace(/\bespresso\b|\bchocolate\b/g, "brown")
    .replace(/\boatmeal\b|\bstone\b|\bsand\b|\btaupe\b/g, "beige")
    .replace(/\becru\b|\boff white\b/g, "cream")
    .replace(/\bcharcoal\b|\bheather\b/g, "grey")
    .replace(/\bforest\b|\bmoss\b|\bsage\b/g, "green")
    .replace(/\bmidnight\b/g, "navy")
    .replace(/\s+/g, " ")
    .trim();

  const words = q.split(" ").filter(Boolean);
  if (storeId === "protocol" || storeId === "ca") {
    // Keep 2 clean core words so search always returns plenty of hits
    return words.slice(-2).join(" ") || "trousers";
  }
  if (storeId === "hm" || storeId === "zara" || storeId === "harryrosen") {
    return words.slice(0, 3).join(" ") || "sweater";
  }
  // Vinted, Grailed, Google Shopping handle 3-4 descriptive keywords super well
  return words.slice(0, 4).join(" ") || raw;
};

window.KURO_STORES = [
  {
    id: "uniqlo",
    name: "Uniqlo",
    tier: "High-Street",
    priceRange: "EUR 14 - 99",
    bestFor: "Pleated Wide Trousers, U Heavyweight Tees, 100% Lambswool & Souffle Knits, Utility Blousons",
    fitNote: "True to size; go 1 size up on tops for boxy drape. Pleated Wide Trousers are the #1 staple.",
    homeUrl: "https://www.uniqlo.com/nl/en/men",
    searchUrl: (q) => `https://www.uniqlo.com/nl/en/search?q=${encodeURIComponent(window.kuroCompactQuery("uniqlo", q))}`,
    tags: ["trousers", "knitwear", "basics", "outerwear", "nl-physical"]
  },
  {
    id: "hm",
    name: "H&M",
    tier: "High-Street",
    priceRange: "EUR 15 - 79",
    bestFor: "Ribbed Henleys, Loose-Fit Tailored Trousers, Boxy Overshirts, Heavyweight Hoodies",
    fitNote: "Relaxed & Loose Fit lines run slightly boxy. Check care labels for cotton/wool blends.",
    homeUrl: "https://www2.hm.com/en_eur/men.html",
    searchUrl: (q) => `https://www2.hm.com/en_eur/search-results.html?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["knitwear", "trousers", "streetwear", "nl-physical"]
  },
  {
    id: "ca",
    name: "C&A",
    tier: "High-Street",
    priceRange: "EUR 15 - 69",
    bestFor: "Affordable Knit Sweaters, Everyday Chinos, Basic Crewnecks, Clean Winter Coats",
    fitNote: "Classic European cut. Size up 1 on knitwear for a softer shoulder drape.",
    homeUrl: "https://www.c-and-a.com/eu/en/shop/men",
    searchUrl: (q) => `https://www.c-and-a.com/eu/en/shop/search?q=${encodeURIComponent(window.kuroCompactQuery("ca", q))}`,
    tags: ["basics", "knitwear", "coats", "nl-physical"]
  },
  {
    id: "zara",
    name: "Zara",
    tier: "High-Street",
    priceRange: "EUR 29 - 139",
    bestFor: "Cropped Boxy Jackets, Textured Ribbed Knits, Wide Pleated Trousers, Leather Loafers",
    fitNote: "Strongest high-street silhouettes for @leehk.k and Sousa vibes; cropped outerwear hits right at the belt.",
    homeUrl: "https://www.zara.com/nl/en/man-mkt534.html",
    searchUrl: (q) => `https://www.zara.com/nl/en/search?searchTerm=${encodeURIComponent(window.kuroCompactQuery("zara", q))}`,
    tags: ["outerwear", "knitwear", "trousers", "footwear", "nl-physical"]
  },
  {
    id: "levis",
    name: "Levi's",
    tier: "Denim & Heritage",
    priceRange: "EUR 75 - 145",
    bestFor: "568 Stay Loose, 555 Relaxed Straight, 501 Original, Trucker Type III Jackets",
    fitNote: "568 Stay Loose nails the Genya/Sousa baggy leg; 555 Relaxed Straight works smart-casual with loafers.",
    homeUrl: "https://www.levi.com/NL/en/clothing/men/c/levi_clothing_men",
    searchUrl: (q) => `https://www.levi.com/NL/en/search/${encodeURIComponent(window.kuroCompactQuery("levis", q))}`,
    tags: ["denim", "outerwear", "belts", "nl-physical"]
  },
  {
    id: "octori",
    name: "Octori (@officialoctori)",
    tier: "Streetwear & Niche",
    priceRange: "EUR 42 - 125",
    bestFor: "Heavyweight Cropped Hoodies, Baggy Sweats, Washed Wide Denim, Structured Boxy Tees",
    fitNote: "Built around cropped torso + wide leg proportions. Ideal for V-taper frames.",
    homeUrl: "https://officialoctori.com/",
    igUrl: "https://www.instagram.com/officialoctori/",
    searchUrl: (q) => `https://officialoctori.com/search?q=${encodeURIComponent(window.kuroCompactQuery("octori", q))}`,
    tags: ["streetwear", "hoodies", "denim", "boxy"]
  },
  {
    id: "protocol",
    name: "Protocol",
    tier: "Tailoring & Contemporary",
    priceRange: "EUR 65 - 240",
    bestFor: "Smart-Casual Tailored Trousers, Structured Knitwear, Coats & Contemporary Menswear",
    fitNote: "Bridge between high-street and luxury tailoring.",
    homeUrl: "https://www.protocolmenswear.com/",
    searchUrl: (q) => `https://www.protocolmenswear.com/search?q=${encodeURIComponent(window.kuroCompactQuery("protocol", q))}`,
    tags: ["tailoring", "knitwear", "outerwear", "trousers"]
  },
  {
    id: "harryrosen",
    name: "Harry Rosen",
    tier: "Elevated & Luxury",
    priceRange: "EUR 120 - 550+",
    bestFor: "Fine Italian Ribbed Knitwear, Cashmere, Wool Overcoats, Tailored Trousers & Full-Grain Belts",
    fitNote: "Investment pieces with superior drape, shoulder construction, and heavyweight natural yarns.",
    homeUrl: "https://www.harryrosen.com/en/shop/menswear",
    searchUrl: (q) => `https://www.harryrosen.com/en/search?text=${encodeURIComponent(window.kuroCompactQuery("harryrosen", q))}`,
    tags: ["luxury", "knitwear", "tailoring", "coats", "belts"]
  },
  {
    id: "v0pc0k",
    name: "v0pc0k",
    tier: "Archive & Indie",
    priceRange: "EUR 40 - 160",
    bestFor: "Indie Archive Streetwear, Niche Cut-and-Sew Silhouettes & Limited Drops",
    fitNote: "Search across drops, IG, and archive resellers for matching structured cuts.",
    homeUrl: "https://www.google.com/search?q=v0pc0k+clothing",
    searchUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent("v0pc0k " + window.kuroCompactQuery("v0pc0k", q))}`,
    tags: ["archive", "streetwear", "indie"]
  },
  {
    id: "vinted",
    name: "Vinted (NL/EU Thrift)",
    tier: "Thrift & Secondhand",
    priceRange: "EUR 8 - 45",
    bestFor: "Vintage Levi's, Heavy Wool Sweaters, COS/Massimo Dutti Trousers, Leather Belts & Watches",
    fitNote: "Filter by Material: 100% Cotton or Wool + Condition: Very Good.",
    homeUrl: "https://www.vinted.nl/catalog?catalog[]=5",
    searchUrl: (q) => `https://www.vinted.nl/catalog?search_text=${encodeURIComponent(window.kuroCompactQuery("vinted", q))}`,
    tags: ["thrift", "vintage", "budget", "denim", "knitwear", "trousers"]
  },
  {
    id: "grailed",
    name: "Grailed (Curated Archive)",
    tier: "Thrift & Secondhand",
    priceRange: "EUR 25 - 220",
    bestFor: "Japanese Vintage, Korean Minimalist Streetwear, Vintage Workwear, Archive Outerwear & Watches",
    fitNote: "Best source for Genya (@sg.gen) and @tugusecond archive silhouettes.",
    homeUrl: "https://www.grailed.com/categories/all",
    searchUrl: (q) => `https://www.grailed.com/shop?search=${encodeURIComponent(window.kuroCompactQuery("grailed", q))}`,
    tags: ["thrift", "vintage", "archive", "streetwear", "japanese"]
  },
  {
    id: "bershka",
    name: "Bershka",
    tier: "High-Street",
    priceRange: "EUR 19 - 89",
    bestFor: "Super Baggy Denim, Boxy Cropped Jackets, Heavyweight Streetwear Hoodies, Barrel Trousers",
    fitNote: "Relaxed & boxy silhouettes run true to streetwear proportions.",
    homeUrl: "https://www.bershka.com/nl/en/man-c1010193165.html",
    searchUrl: (q) => `https://www.bershka.com/nl/en/q/${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["streetwear", "denim", "outerwear", "nl-physical"]
  },
  {
    id: "cos",
    name: "COS",
    tier: "Architectural Minimal",
    priceRange: "EUR 45 - 290",
    bestFor: "Heavyweight 280gsm Tees, Double-Faced Wool Coats, Pleated Wool Trousers, Fine Merino",
    fitNote: "Architectural boxy cuts; stick true to size for modern drape.",
    homeUrl: "https://www.cos.com/en_eur/men.html",
    searchUrl: (q) => `https://www.cos.com/en_eur/search.html?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["minimal", "knitwear", "trousers", "coats", "nl-physical"]
  },
  {
    id: "pullandbear",
    name: "Pull&Bear",
    tier: "High-Street",
    priceRange: "EUR 19 - 79",
    bestFor: "Wide Carpenter Denim, Boxy Overshirts, Everyday Hoodies & Casual Knitwear",
    fitNote: "Standard European sizing with strong relaxed/wide denim fits.",
    homeUrl: "https://www.pullandbear.com/nl/en/man-n6232",
    searchUrl: (q) => `https://www.pullandbear.com/nl/en/search?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["streetwear", "denim", "basics", "nl-physical"]
  },
  {
    id: "arket",
    name: "ARKET",
    tier: "Scandinavian Minimal",
    priceRange: "EUR 35 - 240",
    bestFor: "270gsm Heavyweight Tees, Boiled Wool Knitwear, Loose Organic Denim, Tailored Overshirts",
    fitNote: "Clean Scandinavian block; high fabric weights across cotton and wool.",
    homeUrl: "https://www.arket.com/en_eur/men.html",
    searchUrl: (q) => `https://www.arket.com/en_eur/search.html?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["minimal", "basics", "knitwear", "nl-physical"]
  },
  {
    id: "massimodutti",
    name: "Massimo Dutti",
    tier: "Quiet Luxury",
    priceRange: "EUR 59 - 299",
    bestFor: "100% Wool Overcoats, Fine Linen Shirts, Suede Jackets, Tailored Pleated Trousers & Loafers",
    fitNote: "Refined European tailoring; size up 1 if you want looser shoulder room.",
    homeUrl: "https://www.massimodutti.com/nl/en/men-n1423",
    searchUrl: (q) => `https://www.massimodutti.com/nl/en/search?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["quiet", "tailoring", "coats", "footwear", "nl-physical"]
  },
  {
    id: "mango",
    name: "Mango Man",
    tier: "Smart Casual",
    priceRange: "EUR 29 - 169",
    bestFor: "Mediterranean Linen, Structured Knit Polos, Tailored Relaxed Trousers & Wool Coats",
    fitNote: "Clean Mediterranean drape ideal for smart-casual and quiet luxury fits.",
    homeUrl: "https://shop.mango.com/nl/en/h/men",
    searchUrl: (q) => `https://shop.mango.com/nl/en/search?kw=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["smart", "knitwear", "trousers", "nl-physical"]
  },
  {
    id: "weekday",
    name: "Weekday",
    tier: "Scandi Streetwear",
    priceRange: "EUR 25 - 129",
    bestFor: "Astro Loose Baggy Jeans, Boxy Heavyweight Tees, Cropped Jackets & Scandi Essentials",
    fitNote: "Generous boxy proportions built for wide-leg silhouettes.",
    homeUrl: "https://www.weekday.com/en-eu/men/",
    searchUrl: (q) => `https://www.weekday.com/en-eu/search/?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["streetwear", "denim", "basics", "nl-physical"]
  },
  {
    id: "zalando",
    name: "Zalando",
    tier: "Multi-Brand EU",
    priceRange: "EUR 20 - 400+",
    bestFor: "Carhartt WIP, Ralph Lauren, Selected Homme, Calvin Klein, Nike, New Balance & 500+ Brands",
    fitNote: "Fast EU shipping and free returns across hundreds of labels.",
    homeUrl: "https://www.zalando.nl/heren-home/",
    searchUrl: (q) => `https://www.zalando.nl/catalogus/?q=${encodeURIComponent(window.kuroCompactQuery("vinted", q))}`,
    tags: ["all", "multi-brand", "footwear", "accessories"]
  },
  {
    id: "asos",
    name: "ASOS",
    tier: "Multi-Brand Global",
    priceRange: "EUR 18 - 250",
    bestFor: "Boxy Cropped Knitwear, Wide Tailored Trousers, Leather Jackets & Niche Streetwear Labels",
    fitNote: "Huge catalog for exact color and silhouette hunting.",
    homeUrl: "https://www.asos.com/men/",
    searchUrl: (q) => `https://www.asos.com/search/?q=${encodeURIComponent(window.kuroCompactQuery("vinted", q))}`,
    tags: ["all", "multi-brand", "streetwear", "accessories"]
  },
  {
    id: "nike",
    name: "Nike",
    tier: "Athletic & Streetwear",
    priceRange: "EUR 30 - 180",
    bestFor: "Club Fleece Hoodies, Tech Fleece Joggers, Dri-FIT Gym Tops, Killshot & Air Force Sneakers",
    fitNote: "Standard athletic fit; size up 1 for oversized pump covers.",
    homeUrl: "https://www.nike.com/nl/en/men",
    searchUrl: (q) => `https://www.nike.com/nl/en/w?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["gym", "streetwear", "footwear", "nl-physical"]
  },
  {
    id: "adidas",
    name: "Adidas",
    tier: "Athletic & Streetwear",
    priceRange: "EUR 28 - 160",
    bestFor: "Samba OG, Gazelle Indoor, Adicolor Track Pants, Oversized Hoodies & Gym Essentials",
    fitNote: "Originals tees and track pants nail K-Pop & Tokyo street proportions.",
    homeUrl: "https://www.adidas.nl/en/men",
    searchUrl: (q) => `https://www.adidas.nl/en/search?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["gym", "streetwear", "footwear", "nl-physical"]
  },
  {
    id: "gymshark",
    name: "Gymshark",
    tier: "Gym & V-Taper Active",
    priceRange: "EUR 22 - 85",
    bestFor: "Onyx / Element Compression Tees, Crest Oversized Pump Covers, Straight-Leg Gym Joggers",
    fitNote: "Engineered specifically to accentuate broad shoulders and tapered waists.",
    homeUrl: "https://eu.gymshark.com/pages/shop-men",
    searchUrl: (q) => `https://eu.gymshark.com/search?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["gym", "active", "home"]
  },
  {
    id: "carhartt",
    name: "Carhartt WIP",
    tier: "Workwear & Streetwear",
    priceRange: "EUR 39 - 240",
    bestFor: "Detroit Chore Jackets, Double Knee Pants, Chase Heavyweight Hoodies & Pocket Tees",
    fitNote: "Boxy workwear cuts run slightly large; ideal for Tokyo Amekaji and streetwear.",
    homeUrl: "https://www.carhartt-wip.com/en/men",
    searchUrl: (q) => `https://www.carhartt-wip.com/en/search?q=${encodeURIComponent(window.kuroCompactQuery("hm", q))}`,
    tags: ["streetwear", "outerwear", "denim", "nl-physical"]
  },
  {
    id: "google_shop",
    name: "Google Shopping",
    tier: "Global Aggregator",
    priceRange: "All Budgets",
    bestFor: "Instant Multi-Store Exact Piece & Color Price Comparison Worldwide",
    fitNote: "Compares stock and delivery across EU, UK, US, and nearby retailers.",
    homeUrl: "https://shopping.google.com/",
    searchUrl: (q) => `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(window.kuroCompactQuery("google_shop", q))}`,
    tags: ["all", "watches", "footwear", "accessories"]
  }
];

window.KURO_PALETTE = [
  { id: "oatmeal", name: "Oatmeal / Stone", hex: "#C9B9A3", group: "warm-neutral", temp: "warm", light: 0.72, bestWith: ["espresso", "chocolate", "black", "charcoal", "navy", "olive", "indigo"] },
  { id: "ecru", name: "Ecru / Cream", hex: "#EAE3D2", group: "warm-neutral", temp: "warm", light: 0.88, bestWith: ["espresso", "charcoal", "black", "olive", "navy", "indigo", "forest", "camel"] },
  { id: "white", name: "Crisp White", hex: "#F2F3EF", group: "neutral", temp: "neutral", light: 0.95, bestWith: ["black", "charcoal", "heather_grey", "navy", "indigo", "olive", "espresso", "washed_blue"] },
  { id: "sand", name: "Warm Sand", hex: "#C8B392", group: "earth", temp: "warm", light: 0.68, bestWith: ["espresso", "forest", "navy", "white", "ecru", "black", "olive"] },
  { id: "camel", name: "Camel / Tan", hex: "#A67C52", group: "earth", temp: "warm", light: 0.50, bestWith: ["black", "ecru", "white", "navy", "espresso", "charcoal", "indigo"] },
  { id: "espresso", name: "Deep Espresso", hex: "#2B1C14", group: "earth", temp: "warm", light: 0.12, bestWith: ["oatmeal", "ecru", "white", "sand", "camel", "heather_grey", "olive", "washed_blue"] },
  { id: "chocolate", name: "Chocolate Brown", hex: "#4A3224", group: "earth", temp: "warm", light: 0.22, bestWith: ["oatmeal", "ecru", "white", "sand", "heather_grey", "indigo", "olive"] },
  { id: "taupe", name: "Muted Taupe", hex: "#7A6D62", group: "warm-neutral", temp: "warm", light: 0.44, bestWith: ["ecru", "white", "black", "espresso", "charcoal", "navy"] },
  { id: "black", name: "Jet Black", hex: "#141518", group: "neutral", temp: "neutral", light: 0.08, bestWith: ["white", "ecru", "heather_grey", "charcoal", "oatmeal", "olive", "camel", "washed_blue", "black"] },
  { id: "charcoal", name: "Washed Charcoal", hex: "#2E3138", group: "neutral", temp: "cool", light: 0.20, bestWith: ["white", "ecru", "oatmeal", "heather_grey", "black", "olive", "washed_blue", "espresso"] },
  { id: "heather_grey", name: "Heather Grey", hex: "#9A9FA8", group: "neutral", temp: "cool", light: 0.63, bestWith: ["black", "charcoal", "white", "navy", "espresso", "forest", "burgundy"] },
  { id: "navy", name: "Midnight Navy", hex: "#1D273B", group: "cool-classic", temp: "cool", light: 0.17, bestWith: ["ecru", "white", "oatmeal", "sand", "heather_grey", "camel", "charcoal"] },
  { id: "indigo", name: "Raw Indigo", hex: "#2B4263", group: "denim", temp: "cool", light: 0.28, bestWith: ["oatmeal", "ecru", "white", "camel", "espresso", "charcoal", "olive", "black"] },
  { id: "washed_blue", name: "Vintage Washed Blue", hex: "#6D86A6", group: "denim", temp: "cool", light: 0.54, bestWith: ["white", "black", "charcoal", "ecru", "espresso", "navy", "heather_grey"] },
  { id: "moss", name: "Moss / Sage Green", hex: "#597332", group: "earth", temp: "warm", light: 0.38, bestWith: ["charcoal", "black", "ecru", "white", "oatmeal", "espresso", "washed_blue"] },
  { id: "olive", name: "Vintage Olive", hex: "#4B5338", group: "earth", temp: "warm", light: 0.28, bestWith: ["ecru", "white", "oatmeal", "black", "charcoal", "espresso", "sand", "indigo"] },
  { id: "forest", name: "Deep Forest", hex: "#1F362B", group: "earth", temp: "cool", light: 0.17, bestWith: ["ecru", "sand", "oatmeal", "white", "charcoal", "camel", "espresso"] },
  { id: "burgundy", name: "Oxblood / Burgundy", hex: "#4E1E24", group: "accent", temp: "warm", light: 0.21, bestWith: ["ecru", "white", "charcoal", "black", "heather_grey", "navy", "sand"] },
  { id: "silver", name: "Brushed Silver", hex: "#BFC5CE", group: "hardware", temp: "cool", light: 0.78, bestWith: ["black", "charcoal", "espresso", "oatmeal", "navy", "ecru", "olive"] }
];

window.KURO_GARMENT_TYPES = {
  outerwear: [
    "None (Clean Base Top)",
    "Cropped Wool Blouson",
    "Washed Canvas Chore Jacket",
    "Vintage Levi's Type III Denim Jacket",
    "Tailored Wool Overcoat",
    "Boxy Leather Jacket",
    "Structured Wool Overshirt"
  ],
  top: [
    "Heavyweight Boxy Crew Tee",
    "Ribbed Crewneck Knit Sweater",
    "Cropped Zip Knit Polo",
    "Heavyweight Cropped Boxy Hoodie",
    "Ribbed Mock-Neck Knit Sweater",
    "Fine Merino Knit Polo",
    "Relaxed Oxford Button-Down",
    "Chunky Ribbed Raglan Henley"
  ],
  bottoms: [
    "High-Rise Wide Pleated Trousers",
    "Relaxed Wide Tailored Slacks",
    "Baggy Wide-Leg Denim (568 Fit)",
    "Relaxed Straight Denim (555 Fit)",
    "Wide Vintage Fatigue Trousers",
    "Pleated Relaxed Chinos"
  ],
  footwear: [
    "Chunky Black Leather Loafers",
    "Espresso Suede Loafers",
    "Minimalist Leather Derbies",
    "Retro Low-Profile Suede Sneakers",
    "Clean Leather Chelsea Boots",
    "Vintage Runner Sneakers"
  ],
  accessories: [
    "Silver Tank Watch + Leather Belt + Band Ring",
    "Acetate Glasses + Silver Ring + Crossbody",
    "Silver Chain + Leather Belt + Minimal Ring",
    "Brushed Silver Watch + Suede/Leather Belt"
  ]
};

window.KURO_LOOKBOOKS = [
  {
    id: "leehk-oatmeal-henley",
    title: "Oatmeal Fisherman Raglan Henley & Espresso Wide Trousers",
    creator: "@leehk.k",
    platform: "Instagram",
    sourceUrl: "https://www.instagram.com/leehk.k/p/DhSlC3jE7nl/?img_index=1",
    image: "./looks/leehk_henley.jpg",
    vibe: "Quiet Luxury V-Taper",
    season: "Autumn / Winter / Spring",
    vtaperScore: 98,
    harmonyLabel: "Warm Earth-Tonal Contrast",
    palette: ["oatmeal", "espresso", "chocolate", "silver"],
    silhouetteNote: "Raglan rib sleeves visually broaden the delts and upper chest while the cropped/tucked waist meets high-rise espresso trousers for a razor-sharp 1/3 to 2/3 V-taper silhouette.",
    stylingTips: [
      "Leave the top 1 to 2 horn buttons undone to elongate the neck and frame the collarbones.",
      "Push the chunky ribbed cuffs slightly back so the rectangular silver Tank watch sits cleanly on the wrist.",
      "Keep the belt leather identical in shade to the dark espresso trousers so the waistline stays crisp, not noisy.",
      "Match all metal hardware: brushed silver rectangular buckle, silver Tank case, and a single subtle silver band ring."
    ],
    pieces: [
      {
        slot: "Top",
        name: "Oatmeal Chunky Ribbed Raglan Henley Sweater",
        colorId: "oatmeal",
        fitSpec: "Heavyweight 5-gauge fisherman rib, raglan shoulder seam, 4 dark horn buttons, cropped or French-tucked at belt",
        searchQuery: "men oatmeal beige chunky ribbed henley knit sweater",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Heavy Rib Henley", estPrice: "EUR 18 - 32", query: "beige ribbed henley sweater men wool cotton" },
          { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Ribbed Knit Henley (Beige)", estPrice: "EUR 35 - 45", query: "ribbed knit henley jumper beige men" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Souffle / Middle Gauge Ribbed Knit", estPrice: "EUR 39 - 49", query: "ribbed sweater beige oatmeal men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Textured Fisherman Rib Henley", estPrice: "EUR 49 - 59", query: "ribbed knit henley beige ecru men" },
          { tier: "Budget", storeId: "ca", label: "C&A Chunky Ribbed Knit Pullover", estPrice: "EUR 29 - 39", query: "beige ribbed knit sweater men" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Italian Ribbed Raglan Knit", estPrice: "EUR 165+", query: "beige ribbed henley knit sweater" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Deep Espresso High-Rise Relaxed Wide Trousers",
        colorId: "espresso",
        fitSpec: "High-rise waist, deep espresso brown wool-blend or twill, clean full-length drape with subtle break",
        searchQuery: "men dark espresso brown wide leg pleated trousers",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted Dark Brown Pleated Wool Trousers", estPrice: "EUR 16 - 28", query: "dark brown wide pleated trousers men" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Pleated Trousers (Dark Brown)", estPrice: "EUR 49", query: "wide pleated trousers brown men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Wide-Fit Tailored Trousers (Chocolate)", estPrice: "EUR 49 - 59", query: "wide fit trousers dark brown men" },
          { tier: "High-Street", storeId: "hm", label: "H&M Loose Fit Tailored Trousers (Espresso)", estPrice: "EUR 39", query: "loose fit tailored trousers dark brown men" },
          { tier: "Elevated", storeId: "protocol", label: "Protocol Tailored Espresso Trousers", estPrice: "EUR 110", query: "brown tailored trousers" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Espresso Wool Wide Trousers", estPrice: "EUR 195+", query: "dark brown wool trousers" }
        ]
      },
      {
        slot: "Belt",
        name: "Espresso Full-Grain Leather Belt (Brushed Silver Buckle)",
        colorId: "chocolate",
        fitSpec: "30-35mm smooth dark brown calfskin, slim rectangular brushed steel buckle",
        searchQuery: "men dark brown leather belt silver rectangular buckle",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Leather Belt (Silver Buckle)", estPrice: "EUR 10 - 18", query: "dark brown leather belt silver buckle men" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Italian Leather Belt (Dark Brown)", estPrice: "EUR 29", query: "italian leather belt dark brown" },
          { tier: "High-Street", storeId: "levis", label: "Levi's Full-Grain Leather Belt (Brown)", estPrice: "EUR 35", query: "brown leather belt silver buckle" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Espresso Calfskin Dress Belt", estPrice: "EUR 95", query: "dark brown leather dress belt" }
        ]
      },
      {
        slot: "Watch",
        name: "Rectangular Silver Tank Watch (Dark Brown Leather Strap)",
        colorId: "silver",
        fitSpec: "Classic 24-28mm polished steel rectangular case, crisp white dial, Roman indices, dark brown leather strap",
        searchQuery: "rectangular silver tank watch dark brown leather strap",
        tiers: [
          { tier: "Budget", storeId: "google_shop", label: "Casio LTP-V007L + Brown Leather Strap", estPrice: "EUR 35 - 45", query: "Casio LTP-V007L brown leather tank watch" },
          { tier: "Mid-Tier", storeId: "google_shop", label: "Seiko SWR049 Essentials Tank + Brown Strap", estPrice: "EUR 165 - 190", query: "Seiko SWR049 tank watch brown leather" },
          { tier: "Archive", storeId: "grailed", label: "Grailed Vintage Seiko / Cartier Tank", estPrice: "EUR 140+", query: "vintage tank watch silver brown leather" }
        ]
      },
      {
        slot: "Accessories",
        name: "Minimalist Silver Band Ring & Dark Tartan Wool Scarf",
        colorId: "silver",
        fitSpec: "4-5mm brushed sterling silver signet/band ring + dark olive/espresso heritage check wool scarf",
        searchQuery: "men brushed silver band ring minimalist",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted 925 Silver Band Ring & Wool Plaid Scarf", estPrice: "EUR 12 - 22", query: "925 silver band ring men minimalist" },
          { tier: "High-Street", storeId: "zara", label: "Zara Brushed Silver Ring & Check Scarf", estPrice: "EUR 19 - 29", query: "check wool scarf dark men" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Souffle / Cashmere Check Scarf", estPrice: "EUR 29 - 59", query: "checked scarf wool men" }
        ]
      }
    ]
  },
  {
    id: "sggen-vintage-chore",
    title: "Japanese Flea-Market Chore Jacket & Wide Olive Fatigues",
    creator: "@sg.gen (Genya)",
    platform: "TikTok / YouTube",
    sourceUrl: "https://www.tiktok.com/@sg.gen",
    image: "./looks/look_sggen_chore.jpg",
    vibe: "Japanese Vintage Streetwear",
    season: "Spring / Autumn",
    vtaperScore: 93,
    harmonyLabel: "Earth & Washed Charcoal Utility",
    palette: ["charcoal", "ecru", "olive", "black"],
    silhouetteNote: "Boxy cropped workwear jacket adds structured shoulder width over a crisp ecru tee, balanced by generous wide olive fatigue trousers and chunky leather derbies.",
    stylingTips: [
      "Keep the chore jacket slightly cropped (waist-length) and worn open so the ecru base tee brightens the torso.",
      "Cuff the wide olive trousers once if wearing chunky black derbies, or let them pool softly over retro runners.",
      "Finish with thick tortoiseshell or black acetate glasses for Genya's signature vintage Tokyo/Seoul framing."
    ],
    pieces: [
      {
        slot: "Outerwear",
        name: "Boxy Washed Charcoal Canvas Chore Jacket",
        colorId: "charcoal",
        fitSpec: "Heavyweight duck canvas or washed twill, boxy dropped shoulders, patch utility pockets",
        searchQuery: "men boxy washed charcoal chore jacket workwear",
        tiers: [
          { tier: "Thrift", storeId: "grailed", label: "Grailed Vintage Japanese / French Chore Coat", estPrice: "EUR 45 - 85", query: "vintage chore jacket charcoal washed boxy" },
          { tier: "Thrift", storeId: "vinted", label: "Vinted Carhartt / Vintage Work Jacket", estPrice: "EUR 35 - 65", query: "washed black chore jacket boxy men" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Utility Short Blouson / Work Jacket", estPrice: "EUR 69", query: "utility short blouson jacket men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Boxy Faded Canvas Worker Jacket", estPrice: "EUR 69 - 89", query: "boxy worker chore jacket dark grey men" }
        ]
      },
      {
        slot: "Top",
        name: "Heavyweight Ecru Boxy Crewneck Tee (280gsm+)",
        colorId: "ecru",
        fitSpec: "Thick ribbed collar, crisp boxy drape, off-white/ecru tone instead of harsh optical white",
        searchQuery: "men heavyweight boxy off white ecru t-shirt",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo U Airism / Heavyweight Crew Tee (Natural)", estPrice: "EUR 19", query: "uniqlo u oversized crew neck t-shirt natural" },
          { tier: "Niche", storeId: "octori", label: "Octori Heavyweight Boxy Tee", estPrice: "EUR 42", query: "boxy tee" },
          { tier: "High-Street", storeId: "hm", label: "H&M Heavyweight Loose Fit Tee (Cream)", estPrice: "EUR 15", query: "heavyweight loose fit t-shirt cream men" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Wide-Leg Vintage Olive Fatigue / Pleated Trousers",
        colorId: "olive",
        fitSpec: "High-rise relaxed thigh, wide straight hem, matte cotton sateen or twill",
        searchQuery: "men wide leg olive fatigue pleated trousers",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Army Fatigue / Wide Olive Pants", estPrice: "EUR 20 - 35", query: "wide olive fatigue trousers men vintage" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Fit Parachute / Pleated Olive", estPrice: "EUR 49", query: "wide fit trousers olive men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Wide-Leg Cotton Utility Trousers", estPrice: "EUR 49", query: "wide leg utility trousers khaki olive men" }
        ]
      },
      {
        slot: "Footwear",
        name: "Chunky Black Leather Derbies / Loafers + Acetate Eyewear",
        colorId: "black",
        fitSpec: "Lug-sole black leather derby shoe paired with structured acetate optical/sun frames",
        searchQuery: "men chunky black leather derby shoes",
        tiers: [
          { tier: "Thrift", storeId: "grailed", label: "Grailed Vintage Doc Martens / Paraboot Style", estPrice: "EUR 65 - 120", query: "chunky black leather derby shoes" },
          { tier: "High-Street", storeId: "zara", label: "Zara Chunky Track-Sole Leather Derbies", estPrice: "EUR 79", query: "chunky leather derby black men" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Full-Grain Black Leather Derbies", estPrice: "EUR 220+", query: "black leather derby shoes" }
        ]
      }
    ]
  },
  {
    id: "sousa-quiet-vtaper",
    title: "Cropped Black Zip Knit Polo & Heather Grey Wide Slacks",
    creator: "Sousa (@ncksousa)",
    platform: "TikTok",
    sourceUrl: "https://www.tiktok.com/search?q=ncksousa%20outfit",
    image: "./looks/look_sousa_knit.jpg",
    vibe: "Clean Smart-Casual V-Taper",
    season: "All-Season",
    vtaperScore: 97,
    harmonyLabel: "High-Contrast Monochrome",
    palette: ["black", "heather_grey", "white", "silver"],
    silhouetteNote: "Fitted-to-cropped black knit polo emphasizes chest & lat taper while heather-grey pleated wide slacks flow effortlessly into black penny loafers.",
    stylingTips: [
      "Let 1-2cm of a crisp white tee collar show beneath the open zip knit polo to frame the face.",
      "Hem or pin-roll the pleated trousers so they kiss the top of the penny loafers cleanly.",
      "Keep accessories minimal: silver watch on left wrist, 1-2 clean silver rings, black leather belt."
    ],
    pieces: [
      {
        slot: "Top",
        name: "Cropped Black Textured Zip Knit Polo",
        colorId: "black",
        fitSpec: "Fine waffle or ribbed knit, metallic silver quarter-zip, structured ribbed waist hem that hugs without clinging",
        searchQuery: "men black knit zip polo cropped ribbed",
        tiers: [
          { tier: "High-Street", storeId: "zara", label: "Zara Textured Knit Zip Polo (Black)", estPrice: "EUR 45 - 55", query: "textured knit zip polo black men" },
          { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Fine-Knit Zip Polo", estPrice: "EUR 35", query: "knit zip polo black men" },
          { tier: "Budget", storeId: "ca", label: "C&A Black Knit Polo Sweater", estPrice: "EUR 29", query: "black knit polo men" },
          { tier: "Elevated", storeId: "protocol", label: "Protocol Fine Gauge Black Zip Knit", estPrice: "EUR 95", query: "black zip knit polo" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Merino Zip Polo (Black)", estPrice: "EUR 160+", query: "black merino zip polo" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Heather Grey Wide-Leg Pleated Trousers",
        colorId: "heather_grey",
        fitSpec: "Double-pleated front, relaxed straight wide leg, medium grey wool-feel drape",
        searchQuery: "men grey wide pleated tailored trousers",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Pleated Trousers (Gray)", estPrice: "EUR 49", query: "wide pleated trousers gray men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Wide-Leg Pleated Suit Trousers (Grey)", estPrice: "EUR 49", query: "wide pleated trousers grey men" },
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Grey Wool Pleated Slacks", estPrice: "EUR 18 - 30", query: "grey wool pleated wide trousers men" },
          { tier: "Elevated", storeId: "protocol", label: "Protocol Tailored Grey Pleated Trousers", estPrice: "EUR 105", query: "grey pleated trousers" }
        ]
      },
      {
        slot: "Footwear",
        name: "Minimalist Black Leather Penny Loafers",
        colorId: "black",
        fitSpec: "Polished or matte calfskin, slightly rounded almond toe, clean welted sole",
        searchQuery: "men black leather penny loafers",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted G.H. Bass / Vintage Black Loafers", estPrice: "EUR 35 - 65", query: "gh bass black penny loafers men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Leather Penny Loafers (Black)", estPrice: "EUR 79", query: "leather penny loafers black men" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Italian Black Penny Loafers", estPrice: "EUR 240+", query: "black leather penny loafers" }
        ]
      }
    ]
  },
  {
    id: "sousa-boxy-street",
    title: "Octori Cropped Heavyweight Hoodie & Levi's 568 Washed Denim",
    creator: "Sousa / Octori Style",
    platform: "TikTok / IG",
    sourceUrl: "https://www.instagram.com/officialoctori/",
    image: "./looks/look_sousa_hoodie.jpg",
    vibe: "Elevated Boxy Streetwear",
    season: "Autumn / Winter / Cool Spring",
    vtaperScore: 95,
    harmonyLabel: "Tonal Onyx & Washed Slate",
    palette: ["black", "charcoal", "white", "silver"],
    silhouetteNote: "500gsm cropped boxy hoodie sits cleanly at the hip bone with drop shoulders, letting 2cm of white tee peak out above wide washed charcoal denim.",
    stylingTips: [
      "Never buy a long, skinny-hem hoodie. The cropped boxy waist is the secret to looking athletic and proportional.",
      "Pair with Levi's 568 Stay Loose or 555 Relaxed Straight in faded charcoal/black so the cuff stacks lightly over suede sneakers.",
      "Add a clean silver chain or minimalist ring to break up the dark tonal layering."
    ],
    pieces: [
      {
        slot: "Top",
        name: "Heavyweight Cropped Boxy Hoodie (480-550gsm)",
        colorId: "black",
        fitSpec: "Double-lined structured hood, drop shoulder, cropped waist band (zero drawstring clutter)",
        searchQuery: "men heavyweight cropped boxy hoodie black",
        tiers: [
          { tier: "Niche", storeId: "octori", label: "Octori Cropped Boxy Heavyweight Hoodie", estPrice: "EUR 75 - 95", query: "hoodie" },
          { tier: "Archive", storeId: "v0pc0k", label: "v0pc0k Boxy Heavyweight Hoodie", estPrice: "EUR 70+", query: "cropped boxy hoodie black" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo C / U Wide Fit Sweat Hoodie", estPrice: "EUR 49", query: "wide fit pullover hoodie black men" },
          { tier: "High-Street", storeId: "hm", label: "H&M Heavyweight Boxy Hoodie (Black)", estPrice: "EUR 39", query: "heavyweight boxy hoodie black men" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Washed Charcoal Baggy / Relaxed Straight Denim",
        colorId: "charcoal",
        fitSpec: "100% rigid cotton denim, faded slate-black wash, wide relaxed leg opening (22-24cm)",
        searchQuery: "levis 568 stay loose washed black jeans men",
        tiers: [
          { tier: "Denim", storeId: "levis", label: "Levi's 568 Stay Loose / 555 Relaxed (Washed Black)", estPrice: "EUR 99 - 119", query: "568 stay loose black" },
          { tier: "Niche", storeId: "octori", label: "Octori Baggy Washed Denim", estPrice: "EUR 85 - 110", query: "denim" },
          { tier: "High-Street", storeId: "zara", label: "Zara Baggy Fit Washed Charcoal Jeans", estPrice: "EUR 49", query: "baggy fit jeans washed black men" },
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Levi's 550 / 568 Washed Black", estPrice: "EUR 25 - 45", query: "levis 568 550 washed black jeans men" }
        ]
      },
      {
        slot: "Footwear",
        name: "Low-Profile Retro Suede Sneakers (Black / Gum or Grey)",
        colorId: "charcoal",
        fitSpec: "Clean low silhouette (Adidas Samba/Gazelle, New Balance 530/990, Asics Gel-1130) balancing wide denim",
        searchQuery: "men retro suede low sneakers grey black",
        tiers: [
          { tier: "All Stores", storeId: "google_shop", label: "Adidas Gazelle Indoor / New Balance 990v6", estPrice: "EUR 95 - 180", query: "adidas gazelle indoor black grey suede" },
          { tier: "Thrift", storeId: "vinted", label: "Vinted Gently Worn New Balance / Adidas Retro", estPrice: "EUR 40 - 75", query: "new balance 990 2002r grey men" }
        ]
      }
    ]
  },
  {
    id: "sggen-seoul-minimal",
    title: "Cropped Wool Zip Blouson & Ultra-Wide Raw Indigo Denim",
    creator: "@sg.gen (Genya)",
    platform: "TikTok / IG",
    sourceUrl: "https://www.instagram.com/sg.genchan/",
    image: "./looks/look_seoul_jacket.jpg",
    vibe: "Seoul Minimalist Archive",
    season: "Autumn / Winter",
    vtaperScore: 96,
    harmonyLabel: "Deep Indigo & Charcoal Contrast",
    palette: ["charcoal", "white", "indigo", "black"],
    silhouetteNote: "Short boxy wool blouson stops right at the trouser waistband, amplifying leg length and highlighting broad upper shoulders.",
    stylingTips: [
      "Keep the collar popped flat and crisp; choose a brushed wool-blend fabric with subtle texture.",
      "Raw dark indigo Levi's 568 or wide selvedge denim elevates the look far above distressed jeans.",
      "Attach a sleek silver carabiner or minimalist keychain on the front belt loop for a subtle Tokyo/Seoul touch."
    ],
    pieces: [
      {
        slot: "Outerwear",
        name: "Cropped Charcoal Brushed Wool Zip Blouson",
        colorId: "charcoal",
        fitSpec: "Boxy cropped Harrington/blouson cut, metal two-way zip, structured shirt collar",
        searchQuery: "men cropped wool zip blouson jacket charcoal",
        tiers: [
          { tier: "High-Street", storeId: "zara", label: "Zara Cropped Wool Blend Blouson", estPrice: "EUR 89 - 119", query: "cropped wool jacket charcoal grey men" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Short Blouson Jacket (Dark Gray)", estPrice: "EUR 69 - 79", query: "short blouson dark gray men" },
          { tier: "Elevated", storeId: "protocol", label: "Protocol Structured Wool Blouson", estPrice: "EUR 165", query: "wool blouson jacket charcoal" },
          { tier: "Archive", storeId: "grailed", label: "Grailed Korean / Japanese Minimal Wool Blouson", estPrice: "EUR 75 - 140", query: "cropped wool zip blouson charcoal" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Wide Raw Indigo Selvedge / Baggy Denim",
        colorId: "indigo",
        fitSpec: "Deep unwashed dark indigo, clean contrast stitching, wide straight leg with optional single deep cuff",
        searchQuery: "men wide leg raw dark indigo jeans",
        tiers: [
          { tier: "Denim", storeId: "levis", label: "Levi's 568 Stay Loose Dark Indigo", estPrice: "EUR 99 - 119", query: "568 stay loose dark indigo" },
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Straight Jeans (Dark Indigo)", estPrice: "EUR 49", query: "wide straight jeans dark indigo men" },
          { tier: "High-Street", storeId: "hm", label: "H&M Baggy Raw Indigo Jeans", estPrice: "EUR 39", query: "baggy jeans dark indigo men" }
        ]
      },
      {
        slot: "Footwear",
        name: "Minimalist Black Leather Chelsea / Square-Toe Boots",
        colorId: "black",
        fitSpec: "Sleek matte black leather profile peeking cleanly under wide raw denim hems",
        searchQuery: "men minimalist black leather boots wide trousers",
        tiers: [
          { tier: "High-Street", storeId: "zara", label: "Zara Minimalist Leather Boots (Black)", estPrice: "EUR 89", query: "leather ankle boots black men" },
          { tier: "Thrift", storeId: "vinted", label: "Vinted Blundstone / Vagabond / Solovair Boots", estPrice: "EUR 55 - 95", query: "black leather chelsea boots men" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Italian Black Chelsea Boots", estPrice: "EUR 260+", query: "black leather chelsea boots" }
        ]
      }
    ]
  },
  {
    id: "monochrome-overcoat",
    title: "Tailored Charcoal Overcoat & Cream Ribbed Mock-Neck",
    creator: "Kuro Curated",
    platform: "Editorial",
    sourceUrl: "https://www.harryrosen.com/en/shop/menswear",
    image: "./looks/look_overcoat.jpg",
    vibe: "Winter Architectural Minimalism",
    season: "Winter",
    vtaperScore: 95,
    harmonyLabel: "Charcoal, Cream & Jet Black",
    palette: ["charcoal", "ecru", "black", "silver"],
    silhouetteNote: "Long structured overcoat shoulders create instant presence while the bright cream mock-neck draws attention upward to the face and jawline.",
    stylingTips: [
      "Wear the overcoat unbuttoned over the cream knit so the vertical dark lines visually lengthen your torso.",
      "Choose at least 50%+ wool blend so the coat drapes straight instead of wrinkling at the sleeves.",
      "Black wide tailored trousers + black leather boots keep the lower half seamless."
    ],
    pieces: [
      {
        slot: "Outerwear",
        name: "Tailored Dark Charcoal Wool Overcoat (Below Knee)",
        colorId: "charcoal",
        fitSpec: "Single- or double-breasted notch lapel, structured shoulder pad, clean straight fall",
        searchQuery: "men charcoal wool overcoat tailored long",
        tiers: [
          { tier: "Budget", storeId: "ca", label: "C&A Wool-Blend Tailored Coat (Charcoal)", estPrice: "EUR 89 - 119", query: "wool coat charcoal grey men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Wool Blend Long Overcoat", estPrice: "EUR 129 - 159", query: "wool blend overcoat charcoal men" },
          { tier: "Elevated", storeId: "protocol", label: "Protocol Tailored Charcoal Overcoat", estPrice: "EUR 220", query: "charcoal wool overcoat" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Italian Wool Overcoat", estPrice: "EUR 450+", query: "charcoal wool overcoat" },
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage 100% Wool Overcoat", estPrice: "EUR 45 - 85", query: "100% wool overcoat charcoal grey men" }
        ]
      },
      {
        slot: "Top",
        name: "Cream / Ecru Ribbed Mock-Neck Knit Sweater",
        colorId: "ecru",
        fitSpec: "Mid-weight ribbed knit, clean 3cm mock collar that frames the neck without bulk",
        searchQuery: "men cream ecru ribbed mock neck sweater",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Merino / Souffle Mock-Neck (Off-White)", estPrice: "EUR 39", query: "mock neck sweater off white men" },
          { tier: "High-Street", storeId: "hm", label: "H&M Ribbed Mock-Neck Jumper (Cream)", estPrice: "EUR 35", query: "mock neck jumper cream men" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Jet Black Wide Pleated Wool-Feel Trousers",
        colorId: "black",
        fitSpec: "Clean front pleat, high rise, crisp black tone anchoring the bright cream knit",
        searchQuery: "men black wide pleated tailored trousers",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Pleated Trousers (Black)", estPrice: "EUR 49", query: "wide pleated trousers black men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Wide-Leg Black Suit Trousers", estPrice: "EUR 49", query: "wide pleated trousers black men" }
        ]
      }
    ]
  },
  {
    id: "earth-old-money",
    title: "Deep Forest Merino Knit Polo & Warm Sand Pleated Chinos",
    creator: "Kuro Curated",
    platform: "Editorial",
    sourceUrl: "https://www.uniqlo.com/nl/en/men",
    image: "./looks/look_old_money.jpg",
    vibe: "Refined Smart-Casual",
    season: "Spring / Summer / Early Autumn",
    vtaperScore: 94,
    harmonyLabel: "Forest, Sand & Espresso Earth",
    palette: ["forest", "sand", "espresso", "silver"],
    silhouetteNote: "Fine-gauge forest knit drapes cleanly over the chest and arms while warm sand pleated chinos keep the palette effortless and timeless.",
    stylingTips: [
      "Tuck or lightly blouse the merino knit over the sand waistband with a slim espresso leather belt.",
      "Espresso suede loafers elevate this immediately over sneakers without feeling overdressed.",
      "Same silver Tank watch + brown leather strap from the @leehk.k fit works 100% seamlessly here too."
    ],
    pieces: [
      {
        slot: "Top",
        name: "Deep Forest Fine Merino Knit Polo",
        colorId: "forest",
        fitSpec: "100% extra-fine merino or combed cotton knit, open placket or 2-button collar",
        searchQuery: "men dark green forest merino knit polo sweater",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Extra Fine Merino Knit Polo (Dark Green)", estPrice: "EUR 39", query: "merino knit polo dark green men" },
          { tier: "Budget", storeId: "ca", label: "C&A Dark Green Fine Knit Polo", estPrice: "EUR 25", query: "dark green knit polo men" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Italian Merino Polo", estPrice: "EUR 145+", query: "forest green merino knit polo" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Warm Sand / Stone Wide Pleated Chinos",
        colorId: "sand",
        fitSpec: "Heavyweight brushed cotton twill, single front pleat, relaxed tapered-to-wide leg",
        searchQuery: "men beige sand pleated wide chinos",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Fit Chino Pants (Beige)", estPrice: "EUR 49", query: "wide fit chino beige men" },
          { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Pleated Chinos (Sand)", estPrice: "EUR 35", query: "relaxed pleated chinos beige men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Pleated Twill Trousers (Sand)", estPrice: "EUR 45", query: "pleated chinos sand beige men" }
        ]
      },
      {
        slot: "Footwear",
        name: "Espresso Suede Penny Loafers",
        colorId: "espresso",
        fitSpec: "Soft dark brown suede, low vamp, unlined comfort with no-show or dark rib socks",
        searchQuery: "men dark brown suede penny loafers",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Suede Loafers (Dark Brown)", estPrice: "EUR 30 - 55", query: "dark brown suede loafers men" },
          { tier: "High-Street", storeId: "zara", label: "Zara Dark Brown Suede Loafers", estPrice: "EUR 69", query: "suede loafers dark brown men" },
          { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Espresso Suede Loafers", estPrice: "EUR 230+", query: "dark brown suede penny loafers" }
        ]
      }
    ]
  },
  {
    id: "thrift-denim-layer",
    title: "Thrifted Levi's Type III Jacket, Waffle Henley & Black Wide Trousers",
    creator: "Thrift-Flip Blueprint",
    platform: "Thrift / Vintage",
    sourceUrl: "https://www.vinted.nl/catalog?catalog[]=5",
    image: "./looks/look_thrift_jacket.jpg",
    vibe: "Heritage Thrift-Flip",
    season: "Spring / Autumn",
    vtaperScore: 95,
    harmonyLabel: "Faded Indigo, Oatmeal & Jet Black",
    palette: ["washed_blue", "oatmeal", "black", "espresso"],
    silhouetteNote: "Naturally cropped vintage Levi's Trucker jacket creates textbook broad-shoulder V-taper layering over a warm oatmeal waffle henley and clean black wide trousers.",
    stylingTips: [
      "Always thrift Levi's Type III jackets 1 size up in the chest so the sleeves feel roomy while the length stays cropped.",
      "Swapping jeans for black wide tailored trousers prevents the 'double denim' look and makes thrifted outerwear look luxury.",
      "Works identically with the oatmeal henley from Look #1 so one knit unlocks multiple fits."
    ],
    pieces: [
      {
        slot: "Outerwear",
        name: "Vintage Faded Indigo Levi's Type III Trucker Jacket",
        colorId: "washed_blue",
        fitSpec: "14oz rigid cotton denim, vintage mid-blue fade, naturally cropped waist",
        searchQuery: "vintage levis trucker denim jacket faded blue men",
        tiers: [
          { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Levi's Trucker Jacket", estPrice: "EUR 30 - 55", query: "vintage levis trucker jacket men" },
          { tier: "Denim", storeId: "levis", label: "Levi's Relaxed Fit Trucker Jacket", estPrice: "EUR 119", query: "relaxed fit trucker jacket" },
          { tier: "Archive", storeId: "grailed", label: "Grailed 90s Made in USA Levi's Trucker", estPrice: "EUR 75 - 125", query: "vintage 90s levis trucker jacket" }
        ]
      },
      {
        slot: "Top",
        name: "Oatmeal Waffle-Knit Long-Sleeve Henley",
        colorId: "oatmeal",
        fitSpec: "Textured thermal waffle cotton, 3-button placket, warm stone/oatmeal shade",
        searchQuery: "men oatmeal beige waffle henley long sleeve",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Waffle Henley / Crew (Natural)", estPrice: "EUR 24", query: "waffle henley natural beige men" },
          { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Waffle-Knit Henley", estPrice: "EUR 24", query: "waffle henley beige men" },
          { tier: "Budget", storeId: "ca", label: "C&A Waffle Long-Sleeve Henley", estPrice: "EUR 19", query: "waffle henley beige men" }
        ]
      },
      {
        slot: "Bottoms",
        name: "Jet Black Relaxed Wide-Leg Trousers",
        colorId: "black",
        fitSpec: "High-rise clean drape contrasting the rugged faded denim jacket",
        searchQuery: "men black wide relaxed trousers",
        tiers: [
          { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Pleated Trousers (Black)", estPrice: "EUR 49", query: "wide pleated trousers black men" },
          { tier: "Thrift", storeId: "vinted", label: "Vinted Black Wide Tailored Slacks", estPrice: "EUR 18 - 28", query: "black wide trousers pleated men" }
        ]
      }
    ]
  }
];
