import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modelSource = fs
    .readFileSync(path.join(__dirname, "..", "PortWatchModel.js"), "utf8")
    .replace(/^\.pragma library\s*\n/, "");

const context = {
    Math,
    Number,
    String,
    Array,
    Object,
    Date,
    RegExp,
    encodeURIComponent
};
vm.createContext(context);
vm.runInContext(modelSource, context);

const Model = context;

// 1. Groundwork-only scoring (0-10%)
{
    const s = Model.scoreEffort({
        groundwork: { loader: 1, shaders: 0.5, graphics: 0.5, proven: 0 },
        gta: { loads: 0, boots: 0, menu: 0, world: 0, playable: 0 }
    });
    // 0.2*1 + 0.28*0.5 + 0.32*0.5 = 0.5 -> 5.0%
    assert.equal(s.score, 5.0);
    assert.equal(s.reached, "groundwork");
    assert.equal(s.playable, false);
}

// 2. Partial milestone ladder step (e.g. XCL: menu=1, world=0.5 -> 35%)
{
    const s = Model.scoreEffort({
        groundwork: { loader: 0.9, shaders: 0.9, graphics: 0.85, proven: 0.9 },
        gta: { loads: 1, boots: 1, menu: 1, world: 0.5, playable: 0 }
    });
    assert.equal(s.score, 35.0);
    assert.equal(s.reached, "menu");
}

// 3. Playable tracks (ZETTROX: story=0.1, render=0.3, fps=2, stability=0.8 -> 64.2%)
{
    const s = Model.scoreEffort({
        gta: {
            loads: 1,
            boots: 1,
            menu: 1,
            world: 1,
            playable: 1,
            story: 0.1,
            render: 0.3,
            fps: 2,
            stability: 0.8
        }
    });
    assert.equal(s.score, 64.2);
    assert.equal(s.reached, "playable");
    assert.equal(s.playable, true);
}

// 4. Full buildModel with public vs private leader, FPS, pros/cons, and nuked sorting
{
    const now = Date.parse("2026-11-25T10:00:00Z");
    const sample = {
        updated: "2026-11-25T07:00:00Z",
        efforts: [
            {
                id: "priv",
                name: "PrivateChamp",
                repo: null,
                basedOn: ["pub"],
                tier: "tracked",
                highlights: ["Private pro"],
                blockers: ["Private con"],
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.4, render: 0.5, fps: 6, stability: 0.8 }
            },
            {
                id: "pub",
                name: "PublicLeader",
                repo: "Org/public-leader",
                tier: "tracked",
                highlights: ["Boots fast", "Renders menus"],
                blockers: ["Low FPS"],
                stats: { stars: 1250, forks: 40, pushedAt: "2026-11-25T09:00:00Z" },
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.1, render: 0.3, fps: 2, stability: 0.8 }
            },
            {
                id: "dead",
                name: "OldPort",
                repo: "Org/old-port",
                tier: "tracked",
                nuked: { at: "2026-11-23", note: "DMCA takedown" },
                highlights: ["Ran exe"],
                blockers: ["Taken offline"],
                stats: { stars: 32000 },
                gta: { loads: 1, boots: 0, menu: 0, world: 0, playable: 0 }
            },
            {
                id: "watch",
                name: "EarlyTool",
                repo: "Org/early",
                tier: "watchlist",
                highlights: ["Clean loader"],
                blockers: ["No frames"],
                groundwork: { loader: 0.5, shaders: 0, graphics: 0, proven: 0 },
                gta: {}
            }
        ]
    };

    const publicTopModel = Model.buildModel(sample, false, now);
    assert.equal(publicTopModel.valid, true);
    assert.equal(publicTopModel.barLeader.id, "pub");
    assert.equal(publicTopModel.topOverall.id, "priv");
    assert.equal(publicTopModel.updatedAgo, "3h ago");
    assert.equal(publicTopModel.raceItems.length, 1);
    assert.equal(publicTopModel.allTrackedItems.length, 3);
    assert.equal(publicTopModel.allTrackedItems[2].id, "dead");
    assert.equal(publicTopModel.allTrackedItems[2].nuked, true);
    assert.equal(publicTopModel.watchlistItems.length, 1);

    const pub = publicTopModel.raceItems[0];
    assert.equal(pub.scoreText, "64.2%");
    assert.equal(pub.fpsText, "2 FPS");
    assert.deepEqual(pub.pros, ["Boots fast", "Renders menus"]);
    assert.deepEqual(pub.cons, ["Low FPS"]);
    assert.equal(pub.openUrl, "https://github.com/Org/public-leader");
    assert.equal(pub.stabilityLabel, "Rarely crashes");

    const privTopModel = Model.buildModel(sample, true, now);
    assert.equal(privTopModel.barLeader.id, "priv");
    assert.equal(privTopModel.barLeader.basedOnText, "Based on PublicLeader");
    assert.equal(privTopModel.barLeader.openUrl, "");
    assert.equal(privTopModel.barLeader.isGitHubLink, false);
}

// 5. Upstream portwatch verification, GPU tags, evidence, provenOn, and missing repo
{
    const now = Date.parse("2026-11-25T19:00:00Z");
    const sample = {
        updated: "2026-11-25T19:00:00Z",
        efforts: [
            {
                id: "dex",
                name: "DexNom",
                repo: "DexNom/VIctory",
                tier: "tracked",
                basedOn: ["early"],
                gpu: ["AMD", "InvalidGPU", "AMD"],
                verification: "portwatch",
                stats: { stars: 705, pushedAt: "2026-11-25T18:00:00Z" },
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.5, render: 0.9, fps: 3, stability: 0.7 }
            },
            {
                id: "doomsday",
                name: "Doomsday",
                repo: null,
                basedOn: [],
                byline: "Working in private",
                evidence: "Confirmed by PortWatch",
                gpu: ["AMD", "NVIDIA"],
                tier: "tracked",
                verification: "portwatch",
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.5, render: 0.85, fps: 4, stability: 0.8 }
            },
            {
                id: "early",
                name: "EarlyLayer",
                repo: "Org/early",
                tier: "watchlist",
                gpu: ["Intel"],
                provenOn: "Minecraft Preview: playable",
                stats: { stars: 10, missing: true, archived: true },
                groundwork: { loader: 0.5, shaders: 0.2, graphics: 0.2, proven: 0.5 },
                gta: {}
            }
        ]
    };

    const m = Model.buildModel(sample, false, now);
    const dex = m.raceItems[0];
    assert.equal(dex.score, 78);
    assert.equal(dex.basedOnText, "Based on EarlyLayer");
    assert.equal(dex.verification, "Verified by PortWatch");
    assert.deepEqual(Array.from(dex.gpus), ["AMD"]);
    assert.equal(dex.gpuText, "AMD");

    const priv = m.topOverall;
    assert.equal(priv.id, "doomsday");
    assert.equal(priv.basedOnText, "");
    assert.equal(priv.evidenceText, "Confirmed by PortWatch");
    assert.deepEqual(Array.from(priv.gpus), ["AMD", "NVIDIA"]);
    assert.equal(priv.gpuText, "AMD / NVIDIA");

    const early = m.watchlistItems[0];
    assert.equal(early.provenOn, "Minecraft Preview: playable");
    assert.equal(early.repoMissing, true);
    assert.equal(early.repoArchived, true);
    assert.deepEqual(Array.from(early.gpus), ["Intel"]);
}

// 6. Invalid payload rejection
{
    const bad = Model.buildModel({}, false, Date.now());
    assert.equal(bad.valid, false);
}

const plain = (v) => JSON.parse(JSON.stringify(v));
const eq = (actual, expected) => assert.deepEqual(plain(actual), plain(expected));
const NOW = Date.parse("2026-11-30T19:00:00Z");

// 7. fpsShort exists on tracker leaders (top bar pill never shows "undefined")
{
    const sample = {
        updated: "2026-11-30T18:00:00Z",
        efforts: [
            { id: "fast", name: "Fast", repo: "Org/fast", tier: "tracked", gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.2, render: 0.5, fps: 19.6, stability: "rarely" } },
            { id: "slow", name: "Slow", repo: "Org/slow", tier: "tracked", gta: { loads: 1, boots: 1, menu: 0.5 } }
        ]
    };
    const m = Model.buildModel(sample, false, NOW);
    assert.equal(m.barLeader.fpsShort, "20 FPS");
    assert.equal(m.barLeader.fpsText, "20 FPS");
    const slow = m.raceItems.find((e) => e.id === "slow");
    assert.equal(slow.fpsShort, "");
    assert.equal(slow.fpsText, "—");
    for (const item of m.items)
        assert.equal(typeof item.fpsShort, "string");
}

// 8. nuked.show / keepScore, headline leader, GPU filter, stars and active sorting
{
    const sample = {
        updated: "2026-11-30T18:00:00Z",
        efforts: [
            {
                id: "belobug", name: "Belobug", repo: null, tier: "tracked", gpu: ["NVIDIA"],
                link: "news/2026-11-27-belobug-dmca.html",
                nuked: { at: "2026-11-27", note: "Removed by GitHub", show: true, keepScore: true },
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.6, render: 0.8, fps: 22, stability: "rarely" }
            },
            {
                id: "victory-nvidia", name: "VIctory-NVIDIA", repo: "trustno1-coder/VIctory-NVIDIA", tier: "tracked", gpu: ["NVIDIA"],
                stats: { stars: 500, pushedAt: "2026-11-30T10:00:00Z", commits7d: 41, openIssues: 7 },
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.6, render: 0.75, fps: 20, stability: "rarely" }
            },
            {
                id: "dexnom", name: "DexNom", repo: "DexNom/VIctory", tier: "tracked", gpu: ["AMD", "NVIDIA"],
                stats: { stars: 900, pushedAt: "2026-11-30T17:00:00Z" },
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.5, render: 0.5, fps: 3, stability: 0.7 }
            },
            {
                id: "amdonly", name: "AmdOnly", repo: "Org/amd-only", tier: "tracked", gpu: ["AMD"],
                stats: { stars: 50, pushedAt: "2026-11-29T10:00:00Z" },
                gta: { loads: 1, boots: 1, menu: 1, world: 0.5 }
            },
            {
                id: "leonida", name: "Leonida", repo: "Org/leonida", tier: "tracked", gpu: ["AMD"],
                nuked: { at: "2026-11-23", note: "Gone" },
                stats: { stars: 99999 },
                gta: { loads: 1 }
            },
            {
                id: "cgbj", name: "CGBJ", repo: null, tier: "tracked", gpu: ["Intel"],
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.6, render: 0.8, fps: 21, stability: "rarely" }
            }
        ]
    };

    const m = Model.buildModel(sample, false, NOW);
    eq(m.raceItems.map((e) => e.id), ["victory-nvidia", "dexnom", "amdonly", "belobug"]);
    eq(m.raceItems.map((e) => e.rank), [1, 2, 3, 0]);
    eq(m.raceItems.map((e) => e.overallRank), [1, 2, 3, 0]);
    const belobug = m.raceItems[3];
    assert.equal(belobug.nukedShow, true);
    assert.equal(belobug.nukedKeepScore, true);
    assert.equal(belobug.storyUrl, "https://portwatch-vi.xyz/news/2026-11-27-belobug-dmca.html");
    assert.equal(m.raceItems[0].commits7d, 41);
    assert.equal(m.raceItems[0].openIssues, 7);
    assert.equal(m.raceItems[0].pushedAtMs, Date.parse("2026-11-30T10:00:00Z"));

    assert.equal(m.topPublic.id, "victory-nvidia");
    assert.equal(m.barLeader.id, "victory-nvidia");
    assert.equal(m.topOverall.id, "cgbj");
    assert.equal(m.headlineLeader.id, "belobug");
    assert.equal(m.headline.answer, "Mostly");
    assert.equal(m.headline.furthestKey, "playable");
    assert.equal(m.headline.countedCount, 5);

    eq(Array.from(m.availableRaceGpus), ["AMD", "NVIDIA"]);
    eq(m.privateItems.map((e) => e.id), ["cgbj"]);
    assert.equal(m.privateItems[0].rank, 0);
    assert.equal(m.allTrackedItems[m.allTrackedItems.length - 1].rank, 0);

    const amd = Model.buildModel(sample, false, NOW, { gpuFilter: "AMD" });
    assert.equal(amd.gpuFilter, "AMD");
    eq(amd.raceItems.map((e) => e.id), ["dexnom", "amdonly"]);
    eq(amd.raceItems.map((e) => e.rank), [1, 2]);
    eq(amd.raceItems.map((e) => e.overallRank), [2, 3]);
    assert.equal(amd.topPublic.id, "victory-nvidia");

    const nv = Model.buildModel(sample, false, NOW, { gpuFilter: "NVIDIA" });
    eq(nv.raceItems.map((e) => e.id), ["victory-nvidia", "dexnom", "belobug"]);

    const bogus = Model.buildModel(sample, false, NOW, { gpuFilter: "Voodoo" });
    assert.equal(bogus.gpuFilter, "");
    assert.equal(bogus.raceItems.length, 4);

    const stars = Model.buildModel(sample, false, NOW, { sort: "stars" });
    eq(stars.raceItems.map((e) => e.id), ["dexnom", "victory-nvidia", "amdonly", "belobug"]);
    eq(stars.raceItems.map((e) => e.rank), [2, 1, 3, 0]);

    const active = Model.buildModel(sample, false, NOW, { sort: "active" });
    eq(active.raceItems.map((e) => e.id), ["dexnom", "victory-nvidia", "amdonly", "belobug"]);
    const activeAll = Model.buildModel(sample, false, NOW, { sort: "active" }).allTrackedItems;
    eq(activeAll.slice(-2).map((e) => e.nuked), [true, true]);

    const priv = Model.buildModel(sample, true, NOW);
    assert.equal(priv.barLeader.id, "cgbj");
}

// 9. Team bars (generic, Whiplash-shaped)
{
    eq(plain(Model.parseTeamBars([])), []);
    eq(plain(Model.parseTeamBars(null)), []);
    const bars = Model.parseTeamBars([
        {
            id: "whiplash",
            name: "Whiplash",
            summary: "1:1 match with Xbox Series X on medium-to-high-end PCs",
            updatedAt: "2026-11-30",
            later: "Lower-end PCs",
            access: "Shared as a torrent in the team's own server. PortWatch hasn't verified the file.",
            goals: ["Windows + experimental Linux", "30 fps on mid-high-end PCs"],
            parts: [
                { label: "Visual parity", value: 0.9, weight: 7 },
                { label: "Memory usage", value: 0.2, weight: 5 },
                { label: "Frame rate", current: 17, target: 30, unit: "fps", weight: 3, note: "Measured at 1440p" }
            ]
        },
        { id: "broken", name: "", parts: [] }
    ]);
    assert.equal(bars.length, 1);
    const bar = bars[0];
    assert.equal(bar.score, 60);
    assert.equal(bar.scoreText, "60%");
    assert.equal(bar.isPrivate, true);
    eq(Array.from(bar.goals), ["Windows + experimental Linux", "30 fps on mid-high-end PCs"]);
    eq(bar.parts.map((p) => p.weightPct), [47, 33, 20]);
    eq(bar.parts.map((p) => p.shownValue), ["90%", "20%", "17 / 30 fps"]);
    assert.ok(Math.abs(bar.parts[2].fraction - 17 / 30) < 1e-9);
    assert.equal(bar.parts[2].note, "Measured at 1440p");
    assert.ok(!/https?:|magnet:/.test(JSON.stringify(plain(bars))));
}

const labCommunity = {
    updated: "2026-11-30T17:47:42.544Z",
    note: "Scores from PortWatch Lab reports.",
    reference: "an RTX 4070 / Ryzen 7 7700X-class PC at 1440p upscaled to 4K",
    totals: { testers: 946, reports: 1211 },
    builds: {
        "victory-nvidia": {
            name: "VIctory-NVIDIA", repo: "trustno1-coder/VIctory-NVIDIA", effortId: "victory-nvidia", status: "testing", siteScore: 90,
            testers: 616, reports: 509, rt: "off", withEvidence: 73, fpsRange: [11.2, 12.2], worksShare: 0.77, crashesPerHour: 1.01,
            memoryAtLeast: { vram: false, ram: true }, need: { perf: 0, cards: 0, render: 0, memory: 0 },
            gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, render: 0.62, fps: 11.7, vramGb: 13.7, ramGb: 35 },
            lab: { score: 57, reached: "playable", tracks: { perf: 0.39, render: 0.62, renderCounted: 0.3627, memory: 0.421 }, playable: true },
            features: { lighting: 0.69, shadows: 0.67, textures: 0.57, characters: 0.75, vegetation: 0.71, water: 0.79, sky: 0.79, reflections: 0.52, raytracing: 0.08, vehicles: 0.79, hud: 0.88 },
            byVendor: { AMD: { reports: 24, fps: 13.6 }, NVIDIA: { reports: 417, fps: 11.6 }, Voodoo: { reports: 99, fps: 1 } },
            modes: {
                off: { score: 57, fps: 11.7, render: 0.62, testers: 509, reports: 509, worksShare: 0.77, crashesPerHour: 1.01, lab: { score: 57, reached: "playable", tracks: { perf: 0.39, render: 0.62, renderCounted: 0.3627, memory: 0.421 }, playable: true }, gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, render: 0.62, fps: 11.7, vramGb: 13.7, ramGb: 35 } },
                on: { score: 54.9, fps: 9.8, render: 0.68, testers: 126, reports: 126, worksShare: 0.73, crashesPerHour: 2.45, lab: { score: 54.9, reached: "playable", tracks: { perf: 0.3267, render: 0.68, renderCounted: 0.3332, memory: 0.4615 }, playable: true }, gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, render: 0.68, fps: 9.8, vramGb: 14.3, ramGb: 29 }, byVendor: { NVIDIA: { reports: 96, fps: 9 } } }
            }
        },
        foxhound: {
            name: "foxhound", repo: "readmet3xt-lab/foxhound", effortId: null, status: "testing", siteScore: null,
            testers: 273, reports: 225, rt: "off", withEvidence: 54, fpsRange: [13.6, 15.4], worksShare: 0.85, crashesPerHour: 1.08,
            memoryAtLeast: { vram: false, ram: false },
            gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, render: 0.72, fps: 14.5, vramGb: 14.1, ramGb: 28 },
            lab: { score: 64.9, reached: "playable", tracks: { perf: 0.4833, render: 0.72, renderCounted: 0.522, memory: 0.4855 }, playable: true },
            byVendor: { NVIDIA: { reports: 163, fps: 14.2 }, AMD: { reports: 29, fps: 15.6 } },
            modes: { on: { score: 53.5, fps: 9.9, render: 0.76, testers: 53 } }
        },
        "whiplash-nvidia": {
            name: "Whiplash-NVIDIA", repo: null, effortId: null, status: "testing", siteScore: null,
            testers: 32, reports: 16, rt: "on", fpsRange: [9.8, 13.6],
            gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, render: 0.72, fps: 11.6, vramGb: 14, ramGb: 35 },
            lab: { score: 58.2, reached: "playable", tracks: { perf: 0.3867, render: 0.72, renderCounted: 0.4176, memory: 0.4075 }, playable: true },
            byVendor: { NVIDIA: { reports: 15, fps: 10.5 } },
            modes: {
                on: { score: 58.2, fps: 11.6, render: 0.72, testers: 16, reports: 16, lab: { score: 58.2, reached: "playable", tracks: { perf: 0.3867, render: 0.72, renderCounted: 0.4176, memory: 0.4075 }, playable: true } },
                off: { score: 30, fps: null, render: null, testers: 16, reports: 16, lab: { score: 30, reached: "playable", tracks: { perf: 0, render: 0, renderCounted: 0, memory: 0 }, playable: true }, gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 } }
            }
        },
        "whiplash-amd": {
            name: "Whiplash-AMD", repo: null, effortId: null, status: "testing", siteScore: null,
            testers: 28, reports: 17, rt: "on",
            gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 },
            lab: { score: 30, reached: "playable", tracks: { perf: 0, render: 0, renderCounted: 0, memory: 0 }, playable: true },
            modes: {
                on: { score: 30, testers: 17, lab: { score: 30, reached: "playable", tracks: {}, playable: true } },
                off: { score: 3, testers: 11, lab: { score: 3, reached: "groundwork", tracks: {}, playable: false }, gta: { loads: 0.5 } }
            }
        },
        slaktarnvi: {
            name: "SlaktarnVI", repo: "Slaktarn700/SlaktarnVI", status: "testing", testers: 16, reports: 11, rt: "off",
            gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 },
            lab: { score: 30, reached: "playable", tracks: {}, playable: true },
            modes: { on: { score: 0, testers: 6 }, off: { score: 30, testers: 11 } }
        },
        fresh: { name: "Fresh Build", repo: "Org/fresh", status: "testing", testers: 0, reports: 0 },
        held: { name: "Held Build", repo: "Org/held", status: "held", testers: 400, rt: "off", lab: { score: 99, playable: true }, gta: { fps: 60 } }
    }
};

const labApi = {
    endorsementsNeeded: 5,
    builds: [
        { id: "whiplash-nvidia", name: "Whiplash-NVIDIA", repo: null, source: "Build files: shared as a torrent in Whiplash's own server. PortWatch doesn't link or check them.", effort_id: null, status: "testing", created_at: 1796053486105, testing_at: 1796053486105, endorsements: 0, testers: 54 },
        { id: "victory-nvidia", name: "VIctory-NVIDIA", repo: "trustno1-coder/VIctory-NVIDIA", source: null, effort_id: "victory-nvidia", status: "testing", endorsements: 0, testers: 725 },
        { id: "nvictory", name: "NVIctory", repo: "n-romanovich/NVIctory", source: null, status: "nominated", created_at: 1796019279482, endorsements: 4, testers: 0 },
        { id: "badrepo", name: "Bad", repo: "http://evil.example/x", status: "nominated", endorsements: 9, testers: 0 }
    ]
};

const labTracker = {
    updated: "2026-11-30T18:00:00Z",
    efforts: [
        { id: "victory-nvidia", name: "VIctory-NVIDIA", repo: "trustno1-coder/VIctory-NVIDIA", tier: "tracked", gpu: ["NVIDIA"], stats: { stars: 500 }, gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.6, render: 0.75, fps: 20, stability: "rarely" } },
        { id: "dexnom", name: "DexNom", repo: "DexNom/VIctory", tier: "tracked", gpu: ["AMD"], gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, story: 0.5, render: 0.5, fps: 3, stability: 0.7 } }
    ]
};

// 10. Lab constants
{
    assert.equal(Model.LAB_MIN_TESTERS, 25);
    assert.equal(Model.LAB_LADDER_SHARE, 30);
    assert.equal(Model.LAB_FIDELITY_FULL_FPS, 20);
    eq(Array.from(Model.LAB_MODES), ["on", "off"]);
    eq(Model.LAB_TRACKS.map((t) => t.key), ["perf", "render", "memory"]);
    eq(Array.from(Model.LAB_LADDER_STEPS), ["loads", "boots", "menu", "world", "playable"]);
    assert.equal(Model.LAB_FEATURES.length, 11);
    eq(Model.LAB_FEATURES.map((f) => f.label), ["Lighting", "Shadows", "Textures", "Characters", "Vegetation", "Water", "Sky & weather", "Reflections", "Ray tracing", "Vehicles", "HUD & map"]);
    eq(Model.LAB_FEATURES.map((f) => f.w), [2, 1.5, 2, 1.5, 1, 1, 1, 1, 1, 1, 1]);
    assert.equal(Model.formatFps(14.5), "14.5");
    assert.equal(Model.formatFps(3), "3");
    assert.equal(Model.formatFps(11.96), "12");
    assert.equal(Model.safeNewsUrl("2026-11-29-portwatch-lab"), "https://portwatch-vi.xyz/news/2026-11-29-portwatch-lab.html");
    assert.equal(Model.safeNewsUrl("news/2026-11-24-cgbj-in-game.html"), "https://portwatch-vi.xyz/news/2026-11-24-cgbj-in-game.html");
    assert.equal(Model.safeNewsUrl("https://example.com/a"), "https://example.com/a");
    assert.equal(Model.safeNewsUrl("http://example.com/a"), "");
    assert.equal(Model.safeNewsUrl("../../etc"), "");
    assert.equal(Model.safeNewsUrl(null), "");
}

// 11. Lab model: best mode ranking, waiting list, team builds, tracks, vendors, features, modes
{
    const lab = Model.buildLabModel(labCommunity, labApi, labTracker, {}, NOW);
    assert.equal(lab.valid, true);
    assert.equal(lab.rtMode, "");
    assert.equal(lab.endorsementsNeeded, 5);
    eq(plain(lab.totals), { testers: 946, reports: 1211 });

    eq(lab.rankedItems.map((i) => i.id), ["foxhound", "victory-nvidia"]);
    eq(lab.rankedItems.map((i) => i.rank), [1, 2]);
    assert.ok(!lab.rankedItems.concat(lab.waitingItems).some((i) => i.id === "held"));

    const fox = lab.rankedItems[0];
    assert.equal(fox.qualified, true);
    assert.equal(fox.hasScore, true);
    assert.equal(fox.scoreText, "64.9%");
    assert.equal(fox.rtLabel, "RT off");
    assert.equal(fox.fpsText, "14.5 FPS");
    assert.equal(fox.fpsShort, "15 FPS");
    assert.equal(fox.furthestStep, "playable");
    assert.equal(fox.reachedLabel, "Playable");
    assert.equal(fox.openUrl, "https://github.com/readmet3xt-lab/foxhound");
    assert.equal(fox.isPrivate, false);
    assert.equal(fox.isTeamBuild, false);
    assert.equal(fox.siteScore, null);
    assert.equal(fox.statsUrl, "https://portwatch-vi.xyz/lab/#stats/foxhound");
    assert.equal(fox.reportUrl, "https://portwatch-vi.xyz/lab/#report/foxhound");
    eq(fox.tracks.map((t) => t.label), ["Frame rate", "Graphical fidelity", "Memory use"]);
    assert.equal(fox.tracks[0].valueText, "14.5 FPS (13.6–15.4)");
    assert.equal(fox.tracks[1].valueText, "72%");
    assert.equal(fox.tracks[1].subText, "Counts 52% below 20 FPS");
    assert.equal(fox.renderCountedNote, "Counts 52% below 20 FPS");
    assert.ok(Math.abs(fox.tracks[1].fraction - 0.522) < 1e-9);
    assert.equal(fox.tracks[0].needText, "");
    assert.equal(fox.fpsRangeText, "13.6–15.4");
    assert.equal(fox.minTesters, 25);
    assert.equal(fox.gta.playable, 1);
    assert.equal(fox.tracks[2].valueText, "14.1 GB VRAM · 28 GB RAM");
    eq(fox.runsOn.map((c) => [c.name, c.kind, c.works, c.assumed, c.mode]), [["Windows", "os", true, true, ""], ["NVIDIA", "gpu", true, false, "off"], ["AMD", "gpu", true, false, "off"]]);
    assert.equal(fox.points, 2);
    assert.equal(fox.pointsText, "+2 points");
    assert.equal(fox.pointsMode, "off");
    assert.ok(fox.pointsTip.endsWith("With RT on it's 9: fewer people have tested that."));
    assert.equal(fox.notice, false);
    assert.equal(fox.noticeText, "");
    eq(plain(fox.features), []);

    const vic = lab.rankedItems[1];
    assert.equal(vic.effortName, "VIctory-NVIDIA");
    assert.equal(vic.siteScore, 90);
    assert.equal(vic.siteScoreText, "90%");
    assert.equal(vic.testers, 509);
    assert.equal(vic.liveTesters, 725);
    assert.equal(vic.tracks[2].valueText, "13.7 GB VRAM · Over 35 GB RAM");
    eq(vic.runsOn.map((c) => c.name), ["Windows", "NVIDIA", "AMD"]);
    assert.equal(vic.features.length, 11);
    assert.equal(vic.features[8].key, "raytracing");
    assert.equal(vic.features[8].scoreText, "8%");
    assert.equal(vic.features[0].weight, 2);
    eq(vic.modes.map((m) => m.mode), ["on", "off"]);
    assert.equal(vic.modes[0].scoreText, "54.9%");
    assert.equal(vic.modes[0].counts, true);
    assert.equal(vic.modes[0].fpsText, "9.8 FPS");
    assert.equal(vic.modes[1].isMain, true);
    assert.equal(vic.modes[1].worksShareText, "77%");
    assert.equal(vic.modes[1].crashesText, "1 / h");

    eq(lab.waitingItems.map((i) => i.id), ["whiplash-nvidia", "whiplash-amd", "slaktarnvi", "fresh"]);
    const wn = lab.waitingItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wn.qualified, false);
    assert.equal(wn.rank, 0);
    assert.equal(wn.hasScore, false);
    assert.equal(wn.scoreText, "—");
    assert.equal(wn.testers, 16);
    assert.equal(wn.totalTesters, 32);
    assert.equal(wn.testersText, "16 testers");
    assert.equal(wn.notice, true);
    assert.equal(wn.noticeMode, "off");
    assert.ok(wn.noticeText.startsWith("Known issue: the Whiplash team says"));
    assert.equal(wn.points, 20);
    assert.equal(wn.pointsMode, "on");
    eq(wn.meters.map((m) => [m.mode, m.countText, m.isNext, m.noticed]), [["on", "16/25", true, false], ["off", "16/25", false, true]]);
    assert.equal(wn.statusLine, "Not on the bar yet: 16 of 25 testers with RT on, and it lacks frame rate, graphical fidelity and memory use (9 to go).");
    assert.equal(wn.rt, "on");
    assert.equal(wn.rtLabel, "RT on");
    assert.equal(wn.isPrivate, true);
    assert.equal(wn.isTeamBuild, true);
    assert.equal(wn.openUrl, "");
    assert.ok(wn.source.startsWith("Build files: shared as a torrent"));
    assert.equal(wn.liveTesters, 54);
    assert.equal(wn.createdAtMs, 1796053486105);
    assert.equal(wn.fpsShort, "12 FPS");
    assert.equal(wn.modes[0].testers, 16);
    assert.equal(wn.modes[0].counts, false);

    const wa = lab.waitingItems.find((i) => i.id === "whiplash-amd");
    assert.equal(wa.testers, 17);
    assert.equal(wa.hasScore, false);
    assert.equal(wa.isTeamBuild, true);
    assert.equal(wa.source, "");

    const slak = lab.waitingItems.find((i) => i.id === "slaktarnvi");
    assert.equal(slak.testers, 11);
    assert.equal(slak.rtLabel, "RT off");
    assert.equal(slak.isTeamBuild, false);

    const fresh = lab.waitingItems.find((i) => i.id === "fresh");
    assert.equal(fresh.testers, 0);
    assert.equal(fresh.toGo, 25);
    assert.equal(fresh.statusLine, "Not on the bar yet: no testers yet. It needs 25 in one RT mode, with its frame rate, fidelity and memory use measured.");
    assert.equal(fresh.fpsShort, "");
    assert.equal(fresh.furthestStep, "");
    assert.equal(fresh.tracks.length, 3);
    assert.ok(fresh.tracks.every((t) => t.locked && t.fraction === 0 && t.needText === ""));
    eq(fresh.modes.map((m) => m.hasData), [false, false]);

    eq(lab.teamBuildItems.map((i) => i.id).sort(), ["whiplash-amd", "whiplash-nvidia"]);

    eq(lab.nominatedItems.map((n) => n.id), ["badrepo", "nvictory"]);
    const nom = lab.nominatedItems[1];
    assert.equal(nom.openUrl, "https://github.com/n-romanovich/NVIctory");
    assert.equal(nom.endorsements, 4);
    assert.equal(nom.endorsementsNeeded, 5);
    assert.equal(nom.progressFraction, 0.8);
    assert.equal(nom.endorsePoints, 4);
    assert.equal(nom.endorsementsText, "4 / 5 endorsement points");
    assert.equal(lab.nominatedItems[0].openUrl, "");
    assert.equal(lab.nominatedItems[0].progressFraction, 1);

    eq(Object.keys(lab.byEffortId), ["victory-nvidia"]);
    assert.equal(lab.byEffortId["victory-nvidia"].score, 57);
    assert.equal(lab.byEffortId["victory-nvidia"].qualified, true);

    assert.equal(lab.headline.leader.id, "foxhound");
    assert.equal(lab.headline.scoreText, "64.9%");
    assert.equal(lab.headline.furthestKey, "playable");
    assert.equal(lab.headline.answer, "Sort of");
    assert.equal(lab.headline.rankedCount, 2);
    assert.equal(lab.headline.top3Text, "61%");
    assert.equal(lab.headline.top3AvgText, "61%");
    assert.equal(lab.headline.totalTesters, 946);

    const all = JSON.stringify(plain(lab));
    assert.ok(!/http:\/\//.test(all));
    assert.ok(!/magnet:/.test(all));
}

// 12. Lab RT filter and sorting
{
    const on = Model.buildLabModel(labCommunity, labApi, labTracker, { rtMode: "on" }, NOW);
    assert.equal(on.rtMode, "on");
    eq(on.rankedItems.map((i) => i.id), ["victory-nvidia"]);
    assert.equal(on.rankedItems[0].scoreText, "54.9%");
    assert.equal(on.rankedItems[0].testers, 126);
    assert.equal(on.rankedItems[0].points, 4);
    eq(on.rankedItems[0].runsOn.map((c) => c.name), ["Windows", "NVIDIA", "AMD"]);
    eq(on.waitingItems.map((i) => i.id + ":" + i.testers + ":" + i.points), ["whiplash-nvidia:16:20", "whiplash-amd:17:20", "slaktarnvi:6:20", "fresh:0:20", "foxhound:53:9"]);
    const foxOn = on.waitingItems[4];
    assert.equal(foxOn.shortView, true);
    assert.equal(foxOn.hasScore, false);
    assert.equal(foxOn.fpsText, "9.9 FPS");
    assert.equal(foxOn.reachedLabel, "Playable");
    assert.equal(foxOn.statusLine, "Not ranked with RT on yet: RT on lacks memory use.");
    eq(foxOn.meters.map((m) => [m.mode, m.enough, m.missing.map((p) => p.label + ":" + p.needText).join(",")]), [["on", true, "Memory:"]]);
    assert.equal(on.headline.leader.id, "foxhound");

    const off = Model.buildLabModel(labCommunity, labApi, labTracker, { rtMode: "off" }, NOW);
    eq(off.rankedItems.map((i) => i.id), ["foxhound", "victory-nvidia"]);
    const wnOff = off.waitingItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wnOff.rt, "off");
    assert.equal(wnOff.testers, 16);
    assert.equal(wnOff.points, 20);
    assert.equal(wnOff.pointsMode, "off");
    eq(wnOff.meters.map((m) => [m.mode, m.isNext, m.toGoText]), [["off", false, ""]]);

    const bogus = Model.buildLabModel(labCommunity, labApi, labTracker, { rtMode: "maybe", sort: "nope" }, NOW);
    assert.equal(bogus.rtMode, "");
    assert.equal(bogus.sort, "score");

    const byTesters = Model.buildLabModel(labCommunity, labApi, labTracker, { sort: "testers" }, NOW);
    eq(byTesters.rankedItems.map((i) => i.id + "#" + i.rank), ["victory-nvidia#2", "foxhound#1"]);

    const byFps = Model.buildLabModel(labCommunity, labApi, labTracker, { sort: "fps" }, NOW);
    eq(byFps.rankedItems.map((i) => i.id), ["foxhound", "victory-nvidia"]);
}

// 13. Lab model without data, and with an array-form API payload
{
    const empty = Model.buildLabModel(null, null, null, {}, NOW);
    assert.equal(empty.valid, false);
    assert.equal(empty.headline.leader, null);
    assert.equal(empty.rankedItems.length, 0);
    assert.equal(empty.waitingItems.length, 0);
    assert.equal(empty.nominatedItems.length, 0);

    const apiOnly = Model.buildLabModel(undefined, labApi.builds, undefined, undefined, NOW);
    assert.equal(apiOnly.valid, false);
    assert.equal(apiOnly.endorsementsNeeded, 5);
    assert.equal(apiOnly.nominatedItems.length, 2);

    const noApi = Model.buildLabModel(labCommunity, undefined, undefined, undefined, NOW);
    assert.equal(noApi.valid, true);
    const wn = noApi.waitingItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wn.source, "");
    assert.equal(wn.isTeamBuild, true);
    assert.equal(noApi.rankedItems[1].effortName, "");
    assert.equal(noApi.rankedItems[1].siteScore, 90);

    const odd = Model.buildLabModel({ builds: { "a b/c": { name: "Odd", testers: 30, rt: "on", lab: { score: 10 }, gta: {} } } }, { builds: "x" }, null, {}, NOW);
    assert.equal(odd.rankedItems[0].statsUrl, "https://portwatch-vi.xyz/lab/#stats/a%20b%2Fc");
    assert.equal(odd.rankedItems[0].furthestStep, "");
}

// 14. Tracker efforts carry their Lab entry
{
    const lab = Model.buildLabModel(labCommunity, labApi, labTracker, {}, NOW);
    const m = Model.buildModel(labTracker, false, NOW, { labByEffortId: lab.byEffortId });
    const vic = m.raceItems.find((e) => e.id === "victory-nvidia");
    assert.equal(vic.labBuildId, "victory-nvidia");
    assert.equal(vic.labScore, 57);
    assert.equal(vic.labScoreText, "57%");
    assert.equal(vic.labRt, "off");
    assert.equal(vic.labTesters, 509);
    const dex = m.raceItems.find((e) => e.id === "dexnom");
    assert.equal(dex.labBuildId, "");
    assert.equal(dex.labScore, null);
    assert.equal(dex.labScoreText, "");
}

// 15. Activity: exe, changes, news, team bars and team builds
{
    const lab = Model.buildLabModel(labCommunity, labApi, labTracker, {}, NOW);
    const changes = [];
    for (let i = 1; i <= 20; i++)
        changes.push({ date: "2026-11-" + String(i).padStart(2, "0"), kind: "new", text: "Change " + i });
    const raw = {
        exe: { status: "released", expected: "2026-11-23", releasedAt: "2026-11-23T14:36:00Z", by: "Someone", note: "Out", source: "https://www.xda-developers.com/article" },
        teamBars: [],
        changes: changes,
        news: [
            { id: "2026-11-26-older", date: "2026-11-26", publishedAt: "2026-11-26T22:42:00Z", title: "Older" },
            { id: "2026-11-29-portwatch-lab", date: "2026-11-29", publishedAt: "2026-11-29T22:14:22Z", title: "Lab launch", dek: "New", category: "lab" },
            { id: "../bad", date: "2026-11-30", title: "Bad id" },
            { id: "no-title", date: "2026-11-30" }
        ]
    };
    const a = Model.buildActivityModel(raw, lab, NOW);
    assert.equal(a.valid, true);
    assert.equal(a.exe.released, true);
    assert.equal(a.exe.statusLabel, "Released");
    assert.equal(a.exe.sourceUrl, "https://www.xda-developers.com/article");
    assert.equal(a.exe.releasedAgo, "7d ago");
    assert.equal(a.changes.length, 15);
    assert.equal(a.changes[0].text, "Change 20");
    assert.equal(a.news.length, 3);
    eq(a.news.map((n) => n.title), ["Bad id", "Lab launch", "Older"]);
    assert.equal(a.news[0].openUrl, "");
    assert.equal(a.news[1].openUrl, "https://portwatch-vi.xyz/news/2026-11-29-portwatch-lab.html");
    assert.equal(a.news[1].whenText, "21h ago");
    assert.equal(a.teamBars.length, 0);
    eq(a.teamBuilds.map((b) => b.id).sort(), ["whiplash-amd", "whiplash-nvidia"]);
    for (const n of a.news)
        assert.ok(n.openUrl === "" || n.openUrl.startsWith("https://"));

    const insecure = Model.buildActivityModel({ exe: { status: "expected", source: "http://insecure.example" } }, null, NOW);
    assert.equal(insecure.exe.sourceUrl, "");
    assert.equal(insecure.exe.released, false);
    assert.equal(insecure.teamBuilds.length, 0);

    const none = Model.buildActivityModel(null, null, NOW);
    assert.equal(none.valid, false);
    assert.equal(none.exe, null);
    assert.equal(none.news.length, 0);
}

// 16. Dashboard: top bar source selection and fallbacks
{
    const lab = Model.buildDashboardModel(labTracker, labCommunity, labApi, {}, NOW);
    assert.equal(lab.topBarSource, "lab");
    assert.equal(lab.barSource, "lab");
    assert.equal(lab.barLeader.id, "foxhound");
    assert.equal(lab.barLeader.scoreText, "64.9%");
    assert.equal(lab.barLeader.fpsShort, "15 FPS");
    assert.equal(lab.barLeader.rtLabel, "RT off");
    assert.equal(lab.barLeader.hasFps, true);
    assert.equal(lab.barLeader.playable, true);
    assert.equal(lab.tracker.raceItems[0].labScoreText, "57%");
    assert.equal(lab.activity.teamBuilds.length, 2);

    const tracker = Model.buildDashboardModel(labTracker, labCommunity, labApi, { topBarSource: "tracker" }, NOW);
    assert.equal(tracker.barSource, "tracker");
    assert.equal(tracker.barLeader.id, "victory-nvidia");
    assert.equal(tracker.barLeader.fpsShort, "20 FPS");

    const noCommunity = Model.buildDashboardModel(labTracker, null, null, {}, NOW);
    assert.equal(noCommunity.valid, true);
    assert.equal(noCommunity.lab.valid, false);
    assert.equal(noCommunity.barSource, "tracker");
    assert.equal(noCommunity.barLeader.id, "victory-nvidia");

    const thin = { builds: { "whiplash-nvidia": labCommunity.builds["whiplash-nvidia"], slaktarnvi: labCommunity.builds.slaktarnvi } };
    const notEnough = Model.buildDashboardModel(labTracker, thin, labApi, { topBarSource: "lab" }, NOW);
    assert.equal(notEnough.lab.valid, true);
    assert.equal(notEnough.lab.headline.leader, null);
    assert.equal(notEnough.lab.headline.answer, "Not yet");
    assert.equal(notEnough.barSource, "tracker");

    const nothing = Model.buildDashboardModel(null, null, null, {}, NOW);
    assert.equal(nothing.valid, false);
    assert.equal(nothing.barLeader, null);
    assert.equal(nothing.barSource, "");
}

// 17. Waiting mode consistency (gta6-engine shape), burst, fps sort fallback, needText, formatAgo, and URL schemes
{
    const mixed = {
        builds: {
            "gta6-engine": {
                name: "GTA6-Engine", repo: "StanixF/GTA6-Engine", status: "testing", testers: 23, rt: "on", burst: true,
                gta: { loads: 1, boots: 1, menu: 1, world: 0.5, playable: 0 },
                lab: { score: 24, reached: "menu", tracks: {}, playable: false },
                modes: {
                    on: { score: 24, testers: 7, lab: { score: 24, reached: "menu", tracks: {}, playable: false }, gta: { loads: 1, boots: 1, menu: 1 } },
                    off: { score: 15, testers: 16, lab: { score: 15, reached: "boots", tracks: {}, playable: false }, gta: { loads: 1, boots: 1, menu: 0.5 } }
                }
            },
            unmeasured: {
                name: "PlayableNoFps", repo: "Org/nofps", status: "testing", testers: 30, rt: "off",
                need: { perf: 3, render: 2, memory: 4 },
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 },
                lab: { score: 30, reached: "playable", tracks: { perf: 0, render: 0, memory: 0 }, playable: true }
            },
            measured: {
                name: "MeasuredFps", repo: "Org/withfps", status: "testing", testers: 26, rt: "off",
                need: { perf: 0, render: 0, memory: 0 },
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, fps: 12 },
                lab: { score: 50, reached: "playable", tracks: { perf: 0.4, render: 0, memory: 0 }, playable: true }
            }
        }
    };
    const m = Model.buildLabModel(mixed, null, null, { sort: "fps" }, NOW);
    eq(m.waitingItems.map((i) => i.id), ["unmeasured", "gta6-engine"]);
    const gta = m.waitingItems[1];
    assert.equal(gta.id, "gta6-engine");
    assert.equal(gta.rt, "off");
    assert.equal(gta.rtLabel, "RT off");
    assert.equal(gta.testers, 16);
    assert.equal(gta.burst, true);
    assert.equal(gta.statusLine, "Not on the bar yet: 16 of 25 testers with RT off (9 to go).");

    eq(m.rankedItems.map((i) => i.id), ["measured"]);
    const nofps = m.waitingItems[0];
    assert.equal(nofps.hasFps, false);
    assert.equal(nofps.tracks[0].valueText, "—");
    assert.equal(nofps.tracks[0].needText, "Needs 3 reports");
    assert.equal(nofps.toGo, 4);
    assert.equal(nofps.statusLine, "Not on the bar yet: RT off lacks frame rate (3 more reports), graphical fidelity (2 more reports) and memory use (4 more reports).");
    eq(nofps.meters.map((m) => [m.mode, m.enough, m.isNext, m.toGoText, m.missing.map((p) => p.label + " " + p.needText).join(", ")]),
        [["on", false, false, "", ""], ["off", true, true, "4 to go", "Frame rate 3, Fidelity 2, Memory 4"]]);

    assert.equal(Model.formatAgo(NOW - 30 * 1000, NOW), "just now");
    assert.equal(Model.formatAgo(NOW - 12 * 60 * 1000, NOW), "12m ago");
    assert.equal(Model.formatAgo(NOW - 3 * 3600 * 1000, NOW), "3h ago");
    assert.equal(Model.formatAgo(NOW - 4 * 86400 * 1000, NOW), "4d ago");
    assert.equal(Model.safeHttpsUrl("javascript:alert(1)"), "");
    assert.equal(Model.safeHttpsUrl("file:///etc/passwd"), "");
    assert.equal(Model.safeNewsUrl("javascript:alert(1)"), "");
    assert.equal(Model.safeNewsUrl("file:///etc/passwd"), "");
}

// 18. Points per RT mode, waiting status lines, API-only testing builds, RT filter and per-mode points
{
    const playable = { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 };
    const measured = { perf: 0, render: 0, memory: 0 };
    const needCommunity = {
        updated: "2026-11-30T19:50:00Z",
        totals: { testers: 120, reports: 140 },
        builds: {
            ranked: {
                name: "Ranked", repo: "Org/ranked", status: "testing", testers: 60, rt: "off", gta: playable, need: measured,
                lab: { score: 50, reached: "playable", tracks: {}, playable: true },
                modes: {
                    on: { score: 40, testers: 10, lab: { score: 40, reached: "playable", tracks: {}, playable: true }, gta: playable },
                    off: { score: 50, testers: 50 }
                }
            },
            both: {
                name: "Both", repo: "Org/both", status: "testing", testers: 40, rt: "on", gta: playable, need: measured,
                lab: { score: 35, reached: "playable", tracks: {}, playable: true },
                modes: {
                    on: { score: 35, testers: 30 },
                    off: { score: 33, testers: 26, lab: { score: 33, reached: "playable", tracks: {}, playable: true }, gta: playable, need: measured }
                }
            },
            five: { name: "Five", repo: "Org/five", status: "testing", testers: 5, rt: "off", gta: { loads: 1 }, lab: { score: 12, reached: "loads", tracks: {}, playable: false } },
            four: { name: "Four", repo: "Org/four", status: "testing", testers: 4, rt: "on", gta: { loads: 1, boots: 1 }, lab: { score: 20, reached: "boots", tracks: {}, playable: false } },
            oldheld: { name: "Old", repo: "Org/old", status: "held", testers: 3 }
        }
    };
    const needApi = {
        endorsementsNeeded: 5,
        builds: [
            { id: "ranked", name: "Ranked", repo: "Org/ranked", status: "testing", testers: 70 },
            { id: "quiet", name: "Quiet", repo: null, source: null, status: "testing", testers: 0 },
            { id: "newbie", name: "Newbie", repo: "Org/newbie", status: "testing", testers: 3, testing_at: 1796053486105 },
            { id: "oldheld", name: "Old", repo: "Org/old", status: "testing", testers: 9 },
            { id: "pending", name: "Pending", repo: "Org/pending", status: "nominated", endorsements: 2, testers: 0 }
        ]
    };
    const find = (lab, id) => lab.rankedItems.concat(lab.waitingItems).find((i) => i.id === id) || null;
    const curve = "20 under 25 testers, 5 at 100, never under 2. A 4K screenshot adds 10.";
    const cardTip = (mode) => "What a report with RT " + mode + " earns now. Builds with fewer testers pay more: " + curve;
    const waitTip = "A report here earns 20 points while the build has under 25 testers in that RT mode. Builds with more testers pay less (5 at 100 testers, never under 2), and a 4K screenshot adds 10.";
    const subBase = "A build joins the bar and the race once 25 people have tested it in the same mode, with RT on or off, and its frame rate, fidelity and memory use are all measured. Until then, a report on it earns up to 20 points, the most any build pays.";

    eq(plain(Model.LAB_POINTS), { newBuild: 20, floor: 2, screenshot: 10, log: 25 });
    assert.equal(Model.LAB_PROVISIONAL_MIN_TESTERS, undefined);
    const rb = needCommunity.builds.ranked;
    assert.equal(Model.labModeTesters(rb, "on"), 10);
    assert.equal(Model.labModeTesters(rb, "off"), 50);
    assert.equal(Model.labModeTesters(rb, ""), 50);
    assert.equal(Model.labModeTesters({ rt: "on", testers: 30 }, "on"), 30);
    assert.equal(Model.labModeTesters({ rt: "on", testers: 30 }, "off"), 0);
    assert.equal(Model.labModeTesters(undefined, "on"), 0);
    assert.equal(Model.labNeedsTesters(rb, "on"), true);
    assert.equal(Model.labNeedsTesters(rb, "off"), false);
    assert.equal(Model.labNeedsTesters(rb, ""), false);
    assert.equal(Model.labNeedsTesters(null, "off"), true);
    assert.equal(Model.labModeCounts(rb, "off"), true);
    assert.equal(Model.labModeCounts(rb, "on"), false);
    assert.equal(Model.labModeCounts(rb, ""), true);

    const best = Model.buildLabModel(needCommunity, needApi, null, {}, NOW);
    eq(plain(best.points), { newBuild: 20, floor: 2, screenshot: 10, log: 25 });
    assert.equal(best.maxPoints, 20);
    assert.equal(best.cadenceText, "about every 15 minutes");
    assert.equal(best.waitingTitle, "Needs more reports to go on the bar");
    assert.equal(best.waitingSub, subBase + " If you can choose, test the outlined mode: it's the closest.");
    assert.equal(best.emptyRankedText, "No build has 25 testers and a fully measured score in either RT mode yet, so none is ranked.");
    assert.equal(best.emptyBarText, best.emptyRankedText);
    assert.equal(best.bonusText, undefined);
    assert.equal(best.waitingNote, undefined);

    eq(best.rankedItems.map((i) => i.id), ["ranked", "both"]);
    eq(best.waitingItems.map((i) => i.id + ":" + i.testers), ["four:4", "five:5", "newbie:0", "quiet:0"]);
    eq(best.nominatedItems.map((i) => i.id), ["pending"]);
    assert.equal(find(best, "pending"), null);
    assert.equal(find(best, "oldheld"), null);

    const ranked = best.rankedItems[0];
    assert.equal(ranked.waiting, false);
    assert.equal(ranked.points, 10);
    assert.equal(ranked.pointsMode, "off");
    assert.equal(ranked.pointsText, "+10 points");
    assert.equal(ranked.pointsTip, cardTip("off") + " With RT on it's 20: fewer people have tested that.");
    assert.equal(ranked.statusLine, "");
    eq(ranked.meters, []);
    eq(ranked.modes.map((m) => [m.mode, m.testers, m.needsTesters, m.counts, m.pointsText]), [["on", 10, true, false, "+20 points"], ["off", 50, false, true, "+10 points"]]);
    assert.equal(ranked.modes[0].missingText, "Lacks frame rate, graphical fidelity and memory use");
    assert.equal(ranked.modes[0].toGoText, "15 to go");
    assert.equal(ranked.modes[1].missingText, "");
    assert.equal(ranked.modes[1].toGoText, "");
    const both = best.rankedItems[1];
    assert.equal(both.rt, "on");
    assert.equal(both.points, 17);
    assert.equal(both.pointsTip, cardTip("on") + " With RT off it's 19: fewer people have tested that.");
    eq(both.modes.map((m) => [m.counts, m.points]), [[true, 17], [true, 19]]);

    const five = find(best, "five");
    assert.equal(five.waiting, true);
    assert.equal(five.qualified, false);
    assert.equal(five.hasScore, false);
    assert.equal(five.scoreText, "—");
    assert.equal(five.points, 20);
    assert.equal(five.pointsText, "+20 points");
    assert.equal(five.pointsTip, waitTip);
    assert.equal(five.statusLine, "Not on the bar yet: 5 of 25 testers with RT off (20 to go).");
    assert.equal(five.statusShort, "5/25 testers with RT off");
    assert.equal(five.toGo, 20);
    assert.equal(five.testersText, "5 testers");
    assert.equal(five.provisionalScoreText, undefined);
    eq(five.meters.map((m) => [m.mode, m.countText, m.enough, m.isNext, m.toGoText]), [["on", "0/25", false, false, ""], ["off", "5/25", false, true, "20 to go"]]);
    assert.equal(five.meters[1].tip, "RT off: 5 of 25 testers. 20 more and the build goes on the bar.");
    assert.equal(five.meters[1].toGoTip, "At least 20 more reports and this mode goes on the bar.");
    assert.equal(five.apiOnly, false);
    assert.equal(five.statusText, "");
    eq(five.modes.map((m) => m.needsTesters), [true, true]);

    const four = find(best, "four");
    assert.equal(four.testers, 4);
    assert.equal(four.hasScore, false);
    assert.equal(four.pointsText, "+20 points");
    assert.equal(four.statusLine, "Not on the bar yet: 4 of 25 testers with RT on (21 to go).");

    const newbie = find(best, "newbie");
    assert.equal(newbie.apiOnly, true);
    assert.equal(newbie.name, "Newbie");
    assert.equal(newbie.testers, 0);
    assert.equal(newbie.totalTesters, 0);
    assert.equal(newbie.liveTesters, 3);
    assert.equal(newbie.statusText, "Not scored yet");
    assert.equal(newbie.liveTestersText, "3 testers so far · scored about every 15 minutes");
    assert.equal(newbie.statusLine, "Not scored yet · 3 testers so far · scored about every 15 minutes");
    assert.equal(newbie.testersText, "0 testers");
    assert.equal(newbie.qualified, false);
    assert.equal(newbie.hasScore, false);
    assert.equal(newbie.scoreText, "—");
    assert.equal(newbie.waiting, true);
    assert.equal(newbie.points, 20);
    assert.equal(newbie.pointsTip, waitTip);
    eq(newbie.meters, []);
    assert.equal(newbie.rt, "");
    assert.equal(newbie.openUrl, "https://github.com/Org/newbie");
    assert.equal(newbie.reportUrl, "https://portwatch-vi.xyz/lab/#report/newbie");
    assert.equal(newbie.testingAtMs, 1796053486105);
    assert.ok(newbie.tracks.every((t) => t.locked && t.valueText === "—"));
    eq(plain(newbie.features), []);
    eq(newbie.runsOn.map((c) => c.name + (c.assumed ? "?" : "")), ["Windows?"]);
    eq(newbie.modes.map((m) => [m.testers, m.hasData, m.needsTesters, m.pointsText]), [[0, false, true, "+20 points"], [0, false, true, "+20 points"]]);

    const quiet = find(best, "quiet");
    assert.equal(quiet.isPrivate, true);
    assert.equal(quiet.isTeamBuild, true);
    assert.equal(quiet.liveTestersText, "No testers yet · scored about every 15 minutes");
    eq(best.teamBuildItems.map((i) => i.id), []);
    eq(Object.keys(best.byEffortId), []);

    const on = Model.buildLabModel(needCommunity, needApi, null, { rtMode: "on" }, NOW);
    assert.equal(on.waitingSub, subBase);
    assert.equal(on.emptyRankedText, "No build has 25 testers and a fully measured score in this mode yet, so none is ranked.");
    assert.equal(on.emptyBarText, best.emptyRankedText);
    eq(on.rankedItems.map((i) => i.id + ":" + i.testers + ":" + i.pointsText), ["both:30:+17 points"]);
    eq(on.waitingItems.map((i) => i.id + ":" + i.testers), ["ranked:10", "four:4", "newbie:0", "five:0", "quiet:0"]);
    const rankedOn = on.waitingItems[0];
    assert.equal(rankedOn.rt, "on");
    assert.equal(rankedOn.waiting, true);
    assert.equal(rankedOn.points, 20);
    assert.equal(rankedOn.pointsTip, waitTip);
    assert.equal(rankedOn.statusLine, "Not ranked with RT on yet: 10 of 25 testers with RT on, and it lacks frame rate, graphical fidelity and memory use (15 to go).");
    eq(rankedOn.meters.map((m) => [m.mode, m.countText, m.isNext, m.toGoText]), [["on", "10/25", false, ""]]);
    assert.equal(rankedOn.meters[0].tip, "RT on: 10 of 25 testers, and its score still lacks Frame rate, Graphical fidelity, Memory use. At least 15 more reports and the build goes on the bar.");
    eq(rankedOn.modes.map((m) => m.needsTesters), [true, false]);
    const newbieOn = find(on, "newbie");
    assert.equal(newbieOn.rt, "on");
    assert.equal(newbieOn.rtLabel, "RT on");
    assert.equal(on.headline.leader.id, "ranked");

    const dash = Model.buildDashboardModel(null, needCommunity, needApi, { labRtMode: "on" }, NOW);
    assert.equal(dash.barLeader.id, "ranked");
    assert.ok(dash.lab.waitingItems.some((i) => i.id === "newbie" && i.apiOnly && i.points === 20));

    const noApiNeed = Model.buildLabModel(needCommunity, null, null, {}, NOW);
    eq(noApiNeed.waitingItems.map((i) => i.id), ["four", "five"]);
    const invalid = Model.buildLabModel(null, needApi, null, {}, NOW);
    assert.equal(invalid.valid, false);
    assert.equal(invalid.waitingItems.length, 0);
    assert.equal(invalid.waitingTitle, "Needs more reports to go on the bar");

    const offPlain = Model.buildLabModel(needCommunity, needApi, null, { rtMode: "off" }, NOW);
    eq(offPlain.rankedItems.map((i) => i.id + ":" + i.testers), ["ranked:50", "both:26"]);
    eq(offPlain.waitingItems.map((i) => i.id + ":" + i.testers), ["five:5", "newbie:0", "four:0", "quiet:0"]);

    const offCommunity = Object.assign({}, needCommunity, {
        builds: Object.assign({}, needCommunity.builds, {
            both: Object.assign({}, needCommunity.builds.both, {
                modes: {
                    on: { score: 35, testers: 30 },
                    off: { score: 33, testers: 20, lab: { score: 33, reached: "playable", tracks: {}, playable: true }, gta: playable }
                }
            })
        })
    });
    const bestOn = Model.buildLabModel(offCommunity, needApi, null, {}, NOW);
    const bothBest = find(bestOn, "both");
    assert.equal(bothBest.qualified, true);
    assert.equal(bothBest.rt, "on");
    assert.equal(bothBest.pointsText, "+17 points");
    assert.equal(bothBest.pointsTip, cardTip("on") + " With RT off it's 20: fewer people have tested that.");
    eq(bothBest.modes.map((m) => [m.mode, m.testers, m.needsTesters, m.pointsText]), [["on", 30, false, "+17 points"], ["off", 20, true, "+20 points"]]);

    const off = Model.buildLabModel(offCommunity, needApi, null, { rtMode: "off" }, NOW);
    assert.equal(off.rtMode, "off");
    eq(off.rankedItems.map((i) => i.id + ":" + i.testers + ":" + i.pointsText), ["ranked:50:+10 points"]);
    eq(off.waitingItems.map((i) => i.id + ":" + i.testers), ["both:20", "five:5", "newbie:0", "four:0", "quiet:0"]);
    const bothOff = off.waitingItems[0];
    assert.equal(bothOff.qualified, false);
    assert.equal(bothOff.rt, "off");
    assert.equal(bothOff.rtLabel, "RT off");
    assert.equal(bothOff.hasScore, false);
    assert.equal(bothOff.points, 20);
    assert.equal(bothOff.pointsTip, waitTip);
    assert.equal(bothOff.statusLine, "Not ranked with RT off yet: 20 of 25 testers with RT off, and it lacks frame rate, graphical fidelity and memory use (5 to go).");
    eq(bothOff.modes.map((m) => m.needsTesters), [false, true]);
    assert.ok(off.waitingItems.every((i) => i.rt === "off" && i.points === 20));
    assert.equal(find(off, "newbie").rtLabel, "RT off");
    assert.equal(off.headline.leader.id, "ranked");

    const sortCommunity = {
        builds: Object.assign({}, needCommunity.builds, {
            both: Object.assign({}, needCommunity.builds.both, {
                gta: Object.assign({}, playable, { fps: 12 }),
                modes: Object.assign({}, needCommunity.builds.both.modes, { on: { score: 35, testers: 80 } })
            })
        })
    };
    const waitingOrder = (lab) => lab.waitingItems.map((i) => i.id + ":" + i.testers + ":" + i.rt);
    const rankOrder = (lab) => lab.rankedItems.map((i) => i.id + "#" + i.rank);
    for (const rt of ["", "on", "off"]) {
        const byScore = Model.buildLabModel(sortCommunity, needApi, null, { rtMode: rt, sort: "score" }, NOW);
        for (const so of ["testers", "fps"]) {
            const sorted = Model.buildLabModel(sortCommunity, needApi, null, { rtMode: rt, sort: so }, NOW);
            assert.equal(sorted.sort, so);
            eq(waitingOrder(sorted), waitingOrder(byScore));
            eq(sorted.rankedItems.map((i) => i.id).sort(), byScore.rankedItems.map((i) => i.id).sort());
        }
    }
    const byScoreBest = Model.buildLabModel(sortCommunity, needApi, null, { sort: "score" }, NOW);
    eq(rankOrder(byScoreBest), ["ranked#1", "both#2"]);
    eq(byScoreBest.waitingItems.map((i) => i.id), ["four", "five", "newbie", "quiet"]);
    eq(rankOrder(Model.buildLabModel(sortCommunity, needApi, null, { sort: "testers" }, NOW)), ["both#2", "ranked#1"]);
    eq(rankOrder(Model.buildLabModel(sortCommunity, needApi, null, { sort: "fps" }, NOW)), ["both#2", "ranked#1"]);

    const allText = JSON.stringify(plain(best)) + JSON.stringify(plain(on)) + JSON.stringify(plain(off));
    assert.ok(!/http:\/\//.test(allText));
    assert.ok(!/\+15|bonus|hourly|provisional|instead of 10/i.test(allText));
}

// 19. Pinned owner message: parsing, StyledText escaping, links, caps, and dashboard wiring
{
    const live = {
        show: true,
        name: "4lwayz",
        avatar: "assets/img/4lwayz-2.jpg",
        text: "The progress updates continuously every hour based on new tests. The new leader [Eikkapine's AMD Victory Build] seems promising due to very low memory usage, check it out!",
        updated: "2026-11-30T17:04:03Z"
    };
    const p = Model.parsePinned(live, NOW);
    assert.equal(p.name, "4lwayz");
    assert.equal(p.initial, "4");
    assert.equal(p.text, live.text);
    assert.equal(p.plainText, live.text);
    assert.equal(p.richText, live.text);
    assert.equal(p.updatedIso, "2026-11-30T17:04:03Z");
    assert.equal(p.updatedAgo, "2h ago");
    assert.equal(p.avatar, undefined);
    assert.equal(Model.parsePinned({ name: "mod", text: "hi" }, NOW).initial, "M");

    assert.equal(Model.parsePinned(null, NOW), null);
    assert.equal(Model.parsePinned([], NOW), null);
    assert.equal(Model.parsePinned(Object.assign({}, live, { show: false }), NOW), null);
    assert.equal(Model.parsePinned({ show: true, text: "" }, NOW), null);
    assert.equal(Model.parsePinned({ show: true, text: "   \n\t " }, NOW), null);
    assert.equal(Model.parsePinned({ show: true, gif: "assets/img/pinned/x.gif" }, NOW), null);

    const dflt = Model.parsePinned({ text: "  hello  ", updated: "not a date" }, NOW);
    assert.equal(dflt.name, "4lwayz");
    assert.equal(dflt.text, "hello");
    assert.equal(dflt.updatedIso, "");
    assert.equal(dflt.updatedAgo, "");
    assert.equal(Model.parsePinned({ name: "x".repeat(60), text: "a" }, NOW).name.length, 40);

    const rich = Model.parsePinned({
        text: "<img src=x onerror=y> Tom & Jerry **big news**\nline two https://portwatch-vi.xyz/lab/. http://evil.example/x javascript:alert(1)"
    }, NOW);
    assert.equal(rich.richText,
        "&lt;img src=x onerror=y&gt; Tom &amp; Jerry <b>big news</b><br>line two "
        + "<a href=\"https://portwatch-vi.xyz/lab/\">portwatch-vi.xyz/lab</a>. (link) javascript:alert(1)");
    assert.equal(rich.plainText,
        "<img src=x onerror=y> Tom & Jerry big news\nline two https://portwatch-vi.xyz/lab/. (link) javascript:alert(1)");
    assert.ok(!/<img|&#/.test(rich.richText));
    assert.equal((rich.richText.match(/<a /g) || []).length, 1);
    assert.ok(!/href="(http:|javascript:)/.test(rich.richText));

    const q = Model.parsePinned({ text: "see https://portwatch-vi.xyz/lab/?b=1&c=<2>" }, NOW);
    assert.equal(q.richText, "see <a href=\"https://portwatch-vi.xyz/lab/?b=1&c=\">portwatch-vi.xyz/lab/?b=1&amp;c=</a>&lt;2&gt;");

    const richOf = (t) => Model.parsePinned({ text: t }, NOW).richText;
    assert.equal(richOf("https://portwatch-vi.xyz"), "<a href=\"https://portwatch-vi.xyz\">portwatch-vi.xyz</a>");
    assert.equal(richOf("go https://www.portwatch-vi.xyz/lab/!"), "go <a href=\"https://www.portwatch-vi.xyz/lab/\">portwatch-vi.xyz/lab</a>!");
    assert.equal(richOf("(https://github.com/4lwayz/portwatch-vi)"),
        "(<a href=\"https://github.com/4lwayz/portwatch-vi\">github.com/4lwayz/portwatch-vi</a>)");
    assert.ok(richOf("https://github.com/4lwayz/portwatch-vi/blob/main/data/pinned.json#L1")
        .startsWith("<a href=\"https://github.com/4lwayz/portwatch-vi/blob/main/data/pinned.json#L1\">"));
    assert.ok(richOf("https://github.com/4lwayz/portwatch-vi?tab=readme").startsWith("<a href=\"https://github.com/4lwayz/portwatch-vi?tab=readme\">"));
    assert.equal(richOf("see https://example.com/x?a=1&b=2."), "see (link).");
    assert.equal(Model.parsePinned({ text: "see https://example.com/x?a=1&b=2." }, NOW).plainText, "see (link).");
    for (const lookAlike of [
        "https://portwatch-vi.xyz.evil.example/",
        "https://portwatch-vi.xyz@evil.example/",
        "https://evil.example/portwatch-vi.xyz",
        "https://github.com/4lwayz/portwatch-vi-fake",
        "https://github.com/4lwayz/portwatch-vi.evil",
        "https://github.com/someone/portwatch-vi",
        "https://github.com/4lwayz/portwatch-vi/../../evil/x",
        "https://github.com/4lwayz/portwatch-vi/%2e%2e/%2e%2e/evil",
        "https://github.com/4lwayz/portwatch-vi/%2E%2E/evil",
        "https://github.com/4lwayz/portwatch-vi/.%2e/evil",
        "https://github.com/4lwayz/portwatch-vi/./x",
        "https://github.com/4lwayz/portwatch-vi/.?x",
        "https://github.com/4lwayz/portwatch-vi/\\evil",
        "https://portwatch-vi.xyz/lab/../x"
    ]) {
        const p = Model.parsePinned({ text: "x " + lookAlike }, NOW);
        assert.ok(!/<a /.test(p.richText), lookAlike);
        assert.equal(p.richText, "x (link)", lookAlike);
        assert.equal(p.plainText, "x (link)", lookAlike);
        assert.equal(Model.isPinnedLinkAllowed(lookAlike), false, lookAlike);
    }
    assert.equal(richOf("x https://"), "x https://");

    const httpInvite = Model.parsePinned({ text: "join http://fluxer.gg/xxxxxxxx now" }, NOW);
    for (const out of [httpInvite.richText, httpInvite.plainText]) {
        assert.equal(out, "join (link) now");
        assert.ok(!/fluxer\.gg|http/i.test(out), out);
    }
    for (const [input, expected] of [
        ["HTTP://example.com/x", "(link)"],
        ["see HTTPS://example.com/x.", "see (link)."],
        ["(http://example.com/x).", "((link))."],
        ["http://portwatch-vi.xyz/lab/", "(link)"],
        ["HTTPS://portwatch-vi.xyz/lab/", "(link)"]
    ]) {
        const p = Model.parsePinned({ text: input }, NOW);
        assert.equal(p.richText, expected, input);
        assert.equal(p.plainText, expected, input);
    }

    const invite = Model.parsePinned({
        show: true,
        name: "4lwayz",
        text: "JOIN THE WHIPLASH FLUXER NOW! EVERYBODY IN HERE!\n\nhttps://fluxer.gg/xxxxxxxx",
        updated: "2026-11-28T18:41:58Z"
    }, NOW);
    for (const out of [invite.richText, invite.plainText]) {
        assert.ok(!/fluxer|\.gg\/|https:\/\//.test(out), out);
        assert.ok(out.includes("(link)"), out);
    }
    assert.equal(invite.richText, "JOIN THE WHIPLASH FLUXER NOW! EVERYBODY IN HERE!<br><br>(link)");

    const boldLink = Model.parsePinned({ text: "**see https://portwatch-vi.xyz/lab/**" }, NOW);
    assert.equal(boldLink.richText, "**see <a href=\"https://portwatch-vi.xyz/lab/\">portwatch-vi.xyz/lab</a>**");
    assert.equal(boldLink.plainText, "see https://portwatch-vi.xyz/lab/");

    assert.equal(Model.parsePinned({ text: "a\r\nb\rc" }, NOW).richText, "a<br>b<br>c");

    const long = Model.parsePinned({ text: "  " + "y".repeat(600) + "  " }, NOW);
    assert.equal(long.text.length, 500);
    assert.equal(Model.PINNED_MAX, 500);

    const withTracker = Model.buildDashboardModel(labTracker, labCommunity, labApi, { pinned: live }, NOW);
    assert.equal(withTracker.activity.valid, true);
    assert.equal(withTracker.activity.pinned.name, "4lwayz");
    const noTracker = Model.buildDashboardModel(null, null, null, { pinned: live }, NOW);
    assert.equal(noTracker.activity.valid, false);
    assert.equal(noTracker.activity.pinned.updatedAgo, "2h ago");
    assert.equal(Model.buildDashboardModel(labTracker, null, null, {}, NOW).activity.pinned, null);
}

// 20. PortWatch's 2026-12-01 Lab rules: modeCounts, testerPoints, waiting order, known-issue notice, nuked builds, runs-on labels, endorse_points, watchlist
{
    const playable = { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 };
    const measured = { perf: 0, render: 0, memory: 0 };
    const full = (score, fps) => Object.assign({}, playable, { fps: fps, render: 0.6, vramGb: 12, ramGb: 24 });
    const lab = (score) => ({ score: score, reached: "playable", tracks: {}, playable: true });

    for (const [n, pts] of [[0, 20], [24, 20], [25, 20], [30, 17], [40, 13], [100, 5], [200, 3], [250, 2], [251, 2], [-4, 20], ["x", 20], [null, 20]])
        assert.equal(Model.labTesterPoints(n), pts, "testerPoints(" + n + ")");
    assert.equal(Model.LAB_ENOUGH_TESTERS, 100);

    const partial = {
        name: "Partial", repo: null, status: "testing", testers: 70, rt: "on",
        gta: Object.assign({}, playable, { fps: 10, render: 0.5 }), need: { perf: 0, render: 0, memory: 1, cards: 0 },
        lab: lab(42.3),
        modes: {
            on: { score: 42.3, testers: 49, lab: lab(42.3), gta: Object.assign({}, playable, { fps: 10, render: 0.5 }), need: { perf: 0, render: 0, memory: 1, cards: 0 } },
            off: { score: 30, testers: 38, lab: lab(30), gta: Object.assign({}, playable, { render: 0.5 }), need: { perf: 1, render: 0, memory: 2, cards: 3 } }
        }
    };
    eq(Model.labModeMissing(partial, "on").map((p) => [p.key, p.label, p.need]), [["memory", "Memory", 1]]);
    eq(Model.labModeMissing(partial, "off").map((p) => [p.key, p.need, p.cards]), [["perf", 1, 3], ["memory", 2, 0]]);
    assert.equal(Model.labModeMissing(partial, "off")[0].tip, "Frame rate: about 1 more reports that measure it, from at least 3 more kinds of graphics card, and this part counts. Until then it counts as 0, so the score would show too low.");
    assert.equal(Model.labModeMissing(partial, "off")[1].tip, "Memory use: about 2 more reports that measure it, and this part counts. Until then it counts as 0, so the score would show too low.");
    assert.equal(Model.labModeCounts(partial, "on"), false);
    assert.equal(Model.labModeCounts(partial, "off"), false);
    assert.equal(Model.labModeCounts(partial, ""), false);
    assert.equal(Model.labModeToGo(partial, "on"), 1);
    assert.equal(Model.labModeToGo(partial, "off"), 2);
    assert.equal(Model.labModeToGo(partial, ""), 1);
    eq(plain(Model.labModeMissing({ rt: "off", testers: 30, lab: { playable: false }, gta: {} }, "off")), []);
    eq(Model.labModeMissing({ rt: "off", testers: 30, lab: lab(40), gta: { ramGb: 20 }, need: { perf: 0, render: 5 } }, "off").map((p) => p.key), ["render"]);
    eq(Model.labModeMissing({ rt: "off", modes: { on: { score: 45, testers: 30, fps: 9, render: 0.5 } } }, "on").map((p) => p.key), ["memory"]);
    eq(plain(Model.labModeMissing({ rt: "off", modes: { on: { score: 12, testers: 30 } } }, "on")), []);

    const sortBuild = (name, testers, score, extra) => Object.assign({ name: name, repo: "Org/" + name, status: "testing", testers: testers, rt: "off", gta: { loads: 1 }, lab: { score: score, reached: "loads", tracks: {}, playable: false } }, extra || {});
    const community = {
        updated: "2026-12-02T07:47:34Z",
        totals: { testers: 999, reports: 1500 },
        builds: {
            partial: partial,
            alpha: sortBuild("alpha", 10, 20),
            aardvark: sortBuild("aardvark", 10, 20),
            bravo: sortBuild("bravo", 12, 20),
            echo: sortBuild("echo", 24, 20, { gta: playable, lab: lab(20), need: { perf: 13, render: 0, memory: 0 } }),
            hotel: sortBuild("hotel", 3, 50),
            top: {
                name: "Top", repo: "Org/top", effortId: "top-effort", status: "testing", testers: 300, rt: "off", gta: full(70, 20), need: measured, lab: lab(70),
                modes: { off: { score: 70, testers: 120, lab: lab(70), gta: full(70, 20), need: measured }, on: { score: 60, testers: 90, lab: lab(60), gta: full(60, 15), need: measured } }
            },
            second: {
                name: "Second", repo: "Org/second", effortId: "second-effort", status: "testing", testers: 60, rt: "off", gta: full(65, 18), need: measured, lab: lab(65),
                modes: { off: { score: 65, testers: 60, lab: lab(65), gta: full(65, 18), need: measured } }
            },
            teamx: { name: "TeamX", repo: null, status: "testing", testers: 40, rt: "off", gta: full(66, 19), need: measured, lab: lab(66) }
        }
    };
    const api = {
        endorsementsNeeded: 5,
        builds: [
            { id: "late", name: "Late", repo: "Org/late", status: "testing", testers: 2 },
            { id: "gone", name: "Gone", repo: "Org/gone", status: "testing", testers: 9 },
            { id: "n-a", name: "NomA", repo: "Org/a", status: "nominated", endorsements: 2, endorse_points: 4, created_at: 10 },
            { id: "n-b", name: "NomB", repo: "Org/b", status: "nominated", endorsements: 3, created_at: 20 },
            { id: "n-c", name: "NomC", repo: "Org/c", status: "nominated", endorsements: 1, endorse_points: null, created_at: 30 },
            { id: "n-d", name: "NomD", repo: "Org/d", status: "nominated", endorsements: 2, endorse_points: 0, created_at: 40 },
            { id: "top", name: "Top", repo: "Org/top", status: "nominated", endorsements: 5, endorse_points: 9, created_at: 50 }
        ]
    };

    const base = Model.buildLabModel(community, api, null, {}, NOW);
    eq(base.rankedItems.map((i) => i.id), ["top", "teamx", "second"]);
    eq(base.waitingItems.map((i) => i.id + ":" + i.points), ["hotel:20", "echo:20", "bravo:20", "aardvark:20", "alpha:20", "gone:20", "late:20", "partial:13"]);
    eq(base.waitingItems.filter((i) => i.apiOnly).map((i) => i.id + ":" + i.liveTesters), ["gone:9", "late:2"]);
    const apiFirst = base.waitingItems.findIndex((i) => i.id === "gone");
    assert.ok(apiFirst >= 0 && apiFirst < base.waitingItems.findIndex((i) => i.id === "partial"));
    const apiAbove = Model.buildLabModel({ builds: { partial: partial } }, { builds: [{ id: "fresh-api", name: "Zulu", repo: "Org/zulu", status: "testing", testers: 0 }] }, null, {}, NOW);
    eq(apiAbove.waitingItems.map((i) => i.id + ":" + i.points + ":" + (i.apiOnly ? "api" : "community")), ["fresh-api:20:api", "partial:13:community"]);
    eq(Model.buildLabModel({ builds: { partial: partial } }, { builds: [{ id: "fresh-api", name: "Zulu", status: "testing" }] }, null, { rtMode: "on" }, NOW).waitingItems.map((i) => i.id + ":" + i.points), ["fresh-api:20", "partial:10"]);
    eq(base.nominatedItems.map((i) => i.id + ":" + i.endorsePoints), ["top:9", "n-a:4", "n-b:3", "n-c:1", "n-d:0"]);
    const nomA = base.nominatedItems[1];
    assert.equal(nomA.endorsementsText, "4 / 5 endorsement points");
    assert.equal(nomA.progressFraction, 0.8);
    assert.equal(nomA.endorsements, 2);
    assert.equal(base.nominatedItems[2].endorsementsText, "3 / 5 endorsement points");
    assert.equal(base.nominatedItems[3].endorsePoints, 1);

    const part = base.waitingItems.find((i) => i.id === "partial");
    assert.equal(part.qualified, false);
    assert.equal(part.hasScore, false);
    assert.equal(part.testers, 49);
    assert.equal(part.toGo, 1);
    assert.equal(part.points, 13);
    assert.equal(part.pointsMode, "off");
    assert.equal(part.pointsTip, "What a report with RT off earns now. Builds with fewer testers pay more: 20 under 25 testers, 5 at 100, never under 2. A 4K screenshot adds 10.");
    eq(part.meters.map((m) => [m.mode, m.enough, m.isNext, m.toGoText, m.missing.map((p) => p.label + " " + p.needText).join(", ")]),
        [["on", true, true, "1 to go", "Memory 1"], ["off", true, false, "", "Frame rate 1, Memory 2"]]);
    assert.equal(part.meters[0].tip, "RT on: 49 testers, enough (it needs 25). What's left is part of its score.");
    assert.equal(part.meters[0].toGoTip, "At least 1 more report and this mode goes on the bar.");
    assert.equal(part.statusLine, "Not on the bar yet: RT on lacks memory use (1 more report).");
    assert.equal(part.statusShort, "49 testers · RT on lacks memory use");
    eq(part.modes.map((m) => [m.mode, m.counts, m.toGoText, m.missingText, m.pointsText]),
        [["on", false, "1 to go", "Lacks memory use (1 more report)", "+10 points"], ["off", false, "2 to go", "Lacks frame rate (1 more report) and memory use (2 more reports)", "+13 points"]]);
    assert.ok(base.teamBuildItems.some((i) => i.id === "partial" && !i.qualified && i.statusShort.length > 0));
    assert.equal(base.headline.rankedCount, 3);
    assert.equal(base.headline.leader.id, "top");

    const top = base.rankedItems[0];
    assert.equal(top.rt, "off");
    assert.equal(top.points, 4);
    assert.equal(top.pointsTip, "What a report with RT off earns now. Builds with fewer testers pay more: 20 under 25 testers, 5 at 100, never under 2. A 4K screenshot adds 10. With RT on it's 6: fewer people have tested that.");
    assert.equal(base.rankedItems[2].points, 8);
    assert.ok(base.rankedItems[2].pointsTip.endsWith("With RT on it's 20: fewer people have tested that."));

    const notice = {
        builds: {
            "whiplash-nvidia": {
                name: "Whiplash-NVIDIA", repo: null, status: "testing", testers: 60, rt: "on", gta: Object.assign({}, playable, { fps: 12, render: 0.6 }),
                need: { perf: 0, render: 0, memory: 3 }, lab: lab(58),
                modes: {
                    on: { score: 58, testers: 30, lab: lab(58), gta: Object.assign({}, playable, { fps: 12, render: 0.6 }), need: { perf: 0, render: 0, memory: 3 } },
                    off: { score: 50, testers: 24, lab: lab(50), gta: full(50, 13), need: measured }
                }
            },
            "whiplash-ok": {
                name: "Whiplash-OK", repo: null, status: "testing", testers: 200, rt: "off", gta: full(61, 13), need: measured, lab: lab(61),
                modes: { off: { score: 61, testers: 63, lab: lab(61), gta: full(61, 13), need: measured }, on: { score: 60, testers: 81, lab: lab(60), gta: full(60, 12), need: measured } }
            }
        }
    };
    const nb = Model.buildLabModel(notice, null, null, {}, NOW);
    const wn = nb.waitingItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wn.points, 17);
    assert.equal(wn.pointsMode, "on");
    assert.equal(wn.pointsTip, "What a report with RT on earns now. Builds with fewer testers pay more: 20 under 25 testers, 5 at 100, never under 2. A 4K screenshot adds 10.");
    eq(wn.meters.map((m) => [m.mode, m.isNext, m.noticed, m.toGo, m.toGoText]), [["on", true, false, 3, "3 to go"], ["off", false, true, 1, ""]]);
    assert.equal(wn.toGo, 1);
    assert.equal(wn.statusLine, "Not on the bar yet: RT on lacks memory use (3 more reports).");
    assert.equal(wn.noticeText, "Known issue: the Whiplash team says this build has problems with ray tracing off. Its RT-off numbers may not show how it really runs, so test with RT on if you can.");
    eq(wn.modes.map((m) => [m.mode, m.noticed, m.pointsText, m.toGoText]), [["on", false, "+17 points", "3 to go"], ["off", true, "", ""]]);
    assert.equal(wn.modes[1].points, 20);
    assert.equal(wn.modes[1].toGo, 1);
    assert.equal(wn.modes[1].pointsTip, "");
    assert.ok(!wn.modes[0].pointsTip.includes("With RT off"));
    const wnOff = Model.buildLabModel(notice, null, null, { rtMode: "off" }, NOW).waitingItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wnOff.points, 20);
    assert.equal(wnOff.pointsMode, "off");
    assert.equal(nb.rankedItems.find((i) => i.id === "whiplash-ok").noticeText, "");

    const counted = JSON.parse(JSON.stringify(notice));
    counted.builds["whiplash-nvidia"].need = measured;
    counted.builds["whiplash-nvidia"].modes.on.need = measured;
    counted.builds["whiplash-nvidia"].modes.off.testers = 63;
    counted.builds["whiplash-nvidia"].modes.on.testers = 81;
    const cRanked = Model.buildLabModel(counted, null, null, { rtMode: "on" }, NOW).rankedItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(cRanked.points, 6);
    assert.equal(cRanked.pointsTip, "What a report with RT on earns now. Builds with fewer testers pay more: 20 under 25 testers, 5 at 100, never under 2. A 4K screenshot adds 10.");
    assert.equal(cRanked.notice, true);
    const okOn = Model.buildLabModel(counted, null, null, { rtMode: "on" }, NOW).rankedItems.find((i) => i.id === "whiplash-ok");
    assert.ok(okOn.pointsTip.endsWith("With RT off it's 8: fewer people have tested that."));

    const tracker = {
        efforts: [
            { id: "top-effort", name: "Top effort", repo: "Org/top", tier: "tracked", gta: playable },
            { id: "second-effort", name: "Second effort", repo: "Org/second", tier: "tracked", gta: playable },
            { id: "anyx", name: "AnyX", repo: "Any/X", tier: "watchlist", nuked: { at: "2026-12-01", note: "DMCA", show: true } },
            { id: "watch", name: "Watch", repo: "Watch/W", tier: "watchlist" }
        ],
        nukedBuilds: [
            { lab: "top", effort: "top-effort", name: "VIctory-Top", repo: "trustno1-coder/VIctory-Top", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-2.md", last: { score: 60.6, rt: "off", testers: 782 } },
            { lab: "gone", name: "Gone", repo: "not a repo", at: "2026-11-27", cause: "tos", url: "http://insecure.example/x", last: { testers: 18 } },
            { effort: "marvis", name: "VIctory", repo: "Marvisak/VIctory", at: "2026-12-01" },
            { name: "" },
            null,
            { lab: "teamx", name: "TeamX", url: "javascript:alert(1)", at: "someday", last: { score: "61", testers: 0 } },
            { lab: "hotel", name: "Hotel", cause: "other", at: "2026-01-09", url: "https://portwatch-vi.xyz/news/2026-11-27-x has space" }
        ]
    };
    const nuked = Model.buildLabModel(community, api, tracker, {}, NOW);
    eq(nuked.rankedItems.map((i) => i.id), ["second"]);
    assert.ok(!nuked.waitingItems.some((i) => ["hotel", "gone", "top", "teamx"].indexOf(i.id) !== -1));
    eq(nuked.waitingItems.map((i) => i.id), ["echo", "bravo", "aardvark", "alpha", "late", "partial"]);
    eq(Object.keys(nuked.byEffortId), ["second-effort"]);
    eq(nuked.teamBuildItems.map((i) => i.id), ["partial"]);
    eq(nuked.nominatedItems.map((i) => i.id), ["n-a", "n-b", "n-c", "n-d"]);
    assert.equal(nuked.headline.leader.id, "second");
    assert.equal(nuked.headline.rankedCount, 1);
    eq(nuked.nukedItems.map((n) => n.name), ["VIctory-Top", "Gone", "VIctory", "TeamX", "Hotel"]);
    const n0 = nuked.nukedItems[0];
    assert.equal(n0.labId, "top");
    assert.equal(n0.repo, "trustno1-coder/VIctory-Top");
    assert.equal(n0.dateText, "1 Dec");
    assert.equal(n0.cause, "dmca");
    assert.equal(n0.causeLabel, "DMCA");
    assert.equal(n0.causeTip, "Disabled on 1 Dec by a Take-Two DMCA notice.");
    assert.equal(n0.url, "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-2.md");
    assert.equal(n0.hasScore, true);
    assert.equal(n0.lastText, "60.6% last score · RT off");
    assert.equal(n0.lastTip, "Its last Lab score before the takedown, with ray tracing off, from 782 testers.");
    assert.equal(n0.testersText, "782 testers");
    assert.equal(n0.testersTip, "People who had tested it in PortWatch Lab.");
    const n1 = nuked.nukedItems[1];
    assert.equal(n1.repo, "");
    assert.equal(n1.url, "");
    assert.equal(n1.cause, "tos");
    assert.equal(n1.causeLabel, "GitHub ToS");
    assert.equal(n1.causeTip, "Removed by GitHub on 27 Nov for a Terms of Service violation.");
    assert.equal(n1.hasScore, false);
    assert.equal(n1.lastText, "");
    assert.equal(n1.testersText, "18 testers");
    const n2 = nuked.nukedItems[2];
    assert.equal(n2.labId, "");
    assert.equal(n2.cause, "dmca");
    assert.equal(n2.url, "");
    assert.equal(n2.testersText, "");
    assert.equal(n2.hasScore, false);
    const n3 = nuked.nukedItems[3];
    assert.equal(n3.url, "");
    assert.equal(n3.dateText, "");
    assert.equal(n3.causeTip, "Disabled by a Take-Two DMCA notice.");
    assert.equal(n3.hasScore, false);
    const n4 = nuked.nukedItems[4];
    assert.equal(n4.dateText, "9 Jan");
    assert.equal(n4.cause, "dmca");
    assert.equal(n4.url, "");
    assert.ok(nuked.nukedItems.every((n) => n.url === "" || /^https:\/\//.test(n.url)));
    const linkOf = (url) => Model.buildLabModel(null, null, { nukedBuilds: [{ lab: "x", name: "X", url: url }] }, {}, NOW).nukedItems[0].url;
    for (const ok of [
        "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-3.md",
        "https://portwatch-vi.xyz/news/2026-11-27-belobug-dmca",
        "https://www.portwatch-vi.xyz/news/2026-11-27-belobug-dmca.html"
    ])
        assert.equal(linkOf(ok), ok);
    for (const bad of [
        "https://github.com/someone/some-repo",
        "https://github.com/github/dmca-mirror/x",
        "https://github.com/github/dmca",
        "https://github.com/github/dmca/../x",
        "https://github.com/github/dmca/%2e%2e/x",
        "https://github.com/github/dmca/%2E%2E/x",
        "https://github.com/github/dmca/blob/%2e%2E/x",
        "https://github.com/github/dmca/./x",
        "https://github.com/github/dmca/blob\\..\\x",
        "https://portwatch-vi.xyz/news/../x",
        "https://portwatch-vi.xyz/news/%2E%2e/x",
        "https://user@github.com/github/dmca/x",
        "https://github.com@chat.example/github/dmca/x",
        "https://portwatch-vi.xyz@chat.example/news/x",
        "https://portwatch-vi.xyz:8443/news/x",
        "https://portwatch-vi.xyz.chat.example/news/x",
        "https://evilportwatch-vi.xyz/news/x",
        "https://chat.example/abc",
        "http://portwatch-vi.xyz/news/x",
        "https://portwatch-vi.xyz/news/a b",
        null
    ])
        assert.equal(linkOf(bad), "", "no link for " + bad);
    eq(Model.buildLabModel(null, null, { nukedBuilds: [
        { name: "Untracked", repo: "Org/untracked", url: "https://github.com/github/dmca/blob/master/x.md" },
        { lab: "", effort: null, name: "Empty ids", repo: "Org/empty" },
        { effort: "tracked", name: "Tracked", repo: "Org/tracked" },
        { lab: "lab-only", name: "Lab only", repo: "not a repo" }
    ] }, {}, NOW).nukedItems.map((n) => n.name + ":" + n.repo + ":" + (n.url ? "link" : "")), [
        "Untracked::link", "Empty ids::", "Tracked:Org/tracked:", "Lab only::"
    ]);

    const liveNuked = [
        { lab: "victory-nvidia", effort: "victory-nvidia", name: "VIctory-NVIDIA", repo: "trustno1-coder/VIctory-NVIDIA", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-2.md", last: { score: 60.6, rt: "off", testers: 782 } },
        { lab: "razda4a-xen", effort: null, name: "RAZDA4A-XEN", repo: "crossducking/RAZDA4A-XEN", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-6.md", last: { score: 47.7, rt: "off", testers: 32 } },
        { lab: "dexnom", effort: "dexnom", name: "DexNom", repo: "DexNom/VIctory", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-6.md", last: { score: 45.2, rt: "off", testers: 84 } },
        { lab: "victory-nvidia-hwrt", effort: null, name: "VIctory-NVIDIA-HWRT", repo: "Leslie-d-a/VIctory-NVIDIA-HWRT", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-2.md", last: { testers: 32 } },
        { lab: "victory-8gb", effort: null, name: "VIctory-8GB", repo: "warpGTAIV/VIctory-8GB", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-2.md", last: { testers: 18 } },
        { lab: "victorynvidialinux", effort: null, name: "VIctoryNVIDIALINUX", repo: "kc01-8/VIctoryNVIDIALINUX", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-6.md", last: { testers: 2 } },
        { lab: null, effort: "marvis", name: "VIctory", repo: "Marvisak/VIctory", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-6.md" },
        { lab: null, effort: "victory-gta6", name: "hyphennn", repo: "fxceless/victory-fork", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-8.md" },
        { lab: null, effort: "anyxboxx", name: "AnyXboxX", repo: "LooperSalty/AnyXboxX", at: "2026-12-01", cause: "dmca", url: "https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-3.md" },
        { lab: null, effort: "belobug", name: "Belobug", repo: "Belobug/VIctory-Belobug-AMD", at: "2026-11-27", cause: "tos", url: "https://portwatch-vi.xyz/news/2026-11-27-belobug-dmca" },
        { lab: null, effort: "avatarmanz", name: "AvatarManz", repo: "avatarmanz/VIctory-7900XTX", at: "2026-11-27", cause: "tos", url: null }
    ];
    const liveItems = Model.buildLabModel(null, null, { nukedBuilds: liveNuked }, {}, NOW).nukedItems;
    assert.equal(liveItems.length, 11);
    eq(liveItems.map((n) => n.repo), liveNuked.map((n) => n.repo));
    eq(liveItems.map((n) => n.url), liveNuked.map((n) => n.url || ""));
    assert.equal(liveItems.filter((n) => n.url.length > 0).length, 10);
    eq(liveItems.map((n) => n.causeLabel + " " + n.dateText), ["DMCA 1 Dec", "DMCA 1 Dec", "DMCA 1 Dec", "DMCA 1 Dec", "DMCA 1 Dec", "DMCA 1 Dec", "DMCA 1 Dec", "DMCA 1 Dec", "DMCA 1 Dec", "GitHub ToS 27 Nov", "GitHub ToS 27 Nov"]);
    eq(liveItems.filter((n) => n.hasScore).map((n) => n.lastText), ["60.6% last score · RT off", "47.7% last score · RT off", "45.2% last score · RT off"]);

    const dash = Model.buildDashboardModel(tracker, community, api, {}, NOW);
    assert.equal(dash.barLeader.id, "second");
    eq(dash.activity.teamBuilds.map((i) => i.id), ["partial"]);
    eq(dash.tracker.watchlistItems.map((e) => e.id), ["watch"]);
    assert.ok(dash.tracker.allTrackedItems.length === 2);
    const noCommunity = Model.buildLabModel(null, api, tracker, {}, NOW);
    assert.equal(noCommunity.valid, false);
    assert.equal(noCommunity.nukedItems.length, 5);
    eq(Model.buildLabModel(community, api, { nukedBuilds: "nope" }, {}, NOW).nukedItems, []);
    eq(Model.buildLabModel(community, api, { nukedBuilds: [{ lab: "__proto__", name: "Proto" }] }, {}, NOW).rankedItems.map((i) => i.id), ["top", "teamx", "second"]);

    const vendors = {
        rt: "on", testers: 80,
        byVendor: { AMD: { reports: 12, fps: 12 }, NVIDIA: { reports: 30, fps: 2 }, Intel: { reports: 4, fps: 9 }, Mac: { reports: 50, fps: 30 } },
        modes: {
            off: {
                testers: 40, lab: lab(50),
                byVendor: { AMD: { reports: 6, fps: 10 }, NVIDIA: { reports: 3, fps: 9 } },
                byOs: { Windows: { reports: 9, fps: 10 }, Linux: { reports: 5, fps: 4 } }
            }
        }
    };
    const runs = Model.labRunsOn(vendors, "vendors");
    eq(runs.map((c) => [c.name, c.kind, c.works, c.poor, c.mode, c.reports]), [
        ["Windows", "os", true, false, "off", 9],
        ["Linux", "os", false, true, "off", 5],
        ["AMD", "gpu", true, false, "off", 6],
        ["NVIDIA", "gpu", false, true, "on", 30]
    ]);
    eq(runs.map((c) => c.tip), [
        "Runs on Windows: 10 fps with RT off, from 9 reports.",
        "Runs badly on Linux: 4 fps with RT off from 5 reports, against 10 fps on Windows.",
        "Runs on AMD cards: 10 fps with RT off, from 6 reports.",
        "Runs badly on NVIDIA cards: 2 fps with RT on from 30 reports, against 12 fps on AMD cards."
    ]);
    eq(runs.map((c) => c.detailLabel), ["Windows · 10 fps", "Linux · 4 fps", "AMD · 10 fps", "NVIDIA · 2 fps"]);
    const xmem = Model.labRunsOn(Object.assign({}, vendors, { byOs: { Windows: { reports: 40, fps: 20 } } }), "victory-xmem");
    eq(xmem.map((c) => [c.name, c.only, c.works, c.detailLabel]), [["Linux", true, true, "Linux only"], ["AMD", false, true, "AMD · 10 fps"], ["NVIDIA", false, false, "NVIDIA · 2 fps"]]);
    assert.equal(xmem[0].tip, "Runs on Linux only.");
    eq(Model.labRunsOn({}, "vktory").map((c) => c.name + (c.only ? "!" : "")), ["Linux!"]);
    const assumed = Model.labRunsOn({ rt: "off", byVendor: { NVIDIA: { reports: 5, fps: 8 }, AMD: { reports: 4, fps: 20 } }, byOs: { Windows: { reports: 4, fps: 8 } } }, "plain");
    eq(assumed.map((c) => [c.name, c.assumed, c.works, c.detailLabel]), [["Windows", true, true, "Windows · assumed"], ["NVIDIA", false, true, "NVIDIA · 8 fps"]]);
    assert.equal(assumed[0].tip, "Counted as a Windows build: fewer than 5 reports from Windows yet to measure it. Not enough reports from Linux yet.");
    assert.equal(assumed[1].tip, "Runs on NVIDIA cards: 8 fps with RT off, from 5 reports. Not enough reports from AMD cards yet.");
    const poorWindows = Model.labRunsOn({ rt: "off", byOs: { Windows: { reports: 6, fps: 2 }, Linux: { reports: 9, fps: 10 } } }, "linuxy");
    eq(poorWindows.map((c) => c.name + (c.works ? "" : "✗") + (c.assumed ? "?" : "")), ["Linux", "Windows✗"]);
    eq(Model.labRunsOn({ rt: "off", byOs: { Windows: { reports: 6, fps: "10" } }, byVendor: { Voodoo: { reports: 9, fps: 3 } } }, "str").map((c) => c.name + (c.assumed ? "?" : "")), ["Windows?"]);
    assert.ok(!base.rankedItems.concat(base.waitingItems).some((i) => i.runsOn.some((c) => c.name === "Mac")));
    eq(base.rankedItems[0].runsOn.map((c) => c.name + (c.assumed ? "?" : "")), ["Windows?"]);

    const tm = Model.buildModel(tracker, false, NOW, {});
    eq(tm.watchlistItems.map((e) => e.id), ["watch"]);
    assert.ok(tm.items.some((e) => e.id === "anyx" && e.nuked));

    const everything = JSON.stringify(plain(nuked)) + JSON.stringify(plain(base)) + JSON.stringify(plain(nb));
    assert.ok(!/http:\/\/|javascript:|magnet:/i.test(everything));
    assert.ok(!/\+15|bonus|hourly|provisional/i.test(everything));
}


console.log("All PortWatchModel tests passed!");
