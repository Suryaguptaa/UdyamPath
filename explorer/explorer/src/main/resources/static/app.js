"use strict";

const API = {
    pathways: "/api/pathways",
    assistant: "/api/ai/ask",

    async request(url, options = {}, timeout = 20000) {
        const controller = new AbortController();
        const upstream = options.signal;
        const cancel = () => controller.abort();
        if (upstream?.aborted) cancel();
        else upstream?.addEventListener("abort", cancel, { once: true });
        const timer = setTimeout(cancel, timeout);
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
                headers: { Accept: "application/json", ...options.headers }
            });
            if (!response.ok) throw new Error("HTTP " + response.status);
            return await response.json();
        } finally {
            clearTimeout(timer);
            upstream?.removeEventListener("abort", cancel);
        }
    },

    list(signal) {
        return this.request(this.pathways, { signal });
    },

    search(keyword, signal) {
        return this.request(this.pathways + "/search?keyword=" + encodeURIComponent(keyword), { signal });
    },

    detail(id, signal) {
        return this.request(this.pathways + "/" + encodeURIComponent(id), { signal });
    },

    ask(question, signal) {
        return this.request(this.assistant, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question }),
            signal
        }, 90000);
    }
};

const $ = id => document.getElementById(id);

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
}

function button(label, className, action) {
    const node = element("button", className, label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
}

function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {}
}

const storedIds = readStorage("udyampath-saved", []);
const state = {
    view: "explore",
    catalogue: [],
    results: [],
    sectors: [],
    sector: "",
    saved: new Set(Array.isArray(storedIds) ? storedIds.map(String) : []),
    loaded: false,
    loading: false,
    catalogueError: false,
    searchError: false,
    keyword: "",
    searchTimer: null,
    searchController: null,
    searchVersion: 0,
    detailController: null,
    detailVersion: 0,
    detail: null,
    chatController: null,
    chatVersion: 0,
    chatBusy: false
};

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

function currentTheme() {
    return document.documentElement.dataset.theme || (systemTheme.matches ? "dark" : "light");
}

function updateThemeButton() {
    const dark = currentTheme() === "dark";
    $("themeIcon").textContent = dark ? "☀" : "☾";
    $("themeLabel").textContent = dark ? "Light" : "Dark";
    $("themeToggle").setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

$("themeToggle").addEventListener("click", () => {
    const theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("udyampath-theme", theme); } catch {}
    updateThemeButton();
});
systemTheme.addEventListener("change", updateThemeButton);
updateThemeButton();

const views = {
    explore: $("exploreView"),
    assistant: $("assistantView"),
    saved: $("savedView")
};

function navigate(focusHeading = false) {
    const requested = location.hash.slice(1);
    const next = Object.hasOwn(views, requested) ? requested : "explore";
    state.view = next;
    Object.entries(views).forEach(([key, node]) => {
        node.hidden = key !== next;
    });
    document.querySelectorAll("[data-view]").forEach(link => {
        if (link.dataset.view === next) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    if (next === "saved") renderSaved();
    if (next === "assistant") {
        resizeQuestion();
        scrollChat();
    }
    if (focusHeading) {
        views[next].querySelector("h1").focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
    }
}

window.addEventListener("hashchange", () => navigate(true));

function safeText(value) {
    return value === null || value === undefined || String(value).trim() === ""
        ? "Not specified in the catalogue"
        : String(value);
}

function validateList(data) {
    if (!Array.isArray(data)) throw new Error("Invalid catalogue response");
    return data.filter(item => item && item.id !== null && item.id !== undefined);
}

function statusPanel(target, heading, message, actionLabel, action, error = false) {
    target.replaceChildren();
    const panel = element("div", "state-panel" + (error ? " error" : ""));
    panel.append(element("h3", "", heading), element("p", "", message));
    if (actionLabel && action) panel.append(button(actionLabel, "button secondary", action));
    target.append(panel);
}

function skeletons(grid, count = 3) {
    grid.replaceChildren();
    grid.setAttribute("aria-busy", "true");
    for (let i = 0; i < count; i++) {
        const card = element("div", "pathway-card skeleton");
        card.setAttribute("aria-hidden", "true");
        for (let j = 0; j < 4; j++) card.append(element("div"));
        grid.append(card);
    }
}

function updateSavedCount() {
    const badge = $("savedCount");
    badge.textContent = state.saved.size;
    badge.hidden = state.saved.size === 0;
}

function updateSaveButtons(id) {
    document.querySelectorAll("[data-save-id]").forEach(node => {
        if (id !== undefined && node.dataset.saveId !== String(id)) return;
        const saved = state.saved.has(node.dataset.saveId);
        node.textContent = saved ? "Saved ✓" : "Save";
        node.setAttribute("aria-pressed", String(saved));
        node.setAttribute("aria-label", (saved ? "Remove saved pathway: " : "Save pathway: ") + node.dataset.title);
    });
}

function toggleSaved(id) {
    const key = String(id);
    if (state.saved.has(key)) state.saved.delete(key);
    else state.saved.add(key);
    writeStorage("udyampath-saved", [...state.saved]);
    updateSavedCount();
    updateSaveButtons(key);
    if (state.view === "saved") renderSaved();
}

function saveButton(pathway) {
    const key = String(pathway.id);
    const saved = state.saved.has(key);
    const node = button(saved ? "Saved ✓" : "Save", "save-button", () => toggleSaved(key));
    node.dataset.saveId = key;
    node.dataset.title = safeText(pathway.title);
    node.setAttribute("aria-pressed", String(saved));
    node.setAttribute("aria-label", (saved ? "Remove saved pathway: " : "Save pathway: ") + node.dataset.title);
    return node;
}

function pathwayCard(pathway) {
    const card = element("article", "pathway-card");
    const top = element("div", "card-top");
    top.append(element("span", "sector-badge", safeText(pathway.sector)), saveButton(pathway));
    const skill = element("div", "card-info");
    skill.append(element("span", "", "Key skill"), element("p", "", safeText(pathway.skill)));
    const cost = element("div", "cost-box");
    cost.append(element("span", "", "Indicative investment"), element("strong", "", safeText(pathway.cost)));
    const open = button("View pathway", "button secondary card-link", () => openPathway(pathway.id));
    open.append(element("span", "", "→"));
    open.setAttribute("aria-label", "View pathway: " + safeText(pathway.title));
    card.append(top, element("h3", "", safeText(pathway.title)), skill, cost, open);
    return card;
}

function renderFilters() {
    const container = $("sectorFilters");
    container.replaceChildren();
    const choices = [["", "All sectors"], ...state.sectors.map(sector => [sector, sector])];
    for (const [value, label] of choices) {
        const chip = button(label, "filter-button", () => {
            state.sector = value;
            container.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item.dataset.sector === value)));
            renderCatalogue();
        });
        chip.dataset.sector = value;
        chip.setAttribute("aria-pressed", String(state.sector === value));
        container.append(chip);
    }
}

function renderCatalogue() {
    const grid = $("pathwayGrid");
    const status = $("catalogueStatus");
    const count = $("resultCount");
    if (state.loading) return;
    grid.replaceChildren();
    grid.setAttribute("aria-busy", "false");
    status.replaceChildren();
    if (state.catalogueError || state.searchError) {
        count.textContent = "";
        statusPanel(status, "Could not load pathways", "Check that your Spring Boot server is running, then try again.", "Try again", state.catalogueError ? loadCatalogue : () => searchPathways($("searchInput").value), true);
        return;
    }
    const visible = state.results.filter(item => !state.sector || item.sector === state.sector);
    count.textContent = visible.length + (visible.length === 1 ? " pathway" : " pathways");
    if (!visible.length) {
        statusPanel(status, "No matching pathways", "Try another keyword or select a different sector.", "Reset filters", resetFilters);
        return;
    }
    grid.append(...visible.map(pathwayCard));
}

function renderSaved() {
    const grid = $("savedGrid");
    const status = $("savedStatus");
    status.replaceChildren();
    grid.replaceChildren();
    grid.setAttribute("aria-busy", "false");
    if (!state.saved.size) {
        statusPanel(status, "Nothing saved yet", "Save any pathway you would like to revisit.", "Explore pathways", () => { location.hash = "explore"; });
        return;
    }
    if (!state.loaded && !state.catalogueError) {
        status.textContent = "Loading saved pathways…";
        skeletons(grid, 2);
        return;
    }
    if (state.catalogueError && !state.loaded) {
        statusPanel(status, "Could not load saved pathways", "Your saved list is still on this device. Try connecting again.", "Try again", loadCatalogue, true);
        return;
    }
    const visible = state.catalogue.filter(item => state.saved.has(String(item.id)));
    if (!visible.length) {
        statusPanel(status, "Saved pathways are unavailable", "These records may have been removed from the catalogue.", "Explore pathways", () => { location.hash = "explore"; });
        return;
    }
    grid.append(...visible.map(pathwayCard));
    if (visible.length !== state.saved.size) status.textContent = "Some saved records are no longer available.";
}

function showCatalogueLoading(message) {
    state.loading = true;
    $("catalogueStatus").textContent = message;
    $("resultCount").textContent = "";
    skeletons($("pathwayGrid"));
}

async function loadCatalogue() {
    const version = ++state.searchVersion;
    state.searchController?.abort();
    const controller = new AbortController();
    state.searchController = controller;
    state.catalogueError = false;
    state.searchError = false;
    showCatalogueLoading("Loading enterprise pathways…");
    if (state.view === "saved") renderSaved();
    try {
        const data = validateList(await API.list(controller.signal));
        if (version !== state.searchVersion) return;
        state.catalogue = data;
        state.results = data;
        state.sectors = [...new Set(data.map(item => item.sector).filter(value => typeof value === "string" && value.trim()))].sort((a, b) => a.localeCompare(b));
        if (!state.sectors.includes(state.sector)) state.sector = "";
        state.loaded = true;
        renderFilters();
    } catch {
        if (version !== state.searchVersion) return;
        state.catalogueError = true;
    } finally {
        if (version === state.searchVersion) {
            state.loading = false;
            renderCatalogue();
            if (state.view === "saved") renderSaved();
        }
    }
    if (version === state.searchVersion && state.loaded && !state.catalogueError && $("searchInput").value.trim()) {
        searchPathways($("searchInput").value);
    }
}

async function searchPathways(value) {
    const keyword = value.trim();
    state.keyword = keyword;
    $("clearSearch").hidden = !value;
    if (!state.loaded) {
        if (!state.loading) await loadCatalogue();
        return;
    }
    const version = ++state.searchVersion;
    state.searchController?.abort();
    state.searchError = false;
    state.catalogueError = false;
    if (!keyword) {
        state.results = state.catalogue;
        state.loading = false;
        renderCatalogue();
        return;
    }
    const controller = new AbortController();
    state.searchController = controller;
    showCatalogueLoading("Searching pathways…");
    try {
        const data = validateList(await API.search(keyword, controller.signal));
        if (version !== state.searchVersion) return;
        state.results = data;
    } catch {
        if (version !== state.searchVersion) return;
        state.searchError = true;
    } finally {
        if (version === state.searchVersion) {
            state.loading = false;
            renderCatalogue();
        }
    }
}

function resetFilters() {
    clearTimeout(state.searchTimer);
    $("searchInput").value = "";
    $("clearSearch").hidden = true;
    state.sector = "";
    renderFilters();
    searchPathways("");
}

$("searchInput").addEventListener("input", () => {
    clearTimeout(state.searchTimer);
    $("clearSearch").hidden = !$("searchInput").value;
    state.searchTimer = setTimeout(() => searchPathways($("searchInput").value), 300);
});

$("searchForm").addEventListener("submit", event => {
    event.preventDefault();
    clearTimeout(state.searchTimer);
    searchPathways($("searchInput").value);
});

$("clearSearch").addEventListener("click", () => {
    resetFilters();
    $("searchInput").focus();
});

const stages = [
    ["Skill", "skill"],
    ["Product", "product"],
    ["Machinery", "machinery"],
    ["Cost", "cost"],
    ["Quality", "quality"],
    ["Market", "market"],
    ["Enterprise", "enterprise"]
];

function detailMessage(title, message, retry) {
    const heading = element("h2", "", title);
    heading.id = "detailHeading";
    const body = $("pathwayDetails");
    body.replaceChildren(heading, element("p", "small-note", message));
    if (retry) body.append(button("Try again", "button secondary", retry));
}

function renderDetail(pathway) {
    const body = $("pathwayDetails");
    const header = element("div", "detail-header");
    const title = element("h2", "", safeText(pathway.title));
    title.id = "detailHeading";
    header.append(element("span", "sector-badge", safeText(pathway.sector)), title, saveButton(pathway));
    const list = element("ol", "stepper");
    stages.forEach(([label, key], index) => {
        const step = element("li");
        const number = element("span", "step-number", index + 1);
        number.setAttribute("aria-hidden", "true");
        const content = element("div");
        content.append(element("h3", "", label), element("p", "", safeText(pathway[key])));
        step.append(number, content);
        list.append(step);
    });
    body.replaceChildren(header, list, element("p", "notice", "This pathway is illustrative. Confirm local costs, demand and applicable requirements before proceeding."));
}

async function openPathway(id) {
    const version = ++state.detailVersion;
    state.detailController?.abort();
    const controller = new AbortController();
    state.detailController = controller;
    state.detail = null;
    detailMessage("Loading pathway", "Retrieving the seven stages…");
    const dialog = $("pathwayDialog");
    if (!dialog.open) dialog.showModal();
    try {
        const data = await API.detail(id, controller.signal);
        if (version !== state.detailVersion || !dialog.open) return;
        if (!data || data.id === undefined || data.id === null) throw new Error("Invalid pathway response");
        state.detail = data;
        renderDetail(data);
    } catch {
        if (version !== state.detailVersion || !dialog.open) return;
        detailMessage("Pathway unavailable", "The record could not be loaded.", () => openPathway(id));
    }
}

$("closeDialog").addEventListener("click", () => $("pathwayDialog").close());
$("pathwayDialog").addEventListener("close", () => {
    state.detailVersion++;
    state.detailController?.abort();
    state.detail = null;
});

function appendInline(node, text) {
    const pattern = /(\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|`[^`\n]+`)/g;
    let offset = 0;
    for (const match of text.matchAll(pattern)) {
        node.append(document.createTextNode(text.slice(offset, match.index)));
        const token = match[0];
        const bold = token.startsWith("**") || token.startsWith("__");
        const tag = bold ? "strong" : token.startsWith("`") ? "code" : "em";
        node.append(element(tag, "", token.slice(bold ? 2 : 1, bold ? -2 : -1)));
        offset = match.index + token.length;
    }
    node.append(document.createTextNode(text.slice(offset)));
}

function formatAnswer(text) {
    const body = element("div", "message-body");
    let list = null;
    for (const raw of String(text).split(/\r?\n/)) {
        const line = raw.trim();
        if (!line) {
            list = null;
            continue;
        }
        const numbered = line.match(/^(\d+)[.)]\s+(.+)$/);
        const bullet = line.match(/^[-*•]\s+(.+)$/);
        if (numbered || bullet) {
            const tag = numbered ? "ol" : "ul";
            if (!list || list.localName !== tag) {
                list = element(tag);
                if (numbered) list.start = Number(numbered[1]);
                body.append(list);
            }
            const item = element("li");
            appendInline(item, numbered ? numbered[2] : bullet[1]);
            list.append(item);
        } else {
            list = null;
            const heading = line.match(/^#{1,6}\s+(.+)$/);
            const item = element(heading ? "h3" : "p");
            appendInline(item, heading ? heading[1] : line);
            body.append(item);
        }
    }
    return body;
}

function normalizeTitle(value) {
    return String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}

function relatedPathways(answer) {
    const normalized = " " + normalizeTitle(answer) + " ";
    return state.catalogue.filter(pathway => {
        const title = normalizeTitle(pathway.title);
        if (title.length > 2 && normalized.includes(" " + title + " ")) return true;
        return ["product", "enterprise"].some(key => {
            const phrase = normalizeTitle(pathway[key]);
            if (phrase.length < 12 || !normalized.includes(" " + phrase + " ")) return false;
            return state.catalogue.filter(item => normalizeTitle(item[key]) === phrase).length === 1;
        });
    });
}

function scrollChat() {
    const log = $("chatMessages");
    log.scrollTop = log.scrollHeight;
}

function addMessage(role, text, links = false) {
    const message = element("article", "message " + role);
    message.append(element("div", "message-label", role === "user" ? "You" : "UdyamPath"));
    if (role === "assistant") {
        message.append(formatAnswer(text));
        if (links) {
            const matches = relatedPathways(text);
            if (matches.length) {
                const related = element("div", "related");
                related.append(element("p", "", "Mentioned catalogue pathways"));
                matches.forEach(item => {
                    related.append(button(safeText(item.title) + " →", "button secondary", () => openPathway(item.id)));
                });
                message.append(related);
            }
        }
    } else {
        message.append(element("p", "", text));
    }
    $("chatMessages").append(message);
    scrollChat();
    return message;
}

function welcomeChat() {
    $("chatMessages").replaceChildren();
    addMessage("assistant", "Hello! Tell me what you know how to do or what kind of business interests you. I can help you explore pathways in the catalogue.");
}

function resizeQuestion() {
    const input = $("questionInput");
    if (views.assistant.hidden) return;
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 180) + "px";
}

function updateQuestion() {
    $("characterCount").textContent = $("questionInput").value.length + " / 500";
    $("sendQuestion").disabled = state.chatBusy || !$("questionInput").value.trim();
    resizeQuestion();
}

function setChatBusy(busy) {
    state.chatBusy = busy;
    $("sendQuestion").textContent = busy ? "Thinking…" : "Send ↑";
    updateQuestion();
}

function showChatError(question) {
    const error = $("chatError");
    error.textContent = "The AI assistant could not respond. Please try again. Catalogue search is still available.";
    error.hidden = false;
    const retry = button("Retry", "button secondary compact", () => askQuestion(question, false));
    error.append(document.createTextNode(" "), retry);
}

async function askQuestion(value, addUser = true) {
    const question = value.trim();
    if (!question || question.length > 500 || state.chatBusy) return;
    const version = ++state.chatVersion;
    const controller = new AbortController();
    state.chatController = controller;
    $("chatError").hidden = true;
    $("chatError").replaceChildren();
    if (addUser) {
        addMessage("user", question);
        $("questionInput").value = "";
    }
    setChatBusy(true);
    const loading = element("div", "message assistant typing");
    loading.setAttribute("role", "status");
    loading.append(element("span", "", "Finding relevant information"), element("i"), element("i"), element("i"));
    $("chatMessages").append(loading);
    scrollChat();
    try {
        const data = await API.ask(question, controller.signal);
        if (version !== state.chatVersion) return;
        if (typeof data?.answer !== "string" || !data.answer.trim()) throw new Error("Empty AI answer");
        loading.remove();
        addMessage("assistant", data.answer, true);
    } catch {
        if (version !== state.chatVersion) return;
        loading.remove();
        showChatError(question);
    } finally {
        if (version === state.chatVersion) {
            loading.remove();
            setChatBusy(false);
            if (state.view === "assistant") $("questionInput").focus({ preventScroll: true });
        }
    }
}

$("questionInput").addEventListener("input", updateQuestion);
$("questionInput").addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        if (!state.chatBusy) $("chatForm").requestSubmit();
    }
});
$("chatForm").addEventListener("submit", event => {
    event.preventDefault();
    askQuestion($("questionInput").value);
});
document.querySelectorAll("[data-prompt]").forEach(node => {
    node.addEventListener("click", () => {
        $("questionInput").value = node.dataset.prompt;
        updateQuestion();
        $("questionInput").focus();
    });
});
$("clearChat").addEventListener("click", () => {
    state.chatVersion++;
    state.chatController?.abort();
    $("chatError").hidden = true;
    $("chatError").replaceChildren();
    $("questionInput").value = "";
    welcomeChat();
    setChatBusy(false);
});
window.addEventListener("resize", resizeQuestion);

updateSavedCount();
welcomeChat();
updateQuestion();
navigate();
loadCatalogue();
