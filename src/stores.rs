use serde_json::{json, Value};
use std::collections::HashSet;
use std::process::Command;

#[cfg(windows)]
fn no_window(cmd: &mut Command) -> &mut Command {
    use std::os::windows::process::CommandExt;
    cmd.creation_flags(0x08000000)
}

#[cfg(not(windows))]
fn no_window(cmd: &mut Command) -> &mut Command {
    cmd
}

fn curl_get_text(url: &str, timeout_secs: u32) -> Option<String> {
    let mut cmd = Command::new("curl");
    cmd.args([
        "-sS",
        "-L",
        "--ssl-no-revoke",
        "--max-time",
        &timeout_secs.to_string(),
        "--connect-timeout",
        "6",
        "-H",
        "User-Agent: KuroFashion/1.0 (Personal Outfit Matcher)",
        "-H",
        "Accept: application/json,text/html,*/*;q=0.8",
        url,
    ]);
    no_window(&mut cmd);
    let out = cmd.output().ok()?;
    if !out.status.success() {
        return None;
    }
    String::from_utf8(out.stdout).ok()
}

pub fn fetch_image_data_url(url: &str) -> Result<String, String> {
    let u = url.trim();
    const ALLOWED_PREFIXES: &[&str] = &[
        "https://image.uniqlo.com/",
        "https://image.hm.com/",
        "https://lp2.hm.com/",
        "https://lp.cos.com/",
        "https://image.cos.com/",
        "https://lp.arket.com/",
        "https://image.arket.com/",
        "https://lp.weekday.com/",
        "https://image.weekday.com/",
        "https://static.zara.net/",
        "https://st.mngbcn.com/",
        "https://images.unsplash.com/",
        "https://images.pexels.com/",
        "https://pbs.twimg.com/",
        "https://ton.twimg.com/",
        "https://i.ytimg.com/",
        "https://img.youtube.com/",
        "https://p16-sign",
        "https://p19-sign",
        "https://p77-sign",
    ];
    if !ALLOWED_PREFIXES.iter().any(|p| u.starts_with(p)) {
        return Err("Unsupported image host.".to_string());
    }
    let mut cmd = Command::new("curl");
    cmd.args([
        "-sS",
        "-L",
        "--ssl-no-revoke",
        "--max-time",
        "12",
        "-H",
        "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
        u,
    ]);
    no_window(&mut cmd);
    let out = cmd.output().map_err(|e| format!("Failed to fetch image: {e}"))?;
    if !out.status.success() || out.stdout.len() < 512 {
        return Err("Could not download garment image.".to_string());
    }
    let mime = if out.stdout.starts_with(b"\x89PNG") {
        "image/png"
    } else if out.stdout.starts_with(b"RIFF") {
        "image/webp"
    } else {
        "image/jpeg"
    };
    let b64 = crate::vton::base64_encode(&out.stdout);
    Ok(format!("data:{mime};base64,{b64}"))
}

fn curl_post_text(url: &str, body: &str, timeout_secs: u32) -> Option<String> {
    let mut cmd = Command::new("curl");
    cmd.args([
        "-sS",
        "-L",
        "--ssl-no-revoke",
        "--max-time",
        &timeout_secs.to_string(),
        "--connect-timeout",
        "6",
        "-H",
        "User-Agent: KuroFashion/1.0 (Personal Outfit Matcher)",
        "-H",
        "Content-Type: application/x-www-form-urlencoded",
        "--data-raw",
        body,
        url,
    ]);
    no_window(&mut cmd);
    let out = cmd.output().ok()?;
    if !out.status.success() {
        return None;
    }
    String::from_utf8(out.stdout).ok()
}

fn url_encode_simple(s: &str) -> String {
    let mut out = String::with_capacity(s.len() * 2);
    for b in s.bytes() {
        if b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~') {
            out.push(b as char);
        } else if b == b' ' {
            out.push('+');
        } else {
            out.push_str(&format!("%{:02X}", b));
        }
    }
    out
}

fn haversine_km(lat1: f64, lon1: f64, lat2: f64, lon2: f64) -> f64 {
    let r = 6371.0;
    let dlat = (lat2 - lat1).to_radians();
    let dlon = (lon2 - lon1).to_radians();
    let a = (dlat / 2.0).sin().powi(2)
        + lat1.to_radians().cos() * lat2.to_radians().cos() * (dlon / 2.0).sin().powi(2);
    2.0 * r * a.sqrt().atan2((1.0 - a).sqrt())
}

pub fn classify_fashion_shop(name: &str, shop_tag: &str, second_hand_tag: &str) -> (&'static str, bool) {
    let n = name.to_lowercase();
    let tag = shop_tag.to_lowercase();
    let sh = second_hand_tag.to_lowercase();

    const THRIFT_KEYS: &[&str] = &[
        "kringloop",
        "thrift",
        "vintage",
        "second hand",
        "secondhand",
        "tweedehands",
        "episode",
        "kiloshop",
        "kilo shop",
        "kilo store",
        "rataplan",
        "leger des heils",
        "reshare",
        "het goed",
        "marbles",
        "zipper",
        "appel & ei",
        "charity",
        "oxfam",
        "goodwill",
        "salvation army",
        "value village",
        "humana",
        "bis!",
        "mood indigo",
        "rumors",
        "bij ons vintage",
        "laura dolls",
    ];
    if tag == "second_hand"
        || tag == "charity"
        || sh == "yes"
        || sh == "only"
        || THRIFT_KEYS.iter().any(|k| n.contains(k))
    {
        return ("Thrift & Vintage", true);
    }

    const HIGH_STREET_KEYS: &[&str] = &[
        "uniqlo",
        "h&m",
        "zara",
        "c&a",
        "levi",
        "cos",
        "arket",
        "weekday",
        "massimo dutti",
        "pull&bear",
        "pull & bear",
        "bershka",
        "stradivarius",
        "mango",
        "we fashion",
        "scotch & soda",
        "scotch and soda",
        "suitsupply",
        "bijenkorf",
        "primark",
        "s.oliver",
        "jack & jones",
        "jack&jones",
        "selected",
        "the sting",
        "costes",
        "america today",
        "carhartt",
        "patta",
        "stussy",
        "stüssy",
        "acne studios",
        "a.p.c",
        "samsoe",
        "samsøe",
        "nudie jeans",
        "sandro",
        "dr. martens",
        "vans",
        "converse",
        "urban outfitters",
        "jd sports",
        "foot locker",
        "snipes",
        "nike",
        "adidas",
        "new balance",
        "lululemon",
        "gymshark",
        "under armour",
        "tk maxx",
        "peek & cloppenburg",
        "g-star",
        "diesel",
        "tommy hilfiger",
        "calvin klein",
        "ralph lauren",
        "lacoste",
        "hugo boss",
        "abercrombie",
        "hollister",
        "oysho",
        "monki",
    ];
    if HIGH_STREET_KEYS.iter().any(|k| n.contains(k)) {
        return ("High-Street", false);
    }

    if tag == "mall" {
        return ("Shopping Mall", false);
    }

    if tag == "shoes"
        || tag == "watches"
        || tag == "jewelry"
        || tag == "jewellery"
        || tag == "bag"
        || tag == "bags"
        || tag == "accessories"
        || tag == "fashion_accessories"
        || n.contains("shoe")
        || n.contains("schoen")
    {
        return ("Footwear & Acc.", false);
    }

    ("Menswear & Boutique", false)
}

pub fn brand_key_for_name(name: &str, is_thrift: bool) -> &'static str {
    let n = name.to_lowercase();
    if n.contains("uniqlo") { return "uniqlo"; }
    if n.contains("h&m") { return "hm"; }
    if n.contains("zara") { return "zara"; }
    if n.contains("bershka") { return "bershka"; }
    if n.contains("pull&bear") || n.contains("pull & bear") { return "pullandbear"; }
    if n.contains("stradivarius") { return "stradivarius"; }
    if n.contains("c&a") { return "ca"; }
    if n.contains("levi") { return "levis"; }
    if n == "cos" || n.starts_with("cos ") || n.ends_with(" cos") || n.contains(" cos ") { return "cos"; }
    if n.contains("arket") { return "arket"; }
    if n.contains("weekday") { return "weekday"; }
    if n.contains("massimo dutti") { return "massimodutti"; }
    if n.contains("mango") { return "mango"; }
    if n.contains("scotch") && n.contains("soda") { return "scotch"; }
    if n.contains("suitsupply") { return "suitsupply"; }
    if n.contains("bijenkorf") { return "bijenkorf"; }
    if n.contains("carhartt") { return "carhartt"; }
    if n.contains("patta") { return "patta"; }
    if n.contains("stussy") || n.contains("stüssy") { return "stussy"; }
    if n.contains("acne") { return "acne"; }
    if n.contains("a.p.c") { return "apc"; }
    if n.contains("samsoe") || n.contains("samsøe") { return "samsoe"; }
    if n.contains("nudie") { return "nudie"; }
    if n.contains("sandro") { return "sandro"; }
    if n.contains("diesel") { return "diesel"; }
    if n.contains("selected") { return "selected"; }
    if n.contains("america today") { return "americatoday"; }
    if n.contains("dr. martens") || n.contains("doc martens") { return "drmartens"; }
    if n.contains("vans") { return "vans"; }
    if n.contains("converse") { return "converse"; }
    if n.contains("lululemon") { return "lululemon"; }
    if n.contains("gymshark") { return "gymshark"; }
    if n.contains("under armour") { return "underarmour"; }
    if n.contains("oysho") { return "oysho"; }
    if n.contains("monki") { return "monki"; }
    if n.contains("urban outfitters") { return "urbanoutfitters"; }
    if n.contains("primark") { return "primark"; }
    if n.contains("jd sports") { return "jdsports"; }
    if n.contains("foot locker") { return "footlocker"; }
    if n.contains("snipes") { return "snipes"; }
    if n.contains("nike") { return "nike"; }
    if n.contains("adidas") { return "adidas"; }
    if n.contains("new balance") { return "newbalance"; }
    if n.contains("g-star") { return "gstar"; }
    if n.contains("ralph lauren") { return "ralphlauren"; }
    if n.contains("tommy hilfiger") { return "tommy"; }
    if n.contains("calvin klein") { return "calvinklein"; }
    if n.contains("lacoste") { return "lacoste"; }
    if n.contains("hugo") || n.contains("boss") { return "boss"; }
    if n.contains("we fashion") || n == "we" || n.starts_with("we ") { return "wefashion"; }
    if n.contains("jack & jones") || n.contains("jack&jones") { return "jackjones"; }
    if n.contains("the sting") { return "thesting"; }
    if n.contains("costes") { return "costes"; }
    if n.contains("tk maxx") { return "tkmaxx"; }
    if n.contains("peek & cloppenburg") { return "pc"; }
    if n.contains("harry rosen") { return "harryrosen"; }
    if n.contains("protocol") { return "protocol"; }
    if n.contains("episode") { return "episode"; }
    if n.contains("rataplan") { return "rataplan"; }
    if n.contains("reshare") { return "reshare"; }
    if n.contains("kiloshop") || n.contains("kilo shop") || n.contains("kilo store") { return "kiloshop"; }
    if n.contains("zipper") { return "zipper"; }
    if n.contains("marbles") { return "marbles"; }
    if n.contains("bij ons") { return "bijons"; }
    if is_thrift { return "thrift"; }
    "boutique"
}

pub fn store_site_for_name(name: &str, country_code: &str) -> &'static str {
    let n = name.to_lowercase();
    if n.contains("uniqlo") {
        return if country_code == "nl" { "https://www.uniqlo.com/nl/en/men" } else { "https://www.uniqlo.com/" };
    }
    if n.contains("h&m") {
        return if country_code == "nl" { "https://www2.hm.com/en_eur/men.html" } else { "https://www2.hm.com/" };
    }
    if n.contains("zara") {
        return if country_code == "nl" { "https://www.zara.com/nl/en/man-mkt534.html" } else { "https://www.zara.com/" };
    }
    if n.contains("bershka") {
        return if country_code == "nl" { "https://www.bershka.com/nl/en/man-c1010193165.html" } else { "https://www.bershka.com/" };
    }
    if n.contains("pull&bear") || n.contains("pull & bear") {
        return if country_code == "nl" { "https://www.pullandbear.com/nl/en/man-n6232" } else { "https://www.pullandbear.com/" };
    }
    if n.contains("stradivarius") {
        return if country_code == "nl" { "https://www.stradivarius.com/nl/en/" } else { "https://www.stradivarius.com/" };
    }
    if n.contains("c&a") {
        return if country_code == "nl" { "https://www.c-and-a.com/eu/en/shop/men" } else { "https://www.c-and-a.com/" };
    }
    if n.contains("levi") {
        return if country_code == "nl" { "https://www.levi.com/NL/en_NL/clothing/men/c/levi_clothing_men" } else { "https://www.levi.com/" };
    }
    if n.contains("harry rosen") { return "https://www.harryrosen.com/"; }
    if n.contains("protocol") { return "https://www.protocolmenswear.com/"; }
    if n == "cos" || n.starts_with("cos ") || n.ends_with(" cos") { return "https://www.cos.com/en_eur/men.html"; }
    if n.contains("arket") { return "https://www.arket.com/en_eur/men.html"; }
    if n.contains("weekday") { return "https://www.weekday.com/en_eur/men.html"; }
    if n.contains("massimo dutti") { return "https://www.massimodutti.com/nl/en/men-n1423"; }
    if n.contains("mango") { return "https://shop.mango.com/nl/en/h/men"; }
    if n.contains("scotch") && n.contains("soda") { return "https://www.scotch-soda.com/"; }
    if n.contains("suitsupply") { return "https://suitsupply.com/en-nl/"; }
    if n.contains("bijenkorf") { return "https://www.debijenkorf.nl/herenmode"; }
    if n.contains("we fashion") || n == "we" { return "https://www.wefashion.com/nl_NL/heren/"; }
    if n.contains("jack & jones") || n.contains("jack&jones") { return "https://www.jackjones.com/nl-nl"; }
    if n.contains("selected") { return "https://www.selected.com/nl-nl/homme"; }
    if n.contains("the sting") { return "https://www.thesting.com/nl-nl/heren"; }
    if n.contains("costes") { return "https://www.costesfashion.com/nl-nl/men"; }
    if n.contains("america today") { return "https://www.america-today.com/nl-nl/heren"; }
    if n.contains("carhartt") { return "https://www.carhartt-wip.com/en/men"; }
    if n.contains("urban outfitters") { return "https://www.urbanoutfitters.com/en-gb/mens-clothing"; }
    if n.contains("primark") { return "https://www.primark.com/nl-nl/c/heren"; }
    if n.contains("jd sports") { return "https://www.jdsports.nl/heren/"; }
    if n.contains("foot locker") { return "https://www.footlocker.nl/en/category/men.html"; }
    if n.contains("snipes") { return "https://www.snipes.nl/c/men"; }
    if n.contains("nike") { return "https://www.nike.com/nl/en/men"; }
    if n.contains("adidas") { return "https://www.adidas.nl/en/men"; }
    if n.contains("new balance") { return "https://www.newbalance.nl/en/men/"; }
    if n.contains("tk maxx") { return "https://www.tkmaxx.nl/"; }
    if n.contains("peek & cloppenburg") { return "https://www.peek-cloppenburg.nl/nl/heren"; }
    if n.contains("g-star") { return "https://www.g-star.com/en_nl/shop/men"; }
    if n.contains("diesel") { return "https://nl.diesel.com/en/man/"; }
    if n.contains("tommy hilfiger") { return "https://nl.tommy.com/men"; }
    if n.contains("calvin klein") { return "https://www.calvinklein.nl/mens"; }
    if n.contains("ralph lauren") { return "https://www.ralphlauren.nl/en/men"; }
    if n.contains("lacoste") { return "https://www.lacoste.com/nl/lacoste/heren/"; }
    if n.contains("hugo") || n.contains("boss") { return "https://www.hugoboss.com/nl/en/men/"; }
    if n.contains("s.oliver") { return "https://www.soliver.nl/heren/"; }
    if n.contains("patta") { return "https://www.patta.nl/"; }
    if n.contains("stussy") || n.contains("stüssy") { return "https://eu.stussy.com/"; }
    if n.contains("acne") { return "https://www.acnestudios.com/eu/en/man/"; }
    if n.contains("a.p.c") { return "https://www.apc.fr/"; }
    if n.contains("samsoe") || n.contains("samsøe") { return "https://www.samsoe.com/en-nl/men"; }
    if n.contains("nudie") { return "https://www.nudiejeans.com/"; }
    if n.contains("sandro") { return "https://eu.sandro-paris.com/en/mens/"; }
    if n.contains("dr. martens") || n.contains("doc martens") { return "https://www.drmartens.com/nl/en_nl/"; }
    if n.contains("vans") { return "https://www.vans.nl/"; }
    if n.contains("converse") { return "https://www.converse.com/nl/en/"; }
    if n.contains("lululemon") { return "https://www.eu.lululemon.com/en-lu/c/mens"; }
    if n.contains("under armour") { return "https://www.underarmour.nl/en-nl/c/mens/"; }
    if n.contains("oysho") { return "https://www.oysho.com/nl/"; }
    if n.contains("monki") { return "https://www.monki.com/en_eur/"; }
    if n.contains("episode") { return "https://episode.eu/"; }
    if n.contains("reshare") { return "https://www.resharestore.nl/"; }
    if n.contains("rataplan") { return "https://rataplan.nl/"; }
    if n.contains("appel & ei") { return "https://appelenei.nl/"; }
    if n.contains("het goed") { return "https://www.hetgoed.nl/"; }
    if n.contains("zipper") { return "https://www.zipper.nl/"; }
    if n.contains("marbles") { return "https://marblesvintage.nl/"; }
    if n.contains("bij ons") { return "https://bijonsvintage.com/"; }
    if n.contains("kiloshop") || n.contains("kilo shop") || n.contains("kilo store") { return "https://kilostore.nl/"; }
    ""
}

/// Verified flagship & cult fashion/streetwear/thrift stores across NL cities so major shops like UNIQLO are NEVER cut off by Overpass limits.
fn verified_nl_flagship_stores() -> &'static [(&'static str, &'static str, f64, f64, &'static str, bool)] {
    &[
        // Amsterdam Centrum / Kalverstraat / Nine Streets / Rokin / Dam / Zeedijk / P.C. Hooftstraat
        ("UNIQLO Kalverstraat", "Kalverstraat 11-17, Amsterdam", 52.3724, 4.8920, "High-Street", false),
        ("UNIQLO Koningsplein", "Koningsplein 1, Amsterdam", 52.3676, 4.8891, "High-Street", false),
        ("H&M Dam Flagship", "Dam 4, Amsterdam", 52.3729, 4.8930, "High-Street", false),
        ("H&M Kalverstraat", "Kalverstraat 125, Amsterdam", 52.3694, 4.8913, "High-Street", false),
        ("Zara Kalverstraat", "Kalverstraat 66-72, Amsterdam", 52.3709, 4.8916, "High-Street", false),
        ("COS Hartenstraat", "Hartenstraat 23, Amsterdam", 52.3718, 4.8861, "High-Street", false),
        ("COS Leidsestraat", "Leidsestraat 20, Amsterdam", 52.3665, 4.8869, "High-Street", false),
        ("ARKET Koningsplein", "Koningsplein 20, Amsterdam", 52.3672, 4.8887, "High-Street", false),
        ("Weekday Rokin", "Rokin 84, Amsterdam", 52.3696, 4.8926, "High-Street", false),
        ("Massimo Dutti Kalverstraat", "Kalverstraat 149, Amsterdam", 52.3688, 4.8907, "High-Street", false),
        ("Massimo Dutti P.C. Hooftstraat", "P.C. Hooftstraat 114, Amsterdam", 52.3596, 4.8789, "High-Street", false),
        ("Bershka Kalverstraat", "Kalverstraat 140, Amsterdam", 52.3691, 4.8911, "High-Street", false),
        ("Pull&Bear Kalverstraat", "Kalverstraat 133, Amsterdam", 52.3693, 4.8911, "High-Street", false),
        ("Stradivarius Kalverstraat", "Kalverstraat 75, Amsterdam", 52.3707, 4.8916, "High-Street", false),
        ("Mango Man Kalverstraat", "Kalverstraat 83, Amsterdam", 52.3704, 4.8915, "High-Street", false),
        ("Levi's Kalverstraat", "Kalverstraat 159, Amsterdam", 52.3685, 4.8904, "High-Street", false),
        ("Levi's Hartenstraat", "Hartenstraat 15, Amsterdam", 52.3717, 4.8865, "High-Street", false),
        ("C&A Damrak", "Damrak 79, Amsterdam", 52.3742, 4.8942, "High-Street", false),
        ("De Bijenkorf Amsterdam", "Dam 1, Amsterdam", 52.3731, 4.8940, "High-Street", false),
        ("Suitsupply Cornelis Schuytstraat", "Cornelis Schuytstraat 29, Amsterdam", 52.3547, 4.8712, "High-Street", false),
        ("Suitsupply Willemsparkweg", "Willemsparkweg 56, Amsterdam", 52.3554, 4.8732, "High-Street", false),
        ("Carhartt WIP Hartenstraat", "Hartenstraat 18, Amsterdam", 52.3716, 4.8863, "High-Street", false),
        ("Patta Zeedijk", "Zeedijk 67, Amsterdam", 52.3745, 4.8998, "High-Street", false),
        ("Stussy Amsterdam", "Zeedijk 22, Amsterdam", 52.3754, 4.9001, "High-Street", false),
        ("Acne Studios Amsterdam", "Oude Spiegelstraat 8, Amsterdam", 52.3697, 4.8872, "High-Street", false),
        ("A.P.C. Amsterdam", "Runstraat 25, Amsterdam", 52.3689, 4.8842, "High-Street", false),
        ("Samsoe Samsoe Wolvenstraat", "Wolvenstraat 28, Amsterdam", 52.3702, 4.8855, "High-Street", false),
        ("Nudie Jeans Repair Shop", "Oude Spiegelstraat 7, Amsterdam", 52.3696, 4.8874, "High-Street", false),
        ("Scotch & Soda Heiligeweg", "Heiligeweg 30, Amsterdam", 52.3679, 4.8899, "High-Street", false),
        ("Urban Outfitters Kalverstraat", "Kalverstraat 31, Amsterdam", 52.3719, 4.8919, "High-Street", false),
        ("Primark Damrak", "Damrak 77, Amsterdam", 52.3744, 4.8945, "High-Street", false),
        ("WE Fashion Kalverstraat", "Kalverstraat 56, Amsterdam", 52.3712, 4.8917, "High-Street", false),
        ("The Sting Kalverstraat", "Kalverstraat 39, Amsterdam", 52.3717, 4.8918, "High-Street", false),
        ("Costes Kalverstraat", "Kalverstraat 161, Amsterdam", 52.3684, 4.8902, "High-Street", false),
        ("America Today Kalverstraat", "Kalverstraat 118, Amsterdam", 52.3696, 4.8912, "High-Street", false),
        ("Selected Homme Heiligeweg", "Heiligeweg 22, Amsterdam", 52.3680, 4.8902, "High-Street", false),
        ("Jack & Jones Kalverstraat", "Kalverstraat 170, Amsterdam", 52.3682, 4.8901, "High-Street", false),
        ("Peek & Cloppenburg Dam", "Dam 20, Amsterdam", 52.3726, 4.8935, "High-Street", false),
        ("Nike Flagship Kalverstraat", "Kalverstraat 185, Amsterdam", 52.3678, 4.8898, "High-Street", false),
        ("Adidas Originals Leidsestraat", "Leidsestraat 7, Amsterdam", 52.3670, 4.8878, "High-Street", false),
        ("New Balance Leidsestraat", "Leidsestraat 18, Amsterdam", 52.3666, 4.8870, "High-Street", false),
        ("Foot Locker Kalverstraat", "Kalverstraat 207, Amsterdam", 52.3674, 4.8896, "High-Street", false),
        ("JD Sports Nieuwendijk", "Nieuwendijk 196, Amsterdam", 52.3743, 4.8932, "High-Street", false),
        ("Snipes Kalverstraat", "Kalverstraat 97, Amsterdam", 52.3700, 4.8914, "High-Street", false),
        ("Dr. Martens Kalverstraat", "Kalverstraat 165, Amsterdam", 52.3683, 4.8903, "High-Street", false),
        ("Vans Kalverstraat", "Kalverstraat 127, Amsterdam", 52.3694, 4.8912, "High-Street", false),
        ("Lululemon Runstraat", "Runstraat 20, Amsterdam", 52.3688, 4.8844, "High-Street", false),
        ("Ralph Lauren P.C. Hooftstraat", "P.C. Hooftstraat 82, Amsterdam", 52.3598, 4.8797, "High-Street", false),
        ("Tommy Hilfiger P.C. Hooftstraat", "P.C. Hooftstraat 124, Amsterdam", 52.3594, 4.8783, "High-Street", false),
        ("Calvin Klein Leidsestraat", "Leidsestraat 22, Amsterdam", 52.3664, 4.8867, "High-Street", false),
        ("Lacoste Leidsestraat", "Leidsestraat 40, Amsterdam", 52.3659, 4.8857, "High-Street", false),
        ("Hugo Boss P.C. Hooftstraat", "P.C. Hooftstraat 69, Amsterdam", 52.3600, 4.8804, "High-Street", false),
        ("G-Star RAW P.C. Hooftstraat", "P.C. Hooftstraat 52, Amsterdam", 52.3603, 4.8809, "High-Street", false),
        ("Diesel Heiligeweg", "Heiligeweg 34, Amsterdam", 52.3678, 4.8897, "High-Street", false),
        ("Episode Berenstraat", "Berenstraat 1, Amsterdam", 52.3696, 4.8846, "Thrift & Vintage", true),
        ("Episode Waterlooplein", "Waterlooplein 1, Amsterdam", 52.3673, 4.9016, "Thrift & Vintage", true),
        ("Episode Spuistraat", "Spuistraat 96, Amsterdam", 52.3746, 4.8899, "Thrift & Vintage", true),
        ("Zipper Vintage", "Huidenstraat 7, Amsterdam", 52.3691, 4.8856, "Thrift & Vintage", true),
        ("Marbles Vintage Haarlemmerdijk", "Haarlemmerdijk 64, Amsterdam", 52.3824, 4.8879, "Thrift & Vintage", true),
        ("Kilo Store Waterlooplein", "Jodenbreestraat 158, Amsterdam", 52.3688, 4.9024, "Thrift & Vintage", true),
        ("Bij Ons Vintage", "Nieuwezijds Voorburgwal 150, Amsterdam", 52.3736, 4.8909, "Thrift & Vintage", true),
        ("ReShare Store Amsterdam", "Kinkerstraat 252, Amsterdam", 52.3665, 4.8669, "Thrift & Vintage", true),
        ("RataPlan Van Slingelandtstraat", "Van Slingelandtstraat 39, Amsterdam", 52.3822, 4.8739, "Thrift & Vintage", true),
        // Rotterdam (Koopgoot / Lijnbaan)
        ("UNIQLO Rotterdam", "Beurstraverse 100, Rotterdam", 51.9209, 4.4785, "High-Street", false),
        ("Zara Rotterdam", "Beurstraverse 120, Rotterdam", 51.9212, 4.4778, "High-Street", false),
        ("H&M Koopgoot", "Beurstraverse 50, Rotterdam", 51.9206, 4.4792, "High-Street", false),
        ("COS Rotterdam", "Karel Doormanstraat 330, Rotterdam", 51.9217, 4.4765, "High-Street", false),
        ("ARKET Rotterdam", "Korte Lijnbaan 18, Rotterdam", 51.9225, 4.4771, "High-Street", false),
        ("Weekday Rotterdam", "Lijnbaan 64, Rotterdam", 51.9221, 4.4776, "High-Street", false),
        ("Bershka Rotterdam", "Beurstraverse 150, Rotterdam", 51.9214, 4.4772, "High-Street", false),
        ("Pull&Bear Rotterdam", "Beurstraverse 130, Rotterdam", 51.9210, 4.4776, "High-Street", false),
        ("Levi's Rotterdam", "Lijnbaan 78, Rotterdam", 51.9218, 4.4778, "High-Street", false),
        ("De Bijenkorf Rotterdam", "Coolsingel 105, Rotterdam", 51.9202, 4.4796, "High-Street", false),
        ("Episode Rotterdam", "Witte de Withstraat 19A, Rotterdam", 51.9163, 4.4775, "Thrift & Vintage", true),
        // Den Haag (Grote Marktstraat / Spuistraat)
        ("UNIQLO Den Haag", "Spuistraat 34, Den Haag", 52.0772, 4.3133, "High-Street", false),
        ("Zara Den Haag", "Grote Marktstraat 36, Den Haag", 52.0764, 4.3139, "High-Street", false),
        ("H&M Den Haag", "Grote Marktstraat 44, Den Haag", 52.0762, 4.3145, "High-Street", false),
        ("COS Den Haag", "Venestraat 27, Den Haag", 52.0779, 4.3119, "High-Street", false),
        ("ARKET Den Haag", "Grote Marktstraat 24, Den Haag", 52.0767, 4.3132, "High-Street", false),
        ("Massimo Dutti Den Haag", "Hoogstraat 28, Den Haag", 52.0793, 4.3095, "High-Street", false),
        ("De Bijenkorf Den Haag", "Wagenstraat 32, Den Haag", 52.0760, 4.3156, "High-Street", false),
        // Utrecht (Hoog Catharijne / Oudegracht)
        ("Zara Utrecht", "Hoog Catharijne, Utrecht", 52.0902, 5.1135, "High-Street", false),
        ("H&M Utrecht", "Hoog Catharijne, Utrecht", 52.0905, 5.1139, "High-Street", false),
        ("COS Utrecht", "Choorstraat 25, Utrecht", 52.0912, 5.1193, "High-Street", false),
        ("Weekday Utrecht", "Oudegracht 148, Utrecht", 52.0909, 5.1187, "High-Street", false),
        ("Bershka Utrecht", "Hoog Catharijne, Utrecht", 52.0900, 5.1130, "High-Street", false),
        ("Pull&Bear Utrecht", "Hoog Catharijne, Utrecht", 52.0898, 5.1132, "High-Street", false),
        ("Episode Utrecht", "Oudegracht 206, Utrecht", 52.0888, 5.1196, "Thrift & Vintage", true),
        // Haarlem (verified Grote Houtstraat flagships as offline/rate-limit safety net; live Overpass pulls all ~300 Haarlem + Schalkwijk shops automatically)
        ("Zara Haarlem", "Grote Houtstraat 68, Haarlem", 52.3793, 4.6345, "High-Street", false),
        ("H&M Haarlem", "Grote Houtstraat 32, Haarlem", 52.3802, 4.6352, "High-Street", false),
        ("COS Haarlem", "Grote Houtstraat 51, Haarlem", 52.3798, 4.6349, "High-Street", false),
        ("Mango Haarlem", "Grote Houtstraat 61, Haarlem", 52.3795, 4.6346, "High-Street", false),
        ("Episode Haarlem", "Jansstraat 52, Haarlem", 52.3822, 4.6382, "Thrift & Vintage", true),
        // Eindhoven (Demer / Piazza)
        ("Zara Eindhoven", "Demer 2, Eindhoven", 51.4408, 5.4773, "High-Street", false),
        ("H&M Eindhoven", "Piazza 50, Eindhoven", 51.4417, 5.4765, "High-Street", false),
        ("De Bijenkorf Eindhoven", "Piazza 1, Eindhoven", 51.4414, 5.4770, "High-Street", false),
        ("Bershka Eindhoven", "Demer 18, Eindhoven", 51.4403, 5.4776, "High-Street", false),
    ]
}

/// Finds real nearby clothing stores, high-street chains, boutiques, and thrift/vintage/kringloop stores worldwide.
pub fn find_nearby_fashion_stores(query: &str, radius_km_opt: Option<f64>) -> Result<Value, String> {
    let q = query.trim();
    if q.is_empty() {
        return Err("Enter a city or postcode (e.g. Amsterdam, Haarlem, Rotterdam, Toronto, Tokyo).".to_string());
    }
    let radius_km = radius_km_opt.unwrap_or(5.0).clamp(0.5, 25.0);

    let nom_url = format!(
        "https://nominatim.openstreetmap.org/search?q={}&format=json&limit=1&addressdetails=1",
        url_encode_simple(q)
    );
    let Some(nom_raw) = curl_get_text(&nom_url, 10) else {
        return Err("Could not reach OpenStreetMap location lookup right now.".to_string());
    };
    let Ok(Value::Array(places)) = serde_json::from_str::<Value>(&nom_raw) else {
        return Err("Invalid response from location service.".to_string());
    };
    let Some(first) = places.first() else {
        return Err(format!("Could not locate '{q}'. Try a city name like 'Amsterdam, Netherlands'."));
    };

    let lat: f64 = first.get("lat").and_then(|v| v.as_str()).and_then(|s| s.parse().ok()).unwrap_or(52.3676);
    let lon: f64 = first.get("lon").and_then(|v| v.as_str()).and_then(|s| s.parse().ok()).unwrap_or(4.9041);
    let display_name = first.get("display_name").and_then(|v| v.as_str()).unwrap_or(q).to_string();
    let country_code = first
        .get("address")
        .and_then(|a| a.get("country_code"))
        .and_then(|v| v.as_str())
        .unwrap_or("nl")
        .to_lowercase();

    // Fast bounding-box Overpass query (URL-encoded properly so '&' in brands never triggers HTTP 400!)
    // Uses nwr (nodes + ways + relations) to automatically discover ALL mapped fashion, shoe, outdoor, accessory,
    // department, thrift/kringloop stores AND shopping malls anywhere in the world!
    let d_lat = radius_km / 111.0;
    let d_lon = radius_km / (111.0 * lat.to_radians().cos().abs().max(0.2));
    let south = lat - d_lat;
    let north = lat + d_lat;
    let west = lon - d_lon;
    let east = lon + d_lon;
    let overpass_ql = format!(
        "[out:json][timeout:18];nwr[\"shop\"~\"^(clothes|second_hand|charity|shoes|department_store|boutique|sports|outdoor|fashion|fashion_accessories|accessories|bag|bags|leather|watches|jewelry|jewellery|tailor|mall)$\"]({south:.4},{west:.4},{north:.4},{east:.4});out tags center 2400;"
    );
    let overpass_q = format!("data={}", url_encode_simple(&overpass_ql));

    let mut stores: Vec<Value> = Vec::new();
    let mut seen_brand_coords: Vec<(String, f64, f64)> = Vec::new();
    let mut seen_exact = HashSet::new();

    // 1. Seed verified flagships within radius FIRST (guarantees UNIQLO, COS, ARKET, Zara, H&M, Schalkwijk, Episode, etc. always show up!)
    for &(fname, faddr, flat, flon, fcat, fthrift) in verified_nl_flagship_stores() {
        let dist_km = haversine_km(lat, lon, flat, flon);
        if dist_km <= radius_km + 0.25 {
            let bkey = brand_key_for_name(fname, fthrift);
            let site_url = store_site_for_name(fname, &country_code);
            let maps_url = format!("https://www.google.com/maps/search/?api=1&query={flat:.5},{flon:.5}");
            seen_brand_coords.push((bkey.to_string(), flat, flon));
            seen_exact.insert(format!("{}|{}", fname.to_lowercase(), faddr.to_lowercase()));
            stores.push(json!({
                "name": fname,
                "brand_key": bkey,
                "category": fcat,
                "is_thrift": fthrift,
                "is_priority": true,
                "address": faddr,
                "lat": flat,
                "lon": flon,
                "distance_km": (dist_km * 10.0).round() / 10.0,
                "maps_url": maps_url,
                "site_url": site_url,
            }));
        }
    }

    // 2. Merge live OpenStreetMap Overpass results (with automatic fallback mirrors if primary Overpass rate-limits)
    let ov_raw_opt = curl_post_text("https://overpass-api.de/api/interpreter", &overpass_q, 20)
        .filter(|s| s.trim_start().starts_with('{'))
        .or_else(|| {
            curl_post_text("https://overpass.private.coffee/api/interpreter", &overpass_q, 18)
                .filter(|s| s.trim_start().starts_with('{'))
        })
        .or_else(|| {
            curl_post_text("https://overpass.kumi.systems/api/interpreter", &overpass_q, 18)
                .filter(|s| s.trim_start().starts_with('{'))
        });

    if let Some(ov_raw) = ov_raw_opt {
        if let Ok(ov_json) = serde_json::from_str::<Value>(&ov_raw) {
            if let Some(els) = ov_json.get("elements").and_then(|v| v.as_array()) {
                for el in els {
                    let Some(tags) = el.get("tags").and_then(|v| v.as_object()) else {
                        continue;
                    };
                    let name = tags
                        .get("name")
                        .and_then(|v| v.as_str())
                        .or_else(|| tags.get("brand").and_then(|v| v.as_str()))
                        .unwrap_or("")
                        .trim();
                    if name.is_empty() {
                        continue;
                    }
                    let low = name.to_lowercase();
                    let clothes_tag = tags.get("clothes").and_then(|v| v.as_str()).unwrap_or("").to_lowercase();
                    if clothes_tag == "children"
                        || clothes_tag == "baby"
                        || clothes_tag == "wedding"
                        || clothes_tag == "underwear"
                        || low.contains("lingerie")
                        || low.contains("bruids")
                        || low.contains("hunkem")
                        || low.contains("livera")
                        || low.contains("kinderkleding")
                    {
                        continue;
                    }

                    let el_lat = el
                        .get("lat")
                        .and_then(|v| v.as_f64())
                        .or_else(|| el.get("center").and_then(|c| c.get("lat")).and_then(|v| v.as_f64()))
                        .unwrap_or(lat);
                    let el_lon = el
                        .get("lon")
                        .and_then(|v| v.as_f64())
                        .or_else(|| el.get("center").and_then(|c| c.get("lon")).and_then(|v| v.as_f64()))
                        .unwrap_or(lon);
                    let dist_km = haversine_km(lat, lon, el_lat, el_lon);
                    if dist_km > radius_km + 0.2 {
                        continue;
                    }
                    let shop_tag = tags.get("shop").and_then(|v| v.as_str()).unwrap_or("clothes");
                    let second_hand_tag = tags.get("second_hand").and_then(|v| v.as_str()).unwrap_or("");
                    let street = tags.get("addr:street").and_then(|v| v.as_str()).unwrap_or("");
                    let housenum = tags.get("addr:housenumber").and_then(|v| v.as_str()).unwrap_or("");
                    let addr = format!("{street} {housenum}").trim().to_string();

                    let (category, is_thrift) = classify_fashion_shop(name, shop_tag, second_hand_tag);
                    let brand_key = brand_key_for_name(name, is_thrift);

                    let dedup_key = format!("{}|{}", low, addr.to_lowercase());
                    if !seen_exact.insert(dedup_key) {
                        continue;
                    }
                    // Skip duplicate OSM pin if same branded chain already exists within 130m
                    if brand_key != "boutique" && brand_key != "thrift" {
                        let dup_near = seen_brand_coords.iter().any(|(bk, slat, slon)| {
                            bk == brand_key && haversine_km(*slat, *slon, el_lat, el_lon) < 0.13
                        });
                        if dup_near {
                            continue;
                        }
                        seen_brand_coords.push((brand_key.to_string(), el_lat, el_lon));
                    }

                    let maps_url = format!("https://www.google.com/maps/search/?api=1&query={el_lat:.5},{el_lon:.5}");
                    let osm_site = tags
                        .get("website")
                        .and_then(|v| v.as_str())
                        .or_else(|| tags.get("contact:website").and_then(|v| v.as_str()))
                        .or_else(|| tags.get("url").and_then(|v| v.as_str()))
                        .unwrap_or("")
                        .trim();
                    let fallback_site = store_site_for_name(name, &country_code);
                    let site_url = if !fallback_site.is_empty() {
                        fallback_site.to_string()
                    } else if osm_site.starts_with("http://") || osm_site.starts_with("https://") {
                        osm_site.to_string()
                    } else if !osm_site.is_empty() && osm_site.contains('.') {
                        format!("https://{osm_site}")
                    } else {
                        String::new()
                    };

                    let is_priority = is_thrift || category == "High-Street";
                    stores.push(json!({
                        "name": name,
                        "brand_key": brand_key,
                        "category": category,
                        "is_thrift": is_thrift,
                        "is_priority": is_priority,
                        "address": addr,
                        "lat": el_lat,
                        "lon": el_lon,
                        "distance_km": (dist_km * 10.0).round() / 10.0,
                        "maps_url": maps_url,
                        "site_url": site_url,
                    }));
                }
            }
        }
    }

    // Sort primarily by distance so nearby local shops (like Haarlem Centrum + Schalkwijk) ALWAYS appear first,
    // with a gentle -0.8 km preference for major High-Street & Thrift chains over small unnamed boutiques at similar distances.
    stores.sort_by(|a, b| {
        let pa = a.get("is_priority").and_then(|v| v.as_bool()).unwrap_or(false);
        let pb = b.get("is_priority").and_then(|v| v.as_bool()).unwrap_or(false);
        let da = a.get("distance_km").and_then(|v| v.as_f64()).unwrap_or(99.0) - if pa { 0.8 } else { 0.0 };
        let db = b.get("distance_km").and_then(|v| v.as_f64()).unwrap_or(99.0) - if pb { 0.8 } else { 0.0 };
        da.partial_cmp(&db).unwrap_or(std::cmp::Ordering::Equal)
    });
    stores.truncate(600);

    Ok(json!({
        "ok": true,
        "location": display_name,
        "country_code": country_code,
        "radius_km": radius_km,
        "center_lat": lat,
        "center_lon": lon,
        "count": stores.len(),
        "stores": stores,
    }))
}

pub fn weather_code_label(code: i64) -> (&'static str, bool) {
    match code {
        0 => ("Clear Sky", false),
        1 | 2 => ("Partly Cloudy", false),
        3 => ("Overcast", false),
        45 | 48 => ("Foggy", false),
        51 | 53 | 55 | 56 | 57 => ("Light Drizzle", true),
        61 | 63 | 65 | 66 | 67 => ("Rain", true),
        71 | 73 | 75 | 77 => ("Snow", true),
        80 | 81 | 82 => ("Rain Showers", true),
        85 | 86 => ("Snow Showers", true),
        95 | 96 | 99 => ("Thunderstorm", true),
        _ => ("Cloudy", false),
    }
}

pub fn classify_season_bucket(temp_c: f64) -> &'static str {
    if temp_c < 9.0 {
        "cold"
    } else if temp_c < 16.5 {
        "cool"
    } else if temp_c < 22.5 {
        "mild"
    } else {
        "warm"
    }
}

/// Fetches real-time weather for any city worldwide via free Open-Meteo APIs (no API key needed).
pub fn fetch_weather_for_city(city: &str) -> Result<Value, String> {
    let q = city.trim();
    if q.is_empty() {
        return Err("Enter a city name for weather-matched outfits.".to_string());
    }
    let clean_city = q.split(',').next().unwrap_or(q).trim();
    let geo_url = format!(
        "https://geocoding-api.open-meteo.com/v1/search?name={}&count=1&language=en&format=json",
        url_encode_simple(clean_city)
    );
    let Some(geo_raw) = curl_get_text(&geo_url, 10) else {
        return Err("Could not reach Open-Meteo geocoding right now.".to_string());
    };
    let Ok(geo_json) = serde_json::from_str::<Value>(&geo_raw) else {
        return Err("Invalid response from weather geocoder.".to_string());
    };
    let Some(first) = geo_json.get("results").and_then(|v| v.as_array()).and_then(|a| a.first()) else {
        return Err(format!("Could not find weather for '{clean_city}'."));
    };
    let lat = first.get("latitude").and_then(|v| v.as_f64()).unwrap_or(52.3676);
    let lon = first.get("longitude").and_then(|v| v.as_f64()).unwrap_or(4.9041);
    let name = first.get("name").and_then(|v| v.as_str()).unwrap_or(clean_city).to_string();
    let country = first.get("country").and_then(|v| v.as_str()).unwrap_or("").to_string();

    let wx_url = format!(
        "https://api.open-meteo.com/v1/forecast?latitude={lat:.4}&longitude={lon:.4}&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto"
    );
    let Some(wx_raw) = curl_get_text(&wx_url, 10) else {
        return Err("Could not reach Open-Meteo forecast right now.".to_string());
    };
    let Ok(wx_json) = serde_json::from_str::<Value>(&wx_raw) else {
        return Err("Invalid weather forecast response.".to_string());
    };
    let Some(cur) = wx_json.get("current") else {
        return Err("Weather data missing current conditions.".to_string());
    };

    let temp_c = cur.get("temperature_2m").and_then(|v| v.as_f64()).unwrap_or(14.0);
    let feels_like_c = cur.get("apparent_temperature").and_then(|v| v.as_f64()).unwrap_or(temp_c);
    let precip_mm = cur.get("precipitation").and_then(|v| v.as_f64()).unwrap_or(0.0);
    let wind_kmh = cur.get("wind_speed_10m").and_then(|v| v.as_f64()).unwrap_or(10.0);
    let code = cur.get("weather_code").and_then(|v| v.as_i64()).unwrap_or(0);
    let (condition, code_rain) = weather_code_label(code);
    let is_rainy = code_rain || precip_mm >= 0.2;
    let bucket = classify_season_bucket(feels_like_c);

    Ok(json!({
        "ok": true,
        "city": name,
        "country": country,
        "temp_c": (temp_c * 10.0).round() / 10.0,
        "feels_like_c": (feels_like_c * 10.0).round() / 10.0,
        "wind_kmh": wind_kmh.round(),
        "precip_mm": precip_mm,
        "condition": condition,
        "is_rainy": is_rainy,
        "bucket": bucket
    }))
}

fn curl_get_browser_json(url: &str, timeout_secs: u32) -> Option<String> {
    let mut cmd = Command::new("curl");
    cmd.args([
        "-sS",
        "-L",
        "--ssl-no-revoke",
        "--max-time",
        &timeout_secs.to_string(),
        "--connect-timeout",
        "4",
        "-H",
        "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "-H",
        "Accept: application/json, text/plain, */*",
        "-H",
        "Accept-Language: en-US,en;q=0.9",
        url,
    ]);
    no_window(&mut cmd);
    let out = cmd.output().ok()?;
    if !out.status.success() {
        return None;
    }
    String::from_utf8(out.stdout).ok()
}

fn normalize_https_url(raw: &str, origin: &str) -> String {
    let t = raw.trim();
    if t.is_empty() {
        return String::new();
    }
    if t.starts_with("https://") || t.starts_with("http://") {
        return t.to_string();
    }
    if t.starts_with("//") {
        return format!("https:{t}");
    }
    if t.starts_with('/') {
        return format!("{origin}{t}");
    }
    format!("{origin}/{t}")
}

fn parse_price_eur(v: Option<&Value>) -> f64 {
    let Some(val) = v else { return 0.0 };
    if let Some(n) = val.as_f64() {
        return n;
    }
    if let Some(s) = val.as_str() {
        let cleaned: String = s
            .chars()
            .filter(|c| c.is_ascii_digit() || *c == '.' || *c == ',')
            .collect();
        let norm = if cleaned.contains(',') && !cleaned.contains('.') {
            cleaned.replace(',', ".")
        } else {
            cleaned.replace(',', "")
        };
        return norm.parse::<f64>().unwrap_or(0.0);
    }
    0.0
}

pub fn parse_hm_search_json(raw: &str, slot: &str) -> Vec<Value> {
    let Ok(v) = serde_json::from_str::<Value>(raw) else {
        return Vec::new();
    };
    let list = v
        .pointer("/searchHits/productList")
        .or_else(|| v.pointer("/plpList/productList"))
        .or_else(|| v.get("products"))
        .and_then(|x| x.as_array());
    let Some(arr) = list else {
        return Vec::new();
    };
    let mut out = Vec::new();
    for item in arr.iter().take(8) {
        let name = item
            .get("productName")
            .or_else(|| item.get("title"))
            .and_then(|x| x.as_str())
            .unwrap_or("")
            .trim();
        if name.is_empty() {
            continue;
        }
        let img_raw = item
            .get("modelImage")
            .or_else(|| item.get("productImage"))
            .or_else(|| item.pointer("/images/0/url"))
            .and_then(|x| x.as_str())
            .unwrap_or("");
        let prod_raw = item
            .get("url")
            .or_else(|| item.get("link"))
            .and_then(|x| x.as_str())
            .unwrap_or("");
        let img = normalize_https_url(img_raw, "https://image.hm.com");
        let prod_url = normalize_https_url(prod_raw, "https://www2.hm.com");
        if img.is_empty() || prod_url.is_empty() {
            continue;
        }
        let price = parse_price_eur(
            item.pointer("/prices/0/price")
                .or_else(|| item.get("price"))
                .or_else(|| item.pointer("/prices/0/formattedPrice")),
        );
        let id = item
            .get("id")
            .and_then(|x| x.as_str())
            .unwrap_or(name);
        out.push(json!({
            "id": format!("live-hm-{id}"),
            "storeId": "hm",
            "brand": "H&M",
            "slot": slot,
            "name": name,
            "priceEur": price,
            "productImg": img,
            "modelImg": img,
            "productUrl": prod_url,
            "live": true,
        }));
    }
    out
}

pub fn parse_hm_group_display_json(raw: &str, store_id: &str, brand: &str, origin: &str, slot: &str) -> Vec<Value> {
    let Ok(v) = serde_json::from_str::<Value>(raw) else {
        return Vec::new();
    };
    let list = v
        .get("products")
        .or_else(|| v.pointer("/searchHits/productList"))
        .or_else(|| v.get("results"))
        .and_then(|x| x.as_array());
    let Some(arr) = list else {
        return Vec::new();
    };
    let mut out = Vec::new();
    for (idx, item) in arr.iter().take(6).enumerate() {
        let name = item
            .get("title")
            .or_else(|| item.get("name"))
            .or_else(|| item.get("productName"))
            .and_then(|x| x.as_str())
            .unwrap_or("")
            .trim();
        if name.is_empty() {
            continue;
        }
        let img_raw = item
            .pointer("/image/0/src")
            .or_else(|| item.pointer("/images/0/src"))
            .or_else(|| item.pointer("/images/0/url"))
            .or_else(|| item.get("image"))
            .or_else(|| item.get("modelImage"))
            .and_then(|x| x.as_str())
            .unwrap_or("");
        let prod_raw = item
            .get("link")
            .or_else(|| item.get("url"))
            .and_then(|x| x.as_str())
            .unwrap_or("");
        let img = normalize_https_url(img_raw, origin);
        let prod_url = normalize_https_url(prod_raw, origin);
        if img.is_empty() || prod_url.is_empty() {
            continue;
        }
        let price = parse_price_eur(
            item.get("price")
                .or_else(|| item.pointer("/prices/0/price"))
                .or_else(|| item.get("regularPrice")),
        );
        let id = item
            .get("articleCode")
            .or_else(|| item.get("id"))
            .and_then(|x| x.as_str())
            .map(|s| s.to_string())
            .unwrap_or_else(|| format!("{idx}"));
        out.push(json!({
            "id": format!("live-{store_id}-{id}"),
            "storeId": store_id,
            "brand": brand,
            "slot": slot,
            "name": name,
            "priceEur": price,
            "productImg": img,
            "modelImg": img,
            "productUrl": prod_url,
            "live": true,
        }));
    }
    out
}

pub fn parse_uniqlo_commerce_json(raw: &str, slot: &str) -> Vec<Value> {
    let Ok(v) = serde_json::from_str::<Value>(raw) else {
        return Vec::new();
    };
    let list = v
        .pointer("/result/items")
        .or_else(|| v.get("items"))
        .and_then(|x| x.as_array());
    let Some(arr) = list else {
        return Vec::new();
    };
    let mut out = Vec::new();
    for item in arr.iter().take(6) {
        let name = item.get("name").and_then(|x| x.as_str()).unwrap_or("").trim();
        let pid = item
            .get("productId")
            .and_then(|x| x.as_str())
            .unwrap_or("")
            .trim();
        if name.is_empty() || pid.is_empty() {
            continue;
        }
        let img_raw = item
            .pointer("/images/main")
            .and_then(|m| m.as_object())
            .and_then(|obj| obj.values().next())
            .and_then(|x| x.get("image"))
            .and_then(|x| x.as_str())
            .unwrap_or("");
        let img = normalize_https_url(img_raw, "https://image.uniqlo.com");
        if img.is_empty() {
            continue;
        }
        let price = parse_price_eur(
            item.pointer("/prices/base/value")
                .or_else(|| item.pointer("/prices/promo/value")),
        );
        out.push(json!({
            "id": format!("live-uniqlo-{pid}"),
            "storeId": "uniqlo",
            "brand": "Uniqlo",
            "slot": slot,
            "name": name,
            "priceEur": price,
            "productImg": img,
            "modelImg": img,
            "productUrl": format!("https://www.uniqlo.com/nl/en/products/{pid}"),
            "live": true,
        }));
    }
    out
}

/// Queries live multi-store public search endpoints in parallel (COS, ARKET, Weekday, Uniqlo, H&M).
pub fn search_live_other_stores(query: &str, slot: &str) -> Result<Value, String> {
    let q = query.trim();
    if q.is_empty() {
        return Err("Missing search query.".to_string());
    }
    let enc = url_encode_simple(q);
    let slot_owned = if slot.trim().is_empty() {
        "Top".to_string()
    } else {
        slot.trim().to_string()
    };

    let mut handles = Vec::new();

    // 1. COS live search
    {
        let u = format!("https://www.cos.com/en_eur/search/_jcr_content/search.display.json?q={enc}&page-size=10");
        let sl = slot_owned.clone();
        handles.push(std::thread::spawn(move || {
            curl_get_browser_json(&u, 7)
                .map(|raw| parse_hm_group_display_json(&raw, "cos", "COS", "https://www.cos.com", &sl))
                .unwrap_or_default()
        }));
    }
    // 2. ARKET live search
    {
        let u = format!("https://www.arket.com/en_eur/search/_jcr_content/search.display.json?q={enc}&page-size=10");
        let sl = slot_owned.clone();
        handles.push(std::thread::spawn(move || {
            curl_get_browser_json(&u, 7)
                .map(|raw| parse_hm_group_display_json(&raw, "arket", "ARKET", "https://www.arket.com", &sl))
                .unwrap_or_default()
        }));
    }
    // 3. Weekday live search
    {
        let u = format!("https://www.weekday.com/en-eu/search/_jcr_content/search.display.json?q={enc}&page-size=10");
        let sl = slot_owned.clone();
        handles.push(std::thread::spawn(move || {
            curl_get_browser_json(&u, 7)
                .map(|raw| parse_hm_group_display_json(&raw, "weekday", "Weekday", "https://www.weekday.com", &sl))
                .unwrap_or_default()
        }));
    }
    // 4. Uniqlo EU live search
    {
        let u = format!("https://www.uniqlo.com/nl/api/commerce/v5/en/products?q={enc}&limit=8&offset=0");
        let sl = slot_owned.clone();
        handles.push(std::thread::spawn(move || {
            curl_get_browser_json(&u, 7)
                .map(|raw| parse_uniqlo_commerce_json(&raw, &sl))
                .unwrap_or_default()
        }));
    }
    // 5. H&M live search
    {
        let u = format!("https://api.hm.com/search-services/v1/en_nl/search/resultpage?touchPoint=desktop&query={enc}&pageSource=search&page=1&pageSize=8");
        let sl = slot_owned.clone();
        handles.push(std::thread::spawn(move || {
            curl_get_browser_json(&u, 7)
                .map(|raw| parse_hm_search_json(&raw, &sl))
                .unwrap_or_default()
        }));
    }

    let mut all_items: Vec<Value> = Vec::new();
    let mut seen = HashSet::new();
    for h in handles {
        if let Ok(list) = h.join() {
            for item in list {
                let key = item
                    .get("productUrl")
                    .and_then(|x| x.as_str())
                    .unwrap_or("")
                    .to_string();
                if !key.is_empty() && seen.insert(key) {
                    all_items.push(item);
                }
            }
        }
    }

    Ok(json!({
        "ok": true,
        "query": q,
        "count": all_items.len(),
        "items": all_items,
    }))
}

fn xml_unescape(s: &str) -> String {
    s.replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&apos;", "'")
}

fn extract_xml_tag<'a>(block: &'a str, tag: &str) -> Option<&'a str> {
    let open = format!("<{tag}>");
    let close = format!("</{tag}>");
    let start = block.find(&open)? + open.len();
    let rest = &block[start..];
    let end = rest.find(&close)?;
    Some(&rest[..end])
}

/// Parses brand names & garment keywords directly from a creator's real post caption or YouTube outfit breakdown description.
pub fn extract_brands_and_garments_from_caption(text: &str) -> (Vec<(String, String)>, Vec<String>) {
    let low = text.to_lowercase();
    const BRAND_PATTERNS: &[(&str, &str, &str)] = &[
        ("uniqlo", "uniqlo", "Uniqlo"),
        ("zara", "zara", "Zara"),
        ("h&m", "hm", "H&M"),
        ("cos ", "cos", "COS"),
        ("cos.", "cos", "COS"),
        ("cos,", "cos", "COS"),
        ("cos.com", "cos", "COS"),
        ("arket", "arket", "ARKET"),
        ("massimo dutti", "massimodutti", "Massimo Dutti"),
        ("weekday", "weekday", "Weekday"),
        ("bershka", "bershka", "Bershka"),
        ("pull&bear", "pullandbear", "Pull&Bear"),
        ("pull & bear", "pullandbear", "Pull&Bear"),
        ("stradivarius", "stradivarius", "Stradivarius"),
        ("mango", "mango", "Mango"),
        ("levi's", "levis", "Levi's"),
        ("levis", "levis", "Levi's"),
        ("carhartt", "carhartt", "Carhartt WIP"),
        ("nike", "nike", "Nike"),
        ("adidas", "adidas", "Adidas"),
        ("new balance", "newbalance", "New Balance"),
        ("gymshark", "gymshark", "Gymshark"),
        ("c&a", "ca", "C&A"),
        ("scotch & soda", "scotch", "Scotch & Soda"),
        ("suitsupply", "suitsupply", "Suitsupply"),
        ("dr. martens", "drmartens", "Dr. Martens"),
        ("doc martens", "drmartens", "Dr. Martens"),
        ("vans", "vans", "Vans"),
        ("converse", "converse", "Converse"),
        ("stussy", "stussy", "Stussy"),
        ("stüssy", "stussy", "Stussy"),
        ("patta", "patta", "Patta"),
        ("acne studios", "acne", "Acne Studios"),
        ("ralph lauren", "ralphlauren", "Ralph Lauren"),
        ("calvin klein", "calvinklein", "Calvin Klein"),
        ("tommy hilfiger", "tommy", "Tommy Hilfiger"),
        ("lacoste", "lacoste", "Lacoste"),
        ("hugo boss", "boss", "Hugo Boss"),
        ("g-star", "gstar", "G-Star"),
        ("diesel", "diesel", "Diesel"),
        ("lululemon", "lululemon", "Lululemon"),
        ("urban outfitters", "urbanoutfitters", "Urban Outfitters"),
        ("abercrombie", "abercrombie", "Abercrombie"),
        ("muji", "muji", "MUJI"),
        ("selected", "selected", "Selected"),
        ("we fashion", "wefashion", "WE Fashion"),
        ("jack & jones", "jackjones", "Jack & Jones"),
        ("the sting", "thesting", "The Sting"),
        ("bijenkorf", "bijenkorf", "De Bijenkorf"),
        ("primark", "primark", "Primark"),
        ("episode", "episode", "Episode Vintage"),
        (" gu ", "uniqlo", "GU (Uniqlo Sister Brand)"),
        ("gu\n", "uniqlo", "GU (Uniqlo Sister Brand)"),
        ("new era", "newera", "New Era"),
        ("zoff", "zoff", "Zoff Eyewear"),
        ("evolvera", "evolvera", "EVOLVERA"),
        ("beams", "beams", "BEAMS"),
        ("auralee", "auralee", "AURALEE"),
        ("dickies", "dickies", "Dickies"),
        ("salomon", "salomon", "Salomon"),
        ("asics", "asics", "ASICS"),
        ("timberland", "timberland", "Timberland"),
        ("gap ", "gap", "GAP"),
        ("bershka", "bershka", "Bershka"),
    ];

    let padded = format!(" {low} ");
    let mut brands: Vec<(String, String)> = Vec::new();
    let mut seen_b = HashSet::new();
    for &(pat, id, label) in BRAND_PATTERNS {
        if padded.contains(pat) && seen_b.insert(id) {
            brands.push((id.to_string(), label.to_string()));
        }
    }

    const GARMENT_PATTERNS: &[(&str, &str)] = &[
        ("cable knit", "cable knit"),
        ("cable-knit", "cable knit"),
        ("zip hoodie", "zip hoodie"),
        ("hoodie", "hoodie"),
        ("cardigan", "cardigan"),
        ("henley", "henley"),
        ("knit polo", "knit polo"),
        ("polo", "polo"),
        ("merino", "merino knit"),
        ("cashmere", "cashmere knit"),
        ("turtleneck", "turtleneck"),
        ("sweater", "sweater"),
        ("jumper", "jumper"),
        ("oxford shirt", "oxford shirt"),
        ("linen shirt", "linen shirt"),
        ("overshirt", "overshirt"),
        ("t-shirt", "t-shirt"),
        ("pleated", "pleated trousers"),
        ("pinstripe", "pinstripe trousers"),
        ("wide trousers", "wide trousers"),
        ("baggy jeans", "baggy jeans"),
        ("selvedge", "selvedge denim"),
        ("cargo", "cargo pants"),
        ("chinos", "chinos"),
        ("leather jacket", "leather jacket"),
        ("trench", "trench coat"),
        ("overcoat", "wool overcoat"),
        ("blouson", "blouson"),
        ("chore jacket", "chore jacket"),
        ("blazer", "blazer"),
        ("loafer", "loafers"),
        ("samba", "Adidas Samba"),
        ("chelsea boot", "chelsea boots"),
        ("derby", "derby shoes"),
        ("sneaker", "sneakers"),
        ("leather belt", "leather belt"),
    ];
    let mut garments: Vec<String> = Vec::new();
    let mut seen_g = HashSet::new();
    for &(pat, label) in GARMENT_PATTERNS {
        if low.contains(pat) && seen_g.insert(label) {
            garments.push(label.to_string());
        }
    }
    (brands, garments)
}

pub fn parse_youtube_atom_feed(xml: &str, creator_name: &str, channel_handle: &str, max_items: usize) -> Vec<Value> {
    let mut out = Vec::new();
    let mut pos = 0;
    while out.len() < max_items {
        let Some(e_start) = xml[pos..].find("<entry>") else { break };
        let abs_start = pos + e_start + 7;
        let Some(e_end_rel) = xml[abs_start..].find("</entry>") else { break };
        let entry = &xml[abs_start..abs_start + e_end_rel];
        pos = abs_start + e_end_rel + 8;

        let Some(vid_id) = extract_xml_tag(entry, "yt:videoId") else { continue };
        let title = xml_unescape(extract_xml_tag(entry, "title").unwrap_or("Outfit Video").trim());
        let desc = xml_unescape(extract_xml_tag(entry, "media:description").unwrap_or("").trim());
        let published = extract_xml_tag(entry, "published").unwrap_or("").trim().to_string();
        let views: u64 = entry
            .find("views=\"")
            .and_then(|i| {
                let r = &entry[i + 7..];
                let e = r.find('"')?;
                r[..e].parse().ok()
            })
            .unwrap_or(0);

        let full_text = format!("{title} {desc}");
        let (brands, garments) = extract_brands_and_garments_from_caption(&full_text);
        let brand_objs: Vec<Value> = brands.into_iter().map(|(id, name)| json!({ "storeId": id, "name": name })).collect();
        let thumb = format!("https://i.ytimg.com/vi/{vid_id}/maxresdefault.jpg");
        let thumb_fallback = format!("https://i.ytimg.com/vi/{vid_id}/mqdefault.jpg");
        let post_url = format!("https://www.youtube.com/watch?v={vid_id}");
        let snippet: String = desc.lines().filter(|l| !l.trim().is_empty()).take(3).collect::<Vec<_>>().join(" · ").chars().take(180).collect();

        out.push(json!({
            "id": format!("yt-{vid_id}"),
            "platform": "YouTube",
            "author": creator_name,
            "handle": channel_handle,
            "title": title,
            "caption": snippet,
            "full_description": desc.chars().take(1200).collect::<String>(),
            "published": published,
            "views": views,
            "likes": 0,
            "post_url": post_url,
            "photos": [thumb],
            "thumb_fallback": thumb_fallback,
            "detected_brands": brand_objs,
            "detected_garments": garments,
        }));
    }
    out
}

/// Imports a real creator outfit post from an X/Twitter, TikTok, or YouTube URL, returning all photos, caption, and parsed brands/garments.
pub fn import_creator_post_url(url: &str) -> Result<Value, String> {
    let u = url.trim();
    if u.is_empty() {
        return Err("Paste an X/Twitter, TikTok, or YouTube post URL.".to_string());
    }
    let low = u.to_lowercase();

    if low.contains("instagram.com/") {
        return Err("Instagram locks post photos behind login. Copy or screenshot the IG post and press Ctrl+V anywhere in Kuro for instant matching!".to_string());
    }

    // 1. X / Twitter post via public api.fxtwitter.com (returns all full-res pbs.twimg.com outfit photos + caption!)
    if low.contains("x.com/") || low.contains("twitter.com/") {
        let clean = u.split('?').next().unwrap_or(u).trim_end_matches('/');
        let parts: Vec<&str> = clean.split('/').collect();
        let status_idx = parts.iter().position(|p| *p == "status" || *p == "statuses");
        let Some(si) = status_idx else {
            return Err("Paste a direct X/Twitter post URL containing /status/<id>.".to_string());
        };
        let status_id = parts.get(si + 1).copied().unwrap_or("");
        let user = if si >= 1 { parts[si - 1] } else { "i" };
        if status_id.is_empty() || !status_id.chars().all(|c| c.is_ascii_digit()) {
            return Err("Could not read X status ID from that link.".to_string());
        }
        let api_url = format!("https://api.fxtwitter.com/{user}/status/{status_id}");
        let Some(raw) = curl_get_text(&api_url, 12) else {
            return Err("Could not reach X post service right now.".to_string());
        };
        let Ok(j) = serde_json::from_str::<Value>(&raw) else {
            return Err("Invalid response for X post.".to_string());
        };
        let Some(tw) = j.get("tweet") else {
            return Err("Post not found or account is private.".to_string());
        };
        let screen_name = tw.pointer("/author/screen_name").and_then(|v| v.as_str()).unwrap_or(user);
        let display = tw.pointer("/author/name").and_then(|v| v.as_str()).unwrap_or(screen_name);
        let text = tw.get("text").and_then(|v| v.as_str()).unwrap_or("").to_string();
        let likes = tw.get("likes").and_then(|v| v.as_u64()).unwrap_or(0);
        let mut photos: Vec<String> = Vec::new();
        if let Some(arr) = tw.pointer("/media/photos").and_then(|v| v.as_array()) {
            for p in arr {
                if let Some(pu) = p.get("url").and_then(|v| v.as_str()) {
                    photos.push(pu.to_string());
                }
            }
        }
        if photos.is_empty() {
            if let Some(arr) = tw.pointer("/media/videos").and_then(|v| v.as_array()) {
                for v in arr {
                    if let Some(tu) = v.get("thumbnail_url").and_then(|x| x.as_str()) {
                        photos.push(tu.to_string());
                    }
                }
            }
        }
        let (brands, garments) = extract_brands_and_garments_from_caption(&text);
        let brand_objs: Vec<Value> = brands.into_iter().map(|(id, name)| json!({ "storeId": id, "name": name })).collect();
        return Ok(json!({
            "ok": true,
            "id": format!("x-{status_id}"),
            "platform": "X / Twitter",
            "author": format!("{display} (@{screen_name})"),
            "handle": format!("@{screen_name}"),
            "title": if text.is_empty() { format!("@{screen_name} Outfit Post") } else { text.chars().take(90).collect::<String>() },
            "caption": text,
            "likes": likes,
            "views": 0,
            "post_url": format!("https://x.com/{screen_name}/status/{status_id}"),
            "photos": photos,
            "detected_brands": brand_objs,
            "detected_garments": garments,
        }));
    }

    // 2. TikTok post via official oEmbed API
    if low.contains("tiktok.com/") {
        let oe_url = format!("https://www.tiktok.com/oembed?url={}", url_encode_simple(u));
        let Some(raw) = curl_get_text(&oe_url, 12) else {
            return Err("Could not reach TikTok oEmbed right now.".to_string());
        };
        let Ok(j) = serde_json::from_str::<Value>(&raw) else {
            return Err("Could not parse TikTok post metadata.".to_string());
        };
        let title = j.get("title").and_then(|v| v.as_str()).unwrap_or("TikTok Fit").to_string();
        let author = j.get("author_name").and_then(|v| v.as_str()).unwrap_or("TikTok Creator").to_string();
        let handle = j.get("author_unique_id").and_then(|v| v.as_str()).map(|s| format!("@{s}")).unwrap_or_else(|| author.clone());
        let thumb = j.get("thumbnail_url").and_then(|v| v.as_str()).unwrap_or("").to_string();
        let (brands, garments) = extract_brands_and_garments_from_caption(&title);
        let brand_objs: Vec<Value> = brands.into_iter().map(|(id, name)| json!({ "storeId": id, "name": name })).collect();
        return Ok(json!({
            "ok": true,
            "id": format!("tt-{}", u.len()),
            "platform": "TikTok",
            "author": author,
            "handle": handle,
            "title": title.chars().take(90).collect::<String>(),
            "caption": title,
            "likes": 0,
            "views": 0,
            "post_url": u,
            "photos": if thumb.is_empty() { Vec::<String>::new() } else { vec![thumb] },
            "detected_brands": brand_objs,
            "detected_garments": garments,
        }));
    }

    // 3. YouTube video / short via official oEmbed API
    if low.contains("youtube.com/") || low.contains("youtu.be/") {
        let oe_url = format!("https://www.youtube.com/oembed?url={}&format=json", url_encode_simple(u));
        let Some(raw) = curl_get_text(&oe_url, 12) else {
            return Err("Could not reach YouTube oEmbed right now.".to_string());
        };
        let Ok(j) = serde_json::from_str::<Value>(&raw) else {
            return Err("Could not parse YouTube video metadata.".to_string());
        };
        let title = j.get("title").and_then(|v| v.as_str()).unwrap_or("YouTube Outfit").to_string();
        let author = j.get("author_name").and_then(|v| v.as_str()).unwrap_or("YouTube Creator").to_string();
        let thumb = j.get("thumbnail_url").and_then(|v| v.as_str()).unwrap_or("").to_string();
        let (brands, garments) = extract_brands_and_garments_from_caption(&title);
        let brand_objs: Vec<Value> = brands.into_iter().map(|(id, name)| json!({ "storeId": id, "name": name })).collect();
        return Ok(json!({
            "ok": true,
            "id": format!("yt-import-{}", u.len()),
            "platform": "YouTube",
            "author": author.clone(),
            "handle": author,
            "title": title,
            "caption": title,
            "likes": 0,
            "views": 0,
            "post_url": u,
            "photos": if thumb.is_empty() { Vec::<String>::new() } else { vec![thumb] },
            "detected_brands": brand_objs,
            "detected_garments": garments,
        }));
    }

    Err("Unsupported URL. Paste an X/Twitter (/status/...), TikTok, or YouTube link, or press Ctrl+V with any screenshot!".to_string())
}

/// Fetches a live feed of real recent outfit videos & posts from 28 verified fashion YouTube channels + real X fashion posts.
pub fn fetch_live_creator_posts() -> Result<Value, String> {
    const YT_CREATOR_CHANNELS: &[(&str, &str, &str)] = &[
        ("Tim Dessaint", "@timdessaint", "UCfJrdVVcWZMHLC--a4ovLLQ"),
        ("Daniel Simmons", "@danielsimmons", "UCOgz_YflAsYnGbdvzXuKNCA"),
        ("Harry Has", "@harryhas", "UCOSB1BAWREqnFHWI1A4n6ow"),
        ("James Leung", "@jamesleung", "UCRureU8F0KeJW_HTPOSF8Qg"),
        ("Frugal Aesthetic", "@frugal_aesthetic", "UCyL0RJe41itDFjd70KKZIZQ"),
        ("Sangiev", "@sangiev", "UCrEFCdOOfJHZi5tvnS0jLlA"),
        ("Drew Joiner", "@drewjoiner_", "UCc0-cA0mThWPk7_PGjT8oFA"),
        ("Wisdom Kaye", "@wisdm", "UCGvayU31ANWrtgokYvl5gIA"),
        ("Brandon Balfour", "@brandonbalfour", "UCDjpp9fOeGLy754KJvRl10w"),
        ("Stevie Salle", "@steviesalle", "UC8opu7RhDGpEsNrhCvQcJWQ"),
        ("Calvin Shelwell", "@calvinshelwell", "UCOEMr_uEbRzxm6wkArVWs7Q"),
        ("Gallucks", "@gallucks", "UCgL9g1sShIgPcseyyKzhG5Q"),
        ("Alex Costa", "@alexcosta", "UCZyCposXwcyopaACep44maQ"),
        ("Rowan Row", "@rowanrow", "UCg8LTugCdsOLuwtd9n0d8kA"),
        ("Owen Hyatt", "@owen.hyatt", "UCl0PeeTWWnrcJDJGlI9b0CQ"),
        ("Noah Altink", "@noahaltink", "UC5ZeYz-8k8Cmj28XGKPLxlg"),
        ("DevonOnDeck", "@devonondeck", "UCQsXQNHvx3p1unXo5iyiM4w"),
        ("The Modest Man", "@brockmcgoff", "UCaetoGXA8EXBjbkE-VxoxWQ"),
        ("TeachingMensFashion", "@JosecZuniga", "UChNN7VBxPTiNrqjUaQd9bxA"),
        ("Robin James", "@ManForHimself", "UC0zYuwJf9-i3ROZ1F30gV4w"),
        ("The Casual", "@TheCasual", "UC0L1R0soCXqPyx-8ySUHkSQ"),
        ("Lydia Tomlinson", "@lydiatomlinson", "UCWK4FbIkCfSNoscMXWbCxAg"),
        ("Mina Le", "@gremlita", "UCDWMk4ts_Gct-0ohCtc2fdw"),
        ("Jenn Im", "@imjennim", "UCgWfS_47YPVbKx5EK4FLm4A"),
        ("Audrey Coyne", "@audreycoyne", "UCdF5QXMUx1tT7odhtBdDyEA"),
        ("Laini Ozark", "@lainiozark", "UC7QdhHIZ7TUJYjnZXRkRaaA"),
        ("Courtney Ryan", "@courtneyryan", "UCyYTkZ_ACRrbE1OV0rPngXw"),
        ("Carl Murawski", "@carlmurawski", "UCb3fJ09Jw2nUX9TpSiUNBQw"),
        ("He Spoke Style", "@HeSpokeStyle", "UC4A7_ROn-bKRIHaRxfWVaOw"),
    ];

    let mut handles = Vec::new();
    for &(name, handle, cid) in YT_CREATOR_CHANNELS {
        handles.push(std::thread::spawn(move || {
            let feed_url = format!("https://www.youtube.com/feeds/videos.xml?channel_id={cid}");
            curl_get_text(&feed_url, 8)
                .map(|xml| parse_youtube_atom_feed(&xml, name, handle, 4))
                .unwrap_or_default()
        }));
    }

    // Also include curated real X fashion post(s) via public fxtwitter API
    handles.push(std::thread::spawn(move || {
        match import_creator_post_url("https://x.com/tugusecond/status/2136316820172976346") {
            Ok(v) => vec![v],
            Err(_) => Vec::new(),
        }
    }));

    let mut posts: Vec<Value> = Vec::new();
    for h in handles {
        if let Ok(list) = h.join() {
            posts.extend(list);
        }
    }

    // Sort with X multi-photo posts + high-brand-breakdown / high-view posts near the top
    posts.sort_by(|a, b| {
        let ax = a.get("platform").and_then(|v| v.as_str()) == Some("X / Twitter");
        let bx = b.get("platform").and_then(|v| v.as_str()) == Some("X / Twitter");
        let ab = a.get("detected_brands").and_then(|v| v.as_array()).map(|x| x.len()).unwrap_or(0);
        let bb = b.get("detected_brands").and_then(|v| v.as_array()).map(|x| x.len()).unwrap_or(0);
        let av = a.get("views").and_then(|v| v.as_u64()).unwrap_or(0);
        let bv = b.get("views").and_then(|v| v.as_u64()).unwrap_or(0);
        bx.cmp(&ax)
            .then_with(|| (bb > 0).cmp(&(ab > 0)))
            .then_with(|| bv.cmp(&av))
    });

    Ok(json!({
        "ok": true,
        "count": posts.len(),
        "posts": posts,
    }))
}

fn base64_decode_simple(b64: &str) -> Vec<u8> {
    let mut out = Vec::with_capacity((b64.len() * 3) / 4);
    let mut buf: u32 = 0;
    let mut bits: u32 = 0;
    for b in b64.bytes() {
        let val = match b {
            b'A'..=b'Z' => (b - b'A') as u32,
            b'a'..=b'z' => (b - b'a' + 26) as u32,
            b'0'..=b'9' => (b - b'0' + 52) as u32,
            b'+' => 62,
            b'/' => 63,
            b'=' => break,
            _ => continue,
        };
        buf = (buf << 6) | val;
        bits += 6;
        if bits >= 8 {
            bits -= 8;
            out.push(((buf >> bits) & 0xFF) as u8);
        }
    }
    out
}

fn match_ocr_brand_line(line: &str) -> Option<(&'static str, &'static str, &'static str)> {
    let cleaned: String = line
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == ' ' || c == '&' || c == '\'' { c.to_ascii_lowercase() } else { ' ' })
        .collect();
    let norm = cleaned.split_whitespace().collect::<Vec<_>>().join(" ");
    if norm.is_empty() || norm.len() > 38 {
        return None;
    }
    let padded = format!(" {norm} ");
    // Exact / fuzzy brand rules (storeId, displayBrand, localNote)
    if norm == "gu" || padded.contains(" gu ") || norm.starts_with("gu ") {
        return Some(("uniqlo", "GU", "Uniqlo sister brand (Fast Retailing)"));
    }
    if norm.contains("evolver") {
        return Some(("evolvera", "EVOLVERA", "Official EVOLVERA store on ZOZOTOWN via Buyee (ships to EU/NL)"));
    }
    if norm.contains("new era") || norm.contains("newera") || norm == "new ra" || norm.starts_with("new ra ") {
        return Some(("newera", "NEW ERA", "Official EU cap store & Zalando"));
    }
    if norm.contains("zoff") || norm.contains("z0ff") {
        return Some(("zoff", "Zoff", "Japanese eyewear (Ace & Tate / local optical equivalent)"));
    }
    if norm.contains("new balance") || norm.contains("new b") && norm.contains("nce") || norm.contains("new bal") {
        return Some(("newbalance", "New Balance", "Direct NL store & local sneaker shops"));
    }
    if norm == "adder" || norm.starts_with("adder ") || norm == "adrer" || norm.starts_with("adrer ") {
        return Some(("adrer", "ADRER", "Official ADRER store on ZOZOTOWN via Buyee (ships to EU/NL)"));
    }
    if norm.contains("adidas") {
        return Some(("adidas", "adidas", "Direct NL store & local sneaker shops"));
    }
    if norm.contains("uniqlo") {
        return Some(("uniqlo", "UNIQLO", "Direct EU store & flagship locations"));
    }
    if norm.contains("zara") {
        return Some(("zara", "ZARA", "Direct NL store & city center locations"));
    }
    if norm == "cos" || padded.contains(" cos ") {
        return Some(("cos", "COS", "Direct EU store & nearby flagships"));
    }
    if norm.contains("h&m") || norm == "hm" {
        return Some(("hm", "H&M", "Direct NL store & nearby locations"));
    }
    if norm.contains("arket") {
        return Some(("arket", "ARKET", "Direct EU store & nearby flagships"));
    }
    if norm.contains("weekday") {
        return Some(("weekday", "Weekday", "Direct EU store & nearby locations"));
    }
    if norm.contains("carhartt") {
        return Some(("carhartt", "Carhartt WIP", "Direct EU store & nearby locations"));
    }
    if norm.contains("nike") {
        return Some(("nike", "Nike", "Direct NL store & local sneaker shops"));
    }
    if norm.contains("levi") {
        return Some(("levis", "Levi's", "Direct NL store & local denim shops"));
    }
    if norm.contains("massimo") {
        return Some(("massimodutti", "Massimo Dutti", "Direct NL store & nearby locations"));
    }
    if norm.contains("mango") {
        return Some(("mango", "Mango Man", "Direct NL store & nearby locations"));
    }
    if norm.contains("beams") {
        return Some(("beams", "BEAMS", "Japanese label (Global / Google Shop)"));
    }
    if norm.contains("auralee") {
        return Some(("auralee", "AURALEE", "Japanese luxury label (Global / Google Shop)"));
    }
    if norm.contains("salomon") {
        return Some(("salomon", "Salomon", "Direct EU store & sneaker boutiques"));
    }
    if norm.contains("asics") {
        return Some(("asics", "ASICS", "Direct EU store & sneaker boutiques"));
    }
    None
}

fn direct_shop_url_for_ocr_item(store_id: &str, brand: &str, item: &str) -> String {
    let q = if item.is_empty() {
        brand.to_string()
    } else {
        format!("{brand} {item}")
    };
    let enc = url_encode_simple(&q);
    match store_id {
        "newbalance" => format!("https://www.newbalance.nl/en/search?q={}", url_encode_simple(if item.is_empty() { "2002R" } else { item })),
        "newera" => format!("https://www.neweracap.eu/en-eu/search?q={}", url_encode_simple(if item.is_empty() { "9FORTY" } else { item })),
        "adidas" => format!("https://www.adidas.nl/en/search?q={}", url_encode_simple(if item.is_empty() { "Samba OG" } else { item })),
        "nike" => format!("https://www.nike.com/nl/en/w?q={}", url_encode_simple(if item.is_empty() { brand } else { item })),
        "uniqlo" if brand == "GU" => format!("https://www.gu-global.com/jp/ja/search?q={}", url_encode_simple(if item.is_empty() { "blouson" } else { item })),
        "uniqlo" => format!("https://www.uniqlo.com/nl/en/search?q={enc}"),
        "zara" => format!("https://www.zara.com/nl/en/search?searchTerm={enc}"),
        "hm" => format!("https://www2.hm.com/nl_nl/search-results.html?q={enc}"),
        "cos" => format!("https://www.cos.com/en_eur/search.html?q={enc}"),
        "arket" => format!("https://www.arket.com/en_eur/search.html?q={enc}"),
        "weekday" => format!("https://www.weekday.com/en-eu/search/?q={enc}"),
        "evolvera" => "https://buyee.jp/zozo/brand/evolvera".to_string(),
        "adrer" | "adder" => "https://buyee.jp/zozo/brand/adrer".to_string(),
        "zoff" => format!("https://www.zoff.co.jp/shop/goods/search.aspx?keyword={}", url_encode_simple(if item.is_empty() { "boston black" } else { item })),
        _ => format!("https://www.google.com/search?tbm=shop&q={enc}"),
    }
}

pub fn parse_ocr_structured_items(lines: &[String]) -> Vec<Value> {
    let mut items: Vec<Value> = Vec::new();
    let mut cur: Option<(String, String, String, Vec<String>, String)> = None;

    let flush = |cur_opt: &mut Option<(String, String, String, Vec<String>, String)>, out: &mut Vec<Value>| {
        if let Some((store_id, brand, local_note, desc_lines, price)) = cur_opt.take() {
            let clean_desc = desc_lines
                .join(" ")
                .replace("TORTY", "9FORTY")
                .replace("FORTY", "9FORTY")
                .replace("99FORTY", "9FORTY")
                .replace("Vintoge", "Vintage")
                .replace("Semi-Flore", "Semi-Flare")
                .replace("Semi-FIMe", "Semi-Flare")
                .trim()
                .trim_matches('/')
                .trim()
                .to_string();
            let shop_url = direct_shop_url_for_ocr_item(&store_id, &brand, &clean_desc);
            out.push(json!({
                "storeId": store_id,
                "brand": brand,
                "item": if clean_desc.is_empty() { format!("{brand} Featured Piece") } else { clean_desc },
                "price": price,
                "localNote": local_note,
                "shopUrl": shop_url,
            }));
        }
    };

    for raw in lines {
        let l = raw.trim();
        if l.len() < 2 {
            continue;
        }
        if let Some((sid, brand, note)) = match_ocr_brand_line(l) {
            flush(&mut cur, &mut items);
            cur = Some((sid.to_string(), brand.to_string(), note.to_string(), Vec::new(), String::new()));
            continue;
        }
        if let Some((_, _, _, ref mut desc, ref mut price)) = cur {
            let is_price = l.contains('¥') || l.contains('€') || l.contains('$') || l.contains('£')
                || (l.starts_with('*') && l.chars().filter(|c| c.is_ascii_digit()).count() >= 3);
            if is_price && price.is_empty() {
                *price = if l.starts_with('*') { format!("¥{}", l.trim_start_matches('*')) } else { l.to_string() };
            } else {
                // Keep clean English / alphanumeric product text (skip garbled OCR noise)
                let alnum = l.chars().filter(|c| c.is_ascii_alphanumeric()).count();
                if alnum >= 3 && desc.len() < 3 {
                    desc.push(l.to_string());
                }
            }
        }
    }
    flush(&mut cur, &mut items);
    items
}

/// Runs built-in local Windows WinRT OCR on an uploaded/imported outfit-board image (DataURL)
/// using dual-pass upscaling (2x full image + 3x right-side text column) to read baked-in
/// brand names, item labels, and prices with zero API keys and zero cloud uploads.
pub fn ocr_image_data_url(data_url: &str) -> Result<Value, String> {
    let Some((_, b64)) = data_url.split_once("base64,") else {
        return Ok(json!({ "ok": true, "lines": [], "brands": [], "garments": [], "prices": [], "items": [] }));
    };
    let bytes = base64_decode_simple(b64);
    if bytes.len() < 128 {
        return Ok(json!({ "ok": true, "lines": [], "brands": [], "garments": [], "prices": [], "items": [] }));
    }

    #[cfg(not(windows))]
    {
        return Ok(json!({ "ok": true, "lines": [], "brands": [], "garments": [], "prices": [], "items": [] }));
    }

    #[cfg(windows)]
    {
        let ext = if bytes.starts_with(b"\x89PNG") { "png" } else { "jpg" };
        let stamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        let tmp_path = std::env::temp_dir().join(format!("kuro_ocr_{stamp}.{ext}"));
        if std::fs::write(&tmp_path, &bytes).is_err() {
            return Ok(json!({ "ok": true, "lines": [], "brands": [], "garments": [], "prices": [], "items": [] }));
        }
        let path_str = tmp_path.to_string_lossy().replace('\'', "''");
        let ps = format!(
            "Add-Type -AssemblyName System.Drawing; Add-Type -AssemblyName System.Runtime.WindowsRuntime; \
            $null=[Windows.Storage.Streams.RandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]; \
            $null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]; \
            $null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]; \
            $m=([System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'}})[0]; \
            function Aw($t,$r){{$n=$m.MakeGenericMethod($r).Invoke($null,@($t));$n.Wait(-1)|Out-Null;$n.Result}}; \
            $eng=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages(); \
            function RunOcr($p){{ $fs=[System.IO.File]::OpenRead($p); try{{ $ras=[System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($fs); $dec=Aw ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder]); $bmp=Aw ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap]); if($eng){{$res=Aw ($eng.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult]); foreach($l in $res.Lines){{Write-Output $l.Text}}}} }} finally {{ $fs.Dispose() }} }}; \
            $src=[System.Drawing.Image]::FromFile('{path_str}'); \
            $tmpCol='{path_str}_col.png'; $tmpFull='{path_str}_full.png'; \
            try{{ \
              $rx=[int]($src.Width*0.75); $rw=$src.Width-$rx; \
              if($rw -gt 60){{ $sc=3.0; $up=New-Object System.Drawing.Bitmap([int]($rw*$sc),[int]($src.Height*$sc)); $g=[System.Drawing.Graphics]::FromImage($up); $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; $g.DrawImage($src,(New-Object System.Drawing.Rectangle(0,0,$up.Width,$up.Height)),(New-Object System.Drawing.Rectangle($rx,0,$rw,$src.Height)),[System.Drawing.GraphicsUnit]::Pixel); $g.Dispose(); $up.Save($tmpCol,[System.Drawing.Imaging.ImageFormat]::Png); $up.Dispose(); RunOcr $tmpCol }}; \
              $sc2=if($src.Width -lt 1000){{2.0}}else{{1.0}}; $up2=New-Object System.Drawing.Bitmap([int]($src.Width*$sc2),[int]($src.Height*$sc2)); $g2=[System.Drawing.Graphics]::FromImage($up2); $g2.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; $g2.DrawImage($src,0,0,$up2.Width,$up2.Height); $g2.Dispose(); $up2.Save($tmpFull,[System.Drawing.Imaging.ImageFormat]::Png); $up2.Dispose(); Write-Output '---FULL---'; RunOcr $tmpFull \
            }} finally {{ $src.Dispose(); Remove-Item -Force $tmpCol,$tmpFull -ErrorAction SilentlyContinue }}"
        );

        let mut cmd = Command::new("powershell");
        cmd.args(["-NoProfile", "-NonInteractive", "-Command", &ps]);
        no_window(&mut cmd);
        let out = cmd.output();
        let _ = std::fs::remove_file(&tmp_path);

        let raw_text = out
            .ok()
            .filter(|o| o.status.success())
            .and_then(|o| String::from_utf8(o.stdout).ok())
            .unwrap_or_default();

        let (col_part, full_part) = raw_text.split_once("---FULL---").unwrap_or((&raw_text, ""));
        let col_lines: Vec<String> = col_part.lines().map(|l| l.trim().to_string()).filter(|l| l.len() >= 2).collect();
        let full_lines: Vec<String> = full_part.lines().map(|l| l.trim().to_string()).filter(|l| l.len() >= 2).collect();

        // Parse structured brand/item blocks from right-column pass first (cleanest for split boards), falling back to full pass
        let col_items = parse_ocr_structured_items(&col_lines);
        let full_items = parse_ocr_structured_items(&full_lines);
        let items = if col_items.len() >= full_items.len() { col_items } else { full_items };

        let mut lines: Vec<String> = Vec::new();
        let mut seen_l = HashSet::new();
        for l in col_lines.into_iter().chain(full_lines.into_iter()) {
            let key = l.to_lowercase();
            if seen_l.insert(key) && lines.len() < 50 {
                lines.push(l);
            }
        }
        let joined = lines.join("\n");
        let (brands, garments) = extract_brands_and_garments_from_caption(&joined);
        let mut brand_objs: Vec<Value> = brands
            .into_iter()
            .map(|(id, name)| json!({ "storeId": id, "name": name }))
            .collect();
        // Ensure brands discovered by structured OCR (e.g. GU, Zoff, New Era, New Balance, EVOLVERA, ADDER) appear in brands list too
        let mut seen_bid: HashSet<String> = brand_objs
            .iter()
            .filter_map(|v| v.get("name").and_then(|x| x.as_str()).map(|s| s.to_lowercase()))
            .collect();
        for it in &items {
            if let (Some(sid), Some(bn)) = (it.get("storeId").and_then(|x| x.as_str()), it.get("brand").and_then(|x| x.as_str())) {
                if seen_bid.insert(bn.to_lowercase()) {
                    brand_objs.push(json!({ "storeId": sid, "name": bn }));
                }
            }
        }

        // Extract price mentions (¥5,990, €49, $60, £35)
        let mut prices: Vec<String> = Vec::new();
        for l in &lines {
            if l.contains('¥') || l.contains('€') || l.contains('$') || l.contains('£') || l.contains("JPY") || l.contains("EUR") {
                prices.push(l.clone());
            }
        }

        Ok(json!({
            "ok": true,
            "lines": lines,
            "brands": brand_objs,
            "garments": garments,
            "prices": prices,
            "items": items,
        }))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn classifies_fashion_and_thrift_stores_accurately() {
        assert_eq!(classify_fashion_shop("UNIQLO Kalverstraat", "clothes", ""), ("High-Street", false));
        assert_eq!(classify_fashion_shop("H&M", "clothes", ""), ("High-Street", false));
        assert_eq!(classify_fashion_shop("Zara", "clothes", ""), ("High-Street", false));
        assert_eq!(classify_fashion_shop("C&A", "clothes", ""), ("High-Street", false));
        assert_eq!(classify_fashion_shop("Levi's Store", "clothes", ""), ("High-Street", false));
        assert_eq!(classify_fashion_shop("Episode Vintage", "clothes", ""), ("Thrift & Vintage", true));
        assert_eq!(classify_fashion_shop("RataPlan Kringloop", "second_hand", "only"), ("Thrift & Vintage", true));
        assert_eq!(classify_fashion_shop("ReShare Store", "charity", ""), ("Thrift & Vintage", true));
        assert_eq!(classify_fashion_shop("Harry Rosen", "clothes", ""), ("Menswear & Boutique", false));
        assert_eq!(store_site_for_name("UNIQLO", "nl"), "https://www.uniqlo.com/nl/en/men");
        assert_eq!(store_site_for_name("Harry Rosen", "ca"), "https://www.harryrosen.com/");
        assert_eq!(classify_season_bucket(4.5), "cold");
        assert_eq!(classify_season_bucket(13.0), "cool");
        assert_eq!(classify_season_bucket(19.5), "mild");
        assert_eq!(classify_season_bucket(26.0), "warm");
        assert_eq!(weather_code_label(61), ("Rain", true));
    }

    #[test]
    fn parses_live_multi_store_search_payloads() {
        let cos_json = r#"{"products":[{"articleCode":"12345","title":"Relaxed Merino Sweater","price":"89,00 EUR","link":"/en_eur/men/p.12345.html","image":[{"src":"//lp.cos.com/test.jpg"}]}]}"#;
        let cos_items = parse_hm_group_display_json(cos_json, "cos", "COS", "https://www.cos.com", "Top");
        assert_eq!(cos_items.len(), 1);
        assert_eq!(cos_items[0]["storeId"], "cos");
        assert_eq!(cos_items[0]["priceEur"], 89.0);
        assert_eq!(cos_items[0]["productImg"], "https://lp.cos.com/test.jpg");

        let uq_json = r#"{"result":{"items":[{"productId":"E460123-000","name":"Heavyweight Hoodie","prices":{"base":{"value":49.9}},"images":{"main":{"09":{"image":"https://image.uniqlo.com/h.jpg"}}}}]}}"#;
        let uq_items = parse_uniqlo_commerce_json(uq_json, "Top");
        assert_eq!(uq_items.len(), 1);
        assert_eq!(uq_items[0]["storeId"], "uniqlo");
        assert_eq!(uq_items[0]["priceEur"], 49.9);

        let flags = verified_nl_flagship_stores();
        assert!(flags.len() >= 90);
        assert!(flags.iter().any(|(n, ..)| n.contains("UNIQLO Kalverstraat")));
        assert!(flags.iter().any(|(n, ..)| n.contains("COS Hartenstraat")));
        assert!(flags.iter().any(|(n, ..)| n.contains("ARKET Koningsplein")));
        assert!(flags.iter().any(|(n, ..)| n.contains("Patta Zeedijk")));
        assert_eq!(brand_key_for_name("UNIQLO Kalverstraat", false), "uniqlo");
        assert_eq!(brand_key_for_name("Patta Zeedijk", false), "patta");

        let (brands, garments) = extract_brands_and_garments_from_caption(
            "Winter Fit: Uniqlo merino knit, COS wide trousers, Carhartt chore jacket, Adidas Samba"
        );
        assert!(brands.iter().any(|(id, _)| id == "uniqlo"));
        assert!(brands.iter().any(|(id, _)| id == "cos"));
        assert!(brands.iter().any(|(id, _)| id == "carhartt"));
        assert!(brands.iter().any(|(id, _)| id == "adidas"));
        assert!(garments.iter().any(|g| g.contains("merino")));
        assert!(garments.iter().any(|g| g.contains("wide trousers")));

        let sample_ocr: Vec<String> = vec![
            "- GU".into(),
            "- EVOLVERA".into(),
            "Vintoge Button-Fly".into(),
            "Semi-Flore Denim /".into(),
            "- EVOLVERA".into(),
            "Belt One Shoulder Bag /".into(),
            "- NEWERA".into(),
            "MLB TORTY".into(),
            "- Zoff".into(),
            "- New Balance".into(),
            "2002R".into(),
        ];
        let parsed_items = parse_ocr_structured_items(&sample_ocr);
        assert_eq!(parsed_items.len(), 6);
        assert_eq!(parsed_items[0]["brand"], "GU");
        assert_eq!(parsed_items[1]["brand"], "EVOLVERA");
        assert!(parsed_items[1]["item"].as_str().unwrap_or("").contains("Vintage Button-Fly Semi-Flare Denim"));
        assert_eq!(parsed_items[3]["brand"], "NEW ERA");
        assert!(parsed_items[3]["item"].as_str().unwrap_or("").contains("9FORTY"));
        assert_eq!(parsed_items[4]["brand"], "Zoff");
        assert_eq!(parsed_items[5]["brand"], "New Balance");
        assert_eq!(parsed_items[5]["item"], "2002R");
    }
}
