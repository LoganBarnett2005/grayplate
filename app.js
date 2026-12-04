(function () {
  const T = window.GrayplateTemplates;
  const VIEWS = {
    generator: {
      title: "Prompt Generator",
      lede: "Turn a plain idea into a structured image or video prompt you can paste into Higgsfield."
    },
    sheet: {
      title: "Sheet Maker",
      lede: "Turn a short description into a multi-view character, prop, or location reference prompt."
    },
    filmmaker: {
      title: "AI Filmmaker",
      lede: "Turn an idea into a shot list with a paste-ready prompt for each shot, before you spend credits."
    },
    doctor: {
      title: "Generation Doctor",
      lede: "Describe a bad result and get likely causes, fixes, and a tighter rewrite."
    },
    library: {
      title: "Prompt Library",
      lede: "Original starter prompts, plus anything you save from the tools in this browser."
    },
    settings: {
      title: "Settings",
      lede: "Optional API access. The tools work without a key."
    }
  };

  const SETTINGS_KEY = "grayplate-settings-v1";
  const SAVED_KEY = "grayplate-saved-v1";

  let settings = loadSettings();
  let libraryFilter = "all";
  let lastDraft = { kind: null, text: "", payload: null };

  function loadSettings() {
    const fallback = { baseUrl: "https://api.openai.com/v1", llmModel: "gpt-4o-mini", apiKey: "", remember: false };
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return fallback;
      return { ...fallback, ...JSON.parse(raw) };
    } catch {
      return fallback;
    }
  }

  function persistSettings() {
    const copy = { ...settings };
    if (!copy.remember) copy.apiKey = "";
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(copy));
  }

  function hasKey() {
    return Boolean(settings.apiKey && settings.baseUrl);
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function showView(name) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-visible"));
    document.getElementById("view-" + name).classList.add("is-visible");
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.view === name);
    });
    document.getElementById("view-title").textContent = VIEWS[name].title;
    document.getElementById("view-lede").textContent = VIEWS[name].lede;
  }

  function refreshModePill() {
    const pill = document.getElementById("mode-pill");
    pill.textContent = hasKey() ? "Template + API ready" : "Template mode";
    pill.classList.toggle("on", hasKey());
    ["gen-enhance", "sheet-enhance", "film-enhance", "doc-enhance"].forEach((id) => {
      document.getElementById(id).hidden = !hasKey();
    });
  }

  function formToObject(form) {
    const data = {};
    new FormData(form).forEach((v, k) => { data[k] = v; });
    form.querySelectorAll('input[type="checkbox"]').forEach((c) => { data[c.name] = c.checked; });
    return data;
  }

  function setOutput(id, text) {
    document.getElementById(id).textContent = text;
  }

  async function copyText(id) {
    const text = document.getElementById(id).textContent;
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied");
    } catch {
      toast("Copy failed — select the text and copy manually");
    }
  }

  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); }
    catch { return []; }
  }

  function saveToLibrary(fromId) {
    const text = document.getElementById(fromId).textContent.trim();
    if (!text || text.startsWith("Fill in") || text.startsWith("Describe") ) {
      toast("Nothing to save yet");
      return;
    }
    const saved = loadSaved();
    saved.unshift({
      id: "saved-" + Date.now(),
      title: "Saved " + new Date().toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
      category: "Saved",
      tags: ["saved"],
      prompt: text,
      saved: true
    });
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved.slice(0, 50)));
    toast("Saved to library");
    renderLibrary();
  }

  function deleteSaved(id) {
    const saved = loadSaved().filter((p) => p.id !== id);
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    renderLibrary();
    toast("Removed");
  }

  function allPrompts() {
    return [...loadSaved(), ...window.GRAYPLATE_LIBRARY];
  }

  function categories() {
    const set = new Set(["all"]);
    allPrompts().forEach((p) => set.add(p.category));
    return [...set];
  }

  function renderLibrary() {
    const q = (document.getElementById("library-search").value || "").toLowerCase();
    const filters = document.getElementById("library-filters");
    filters.innerHTML = "";
    categories().forEach((cat) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "filter-btn" + (libraryFilter === cat ? " is-active" : "");
      b.textContent = cat === "all" ? "All" : cat;
      b.addEventListener("click", () => { libraryFilter = cat; renderLibrary(); });
      filters.appendChild(b);
    });

    const list = document.getElementById("library-list");
    list.innerHTML = "";
    const items = allPrompts().filter((p) => {
      if (libraryFilter !== "all" && p.category !== libraryFilter) return false;
      if (!q) return true;
      return (p.title + " " + p.category + " " + (p.tags || []).join(" ") + " " + p.prompt).toLowerCase().includes(q);
    });
    if (!items.length) {
      list.innerHTML = '<p class="hint">No prompts match that search.</p>';
      return;
    }
    items.forEach((p) => {
      const card = document.createElement("article");
      card.className = "card";
      const preId = "lib-" + p.id;
      card.innerHTML = `
        <h3>${escapeHtml(p.title)}</h3>
        <div class="meta">${escapeHtml(p.category)}${p.tags && p.tags.length ? " · " + p.tags.map(escapeHtml).join(", ") : ""}</div>
        <pre id="${preId}">${escapeHtml(p.prompt)}</pre>
        <div class="card-actions">
          <button type="button" class="btn small" data-copy="${preId}">Copy</button>
          ${p.saved ? `<button type="button" class="btn small ghost" data-delete="${p.id}">Delete</button>` : ""}
        </div>`;
      list.appendChild(card);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  async function enhance(kind, draft, userPayload) {
    if (!hasKey()) {
      toast("Add an API key in Settings first");
      return draft;
    }
    const url = settings.baseUrl.replace(/\/$/, "") + "/chat/completions";
    const body = {
      model: settings.llmModel || "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        { role: "system", content: T.systemPromptFor(kind) },
        {
          role: "user",
          content: "Improve this draft. Keep the user's facts and names. Make it tighter and more visual.\n\nUSER INPUT:\n" +
            JSON.stringify(userPayload, null, 2) + "\n\nDRAFT:\n" + draft
        }
      ]
    };
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + settings.apiKey
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error("API " + res.status + (err ? ": " + err.slice(0, 240) : ""));
    }
    const json = await res.json();
    const text = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
    if (!text) throw new Error("The API returned no text");
    return text.trim();
  }

  function bindEnhance(btnId, outId) {
    document.getElementById(btnId).addEventListener("click", async () => {
      const out = document.getElementById(outId);
      if (!lastDraft.text || lastDraft.text === out.textContent && !lastDraft.kind) {
        // allow enhance of current output if draft exists
      }
      if (!lastDraft.text) {
        toast("Build a template prompt first");
        return;
      }
      if (outId !== "out-" + (lastDraft.kind === "generator" ? "generator" : lastDraft.kind === "sheet" ? "sheet" : lastDraft.kind === "filmmaker" ? "filmmaker" : "doctor")) {
        // If user switched tools, still enhance whatever lastDraft is if it matches this button
      }
      const map = { "gen-enhance": "generator", "sheet-enhance": "sheet", "film-enhance": "filmmaker", "doc-enhance": "doctor" };
      const kind = map[btnId];
      if (lastDraft.kind !== kind) {
        toast("Build a prompt in this tool first");
        return;
      }
      const prev = out.textContent;
      out.textContent = "Calling the API…";
      try {
        const text = await enhance(kind, lastDraft.text, lastDraft.payload);
        out.textContent = text;
        toast("Enhanced");
      } catch (err) {
        out.textContent = prev;
        toast(err.message || "API call failed");
      }
    });
  }

  // Navigation
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      showView(btn.dataset.view);
      if (btn.dataset.view === "library") renderLibrary();
    });
  });

  document.getElementById("form-generator").addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = formToObject(e.target);
    const text = T.buildGeneratorPrompt(payload);
    lastDraft = { kind: "generator", text, payload };
    setOutput("out-generator", text);
  });

  document.getElementById("form-sheet").addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = formToObject(e.target);
    const text = T.buildSheetPrompt(payload);
    lastDraft = { kind: "sheet", text, payload };
    setOutput("out-sheet", text);
  });

  document.getElementById("form-filmmaker").addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = formToObject(e.target);
    const text = T.buildFilmmakerPlan(payload);
    lastDraft = { kind: "filmmaker", text, payload };
    setOutput("out-filmmaker", text);
  });

  document.getElementById("form-doctor").addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = formToObject(e.target);
    const text = T.diagnoseGeneration(payload);
    lastDraft = { kind: "doctor", text, payload };
    setOutput("out-doctor", text);
  });

  document.querySelector('[name="art"]').addEventListener("change", (e) => {
    const wrap = document.querySelector(".custom-style-field");
    wrap.hidden = e.target.value !== "custom";
  });

  bindEnhance("gen-enhance", "out-generator");
  bindEnhance("sheet-enhance", "out-sheet");
  bindEnhance("film-enhance", "out-filmmaker");
  bindEnhance("doc-enhance", "out-doctor");

  document.body.addEventListener("click", (e) => {
    const copyId = e.target.dataset && e.target.dataset.copy;
    if (copyId) copyText(copyId);
    const saveId = e.target.dataset && e.target.dataset.save;
    if (saveId) saveToLibrary(saveId);
    const delId = e.target.dataset && e.target.dataset.delete;
    if (delId) deleteSaved(delId);
  });

  document.getElementById("library-search").addEventListener("input", renderLibrary);

  const settingsForm = document.getElementById("form-settings");
  function fillSettingsForm() {
    settingsForm.baseUrl.value = settings.baseUrl || "";
    settingsForm.llmModel.value = settings.llmModel || "";
    settingsForm.apiKey.value = settings.apiKey || "";
    settingsForm.remember.checked = Boolean(settings.remember);
  }
  fillSettingsForm();

  settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    settings.baseUrl = settingsForm.baseUrl.value.trim() || "https://api.openai.com/v1";
    settings.llmModel = settingsForm.llmModel.value.trim() || "gpt-4o-mini";
    settings.apiKey = settingsForm.apiKey.value.trim();
    settings.remember = settingsForm.remember.checked;
    persistSettings();
    refreshModePill();
    document.getElementById("settings-status").textContent = hasKey()
      ? "Saved. Enhance buttons are now available on the tools."
      : "Saved. Still in template mode (no key).";
  });

  document.getElementById("clear-settings").addEventListener("click", () => {
    settings.apiKey = "";
    settings.remember = false;
    settingsForm.apiKey.value = "";
    settingsForm.remember.checked = false;
    persistSettings();
    refreshModePill();
    document.getElementById("settings-status").textContent = "Key cleared.";
  });

  refreshModePill();
  renderLibrary();
})();
