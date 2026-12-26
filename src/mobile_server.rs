use serde_json::{json, Value};
use std::fs;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream, UdpSocket};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::thread;
use std::time::Duration;

static SERVER_RUNNING: AtomicBool = AtomicBool::new(false);
static SERVER_INFO: std::sync::OnceLock<Mutex<Option<(String, u16)>>> = std::sync::OnceLock::new();

fn info_lock() -> &'static Mutex<Option<(String, u16)>> {
    SERVER_INFO.get_or_init(|| Mutex::new(None))
}

pub fn detect_lan_ip() -> String {
    if let Ok(sock) = UdpSocket::bind("0.0.0.0:0") {
        if sock.connect("8.8.8.8:80").is_ok() {
            if let Ok(addr) = sock.local_addr() {
                return addr.ip().to_string();
            }
        }
    }
    "127.0.0.1".to_string()
}

fn static_asset(path: &str) -> Option<(&'static str, &'static [u8])> {
    match path {
        "/" | "/index.html" => Some(("text/html; charset=utf-8", include_bytes!("../ui/index.html"))),
        "/styles.css" => Some(("text/css; charset=utf-8", include_bytes!("../ui/styles.css"))),
        "/manifest.json" => Some(("application/manifest+json; charset=utf-8", include_bytes!("../ui/manifest.json"))),
        "/sw.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/sw.js"))),
        "/icon-192.png" => Some(("image/png", include_bytes!("../ui/icon-192.png"))),
        "/icon-512.png" => Some(("image/png", include_bytes!("../ui/icon-512.png"))),
        "/looks/leehk_henley.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/leehk_henley.jpg"))),
        "/looks/sggen_moss_knit.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/sggen_moss_knit.jpg"))),
        "/looks/look_sggen_chore.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/look_sggen_chore.jpg"))),
        "/looks/look_sousa_knit.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/look_sousa_knit.jpg"))),
        "/looks/look_sousa_hoodie.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/look_sousa_hoodie.jpg"))),
        "/looks/look_seoul_jacket.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/look_seoul_jacket.jpg"))),
        "/looks/look_overcoat.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/look_overcoat.jpg"))),
        "/looks/look_old_money.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/look_old_money.jpg"))),
        "/looks/look_thrift_jacket.jpg" => Some(("image/jpeg", include_bytes!("../ui/looks/look_thrift_jacket.jpg"))),
        "/models/model_studio_full.jpg" => Some(("image/jpeg", include_bytes!("../ui/models/model_studio_full.jpg"))),
        "/models/model_studio_coat.jpg" => Some(("image/jpeg", include_bytes!("../ui/models/model_studio_coat.jpg"))),
        "/models/model_korean_knit.jpg" => Some(("image/jpeg", include_bytes!("../ui/models/model_korean_knit.jpg"))),
        "/models/model_athletic_tee.jpg" => Some(("image/jpeg", include_bytes!("../ui/models/model_athletic_tee.jpg"))),
        "/garments/g_knit.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_knit.jpg"))),
        "/garments/g_denim.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_denim.jpg"))),
        "/garments/g_trousers.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_trousers.jpg"))),
        "/garments/g_watch.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_watch.jpg"))),
        "/garments/g_loafers.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_loafers.jpg"))),
        "/garments/g_suede.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_suede.jpg"))),
        "/garments/g_sneakers.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_sneakers.jpg"))),
        "/garments/g_hoodie.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_hoodie.jpg"))),
        "/garments/g_coat.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_coat.jpg"))),
        "/garments/g_jacket.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_jacket.jpg"))),
        "/garments/g_tee.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_tee.jpg"))),
        "/garments/g_acc.jpg" => Some(("image/jpeg", include_bytes!("../ui/garments/g_acc.jpg"))),
        "/vendor/leaflet.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/vendor/leaflet.js"))),
        "/vendor/leaflet.css" => Some(("text/css; charset=utf-8", include_bytes!("../ui/vendor/leaflet.css"))),
        "/js/live_catalog.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/live_catalog.js"))),
        "/js/extra_collections.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/extra_collections.js"))),
        "/js/creator_originals.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/creator_originals.js"))),
        "/js/fashion_data.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/fashion_data.js"))),
        "/js/store_rack.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/store_rack.js"))),
        "/js/color_engine.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/color_engine.js"))),
        "/js/outfit_generator.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/outfit_generator.js"))),
        "/js/style_intel.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/style_intel.js"))),
        "/js/style_mastery.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/style_mastery.js"))),
        "/js/tryon_studio.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/tryon_studio.js"))),
        "/js/qr_mini.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/qr_mini.js"))),
        "/js/app.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/app.js"))),
        "/js/kuro_boost.js" => Some(("application/javascript; charset=utf-8", include_bytes!("../ui/js/kuro_boost.js"))),
        _ => None,
    }
}

fn url_decode_simple(s: &str) -> String {
    let bytes = s.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let Ok(hex) = std::str::from_utf8(&bytes[i + 1..i + 3]) {
                if let Ok(v) = u8::from_str_radix(hex, 16) {
                    out.push(v);
                    i += 3;
                    continue;
                }
            }
        }
        if bytes[i] == b'+' {
            out.push(b' ');
        } else {
            out.push(bytes[i]);
        }
        i += 1;
    }
    String::from_utf8_lossy(&out).to_string()
}

fn send_response(stream: &mut TcpStream, status: &str, content_type: &str, body: &[u8]) {
    let header = format!(
        "HTTP/1.1 {status}\r\nContent-Type: {content_type}\r\nContent-Length: {}\r\nCache-Control: no-cache\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\nConnection: close\r\n\r\n",
        body.len()
    );
    let _ = stream.write_all(header.as_bytes());
    let _ = stream.write_all(body);
    let _ = stream.flush();
}

fn handle_client(mut stream: TcpStream, save_path: &PathBuf) {
    let _ = stream.set_read_timeout(Some(Duration::from_secs(5)));
    let _ = stream.set_write_timeout(Some(Duration::from_secs(5)));

    let mut buf = Vec::with_capacity(16384);
    let mut chunk = [0u8; 8192];
    let mut header_end: Option<usize> = None;
    let mut content_len: usize = 0;

    loop {
        match stream.read(&mut chunk) {
            Ok(0) => break,
            Ok(n) => {
                buf.extend_from_slice(&chunk[..n]);
                if buf.len() > 8 * 1024 * 1024 {
                    send_response(&mut stream, "413 Payload Too Large", "text/plain", b"Payload too large");
                    return;
                }
                if header_end.is_none() {
                    if let Some(pos) = buf.windows(4).position(|w| w == b"\r\n\r\n") {
                        header_end = Some(pos + 4);
                        let hdr_str = String::from_utf8_lossy(&buf[..pos]);
                        for line in hdr_str.lines() {
                            if let Some((k, v)) = line.split_once(':') {
                                if k.trim().eq_ignore_ascii_case("content-length") {
                                    content_len = v.trim().parse::<usize>().unwrap_or(0);
                                }
                            }
                        }
                    }
                }
                if let Some(he) = header_end {
                    if buf.len() >= he + content_len {
                        break;
                    }
                }
            }
            Err(_) => break,
        }
    }

    let Some(he) = header_end else {
        return;
    };
    let hdr_str = String::from_utf8_lossy(&buf[..he]);
    let first_line = hdr_str.lines().next().unwrap_or("");
    let mut parts = first_line.split_whitespace();
    let method = parts.next().unwrap_or("GET");
    let raw_path = parts.next().unwrap_or("/");
    let path = raw_path.split('?').next().unwrap_or("/");

    if method == "OPTIONS" {
        send_response(&mut stream, "204 No Content", "text/plain", b"");
        return;
    }

    if path == "/api/weather" && method == "GET" {
        let city = raw_path
            .split("city=")
            .nth(1)
            .unwrap_or("Amsterdam")
            .split('&')
            .next()
            .unwrap_or("Amsterdam")
            .replace('+', " ")
            .replace("%20", " ");
        let res = crate::stores::fetch_weather_for_city(&city)
            .unwrap_or_else(|e| json!({ "ok": false, "error": e }));
        let body = serde_json::to_string(&res).unwrap_or_else(|_| "{}".to_string());
        send_response(&mut stream, "200 OK", "application/json; charset=utf-8", body.as_bytes());
        return;
    }

    if path == "/api/proxy-img" && method == "GET" {
        let raw_u = raw_path.split("url=").nth(1).unwrap_or("").split('&').next().unwrap_or("");
        let decoded = url_decode_simple(raw_u);
        match crate::stores::fetch_image_data_url(&decoded) {
            Ok(data_url) => {
                let body = serde_json::to_string(&json!({ "ok": true, "dataUrl": data_url })).unwrap_or_else(|_| "{}".to_string());
                send_response(&mut stream, "200 OK", "application/json; charset=utf-8", body.as_bytes());
            }
            Err(e) => {
                let body = serde_json::to_string(&json!({ "ok": false, "error": e })).unwrap_or_else(|_| "{}".to_string());
                send_response(&mut stream, "400 Bad Request", "application/json; charset=utf-8", body.as_bytes());
            }
        }
        return;
    }

    if path == "/api/nearby-stores" && method == "GET" {
        let q = raw_path
            .split("q=")
            .nth(1)
            .unwrap_or("Amsterdam")
            .split('&')
            .next()
            .unwrap_or("Amsterdam")
            .replace('+', " ")
            .replace("%20", " ");
        let radius_km = raw_path
            .split("radius=")
            .nth(1)
            .and_then(|s| s.split('&').next())
            .and_then(|s| s.parse::<f64>().ok());
        let res = crate::stores::find_nearby_fashion_stores(&q, radius_km)
            .unwrap_or_else(|e| json!({ "ok": false, "error": e, "stores": [] }));
        let body = serde_json::to_string(&res).unwrap_or_else(|_| "{}".to_string());
        send_response(&mut stream, "200 OK", "application/json; charset=utf-8", body.as_bytes());
        return;
    }

    if path == "/api/state" {
        if method == "GET" {
            let body = if save_path.is_file() {
                fs::read_to_string(save_path).unwrap_or_else(|_| "{}".to_string())
            } else {
                "{}".to_string()
            };
            send_response(&mut stream, "200 OK", "application/json; charset=utf-8", body.as_bytes());
            return;
        }
        if method == "POST" {
            let body_bytes = &buf[he..buf.len().min(he + content_len)];
            if let Ok(parsed) = serde_json::from_slice::<Value>(body_bytes) {
                if let Ok(pretty) = serde_json::to_string_pretty(&parsed) {
                    let _ = fs::write(save_path, pretty);
                    send_response(&mut stream, "200 OK", "application/json", br#"{"ok":true}"#);
                    return;
                }
            }
            send_response(&mut stream, "400 Bad Request", "application/json", br#"{"ok":false,"error":"Invalid JSON"}"#);
            return;
        }
    }

    if let Some((mime, bytes)) = static_asset(path) {
        send_response(&mut stream, "200 OK", mime, bytes);
    } else {
        send_response(&mut stream, "404 Not Found", "text/plain", b"Not Found");
    }
}

pub fn start_mobile_server(save_path: PathBuf) -> Value {
    if SERVER_RUNNING.load(Ordering::SeqCst) {
        if let Ok(guard) = info_lock().lock() {
            if let Some((ip, port)) = guard.as_ref() {
                return json!({
                    "ok": true,
                    "running": true,
                    "ip": ip,
                    "port": port,
                    "url": format!("http://{ip}:{port}"),
                });
            }
        }
    }

    let mut listener_opt = None;
    let mut bound_port = 7575u16;
    for port in [7575u16, 7576, 7577, 8575] {
        if let Ok(l) = TcpListener::bind(("0.0.0.0", port)) {
            bound_port = port;
            listener_opt = Some(l);
            break;
        }
    }

    let Some(listener) = listener_opt else {
        return json!({
            "ok": false,
            "running": false,
            "error": "Could not bind LAN port 7575-7577.",
        });
    };

    let _ = listener.set_nonblocking(true);
    let ip = detect_lan_ip();
    SERVER_RUNNING.store(true, Ordering::SeqCst);
    if let Ok(mut guard) = info_lock().lock() {
        *guard = Some((ip.clone(), bound_port));
    }

    thread::spawn(move || {
        while SERVER_RUNNING.load(Ordering::SeqCst) {
            match listener.accept() {
                Ok((stream, _)) => {
                    let sp = save_path.clone();
                    thread::spawn(move || handle_client(stream, &sp));
                }
                Err(ref e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                    thread::sleep(Duration::from_millis(60));
                }
                Err(_) => {
                    thread::sleep(Duration::from_millis(120));
                }
            }
        }
    });

    json!({
        "ok": true,
        "running": true,
        "ip": ip,
        "port": bound_port,
        "url": format!("http://{ip}:{bound_port}"),
    })
}

pub fn stop_mobile_server() -> Value {
    SERVER_RUNNING.store(false, Ordering::SeqCst);
    if let Ok(mut guard) = info_lock().lock() {
        *guard = None;
    }
    json!({ "ok": true, "running": false })
}

pub fn get_mobile_server_status() -> Value {
    let running = SERVER_RUNNING.load(Ordering::SeqCst);
    if running {
        if let Ok(guard) = info_lock().lock() {
            if let Some((ip, port)) = guard.as_ref() {
                return json!({
                    "ok": true,
                    "running": true,
                    "ip": ip,
                    "port": port,
                    "url": format!("http://{ip}:{port}"),
                });
            }
        }
    }
    json!({ "ok": true, "running": false, "ip": detect_lan_ip(), "port": 7575 })
}
