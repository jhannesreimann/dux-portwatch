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
    eq(fox.vendorChips.map((c) => c.label), ["NVIDIA · 14.2 FPS", "AMD · 15.6 FPS"]);
    eq(plain(fox.features), []);

    const vic = lab.rankedItems[1];
    assert.equal(vic.effortName, "VIctory-NVIDIA");
    assert.equal(vic.siteScore, 90);
    assert.equal(vic.siteScoreText, "90%");
    assert.equal(vic.testers, 509);
    assert.equal(vic.liveTesters, 725);
    assert.equal(vic.tracks[2].valueText, "13.7 GB VRAM · Over 35 GB RAM");
    eq(vic.vendorChips.map((c) => c.brand), ["NVIDIA", "AMD"]);
    assert.equal(vic.features.length, 11);
    assert.equal(vic.features[8].key, "raytracing");
    assert.equal(vic.features[8].scoreText, "8%");
    assert.equal(vic.features[0].weight, 2);
    eq(vic.modes.map((m) => m.mode), ["on", "off"]);
    assert.equal(vic.modes[0].scoreText, "54.9%");
    assert.equal(vic.modes[0].qualified, true);
    assert.equal(vic.modes[0].fpsText, "9.8 FPS");
    assert.equal(vic.modes[1].isMain, true);
    assert.equal(vic.modes[1].worksShareText, "77%");
    assert.equal(vic.modes[1].crashesText, "1 / h");

    eq(lab.waitingItems.map((i) => i.id), ["whiplash-amd", "whiplash-nvidia", "slaktarnvi", "fresh"]);
    const wn = lab.waitingItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wn.qualified, false);
    assert.equal(wn.rank, 0);
    assert.equal(wn.hasScore, false);
    assert.equal(wn.scoreText, "—");
    assert.equal(wn.testers, 16);
    assert.equal(wn.totalTesters, 32);
    assert.equal(wn.testersText, "16 of 25 testers");
    assert.equal(wn.testersNeeded, 9);
    assert.equal(wn.provisionalScoreText, "58.2%");
    assert.equal(wn.provisionalNote, "provisional · 16/25");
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
    assert.equal(wn.modes[0].qualified, false);

    const wa = lab.waitingItems.find((i) => i.id === "whiplash-amd");
    assert.equal(wa.testers, 17);
    assert.equal(wa.provisionalScoreText, "30%");
    assert.equal(wa.isTeamBuild, true);
    assert.equal(wa.source, "");

    const slak = lab.waitingItems.find((i) => i.id === "slaktarnvi");
    assert.equal(slak.testers, 11);
    assert.equal(slak.rtLabel, "RT off");
    assert.equal(slak.isTeamBuild, false);

    const fresh = lab.waitingItems.find((i) => i.id === "fresh");
    assert.equal(fresh.testers, 0);
    assert.equal(fresh.provisionalScore, null);
    assert.equal(fresh.provisionalScoreText, "");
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
    assert.equal(nom.endorsementsText, "4 / 5 endorsements");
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
    eq(on.rankedItems.map((i) => i.id), ["victory-nvidia", "foxhound"]);
    assert.equal(on.rankedItems[0].scoreText, "54.9%");
    assert.equal(on.rankedItems[0].testers, 126);
    eq(on.rankedItems[0].vendorChips.map((c) => c.label), ["NVIDIA · 9 FPS"]);
    const foxOn = on.rankedItems[1];
    assert.equal(foxOn.shortView, true);
    assert.equal(foxOn.scoreText, "53.5%");
    assert.equal(foxOn.fpsText, "9.9 FPS");
    assert.equal(foxOn.reachedLabel, "Playable");
    eq(on.waitingItems.map((i) => i.id + ":" + i.testers), ["whiplash-amd:17", "whiplash-nvidia:16", "slaktarnvi:6", "fresh:0"]);
    assert.equal(on.waitingItems[1].provisionalScoreText, "58.2%");
    assert.equal(on.headline.leader.id, "foxhound");

    const off = Model.buildLabModel(labCommunity, labApi, labTracker, { rtMode: "off" }, NOW);
    eq(off.rankedItems.map((i) => i.id), ["foxhound", "victory-nvidia"]);
    const wnOff = off.waitingItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wnOff.rt, "off");
    assert.equal(wnOff.testers, 16);
    assert.equal(wnOff.provisionalScoreText, "30%");

    const bogus = Model.buildLabModel(labCommunity, labApi, labTracker, { rtMode: "maybe", sort: "nope" }, NOW);
    assert.equal(bogus.rtMode, "");
    assert.equal(bogus.sort, "score");

    const byTesters = Model.buildLabModel(labCommunity, labApi, labTracker, { sort: "testers" }, NOW);
    eq(byTesters.rankedItems.map((i) => i.id + "#" + i.rank), ["victory-nvidia#2", "foxhound#1"]);

    const byFps = Model.buildLabModel(labCommunity, labApi, labTracker, { rtMode: "on", sort: "fps" }, NOW);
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
        exe: { status: "released", expected: "2026-11-23", releasedAt: "2026-11-23T14:36:00Z", by: "Someone", note: "Out", source: "https://www.example.com/article" },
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
    assert.equal(a.exe.sourceUrl, "https://www.example.com/article");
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
                gta: { loads: 1, boots: 1, menu: 1, world: 1, playable: 1, fps: 12 },
                lab: { score: 50, reached: "playable", tracks: { perf: 0.4, render: 0, memory: 0 }, playable: true }
            }
        }
    };
    const m = Model.buildLabModel(mixed, null, null, { sort: "fps" }, NOW);
    const gta = m.waitingItems[0];
    assert.equal(gta.id, "gta6-engine");
    assert.equal(gta.rt, "off");
    assert.equal(gta.rtLabel, "RT off");
    assert.equal(gta.testers, 16);
    assert.equal(gta.provisionalScoreText, "15%");
    assert.equal(gta.provisionalNote, "provisional · 16/25");
    assert.equal(gta.burst, true);

    eq(m.rankedItems.map((i) => i.id), ["measured", "unmeasured"]);
    const nofps = m.rankedItems[1];
    assert.equal(nofps.hasFps, false);
    assert.equal(nofps.tracks[0].valueText, "—");
    assert.equal(nofps.tracks[0].needText, "Needs 3 reports");

    assert.equal(Model.formatAgo(NOW - 30 * 1000, NOW), "just now");
    assert.equal(Model.formatAgo(NOW - 12 * 60 * 1000, NOW), "12m ago");
    assert.equal(Model.formatAgo(NOW - 3 * 3600 * 1000, NOW), "3h ago");
    assert.equal(Model.formatAgo(NOW - 4 * 86400 * 1000, NOW), "4d ago");
    assert.equal(Model.safeHttpsUrl("javascript:alert(1)"), "");
    assert.equal(Model.safeHttpsUrl("file:///etc/passwd"), "");
    assert.equal(Model.safeNewsUrl("javascript:alert(1)"), "");
    assert.equal(Model.safeNewsUrl("file:///etc/passwd"), "");
}

// 18. Needs-testers bonus, provisional floor, API-only testing builds, RT filter and per-mode bonus
{
    const playable = { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 };
    const needCommunity = {
        updated: "2026-11-30T19:50:00Z",
        totals: { testers: 120, reports: 140 },
        builds: {
            ranked: {
                name: "Ranked", repo: "Org/ranked", status: "testing", testers: 60, rt: "off", gta: playable,
                lab: { score: 50, reached: "playable", tracks: {}, playable: true },
                modes: {
                    on: { score: 40, testers: 10, lab: { score: 40, reached: "playable", tracks: {}, playable: true }, gta: playable },
                    off: { score: 50, testers: 50 }
                }
            },
            both: {
                name: "Both", repo: "Org/both", status: "testing", testers: 40, rt: "on", gta: playable,
                lab: { score: 35, reached: "playable", tracks: {}, playable: true },
                modes: {
                    on: { score: 35, testers: 30 },
                    off: { score: 33, testers: 26, lab: { score: 33, reached: "playable", tracks: {}, playable: true }, gta: playable }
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
    const tipBest = "A report here earns 15 points instead of 10 until the build has 25 testers in that RT mode, and 10 more with a 4K screenshot.";
    const tipOn = "A report with RT on earns 15 points instead of 10 until the build has 25 testers with RT on, and 10 more with a 4K screenshot.";

    eq(plain(Model.LAB_POINTS), { report: 10, screenshot: 10, log: 25, needsTesters: 5, accurate: 10 });
    assert.equal(Model.LAB_PROVISIONAL_MIN_TESTERS, 5);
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

    const best = Model.buildLabModel(needCommunity, needApi, null, {}, NOW);
    assert.equal(best.bonusPoints, 15);
    assert.equal(best.bonusExtraPoints, 5);
    assert.equal(best.bonusText, "+15 points");
    assert.equal(best.points.needsTesters, 5);
    assert.equal(best.provisionalMinTesters, 5);
    assert.equal(best.bonusTip, tipBest);
    assert.equal(best.waitingNote, "not on the bar yet");
    assert.equal(best.waitingSub, "A build joins the bar and the ranking once 25 people have tested it in the same mode, with RT on or off. Until then, a report on it earns 5 bonus points.");

    eq(best.rankedItems.map((i) => i.id), ["ranked", "both"]);
    eq(best.waitingItems.map((i) => i.id + ":" + i.testers), ["five:5", "four:4", "newbie:0", "quiet:0"]);
    eq(best.nominatedItems.map((i) => i.id), ["pending"]);
    assert.equal(find(best, "pending"), null);
    assert.equal(find(best, "oldheld"), null);

    const ranked = best.rankedItems[0];
    assert.equal(ranked.needsTesters, false);
    assert.equal(ranked.bonusPoints, 0);
    assert.equal(ranked.bonusText, "");
    assert.equal(ranked.bonusTip, "");
    assert.equal(ranked.needsTestersText, "");
    eq(ranked.modes.map((m) => [m.mode, m.testers, m.needsTesters, m.bonusText]), [["on", 10, true, "+15 points"], ["off", 50, false, ""]]);
    eq(best.rankedItems[1].modes.map((m) => m.needsTesters), [false, false]);

    const five = find(best, "five");
    assert.equal(five.needsTesters, true);
    assert.equal(five.bonusPoints, 15);
    assert.equal(five.bonusText, "+15 points");
    assert.equal(five.bonusTip, tipBest);
    assert.equal(five.needsTestersText, "Needs testers: 5 of 25 in one RT mode before it goes on the bar. Until then a report earns 15 points instead of 10.");
    assert.equal(five.provisionalScore, 12);
    assert.equal(five.provisionalScoreText, "12%");
    assert.equal(five.provisionalNote, "provisional · 5/25");
    assert.equal(five.apiOnly, false);
    assert.equal(five.statusText, "");
    eq(five.modes.map((m) => m.needsTesters), [true, true]);

    const four = find(best, "four");
    assert.equal(four.testers, 4);
    assert.equal(four.provisionalScore, null);
    assert.equal(four.provisionalScoreText, "");
    assert.equal(four.provisionalNote, "");
    assert.equal(four.provisionalMinTesters, 5);
    assert.equal(four.hasScore, false);
    assert.equal(four.bonusText, "+15 points");

    const newbie = find(best, "newbie");
    assert.equal(newbie.apiOnly, true);
    assert.equal(newbie.name, "Newbie");
    assert.equal(newbie.testers, 0);
    assert.equal(newbie.totalTesters, 0);
    assert.equal(newbie.liveTesters, 3);
    assert.equal(newbie.statusText, "Not scored yet");
    assert.equal(newbie.liveTestersText, "3 testers so far · scored hourly");
    assert.equal(newbie.testersText, "0 of 25 testers");
    assert.equal(newbie.qualified, false);
    assert.equal(newbie.hasScore, false);
    assert.equal(newbie.scoreText, "—");
    assert.equal(newbie.provisionalScore, null);
    assert.equal(newbie.provisionalScoreText, "");
    assert.equal(newbie.needsTesters, true);
    assert.equal(newbie.bonusPoints, 15);
    assert.equal(newbie.bonusTip, tipBest);
    assert.equal(newbie.rt, "");
    assert.equal(newbie.openUrl, "https://github.com/Org/newbie");
    assert.equal(newbie.reportUrl, "https://portwatch-vi.xyz/lab/#report/newbie");
    assert.equal(newbie.testingAtMs, 1796053486105);
    assert.ok(newbie.tracks.every((t) => t.locked && t.valueText === "—"));
    eq(plain(newbie.features), []);
    eq(plain(newbie.vendorChips), []);
    eq(newbie.modes.map((m) => [m.testers, m.hasData, m.needsTesters, m.bonusText]), [[0, false, true, "+15 points"], [0, false, true, "+15 points"]]);

    const quiet = find(best, "quiet");
    assert.equal(quiet.isPrivate, true);
    assert.equal(quiet.isTeamBuild, true);
    assert.equal(quiet.liveTestersText, "No testers yet · scored hourly");
    eq(best.teamBuildItems.map((i) => i.id), []);
    eq(Object.keys(best.byEffortId), []);

    const on = Model.buildLabModel(needCommunity, needApi, null, { rtMode: "on" }, NOW);
    assert.equal(on.bonusTip, tipOn);
    assert.equal(on.waitingNote, "not ranked with RT on yet");
    assert.equal(on.waitingSub, "A build ranks with RT on once 25 people have tested it with RT on. Until then, a report with RT on earns 5 bonus points.");
    eq(on.rankedItems.map((i) => i.id + ":" + i.testers + ":" + i.bonusText), ["both:30:"]);
    eq(on.waitingItems.map((i) => i.id + ":" + i.testers), ["ranked:10", "four:4", "five:0", "newbie:0", "quiet:0"]);
    const rankedOn = on.waitingItems[0];
    assert.equal(rankedOn.rt, "on");
    assert.equal(rankedOn.provisionalScoreText, "40%");
    assert.equal(rankedOn.provisionalNote, "provisional · 10/25");
    assert.equal(rankedOn.needsTesters, true);
    assert.equal(rankedOn.bonusText, "+15 points");
    assert.equal(rankedOn.bonusTip, tipOn);
    assert.equal(rankedOn.needsTestersText, "Needs testers: 10 of 25 with RT on before it ranks in that mode. Until then a report earns 15 points instead of 10.");
    eq(rankedOn.modes.map((m) => m.needsTesters), [true, false]);
    assert.equal(on.waitingItems[1].provisionalScoreText, "");
    const newbieOn = find(on, "newbie");
    assert.equal(newbieOn.rt, "on");
    assert.equal(newbieOn.rtLabel, "RT on");
    assert.equal(newbieOn.bonusTip, tipOn);
    assert.equal(on.headline.leader.id, "ranked");

    const dash = Model.buildDashboardModel(null, needCommunity, needApi, { labRtMode: "on" }, NOW);
    assert.equal(dash.barLeader.id, "ranked");
    assert.ok(dash.lab.waitingItems.some((i) => i.id === "newbie" && i.apiOnly && i.bonusPoints === 15));

    const noApiNeed = Model.buildLabModel(needCommunity, null, null, {}, NOW);
    eq(noApiNeed.waitingItems.map((i) => i.id), ["five", "four"]);
    const invalid = Model.buildLabModel(null, needApi, null, {}, NOW);
    assert.equal(invalid.valid, false);
    assert.equal(invalid.waitingItems.length, 0);
    assert.equal(invalid.bonusText, "+15 points");

    const tipOff = "A report with RT off earns 15 points instead of 10 until the build has 25 testers with RT off, and 10 more with a 4K screenshot.";
    const offPlain = Model.buildLabModel(needCommunity, needApi, null, { rtMode: "off" }, NOW);
    eq(offPlain.rankedItems.map((i) => i.id + ":" + i.testers), ["ranked:50", "both:26"]);
    eq(offPlain.waitingItems.map((i) => i.id + ":" + i.testers), ["five:5", "four:0", "newbie:0", "quiet:0"]);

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
    assert.equal(bothBest.bonusText, "");
    eq(bothBest.modes.map((m) => [m.mode, m.testers, m.needsTesters, m.bonusText]), [["on", 30, false, ""], ["off", 20, true, "+15 points"]]);

    const off = Model.buildLabModel(offCommunity, needApi, null, { rtMode: "off" }, NOW);
    assert.equal(off.rtMode, "off");
    assert.equal(off.bonusTip, tipOff);
    assert.equal(off.waitingNote, "not ranked with RT off yet");
    assert.equal(off.waitingSub, "A build ranks with RT off once 25 people have tested it with RT off. Until then, a report with RT off earns 5 bonus points.");
    eq(off.rankedItems.map((i) => i.id + ":" + i.testers + ":" + i.bonusText), ["ranked:50:"]);
    eq(off.waitingItems.map((i) => i.id + ":" + i.testers), ["both:20", "five:5", "four:0", "newbie:0", "quiet:0"]);
    const bothOff = off.waitingItems[0];
    assert.equal(bothOff.qualified, false);
    assert.equal(bothOff.rt, "off");
    assert.equal(bothOff.rtLabel, "RT off");
    assert.equal(bothOff.provisionalScoreText, "33%");
    assert.equal(bothOff.provisionalNote, "provisional · 20/25");
    assert.equal(bothOff.needsTesters, true);
    assert.equal(bothOff.bonusPoints, 15);
    assert.equal(bothOff.bonusText, "+15 points");
    assert.equal(bothOff.bonusTip, tipOff);
    assert.equal(bothOff.needsTestersText, "Needs testers: 20 of 25 with RT off before it ranks in that mode. Until then a report earns 15 points instead of 10.");
    eq(bothOff.modes.map((m) => m.needsTesters), [false, true]);
    assert.ok(off.waitingItems.every((i) => i.bonusTip === tipOff && i.rt === "off"));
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
    eq(byScoreBest.waitingItems.map((i) => i.id), ["five", "four", "newbie", "quiet"]);
    eq(rankOrder(Model.buildLabModel(sortCommunity, needApi, null, { sort: "testers" }, NOW)), ["both#2", "ranked#1"]);
    eq(rankOrder(Model.buildLabModel(sortCommunity, needApi, null, { sort: "fps" }, NOW)), ["both#2", "ranked#1"]);

    assert.ok(!/http:\/\//.test(JSON.stringify(plain(best)) + JSON.stringify(plain(on)) + JSON.stringify(plain(off))));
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

console.log("All PortWatchModel tests passed!");
