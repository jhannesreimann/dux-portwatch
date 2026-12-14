.pragma library

const MILESTONES = [
    { key: "groundwork", label: "Groundwork", at: 0 },
    { key: "loads", label: "Exe runs", at: 10 },
    { key: "boots", label: "First frame", at: 20 },
    { key: "menu", label: "Main menu", at: 30 },
    { key: "world", label: "In the world", at: 40 },
    { key: "playable", label: "Playable", at: 50 },
    { key: "complete", label: "Complete", at: 100 }
];

const TRACKS = [
    {
        key: "story",
        label: "Story progress",
        weight: 0.35,
        steps: [
            { v: 0, label: "Stuck in the opening" },
            { v: 0.1, label: "Prologue cleared" },
            { v: 0.25, label: "First missions" },
            { v: 0.4, label: "First act" },
            { v: 0.6, label: "Half the story" },
            { v: 0.85, label: "Main story to credits" },
            { v: 1, label: "100% completion" }
        ]
    },
    {
        key: "render",
        label: "Rendering",
        weight: 0.25,
        steps: [
            { v: 0, label: "Black or broken" },
            { v: 0.25, label: "Shapes drawn, unlit" },
            { v: 0.5, label: "Lit, effects missing" },
            { v: 0.75, label: "Close to console" },
            { v: 1, label: "Matches console" }
        ]
    },
    { key: "perf", label: "Performance", weight: 0.2 },
    { key: "stability", label: "Stability", weight: 0.2 }
];

const GROUNDWORK = [
    { key: "loader", label: "Loader & system libs", weight: 0.2 },
    { key: "shaders", label: "Shader translation", weight: 0.28 },
    { key: "graphics", label: "Graphics layer", weight: 0.32 },
    { key: "proven", label: "Proven on other games", weight: 0.2 }
];

const STABILITY = {
    unknown: { label: "Unknown", value: 0 },
    constant: { label: "Crashes constantly", value: 0 },
    often: { label: "Crashes often", value: 0.25 },
    sometimes: { label: "Crashes sometimes", value: 0.55 },
    rarely: { label: "Rarely crashes", value: 0.8 },
    stable: { label: "Stable", value: 1 }
};

const GPU_BRANDS = ["AMD", "NVIDIA", "Intel", "Mac"];

const LADDER = ["loads", "boots", "menu", "world", "playable"];
const TICK = {
    groundwork: 0,
    loads: 10,
    boots: 20,
    menu: 30,
    world: 40,
    playable: 50,
    complete: 100
};

var LAB_MIN_TESTERS = 25;
var LAB_ENOUGH_TESTERS = 100;
var LAB_POINTS = { newBuild: 20, floor: 2, screenshot: 10, log: 25 };
var LAB_LADDER_SHARE = 30;
var LAB_PARTS = [
    { key: "perf", label: "Frame rate", title: "Frame rate", fields: ["fps"] },
    { key: "render", label: "Fidelity", title: "Graphical fidelity", fields: ["render"] },
    { key: "memory", label: "Memory", title: "Memory use", fields: ["vramGb", "ramGb"] }
];
var LAB_NOTICES = {
    "whiplash-nvidia": {
        mode: "off",
        text: "Known issue: the Whiplash team says this build has problems with ray tracing off. Its RT-off numbers may not show how it really runs, so test with RT on if you can."
    },
    cnf: {
        mode: null,
        text: "Known issue: LarpCity keeps crashing on some PCs and needs a manual fix. Apply it before you test."
    }
};
var LAB_PLATFORMS = { "victory-xmem": "Linux", vktory: "Linux", slaktarnvi: "Linux", victorynvidialinux: "Linux" };
var LAB_GPU_CLAIMS = {
    "victory-intel": ["Intel"],
    "clancy-larp": ["Intel"],
    "larp-amd": ["Intel"],
    "larp-amd-rdna1": ["Intel"],
    "port-live": ["Intel"],
    projectmattia: ["Intel"],
    leila: ["Intel"],
    "linkoarts-build": ["Intel"],
    longroad: ["Intel"],
    "victory-lite": ["Intel"]
};
var LAB_OFF_GITHUB_TEXT = "Code hosted off GitHub · not linked";
var LAB_PROMISE_STEPS = ["none", "loads", "boots", "menu", "world", "playable"];
var LAB_RETIRED_TIP = "Retired: far behind the others and no longer open for reports. Its reports still count.";
var LAB_CACHE_BUILD_FIELDS = ["name", "repo", "source", "effortId", "status", "siteScore", "testers", "reports", "withEvidence", "rt",
    "gta", "lab", "need", "worksShare", "crashesPerHour", "memoryAtLeast", "fpsRange", "features", "byVendor", "byOs", "burst", "modes"];
var LAB_CACHE_MODE_FIELDS = ["score", "fps", "render", "testers", "reports", "withEvidence", "gta", "lab", "need", "worksShare",
    "crashesPerHour", "memoryAtLeast", "fpsRange", "byVendor", "byOs", "burst"];
var LAB_GPU_MIN_REPORTS = 5;
var LAB_GPU_SHARE = 0.5;
var LAB_GPU_BRANDS = ["AMD", "NVIDIA", "Intel"];
var LAB_SYSTEM_NAMES = ["Windows", "Linux"];
var LAB_CADENCE_TEXT = "about every 15 minutes";
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
var LAB_FIDELITY_FULL_FPS = 20;
var LAB_MODES = ["on", "off"];
var LAB_TRACKS = [
    { key: "perf", label: "Frame rate", weight: 0.4 },
    { key: "render", label: "Graphical fidelity", weight: 0.4 },
    { key: "memory", label: "Memory use", weight: 0.2 }
];
var LAB_FEATURES = [
    { key: "lighting", label: "Lighting", w: 2 },
    { key: "shadows", label: "Shadows", w: 1.5 },
    { key: "textures", label: "Textures", w: 2 },
    { key: "characters", label: "Characters", w: 1.5 },
    { key: "vegetation", label: "Vegetation", w: 1 },
    { key: "water", label: "Water", w: 1 },
    { key: "sky", label: "Sky & weather", w: 1 },
    { key: "reflections", label: "Reflections", w: 1 },
    { key: "raytracing", label: "Ray tracing", w: 1 },
    { key: "vehicles", label: "Vehicles", w: 1 },
    { key: "hud", label: "HUD & map", w: 1 }
];
var LAB_LADDER_STEPS = ["loads", "boots", "menu", "world", "playable"];
const PORTWATCH_SITE = "https://portwatch-vi.xyz";

function isList(v) {
    return !!v && typeof v === "object" && typeof v.length === "number" && typeof v !== "string";
}

function toArray(v) {
    if (Array.isArray(v))
        return v;
    if (!isList(v))
        return [];
    const out = [];
    for (let i = 0; i < v.length; i++)
        out.push(v[i]);
    return out;
}

function clamp01(v) {
    const n = Number(v);
    if (!Number.isFinite(n))
        return 0;
    return Math.min(1, Math.max(0, n));
}

function ladderValue(v) {
    if (v === true)
        return 1;
    if (v === false || v === null || v === undefined)
        return 0;
    return clamp01(v);
}

function groundworkFraction(gw) {
    if (!gw)
        return 0;
    let sum = 0;
    for (let i = 0; i < GROUNDWORK.length; i++) {
        const g = GROUNDWORK[i];
        sum += g.weight * clamp01(gw[g.key]);
    }
    return sum;
}

function stabilityKey(v) {
    if (typeof v !== "number")
        return STABILITY[v] ? v : "unknown";
    let best = "constant";
    const keys = Object.keys(STABILITY);
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (key === "unknown")
            continue;
        if (Math.abs(STABILITY[key].value - v) <= Math.abs(STABILITY[best].value - v) + 1e-9)
            best = key;
    }
    return best;
}

function trackValues(gta) {
    const g = gta || {};
    const stabRaw = g.stability;
    const stability = typeof stabRaw === "number"
        ? clamp01(stabRaw)
        : (STABILITY[stabRaw] || STABILITY.unknown).value;
    return {
        story: clamp01(g.story),
        render: clamp01(g.render),
        perf: clamp01((Number(g.fps) || 0) / 30),
        stability: stability
    };
}

function trackStepLabel(key, v) {
    const tr = TRACKS.find(item => item.key === key);
    if (!tr || !tr.steps)
        return "";
    const clamped = clamp01(v);
    let matched = tr.steps[0];
    for (let i = tr.steps.length - 1; i >= 0; i--) {
        if (clamped >= tr.steps[i].v) {
            matched = tr.steps[i];
            break;
        }
    }
    return matched ? matched.label : "";
}

function milestoneLabel(key) {
    const found = MILESTONES.find(m => m.key === key);
    return found ? found.label : key;
}

function scoreEffort(effort) {
    const gw = groundworkFraction(effort.groundwork);
    const gta = effort.gta || {};
    let score = TICK.loads * gw;
    let reached = "groundwork";
    let prevTick = score;

    for (let i = 0; i < LADDER.length; i++) {
        const key = LADDER[i];
        const v = ladderValue(gta[key]);
        if (v >= 1) {
            score = TICK[key];
            prevTick = score;
            reached = key;
            continue;
        }
        if (v > 0)
            score = Math.max(score, prevTick + v * (TICK[key] - prevTick));
        break;
    }

    const tracks = trackValues(gta);
    let quality = 0;
    for (let i = 0; i < TRACKS.length; i++) {
        const tr = TRACKS[i];
        quality += tr.weight * tracks[tr.key];
    }
    if (reached === "playable") {
        score = TICK.playable + quality * (TICK.complete - TICK.playable);
        if (quality >= 1)
            reached = "complete";
    }

    if (typeof effort.manualScore === "number" && Number.isFinite(effort.manualScore))
        score = Math.min(100, Math.max(0, effort.manualScore));

    return {
        score: Math.round(score * 10) / 10,
        groundwork: gw,
        reached: reached,
        reachedLabel: milestoneLabel(reached),
        tracks: tracks,
        playable: reached === "playable" || reached === "complete"
    };
}

var REPO_HOSTS = { "codeberg.org": "Codeberg", "gitlab.com": "GitLab", "codefloe.com": "Codefloe" };

function repoParts(repo) {
    if (typeof repo !== "string")
        return null;
    const parts = repo.split("/");
    let host = "github.com";
    if (parts.length === 3 && Object.prototype.hasOwnProperty.call(REPO_HOSTS, parts[0]))
        host = parts.shift();
    if (parts.length !== 2 || !REPO_RE.test(parts[0] + "/" + parts[1]))
        return null;
    if (/^\.+$/.test(parts[0]) || /^\.+$/.test(parts[1]))
        return null;
    if (host === "github.com" && parts[0].indexOf(".") !== -1)
        return null;
    return { host: host, owner: parts[0], name: parts[1] };
}

function safeRepoUrl(repo, branch) {
    const p = repoParts(repo);
    if (!p)
        return "";
    const base = "https://" + p.host + "/" + p.owner + "/" + p.name;
    if (p.host === "github.com" && branch && branch !== "main" && branch !== "master")
        return base + "/tree/" + encodeURIComponent(String(branch));
    return base;
}

function repoLinkLabel(repo) {
    const p = repoParts(repo);
    if (!p)
        return "";
    return p.host === "github.com" ? "GitHub" : String(REPO_HOSTS[p.host]);
}

function isPrivateBuild(effort) {
    return repoParts(effort.repo) === null;
}

function splitHttpsUrl(url) {
    if (typeof url !== "string" || !/^https:\/\/[^\s"'<>\\]+$/.test(url))
        return null;
    const m = /^https:\/\/([a-z0-9.-]+)([/?#].*)?$/.exec(url);
    if (!m || !isLinkPathSafe(m[2]))
        return null;
    return { host: m[1], rest: m[2] || "" };
}

var PROOF_HOSTS = ["youtube.com", "www.youtube.com", "youtu.be", "v.redd.it", "rumble.com", "x.com", "portwatch-vi.xyz", "www.portwatch-vi.xyz"];
var PROOF_REPO_PATHS = /^(\/?|\/(blob|tree|issues|pull|discussions|wiki|commit)(\/[^?#]*)?)$/;

function safeProofUrl(url, repo) {
    const u = splitHttpsUrl(url);
    if (!u)
        return "";
    if (PINNED_DOWNLOAD_RE.test(url))
        return "";
    if (PROOF_HOSTS.indexOf(u.host) !== -1)
        return url;
    const p = repoParts(repo);
    if (u.host !== "github.com" || !p || p.host !== "github.com")
        return "";
    const own = "/" + p.owner.toLowerCase() + "/" + p.name.toLowerCase();
    const rest = u.rest.toLowerCase();
    if (rest !== own && rest.indexOf(own + "/") !== 0)
        return "";
    return PROOF_REPO_PATHS.test(u.rest.slice(own.length)) ? url : "";
}

var EXE_SOURCE_HOSTS = ["www.xda-developers.com", "portwatch-vi.xyz", "www.portwatch-vi.xyz"];

function safeExeSourceUrl(url) {
    const u = splitHttpsUrl(url);
    return u && EXE_SOURCE_HOSTS.indexOf(u.host) !== -1 ? url : "";
}

function urlHostText(url) {
    const u = splitHttpsUrl(url);
    return u ? u.host.replace(/^www\./, "") : "";
}

function safeDmcaUrl(url) {
    const u = splitHttpsUrl(url);
    if (!u)
        return "";
    if (u.host === "portwatch-vi.xyz" || u.host === "www.portwatch-vi.xyz")
        return u.rest.indexOf("/") === 0 ? url : "";
    return u.host === "github.com" && /^\/github\/dmca\/./.test(u.rest) ? url : "";
}

function shortDayText(d) {
    if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(d))
        return "";
    const ms = Date.parse(d.slice(0, 10) + "T12:00:00Z");
    if (!Number.isFinite(ms))
        return "";
    const dt = new Date(ms);
    return dt.getUTCDate() + " " + MONTHS_SHORT[dt.getUTCMonth()];
}

function hasLetterOrDigit(s) {
    return /[0-9A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(s);
}

function safeNewsUrl(link) {
    if (typeof link !== "string")
        return "";
    if (/^[\w-]+$/.test(link))
        return PORTWATCH_SITE + "/news/" + link + ".html";
    if (/^\/?news\/[\w-]+\.html$/.test(link))
        return PORTWATCH_SITE + "/" + link.replace(/^\//, "");
    const u = splitHttpsUrl(link);
    if (!u || (u.host !== "portwatch-vi.xyz" && u.host !== "www.portwatch-vi.xyz"))
        return "";
    return u.rest === "" || u.rest.indexOf("/") === 0 ? link : "";
}

function finiteOrNull(v) {
    if (v === null || v === undefined || v === "")
        return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function round1(n) {
    return Math.round((Number(n) || 0) * 10) / 10;
}

function formatScore(score) {
    const rounded = Math.round((Number(score) || 0) * 10) / 10;
    return String(rounded) + "%";
}

function formatPercent(fraction) {
    return Math.round(clamp01(fraction) * 100) + "%";
}

function formatFps(n) {
    const rounded = Math.round((Number(n) || 0) * 10) / 10;
    return Number(n) >= 10 ? String(rounded).replace(/\.0$/, "") : String(rounded);
}

function fpsShortText(fps) {
    return fps > 0 ? (Math.round(fps) + " FPS") : "";
}

function plural(n, one, many) {
    return n + " " + (n === 1 ? one : many);
}

function parseMs(value) {
    if (typeof value === "number" && Number.isFinite(value))
        return value;
    if (typeof value === "string" && value.length > 0) {
        const parsed = Date.parse(value);
        if (Number.isFinite(parsed))
            return parsed;
    }
    return 0;
}

function formatCompactCount(n) {
    if (n === null || n === undefined || !Number.isFinite(Number(n)))
        return "—";
    const num = Number(n);
    if (num >= 10000)
        return Math.round(num / 1000) + "k";
    if (num >= 1000)
        return (num / 1000).toFixed(1) + "k";
    return String(Math.round(num));
}

function formatAgo(isoString, nowMs) {
    if (!isoString)
        return "";
    const parsed = typeof isoString === "number" ? isoString : Date.parse(isoString);
    if (!Number.isFinite(parsed))
        return "";
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const secs = Math.max(0, (now - parsed) / 1000);
    if (secs < 60)
        return "just now";
    const mins = secs / 60;
    if (mins < 60)
        return Math.round(mins) + "m ago";
    const hours = mins / 60;
    if (hours < 24)
        return Math.round(hours) + "h ago";
    const days = hours / 24;
    return Math.round(days) + "d ago";
}

function buildBreakdown(effort, scored) {
    const gta = effort.gta || {};
    const rows = [];
    if (scored.playable) {
        const fps = Number(gta.fps) || 0;
        const stabKey = stabilityKey(gta.stability);
        rows.push({
            label: "Story progress",
            valueText: trackStepLabel("story", scored.tracks.story),
            fraction: scored.tracks.story
        });
        rows.push({
            label: "Rendering",
            valueText: trackStepLabel("render", scored.tracks.render),
            fraction: scored.tracks.render
        });
        rows.push({
            label: "Performance",
            valueText: fps > 0 ? Math.round(fps) + " / 30 FPS" : "Unmeasured",
            fraction: scored.tracks.perf
        });
        rows.push({
            label: "Stability",
            valueText: (STABILITY[stabKey] || STABILITY.unknown).label,
            fraction: scored.tracks.stability
        });
        return { kind: "tracks", rows: rows };
    }
    if (effort.groundwork) {
        for (let i = 0; i < GROUNDWORK.length; i++) {
            const g = GROUNDWORK[i];
            const frac = clamp01(effort.groundwork[g.key]);
            rows.push({
                label: g.label,
                valueText: Math.round(frac * 100) + "%",
                fraction: frac
            });
        }
        return { kind: "groundwork", rows: rows };
    }
    return { kind: "none", rows: [] };
}

function verificationLabel(v) {
    if (v === "portwatch")
        return "Verified by PortWatch";
    if (v === "reproduced")
        return "Reproduced";
    return "Self-reported";
}

function normalizeGpus(raw) {
    if (!isList(raw))
        return [];
    const out = [];
    for (let i = 0; i < raw.length; i++) {
        const g = String(raw[i] || "");
        if (GPU_BRANDS.indexOf(g) !== -1 && out.indexOf(g) === -1)
            out.push(g);
    }
    return out;
}


function labLinkFor(labByEffortId, effortId) {
    if (!labByEffortId || typeof labByEffortId !== "object" || !effortId)
        return null;
    const key = String(effortId);
    const entry = Object.prototype.hasOwnProperty.call(labByEffortId, key) ? labByEffortId[key] : null;
    return entry && typeof entry === "object" ? entry : null;
}

function labBadgeText(lab, score) {
    if (!lab)
        return "";
    return score !== null ? "Lab " + formatScore(score) : "Lab · needs testers";
}

function labDetailText(lab, score) {
    if (!lab)
        return "";
    const rt = lab.rt === "on" || lab.rt === "off" ? " • RT " + lab.rt : "";
    const testers = Number(lab.testers) > 0 ? " • " + Number(lab.testers) + " testers" : "";
    if (score !== null)
        return "Community Lab score: " + formatScore(score) + rt + testers;
    const soFar = lab.scoreSoFarText && lab.scoreSoFarText !== "—" ? " • " + String(lab.scoreSoFarText) + " so far" : "";
    return "PortWatch Lab: needs testers" + soFar + rt + testers;
}

function labLinkForRepo(labByRepo, repo) {
    const p = repoParts(repo);
    if (!labByRepo || !p || p.host !== "github.com")
        return null;
    const key = (p.owner + "/" + p.name).toLowerCase();
    return labLinkFor(labByRepo, key);
}

function repoGoneInfo(stats) {
    if (stats.missing !== true)
        return { missing: false, dmca: false, label: "", dmcaUrl: "" };
    const status = Number(stats.missingStatus) || 0;
    const dmcaObj = stats.dmca && typeof stats.dmca === "object" && !isList(stats.dmca) ? stats.dmca : null;
    const isDmca = status === 451 || dmcaObj !== null;
    const day = dmcaObj ? shortDayText(dmcaObj.date) : "";
    return {
        missing: true,
        dmca: isDmca,
        label: isDmca ? ("DMCA'd" + (day ? " " + day : "")) : "Repo gone (" + (status > 0 ? status : 404) + ")",
        dmcaUrl: dmcaObj ? safeDmcaUrl(dmcaObj.url) : ""
    };
}

function normalizeEffort(effort, nameById, nowMs, labByEffortId, aliasIds, labByRepo) {
    const scored = scoreEffort(effort);
    const isPriv = isPrivateBuild(effort);
    const gta = effort.gta || {};
    const stats = effort.stats && typeof effort.stats === "object" ? effort.stats : {};
    const gone = repoGoneInfo(stats);
    const autoAssessed = effort.assessedBy === "claude";
    const assessedDay = shortDayText(effort.assessedAt);
    const fps = Number(gta.fps) || 0;
    const stabKey = stabilityKey(gta.stability);
    const stabLabel = (STABILITY[stabKey] || STABILITY.unknown).label;
    const nukedObj = effort.nuked && typeof effort.nuked === "object" ? effort.nuked : null;
    const isNuked = !!nukedObj;
    const gpus = normalizeGpus(effort.gpu);

    let basedOnText = "";
    if (isList(effort.basedOn) && effort.basedOn.length > 0) {
        const names = toArray(effort.basedOn).map(id => nameById[id] || id);
        basedOnText = "Based on " + names.join(", ");
    }

    const repoUrl = safeRepoUrl(effort.repo, effort.branch);
    const parts = repoParts(effort.repo);
    const isGitHub = !!parts && parts.host === "github.com";
    const openUrl = gone.missing ? "" : repoUrl;
    const proofUrl = effort.proof && typeof effort.proof === "object" ? safeProofUrl(effort.proof.url, effort.repo) : "";
    const breakdown = buildBreakdown(effort, scored);
    let lab = labLinkFor(labByEffortId, effort.id);
    const aliases = isList(aliasIds) ? toArray(aliasIds) : [];
    for (let i = 0; !lab && i < aliases.length; i++)
        lab = labLinkFor(labByEffortId, aliases[i]);
    if (!lab)
        lab = labLinkForRepo(labByRepo, effort.repo);
    const labScore = lab ? finiteOrNull(lab.score) : null;
    const provenOn = effort.provenOn && hasLetterOrDigit(String(effort.provenOn)) ? String(effort.provenOn) : "";

    return {
        id: String(effort.id || ""),
        name: String(effort.name || effort.id || "Unknown"),
        repo: isPriv ? "" : String(effort.repo),
        branch: String(effort.branch || "main"),
        displayRepo: isPriv ? (effort.byline || "Private build") : String(effort.repo),
        isPrivate: isPriv,
        basedOnText: basedOnText,
        evidenceText: isPriv && effort.evidence ? String(effort.evidence) : "",
        tier: effort.tier === "watchlist" ? "watchlist" : "tracked",
        nuked: isNuked,
        nukedAt: nukedObj && nukedObj.at ? String(nukedObj.at) : "",
        nukedNote: nukedObj && nukedObj.note ? String(nukedObj.note) : "",
        nukedShow: !!(nukedObj && nukedObj.show === true),
        nukedKeepScore: !!(nukedObj && nukedObj.keepScore === true),
        gpus: gpus,
        gpuText: gpus.join(" / "),
        approach: String(effort.approach || ""),
        target: String(effort.target || ""),
        summary: String(effort.summary || ""),
        provenOn: provenOn,
        autoAssessed: autoAssessed,
        assessedAt: typeof effort.assessedAt === "string" ? effort.assessedAt : "",
        assessedText: autoAssessed ? ("From README (auto-assessed" + (assessedDay ? " " + assessedDay : "") + ")") : "",
        verification: verificationLabel(effort.verification),
        score: scored.score,
        scoreText: formatScore(scored.score),
        reached: scored.reached,
        reachedLabel: scored.reachedLabel,
        playable: scored.playable,
        fps: fps,
        hasFps: fps > 0,
        fpsText: fps > 0 ? (Math.round(fps) + " FPS") : "—",
        fpsShort: fpsShortText(fps),
        fpsDetailText: fps > 0 ? (Math.round(fps) + " FPS") : (scored.playable ? "Unmeasured" : "Not playable yet"),
        stabilityLabel: stabLabel,
        pros: isList(effort.highlights) ? toArray(effort.highlights).map(String) : [],
        cons: isList(effort.blockers) ? toArray(effort.blockers).map(String) : [],
        stars: Number(stats.stars) || 0,
        starsText: isPriv ? "Private" : formatCompactCount(stats.stars),
        forksText: formatCompactCount(stats.forks),
        commits7d: Number(stats.commits7d) || 0,
        openIssues: Number(stats.openIssues) || 0,
        repoMissing: gone.missing,
        repoDmca: gone.dmca,
        repoGoneLabel: gone.label,
        dmcaUrl: gone.dmcaUrl,
        repoArchived: stats.archived === true,
        pushedAgo: formatAgo(stats.pushedAt, nowMs),
        pushedAtMs: parseMs(stats.pushedAt),
        openUrl: openUrl,
        isGitHubLink: isGitHub && openUrl.length > 0,
        repoLinkLabel: openUrl.length > 0 ? repoLinkLabel(effort.repo) : "",
        storyUrl: safeNewsUrl(effort.link),
        proofUrl: proofUrl,
        proofLabel: effort.proof && effort.proof.label ? String(effort.proof.label) : "Watch proof",
        breakdownKind: breakdown.kind,
        breakdownRows: breakdown.rows,
        labBuildId: lab && lab.id ? String(lab.id) : "",
        labScore: labScore,
        labScoreText: labScore !== null ? formatScore(labScore) : "",
        labRt: lab && lab.rt ? String(lab.rt) : "",
        labTesters: lab ? (Number(lab.testers) || 0) : 0,
        labQualified: !!(lab && lab.qualified),
        labBadgeText: labBadgeText(lab, labScore),
        labDetailText: labDetailText(lab, labScore)
    };
}

function compareByScore(a, b) {
    if (b.score !== a.score)
        return b.score - a.score;
    if (b.stars !== a.stars)
        return b.stars - a.stars;
    if (b.fps !== a.fps)
        return b.fps - a.fps;
    return a.name.localeCompare(b.name);
}

function effortGoneRank(e) {
    if (e.nuked)
        return 2;
    return e.repoMissing ? 1 : 0;
}

function compareEfforts(a, b) {
    const gone = effortGoneRank(a) - effortGoneRank(b);
    if (gone !== 0)
        return gone;
    return compareByScore(a, b);
}

const EFFORT_SORTS = {
    score: compareEfforts,
    stars: (a, b) => {
        const gone = effortGoneRank(a) - effortGoneRank(b);
        if (gone !== 0)
            return gone;
        if (b.stars !== a.stars)
            return b.stars - a.stars;
        return compareByScore(a, b);
    },
    active: (a, b) => {
        const gone = effortGoneRank(a) - effortGoneRank(b);
        if (gone !== 0)
            return gone;
        if (b.pushedAtMs !== a.pushedAtMs)
            return b.pushedAtMs - a.pushedAtMs;
        return compareByScore(a, b);
    }
};

function dedupeBranch(branch) {
    return typeof branch === "string" && branch.length > 0 && branch !== "main" && branch !== "master" ? branch : "";
}

function dedupeEfforts(list) {
    const kept = [];
    const slotByKey = Object.create(null);
    const aliases = Object.create(null);
    for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e || typeof e !== "object")
            continue;
        const p = repoParts(e.repo);
        if (!p) {
            kept.push(e);
            continue;
        }
        const key = (p.host + "/" + p.owner + "/" + p.name).toLowerCase() + "#" + dedupeBranch(e.branch);
        if (!Object.prototype.hasOwnProperty.call(slotByKey, key)) {
            slotByKey[key] = kept.length;
            kept.push(e);
            continue;
        }
        const slot = slotByKey[key];
        const prev = kept[slot];
        if (parseMs(e.assessedAt) >= parseMs(prev.assessedAt)) {
            kept[slot] = e;
            if (prev.id)
                aliases[String(prev.id)] = String(e.id || "");
        } else if (e.id) {
            aliases[String(e.id)] = String(prev.id || "");
        }
    }
    const keys = Object.keys(aliases);
    for (let i = 0; i < keys.length; i++) {
        let target = aliases[keys[i]];
        for (let hops = 0; hops < keys.length && Object.prototype.hasOwnProperty.call(aliases, target); hops++)
            target = aliases[target];
        aliases[keys[i]] = target;
    }
    return { efforts: kept, aliases: aliases };
}

function findTrackerItem(trackerModel, effortId) {
    if (!effortId || !trackerModel || !isList(trackerModel.items))
        return null;
    const aliases = trackerModel.aliases || {};
    const id = Object.prototype.hasOwnProperty.call(aliases, effortId) ? aliases[effortId] : effortId;
    const items = trackerModel.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].id === id)
            return items[i];
    }
    return null;
}

function withRanks(list) {
    const out = [];
    let rank = 1;
    for (let i = 0; i < list.length; i++) {
        const item = Object.assign({}, list[i]);
        item.rank = item.nuked ? 0 : rank++;
        out.push(item);
    }
    return out;
}

function sortedBy(list, sortKey) {
    const cmp = EFFORT_SORTS[sortKey];
    if (!cmp || cmp === compareEfforts)
        return list;
    return list.slice().sort(cmp);
}

function emptyTrackerModel() {
    return {
        valid: false,
        items: [],
        aliases: {},
        raceItems: [],
        allTrackedItems: [],
        watchlistItems: [],
        privateItems: [],
        availableRaceGpus: [],
        gpuFilter: "",
        sort: "score",
        topPublic: null,
        topOverall: null,
        headlineLeader: null,
        headline: null,
        barLeader: null,
        leaderLabel: "",
        updatedIso: "",
        updatedAgo: ""
    };
}

function trackerHeadline(counted) {
    if (counted.length === 0)
        return null;
    const top3 = counted.slice(0, 3);
    const top3Average = round1(top3.reduce((s, e) => s + e.score, 0) / top3.length);
    let furthestIdx = 0;
    for (let i = 0; i < counted.length; i++) {
        const idx = MILESTONES.findIndex(m => m.key === counted[i].reached);
        if (idx > furthestIdx)
            furthestIdx = idx;
    }
    const furthest = MILESTONES[furthestIdx];
    const leader = counted[0];
    return {
        leader: leader,
        score: leader.score,
        scoreText: leader.scoreText,
        top3Average: top3Average,
        top3Text: formatScore(top3Average),
        furthestKey: furthest.key,
        furthestLabel: furthest.label,
        countedCount: counted.length,
        answer: headlineAnswer(furthest.key, leader.score)
    };
}

function headlineAnswer(furthestKey, score) {
    if (furthestKey === "complete")
        return "Yes";
    if (score >= 75)
        return "Mostly";
    if (furthestKey === "playable")
        return "Sort of";
    return "Not yet";
}

function buildModel(rawData, includePrivateInTop, nowMs, options) {
    if (!rawData || !isList(rawData.efforts))
        return emptyTrackerModel();

    const opts = options || {};
    const gpuFilter = GPU_BRANDS.indexOf(opts.gpuFilter) !== -1 ? opts.gpuFilter : "";
    const sortKey = EFFORT_SORTS[opts.sort] ? opts.sort : "score";
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const nameById = Object.create(null);
    for (let i = 0; i < rawData.efforts.length; i++) {
        const e = rawData.efforts[i];
        if (e && e.id)
            nameById[e.id] = e.name || e.id;
    }

    const deduped = dedupeEfforts(toArray(rawData.efforts));
    const aliasIdsByKept = Object.create(null);
    const aliasKeys = Object.keys(deduped.aliases);
    for (let i = 0; i < aliasKeys.length; i++) {
        const target = deduped.aliases[aliasKeys[i]];
        if (!Object.prototype.hasOwnProperty.call(aliasIdsByKept, target))
            aliasIdsByKept[target] = [];
        aliasIdsByKept[target].push(aliasKeys[i]);
    }
    const normalized = deduped.efforts
        .map(e => normalizeEffort(e, nameById, now, opts.labByEffortId || null,
            Object.prototype.hasOwnProperty.call(aliasIdsByKept, String(e.id || "")) ? aliasIdsByKept[String(e.id || "")] : [],
            opts.labByRepo || null));
    normalized.sort(compareEfforts);

    const fullRace = withRanks(normalized.filter(e => e.tier === "tracked" && ((!e.isPrivate && !e.nuked) || e.nukedShow)));
    for (let i = 0; i < fullRace.length; i++)
        fullRace[i].overallRank = fullRace[i].rank;

    let raceItems = fullRace;
    if (gpuFilter) {
        raceItems = withRanks(fullRace.filter(e => e.gpus.indexOf(gpuFilter) !== -1));
    }
    raceItems = sortedBy(raceItems, sortKey);

    const availableRaceGpus = GPU_BRANDS.filter(g => normalized.some(e => e.tier === "tracked" && !e.nuked && !e.isPrivate && e.gpus.indexOf(g) !== -1));

    const privateItems = normalized
        .filter(e => e.tier === "tracked" && !e.nuked && e.isPrivate)
        .map(e => Object.assign({}, e, { rank: 0 }));

    const allTrackedItems = sortedBy(withRanks(normalized.filter(e => e.tier === "tracked")), sortKey);
    const watchlistItems = sortedBy(withRanks(normalized.filter(e => e.tier === "watchlist" && !e.nuked)), sortKey);

    const activeTracked = withRanks(normalized.filter(e => e.tier === "tracked" && !e.nuked && !e.repoMissing));
    const publicActive = fullRace.filter(e => !e.nuked && !e.repoMissing);
    const topPublic = publicActive.length > 0 ? publicActive[0] : null;
    const topOverall = activeTracked.length > 0 ? activeTracked[0] : null;
    const barLeader = includePrivateInTop ? (topOverall || topPublic) : topPublic;

    const counted = normalized
        .filter(e => e.tier === "tracked" && (!e.nuked || e.nukedKeepScore))
        .sort(compareByScore);
    const headline = trackerHeadline(counted);

    return {
        valid: true,
        items: normalized,
        aliases: deduped.aliases,
        raceItems: raceItems,
        allTrackedItems: allTrackedItems,
        watchlistItems: watchlistItems,
        privateItems: privateItems,
        availableRaceGpus: availableRaceGpus,
        gpuFilter: gpuFilter,
        sort: sortKey,
        topPublic: topPublic,
        topOverall: topOverall,
        headlineLeader: headline ? headline.leader : null,
        headline: headline,
        barLeader: barLeader,
        leaderLabel: barLeader ? (barLeader.isPrivate ? "TOP PRIVATE BUILD" : "TOP REPO") : "",
        updatedIso: String(rawData.updated || ""),
        updatedAgo: formatAgo(rawData.updated, now)
    };
}

var TRACKER_EFFORT_KEYS = ["id", "name", "repo", "branch", "tier", "byline", "evidence", "basedOn", "gpu", "approach", "target",
    "summary", "provenOn", "verification", "highlights", "blockers", "groundwork", "gta", "nuked", "stats", "link", "proof",
    "manualScore", "assessedBy", "assessedAt"];
var TRACKER_STATS_KEYS = ["stars", "forks", "commits7d", "openIssues", "missing", "missingStatus", "dmca", "archived", "pushedAt"];
var TRACKER_NEWS_KEYS = ["id", "title", "dek", "category", "date", "publishedAt"];
var TRACKER_CHANGES_KEPT = 15;

function pickKeys(obj, keys) {
    const out = {};
    if (!obj || typeof obj !== "object" || isList(obj))
        return out;
    for (let i = 0; i < keys.length; i++) {
        if (Object.prototype.hasOwnProperty.call(obj, keys[i]) && obj[keys[i]] !== undefined)
            out[keys[i]] = obj[keys[i]];
    }
    return out;
}

function compactTrackerData(parsed) {
    const raw = parsed && typeof parsed === "object" ? parsed : {};
    const efforts = (isList(raw.efforts) ? toArray(raw.efforts) : [])
        .filter(e => e && typeof e === "object" && !isList(e))
        .map(e => {
            const out = pickKeys(e, TRACKER_EFFORT_KEYS);
            if (out.stats && typeof out.stats === "object")
                out.stats = pickKeys(out.stats, TRACKER_STATS_KEYS);
            return out;
        });
    const changes = (isList(raw.changes) ? toArray(raw.changes) : [])
        .filter(c => c && typeof c === "object" && c.text)
        .slice(-TRACKER_CHANGES_KEPT)
        .map(c => pickKeys(c, ["date", "kind", "text"]));
    const news = (isList(raw.news) ? toArray(raw.news) : [])
        .filter(n => n && typeof n === "object" && n.title)
        .map(n => pickKeys(n, TRACKER_NEWS_KEYS));
    return {
        updated: raw.updated || "",
        efforts: efforts,
        nukedBuilds: raw.nukedBuilds || [],
        teamBars: raw.teamBars || [],
        exe: raw.exe || null,
        changes: changes,
        news: news
    };
}

function parseTeamBars(rawTeamBars) {
    if (!isList(rawTeamBars) || rawTeamBars.length === 0)
        return [];
    const weightOf = p => Math.max(0, Number(p.weight) || 0);
    const hasTarget = p => Number(p.target) > 0;
    const partValue = p => clamp01(hasTarget(p) ? (Number(p.current) || 0) / Number(p.target) : p.value);
    const out = [];
    for (let i = 0; i < rawTeamBars.length; i++) {
        const tm = rawTeamBars[i];
        if (!tm || typeof tm !== "object" || !tm.name || !isList(tm.parts) || tm.parts.length === 0)
            continue;
        const parts = toArray(tm.parts).filter(p => p && typeof p === "object");
        const total = parts.reduce((s, p) => s + weightOf(p), 0);
        const score = total > 0 ? round1(parts.reduce((s, p) => s + partValue(p) * weightOf(p), 0) / total * 100) : 0;
        out.push({
            id: String(tm.id || tm.name),
            name: String(tm.name),
            summary: tm.summary ? String(tm.summary) : "",
            score: score,
            scoreText: formatScore(score),
            fraction: score / 100,
            updatedAt: tm.updatedAt ? String(tm.updatedAt) : "",
            later: tm.later ? String(tm.later) : "",
            access: tm.access ? String(tm.access) : "",
            isPrivate: !!tm.access,
            goals: isList(tm.goals) ? toArray(tm.goals).map(String) : [],
            parts: parts.map(p => {
                const v = partValue(p);
                const unit = p.unit ? " " + String(p.unit) : "";
                return {
                    label: String(p.label || ""),
                    fraction: v,
                    weightPct: total > 0 ? Math.round(weightOf(p) / total * 100) : 0,
                    shownValue: hasTarget(p)
                        ? (round1(p.current) + " / " + round1(p.target) + unit)
                        : (round1(v * 100) + "%"),
                    note: p.note ? String(p.note) : ""
                };
            })
        });
    }
    return out;
}

function labRtLabel(rt) {
    if (rt === "on")
        return "RT on";
    if (rt === "off")
        return "RT off";
    return "";
}

function labModeTesters(entry, mode) {
    if (!entry || typeof entry !== "object")
        return 0;
    if (mode !== "on" && mode !== "off")
        return Math.max(labModeTesters(entry, "on"), labModeTesters(entry, "off"));
    const modes = entry.modes && typeof entry.modes === "object" ? entry.modes : {};
    const m = modes[mode] && typeof modes[mode] === "object" ? modes[mode] : null;
    const own = m && m.testers !== null && m.testers !== undefined ? m.testers : null;
    const raw = entry.rt === mode && own === null ? entry.testers : own;
    return Number(raw) || 0;
}

function labNeedsTesters(entry, mode) {
    return labModeTesters(entry, mode) < LAB_MIN_TESTERS;
}

function labOwn(map, key) {
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : null;
}

function labShownModes(mode) {
    return mode === "on" || mode === "off" ? [mode] : LAB_MODES.slice();
}

function labTesterPoints(testers) {
    const n = Math.max(0, Number(testers) || 0);
    if (n < LAB_MIN_TESTERS)
        return LAB_POINTS.newBuild;
    return Math.max(LAB_POINTS.floor, Math.round(LAB_POINTS.newBuild * LAB_MIN_TESTERS / n));
}

function labPointsText(n) {
    return "+" + n + " points";
}

function labNotice(id) {
    const n = labOwn(LAB_NOTICES, String(id));
    if (!n)
        return null;
    return { mode: n.mode === "on" || n.mode === "off" ? n.mode : "", text: String(n.text) };
}

function labNoticeMode(id) {
    const n = labNotice(id);
    return n ? n.mode : "";
}

function labModeEntry(entry, mode) {
    if (!entry || typeof entry !== "object")
        return null;
    const modes = entry.modes && typeof entry.modes === "object" ? entry.modes : {};
    const m = modes[mode] && typeof modes[mode] === "object" ? modes[mode] : null;
    if (m && m.lab)
        return m;
    if (entry.rt === mode && entry.lab)
        return entry;
    if (!m)
        return null;
    return { lab: { playable: Number(m.score) >= LAB_LADDER_SHARE }, gta: { fps: m.fps, render: m.render } };
}

function labHasValue(v) {
    return v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
}

function labPartTip(part) {
    const n = part.need || 1;
    const tail = ", and this part counts. Until then it counts as 0, so the score would show too low.";
    if (part.cards > 0)
        return part.title + ": about " + n + " more reports that measure it, from at least " + part.cards
            + " more kinds of graphics card" + tail;
    return part.title + ": about " + n + (n === 1 ? " more report that measures it" : " more reports that measure it") + tail;
}

function labModeMissing(entry, mode) {
    const m = labModeEntry(entry, mode);
    if (!m || !m.lab || !m.lab.playable)
        return [];
    const gta = m.gta && typeof m.gta === "object" ? m.gta : {};
    const need = m.need && typeof m.need === "object" ? m.need : {};
    const out = [];
    for (let i = 0; i < LAB_PARTS.length; i++) {
        const p = LAB_PARTS[i];
        if (p.fields.some(f => labHasValue(gta[f])) || need[p.key] === 0)
            continue;
        const part = {
            key: p.key,
            label: p.label,
            title: p.title,
            need: Number(need[p.key]) || null,
            cards: p.key === "perf" ? (Number(need.cards) || 0) : 0
        };
        part.needText = part.need ? String(part.need) : "";
        part.tip = labPartTip(part);
        out.push(part);
    }
    return out;
}

function labModeCounts(entry, mode) {
    if (mode !== "on" && mode !== "off")
        return labModeCounts(entry, "on") || labModeCounts(entry, "off");
    return !labNeedsTesters(entry, mode) && labModeMissing(entry, mode).length === 0;
}

function labModeToGo(entry, mode) {
    if (mode !== "on" && mode !== "off")
        return Math.min(labModeToGo(entry, "on"), labModeToGo(entry, "off"));
    let left = Math.max(0, LAB_MIN_TESTERS - labModeTesters(entry, mode));
    const missing = labModeMissing(entry, mode);
    for (let i = 0; i < missing.length; i++)
        left = Math.max(left, missing[i].need || 1);
    return left;
}

function labEarn(entry, id, shown) {
    const noted = labNoticeMode(id);
    const modes = shown.filter(m => m !== noted);
    const use = modes.length > 0 ? modes : shown;
    let best = null;
    for (let i = 0; i < use.length; i++) {
        const n = labTesterPoints(labModeTesters(entry, use[i]));
        if (!best || n > best.n)
            best = { mode: use[i], n: n };
    }
    return best || { mode: "", n: LAB_POINTS.newBuild };
}

function labCurveTail() {
    return LAB_POINTS.newBuild + " under " + LAB_MIN_TESTERS + " testers, " + labTesterPoints(LAB_ENOUGH_TESTERS) + " at "
        + LAB_ENOUGH_TESTERS + ", never under " + LAB_POINTS.floor + ". A 4K screenshot adds " + LAB_POINTS.screenshot + ".";
}

function labCardPointsTip(mode) {
    return "What a report with " + labRtLabel(mode) + " earns now. Builds with fewer testers pay more: " + labCurveTail();
}

function labWaitingPointsTip(n) {
    return "A report here earns " + n + " points while the build has under " + LAB_MIN_TESTERS
        + " testers in that RT mode. Builds with more testers pay less (" + labTesterPoints(LAB_ENOUGH_TESTERS) + " at "
        + LAB_ENOUGH_TESTERS + " testers, never under " + LAB_POINTS.floor + "), and a 4K screenshot adds "
        + LAB_POINTS.screenshot + ".";
}

function labOtherPointsHint(entry, id, mode, pts) {
    if (mode !== "on" && mode !== "off")
        return "";
    const other = mode === "on" ? "off" : "on";
    const modes = entry && entry.modes && typeof entry.modes === "object" ? entry.modes : {};
    const otherPts = labTesterPoints(modes[other] && typeof modes[other] === "object" ? modes[other].testers : 0);
    if (otherPts <= pts || labNoticeMode(id) === other)
        return "";
    return "With " + labRtLabel(other) + " it's " + otherPts + ": fewer people have tested that.";
}

function labRankedPoints(entry, id, mode, testers) {
    const n = labTesterPoints(testers);
    const hint = labOtherPointsHint(entry, id, mode, n);
    return { n: n, mode: mode, tip: labCardPointsTip(mode) + (hint ? " " + hint : "") };
}

function labShownPoints(entry, id, short) {
    const earn = labEarn(entry, id, LAB_MODES);
    const off = labTesterPoints(labModeTesters(entry, "off"));
    const on = labTesterPoints(labModeTesters(entry, "on"));
    const tip = short && earn.n >= LAB_POINTS.newBuild
        ? labWaitingPointsTip(earn.n)
        : "A report now earns " + off + " points with RT off and " + on + " with RT on, plus " + LAB_POINTS.screenshot
            + " with a 4K screenshot. Builds with fewer testers pay more: " + LAB_POINTS.newBuild + " points under " + LAB_MIN_TESTERS
            + " testers in the RT mode you test, " + labTesterPoints(LAB_ENOUGH_TESTERS) + " at " + LAB_ENOUGH_TESTERS + ", never under "
            + LAB_POINTS.floor + ".";
    return { n: earn.n, mode: earn.mode, tip: tip };
}

function labWaits(entry, mode) {
    return labModeTesters(entry, mode) > 0 && !labModeCounts(entry, mode);
}

function labNextMode(entry, id, shown) {
    if (shown.length < 2)
        return "";
    const noted = labNoticeMode(id);
    const count = m => labModeTesters(entry, m);
    const cands = shown.filter(m => m !== noted && count(m) > 0 && !labModeCounts(entry, m));
    cands.sort((x, y) => (labModeToGo(entry, x) - labModeToGo(entry, y)) || (count(y) - count(x)) || (shown.indexOf(x) - shown.indexOf(y)));
    return cands.length > 0 ? cands[0] : "";
}

function labGoal(short, mode) {
    return short ? "the build goes on the bar" : "its " + labRtLabel(mode) + " score counts in the race";
}

function labReportsText(n) {
    return n + (n === 1 ? " more report" : " more reports");
}

function labToGoTip(left, mode, short) {
    return "At least " + labReportsText(left) + " with " + labRtLabel(mode) + " and " + labGoal(short, mode) + ".";
}

function labToGoChip(entry, id, short) {
    const next = labNextMode(entry, id, LAB_MODES);
    const toGo = next ? labModeToGo(entry, next) : 0;
    if (!next || toGo <= 0)
        return { mode: "", toGo: 0, text: "", tip: "" };
    return {
        mode: next,
        toGo: toGo,
        text: labRtLabel(next) + ": " + toGo + " to go",
        tip: labReportsText(toGo) + " with " + labRtLabel(next) + " and " + labGoal(short, next)
    };
}

function labModeMeters(entry, id, shown, short) {
    const next = labNextMode(entry, id, shown);
    const noted = labNoticeMode(id);
    return shown.map(m => {
        const n = labModeTesters(entry, m);
        const missing = labModeMissing(entry, m);
        const left = labModeToGo(entry, m);
        const label = labRtLabel(m);
        const enough = n >= LAB_MIN_TESTERS;
        const lacks = missing.length > 0 ? ", and its score still lacks " + missing.map(p => p.title.toLowerCase()).join(", ") : "";
        let tip = label + ": " + n + " of " + LAB_MIN_TESTERS + " testers" + lacks + ". At least " + labReportsText(left) + " and "
            + labGoal(short, m) + ".";
        if (enough)
            tip = missing.length > 0
                ? label + ": " + n + " testers, enough (it needs " + LAB_MIN_TESTERS + "). What's left is part of its score."
                : label + ": " + n + " testers, its score counts on the bar.";
        return {
            mode: m,
            label: label,
            testers: n,
            fraction: clamp01(n / LAB_MIN_TESTERS),
            countText: n + "/" + LAB_MIN_TESTERS,
            enough: enough,
            missing: enough ? missing : [],
            toGo: left,
            isNext: m === next,
            toGoText: m === next ? left + " to go" : "",
            toGoTip: m === next ? labToGoTip(left, m, short) : "",
            noticed: m === noted,
            tip: tip
        };
    });
}

function labJoinAnd(list) {
    if (list.length <= 1)
        return list.join("");
    return list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
}

function labMissingPhrase(missing) {
    return labJoinAnd(missing.map(p => p.title.toLowerCase() + (p.need ? " (" + plural(p.need, "more report", "more reports") + ")" : "")));
}

function labStatusMode(entry, id, shown) {
    const next = labNextMode(entry, id, shown);
    if (next)
        return next;
    const withTesters = shown.filter(m => labModeTesters(entry, m) > 0);
    withTesters.sort((x, y) => (labModeToGo(entry, x) - labModeToGo(entry, y)) || (shown.indexOf(x) - shown.indexOf(y)));
    return withTesters.length > 0 ? withTesters[0] : shown[0];
}

function labWaitingStatus(entry, id, shown, rtMode) {
    const prefix = rtMode ? "Not ranked with " + labRtLabel(rtMode) + " yet" : "Not on the bar yet";
    const m = labStatusMode(entry, id, shown);
    const n = labModeTesters(entry, m);
    const label = labRtLabel(m);
    if (n === 0) {
        const where = rtMode ? "with " + labRtLabel(rtMode) : "in one RT mode";
        return {
            line: prefix + ": no testers yet. It needs " + LAB_MIN_TESTERS + " " + where + ", with its frame rate, fidelity and memory use measured.",
            short: "No testers yet"
        };
    }
    const missing = labModeMissing(entry, m);
    const left = labModeToGo(entry, m);
    if (n < LAB_MIN_TESTERS) {
        const lacks = missing.length > 0 ? ", and it lacks " + labJoinAnd(missing.map(p => p.title.toLowerCase())) : "";
        return {
            line: prefix + ": " + n + " of " + LAB_MIN_TESTERS + " testers with " + label + lacks + " (" + left + " to go).",
            short: n + "/" + LAB_MIN_TESTERS + " testers with " + label
        };
    }
    return {
        line: prefix + ": " + label + " lacks " + labMissingPhrase(missing) + ".",
        short: plural(n, "tester", "testers") + " · " + label + " lacks " + labJoinAnd(missing.map(p => p.title.toLowerCase()))
    };
}

function labEmptyRankedText(rtMode) {
    return "No build has " + LAB_MIN_TESTERS + " testers and a fully measured score in " + (rtMode ? "this mode" : "either RT mode")
        + " yet, so none is ranked.";
}

function labRunsOnFrom(entry, key, names) {
    const best = {};
    const rows = {};
    const order = ["off", "on"];
    for (let i = 0; i < order.length; i++) {
        const m = order[i];
        const modes = entry && entry.modes && typeof entry.modes === "object" ? entry.modes : {};
        const src = entry && entry.rt === m ? entry : (modes[m] && typeof modes[m] === "object" ? modes[m] : null);
        const raw = src && src[key] && typeof src[key] === "object" ? src[key] : {};
        rows[m] = {};
        const keys = Object.keys(raw);
        for (let j = 0; j < keys.length; j++) {
            const n = keys[j];
            const x = raw[n];
            if (names.indexOf(n) === -1 || !x || typeof x !== "object" || !(Number(x.reports) >= LAB_GPU_MIN_REPORTS)
                || typeof x.fps !== "number" || !Number.isFinite(x.fps))
                continue;
            rows[m][n] = { reports: Number(x.reports), fps: x.fps };
            if (!best[m] || x.fps > best[m].fps)
                best[m] = { name: n, fps: x.fps };
        }
    }
    const cards = [];
    for (let i = 0; i < names.length; i++) {
        const n = names[i];
        const mode = rows.off[n] ? "off" : (rows.on[n] ? "on" : "");
        if (!mode)
            continue;
        const x = rows[mode][n];
        cards.push({ name: n, mode: mode, fps: x.fps, reports: x.reports, works: x.fps >= best[mode].fps * LAB_GPU_SHARE, best: best[mode] });
    }
    cards.sort((a, b) => (Number(b.works) - Number(a.works)) || (b.reports - a.reports) || (names.indexOf(a.name) - names.indexOf(b.name)));
    return cards;
}

function labGpus(entry, id) {
    const cards = labRunsOnFrom(entry, "byVendor", LAB_GPU_BRANDS);
    const claims = toArray(labOwn(LAB_GPU_CLAIMS, String(id)));
    for (let i = 0; i < claims.length; i++) {
        const name = String(claims[i]);
        if (!cards.some(c => c.name === name))
            cards.push({ name: name, claimed: true, works: true });
    }
    return { cards: cards, few: ["AMD", "NVIDIA"].filter(n => !cards.some(c => c.name === n)) };
}

function labSystems(entry, id) {
    const only = labOwn(LAB_PLATFORMS, String(id));
    if (only)
        return { cards: [{ name: only, only: true, works: true }], few: [] };
    const cards = labRunsOnFrom(entry, "byOs", LAB_SYSTEM_NAMES);
    if (!cards.some(c => c.name === "Windows"))
        cards.unshift({ name: "Windows", assumed: true, works: true });
    return { cards: cards, few: LAB_SYSTEM_NAMES.filter(n => !cards.some(c => c.name === n)) };
}

function labRunsOnChip(c, few, kind) {
    const unit = kind === "gpu" ? " cards" : "";
    const fps = c.only || c.assumed || c.claimed ? "" : String(round1(c.fps));
    const mode = c.mode ? labRtLabel(c.mode) : "";
    let tip = "";
    if (c.only)
        tip = "Runs on " + c.name + " only";
    else if (c.assumed)
        tip = "Counted as a " + c.name + " build: fewer than " + LAB_GPU_MIN_REPORTS + " reports from " + c.name + " yet to measure it";
    else if (c.claimed)
        tip = "Its own README says it runs on " + c.name + unit + ". Fewer than " + LAB_GPU_MIN_REPORTS + " reports from " + c.name + unit
            + " yet to check it";
    else if (c.works)
        tip = "Runs on " + c.name + unit + ": " + fps + " fps with " + mode + ", from " + c.reports + " reports";
    else
        tip = "Runs badly on " + c.name + unit + ": " + fps + " fps with " + mode + " from " + c.reports + " reports, against "
            + String(round1(c.best.fps)) + " fps on " + c.best.name + unit;
    const note = few.map(v => "Not enough reports from " + v + unit + " yet.").join(" ");
    return {
        name: c.name,
        kind: kind,
        works: c.works === true,
        poor: c.works !== true,
        assumed: c.assumed === true,
        claimed: c.claimed === true,
        only: c.only === true,
        mode: c.mode || "",
        fps: fps.length > 0 ? c.fps : null,
        reports: c.reports || 0,
        label: c.name,
        detailLabel: c.only
            ? c.name + " only"
            : (c.assumed ? c.name + " · assumed" : (c.claimed ? c.name + " · claimed" : c.name + " · " + fps + " fps")),
        tip: note ? tip + ". " + note : tip + "."
    };
}

function labRunsOn(entry, id) {
    const os = labSystems(entry, id);
    const gpu = labGpus(entry, id);
    return os.cards.map(c => labRunsOnChip(c, os.few, "os")).concat(gpu.cards.map(c => labRunsOnChip(c, gpu.few, "gpu")));
}

function labNukedLabIds(trackerRaw) {
    const ids = Object.create(null);
    const list = trackerRaw && typeof trackerRaw === "object" && isList(trackerRaw.nukedBuilds) ? toArray(trackerRaw.nukedBuilds) : [];
    for (let i = 0; i < list.length; i++) {
        const n = list[i];
        if (n && typeof n === "object" && n.lab)
            ids[String(n.lab)] = true;
    }
    return ids;
}

function labModeView(b, mode) {
    const modes = b.modes && typeof b.modes === "object" ? b.modes : {};
    const m = modes[mode] && typeof modes[mode] === "object" ? modes[mode] : null;
    if (b.rt === mode) {
        const testers = m && m.testers !== null && m.testers !== undefined ? m.testers : b.testers;
        return Object.assign({}, b, { testers: Number(testers) || 0 });
    }
    if (!m || !(Number(m.testers) > 0))
        return null;
    if (m.lab)
        return Object.assign({}, b, m, { rt: mode, testers: Number(m.testers) || 0 });
    const score = Number(m.score);
    const playable = score >= LAB_LADDER_SHARE;
    return Object.assign({}, b, {
        rt: mode,
        shortView: true,
        testers: Number(m.testers) || 0,
        reports: Number(m.reports) || 0,
        withEvidence: null,
        byVendor: {},
        burst: false,
        fpsRange: null,
        need: null,
        memoryAtLeast: null,
        worksShare: m.worksShare,
        crashesPerHour: m.crashesPerHour,
        gta: { fps: m.fps, render: m.render },
        lab: { score: m.score, reached: playable ? "playable" : null, playable: playable, tracks: {} }
    });
}

function labViewScore(v) {
    return v && v.lab ? finiteOrNull(v.lab.score) : null;
}

function compareLabViews(a, b) {
    const sa = labViewScore(a) || 0;
    const sb = labViewScore(b) || 0;
    if (sb !== sa)
        return sb - sa;
    if (b.testers !== a.testers)
        return b.testers - a.testers;
    const oa = Number(a.keyOrder) || 0;
    const ob = Number(b.keyOrder) || 0;
    if (oa !== ob)
        return oa - ob;
    return LAB_MODES.indexOf(a.rt) - LAB_MODES.indexOf(b.rt);
}

function labItemFps(item) {
    return item.hasFps ? item.fps : -1;
}

const LAB_SORTS = {
    score: (a, b) => a.rank - b.rank,
    testers: (a, b) => (b.testers - a.testers) || (a.rank - b.rank),
    fps: (a, b) => (labItemFps(b) - labItemFps(a)) || (a.rank - b.rank)
};

function labPromiseKey(row, entry) {
    const lab = entry && entry.lab && typeof entry.lab === "object" ? entry.lab : null;
    const score = lab ? finiteOrNull(lab.score) : null;
    const reached = lab && typeof lab.reached === "string" ? lab.reached : "";
    const works = entry ? finiteOrNull(entry.worksShare) : null;
    return {
        score: score !== null ? score : -1,
        step: LAB_PROMISE_STEPS.indexOf(reached),
        worksShare: works !== null ? works : 0,
        apiTesters: Number(row.testers) || 0,
        createdAtMs: Number(row.createdAtMs) || 0,
        order: Number(row.order) || 0
    };
}

function compareLabPromise(a, b) {
    return (b.score - a.score) || (b.step - a.step) || (b.worksShare - a.worksShare) || (b.apiTesters - a.apiTesters)
        || (b.createdAtMs - a.createdAtMs) || (a.order - b.order);
}

function labViews(builds, mode) {
    const ranked = [];
    const shown = labShownModes(mode);
    for (let i = 0; i < builds.length; i++) {
        const b = builds[i];
        const views = shown.map(m => labModeView(b, m)).filter(v => v && labViewScore(v) !== null);
        const counting = views.filter(v => labModeCounts(b, v.rt)).sort(compareLabViews);
        if (counting.length > 0)
            ranked.push({ view: counting[0], qualified: true, tab: "ranked" });
    }
    ranked.sort((x, y) => compareLabViews(x.view, y.view));
    return ranked;
}

function labFurthestStep(gta) {
    const g = gta || {};
    for (let i = LAB_LADDER_STEPS.length - 1; i >= 0; i--) {
        if ((Number(g[LAB_LADDER_STEPS[i]]) || 0) >= 1)
            return LAB_LADDER_STEPS[i];
    }
    return "";
}

function labNeedsText(n) {
    const count = Number(n) || 0;
    return count > 0 ? ("Needs " + plural(count, "report", "reports")) : "—";
}

function labMemoryText(gta, atLeast) {
    const g = gta || {};
    const a = atLeast || {};
    const parts = [];
    const vram = finiteOrNull(g.vramGb);
    const ram = finiteOrNull(g.ramGb);
    if (vram !== null)
        parts.push((a.vram ? "Over " : "") + round1(vram) + " GB VRAM");
    if (ram !== null)
        parts.push((a.ram ? "Over " : "") + round1(ram) + " GB RAM");
    return parts.join(" · ");
}

function labRenderCountedNote(tk) {
    const render = finiteOrNull(tk.render);
    const counted = finiteOrNull(tk.renderCounted);
    if (render === null || counted === null || counted >= render - 0.005)
        return "";
    return "Counts " + formatPercent(counted) + " below " + LAB_FIDELITY_FULL_FPS + " FPS";
}

function labTracks(v) {
    const g = v.gta || {};
    const lab = v.lab || {};
    const tk = lab.tracks || {};
    const need = v.need || {};
    const on = lab.playable === true && !v.shortView;
    const fps = finiteOrNull(g.fps);
    const render = finiteOrNull(g.render);
    const range = isList(v.fpsRange) && v.fpsRange.length === 2 ? v.fpsRange : null;
    const memText = labMemoryText(g, v.memoryAtLeast);
    const counted = tk.renderCounted !== null && tk.renderCounted !== undefined ? tk.renderCounted : tk.render;
    const rows = [
        {
            key: "perf",
            label: "Frame rate",
            fraction: on ? clamp01(tk.perf) : 0,
            valueText: fps !== null
                ? (formatFps(fps) + " FPS" + (range ? " (" + formatFps(range[0]) + "–" + formatFps(range[1]) + ")" : ""))
                : "—",
            subText: "",
            needText: on && fps === null ? labNeedsText(need.perf) : ""
        },
        {
            key: "render",
            label: "Graphical fidelity",
            fraction: on ? clamp01(counted) : 0,
            valueText: render !== null ? formatPercent(render) : "—",
            subText: labRenderCountedNote(tk),
            needText: on && render === null ? labNeedsText(need.render) : ""
        },
        {
            key: "memory",
            label: "Memory use",
            fraction: on ? clamp01(tk.memory) : 0,
            valueText: memText.length > 0 ? memText : "—",
            subText: "",
            needText: on && memText.length === 0 ? labNeedsText(need.memory) : ""
        }
    ];
    for (let i = 0; i < rows.length; i++) {
        rows[i].locked = !on;
        if (!on) {
            rows[i].valueText = "—";
            rows[i].needText = "";
        }
    }
    return rows;
}

function labFeatures(features) {
    if (!features || typeof features !== "object")
        return [];
    return LAB_FEATURES.map(f => {
        const score = finiteOrNull(features[f.key]);
        return {
            key: f.key,
            label: f.label,
            score: score,
            scoreText: score !== null ? formatPercent(score) : "—",
            weight: f.w
        };
    });
}

function labModeSummaries(b, id, open) {
    const modes = b.modes && typeof b.modes === "object" ? b.modes : {};
    const noted = labNoticeMode(id);
    const short = !labModeCounts(b, "");
    const next = open ? labNextMode(b, id, LAB_MODES) : "";
    return LAB_MODES.map(mode => {
        let src = modes[mode] && typeof modes[mode] === "object" ? modes[mode] : null;
        if (!src && b.rt === mode && b.lab) {
            src = {
                score: b.lab.score,
                fps: b.gta ? b.gta.fps : null,
                render: b.gta ? b.gta.render : null,
                worksShare: b.worksShare,
                crashesPerHour: b.crashesPerHour
            };
        }
        const testers = labModeTesters(b, mode);
        const score = src ? finiteOrNull(src.lab && src.lab.score !== undefined ? src.lab.score : src.score) : null;
        const fps = src ? finiteOrNull(src.fps !== undefined ? src.fps : (src.gta ? src.gta.fps : null)) : null;
        const render = src ? finiteOrNull(src.render !== undefined ? src.render : (src.gta ? src.gta.render : null)) : null;
        const works = src ? finiteOrNull(src.worksShare) : null;
        const crashes = src ? finiteOrNull(src.crashesPerHour) : null;
        const hasData = testers > 0 && score !== null;
        const counts = hasData && labModeCounts(b, mode);
        const missing = labModeMissing(b, mode);
        const toGo = labModeToGo(b, mode);
        const pts = labRankedPoints(b, id, mode, testers);
        const isNoticed = noted === mode;
        const quiet = isNoticed || !open;
        const toGoText = counts || quiet ? "" : (toGo > 0 ? toGo + " to go" : "");
        return {
            mode: mode,
            label: labRtLabel(mode),
            hasData: hasData,
            counts: counts,
            needsTesters: labNeedsTesters(b, mode),
            missing: missing,
            missingText: missing.length > 0 ? "Lacks " + labMissingPhrase(missing) : "",
            toGo: counts ? 0 : toGo,
            toGoText: toGoText,
            toGoLabel: short ? "On the bar" : "In the race",
            toGoTip: toGoText.length > 0 ? labToGoTip(toGo, mode, short) : "",
            isNext: mode === next,
            points: pts.n,
            pointsText: quiet ? "" : labPointsText(pts.n),
            pointsTip: quiet ? "" : pts.tip,
            noticed: isNoticed,
            isMain: b.rt === mode,
            score: score,
            scoreText: score !== null ? formatScore(score) : "—",
            testers: testers,
            testersText: plural(testers, "tester", "testers"),
            fps: fps,
            fpsText: fps !== null && fps > 0 ? formatFps(fps) + " FPS" : "—",
            renderText: render !== null ? formatPercent(render) : "—",
            worksShareText: works !== null ? formatPercent(works) : "—",
            crashesText: crashes !== null ? (round1(crashes) + " / h") : "—"
        };
    });
}

function normalizeLabApiBuilds(apiBuildsRaw) {
    let list = [];
    let needed = 5;
    if (isList(apiBuildsRaw)) {
        list = toArray(apiBuildsRaw);
    } else if (apiBuildsRaw && typeof apiBuildsRaw === "object") {
        if (isList(apiBuildsRaw.builds))
            list = toArray(apiBuildsRaw.builds);
        if (Number(apiBuildsRaw.endorsementsNeeded) > 0)
            needed = Number(apiBuildsRaw.endorsementsNeeded);
    }
    const byId = Object.create(null);
    const items = [];
    for (let i = 0; i < list.length; i++) {
        const x = list[i];
        if (!x || typeof x !== "object" || !x.id)
            continue;
        const meta = {
            id: String(x.id),
            name: String(x.name || x.id),
            repo: typeof x.repo === "string" ? x.repo : "",
            source: typeof x.source === "string" ? x.source : "",
            effortId: String(x.effortId || x.effort_id || ""),
            status: String(x.status || ""),
            endorsements: Number(x.endorsements) || 0,
            endorsePoints: Number(x.endorse_points !== null && x.endorse_points !== undefined
                ? x.endorse_points
                : (x.endorsePoints !== null && x.endorsePoints !== undefined ? x.endorsePoints : x.endorsements)) || 0,
            testers: Number(x.testers) || 0,
            createdAtMs: parseMs(x.createdAt !== undefined ? x.createdAt : x.created_at),
            testingAtMs: parseMs(x.testingAt !== undefined ? x.testingAt : x.testing_at),
            order: i
        };
        if (!byId[meta.id])
            byId[meta.id] = meta;
        items.push(meta);
    }
    return { byId: byId, items: items, endorsementsNeeded: needed };
}

function labRepoLink(repo) {
    const p = repoParts(repo);
    if (!p)
        return { url: "", label: "", hostLabel: "", isGitHub: false };
    return { url: safeRepoUrl(repo, ""), label: repo, hostLabel: repoLinkLabel(repo), isGitHub: p.host === "github.com" };
}

function labBuildUrls(id) {
    const hash = encodeURIComponent(id);
    return {
        statsUrl: PORTWATCH_SITE + "/lab/#stats/" + hash,
        reportUrl: PORTWATCH_SITE + "/lab/#report/" + hash
    };
}

function labFpsUrl(id, rt) {
    return PORTWATCH_SITE + "/fps/#build=" + encodeURIComponent(id) + (rt === "on" || rt === "off" ? "&rt=" + rt : "");
}

function labApiOnlyView(row) {
    return {
        id: row.id,
        name: row.name,
        repo: row.repo,
        source: row.source,
        effortId: row.effortId,
        testers: 0,
        rt: "",
        lab: null,
        gta: {},
        byVendor: {},
        fpsRange: null,
        need: null,
        memoryAtLeast: null,
        worksShare: null,
        crashesPerHour: null,
        modes: {}
    };
}

function labScoreSoFar(raw, qualified, retired) {
    const lab = raw && raw.lab && typeof raw.lab === "object" ? raw.lab : null;
    const score = lab ? finiteOrNull(lab.score) : null;
    const rt = raw && (raw.rt === "on" || raw.rt === "off") ? raw.rt : "";
    let tail = ". It doesn't count in the race until the build is on the bar.";
    if (retired)
        tail = ". Retired builds are no longer ranked.";
    else if (qualified)
        tail = ".";
    return {
        score: score,
        text: score !== null ? formatScore(score) : "—",
        rt: rt,
        rtLabel: labRtLabel(rt),
        tip: score !== null
            ? "Lab score " + formatScore(score) + (rt ? ", from " + labRtLabel(rt) + " reports" : "") + tail
            : "No score yet: scores are worked out " + LAB_CADENCE_TEXT + "."
    };
}

function normalizeLabItem(entry, ctx) {
    const v = entry.view;
    const id = String(v.id);
    const meta = ctx.apiById[id] || null;
    const raw = ctx.allById[id] || null;
    const base = raw || v;
    const tab = entry.tab === "needs" || entry.tab === "retired" ? entry.tab : "ranked";
    const retired = tab === "retired" || !!(meta && meta.status === "retired");
    const repoRaw = (typeof v.repo === "string" && v.repo) ? v.repo : (meta ? meta.repo : "");
    const link = labRepoLink(repoRaw);
    const hasRepo = repoRaw.length > 0;
    const offGitHub = hasRepo && link.url.length === 0;
    const effortId = String(v.effortId || (meta ? meta.effortId : "") || "");
    const source = meta && meta.source ? meta.source : (typeof v.source === "string" ? v.source : "");
    const effort = effortId && Object.prototype.hasOwnProperty.call(ctx.effortById, effortId) ? ctx.effortById[effortId] : null;
    let siteScore = finiteOrNull(v.siteScore);
    if (siteScore === null && effort)
        siteScore = scoreEffort(effort).score;
    const lab = v.lab || {};
    const qualified = entry.qualified === true;
    const score = qualified ? finiteOrNull(lab.score) : null;
    const apiOnly = entry.apiOnly === true;
    const open = !retired;
    const liveTesters = meta ? meta.testers : 0;
    const viewMode = entry.viewMode === "on" || entry.viewMode === "off" ? entry.viewMode : "";
    const g = v.gta || {};
    const fpsRaw = finiteOrNull(g.fps);
    const fps = fpsRaw !== null ? fpsRaw : 0;
    const hasView = !!v.lab;
    const reached = hasView && lab.reached ? String(lab.reached) : "";
    const furthest = hasView ? labFurthestStep(g) : "";
    const tk = lab.tracks || {};
    const works = finiteOrNull(v.worksShare);
    const crashes = finiteOrNull(v.crashesPerHour);
    const testers = Number(v.testers) || 0;
    const urls = labBuildUrls(id);
    const rt = v.rt === "on" || v.rt === "off" ? v.rt : "";
    const range = isList(v.fpsRange) && v.fpsRange.length === 2 ? v.fpsRange : null;
    const notice = labNotice(id);
    const short = !labModeCounts(raw, "");
    const pts = labShownPoints(raw, id, short);
    const chip = open && !apiOnly ? labToGoChip(raw, id, short) : { mode: "", toGo: 0, text: "", tip: "" };
    const showMeters = open && (short || LAB_MODES.some(m => labWaits(raw, m)));
    const soFar = labScoreSoFar(raw, qualified, retired);
    let status = null;
    if (retired)
        status = { line: LAB_RETIRED_TIP, short: "Retired" };
    else if (!qualified && !apiOnly)
        status = labWaitingStatus(raw, id, LAB_MODES, "");
    const statusText = apiOnly ? "Not scored yet" : "";
    const liveTestersText = apiOnly
        ? ((liveTesters > 0 ? plural(liveTesters, "tester", "testers") + " so far" : "No testers yet") + " · scored " + LAB_CADENCE_TEXT)
        : "";
    const gtaSteps = {};
    for (let i = 0; i < LAB_LADDER_STEPS.length; i++) {
        const key = LAB_LADDER_STEPS[i];
        gtaSteps[key] = ladderValue(g[key]);
    }
    let displayRepo = link.url ? link.label : "No public code";
    if (offGitHub)
        displayRepo = LAB_OFF_GITHUB_TEXT;
    else if (!hasRepo && source.length > 0)
        displayRepo = "Team build · no public code";
    return {
        id: id,
        name: String(v.name || id),
        tab: tab,
        repo: link.url ? link.label : "",
        displayRepo: displayRepo,
        openUrl: link.url,
        isGitHubLink: link.isGitHub,
        codeHostLabel: link.hostLabel,
        offGitHub: offGitHub,
        isPrivate: !hasRepo,
        isTeamBuild: !hasRepo && (source.length > 0 || !effortId),
        source: source,
        apiRepo: meta ? meta.repo : "",
        apiStatus: meta ? meta.status : "",
        endorsements: meta ? meta.endorsements : 0,
        liveTesters: liveTesters,
        apiOnly: apiOnly,
        retired: retired,
        canReport: open,
        onBar: !short,
        statusText: statusText,
        liveTestersText: liveTestersText,
        statusLine: apiOnly && !retired ? statusText + " · " + liveTestersText : (status ? status.line : ""),
        statusShort: apiOnly && !retired ? statusText : (status ? status.short : ""),
        createdAtMs: meta ? meta.createdAtMs : 0,
        testingAtMs: meta ? meta.testingAtMs : 0,
        effortId: effortId,
        effortName: effort ? String(effort.name || effortId) : "",
        siteScore: siteScore,
        siteScoreText: siteScore !== null ? formatScore(siteScore) : "",
        rt: rt,
        rtLabel: labRtLabel(rt),
        shortView: v.shortView === true,
        qualified: qualified,
        waiting: !qualified,
        minTesters: LAB_MIN_TESTERS,
        rank: 0,
        testers: testers,
        totalTesters: raw ? (Number(raw.testers) || 0) : testers,
        reports: Number(v.reports) || 0,
        withEvidence: Number(v.withEvidence) || 0,
        testersText: plural(testers, "tester", "testers"),
        toGo: qualified || retired ? 0 : (apiOnly ? LAB_MIN_TESTERS : labModeToGo(raw, viewMode)),
        nextMode: chip.mode,
        toGoChipText: chip.text,
        toGoChipTip: chip.tip,
        meters: showMeters ? labModeMeters(raw, id, LAB_MODES, short) : [],
        points: open ? pts.n : 0,
        pointsMode: open ? pts.mode : "",
        pointsText: open ? labPointsText(pts.n) : "",
        pointsTip: open ? pts.tip : "",
        pointsHot: open && short,
        notice: notice !== null,
        noticeMode: notice ? notice.mode : "",
        noticeText: notice ? notice.text : "",
        runsOn: labRunsOn(raw, id),
        hasScore: score !== null,
        score: score !== null ? score : 0,
        scoreText: score !== null ? formatScore(score) : "—",
        scoreSoFar: soFar.score,
        scoreSoFarText: soFar.text,
        scoreSoFarRt: soFar.rt,
        scoreSoFarRtLabel: soFar.rtLabel,
        scoreSoFarTip: soFar.tip,
        fraction: score !== null ? clamp01(score / 100) : 0,
        reached: reached,
        reachedLabel: reached ? milestoneLabel(reached) : "",
        playable: lab.playable === true,
        furthestStep: furthest,
        furthestStepLabel: furthest ? milestoneLabel(furthest) : "",
        gta: gtaSteps,
        fps: fps,
        hasFps: fps > 0,
        fpsText: fps > 0 ? formatFps(fps) + " FPS" : "—",
        fpsShort: fpsShortText(fps),
        fpsRangeText: range ? (formatFps(range[0]) + "–" + formatFps(range[1])) : "",
        render: finiteOrNull(g.render),
        renderText: finiteOrNull(g.render) !== null ? formatPercent(g.render) : "—",
        renderCountedNote: labRenderCountedNote(tk),
        worksShare: works,
        worksShareText: works !== null ? formatPercent(works) : "—",
        crashesPerHour: crashes,
        crashesText: crashes !== null ? (round1(crashes) + " crashes / h") : "—",
        burst: v.burst === true,
        tracks: labTracks(v),
        features: labFeatures(v.features),
        modes: labModeSummaries(base, id, open),
        statsUrl: urls.statsUrl,
        reportUrl: open ? urls.reportUrl : "",
        fpsUrl: labFpsUrl(id, rt)
    };
}

function labNominatedItem(x, needed, now) {
    const urls = labBuildUrls(x.id);
    const link = labRepoLink(x.repo);
    return {
        id: x.id,
        name: x.name,
        repo: link.url ? link.label : "",
        openUrl: link.url,
        codeHostLabel: link.hostLabel,
        displayRepo: link.url ? link.label : (x.repo ? LAB_OFF_GITHUB_TEXT : "No public code"),
        source: x.source,
        endorsements: x.endorsements,
        endorsePoints: x.endorsePoints,
        endorsementsNeeded: needed,
        endorsementsText: x.endorsePoints + " / " + needed + " endorsement points",
        progressFraction: clamp01(x.endorsePoints / needed),
        testers: x.testers,
        createdAtMs: x.createdAtMs,
        nominatedAgo: x.createdAtMs > 0 ? formatAgo(x.createdAtMs, now) : "",
        statsUrl: urls.statsUrl,
        reportUrl: urls.reportUrl
    };
}

function labListFields(rtMode) {
    return {
        points: Object.assign({}, LAB_POINTS),
        maxPoints: LAB_POINTS.newBuild,
        cadenceText: LAB_CADENCE_TEXT,
        rankedTitle: "Ranked builds",
        needsTitle: "Needs testers",
        needsSub: "Not on the bar yet: under " + LAB_MIN_TESTERS + " testers in both RT modes, or a part of the score still unmeasured."
            + " Reports here earn the most points.",
        needsEmptyText: "Every open build has its testers.",
        nominatedTitle: "Nominated",
        nominatedSub: "Waiting for endorsements from Trusted Testers before they open for testing.",
        nominatedEmptyText: "No nominations waiting.",
        retiredTitle: "Retired",
        retiredSub: "Far behind the others and no longer open for reports. Their reports still count in points and totals.",
        retiredEmptyText: "No retired builds.",
        emptyRankedText: labEmptyRankedText(rtMode),
        emptyBarText: labEmptyRankedText("")
    };
}

function emptyLabModel(rtMode, sortKey, endorsementsNeeded) {
    return Object.assign({
        valid: false,
        updatedIso: "",
        updatedAgo: "",
        note: "",
        reference: "",
        totals: { testers: 0, reports: 0 },
        rtMode: rtMode,
        sort: sortKey,
        minTesters: LAB_MIN_TESTERS,
        endorsementsNeeded: endorsementsNeeded,
        tabsFromApi: false,
        rankedItems: [],
        bestRankedItems: [],
        needsItems: [],
        nominatedItems: [],
        retiredItems: [],
        teamBuildItems: [],
        byEffortId: {},
        byRepo: {},
        headline: {
            leader: null,
            score: 0,
            scoreText: "—",
            furthestKey: "",
            furthestLabel: "",
            totalTesters: 0,
            rankedCount: 0,
            answer: "Not yet"
        }
    }, labListFields(rtMode));
}

function isLabCommunity(raw) {
    return !!raw && typeof raw === "object" && !isList(raw) && !!raw.builds && typeof raw.builds === "object" && !isList(raw.builds);
}

function labPick(src, fields) {
    const out = {};
    for (let i = 0; i < fields.length; i++) {
        const k = fields[i];
        if (Object.prototype.hasOwnProperty.call(src, k) && src[k] !== undefined)
            out[k] = src[k];
    }
    return out;
}

function labCommunityCache(raw) {
    if (!isLabCommunity(raw))
        return null;
    const builds = {};
    const ids = Object.keys(raw.builds);
    for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const b = raw.builds[id];
        if (id === "__proto__" || !b || typeof b !== "object" || isList(b))
            continue;
        const status = b.status || "testing";
        if (status !== "testing" && status !== "retired")
            continue;
        const out = labPick(b, LAB_CACHE_BUILD_FIELDS);
        if (b.modes && typeof b.modes === "object" && !isList(b.modes)) {
            out.modes = {};
            for (let j = 0; j < LAB_MODES.length; j++) {
                const m = b.modes[LAB_MODES[j]];
                if (m && typeof m === "object" && !isList(m))
                    out.modes[LAB_MODES[j]] = labPick(m, LAB_CACHE_MODE_FIELDS);
            }
        }
        builds[id] = out;
    }
    const out = { builds: builds };
    const top = ["updated", "note", "reference", "totals"];
    for (let i = 0; i < top.length; i++) {
        if (raw[top[i]] !== undefined && raw[top[i]] !== null)
            out[top[i]] = raw[top[i]];
    }
    return out;
}

function labCommunityFromCache(cached) {
    if (typeof cached === "string") {
        try {
            return labCommunityCache(JSON.parse(cached));
        } catch (e) {
            return null;
        }
    }
    return labCommunityCache(cached);
}

function labTabRows(api, builds) {
    if (api.items.length > 0)
        return { fromApi: true, rows: api.items };
    const rows = [];
    const ids = Object.keys(builds);
    for (let i = 0; i < ids.length; i++) {
        const e = builds[ids[i]];
        if (!e || typeof e !== "object")
            continue;
        rows.push({
            id: ids[i],
            name: String(e.name || ids[i]),
            repo: typeof e.repo === "string" ? e.repo : "",
            source: typeof e.source === "string" ? e.source : "",
            effortId: String(e.effortId || ""),
            status: String(e.status || "testing"),
            endorsements: 0,
            endorsePoints: 0,
            testers: Number(e.testers) || 0,
            createdAtMs: 0,
            testingAtMs: 0,
            order: i
        });
    }
    return { fromApi: false, rows: rows };
}

function findLabItem(labModel, buildId, tab) {
    if (!labModel || typeof labModel !== "object" || !buildId)
        return null;
    const order = [];
    if (tab === "ranked")
        order.push(labModel.rankedItems);
    else if (tab === "needs")
        order.push(labModel.needsItems);
    else if (tab === "retired")
        order.push(labModel.retiredItems);
    order.push(labModel.retiredItems, labModel.rankedItems, labModel.needsItems, labModel.bestRankedItems);
    for (let i = 0; i < order.length; i++) {
        const list = toArray(order[i]);
        for (let j = 0; j < list.length; j++) {
            if (list[j] && list[j].id === buildId)
                return list[j];
        }
    }
    return null;
}

function labLinkOf(item) {
    return {
        id: item.id,
        name: item.name,
        score: item.hasScore ? item.score : null,
        scoreText: item.hasScore ? item.scoreText : "",
        rt: item.rt,
        rtLabel: item.rtLabel,
        testers: item.testers,
        qualified: item.qualified,
        scoreSoFarText: item.scoreSoFarText
    };
}

function buildLabModel(communityData, apiBuildsRaw, trackerRaw, options, nowMs) {
    const opts = options || {};
    const rtMode = opts.rtMode === "on" || opts.rtMode === "off" ? opts.rtMode : "";
    const sortKey = LAB_SORTS[opts.sort] ? opts.sort : "score";
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const api = normalizeLabApiBuilds(apiBuildsRaw);
    const nukedIds = labNukedLabIds(trackerRaw);
    const isNuked = id => Object.prototype.hasOwnProperty.call(nukedIds, id);

    const effortById = Object.create(null);
    if (trackerRaw && isList(trackerRaw.efforts)) {
        for (let i = 0; i < trackerRaw.efforts.length; i++) {
            const e = trackerRaw.efforts[i];
            if (e && e.id)
                effortById[e.id] = e;
        }
    }

    const nominatedItems = api.items
        .filter(x => x.status === "nominated")
        .sort((a, b) => (b.endorsePoints - a.endorsePoints) || (b.createdAtMs - a.createdAtMs) || (a.order - b.order))
        .map(x => labNominatedItem(x, api.endorsementsNeeded, now));

    if (!isLabCommunity(communityData)) {
        const empty = emptyLabModel(rtMode, sortKey, api.endorsementsNeeded);
        empty.nominatedItems = nominatedItems;
        return empty;
    }

    const allById = Object.create(null);
    const raceBuilds = [];
    const ids = Object.keys(communityData.builds);
    for (let i = 0; i < ids.length; i++) {
        const raw = communityData.builds[ids[i]];
        if (!raw || typeof raw !== "object")
            continue;
        const b = Object.assign({}, raw, { id: ids[i], name: raw.name || ids[i], testers: Number(raw.testers) || 0, keyOrder: i });
        allById[ids[i]] = b;
        if ((raw.status || "testing") === "testing" && !isNuked(ids[i]))
            raceBuilds.push(b);
    }

    const ctx = { apiById: api.byId, effortById: effortById, allById: allById };
    const normalizeAll = (list, mode) => list.map(entry => normalizeLabItem(Object.assign({}, entry, { viewMode: mode }), ctx));
    const ranks = list => {
        for (let i = 0; i < list.length; i++)
            list[i].rank = i + 1;
        return list;
    };

    const bestRanked = ranks(normalizeAll(labViews(raceBuilds, ""), ""));
    let rankedItems = rtMode ? ranks(normalizeAll(labViews(raceBuilds, rtMode), rtMode)) : bestRanked;
    if (sortKey !== "score")
        rankedItems = rankedItems.slice().sort(LAB_SORTS[sortKey]);

    const tabs = labTabRows(api, communityData.builds);
    const keyed = tabs.rows.map(row => ({ row: row, key: labPromiseKey(row, allById[row.id] || null) }));
    const tabItems = (status, tab, keep) => keyed
        .filter(x => x.row.status === status && keep(x.row))
        .sort((x, y) => compareLabPromise(x.key, y.key))
        .map(x => {
            const known = allById[x.row.id] || null;
            return normalizeLabItem({
                view: known || labApiOnlyView(x.row),
                qualified: false,
                apiOnly: !known,
                tab: tab,
                viewMode: ""
            }, ctx);
        });
    const needsItems = tabItems("testing", "needs", row => !labModeCounts(allById[row.id] || null, ""));
    const retiredItems = tabItems("retired", "retired", () => true);

    const openItems = bestRanked.filter(item => !item.retired).concat(needsItems);
    const teamBuildItems = openItems.filter(item => item.isTeamBuild);
    const byEffortId = Object.create(null);
    const byRepo = Object.create(null);
    for (let i = 0; i < openItems.length; i++) {
        const item = openItems[i];
        if (item.effortId && !Object.prototype.hasOwnProperty.call(byEffortId, item.effortId))
            byEffortId[item.effortId] = labLinkOf(item);
        const repoKey = item.isGitHubLink ? item.repo.toLowerCase() : "";
        if (repoKey && !Object.prototype.hasOwnProperty.call(byRepo, repoKey))
            byRepo[repoKey] = labLinkOf(item);
    }

    const leader = bestRanked.length > 0 ? bestRanked[0] : null;
    let furthestIdx = -1;
    for (let i = 0; i < bestRanked.length; i++) {
        const idx = Math.max(0, MILESTONES.findIndex(m => m.key === bestRanked[i].reached));
        if (idx > furthestIdx)
            furthestIdx = idx;
    }
    const furthest = furthestIdx >= 0 ? MILESTONES[furthestIdx] : null;
    const leaderScore = leader ? leader.score : 0;
    const totals = communityData.totals || {};

    return Object.assign({
        valid: true,
        updatedIso: String(communityData.updated || ""),
        updatedAgo: formatAgo(communityData.updated, now),
        note: communityData.note ? String(communityData.note) : "",
        reference: communityData.reference ? String(communityData.reference) : "",
        totals: { testers: Number(totals.testers) || 0, reports: Number(totals.reports) || 0 },
        rtMode: rtMode,
        sort: sortKey,
        minTesters: LAB_MIN_TESTERS,
        endorsementsNeeded: api.endorsementsNeeded,
        tabsFromApi: tabs.fromApi,
        rankedItems: rankedItems,
        bestRankedItems: bestRanked,
        needsItems: needsItems,
        nominatedItems: nominatedItems,
        retiredItems: retiredItems,
        teamBuildItems: teamBuildItems,
        byEffortId: byEffortId,
        byRepo: byRepo,
        headline: {
            leader: leader,
            score: leaderScore,
            scoreText: leader ? leader.scoreText : "—",
            furthestKey: furthest ? furthest.key : "",
            furthestLabel: furthest ? furthest.label : "",
            totalTesters: Number(totals.testers) || 0,
            rankedCount: bestRanked.length,
            answer: headlineAnswer(furthest ? furthest.key : "", leaderScore)
        }
    }, labListFields(rtMode));
}

function exeStatusLabel(status) {
    if (status === "released")
        return "Released";
    if (status === "expected")
        return "Expected";
    return status ? String(status) : "";
}

var PINNED_MAX = 500;
var PINNED_NAME_MAX = 40;
var PINNED_DEFAULT_NAME = "4lwayz";

function escapeStyledText(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function pinnedRichSegment(s) {
    return escapeStyledText(s)
        .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
        .replace(/\n/g, "<br>");
}

function pinnedLinkLabel(url) {
    const shown = url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");
    return shown.length > 42 ? shown.slice(0, 40) + "…" : shown;
}

var PINNED_LINK_TOKEN = "(link)";

function isLinkPathSafe(rest) {
    return !/\.\.|%2e|\/\.([/?#]|$)|\\/i.test(rest || "");
}

function isPinnedLinkAllowed(url) {
    if (typeof url !== "string")
        return false;
    const m = /^https:\/\/((www\.)?portwatch-vi\.xyz|github\.com\/4lwayz\/portwatch-vi)([/?#].*)?$/.exec(url);
    return !!m && isLinkPathSafe(m[3]);
}

function mapPinnedParts(text, onText, onUrl) {
    return String(text).split(/(https?:\/\/[^\s<>"']+)/gi).map((part, i) => {
        if (i % 2 === 0)
            return onText(part);
        const url = part.replace(/[.,;:!?)\]*]+$/, "");
        return onUrl(url, part.slice(url.length));
    }).join("");
}

function pinnedRichText(text) {
    return mapPinnedParts(text, pinnedRichSegment, (url, tail) => {
        if (!isPinnedLinkAllowed(url))
            return escapeStyledText(PINNED_LINK_TOKEN + tail);
        return "<a href=\"" + url + "\">" + escapeStyledText(pinnedLinkLabel(url)) + "</a>" + escapeStyledText(tail);
    });
}

function pinnedPlainText(text) {
    return mapPinnedParts(text, s => s, (url, tail) => (isPinnedLinkAllowed(url) ? url : PINNED_LINK_TOKEN) + tail)
        .replace(/\*\*(.+?)\*\*/g, "$1");
}

function pinnedTextOf(text) {
    return typeof text === "string" ? text.replace(/\r\n?/g, "\n").trim().slice(0, PINNED_MAX) : "";
}

var PINNED_CTA_TITLE_MAX = 40;
var PINNED_CTA_TEXT_MAX = 240;
var PINNED_CTA_LABEL_MAX = 40;
var PINNED_CTA_URL_MAX = 500;
var PINNED_DOWNLOAD_RE = /\/(releases|archive|raw|download|downloads|attachments|zipball|tarball|artifacts)([/?#]|$)|[?&](raw|download)=|(^https:\/\/|\.)(raw\.githubusercontent\.com|codeload\.github\.com|objects\.githubusercontent\.com)([/?#:]|$)|\.(exe|msi|zip|7z|rar|tar|gz|tgz|xz|apk|iso|bin|dmg|appimage)([?#]|$)/i;

function pinnedCtaUrl(url) {
    return isPinnedLinkAllowed(url) && !PINNED_DOWNLOAD_RE.test(url) ? url : "";
}

function pinnedCtaCacheOf(raw) {
    if (!raw || typeof raw !== "object" || isList(raw))
        return null;
    const str = (v, max) => typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "";
    const out = {
        title: str(raw.title, PINNED_CTA_TITLE_MAX),
        text: str(raw.text, PINNED_CTA_TEXT_MAX),
        label: str(raw.label, PINNED_CTA_LABEL_MAX),
        url: str(raw.url, PINNED_CTA_URL_MAX)
    };
    return out.label && /^https:\/\/[^\s"'<>]+$/i.test(out.url) ? out : null;
}

function parsePinnedCta(raw) {
    const c = pinnedCtaCacheOf(raw);
    if (!c)
        return null;
    const url = pinnedCtaUrl(c.url);
    const title = pinnedPlainText(c.title.replace(/\s+/g, " "));
    if (!title && !c.text && !url)
        return null;
    return {
        title: title,
        text: c.text,
        richText: pinnedRichText(c.text),
        plainText: pinnedPlainText(c.text),
        label: pinnedPlainText(c.label.replace(/\s+/g, " ")),
        url: url,
        hasButton: url.length > 0
    };
}

function parsePinned(raw, nowMs) {
    if (!raw || typeof raw !== "object" || isList(raw) || raw.show === false)
        return null;
    const text = pinnedTextOf(raw.text);
    const cta = parsePinnedCta(raw.cta);
    if (text.length === 0 && !cta)
        return null;
    const rawName = typeof raw.name === "string" ? raw.name.trim() : "";
    const name = (rawName || PINNED_DEFAULT_NAME).slice(0, PINNED_NAME_MAX);
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const updated = typeof raw.updated === "string" && Number.isFinite(Date.parse(raw.updated)) ? raw.updated : "";
    return {
        name: name,
        initial: (Array.from(name)[0] || "?").toUpperCase(),
        text: text,
        richText: pinnedRichText(text),
        plainText: pinnedPlainText(text),
        cta: cta,
        updatedIso: updated,
        updatedAgo: formatAgo(updated, now)
    };
}

var MODS_PAGE = PORTWATCH_SITE + "/mods/";
var MODS_WORKS_MIN = 3;
var MODS_CACHE_VERSION = 1;
var MODS_CACHE_TOP = 12;
var MODS_MORE = 4;
var MODS_NAMES_PER_BUILD = 50;
var MODS_ID_RE = /^[a-z0-9-]{1,64}$/;
var MODS_BUILD_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
var MODS_CATEGORIES = [
    { key: "launchers", label: "Launchers", icon: "rocket_launch" },
    { key: "menus", label: "Mod menus", icon: "list_alt" },
    { key: "multiplayer", label: "Multiplayer", icon: "group" },
    { key: "hooks", label: "Script hooks", icon: "code" },
    { key: "graphics", label: "Graphics", icon: "palette" },
    { key: "fixes", label: "Fixes", icon: "build" },
    { key: "fun", label: "Fun", icon: "auto_awesome" },
    { key: "other", label: "Other", icon: "apps" }
];

function modsCategory(key) {
    for (let i = 0; i < MODS_CATEGORIES.length; i++) {
        if (MODS_CATEGORIES[i].key === key)
            return MODS_CATEGORIES[i];
    }
    return MODS_CATEGORIES[MODS_CATEGORIES.length - 1];
}

function modsIsCategory(key) {
    return MODS_CATEGORIES.some(c => c.key === key);
}

function modsCats(m) {
    const out = [];
    const all = [m.category].concat(isList(m.also) ? toArray(m.also) : []);
    for (let i = 0; i < all.length; i++) {
        if (typeof all[i] === "string" && modsIsCategory(all[i]) && out.indexOf(all[i]) === -1)
            out.push(all[i]);
    }
    return out;
}

function modsShown(m) {
    return !!m && typeof m === "object" && !m.hidden && !(m.gh && typeof m.gh === "object" && m.gh.archived);
}

function modsByTrending(a, b) {
    return (Number(!!a.stale) - Number(!!b.stale))
        || ((Number(b.trending) || 0) - (Number(a.trending) || 0))
        || ((Number(b.likes) || 0) - (Number(a.likes) || 0))
        || ((Number(b.stars) || 0) - (Number(a.stars) || 0));
}

function modsVerdict(yes, n) {
    const total = Number(n) || 0;
    if (total <= 0)
        return null;
    const share = Math.max(0, Number(yes) || 0) / total;
    const kind = share >= 0.75 ? "works" : (share <= 0.25 ? "broken" : "mixed");
    return { kind: kind, early: total < MODS_WORKS_MIN, yes: Number(yes) || 0, n: total, share: share };
}

function modsUrl(id) {
    return typeof id === "string" && MODS_ID_RE.test(id) ? MODS_PAGE + "#" + id : "";
}

function modsCategoryUrl(key) {
    return typeof key === "string" && modsIsCategory(key) ? MODS_PAGE + "#cat=" + key : "";
}

function modsText(v, max) {
    return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function modsCount(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function normalizeModEntry(m) {
    const gh = m.gh && typeof m.gh === "object" && !isList(m.gh) ? m.gh : {};
    return {
        id: typeof m.id === "string" && MODS_ID_RE.test(m.id) ? m.id : "",
        name: modsText(m.name, 60) || modsText(m.id, 60),
        category: typeof m.category === "string" ? m.category : "",
        also: modsCats(m).filter(k => k !== m.category),
        licence: modsText(gh.licence, 40),
        likes: modsCount(m.likes),
        stars: modsCount(gh.stars),
        trending: Number(m.trending) || 0,
        stale: m.stale === true,
        blurb: modsText(gh.description, 200) || modsText(gh.lead, 200)
    };
}

function compactModsCache(raw) {
    const list = raw && typeof raw === "object" && isList(raw.mods) ? toArray(raw.mods) : [];
    const shown = list.filter(modsShown).filter(m => typeof m.id === "string" && MODS_ID_RE.test(m.id));
    const entries = shown.map(m => ({ raw: m, mod: normalizeModEntry(m) }));
    entries.sort((a, b) => modsByTrending(a.mod, b.mod));
    const pickId = raw && raw.pick && typeof raw.pick === "object" && typeof raw.pick.id === "string" && MODS_ID_RE.test(raw.pick.id) ? raw.pick.id : "";

    const counts = {};
    for (let i = 0; i < MODS_CATEGORIES.length; i++)
        counts[MODS_CATEGORIES[i].key] = 0;
    const worksIndex = {};
    for (let i = 0; i < entries.length; i++) {
        const cats = modsCats(entries[i].raw);
        for (let j = 0; j < cats.length; j++)
            counts[cats[j]]++;
        const works = isList(entries[i].raw.works) ? toArray(entries[i].raw.works) : [];
        for (let j = 0; j < works.length; j++) {
            const w = works[j];
            if (!w || typeof w !== "object" || typeof w.build !== "string" || !MODS_BUILD_RE.test(w.build))
                continue;
            const v = modsVerdict(w.yes, w.n);
            if (!v || v.kind !== "works" || v.early)
                continue;
            if (!Object.prototype.hasOwnProperty.call(worksIndex, w.build))
                worksIndex[w.build] = [];
            const names = worksIndex[w.build];
            if (names.length < MODS_NAMES_PER_BUILD && names.indexOf(entries[i].mod.name) === -1)
                names.push(entries[i].mod.name);
        }
    }

    const top = entries.filter(e => e.mod.id !== pickId).slice(0, MODS_CACHE_TOP).map(e => e.mod);
    const pickEntry = pickId ? entries.find(e => e.mod.id === pickId) : null;
    if (pickEntry) {
        top.push(pickEntry.mod);
        top.sort(modsByTrending);
    }

    return {
        v: MODS_CACHE_VERSION,
        updated: raw && typeof raw.updated === "string" ? raw.updated : "",
        pickId: pickEntry ? pickId : "",
        shown: entries.length,
        mods: top,
        counts: counts,
        worksIndex: worksIndex
    };
}

function modsCachedEntry(m) {
    return {
        id: m.id,
        name: modsText(m.name, 60) || m.id,
        category: typeof m.category === "string" ? m.category : "",
        also: isList(m.also) ? toArray(m.also).filter(k => typeof k === "string" && modsIsCategory(k)) : [],
        licence: modsText(m.licence, 40),
        likes: modsCount(m.likes),
        stars: modsCount(m.stars),
        trending: Number(m.trending) || 0,
        stale: m.stale === true,
        blurb: modsText(m.blurb, 200)
    };
}

function modsItemView(mod) {
    const cats = modsCats(mod);
    const main = modsCategory(mod.category);
    const meta = [cats.length > 0 ? cats.map(k => modsCategory(k).label).join(" + ") : main.label];
    if (mod.licence)
        meta.push(mod.licence);
    meta.push("♥ " + mod.likes);
    meta.push("★ " + formatCompactCount(mod.stars));
    return {
        id: mod.id,
        name: mod.name,
        categoryKey: main.key,
        categoryLabel: main.label,
        categoriesText: meta[0],
        icon: main.icon,
        licence: mod.licence,
        likes: mod.likes,
        stars: mod.stars,
        starsText: formatCompactCount(mod.stars),
        blurb: mod.blurb,
        stale: mod.stale,
        metaText: meta.join(" · "),
        url: modsUrl(mod.id)
    };
}

function emptyModsModel() {
    return { valid: false, updatedIso: "", updatedAgo: "", shown: 0, pick: null, more: [], categories: [], worksIndex: {}, pageUrl: MODS_PAGE };
}

function buildModsModel(data, nowMs) {
    if (!data || typeof data !== "object" || !isList(data.mods))
        return emptyModsModel();
    const compact = data.v === MODS_CACHE_VERSION && data.counts && typeof data.counts === "object" ? data : compactModsCache(data);
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const mods = toArray(compact.mods)
        .filter(m => m && typeof m === "object" && typeof m.id === "string" && MODS_ID_RE.test(m.id))
        .map(modsCachedEntry)
        .sort(modsByTrending);
    const pick = compact.pickId ? (mods.find(m => m.id === compact.pickId) || null) : null;
    const more = mods.filter(m => m !== pick).slice(0, MODS_MORE);
    const counts = compact.counts || {};
    const categories = MODS_CATEGORIES
        .map(c => ({ key: c.key, label: c.label, icon: c.icon, count: modsCount(counts[c.key]), url: modsCategoryUrl(c.key) }))
        .filter(c => c.count > 0);
    const worksIndex = compact.worksIndex && typeof compact.worksIndex === "object" && !isList(compact.worksIndex) ? compact.worksIndex : {};
    return {
        valid: true,
        updatedIso: String(compact.updated || ""),
        updatedAgo: formatAgo(compact.updated, now),
        shown: modsCount(compact.shown),
        pick: pick ? modsItemView(pick) : null,
        more: more.map(modsItemView),
        categories: categories,
        worksIndex: worksIndex,
        pageUrl: MODS_PAGE
    };
}

function modsErrorNote(hasSaved, errorKind, error) {
    const msg = typeof error === "string" ? error : "";
    if (msg.length === 0)
        return "";
    if (!hasSaved)
        return "Could not load mods. " + msg;
    return (errorKind === "network" ? "Offline: showing saved mods. " : "Showing saved mods. ") + msg;
}

function modsWorkingOn(modsModel, buildId) {
    const idx = modsModel && modsModel.worksIndex && typeof modsModel.worksIndex === "object" ? modsModel.worksIndex : null;
    if (!idx || typeof buildId !== "string" || !Object.prototype.hasOwnProperty.call(idx, buildId) || !isList(idx[buildId]))
        return { count: 0, names: [] };
    const names = toArray(idx[buildId]).filter(n => typeof n === "string" && n.length > 0);
    return { count: names.length, names: names };
}

function labModsText(modsModel, build) {
    if (!build || typeof build !== "object" || build.retired === true || typeof build.id !== "string")
        return "";
    const w = modsWorkingOn(modsModel, build.id);
    if (w.count <= 0)
        return "";
    const shown = w.names.slice(0, 3).join(", ");
    return "Mods that work here: " + w.count + " · " + shown + (w.count > 3 ? " and " + (w.count - 3) + " more" : "");
}

function buildActivityModel(trackerRaw, labModel, nowMs, pinnedRaw) {
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const raw = trackerRaw && typeof trackerRaw === "object" ? trackerRaw : {};
    const exeRaw = raw.exe && typeof raw.exe === "object" ? raw.exe : null;
    const exe = exeRaw ? {
        status: String(exeRaw.status || ""),
        statusLabel: exeStatusLabel(exeRaw.status),
        released: exeRaw.status === "released",
        expected: exeRaw.expected ? String(exeRaw.expected) : "",
        expectedAt: exeRaw.expectedAt ? String(exeRaw.expectedAt) : "",
        releasedAt: exeRaw.releasedAt ? String(exeRaw.releasedAt) : "",
        releasedAgo: formatAgo(exeRaw.releasedAt, now),
        by: exeRaw.by ? String(exeRaw.by) : "",
        note: exeRaw.note ? String(exeRaw.note) : "",
        sourceUrl: safeExeSourceUrl(exeRaw.source),
        sourceHost: urlHostText(exeRaw.source)
    } : null;

    const changesRaw = isList(raw.changes) ? toArray(raw.changes).filter(c => c && typeof c === "object" && c.text) : [];
    const changes = changesRaw.slice().reverse().slice(0, 15).map(c => ({
        date: c.date ? String(c.date) : "",
        kind: c.kind ? String(c.kind) : "",
        text: String(c.text)
    }));

    const newsRaw = isList(raw.news) ? toArray(raw.news).filter(n => n && typeof n === "object" && n.title) : [];
    const news = newsRaw
        .map(n => ({ n: n, at: parseMs(n.publishedAt || n.date) }))
        .sort((a, b) => b.at - a.at)
        .slice(0, 10)
        .map(x => {
            const n = x.n;
            const when = n.publishedAt || n.date;
            return {
                id: String(n.id || ""),
                title: String(n.title),
                dek: n.dek ? String(n.dek) : "",
                category: n.category ? String(n.category) : "",
                date: n.date ? String(n.date) : "",
                publishedAtMs: x.at,
                whenText: formatAgo(when, now) || (n.date ? String(n.date) : ""),
                openUrl: safeNewsUrl(n.id)
            };
        });

    return {
        valid: !!trackerRaw && typeof trackerRaw === "object",
        teamBars: parseTeamBars(raw.teamBars),
        teamBuilds: labModel && isList(labModel.teamBuildItems) ? toArray(labModel.teamBuildItems) : [],
        exe: exe,
        changes: changes,
        news: news,
        pinned: parsePinned(pinnedRaw, now)
    };
}

function labBarLeader(item) {
    return {
        source: "lab",
        id: item.id,
        name: item.name,
        displayRepo: item.displayRepo,
        openUrl: item.openUrl,
        isGitHubLink: item.isGitHubLink,
        codeHostLabel: item.codeHostLabel,
        offGitHub: item.offGitHub,
        score: item.score,
        scoreText: item.scoreText,
        playable: item.playable,
        hasFps: item.hasFps,
        fps: item.fps,
        fpsText: item.fpsText,
        fpsShort: item.fpsShort,
        rt: item.rt,
        rtLabel: item.rtLabel,
        testers: item.testers,
        reachedLabel: item.reachedLabel
    };
}

function buildDashboardModel(trackerRaw, communityRaw, apiBuildsRaw, options, nowMs) {
    const opts = options || {};
    const now = Number.isFinite(nowMs) ? nowMs : Date.now();
    const topBarSource = opts.topBarSource === "tracker" ? "tracker" : "lab";
    const lab = buildLabModel(communityRaw, apiBuildsRaw, trackerRaw, { rtMode: opts.labRtMode, sort: opts.labSort }, now);
    const tracker = buildModel(trackerRaw, !!opts.includePrivateInTop, now, {
        gpuFilter: opts.gpuFilter,
        sort: opts.trackerSort,
        labByEffortId: lab.byEffortId,
        labByRepo: lab.byRepo
    });
    const activity = buildActivityModel(trackerRaw, lab, now, opts.pinned);

    let barLeader = null;
    if (topBarSource !== "tracker" && lab.valid && lab.headline.leader)
        barLeader = labBarLeader(lab.headline.leader);
    else if (tracker.barLeader)
        barLeader = Object.assign({}, tracker.barLeader, { source: "tracker" });

    return {
        valid: lab.valid || tracker.valid,
        topBarSource: topBarSource,
        barSource: barLeader ? barLeader.source : "",
        barLeader: barLeader,
        lab: lab,
        tracker: tracker,
        activity: activity
    };
}
