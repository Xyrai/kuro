use serde_json::{json, Value};
use std::fs;
use std::process::Command;
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

#[cfg(windows)]
fn no_window(cmd: &mut Command) -> &mut Command {
    use std::os::windows::process::CommandExt;
    cmd.creation_flags(0x08000000)
}

#[cfg(not(windows))]
fn no_window(cmd: &mut Command) -> &mut Command {
    cmd
}

fn temp_json_path(tag: &str) -> std::path::PathBuf {
    let ts = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    std::env::temp_dir().join(format!("kuro_{tag}_{ts}.json"))
}

fn curl_json_post(url: &str, auth_header: &str, payload: &Value, timeout_secs: u32) -> Result<Value, String> {
    let tmp = temp_json_path("vton_req");
    let body = serde_json::to_string(payload).map_err(|e| format!("JSON encode error: {e}"))?;
    fs::write(&tmp, body).map_err(|e| format!("Temp payload write failed: {e}"))?;

    let mut cmd = Command::new("curl");
    cmd.args([
        "-sS",
        "-L",
        "--max-time",
        &timeout_secs.to_string(),
        "-H",
        auth_header,
        "-H",
        "Content-Type: application/json",
        "-X",
        "POST",
        "--data-binary",
        &format!("@{}", tmp.to_string_lossy()),
        url,
    ]);
    no_window(&mut cmd);
    let out = cmd.output();
    let _ = fs::remove_file(&tmp);

    let out = out.map_err(|e| format!("Failed to run curl: {e}"))?;
    if !out.status.success() {
        let stderr = String::from_utf8_lossy(&out.stderr);
        return Err(format!("Network request failed: {}", stderr.trim()));
    }
    let raw = String::from_utf8_lossy(&out.stdout);
    serde_json::from_str::<Value>(&raw).map_err(|e| format!("Invalid API response ({e}): {}", &raw[..raw.len().min(220)]))
}

fn curl_json_get(url: &str, auth_header: &str, timeout_secs: u32) -> Result<Value, String> {
    let mut cmd = Command::new("curl");
    cmd.args([
        "-sS",
        "-L",
        "--max-time",
        &timeout_secs.to_string(),
        "-H",
        auth_header,
        "-H",
        "Accept: application/json",
        url,
    ]);
    no_window(&mut cmd);
    let out = cmd.output().map_err(|e| format!("Failed to run curl: {e}"))?;
    if !out.status.success() {
        return Err("Polling request failed.".to_string());
    }
    let raw = String::from_utf8_lossy(&out.stdout);
    serde_json::from_str::<Value>(&raw).map_err(|e| format!("Invalid poll response: {e}"))
}

fn download_as_data_url(url: &str) -> Result<String, String> {
    if url.starts_with("data:image/") {
        return Ok(url.to_string());
    }
    let mut cmd = Command::new("curl");
    cmd.args(["-sS", "-L", "--max-time", "30", url]);
    no_window(&mut cmd);
    let out = cmd.output().map_err(|e| format!("Image download failed: {e}"))?;
    if !out.status.success() || out.stdout.is_empty() {
        return Err("Could not download generated try-on image.".to_string());
    }
    let bytes = &out.stdout;
    let mime = if bytes.starts_with(&[0x89, 0x50, 0x4E, 0x47]) {
        "image/png"
    } else if bytes.starts_with(&[0x52, 0x49, 0x46, 0x46]) {
        "image/webp"
    } else {
        "image/jpeg"
    };
    let b64 = base64_encode(bytes);
    Ok(format!("data:{mime};base64,{b64}"))
}

pub fn base64_encode(data: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(((data.len() + 2) / 3) * 4);
    for chunk in data.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((n >> 18) & 63) as usize] as char);
        out.push(TABLE[((n >> 12) & 63) as usize] as char);
        out.push(if chunk.len() > 1 { TABLE[((n >> 6) & 63) as usize] as char } else { '=' });
        out.push(if chunk.len() > 2 { TABLE[(n & 63) as usize] as char } else { '=' });
    }
    out
}

/// Runs neural virtual try-on via user-provided Fal.ai or Replicate API key and returns a DataURL image.
pub fn run_neural_vton(
    provider: &str,
    api_key: &str,
    person_data_url: &str,
    garment_data_url: &str,
    category: &str,
    garment_desc: &str,
) -> Result<Value, String> {
    let key = api_key.trim();
    if key.is_empty() {
        return Err("Enter your Fal.ai or Replicate API key first.".to_string());
    }
    if !person_data_url.starts_with("data:image/") || !garment_data_url.starts_with("data:image/") {
        return Err("Upload both a person photo and a garment photo before running neural try-on.".to_string());
    }

    match provider {
        "fal" => {
            let fal_cat = match category {
                "bottoms" => "bottoms",
                "one-pieces" => "one-pieces",
                _ => "tops",
            };
            let payload = json!({
                "model_image": person_data_url,
                "garment_image": garment_data_url,
                "category": fal_cat,
                "mode": "balanced"
            });
            let auth = format!("Authorization: Key {key}");
            let res = curl_json_post("https://fal.run/fal-ai/fashn/tryon/v1.5", &auth, &payload, 95)?;
            let img_url = res
                .get("images")
                .and_then(|v| v.as_array())
                .and_then(|a| a.first())
                .and_then(|o| o.get("url"))
                .and_then(|u| u.as_str())
                .or_else(|| res.get("image").and_then(|o| o.get("url")).and_then(|u| u.as_str()));

            if let Some(u) = img_url {
                let data_url = download_as_data_url(u)?;
                return Ok(json!({ "ok": true, "provider": "fal", "image_data_url": data_url }));
            }
            let detail = res.get("detail").or_else(|| res.get("error")).map(|v| v.to_string()).unwrap_or_else(|| "Unexpected Fal.ai response".to_string());
            Err(format!("Fal.ai try-on error: {detail}"))
        }
        "replicate" => {
            let rep_cat = match category {
                "bottoms" => "lower_body",
                "one-pieces" => "dresses",
                _ => "upper_body",
            };
            let desc = if garment_desc.trim().is_empty() {
                "tailored minimalist menswear garment"
            } else {
                garment_desc.trim()
            };
            let payload = json!({
                "version": "c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4",
                "input": {
                    "human_img": person_data_url,
                    "garm_img": garment_data_url,
                    "garment_des": desc,
                    "category": rep_cat,
                    "crop": false,
                    "steps": 30
                }
            });
            let auth = format!("Authorization: Bearer {key}");
            let created = curl_json_post("https://api.replicate.com/v1/predictions", &auth, &payload, 35)?;
            let Some(poll_url) = created.get("urls").and_then(|u| u.get("get")).and_then(|s| s.as_str()) else {
                let detail = created.get("detail").map(|v| v.to_string()).unwrap_or_else(|| "Could not start Replicate prediction".to_string());
                return Err(format!("Replicate error: {detail}"));
            };

            for _ in 0..35 {
                thread::sleep(Duration::from_secs(2));
                let st = curl_json_get(poll_url, &auth, 15)?;
                let status = st.get("status").and_then(|s| s.as_str()).unwrap_or("");
                if status == "succeeded" {
                    let out_url = st
                        .get("output")
                        .and_then(|v| v.as_str())
                        .or_else(|| st.get("output").and_then(|v| v.as_array()).and_then(|a| a.first()).and_then(|s| s.as_str()));
                    if let Some(u) = out_url {
                        let data_url = download_as_data_url(u)?;
                        return Ok(json!({ "ok": true, "provider": "replicate", "image_data_url": data_url }));
                    }
                    return Err("Replicate succeeded without an output image URL.".to_string());
                }
                if status == "failed" || status == "canceled" {
                    let err_msg = st.get("error").and_then(|e| e.as_str()).unwrap_or("Prediction failed");
                    return Err(format!("Replicate IDM-VTON failed: {err_msg}"));
                }
            }
            Err("Neural try-on timed out after 70s. Please retry.".to_string())
        }
        _ => Err("Unsupported VTON provider. Choose 'fal' or 'replicate'.".to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn encodes_base64_accurately() {
        assert_eq!(base64_encode(b"kuro"), "a3Vybw==");
        assert_eq!(base64_encode(b"fit"), "Zml0");
        assert_eq!(base64_encode(b"vton!"), "dnRvbiE=");
    }
}
