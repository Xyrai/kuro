/* Kuro Pro Suite - Global Ctrl+K Spotlight, Mouse Back/Forward History & Pro Keyboard Shortcuts */
(() => {
  let open = false;
  let activeIdx = 0;
  let results = [];
  let overlay = null;
  const hist = [];
  let histIdx = -1;
  let restoring = false;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function snapshotNow() {
    const st = window.__KURO_API__?.getState();
    if (!st) return null;
    return {
      activeView: st.activeView || "inspo",
      looksTab: st.looksTab || "outfits",
      openLookId: st.openLookId || null,
      fitSearch: st.fitSearch || "",
      storesTab: st.storesTab || "map",
      closetTab: st.closetTab || "owned",
      masteryTab: st.masteryTab || "season",
    };
  }

  function sameSnap(a, b) {
    return a && b
      && a.activeView === b.activeView
      && a.looksTab === b.looksTab
      && a.openLookId === b.openLookId
      && a.fitSearch === b.fitSearch
      && a.storesTab === b.storesTab
      && a.closetTab === b.closetTab
      && a.masteryTab === b.masteryTab;
  }

  function updateHistButtons() {
    const b = document.getElementById("btn-kuro-back");
    const f = document.getElementById("btn-kuro-fwd");
    if (b) b.disabled = histIdx <= 0;
    if (f) f.disabled = histIdx < 0 || histIdx >= hist.length - 1;
  }

  function recordSnapshot() {
    if (restoring) return;
    const snap = snapshotNow();
    if (!snap) return;
    if (histIdx >= 0 && sameSnap(hist[histIdx], snap)) return;
    hist.splice(histIdx + 1);
    hist.push(snap);
    if (hist.length > 60) hist.shift();
    histIdx = hist.length - 1;
    try {
      if (hist.length === 1) window.history.replaceState({ kuroIdx: histIdx }, "");
      else window.history.pushState({ kuroIdx: histIdx }, "");
    } catch (_) {}
    updateHistButtons();
  }

  function applyHistoryIndex(targetIdx) {
    if (targetIdx < 0 || targetIdx >= hist.length) return;
    histIdx = targetIdx;
    restoring = true;
    try {
      window.__KURO_API__?.restoreSnapshot(hist[histIdx]);
    } finally {
      setTimeout(() => { restoring = false; updateHistButtons(); }, 50);
    }
    updateHistButtons();
  }

  let lastNavAt = 0;
  function navGo(delta) {
    const now = Date.now();
    if (now - lastNavAt < 90) return;
    const next = histIdx + delta;
    if (next < 0 || next >= hist.length) return;
    lastNavAt = now;
    applyHistoryIndex(next);
    try { window.history.replaceState({ kuroIdx: histIdx }, ""); } catch (_) {}
  }

  window.__KURO_RECORD_NAV__ = recordSnapshot;

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.className = "kuro-cmdk-backdrop hidden";
    overlay.innerHTML = `
      <div class="kuro-cmdk-dialog" role="dialog" aria-label="Kuro Quick Search">
        <div class="kuro-cmdk-input-row">
          <span class="kuro-cmdk-ico">⌘</span>
          <input id="kuro-cmdk-input" class="kuro-cmdk-input" type="text" placeholder="Search 142 creators (@leehk.k, @tugusecond), 607 store pieces, outfits, actions..." autocomplete="off" spellcheck="false" />
          <kbd class="kuro-cmdk-esc">ESC</kbd>
        </div>
        <div class="kuro-cmdk-list" id="kuro-cmdk-list"></div>
        <div class="kuro-cmdk-foot">
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>Enter</kbd> Open / Wear</span>
          <span><kbd>S</kbd> Shuffle Fits</span>
          <span><kbd>1-6</kbd> Views</span>
          <span><kbd>Mouse Back / Alt+←</kbd> History</span>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) closePalette(); });
    const inp = overlay.querySelector("#kuro-cmdk-input");
    inp.addEventListener("input", () => { activeIdx = 0; renderResults(inp.value); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); activeIdx = Math.min(Math.max(0, results.length - 1), activeIdx + 1); highlight(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); activeIdx = Math.max(0, activeIdx - 1); highlight(); }
      else if (e.key === "Enter") { e.preventDefault(); if (results[activeIdx]) runItem(results[activeIdx]); }
      else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
    });
    return overlay;
  }

  function buildIndex() {
    const api = window.__KURO_API__;
    if (!api) return [];
    const items = [
      { kind: "Action", title: "Match Outfit From Photo (CV + Local OCR)", sub: "Drop or Ctrl+V any IG / TikTok / X outfit board", run: () => api.openMatchPhoto() },
      { kind: "Action", title: "Shuffle Fresh Store Outfit Combos", sub: "Generate new direct-buy local store outfits", run: () => api.shuffleFits() },
      { kind: "View", title: "Style Creators (142 Creators · 40 Original Photos)", sub: "@leehk.k, @sg.gen, Sousa, @tugusecond, @timdessaint & more", run: () => api.openLooksTab("creators") },
      { kind: "View", title: "Real Posts (Live YouTube + X Feed)", sub: "Live posts from 29 verified fashion creators + URL importer", run: () => api.openLooksTab("posts") },
      { kind: "View", title: "Fit Studio (On-Model Stack + Men/Women/Unisex)", sub: "Try on real store pieces side by side", run: () => api.switchView("tryon") },
      { kind: "View", title: "Mix Lab (Lock Any Piece -> 6 Pairings)", sub: "Build 95+ scored outfits around one garment", run: () => api.switchView("builder") },
      { kind: "View", title: "Nearby Fashion Stores Map (Worldwide)", sub: "Auto-discovers every clothing store, mall & thrift shop nearby", run: () => api.switchView("stores") },
      { kind: "View", title: "In-Store Walking Route & Try-On Checklist", sub: "Grouped by closest physical store with Google Maps route", run: () => api.openShoppingRoute() },
      { kind: "View", title: "Style IQ (Color Season, Fit Rater & Capsule)", sub: "Analyze undertones, rate your fit & build a capsule", run: () => api.switchView("mastery") },
      { kind: "Action", title: "Toggle Light Editorial / Midnight Dark Theme", sub: "Instant theme switch", run: () => api.toggleTheme() },
    ];

    (api.getAllCreators() || []).forEach((c) => {
      const crKey = (c.handle || "").split("(")[0].trim();
      items.push({
        kind: c.isOriginalCreatorPhoto ? "Original" : "Creator",
        title: `${c.handle} (${c.platform})`,
        sub: `${c.styleName} · ${c.formula || ""}`.slice(0, 96),
        run: () => api.openCreatorFits(crKey),
      });
    });

    (api.getAllLooks() || []).slice(0, 320).forEach((l) => {
      items.push({
        kind: l.isOriginalCreatorPhoto ? "Orig Fit" : "Outfit",
        title: l.title || "Curated Outfit",
        sub: `${l.vibe || "Editorial"} · ${l.season || "All-Season"}`,
        run: () => api.openLook(l.id),
      });
    });

    (api.getAllCatalog() || []).forEach((p) => {
      items.push({
        kind: p.brand || "Piece",
        title: `${p.name} (€${Number(p.priceEur || 0).toFixed(0)})`,
        sub: `${p.slot} · ${p.colorName || ""} · ${p.material || ""} · Click to wear in Fit Studio`,
        run: () => api.wearPieceInStudio(p.id),
      });
    });

    return items;
  }

  function renderResults(q) {
    const terms = String(q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    results = buildIndex()
      .map((it) => {
        if (!terms.length) return { it, s: it.kind === "Action" || it.kind === "View" ? 60 : (it.kind === "Original" ? 25 : 5) };
        const t = it.title.toLowerCase();
        const s = `${it.kind} ${it.sub}`.toLowerCase();
        let score = 0;
        for (const w of terms) {
          if (t.startsWith(w)) score += 35;
          else if (t.includes(w)) score += 22;
          else if (s.includes(w)) score += 10;
          else return { it, s: -1 };
        }
        if (it.kind === "Original" || it.kind === "Orig Fit") score += 6;
        return { it, s: score };
      })
      .filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 18)
      .map((x) => x.it);

    const listEl = overlay.querySelector("#kuro-cmdk-list");
    if (!results.length) {
      listEl.innerHTML = `<div class="kuro-cmdk-empty">No matches for "${esc(q)}". Try @tugusecond, @leehk.k, Uniqlo, COS, loafer, or coat.</div>`;
      return;
    }
    listEl.innerHTML = results.map((it, i) => `
      <button class="kuro-cmdk-row ${i === activeIdx ? "active" : ""}" data-kr-idx="${i}" type="button">
        <span class="kuro-cmdk-badge ${it.kind === "Original" || it.kind === "Orig Fit" ? "orig" : ""}">${esc(it.kind)}</span>
        <span class="kuro-cmdk-main"><strong>${esc(it.title)}</strong><small>${esc(it.sub)}</small></span>
      </button>
    `).join("");
    listEl.querySelectorAll("[data-kr-idx]").forEach((b) => {
      b.addEventListener("click", () => runItem(results[Number(b.dataset.krIdx)]));
      b.addEventListener("mouseenter", () => { activeIdx = Number(b.dataset.krIdx); highlight(); });
    });
  }

  function highlight() {
    if (!overlay) return;
    overlay.querySelectorAll(".kuro-cmdk-row").forEach((r, i) => {
      r.classList.toggle("active", i === activeIdx);
      if (i === activeIdx) r.scrollIntoView({ block: "nearest" });
    });
  }

  function runItem(it) { closePalette(); try { it.run && it.run(); setTimeout(recordSnapshot, 30); } catch (_) {} }
  function openPalette() {
    ensureOverlay();
    open = true;
    activeIdx = 0;
    overlay.classList.remove("hidden");
    const inp = overlay.querySelector("#kuro-cmdk-input");
    inp.value = "";
    renderResults("");
    setTimeout(() => inp.focus(), 10);
  }
  function closePalette() { if (!overlay) return; open = false; overlay.classList.add("hidden"); }

  window.addEventListener("DOMContentLoaded", () => {
    const trig = document.getElementById("btn-kuro-cmdk");
    if (trig) trig.addEventListener("click", openPalette);
    const backBtn = document.getElementById("btn-kuro-back");
    const fwdBtn = document.getElementById("btn-kuro-fwd");
    if (backBtn) backBtn.addEventListener("click", () => navGo(-1));
    if (fwdBtn) fwdBtn.addEventListener("click", () => navGo(1));

    // Watch main-canvas mutations to automatically record navigation snapshots
    const main = document.getElementById("main-canvas");
    if (main) {
      const obs = new MutationObserver(() => { recordSnapshot(); });
      obs.observe(main, { childList: true });
    }
    setTimeout(recordSnapshot, 250);
  });

  // Mouse Back / Forward side buttons (capture phase + native WebView2 popstate + BrowserBack/Forward keys)
  window.addEventListener("popstate", (e) => {
    const idx = e.state && typeof e.state.kuroIdx === "number" ? e.state.kuroIdx : -1;
    if (idx >= 0 && idx < hist.length && idx !== histIdx) {
      applyHistoryIndex(idx);
    }
  });
  window.addEventListener("mousedown", (e) => {
    if (e.button === 3 || e.button === 4) { e.preventDefault(); e.stopPropagation(); }
  }, { capture: true });
  window.addEventListener("auxclick", (e) => {
    if (e.button === 3 || e.button === 4) { e.preventDefault(); e.stopPropagation(); }
  }, { capture: true });
  window.addEventListener("mouseup", (e) => {
    if (e.button === 3) { e.preventDefault(); e.stopPropagation(); navGo(-1); }
    else if (e.button === 4) { e.preventDefault(); e.stopPropagation(); navGo(1); }
  }, { capture: true });

  const views = ["inspo", "tryon", "builder", "stores", "wardrobe", "mastery"];
  window.addEventListener("keydown", (e) => {
    if (e.key === "BrowserBack") { e.preventDefault(); navGo(-1); return; }
    if (e.key === "BrowserForward") { e.preventDefault(); navGo(1); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (open) closePalette(); else openPalette();
      return;
    }
    if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      navGo(e.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (open) return;
    if (e.key === "Escape") {
      const st = window.__KURO_API__?.getState();
      if (st && st.openLookId) {
        e.preventDefault();
        navGo(-1);
      }
      return;
    }
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= views.length) {
      window.__KURO_API__?.switchView(views[n - 1]);
      return;
    }
    if (e.key.toLowerCase() === "s") {
      const st = window.__KURO_API__?.getState();
      if (st && st.activeView === "inspo" && !st.openLookId) {
        e.preventDefault();
        window.__KURO_API__?.shuffleFits();
      }
    }
  });

  // Disable WebView2 / browser autofill popups on all static and dynamic inputs
  const scrubAutofill = (root) => {
    (root || document).querySelectorAll("input, textarea").forEach((el) => {
      if (["checkbox", "radio", "file", "range", "button", "submit"].includes(el.type)) return;
      el.setAttribute("autocomplete", "chrome-off");
      el.setAttribute("autocorrect", "off");
      el.setAttribute("autocapitalize", "off");
      el.setAttribute("spellcheck", "false");
      el.setAttribute("aria-autocomplete", "none");
      el.setAttribute("data-form-type", "other");
      el.removeAttribute("name");
      el.removeAttribute("list");
    });
    (root || document).querySelectorAll("form").forEach((f) => f.setAttribute("autocomplete", "off"));
  };
  if (document.readyState !== "loading") scrubAutofill(document);
  else window.addEventListener("DOMContentLoaded", () => scrubAutofill(document));
  const scrubTarget = (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      scrubAutofill(e.target.parentElement || document);
    }
  };
  document.addEventListener("mousedown", scrubTarget, { capture: true });
  document.addEventListener("focusin", scrubTarget, { capture: true });

  // Prevent broken browser <img> icons anywhere in Kuro
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img && img.tagName === "IMG" && !img.dataset.kuroFallbackDone) {
      img.dataset.kuroFallbackDone = "1";
      img.style.opacity = "0";
      if (img.parentElement) img.parentElement.style.background = "var(--bg-soft)";
    }
  }, { capture: true });
})();
