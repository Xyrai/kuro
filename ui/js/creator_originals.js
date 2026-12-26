// Kuro - Verified Original Creator Photos (Bundled Local + Public X/Twitter + Borderless HD YouTube)
// Auto-wires real original creator photos onto Style Creators cards and matching Curated Outfits.
(function () {
  const ORIGINALS = {
  "cr-1": {
    "handle": "@leehk.k",
    "platform": "Instagram",
    "img": "./looks/leehk_henley.jpg",
    "sourceUrl": "https://www.instagram.com/leehk.k/p/DhSlC3jE7nl/",
    "sourceTitle": "@leehk.k Original Ribbed Raglan Henley Post",
    "gallery": [
      {
        "img": "./looks/leehk_henley.jpg",
        "url": "https://www.instagram.com/leehk.k/p/DhSlC3jE7nl/",
        "title": "Ribbed Raglan Henley & Espresso Pleated Trousers"
      }
    ]
  },
  "cr-2": {
    "handle": "@sg.gen",
    "platform": "TikTok",
    "img": "./looks/sggen_moss_knit.jpg",
    "sourceUrl": "https://www.tiktok.com/@sg.gen",
    "sourceTitle": "@sg.gen Moss Cable-Knit Zip Hoodie & Charcoal Pinstripe Fit",
    "gallery": [
      {
        "img": "./looks/sggen_moss_knit.jpg",
        "url": "https://www.tiktok.com/@sg.gen",
        "title": "Moss Cable-Knit Zip Hoodie & Charcoal Pinstripe"
      }
    ]
  },
  "cr-4": {
    "handle": "@tugusecond",
    "platform": "X / Twitter",
    "img": "https://pbs.twimg.com/media/HaW4zhGbYAA2qHU.jpg?name=orig",
    "sourceUrl": "https://x.com/tugusecond/status/2136316820172976346",
    "sourceTitle": "@tugusecond · GU Cozy Melton Zip Blouson, Red Knit & EVOLVERA Denim",
    "gallery": [
      {
        "img": "https://pbs.twimg.com/media/HaW4zhGbYAA2qHU.jpg?name=orig",
        "url": "https://x.com/tugusecond/status/2136316820172976346",
        "title": "GU Cozy Melton Zip Blouson, Red Knit & EVOLVERA Denim (7 exact pieces)",
        "lookTitle": "@tugusecond · GU Cozy Melton Zip Blouson, Red Knit & EVOLVERA Denim",
        "palette": ["charcoal", "burgundy", "black"],
        "exactOriginalPieces": [
          {
            "slot": "Outerwear",
            "brand": "GU",
            "storeId": "uniqlo",
            "item": "Cozy Melton Zip Blouson (Dark Gray)",
            "jpName": "コージーメルトン ジップブルゾン",
            "price": "¥5,990 (~€37)",
            "localNote": "GU = Uniqlo sister brand (Fast Retailing)",
            "shopUrl": "https://www.gu-global.com/jp/ja/search?q=%E3%82%B3%E3%83%BC%E3%82%B8%E3%83%BC%E3%83%A1%E3%83%AB%E3%83%88%E3%83%B3%20%E3%82%B8%E3%83%83%E3%83%97%E3%83%96%E3%83%AB%E3%82%BE%E3%83%B3"
          },
          {
            "slot": "Top",
            "brand": "GU",
            "storeId": "uniqlo",
            "item": "Puffy Touch Knit Crew Neck Sweater (Red)",
            "jpName": "パフィータッチニット クルーネックセーター",
            "price": "¥2,990 (~€19)",
            "localNote": "GU = Uniqlo sister brand (check Uniqlo Lambswool/Souffle Red Knit)",
            "shopUrl": "https://www.gu-global.com/jp/ja/search?q=%E3%83%91%E3%83%95%E3%82%A3%E3%83%BC%E3%82%BF%E3%83%83%E3%83%81%E3%83%8B%E3%83%83%E3%83%88%20%E3%82%AF%E3%83%AB%E3%83%BC%E3%83%8D%E3%83%83%E3%82%AF"
          },
          {
            "slot": "Bottoms",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Vintage Button-Fly Semi-Flare Denim (Black)",
            "jpName": "ヴィンテージボタンフライ セミフレアデニム",
            "price": "¥7,920 (~€49)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Weekday Astro / Levi's 568",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Accessories",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Belt One Shoulder Bag (Black)",
            "jpName": "ベルトワンショルダーバッグ",
            "price": "¥6,930 (~€43)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: COS / Zara Shoulder Bag",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Accessories",
            "brand": "NEW ERA",
            "storeId": "newera",
            "item": "MLB 9FORTY Baseball Cap (Black x White)",
            "jpName": "ベースボールキャップ MLB 9FORTY",
            "price": "¥4,620 (~€29)",
            "localNote": "Ships direct in EU via New Era EU / Zalando / JD Sports",
            "shopUrl": "https://www.neweracap.eu/en-eu/search?q=MLB+9FORTY+black"
          },
          {
            "slot": "Accessories",
            "brand": "Zoff",
            "storeId": "zoff",
            "item": "Boston-Shape Glasses (Black)",
            "jpName": "ボストン型メガネ (ブラック)",
            "price": "¥8,800 (~€55)",
            "localNote": "Japanese eyewear (NL local alt: Ace & Tate / Hans Anders / Uniqlo Boston Frames)",
            "shopUrl": "https://www.zoff.co.jp/shop/goods/search.aspx?keyword=%E3%83%9C%E3%82%B9%E3%83%88%E3%83%B3%20%E3%83%96%E3%83%A9%E3%83%83%E3%82%AF"
          },
          {
            "slot": "Footwear",
            "brand": "New Balance",
            "storeId": "newbalance",
            "item": "2002R (Black)",
            "jpName": "New Balance 2002R",
            "price": "¥22,000 (~€135)",
            "localNote": "Available directly in NL (New Balance NL / Foot Locker / Snipes / Zalando)",
            "shopUrl": "https://www.newbalance.nl/en/search?q=2002R+black"
          }
        ]
      },
      {
        "img": "https://pbs.twimg.com/media/HaW4zg8agAAocTp.jpg?name=orig",
        "url": "https://x.com/tugusecond/status/2136316820172976346",
        "title": "EVOLVERA Navy Tailored Jacket, Blue Stripe Shirt & Baggy Slacks (4 exact pieces)",
        "lookTitle": "@tugusecond · EVOLVERA Navy Tailored Jacket, Blue Stripe Shirt & Baggy Slacks",
        "palette": ["navy", "washed_blue", "black"],
        "exactOriginalPieces": [
          {
            "slot": "Outerwear",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Layered Single-Tailored Jacket (Navy)",
            "jpName": "レイヤードシングルテーラードジャケット",
            "price": "¥11,000 (~€68)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: COS / Zara Navy Blazer",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Top",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Regular Collar Long-Sleeve Shirt (Blue Stripe)",
            "jpName": "レギュラーカラー長袖シャツ ストライプ",
            "price": "¥6,600 (~€41)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: COS / Uniqlo Striped Poplin Shirt",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Bottoms",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Zip-Design Baggy Slacks (Navy)",
            "jpName": "ジップデザインバギースラックス ネイビー",
            "price": "¥7,920 (~€49)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Uniqlo Wide Pleated Trousers Navy",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Accessories",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Ring Detail Lame Knit Scarf (Black)",
            "jpName": "リング付きラメニットマフラー ブラック",
            "price": "¥5,500 (~€34)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Uniqlo / COS Black Wool Scarf",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          }
        ]
      },
      {
        "img": "https://pbs.twimg.com/media/HaW4zhGbYAE0Lay.jpg?name=orig",
        "url": "https://x.com/tugusecond/status/2136316820172976346",
        "title": "GU Olive MA-1 Bomber, Check Shirt, Baggy Slacks & adidas Samba OG (6 exact pieces)",
        "lookTitle": "@tugusecond · GU Olive MA-1 Bomber, Check Shirt, Baggy Slacks & Samba OG",
        "palette": ["olive", "black", "white"],
        "exactOriginalPieces": [
          {
            "slot": "Outerwear",
            "brand": "GU",
            "storeId": "uniqlo",
            "item": "Padded MA-1 Blouson (Olive)",
            "jpName": "パデッドMA-1ブルゾン",
            "price": "¥4,990 (~€31)",
            "localNote": "GU = Uniqlo sister brand (check Uniqlo / Alpha Industries / Zara Olive MA-1)",
            "shopUrl": "https://www.gu-global.com/jp/ja/search?q=%E3%83%91%E3%83%87%E3%83%83%E3%83%89MA-1%E3%83%96%E3%83%AB%E3%82%BE%E3%83%B3"
          },
          {
            "slot": "Top",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Regular Collar Long-Sleeve Shirt (Black/White Check)",
            "jpName": "レギュラーカラー長袖シャツ ストライプ&チェック",
            "price": "¥6,600 (~€41)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Uniqlo Flannel Check Shirt",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Bottoms",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Zip-Design Baggy Slacks (Black)",
            "jpName": "ジップデザインバギースラックス ブラック",
            "price": "¥7,920 (~€49)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Uniqlo Wide Pleated Trousers Black",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Accessories",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Belt One Shoulder Bag (Black)",
            "jpName": "ベルトワンショルダーバッグ ブラック",
            "price": "¥6,930 (~€43)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: COS / Zara Shoulder Bag",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Footwear",
            "brand": "adidas",
            "storeId": "adidas",
            "item": "Samba OG (Black / White)",
            "jpName": "adidas Samba OG",
            "price": "¥15,400 (~€95)",
            "localNote": "Available directly in NL (Adidas NL / JD Sports / Foot Locker / Zalando)",
            "shopUrl": "https://www.adidas.nl/en/search?q=Samba+OG+black"
          },
          {
            "slot": "Accessories",
            "brand": "Zoff",
            "storeId": "zoff",
            "item": "Boston-Shape Glasses (Black)",
            "jpName": "ボストン型メガネ (ブラック)",
            "price": "¥8,800 (~€55)",
            "localNote": "NL local alt: Ace & Tate / Uniqlo Boston Sunglasses",
            "shopUrl": "https://www.zoff.co.jp/shop/goods/search.aspx?keyword=%E3%83%9C%E3%82%B9%E3%83%88%E3%83%B3%20%E3%83%96%E3%83%A9%E3%83%83%E3%82%AF"
          }
        ]
      },
      {
        "img": "https://pbs.twimg.com/media/HaW4zhHakAA8fuJ.jpg?name=orig",
        "url": "https://x.com/tugusecond/status/2136316820172976346",
        "title": "GU Black Corduroy Blouson, Check Shirt & ADDER Chunky Loafers (5 exact pieces)",
        "lookTitle": "@tugusecond · GU Black Corduroy Blouson, Check Shirt & ADDER Chunky Loafers",
        "palette": ["black", "charcoal", "white"],
        "exactOriginalPieces": [
          {
            "slot": "Outerwear",
            "brand": "GU",
            "storeId": "uniqlo",
            "item": "Corduroy Padded Blouson (Black)",
            "jpName": "コーデュロイパデッドブルゾン",
            "price": "¥5,990 (~€37)",
            "localNote": "GU = Uniqlo sister brand (check Uniqlo / Zara / H&M Black Corduroy Zip Jacket)",
            "shopUrl": "https://www.gu-global.com/jp/ja/search?q=%E3%82%B3%E3%83%BC%E3%83%87%E3%83%A5%E3%83%AD%E3%82%A4%E3%83%91%E3%83%87%E3%83%83%E3%83%89%E3%83%96%E3%83%AB%E3%82%BE%E3%83%B3"
          },
          {
            "slot": "Top",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Regular Collar Long-Sleeve Shirt (Black/White Check)",
            "jpName": "レギュラーカラー長袖シャツ チェックシャツ",
            "price": "¥6,600 (~€41)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Uniqlo Flannel Check Shirt",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Bottoms",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Zip-Design Baggy Slacks (Black Stripe)",
            "jpName": "ジップデザインバギースラックス ブラックストライプ",
            "price": "¥7,920 (~€49)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Weekday / H&M Pinstripe Trousers",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Accessories",
            "brand": "EVOLVERA",
            "storeId": "evolvera",
            "item": "Belt One Shoulder Bag (Black)",
            "jpName": "ベルトワンショルダーバッグ ブラック",
            "price": "¥6,930 (~€43)",
            "localNote": "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: COS / Zara Shoulder Bag",
            "shopUrl": "https://buyee.jp/zozo/brand/evolvera"
          },
          {
            "slot": "Footwear",
            "brand": "ADRER",
            "storeId": "adrer",
            "item": "Chunky Hybrid Loafer +6.5cm (Black · ADRlo008)",
            "jpName": "チャンキーハイブリッドローファー",
            "price": "¥9,900 (~€61)",
            "localNote": "Official ADRER store on ZOZOTOWN via Buyee (ships to EU/NL) · local alt: Zara / Vagabond Chunky Loafers",
            "shopUrl": "https://buyee.jp/zozo/brand/adrer"
          }
        ]
      }
    ]
  },
  "cr-96": {
    "handle": "bestdressed (Ashley)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/8LZlwWB1hdA/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=8LZlwWB1hdA",
    "sourceTitle": "trying on all of my clothes (closet cleanout)",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/8LZlwWB1hdA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=8LZlwWB1hdA",
        "title": "trying on all of my clothes (closet cleanout)"
      },
      {
        "img": "https://i.ytimg.com/vi/MOKSi0wxcO4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=MOKSi0wxcO4",
        "title": "getting ready for my first awards show :D"
      },
      {
        "img": "https://i.ytimg.com/vi/IGDuBV9NVjo/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=IGDuBV9NVjo",
        "title": "a tame and non-impulsive hair transformation"
      },
      {
        "img": "https://i.ytimg.com/vi/4EHrQMR6qko/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=4EHrQMR6qko",
        "title": "how i finally started journaling *and actually enjoying it*"
      }
    ]
  },
  "cr-15": {
    "handle": "@frugal_aesthetic",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/CsbsHWEBwy0/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=CsbsHWEBwy0",
    "sourceTitle": "THE PHASE OF FASHION EVERYONE IS STUCK IN",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/CsbsHWEBwy0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=CsbsHWEBwy0",
        "title": "THE PHASE OF FASHION EVERYONE IS STUCK IN"
      },
      {
        "img": "https://i.ytimg.com/vi/ASQGKf8ve5g/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=ASQGKf8ve5g",
        "title": "THE PROBLEM WITH THIS OUTFIT"
      },
      {
        "img": "https://i.ytimg.com/vi/EWD0eRHHXgk/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=EWD0eRHHXgk",
        "title": "THE CAPSULE WARDROBE EPIDEMIC"
      },
      {
        "img": "https://i.ytimg.com/vi/TUYSTimnDJg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=TUYSTimnDJg",
        "title": "10 YEARS OF FASHION IN 17 MINUTES"
      },
      {
        "img": "https://i.ytimg.com/vi/7W3DTVwgiNg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=7W3DTVwgiNg",
        "title": "ALGORITHM FASHION EXPLAINED"
      }
    ]
  },
  "cr-74": {
    "handle": "James Leung (@jamesleung)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/hLmame1wZsA/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=hLmame1wZsA",
    "sourceTitle": "9 Affordable Fashion Items That Actually Look Good",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/hLmame1wZsA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=hLmame1wZsA",
        "title": "9 Affordable Fashion Items That Actually Look Good"
      },
      {
        "img": "https://i.ytimg.com/vi/_p8vFeN25ao/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=_p8vFeN25ao",
        "title": "Fashion That Didn't Survive In 2026"
      },
      {
        "img": "https://i.ytimg.com/vi/UiXVyPQbGD4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=UiXVyPQbGD4",
        "title": "6 Winter Style Tips That Instantly Upgrade Your Outfits"
      },
      {
        "img": "https://i.ytimg.com/vi/A3z9SbEiQ1A/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=A3z9SbEiQ1A",
        "title": "The Only Jackets You Need This Fall/Winter"
      },
      {
        "img": "https://i.ytimg.com/vi/vhoxgCzTMcU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=vhoxgCzTMcU",
        "title": "The Only Pants You Need This Fall/Winter"
      }
    ]
  },
  "cr-97": {
    "handle": "Jenn Im (@imjennim)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/D4QCs_drEd0/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=D4QCs_drEd0",
    "sourceTitle": "whimsical winter accessories",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/D4QCs_drEd0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=D4QCs_drEd0",
        "title": "whimsical winter accessories"
      },
      {
        "img": "https://i.ytimg.com/vi/stMFrTuxpY8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=stMFrTuxpY8",
        "title": "Books That Changed How I Think About Men, Media & Myself"
      },
      {
        "img": "https://i.ytimg.com/vi/5fdPQciSBco/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=5fdPQciSBco",
        "title": "Life As A Mom | 6AM routine, end of year lock-in, home reset, girly chats and a perfect date"
      },
      {
        "img": "https://i.ytimg.com/vi/8QRVkNuzWJI/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=8QRVkNuzWJI",
        "title": "3 assumptions I make"
      },
      {
        "img": "https://i.ytimg.com/vi/6P5aRNAx1b0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=6P5aRNAx1b0",
        "title": "Weekly Vlog | life admin, solo date, pantry prep and coping mechanisms"
      }
    ]
  },
  "cr-13": {
    "handle": "@timdessaint",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/FHpJUCsU-6A/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=FHpJUCsU-6A",
    "sourceTitle": "My dream wardrobe",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/FHpJUCsU-6A/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=FHpJUCsU-6A",
        "title": "My dream wardrobe"
      },
      {
        "img": "https://i.ytimg.com/vi/0ilmLux6mPg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=0ilmLux6mPg",
        "title": "This is how you actually develop style"
      },
      {
        "img": "https://i.ytimg.com/vi/aY9Ep2X1YP0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=aY9Ep2X1YP0",
        "title": "The Japanese Fashion Brand That Came Out of Nowhere"
      },
      {
        "img": "https://i.ytimg.com/vi/2VbU_tfEHvM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=2VbU_tfEHvM",
        "title": "Why do we like the things we like?"
      },
      {
        "img": "https://i.ytimg.com/vi/12WUYPK_qG8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=12WUYPK_qG8",
        "title": "Where does your taste actually come from?"
      }
    ]
  },
  "cr-98": {
    "handle": "Laini Ozark (@lainiozark)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/TPJ5qQ1xFe0/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=TPJ5qQ1xFe0",
    "sourceTitle": "i didn't buy anything on black friday because basics make the best outfits",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/TPJ5qQ1xFe0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=TPJ5qQ1xFe0",
        "title": "i didn't buy anything on black friday because basics make the best outfits"
      },
      {
        "img": "https://i.ytimg.com/vi/cBUrhCNig6w/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=cBUrhCNig6w",
        "title": "You need a VPN"
      },
      {
        "img": "https://i.ytimg.com/vi/GsQPSoogCuw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=GsQPSoogCuw",
        "title": "@warbyparker glasses are always my finishing touch. #ad"
      },
      {
        "img": "https://i.ytimg.com/vi/a-oBr9-6QL8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=a-oBr9-6QL8",
        "title": "2027 yearly trend predictions!!!!!!!!!!!!!!!!!!!!!!"
      },
      {
        "img": "https://i.ytimg.com/vi/2V6lTrrTDMU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=2V6lTrrTDMU",
        "title": "This skirt calls for a spin"
      }
    ]
  },
  "cr-24": {
    "handle": "@harryhas",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/F8jyYxrRhx4/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=F8jyYxrRhx4",
    "sourceTitle": "7 Affordable Fashion Brands That Aren’t Boring",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/F8jyYxrRhx4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=F8jyYxrRhx4",
        "title": "7 Affordable Fashion Brands That Aren’t Boring"
      },
      {
        "img": "https://i.ytimg.com/vi/0LyKa7Tr_r4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=0LyKa7Tr_r4",
        "title": "Fashion Trends That Died in 2026 (And One I Got Wrong)"
      },
      {
        "img": "https://i.ytimg.com/vi/d0Kd3EEFngE/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=d0Kd3EEFngE",
        "title": "Can Short Men Wear Long Overcoats? #fashion #mensfashion #overcoat"
      },
      {
        "img": "https://i.ytimg.com/vi/xIGL77zHQm4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=xIGL77zHQm4",
        "title": "These 11 Trends Are Taking Over Winter 2027"
      },
      {
        "img": "https://i.ytimg.com/vi/7IuVZm9pJvo/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=7IuVZm9pJvo",
        "title": "The Straight Leg Jeans You Need In Your Wardrobe (Probably)"
      }
    ]
  },
  "cr-90": {
    "handle": "Courtney Ryan (@courtneyryan)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/wqWldKKp0Lw/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=wqWldKKp0Lw",
    "sourceTitle": "Goodbye & Thank You",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/wqWldKKp0Lw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=wqWldKKp0Lw",
        "title": "Goodbye & Thank You"
      },
      {
        "img": "https://i.ytimg.com/vi/JyNqX7XYsec/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=JyNqX7XYsec",
        "title": "Unexpected Turn-Ons Men Often Miss"
      },
      {
        "img": "https://i.ytimg.com/vi/nPgQHsTbB0Y/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=nPgQHsTbB0Y",
        "title": "Signs You’re Above Average As A Man"
      },
      {
        "img": "https://i.ytimg.com/vi/-vjBbvu59R0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=-vjBbvu59R0",
        "title": "What Women ACTUALLY Mean When They Say This"
      },
      {
        "img": "https://i.ytimg.com/vi/4r60uUJl6vQ/mqdefault.jpg",
        "url": "https://www.youtube.com/watch?v=4r60uUJl6vQ",
        "title": "This Turns Women ON (Say This To Her)"
      }
    ]
  },
  "cr-91": {
    "handle": "Robin James (Man For Himself)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/kdH7H0gwf4c/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=kdH7H0gwf4c",
    "sourceTitle": "The fragrances men in London are wearing",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/kdH7H0gwf4c/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=kdH7H0gwf4c",
        "title": "The fragrances men in London are wearing"
      },
      {
        "img": "https://i.ytimg.com/vi/a2jWCqRKxeo/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=a2jWCqRKxeo",
        "title": "The fragrances men in London are wearing"
      },
      {
        "img": "https://i.ytimg.com/vi/Z1D4HdlyHZg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=Z1D4HdlyHZg",
        "title": "The fragrances men in NYC are wearing"
      },
      {
        "img": "https://i.ytimg.com/vi/kLL_hySmEp4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=kLL_hySmEp4",
        "title": "The fragrances men in NYC are wearing"
      },
      {
        "img": "https://i.ytimg.com/vi/M7gZy_oVET4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=M7gZy_oVET4",
        "title": "The 5 Scents I Could Not Stop Wearing This Month"
      }
    ]
  },
  "cr-16": {
    "handle": "@drewjoiner_",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/nX8CCEFr9rs/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=nX8CCEFr9rs",
    "sourceTitle": "Fashion That Died in 2026",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/nX8CCEFr9rs/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=nX8CCEFr9rs",
        "title": "Fashion That Died in 2026"
      },
      {
        "img": "https://i.ytimg.com/vi/Oi9og79b6Nk/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=Oi9og79b6Nk",
        "title": "4 Timeless Gift Ideas (Fashion Edition)"
      },
      {
        "img": "https://i.ytimg.com/vi/uwCyAQnsKPQ/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=uwCyAQnsKPQ",
        "title": "Shopping at Khoki's Shinjuku Popup #tokyofashion #japanesefashion #khoki"
      },
      {
        "img": "https://i.ytimg.com/vi/yuoC9jVOR6Y/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=yuoC9jVOR6Y",
        "title": "Let's go Watch Shopping in Tokyo !! #japanesewatches #japanwatches #japanguide #japanesefashion"
      },
      {
        "img": "https://i.ytimg.com/vi/7SOx7XS4AiU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=7SOx7XS4AiU",
        "title": "7 Amazing Shops in Tokyo, Japan 🇯🇵 #tokyofashion #traveljapan #tokyoguide #japanfashion"
      }
    ]
  },
  "cr-25": {
    "handle": "@danielsimmons",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/tOkedKPGGoM/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=tOkedKPGGoM",
    "sourceTitle": "Styling 3 Holiday Outfits | Get Ready With Me",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/tOkedKPGGoM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=tOkedKPGGoM",
        "title": "Styling 3 Holiday Outfits | Get Ready With Me"
      },
      {
        "img": "https://i.ytimg.com/vi/DaFbY0pbbeU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=DaFbY0pbbeU",
        "title": "Styling Smart Fall Outfit | Get Ready With Me"
      },
      {
        "img": "https://i.ytimg.com/vi/Szp8X5cI2fM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=Szp8X5cI2fM",
        "title": "18 outfits I’m wearing this fall"
      },
      {
        "img": "https://i.ytimg.com/vi/2uFcLxG16wc/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=2uFcLxG16wc",
        "title": "Styling Easy Fall Outfits | Get Ready With Me"
      },
      {
        "img": "https://i.ytimg.com/vi/N9SmkOXUlWw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=N9SmkOXUlWw",
        "title": "Styling 3 Fall Outfits | Get Ready With Me"
      }
    ]
  },
  "cr-99": {
    "handle": "Audrey Coyne (@audreycoyne)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/c1ccF2f4D3s/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=c1ccF2f4D3s",
    "sourceTitle": "Closet Audit: The Best and Worst Things I Bought This Year",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/c1ccF2f4D3s/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=c1ccF2f4D3s",
        "title": "Closet Audit: The Best and Worst Things I Bought This Year"
      },
      {
        "img": "https://i.ytimg.com/vi/8hHZ74nn14c/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=8hHZ74nn14c",
        "title": "My makeup capsule that I used for 2 months in France 🇫🇷"
      },
      {
        "img": "https://i.ytimg.com/vi/RiXv13Zx5oA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=RiXv13Zx5oA",
        "title": "How To Build Your Perfect Wardrobe Color Palette (Step-by-Step Guide)"
      },
      {
        "img": "https://i.ytimg.com/vi/gGZHbAn8vmk/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=gGZHbAn8vmk",
        "title": "I Spent 2 Months in France: My Biggest Packing Regrets (Chatty Video With Outfits)"
      },
      {
        "img": "https://i.ytimg.com/vi/_HLdoQ867eo/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=_HLdoQ867eo",
        "title": "Sweater Season Is Here! My Winter Wardrobe Plan"
      }
    ]
  },
  "cr-94": {
    "handle": "He Spoke Style (Brian)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/nS4rs1Ym7OQ/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=nS4rs1Ym7OQ",
    "sourceTitle": "Only Shallow Men Care About Style?",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/nS4rs1Ym7OQ/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=nS4rs1Ym7OQ",
        "title": "Only Shallow Men Care About Style?"
      },
      {
        "img": "https://i.ytimg.com/vi/dMCDnRVzRh4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=dMCDnRVzRh4",
        "title": "You Need To Be Fit To Look Good In Tailored Clothes?"
      },
      {
        "img": "https://i.ytimg.com/vi/pGDEJHNF6EI/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=pGDEJHNF6EI",
        "title": "13 Menswear Myths You Still Believe"
      },
      {
        "img": "https://i.ytimg.com/vi/DYYYL-0hm30/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=DYYYL-0hm30",
        "title": "AD | 5 Elevated Holiday Gifts (+ A Bonus Fit)"
      },
      {
        "img": "https://i.ytimg.com/vi/lMQOvP_Ntm4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=lMQOvP_Ntm4",
        "title": "What Is The 3-3-3 Style Rule?"
      }
    ]
  },
  "cr-93": {
    "handle": "Carl Murawski (@carlmurawski)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/JGllSfcepcU/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=JGllSfcepcU",
    "sourceTitle": "The New Heat Straps Wingman Jacket",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/JGllSfcepcU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=JGllSfcepcU",
        "title": "The New Heat Straps Wingman Jacket"
      },
      {
        "img": "https://i.ytimg.com/vi/XylxVq9M5iQ/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=XylxVq9M5iQ",
        "title": "My Unicorn Jacket"
      },
      {
        "img": "https://i.ytimg.com/vi/93oREFTh0TU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=93oREFTh0TU",
        "title": "Heat Straps Wingman Teaser"
      },
      {
        "img": "https://i.ytimg.com/vi/ipI3SQNRhbw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=ipI3SQNRhbw",
        "title": "The new Thursday Brawler is better and cheaper!"
      },
      {
        "img": "https://i.ytimg.com/vi/Q1jmAGrP_4M/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=Q1jmAGrP_4M",
        "title": "You were right about the Thursday Brawler"
      }
    ]
  },
  "cr-95": {
    "handle": "Mina Le (@gremlita)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/kpJRWSnn9c0/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=kpJRWSnn9c0",
    "sourceTitle": "24 de setembro de 2026",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/kpJRWSnn9c0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=kpJRWSnn9c0",
        "title": "24 de setembro de 2026"
      },
      {
        "img": "https://i.ytimg.com/vi/f3NZ-34VXic/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=f3NZ-34VXic",
        "title": "Minale - Minha Paz"
      },
      {
        "img": "https://i.ytimg.com/vi/TRbGiVp5hDg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=TRbGiVp5hDg",
        "title": "Minha Paz já disponível 🔥🚀"
      },
      {
        "img": "https://i.ytimg.com/vi/8WOAmTV5_5U/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=8WOAmTV5_5U",
        "title": "Entrada free + Sunset + MINALE ☀️         Lakedeck 03/05"
      },
      {
        "img": "https://i.ytimg.com/vi/Cx9XdRbvzwo/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=Cx9XdRbvzwo",
        "title": "O plano perfeito para o seu domingo tem nome e lugar!"
      }
    ]
  },
  "cr-14": {
    "handle": "@sangiev",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/JB_hfaxfUHw/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=JB_hfaxfUHw",
    "sourceTitle": "8 Gifts for the Guy Who’s Into Fashion",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/JB_hfaxfUHw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=JB_hfaxfUHw",
        "title": "8 Gifts for the Guy Who’s Into Fashion"
      },
      {
        "img": "https://i.ytimg.com/vi/pjgpA1wgwHw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=pjgpA1wgwHw",
        "title": "Dad Fall Fits, it’s a Monday, meaning another day of dropping the kiddo off to kindergarten!"
      },
      {
        "img": "https://i.ytimg.com/vi/-JxYvdUoaVc/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=-JxYvdUoaVc",
        "title": "The 10 Best Overcoats You Can Buy Right Now"
      },
      {
        "img": "https://i.ytimg.com/vi/-jdLrpoCi5Q/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=-jdLrpoCi5Q",
        "title": "Dad Fall Outfit #fashion #mensfashion #fall #ootd"
      },
      {
        "img": "https://i.ytimg.com/vi/303J41DquDY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=303J41DquDY",
        "title": "Another Day. Another fall outfit, this time I’m channelling my European grandma!!"
      }
    ]
  },
  "cr-92": {
    "handle": "Christian (The Casual)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/8z17ogJFXOI/mqdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=8z17ogJFXOI",
    "sourceTitle": "eds tatooed ass",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/8z17ogJFXOI/mqdefault.jpg",
        "url": "https://www.youtube.com/watch?v=8z17ogJFXOI",
        "title": "eds tatooed ass"
      },
      {
        "img": "https://i.ytimg.com/vi/FWZg6YPM4Lo/mqdefault.jpg",
        "url": "https://www.youtube.com/watch?v=FWZg6YPM4Lo",
        "title": "The Casual The Shakedown"
      },
      {
        "img": "https://i.ytimg.com/vi/I9w4HAyrNkc/mqdefault.jpg",
        "url": "https://www.youtube.com/watch?v=I9w4HAyrNkc",
        "title": "The Casual presents: The Shakedown Promo Spot"
      }
    ]
  },
  "cr-17": {
    "handle": "@wisdm",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/MSIzDp-_EGk/mqdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=MSIzDp-_EGk",
    "sourceTitle": "You guys are driving me mad #trending #tiktok #style",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/MSIzDp-_EGk/mqdefault.jpg",
        "url": "https://www.youtube.com/watch?v=MSIzDp-_EGk",
        "title": "You guys are driving me mad #trending #tiktok #style"
      }
    ]
  },
  "cr-23": {
    "handle": "@gallucks",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/Zs-24RBsfb8/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=Zs-24RBsfb8",
    "sourceTitle": "london life as a 34 yo fashion influencer",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/Zs-24RBsfb8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=Zs-24RBsfb8",
        "title": "london life as a 34 yo fashion influencer"
      },
      {
        "img": "https://i.ytimg.com/vi/cmBpuoJWcUg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=cmBpuoJWcUg",
        "title": "autumn in london | balenciaga bel-air bag, la bola negra and gucci sunglasses"
      },
      {
        "img": "https://i.ytimg.com/vi/6lBNIQSOoqc/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=6lBNIQSOoqc",
        "title": "london life as a 34 year old fashion influencer"
      },
      {
        "img": "https://i.ytimg.com/vi/b-VrDvIQseA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=b-VrDvIQseA",
        "title": "TOMORROWLAND WINTER VLOG"
      },
      {
        "img": "https://i.ytimg.com/vi/oC5TcyJYkpM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=oC5TcyJYkpM",
        "title": "manchester for the holidays"
      }
    ]
  },
  "cr-18": {
    "handle": "@brandonbalfour",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/HrS2aro2PCY/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=HrS2aro2PCY",
    "sourceTitle": "5 Perfect Gifts For A Fashion Guy!",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/HrS2aro2PCY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=HrS2aro2PCY",
        "title": "5 Perfect Gifts For A Fashion Guy!"
      },
      {
        "img": "https://i.ytimg.com/vi/AO3f_PjuDEU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=AO3f_PjuDEU",
        "title": "How to Become Interesting in 2027!"
      },
      {
        "img": "https://i.ytimg.com/vi/U_n6nnWc2UI/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=U_n6nnWc2UI",
        "title": "How to Dress For Christmas Dinner (Properly)"
      },
      {
        "img": "https://i.ytimg.com/vi/IPUZuTxLA4c/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=IPUZuTxLA4c",
        "title": "The First Step to Building Wealth ft. Monarch Money"
      },
      {
        "img": "https://i.ytimg.com/vi/ogpMx1oROHg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=ogpMx1oROHg",
        "title": "5 Gifts For The Guy Who has Everything!"
      }
    ]
  },
  "cr-89": {
    "handle": "TeachingMensFashion (Jose)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/7jN9_M1MzGY/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=7jN9_M1MzGY",
    "sourceTitle": "I Learned 7 Grown Man Habits Too Late (And Nobody Wants You to Know Them)",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/7jN9_M1MzGY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=7jN9_M1MzGY",
        "title": "I Learned 7 Grown Man Habits Too Late (And Nobody Wants You to Know Them)"
      },
      {
        "img": "https://i.ytimg.com/vi/ruAYxeR3hZY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=ruAYxeR3hZY",
        "title": "I Bet Nobody Has Ever Explained Why Dressing Well Beats Everything"
      },
      {
        "img": "https://i.ytimg.com/vi/OAx72oegYxI/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=OAx72oegYxI",
        "title": "The Science Behind Why Women Lose Interest"
      },
      {
        "img": "https://i.ytimg.com/vi/yVRuDRrvYd4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=yVRuDRrvYd4",
        "title": "How to lose belly AND build muscle (at the same time)"
      },
      {
        "img": "https://i.ytimg.com/vi/9ANbmVF6bec/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=9ANbmVF6bec",
        "title": "Why most guys dress bad"
      }
    ]
  },
  "cr-30": {
    "handle": "@edgyalbert",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/RHjhnVEJuo8/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=RHjhnVEJuo8",
    "sourceTitle": "How to Build a Wardrobe That Travels",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/RHjhnVEJuo8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=RHjhnVEJuo8",
        "title": "How to Build a Wardrobe That Travels"
      },
      {
        "img": "https://i.ytimg.com/vi/drVYaCj7YaU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=drVYaCj7YaU",
        "title": "The FORGOTTEN clothing item from a motorcyclist’s wardrobe"
      },
      {
        "img": "https://i.ytimg.com/vi/NgAWxsk88cM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=NgAWxsk88cM",
        "title": "Flight Jacket Roundup"
      },
      {
        "img": "https://i.ytimg.com/vi/KcEdLzsqov4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=KcEdLzsqov4",
        "title": "Get Vintage Jeans THAT FIT EVERY TIME"
      },
      {
        "img": "https://i.ytimg.com/vi/DhBtb87ts_E/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=DhBtb87ts_E",
        "title": "Three cities, one HEATTECH Cashmere base layer @UNIQLOUSA #UniqloPartner #UNIQLO"
      }
    ]
  },
  "cr-100": {
    "handle": "Lydia Tomlinson (@lydiatomlinson)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/caq5iLD6zes/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=caq5iLD6zes",
    "sourceTitle": "My Most Worn Autumn/Winter Pieces 2026 | What I Actually Wear on Repeat",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/caq5iLD6zes/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=caq5iLD6zes",
        "title": "My Most Worn Autumn/Winter Pieces 2026 | What I Actually Wear on Repeat"
      },
      {
        "img": "https://i.ytimg.com/vi/os2nc-lJTQ8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=os2nc-lJTQ8",
        "title": "WHAT TO WEAR OVER CHRISTMAS | Outfits for Christmas Day, NYE, winter walks, theatre"
      },
      {
        "img": "https://i.ytimg.com/vi/8mOp8hyCAC4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=8mOp8hyCAC4",
        "title": "Why your outfits aren’t working 🚫❌ the Goldilocks effect!"
      },
      {
        "img": "https://i.ytimg.com/vi/fqE8IXWuiVY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=fqE8IXWuiVY",
        "title": "Why I’d NEVER Wear This for Christmas Day ❌🚫 (& what I would!!!)"
      },
      {
        "img": "https://i.ytimg.com/vi/IA-5nR0clCM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=IA-5nR0clCM",
        "title": "Winter Outfit Ideas | How to Stay Warm but Stylish"
      }
    ]
  },
  "cr-87": {
    "handle": "DevonOnDeck (@devonondeck)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/t04WkMl3qIU/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=t04WkMl3qIU",
    "sourceTitle": "First Time In Canada 🇨🇦+ 48 Hour Adventure⏱ | LifeOnDeck",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/t04WkMl3qIU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=t04WkMl3qIU",
        "title": "First Time In Canada 🇨🇦+ 48 Hour Adventure⏱ | LifeOnDeck"
      },
      {
        "img": "https://i.ytimg.com/vi/_HDZHTxPyFg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=_HDZHTxPyFg",
        "title": "Dallas for The Holidays🎄+ @DevanOnDeck Meet Up 🙌🏾| LifeOnDeck"
      },
      {
        "img": "https://i.ytimg.com/vi/SpZS5dqqDMs/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=SpZS5dqqDMs",
        "title": "Beautycon LA with Mom💄💕+ Best Chicken in Town 🔥🐓| LifeOnDeck"
      },
      {
        "img": "https://i.ytimg.com/vi/2SRDbbFQOhU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=2SRDbbFQOhU",
        "title": "Road Trip 🚘 + Joshua Tree Staycation  🌵 | LifeOnDeck"
      },
      {
        "img": "https://i.ytimg.com/vi/_SPgxECLejk/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=_SPgxECLejk",
        "title": "Drinking On The Job 🍷 + Devan Speaks in Huntington Beach 🌊 | LifeOnDeck"
      }
    ]
  },
  "cr-28": {
    "handle": "@flywithjohnnythai",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/WadpLYW0MqY/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=WadpLYW0MqY",
    "sourceTitle": "The Tj Maxx For Hiking Gear 👀 ($100 outfit challenge)",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/WadpLYW0MqY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=WadpLYW0MqY",
        "title": "The Tj Maxx For Hiking Gear 👀 ($100 outfit challenge)"
      },
      {
        "img": "https://i.ytimg.com/vi/fCV-6mG8dqM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=fCV-6mG8dqM",
        "title": "How I Edit Night-time Fit Pics 🤝"
      },
      {
        "img": "https://i.ytimg.com/vi/OjF2y5N-FZA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=OjF2y5N-FZA",
        "title": "The BIZARRE Fashion Chains of GTA"
      },
      {
        "img": "https://i.ytimg.com/vi/4ik00iGXYpU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=4ik00iGXYpU",
        "title": "I Tried Korea's Most Popular Fashion Chains"
      },
      {
        "img": "https://i.ytimg.com/vi/WUyFycoOOkA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=WUyFycoOOkA",
        "title": "Wifey Chooses The Best Fit (Autumn Edition 🍁)"
      }
    ]
  },
  "cr-88": {
    "handle": "The Modest Man (Brock McGoff)",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/qZHC_jaf1EY/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=qZHC_jaf1EY",
    "sourceTitle": "Country but make it pop punk (\"I Had Some Help\" drum cover, part 2_",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/qZHC_jaf1EY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=qZHC_jaf1EY",
        "title": "Country but make it pop punk (\"I Had Some Help\" drum cover, part 2_"
      },
      {
        "img": "https://i.ytimg.com/vi/Y4PLBF6FOxI/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=Y4PLBF6FOxI",
        "title": "Country but make it pop punk (\"I Had Some Help\" drum cover)"
      },
      {
        "img": "https://i.ytimg.com/vi/vNoKmXKhPpY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=vNoKmXKhPpY",
        "title": "\"I Had Some Help\" but with pop punk drumming"
      },
      {
        "img": "https://i.ytimg.com/vi/7vXG7ojW0e0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=7vXG7ojW0e0",
        "title": "If Post Malone hired Travis Barker"
      },
      {
        "img": "https://i.ytimg.com/vi/6VYXH0bKK-k/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=6VYXH0bKK-k",
        "title": "If Post Malone hired Travis Barker (\"I Had Some Help\" drum cover)"
      }
    ]
  },
  "cr-5": {
    "handle": "@calvinshelwell",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/DZ8wmG2jK2c/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=DZ8wmG2jK2c",
    "sourceTitle": "Summer days on repeat",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/DZ8wmG2jK2c/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=DZ8wmG2jK2c",
        "title": "Summer days on repeat"
      },
      {
        "img": "https://i.ytimg.com/vi/YxMPTK2cFWQ/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=YxMPTK2cFWQ",
        "title": "today’s fit in tokyo"
      },
      {
        "img": "https://i.ytimg.com/vi/07F3Nx4SYGc/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=07F3Nx4SYGc",
        "title": "this pairing hits"
      },
      {
        "img": "https://i.ytimg.com/vi/6WquKE_0HT0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=6WquKE_0HT0",
        "title": "these change everything"
      },
      {
        "img": "https://i.ytimg.com/vi/r8kf_xzxiBk/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=r8kf_xzxiBk",
        "title": "the recipe"
      }
    ]
  },
  "cr-112": {
    "handle": "@hannah.elise",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/NDDU3i777us/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=NDDU3i777us",
    "sourceTitle": "an *only slightly chaotic* pre-Christmas vlog: errands, baking, packing, & traveling 🎅🏼✈️🦌",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/NDDU3i777us/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=NDDU3i777us",
        "title": "an *only slightly chaotic* pre-Christmas vlog: errands, baking, packing, & traveling 🎅🏼✈️🦌"
      },
      {
        "img": "https://i.ytimg.com/vi/rXqgDibbuO8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=rXqgDibbuO8",
        "title": "locking TF in for Christmas. (last-minute shopping, what I'm gifting, and some DIYs)"
      },
      {
        "img": "https://i.ytimg.com/vi/UClK_ysEOcw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=UClK_ysEOcw",
        "title": "December week in my life: extreme holiday cheer edition ✨🎄🧑🏻‍🎄"
      },
      {
        "img": "https://i.ytimg.com/vi/YcQfbMD09VA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=YcQfbMD09VA",
        "title": "DECORATING MY APARTMENT FOR CHRISTMAS 2026 🎄🎀❄️"
      },
      {
        "img": "https://i.ytimg.com/vi/pUuqUCt57Tw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=pUuqUCt57Tw",
        "title": "WEEK IN MY LIFE: days in NYC and at home, Thanksgiving, Black Friday & more"
      }
    ]
  },
  "cr-40": {
    "handle": "@ali.gordon",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/3CpaTMWrJ5A/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=3CpaTMWrJ5A",
    "sourceTitle": "What do you wear for a Royal Carol Concert? | Lydia Millen",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/3CpaTMWrJ5A/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=3CpaTMWrJ5A",
        "title": "What do you wear for a Royal Carol Concert? | Lydia Millen"
      },
      {
        "img": "https://i.ytimg.com/vi/85YfyShxssU/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=85YfyShxssU",
        "title": "VLOG IN A MINUTE | Lydia Millen"
      },
      {
        "img": "https://i.ytimg.com/vi/aQRCL_BbSGI/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=aQRCL_BbSGI",
        "title": "Home Tour of my 200yr Old Coastal Cottage - The Bedroom | Lydia Millen"
      },
      {
        "img": "https://i.ytimg.com/vi/lOAOZHvlKEQ/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=lOAOZHvlKEQ",
        "title": "Home Tour of my 200yr Old Coastal Cottage - The Living Room | Lydia Millen"
      },
      {
        "img": "https://i.ytimg.com/vi/YUl8pImwDuQ/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=YUl8pImwDuQ",
        "title": "It Really Is The End | Lydia Millen"
      }
    ]
  },
  "cr-19": {
    "handle": "@owen.hyatt",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/G8DsqpOf4Rw/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=G8DsqpOf4Rw",
    "sourceTitle": "evil leather jackets i made",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/G8DsqpOf4Rw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=G8DsqpOf4Rw",
        "title": "evil leather jackets i made"
      },
      {
        "img": "https://i.ytimg.com/vi/omyl0J4ES0U/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=omyl0J4ES0U",
        "title": "the unholy grail of leather pants"
      },
      {
        "img": "https://i.ytimg.com/vi/ci-cFuWk3e0/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=ci-cFuWk3e0",
        "title": "END GAME GRAILS"
      },
      {
        "img": "https://i.ytimg.com/vi/pskhyboza6Y/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=pskhyboza6Y",
        "title": "four stolen graphic tees"
      },
      {
        "img": "https://i.ytimg.com/vi/TogzqQKVN98/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=TogzqQKVN98",
        "title": "bury me in these jeans"
      }
    ]
  },
  "cr-39": {
    "handle": "@jaadiee",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/6irg1YcY7io/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=6irg1YcY7io",
    "sourceTitle": "GRWM for a Winter Walk @timberland",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/6irg1YcY7io/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=6irg1YcY7io",
        "title": "GRWM for a Winter Walk @timberland"
      },
      {
        "img": "https://i.ytimg.com/vi/UE4Dxu2eet4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=UE4Dxu2eet4",
        "title": "So good⚡️⚡️ #gramps #unboxing #fashion #trend #heat #viral #pikachu #pokemon #collection"
      },
      {
        "img": "https://i.ytimg.com/vi/dpse5fu83tM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=dpse5fu83tM",
        "title": "Fire⚡️⚡️ #gramps #unboxing #fashion #trend #heat #viral #pikachu #pokemon #collection"
      },
      {
        "img": "https://i.ytimg.com/vi/et8C45DRPEY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=et8C45DRPEY",
        "title": "Never🔥🔥 #gramps #fashion #style #outfit #hype #trend #age #grandpa"
      },
      {
        "img": "https://i.ytimg.com/vi/qzbY701tmDo/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=qzbY701tmDo",
        "title": "Age is just a number🔥👴🏻 #gramps #fashion #viral #style #trend #hype #pink"
      }
    ]
  },
  "cr-27": {
    "handle": "@rowanrow",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/ylUPl7L4eSM/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=ylUPl7L4eSM",
    "sourceTitle": "45 MIN HYROX Style Workout | Full Body | No Equipment | Rowan Row",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/ylUPl7L4eSM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=ylUPl7L4eSM",
        "title": "45 MIN HYROX Style Workout | Full Body | No Equipment | Rowan Row"
      },
      {
        "img": "https://i.ytimg.com/vi/tcyaQ-DnIW8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=tcyaQ-DnIW8",
        "title": "30 MIN Military Calisthenics Workout | Full Body | No Equipment | Rowan Row"
      },
      {
        "img": "https://i.ytimg.com/vi/BKpf1Cb-FzM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=BKpf1Cb-FzM",
        "title": "20 MIN Military Calisthenics UPPER BODY Workout | No Equipment | Rowan Row"
      },
      {
        "img": "https://i.ytimg.com/vi/xiXPJXqVt_k/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=xiXPJXqVt_k",
        "title": "10 MIN EVERYDAY ABS | No Rest, No Equipment | Rowan Row"
      },
      {
        "img": "https://i.ytimg.com/vi/aokTqV6tMmg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=aokTqV6tMmg",
        "title": "15 MIN Military Calisthenics Workout | Full Body | No Equipment | Rowan Row"
      }
    ]
  },
  "cr-20": {
    "handle": "@noahaltink",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/zIeC_RwRm2k/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=zIeC_RwRm2k",
    "sourceTitle": "How to crop your jacket to the perfect length 🤯 Would you try this? #styling #style",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/zIeC_RwRm2k/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=zIeC_RwRm2k",
        "title": "How to crop your jacket to the perfect length 🤯 Would you try this? #styling #style"
      },
      {
        "img": "https://i.ytimg.com/vi/jdw_Tdf91RI/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=jdw_Tdf91RI",
        "title": "Do you like the layered (styled) look? 🤯 YES or NO? 🫡#styling #style #fashion"
      },
      {
        "img": "https://i.ytimg.com/vi/wdWGd9NFbsE/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=wdWGd9NFbsE",
        "title": "How to tuck-in your shirt (VIRAL) 🤯 Would you try this one? 🫡#styling #style #menswear"
      },
      {
        "img": "https://i.ytimg.com/vi/MZQ2xhjd_Xc/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=MZQ2xhjd_Xc",
        "title": "Wearing or styling? Would you wear this outfit? 🫡 Easy outfit inspo for Men | #styling #fashion"
      },
      {
        "img": "https://i.ytimg.com/vi/NUlnRd3ja1M/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=NUlnRd3ja1M",
        "title": "How to dress up when it’s colder 🥶 Would you wear this outfit? Like = YES 🫡#styling #fashion #men"
      }
    ]
  },
  "cr-34": {
    "handle": "@edwardzo",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/f-Vikcl6mbM/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=f-Vikcl6mbM",
    "sourceTitle": "No one can resist this 😳 #beauty  #makeup #shorts",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/f-Vikcl6mbM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=f-Vikcl6mbM",
        "title": "No one can resist this 😳 #beauty  #makeup #shorts"
      },
      {
        "img": "https://i.ytimg.com/vi/vf6W_H5tuzw/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=vf6W_H5tuzw",
        "title": "YSL made a Korean Inspired Foundation?!😳 @YSLBeautyOfficial @Sephora #yslcushion #yslbeautypartner"
      },
      {
        "img": "https://i.ytimg.com/vi/su0NqZCpO5Q/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=su0NqZCpO5Q",
        "title": "Korean skincare is the future! 😳🇰🇷 #koreanskincare #beautyofjoseon #skincare"
      },
      {
        "img": "https://i.ytimg.com/vi/ScR7liF_YvY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=ScR7liF_YvY",
        "title": "Dating myself in Korea 😍🇰🇷"
      },
      {
        "img": "https://i.ytimg.com/vi/RwJDXw8lzbQ/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=RwJDXw8lzbQ",
        "title": "This VIRAL Korean “Water Bank” Aqua Facial is UNREAL 🇰🇷😳 #koreanskincare #laneige LaneigePartner"
      }
    ]
  },
  "cr-29": {
    "handle": "@blakescott",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/gA2TAEfHtxA/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=gA2TAEfHtxA",
    "sourceTitle": "Blake Scott Live Stream",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/gA2TAEfHtxA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=gA2TAEfHtxA",
        "title": "Blake Scott Live Stream"
      },
      {
        "img": "https://i.ytimg.com/vi/soSCtG6WUqE/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=soSCtG6WUqE",
        "title": "2018-10-19, Eric Brown Warming up with Cube"
      },
      {
        "img": "https://i.ytimg.com/vi/OQmYtl7CnII/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=OQmYtl7CnII",
        "title": "2018-10-18, Dark Harbor, Voodoo Sound Company"
      },
      {
        "img": "https://i.ytimg.com/vi/tAy6OJzfUWM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=tAy6OJzfUWM",
        "title": "2018-10-14, Dark Harbor, Voodoo Sound Company"
      },
      {
        "img": "https://i.ytimg.com/vi/9_4ZbKBQloY/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=9_4ZbKBQloY",
        "title": "Acro Calibrations, Catherine's Wheel & Swimming Mermaid, April 8, 2018"
      }
    ]
  },
  "cr-26": {
    "handle": "@alexcosta",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/2YuJjfQl768/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=2YuJjfQl768",
    "sourceTitle": "The Only 10 Winter Pieces You Need",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/2YuJjfQl768/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=2YuJjfQl768",
        "title": "The Only 10 Winter Pieces You Need"
      },
      {
        "img": "https://i.ytimg.com/vi/xRNZjr1q5uA/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=xRNZjr1q5uA",
        "title": "What to wear to a meeting (business pitch)"
      },
      {
        "img": "https://i.ytimg.com/vi/yOJSBCqXpvo/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=yOJSBCqXpvo",
        "title": "my fall fashion essentials"
      },
      {
        "img": "https://i.ytimg.com/vi/RWNVhY4Gaxg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=RWNVhY4Gaxg",
        "title": "I tried my fiancée's skincare routine"
      },
      {
        "img": "https://i.ytimg.com/vi/CPBgVPKDlk8/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=CPBgVPKDlk8",
        "title": "When to use/not use shampoo on your hair"
      }
    ]
  },
  "cr-9": {
    "handle": "@steviesalle",
    "platform": "YouTube",
    "img": "https://i.ytimg.com/vi/wsEKr0eG2jM/maxresdefault.jpg",
    "sourceUrl": "https://www.youtube.com/watch?v=wsEKr0eG2jM",
    "sourceTitle": "Winter outfit inspo! #winterfashion #style #mensfashion #outfit",
    "gallery": [
      {
        "img": "https://i.ytimg.com/vi/wsEKr0eG2jM/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=wsEKr0eG2jM",
        "title": "Winter outfit inspo! #winterfashion #style #mensfashion #outfit"
      },
      {
        "img": "https://i.ytimg.com/vi/tcts4Afo6Zg/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=tcts4Afo6Zg",
        "title": "ft. fall outfit inspo --- ps: winter fits loading #mensfashion #style #outfitideas"
      },
      {
        "img": "https://i.ytimg.com/vi/wh5dEILjj3s/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=wh5dEILjj3s",
        "title": "Winter essentials ft. shoes! 🥾 #mensfashion #style #menswear #winterfashion"
      },
      {
        "img": "https://i.ytimg.com/vi/u9HRnIdVyY4/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=u9HRnIdVyY4",
        "title": "Top Five Fall / Winter Jackets! 🌨️ #mensfashion #style #mesnwear #fashionessentials"
      },
      {
        "img": "https://i.ytimg.com/vi/5_yyowstD1w/maxresdefault.jpg",
        "url": "https://www.youtube.com/watch?v=5_yyowstD1w",
        "title": "#AD | Four hats, two outfits. Shop New Era’s holiday sale! #NewEraCap #Shorts ​⁠@newera"
      }
    ]
  }
};

  window.KURO_CREATOR_ORIGINALS = ORIGINALS;

  const creators = window.KURO_CREATORS || [];
  const looks = window.KURO_EDITORIAL_LOOKS || [];
  const byLookId = {};
  looks.forEach((lk) => { byLookId[lk.id] = lk; });

  // Build handle lookup for matching Curated Outfits to their creator's real original gallery
  const handleEntries = [];

  creators.forEach((c) => {
    const orig = ORIGINALS[c.id];
    if (!orig) return;
    c.storeRecreatedImg = c.image;
    c.originalImage = orig.img;
    c.originalPostUrl = orig.sourceUrl;
    c.originalPostTitle = orig.sourceTitle;
    c.originalGallery = orig.gallery || [];
    c.isOriginalCreatorPhoto = true;
    c.image = orig.img;

    const baseKey = (c.handle || "").split("(")[0].trim().toLowerCase();
    const atMatch = (c.handle || "").match(/@[a-z0-9._-]+/i);
    const keys = [baseKey];
    if (atMatch) keys.push(atMatch[0].toLowerCase());
    handleEntries.push({ creatorId: c.id, lookId: c.lookId, keys: [...new Set(keys.filter((k) => k.length >= 3))], orig });

    // Patch creator's primary linked look
    if (c.lookId && byLookId[c.lookId]) {
      const lk = byLookId[c.lookId];
      const firstGal = (orig.gallery && orig.gallery[0]) || null;
      if (!lk.creatorHandle) lk.creatorHandle = c.handle;
      if (!lk.storeRecreatedImg) lk.storeRecreatedImg = lk.image;
      lk.image = orig.img;
      lk.originalPostImg = orig.img;
      lk.originalPostUrl = orig.sourceUrl;
      lk.originalPostTitle = (firstGal && firstGal.title) || orig.sourceTitle;
      if (firstGal && firstGal.lookTitle) lk.title = firstGal.lookTitle;
      if (firstGal && Array.isArray(firstGal.palette)) lk.palette = firstGal.palette;
      if (firstGal && Array.isArray(firstGal.exactOriginalPieces)) {
        lk.exactOriginalPieces = firstGal.exactOriginalPieces;
      }
      lk.isOriginalCreatorPhoto = true;
    }
  });

  // Patch matching Curated Outfits for every creator who has verified original creator photos
  const creatorUseIdx = {};
  looks.forEach((lk) => {
    if (lk.isOriginalCreatorPhoto) return;
    const hay = ((lk.creatorHandle || "") + " " + (lk.title || "")).toLowerCase();
    for (const he of handleEntries) {
      if (!he.keys.some((k) => hay.includes(k))) continue;
      const gal = he.orig.gallery || [];
      if (!gal.length) break;
      // Start at index 1 if gallery[0] was already used on creator's primary lookId
      const startAt = (he.lookId && byLookId[he.lookId] && gal.length > 1) ? 1 : 0;
      const idx = creatorUseIdx[he.creatorId] !== undefined ? creatorUseIdx[he.creatorId] : startAt;
      // For single-photo IG/TikTok creators (like @leehk.k or @sg.gen), only apply to matching specific look
      // so we never repeat the same single photo on 12 unrelated fits!
      if (gal.length === 1) {
        if (he.creatorId === "cr-1" && /henley|ribbed raglan/i.test(lk.title || "")) {
          if (!lk.storeRecreatedImg) lk.storeRecreatedImg = lk.image;
          lk.image = gal[0].img;
          lk.originalPostImg = gal[0].img;
          lk.originalPostUrl = gal[0].url;
          lk.originalPostTitle = gal[0].title;
          lk.isOriginalCreatorPhoto = true;
        } else if (he.creatorId === "cr-2" && /moss|cable-knit|pinstripe/i.test(lk.title || "")) {
          if (!lk.storeRecreatedImg) lk.storeRecreatedImg = lk.image;
          lk.image = gal[0].img;
          lk.originalPostImg = gal[0].img;
          lk.originalPostUrl = gal[0].url;
          lk.originalPostTitle = gal[0].title;
          lk.isOriginalCreatorPhoto = true;
        }
        break;
      }
      // For multi-photo creators (X @tugusecond with 4 boards, YouTube creators with 4-5 videos),
      // assign each distinct real photo ONCE so there are zero duplicate images in the grid!
      if (idx < gal.length) {
        const pick = gal[idx];
        creatorUseIdx[he.creatorId] = idx + 1;
        if (!lk.storeRecreatedImg) lk.storeRecreatedImg = lk.image;
        lk.image = pick.img;
        lk.originalPostImg = pick.img;
        lk.originalPostUrl = pick.url;
        lk.originalPostTitle = pick.title;
        if (pick.lookTitle) lk.title = pick.lookTitle;
        if (Array.isArray(pick.palette)) lk.palette = pick.palette;
        if (Array.isArray(pick.exactOriginalPieces)) {
          lk.exactOriginalPieces = pick.exactOriginalPieces;
        }
        lk.isOriginalCreatorPhoto = true;
      }
      break;
    }
  });
})();
