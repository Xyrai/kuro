// Kuro - Real Purchasable Store Rack Catalog (Uniqlo, Zara, H&M, C&A, Levi's, Octori, Protocol, Harry Rosen, v0pc0k, Vinted, Grailed)
// + 12 Additional Curated Aesthetic Creator Lookbooks (@tugusecond, @calvinshelwell, @yujigo_, @danieltonijais, @alexthanhn, @steviesalle, @diordowell, @wontuanxsoup_fits, @markdeleonn, etc.)

(function () {
  const EXTRA_LOOKS = [
    {
      id: "tugusecond-archive",
      title: "Curated Secondhand Leather Bomber, Ecru Waffle & Charcoal Wide Slacks",
      creator: "@tugusecond",
      platform: "X / Archive Thrift",
      sourceUrl: "https://x.com/tugusecond/status/2136316820172976346",
      image: "./looks/look_thrift_jacket.jpg",
      vibe: "Archive Secondhand Streetwear",
      season: "Autumn / Winter / Spring",
      vtaperScore: 96,
      harmonyLabel: "Charcoal, Ecru & Vintage Leather",
      palette: ["black", "ecru", "charcoal", "silver"],
      silhouetteNote: "Cropped vintage leather/blouson hits right at the belt over an ecru heavyweight waffle base and fluid charcoal wide pleated trousers.",
      stylingTips: [
        "Thrift structured leather or wool jackets 1 size up in the chest for broad shoulders while keeping cropped length.",
        "Contrast rugged secondhand outerwear with crisp pleated wool-blend trousers instead of worn-out jeans.",
        "Anchor with chunky black leather derbies and minimal brushed silver rings."
      ],
      pieces: [
        {
          slot: "Outerwear", name: "Cropped Vintage Black Leather / Wool Bomber", colorId: "black", material: "Leather / Suede",
          fitSpec: "Boxy cropped waist, drop shoulder, matte patina leather or heavy melton wool",
          searchQuery: "men vintage cropped black leather bomber jacket boxy",
          tiers: [
            { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Boxy Leather Bomber", estPrice: "EUR 45 - 85", query: "vintage black leather bomber jacket boxy men" },
            { tier: "Archive", storeId: "grailed", label: "Grailed Archive Cropped Bomber", estPrice: "EUR 85 - 160", query: "cropped boxy black leather jacket" },
            { tier: "High-Street", storeId: "zara", label: "Zara Boxy Cropped Leather-Effect Jacket", estPrice: "EUR 89", query: "boxy cropped black jacket men" }
          ]
        },
        {
          slot: "Top", name: "Heavyweight Ecru Waffle Thermal Henley", colorId: "ecru", material: "100% Cotton",
          fitSpec: "300gsm textured waffle cotton, clean round or 3-button henley placket",
          searchQuery: "men ecru cream waffle thermal henley 100% cotton",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Waffle Crew / Henley (Off White)", estPrice: "EUR 24.90", query: "waffle crew neck t-shirt off white men" },
            { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Waffle Henley", estPrice: "EUR 24.99", query: "waffle henley cream men" },
            { tier: "Budget", storeId: "ca", label: "C&A Textured Cotton Henley", estPrice: "EUR 19.99", query: "cream cotton henley men" }
          ]
        },
        {
          slot: "Bottoms", name: "Washed Charcoal Wide Pleated Trousers", colorId: "charcoal", material: "100% Wool",
          fitSpec: "Double-pleated front, generous wide leg drape, high rise",
          searchQuery: "men dark grey charcoal wide pleated trousers",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Pleated Wide Trousers (Dark Gray)", estPrice: "EUR 49.90", query: "pleated wide trousers dark gray men" },
            { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Charcoal Wool Pleated Slacks", estPrice: "EUR 18 - 32", query: "charcoal wool wide pleated trousers men" },
            { tier: "High-Street", storeId: "zara", label: "Zara Wide-Fit Charcoal Suit Trousers", estPrice: "EUR 49.95", query: "wide fit charcoal trousers men" }
          ]
        }
      ]
    },
    {
      id: "calvinshelwell-quiet",
      title: "Camel Wool Overcoat, Cream Merino Crew & Espresso Wide Trousers",
      creator: "@calvinshelwell",
      platform: "Instagram",
      sourceUrl: "https://www.instagram.com/calvinshelwell/",
      image: "./looks/look_overcoat.jpg",
      vibe: "Quiet Luxury Tonal",
      season: "Autumn / Winter",
      vtaperScore: 96,
      harmonyLabel: "Warm Camel, Cream & Espresso",
      palette: ["camel", "ecru", "espresso", "silver"],
      silhouetteNote: "Warm tonal stacking from light cream at the collarbone through structured camel wool into deep espresso wide trousers.",
      stylingTips: [
        "Stick strictly to 3 warm earth values: bright cream, mid camel, deep espresso.",
        "Choose a 100% lambswool or merino crewneck with a firm ribbed collar that never sags."
      ],
      pieces: [
        {
          slot: "Outerwear", name: "Structured Camel Tailored Wool Overcoat", colorId: "camel", material: "100% Wool",
          fitSpec: "Below-knee straight cut, clean notch lapels, warm camel tone",
          searchQuery: "men camel wool overcoat tailored long",
          tiers: [
            { tier: "High-Street", storeId: "zara", label: "Zara Wool-Blend Long Coat (Camel)", estPrice: "EUR 139", query: "camel wool overcoat men" },
            { tier: "Budget", storeId: "ca", label: "C&A Tailored Camel Wool-Blend Coat", estPrice: "EUR 99", query: "camel wool coat men" },
            { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Italian Camel Overcoat", estPrice: "EUR 495+", query: "camel wool overcoat" },
            { tier: "Thrift", storeId: "vinted", label: "Vinted 100% Wool Camel Overcoat", estPrice: "EUR 50 - 95", query: "100% wool camel overcoat men" }
          ]
        },
        {
          slot: "Top", name: "Cream 100% Lambswool Crew Neck Jumper", colorId: "ecru", material: "100% Wool",
          fitSpec: "100% natural lambswool or merino, relaxed chest, tidy waist rib",
          searchQuery: "men cream off white 100% lambswool crewneck sweater",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo 100% Lambswool Crew Neck (Off White)", estPrice: "EUR 39.90", query: "lambswool crew neck jumper off white men" },
            { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Wool-Blend Knit (Cream)", estPrice: "EUR 39.99", query: "wool sweater cream men" }
          ]
        },
        {
          slot: "Bottoms", name: "Deep Espresso Pleated Wide Trousers", colorId: "espresso", material: "Tailored Blend",
          fitSpec: "High-rise fluid wide leg grounding the camel coat cleanly",
          searchQuery: "men dark brown pleated wide trousers",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Pleated Wide Trousers (Dark Brown)", estPrice: "EUR 49.90", query: "pleated wide trousers dark brown men" },
            { tier: "Elevated", storeId: "protocol", label: "Protocol Tailored Espresso Trousers", estPrice: "EUR 110", query: "dark brown tailored trousers" }
          ]
        }
      ]
    },
    {
      id: "yujigo-architectural",
      title: "Architectural Black Coat, Heavy White Boxy Tee & Charcoal Slacks",
      creator: "@yujigo_",
      platform: "Instagram",
      sourceUrl: "https://www.instagram.com/yujigo_/",
      image: "./looks/look_sggen_chore.jpg",
      vibe: "Architectural Minimalism",
      season: "Autumn / Winter / Spring",
      vtaperScore: 95,
      harmonyLabel: "Stark Monochrome Contrast",
      palette: ["black", "white", "charcoal", "silver"],
      silhouetteNote: "Crisp architectural shoulders in jet black framing a heavyweight 100% cotton white tee and razor-clean charcoal wide wool trousers.",
      stylingTips: [
        "Wear a thick 280gsm Uniqlo U Crew Neck tee so the collar stays crisp and flat beneath coats.",
        "Keep every accessory monochrome silver and matte black leather."
      ],
      pieces: [
        {
          slot: "Outerwear", name: "Minimalist Jet Black Wool Balmacan / Overcoat", colorId: "black", material: "100% Wool",
          fitSpec: "Raglan or structured shoulder, clean concealed-placket minimalist front",
          searchQuery: "men black wool minimalist long coat",
          tiers: [
            { tier: "High-Street", storeId: "zara", label: "Zara Minimalist Wool Coat (Black)", estPrice: "EUR 139", query: "black wool coat minimalist men" },
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Single-Breasted Coat (Black)", estPrice: "EUR 119", query: "coat black men" },
            { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Black Tailored Overcoat", estPrice: "EUR 450+", query: "black wool overcoat" }
          ]
        },
        {
          slot: "Top", name: "Uniqlo U Heavyweight 100% Cotton Crew Tee", colorId: "white", material: "100% Cotton",
          fitSpec: "Heavy matte 100% cotton, thick 2.2cm collar rib, boxy drape",
          searchQuery: "uniqlo u crew neck t-shirt white men",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo U Crew Neck T-Shirt (White)", estPrice: "EUR 14.90", query: "uniqlo u crew neck t-shirt white" },
            { tier: "Niche", storeId: "octori", label: "Octori Heavyweight Boxy Tee", estPrice: "EUR 42", query: "tee" }
          ]
        },
        {
          slot: "Bottoms", name: "Charcoal Wide-Leg Tailored Wool Trousers", colorId: "charcoal", material: "100% Wool",
          fitSpec: "Straight architectural wide drape over chunky black penny loafers",
          searchQuery: "men charcoal grey wide leg tailored trousers",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Pleated Wide Trousers (Dark Gray)", estPrice: "EUR 49.90", query: "pleated wide trousers dark gray men" },
            { tier: "High-Street", storeId: "zara", label: "Zara Wide Tailored Wool-Blend Trousers", estPrice: "EUR 59.95", query: "wide tailored trousers charcoal men" }
          ]
        }
      ]
    },
    {
      id: "danieltonijais-oldmoney",
      title: "Taupe Fine-Knit Sweater, Ecru Double-Pleated Trousers & Suede Loafers",
      creator: "@danieltonijais",
      platform: "Instagram",
      sourceUrl: "https://www.instagram.com/danieltonijais/",
      image: "./looks/look_old_money.jpg",
      vibe: "European Old Money",
      season: "Spring / Autumn",
      vtaperScore: 94,
      harmonyLabel: "Soft Taupe, Ecru & Suede",
      palette: ["taupe", "ecru", "espresso", "silver"],
      silhouetteNote: "Fluid European monochrome pairing muted taupe knitwear with luminous ecru pleated trousers and dark espresso suede loafers.",
      stylingTips: [
        "French-tuck or fold the knit waistband cleanly to show a slim dark brown belt.",
        "Soft neutral tones look twice as expensive when paired with unlined espresso suede."
      ],
      pieces: [
        {
          slot: "Top", name: "Muted Taupe Extra-Fine Merino / Souffle Knit", colorId: "taupe", material: "100% Wool",
          fitSpec: "Fine gauge drape, soft muted taupe/greige shade, clean rib cuffs",
          searchQuery: "men taupe beige fine merino sweater",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Extra Fine Merino Crew (Brown/Taupe)", estPrice: "EUR 39.90", query: "extra fine merino crew neck taupe brown men" },
            { tier: "Budget", storeId: "ca", label: "C&A Fine Knit Sweater (Taupe)", estPrice: "EUR 29.99", query: "taupe knit sweater men" },
            { tier: "Elevated", storeId: "harryrosen", label: "Harry Rosen Italian Fine Merino Knit", estPrice: "EUR 165+", query: "taupe merino sweater" }
          ]
        },
        {
          slot: "Bottoms", name: "Ecru / Off-White Double-Pleated Wide Trousers", colorId: "ecru", material: "100% Cotton",
          fitSpec: "Heavy cotton twill or linen-blend, crisp double front pleats, high rise",
          searchQuery: "men ecru cream off white wide pleated trousers",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Pleated Wide Trousers (Natural/Cream)", estPrice: "EUR 49.90", query: "pleated wide trousers natural beige men" },
            { tier: "High-Street", storeId: "zara", label: "Zara Ecru Pleated Wide Trousers", estPrice: "EUR 49.95", query: "ecru wide pleated trousers men" },
            { tier: "Elevated", storeId: "protocol", label: "Protocol Cream Tailored Trousers", estPrice: "EUR 105", query: "cream tailored trousers" }
          ]
        },
        {
          slot: "Footwear", name: "Espresso Suede Penny Loafers", colorId: "espresso", material: "Leather / Suede",
          fitSpec: "Soft chocolate suede anchoring the bright ecru hem",
          searchQuery: "men dark brown suede penny loafers",
          tiers: [
            { tier: "High-Street", storeId: "zara", label: "Zara Suede Penny Loafers (Dark Brown)", estPrice: "EUR 69.95", query: "suede penny loafers dark brown men" },
            { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Suede Loafers", estPrice: "EUR 35 - 60", query: "dark brown suede loafers men" }
          ]
        }
      ]
    },
    {
      id: "alexthanhn-precision",
      title: "Midnight Navy Wool Overshirt, Crisp White Tee & Heather Grey Slacks",
      creator: "@alexthanhn",
      platform: "Instagram",
      sourceUrl: "https://www.instagram.com/alexthanhn/",
      image: "./looks/look_sousa_knit.jpg",
      vibe: "Precision Minimalist",
      season: "Spring / Autumn",
      vtaperScore: 95,
      harmonyLabel: "Navy, White & Heather Grey",
      palette: ["navy", "white", "heather_grey", "black"],
      silhouetteNote: "Boxy structured navy wool overshirt creates broad shoulder architecture over a bright white tee and fluid heather grey pleated trousers.",
      stylingTips: [
        "Wear the overshirt open so the vertical navy panels narrow the waist visually.",
        "Pairs cleanly with either black leather loafers or minimalist white/grey retro runners."
      ],
      pieces: [
        {
          slot: "Outerwear", name: "Structured Midnight Navy Wool Overshirt", colorId: "navy", material: "100% Wool",
          fitSpec: "Boxy straight hem, hidden placket or horn buttons, heavyweight brushed twill",
          searchQuery: "men navy blue wool overshirt jacket boxy",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Brushed Jersey / Wool Overshirt (Navy)", estPrice: "EUR 49.90", query: "overshirt jacket navy men" },
            { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Twill Overshirt (Navy)", estPrice: "EUR 39.99", query: "twill overshirt navy men" },
            { tier: "Elevated", storeId: "protocol", label: "Protocol Structured Navy Overshirt", estPrice: "EUR 120", query: "navy overshirt" }
          ]
        },
        {
          slot: "Bottoms", name: "Heather Grey Pleated Wide Trousers", colorId: "heather_grey", material: "Tailored Blend",
          fitSpec: "Mid-grey tailored wide leg with clean drape",
          searchQuery: "men grey wide pleated trousers",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Pleated Wide Trousers (Gray)", estPrice: "EUR 49.90", query: "pleated wide trousers gray men" },
            { tier: "High-Street", storeId: "zara", label: "Zara Wide Pleated Grey Trousers", estPrice: "EUR 49.95", query: "wide pleated grey trousers men" }
          ]
        }
      ]
    },
    {
      id: "steviesalle-utility",
      title: "Boxy Olive Field Jacket, Ecru Boxy Tee & Levi's 555 Washed Black",
      creator: "@steviesalle",
      platform: "TikTok / IG",
      sourceUrl: "https://www.instagram.com/steviesalle/",
      image: "./looks/look_sggen_chore.jpg",
      vibe: "Structured Utility Streetwear",
      season: "Spring / Autumn",
      vtaperScore: 95,
      harmonyLabel: "Olive, Ecru & Washed Black",
      palette: ["olive", "ecru", "charcoal", "black"],
      silhouetteNote: "Crisp cropped olive utility jacket pairs cleanly with washed black Levi's 555 relaxed straight denim and retro runners.",
      stylingTips: [
        "Keep the olive jacket waist-length so your legs look longer.",
        "Levi's 555 Relaxed Straight in faded black gives clean movement without swallowing your sneakers."
      ],
      pieces: [
        {
          slot: "Outerwear", name: "Cropped Vintage Olive Cotton Utility Jacket", colorId: "olive", material: "100% Cotton",
          fitSpec: "Heavy 100% cotton canvas or ripstop, boxy torso, utility flap pockets",
          searchQuery: "men olive green boxy utility chore jacket cotton",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Utility Short Blouson (Olive)", estPrice: "EUR 69.90", query: "utility short blouson olive men" },
            { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Cotton Utility Jacket (Khaki)", estPrice: "EUR 49.99", query: "utility jacket khaki olive men" },
            { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Olive Military Field Jacket", estPrice: "EUR 28 - 50", query: "vintage olive field jacket boxy men" }
          ]
        },
        {
          slot: "Bottoms", name: "Levi's 555 Relaxed Straight Jeans (Washed Black)", colorId: "charcoal", material: "Rigid Denim",
          fitSpec: "100% cotton non-stretch denim, washed charcoal-black fade",
          searchQuery: "levis 555 relaxed straight black jeans men",
          tiers: [
            { tier: "Denim", storeId: "levis", label: "Levi's 555 Relaxed Straight (Washed Black)", estPrice: "EUR 109", query: "555 relaxed straight black" },
            { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Levi's 550 / 555 Black", estPrice: "EUR 25 - 45", query: "levis 555 550 washed black men" }
          ]
        }
      ]
    },
    {
      id: "diordowell-highlow",
      title: "Oversized Charcoal Coat, Cropped Black Knit & Raw Indigo Wide Denim",
      creator: "@diordowell",
      platform: "Instagram",
      sourceUrl: "https://www.instagram.com/diordowell/",
      image: "./looks/look_seoul_jacket.jpg",
      vibe: "Tokyo / Seoul High-Low",
      season: "Autumn / Winter",
      vtaperScore: 95,
      harmonyLabel: "Charcoal, Black & Deep Indigo",
      palette: ["charcoal", "black", "indigo", "silver"],
      silhouetteNote: "High-low balance combining a dramatic dark wool coat with raw selvedge wide denim and chunky lug-sole leather derbies.",
      stylingTips: [
        "Turn up a single 4cm cuff on raw indigo denim to show crisp structure above chunky black derbies.",
        "Keep the inner knit fitted/cropped in black so the coat opens over a sharp dark base."
      ],
      pieces: [
        {
          slot: "Outerwear", name: "Oversized Dark Charcoal Wool Overcoat", colorId: "charcoal", material: "100% Wool",
          fitSpec: "Relaxed drop-shoulder overcoat falling below the knee",
          searchQuery: "men oversized charcoal wool overcoat",
          tiers: [
            { tier: "High-Street", storeId: "zara", label: "Zara Oversized Wool-Blend Coat (Charcoal)", estPrice: "EUR 149", query: "oversized wool coat charcoal men" },
            { tier: "Archive", storeId: "grailed", label: "Grailed Korean Minimalist Long Coat", estPrice: "EUR 90 - 180", query: "oversized charcoal wool overcoat" }
          ]
        },
        {
          slot: "Bottoms", name: "Wide-Leg Raw Dark Indigo Denim", colorId: "indigo", material: "Rigid Denim",
          fitSpec: "14oz unwashed rigid dark indigo cotton denim, wide straight hem",
          searchQuery: "men wide leg raw dark indigo jeans",
          tiers: [
            { tier: "Denim", storeId: "levis", label: "Levi's 568 Stay Loose (Dark Indigo)", estPrice: "EUR 109", query: "568 stay loose dark indigo" },
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Straight Jeans (Dark Indigo)", estPrice: "EUR 49.90", query: "wide straight jeans indigo men" }
          ]
        }
      ]
    },
    {
      id: "wontuan-proportions",
      title: "Octori Cropped Zip Hoodie, White Layer Tee & Baggy Olive Fatigues",
      creator: "@wontuanxsoup_fits",
      platform: "TikTok",
      sourceUrl: "https://www.tiktok.com/@wontuanxsoup_fits",
      image: "./looks/look_sousa_hoodie.jpg",
      vibe: "Proportion-First Streetwear",
      season: "Autumn / Winter / Spring",
      vtaperScore: 97,
      harmonyLabel: "Jet Black, Crisp White & Olive",
      palette: ["black", "white", "olive", "charcoal"],
      silhouetteNote: "Textbook 1/3 cropped heavyweight hoodie over 2/3 baggy olive fatigue trousers with 2cm of white tee breaking up the waist.",
      stylingTips: [
        "Always check hoodie back length (around 63-66cm for ~180cm height) so the waist looks boxy, never saggy.",
        "Pair with low-profile grey or black suede sneakers."
      ],
      pieces: [
        {
          slot: "Top", name: "Heavyweight Cropped Black Zip Hoodie (500gsm)", colorId: "black", material: "100% Cotton",
          fitSpec: "500gsm 100% cotton French terry, cropped boxy hem, double-lined hood",
          searchQuery: "men heavyweight cropped black zip hoodie boxy",
          tiers: [
            { tier: "Niche", storeId: "octori", label: "Octori Heavyweight Cropped Hoodie", estPrice: "EUR 79 - 95", query: "hoodie" },
            { tier: "Archive", storeId: "v0pc0k", label: "v0pc0k Boxy Heavyweight Zip Hoodie", estPrice: "EUR 75+", query: "cropped zip hoodie black" },
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo C Wide Sweat Full-Zip Hoodie", estPrice: "EUR 49.90", query: "sweat full zip hoodie black men" }
          ]
        },
        {
          slot: "Bottoms", name: "Baggy Wide Olive Cotton Fatigue Trousers", colorId: "olive", material: "100% Cotton",
          fitSpec: "Heavy cotton twill/sateen, generous wide leg opening (24cm+)",
          searchQuery: "men baggy wide olive fatigue trousers cotton",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Wide Fit Cargo / Parachute (Olive)", estPrice: "EUR 49.90", query: "wide fit cargo olive men" },
            { tier: "High-Street", storeId: "hm", label: "H&M Loose Fit Utility Trousers (Olive)", estPrice: "EUR 39.99", query: "loose fit cargo olive men" },
            { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Olive Army Fatigues", estPrice: "EUR 22 - 38", query: "vintage olive fatigue pants wide men" }
          ]
        }
      ]
    },
    {
      id: "markdeleon-layered",
      title: "Washed Charcoal Denim Jacket, Black Mock-Neck & Wide Black Trousers",
      creator: "@markdeleonn",
      platform: "Instagram",
      sourceUrl: "https://www.instagram.com/markdeleonn/",
      image: "./looks/look_thrift_jacket.jpg",
      vibe: "Monochrome Dark Street",
      season: "Autumn / Spring",
      vtaperScore: 95,
      harmonyLabel: "Washed Charcoal & Jet Black",
      palette: ["charcoal", "black", "silver"],
      silhouetteNote: "Tonal dark layering using washed denim texture on top against smooth jet black wide trousers so monochrome never looks flat.",
      stylingTips: [
        "Mix fabric textures in all-black outfits: faded rigid denim + ribbed mock-neck + matte wool-feel trousers.",
        "Add a brushed silver watch or subtle chain for crisp contrast."
      ],
      pieces: [
        {
          slot: "Outerwear", name: "Washed Charcoal Boxy Denim Trucker Jacket", colorId: "charcoal", material: "Rigid Denim",
          fitSpec: "14oz faded charcoal-black cotton denim, cropped waist",
          searchQuery: "men washed black charcoal trucker denim jacket",
          tiers: [
            { tier: "Denim", storeId: "levis", label: "Levi's Relaxed Trucker (Washed Black)", estPrice: "EUR 119", query: "trucker jacket washed black" },
            { tier: "High-Street", storeId: "zara", label: "Zara Boxy Faded Denim Jacket (Charcoal)", estPrice: "EUR 69.95", query: "denim jacket washed black men" },
            { tier: "Thrift", storeId: "vinted", label: "Vinted Vintage Washed Black Levi's Jacket", estPrice: "EUR 35 - 60", query: "vintage levis trucker washed black men" }
          ]
        },
        {
          slot: "Bottoms", name: "Jet Black Pleated Wide Trousers", colorId: "black", material: "Tailored Blend",
          fitSpec: "Clean front pleats, fluid black drape",
          searchQuery: "men black wide pleated trousers",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo Pleated Wide Trousers (Black)", estPrice: "EUR 49.90", query: "pleated wide trousers black men" },
            { tier: "High-Street", storeId: "hm", label: "H&M Loose Fit Tailored Trousers (Black)", estPrice: "EUR 39.99", query: "loose fit tailored trousers black men" }
          ]
        }
      ]
    },
    {
      id: "riviera-linen-oldmoney",
      title: "100% Linen Ecru Camp-Collar Shirt, Espresso Linen Trousers & Tank Watch",
      creator: "Kuro Summer Editorial",
      platform: "Editorial",
      sourceUrl: "https://www.uniqlo.com/nl/en/men",
      image: "./looks/look_old_money.jpg",
      vibe: "Summer Quiet Luxury",
      season: "Spring / Summer",
      vtaperScore: 95,
      harmonyLabel: "Linen Ecru & Deep Espresso",
      palette: ["ecru", "espresso", "sand", "silver"],
      silhouetteNote: "Effortless warm-weather V-taper using an open-collar 100% linen shirt tucked cleanly into airy espresso wide trousers.",
      stylingTips: [
        "Leave top 2 buttons open and roll sleeves neatly twice for an athletic forearm line.",
        "Same silver Tank watch + brown leather strap works year-round."
      ],
      pieces: [
        {
          slot: "Top", name: "100% Premium Linen Relaxed Shirt (Off White)", colorId: "ecru", material: "100% Linen",
          fitSpec: "100% European flax linen, breathable relaxed cut",
          searchQuery: "men 100% linen shirt off white ecru",
          tiers: [
            { tier: "High-Street", storeId: "uniqlo", label: "Uniqlo 100% Premium Linen Shirt (Off White)", estPrice: "EUR 39.90", query: "premium linen shirt off white men" },
            { tier: "High-Street", storeId: "zara", label: "Zara 100% Linen Relaxed Shirt (Ecru)", estPrice: "EUR 45.95", query: "100% linen shirt ecru men" },
            { tier: "Budget", storeId: "ca", label: "C&A Pure Linen Shirt (Cream)", estPrice: "EUR 29.99", query: "linen shirt cream men" }
          ]
        },
        {
          slot: "Bottoms", name: "Espresso Wide-Leg Linen Blend Trousers", colorId: "espresso", material: "100% Linen",
          fitSpec: "Relaxed pleated wide leg, cool breathable summer drape",
          searchQuery: "men dark brown linen wide trousers",
          tiers: [
            { tier: "High-Street", storeId: "zara", label: "Zara Linen-Blend Wide Trousers (Dark Brown)", estPrice: "EUR 49.95", query: "linen trousers dark brown men" },
            { tier: "High-Street", storeId: "hm", label: "H&M Relaxed Linen Trousers (Dark Brown)", estPrice: "EUR 39.99", query: "linen trousers dark brown men" }
          ]
        }
      ]
    }
  ];

  if (Array.isArray(window.KURO_LOOKBOOKS)) {
    window.KURO_LOOKBOOKS.push(...EXTRA_LOOKS);
  }

  // REAL PURCHASABLE STORE RACK FOR TRY-ON STUDIO (Click any real nearby store item to test live on the model + score match!)
  window.KURO_STORE_RACK = [
    // === TOPS & OUTERWEAR ===
    { id: "r-t1", slot: "Top", storeId: "hm", name: "Relaxed Ribbed Knit Henley (Oatmeal)", colorId: "oatmeal", material: "100% Cotton", priceEur: 39.99, query: "ribbed knit henley beige men" },
    { id: "r-t2", slot: "Top", storeId: "uniqlo", name: "100% Lambswool Crew Neck (Off White)", colorId: "ecru", material: "100% Wool", priceEur: 39.90, query: "lambswool crew neck jumper off white men" },
    { id: "r-t3", slot: "Top", storeId: "uniqlo", name: "Souffle Yarn Ribbed Jumper (Beige)", colorId: "oatmeal", material: "Wool Blend", priceEur: 39.90, query: "souffle yarn sweater beige men" },
    { id: "r-t4", slot: "Top", storeId: "uniqlo", name: "Uniqlo U Heavyweight Crew Tee (White)", colorId: "white", material: "100% Cotton", priceEur: 14.90, query: "uniqlo u crew neck t-shirt white" },
    { id: "r-t5", slot: "Top", storeId: "uniqlo", name: "Extra Fine Merino Knit Polo (Dark Green)", colorId: "forest", material: "100% Wool", priceEur: 39.90, query: "extra fine merino knit polo dark green men" },
    { id: "r-t6", slot: "Top", storeId: "uniqlo", name: "Utility Short Blouson Jacket (Charcoal)", colorId: "charcoal", material: "100% Cotton", priceEur: 69.90, query: "utility short blouson dark gray men" },
    { id: "r-t7", slot: "Top", storeId: "uniqlo", name: "100% Premium Linen Shirt (Ecru)", colorId: "ecru", material: "100% Linen", priceEur: 39.90, query: "premium linen shirt off white men" },
    { id: "r-t8", slot: "Top", storeId: "zara", name: "Textured Zip Knit Polo (Black)", colorId: "black", material: "100% Cotton", priceEur: 45.95, query: "textured knit zip polo black men" },
    { id: "r-t9", slot: "Top", storeId: "zara", name: "Fisherman Rib Henley Sweater (Stone)", colorId: "oatmeal", material: "100% Cotton", priceEur: 49.95, query: "ribbed knit henley beige ecru men" },
    { id: "r-t10", slot: "Top", storeId: "zara", name: "Cropped Wool-Blend Blouson (Charcoal)", colorId: "charcoal", material: "100% Wool", priceEur: 99.95, query: "cropped wool jacket charcoal men" },
    { id: "r-t11", slot: "Top", storeId: "zara", name: "Tailored Wool Overcoat (Camel)", colorId: "camel", material: "100% Wool", priceEur: 139.00, query: "camel wool overcoat men" },
    { id: "r-t12", slot: "Top", storeId: "hm", name: "Heavyweight Boxy Hoodie (Jet Black)", colorId: "black", material: "100% Cotton", priceEur: 39.99, query: "heavyweight boxy hoodie black men" },
    { id: "r-t13", slot: "Top", storeId: "hm", name: "Relaxed Twill Overshirt (Midnight Navy)", colorId: "navy", material: "100% Cotton", priceEur: 39.99, query: "twill overshirt navy men" },
    { id: "r-t14", slot: "Top", storeId: "ca", name: "Chunky Ribbed Pullover (Sand)", colorId: "sand", material: "100% Cotton", priceEur: 29.99, query: "ribbed knit sweater beige men" },
    { id: "r-t15", slot: "Top", storeId: "ca", name: "Tailored Wool-Blend Coat (Charcoal)", colorId: "charcoal", material: "100% Wool", priceEur: 99.00, query: "wool coat charcoal grey men" },
    { id: "r-t16", slot: "Top", storeId: "levis", name: "Relaxed Type III Trucker (Faded Indigo)", colorId: "washed_blue", material: "Rigid Denim", priceEur: 119.00, query: "relaxed fit trucker jacket" },
    { id: "r-t17", slot: "Top", storeId: "octori", name: "500gsm Cropped Boxy Hoodie (Black)", colorId: "black", material: "100% Cotton", priceEur: 85.00, query: "hoodie" },
    { id: "r-t18", slot: "Top", storeId: "octori", name: "Heavyweight Boxy Tee (Ecru)", colorId: "ecru", material: "100% Cotton", priceEur: 42.00, query: "tee" },
    { id: "r-t19", slot: "Top", storeId: "protocol", name: "Fine-Gauge Zip Knit Polo (Burgundy)", colorId: "burgundy", material: "100% Wool", priceEur: 95.00, query: "zip knit polo" },
    { id: "r-t20", slot: "Top", storeId: "harryrosen", name: "Italian Ribbed Merino Henley (Oatmeal)", colorId: "oatmeal", material: "100% Wool", priceEur: 175.00, query: "beige ribbed henley knit sweater" },
    { id: "r-t21", slot: "Top", storeId: "vinted", name: "Thrifted Vintage Canvas Chore (Olive)", colorId: "olive", material: "100% Cotton", priceEur: 34.00, query: "vintage olive chore jacket boxy men" },
    { id: "r-t22", slot: "Top", storeId: "grailed", name: "Archive Cropped Leather Bomber (Black)", colorId: "black", material: "Leather / Suede", priceEur: 110.00, query: "vintage cropped boxy leather bomber" },

    // === BOTTOMS ===
    { id: "r-b1", slot: "Bottoms", storeId: "uniqlo", name: "Pleated Wide Trousers (Dark Brown)", colorId: "espresso", material: "Tailored Blend", priceEur: 49.90, query: "pleated wide trousers dark brown men" },
    { id: "r-b2", slot: "Bottoms", storeId: "uniqlo", name: "Pleated Wide Trousers (Dark Gray)", colorId: "charcoal", material: "Tailored Blend", priceEur: 49.90, query: "pleated wide trousers dark gray men" },
    { id: "r-b3", slot: "Bottoms", storeId: "uniqlo", name: "Pleated Wide Trousers (Black)", colorId: "black", material: "Tailored Blend", priceEur: 49.90, query: "pleated wide trousers black men" },
    { id: "r-b4", slot: "Bottoms", storeId: "uniqlo", name: "Pleated Wide Trousers (Heather Gray)", colorId: "heather_grey", material: "Tailored Blend", priceEur: 49.90, query: "pleated wide trousers gray men" },
    { id: "r-b5", slot: "Bottoms", storeId: "uniqlo", name: "Wide Fit Chino Pants (Warm Sand)", colorId: "sand", material: "100% Cotton", priceEur: 49.90, query: "wide fit chino beige men" },
    { id: "r-b6", slot: "Bottoms", storeId: "uniqlo", name: "Wide Straight Jeans (Raw Indigo)", colorId: "indigo", material: "Rigid Denim", priceEur: 49.90, query: "wide straight jeans dark indigo men" },
    { id: "r-b7", slot: "Bottoms", storeId: "uniqlo", name: "Wide Fit Fatigue / Cargo (Olive)", colorId: "olive", material: "100% Cotton", priceEur: 49.90, query: "wide fit cargo olive men" },
    { id: "r-b8", slot: "Bottoms", storeId: "zara", name: "Wide-Fit Tailored Trousers (Chocolate)", colorId: "chocolate", material: "Tailored Blend", priceEur: 49.95, query: "wide fit trousers dark brown men" },
    { id: "r-b9", slot: "Bottoms", storeId: "zara", name: "Ecru Double-Pleated Wide Trousers", colorId: "ecru", material: "100% Cotton", priceEur: 49.95, query: "ecru wide pleated trousers men" },
    { id: "r-b10", slot: "Bottoms", storeId: "zara", name: "Baggy Washed Charcoal Denim", colorId: "charcoal", material: "Rigid Denim", priceEur: 49.95, query: "baggy jeans washed black men" },
    { id: "r-b11", slot: "Bottoms", storeId: "hm", name: "Loose Fit Tailored Trousers (Espresso)", colorId: "espresso", material: "Tailored Blend", priceEur: 39.99, query: "loose fit tailored trousers dark brown men" },
    { id: "r-b12", slot: "Bottoms", storeId: "hm", name: "Relaxed Linen Wide Trousers (Navy)", colorId: "navy", material: "100% Linen", priceEur: 39.99, query: "linen wide trousers navy men" },
    { id: "r-b13", slot: "Bottoms", storeId: "ca", name: "Relaxed Pleated Cotton Chinos (Sand)", colorId: "sand", material: "100% Cotton", priceEur: 34.99, query: "relaxed chinos beige men" },
    { id: "r-b14", slot: "Bottoms", storeId: "levis", name: "568 Stay Loose Jeans (Washed Black)", colorId: "charcoal", material: "Rigid Denim", priceEur: 109.00, query: "568 stay loose black" },
    { id: "r-b15", slot: "Bottoms", storeId: "levis", name: "568 Stay Loose Jeans (Dark Indigo)", colorId: "indigo", material: "Rigid Denim", priceEur: 109.00, query: "568 stay loose dark indigo" },
    { id: "r-b16", slot: "Bottoms", storeId: "levis", name: "555 Relaxed Straight (Vintage Blue)", colorId: "washed_blue", material: "Rigid Denim", priceEur: 109.00, query: "555 relaxed straight blue" },
    { id: "r-b17", slot: "Bottoms", storeId: "octori", name: "Baggy Washed Wide Denim (Charcoal)", colorId: "charcoal", material: "Rigid Denim", priceEur: 95.00, query: "denim" },
    { id: "r-b18", slot: "Bottoms", storeId: "protocol", name: "Tailored Wool Wide Slacks (Espresso)", colorId: "espresso", material: "100% Wool", priceEur: 115.00, query: "brown tailored trousers" },
    { id: "r-b19", slot: "Bottoms", storeId: "harryrosen", name: "Italian Wool Pleated Trousers (Charcoal)", colorId: "charcoal", material: "100% Wool", priceEur: 210.00, query: "charcoal wool pleated trousers" },
    { id: "r-b20", slot: "Bottoms", storeId: "vinted", name: "Vintage 100% Wool Pleated Slacks (Espresso)", colorId: "espresso", material: "100% Wool", priceEur: 24.00, query: "dark brown 100% wool wide pleated trousers men" },
    { id: "r-b21", slot: "Bottoms", storeId: "vinted", name: "Vintage Olive Army Fatigue Pants", colorId: "olive", material: "100% Cotton", priceEur: 26.00, query: "vintage olive fatigue trousers wide men" },
    { id: "r-b22", slot: "Bottoms", storeId: "v0pc0k", name: "Archive Wide-Leg Carpenter Pants (Black)", colorId: "black", material: "100% Cotton", priceEur: 85.00, query: "wide carpenter pants black" }
  ];
})();
