import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modelSource = fs
    .readFileSync(path.join(__dirname, "..", "PortWatchModel.js"), "utf8")
    .replace(/^\.pragma library\s*\n/, "");

const context = { Math, Number, String, Array, Object, Date, RegExp, encodeURIComponent, JSON };
vm.createContext(context);
vm.runInContext(modelSource, context);

const Model = context;
const plain = (v) => JSON.parse(JSON.stringify(v));
const eq = (actual, expected) => assert.deepEqual(plain(actual), plain(expected));
const NOW = Date.parse("2026-12-14T16:30:00Z");
const ids = (list) => list.map((i) => i.id);

// Fixture: the research worker's make_fixture.mjs builders (PortWatch Lab rules of 2026-12-14).
const playable = { loads: 1, boots: 1, menu: 1, world: 1, playable: 1 };
const measured = { perf: 0, render: 0, memory: 0, cards: 0 };
const full = (fps) => Object.assign({}, playable, { fps: fps, render: 0.6, vramGb: 12, ramGb: 24 });
const lab = (score, reached) => ({ score: score, reached: reached === undefined ? "playable" : reached, tracks: {}, playable: (reached === undefined ? "playable" : reached) === "playable" });
const mode = (score, testers, extra) => Object.assign({ score: score, testers: testers, lab: lab(score), gta: full(20), need: measured }, extra || {});
const entry = (name, rt, score, testers, modes, extra) => Object.assign({
    name: name, repo: "Org/" + name, effortId: null, status: "testing", testers: testers, rt: rt,
    gta: full(20), need: measured, lab: lab(score), worksShare: 0.9, modes: modes
}, extra || {});
const shortEntry = (name, score, reached, worksShare, extra) => Object.assign({
    name: name, repo: "Org/" + name, effortId: null, status: "testing", testers: 10, rt: "on",
    gta: { loads: 1 }, need: { perf: 5, render: 5, memory: 5, cards: 0 }, lab: lab(score, reached), worksShare: worksShare,
    modes: { on: { score: score, testers: 10, lab: lab(score, reached), gta: { loads: 1 }, need: { perf: 5, render: 5, memory: 5, cards: 0 } } }
}, extra || {});

const builds = {
    "top": entry("top", "off", 70, 300, { off: mode(70, 120), on: mode(60, 90) }),
    "tie-z": entry("tie-z", "off", 55, 60, { off: mode(55, 40) }),
    "tie-a": entry("tie-a", "off", 55, 60, { off: mode(55, 40) }),
    "onbar-wait": entry("onbar-wait", "on", 65, 61, { on: mode(65, 42), off: mode(50, 19) }),
    "short-hi": entry("short-hi", "on", 66.6, 34, { on: mode(66.6, 23), off: { score: 0, testers: 11, lab: lab(0, "groundwork"), gta: {}, need: { perf: 3, render: 1, memory: 2, cards: 0 } } }, { worksShare: 0.99 }),
    "short-mid-a": shortEntry("short-mid-a", 30, "playable", 1),
    "short-mid-b": shortEntry("short-mid-b", 30, "playable", 1),
    "short-mid-c": shortEntry("short-mid-c", 30, "playable", 0.98),
    "step-world": shortEntry("step-world", 9, "world", 0.5),
    "step-loads": shortEntry("step-loads", 9, "loads", 0.5),
    "step-null": shortEntry("step-null", 9, null, 0.5),
    "step-complete": shortEntry("step-complete", 9, "complete", 0.5),
    "ws-null": shortEntry("ws-null", 3, "groundwork", null),
    "ws-zero": shortEntry("ws-zero", 3, "groundwork", 0),
    "nolab": { name: "nolab", repo: "Org/nolab", effortId: null, status: "testing", siteScore: null, testers: 0, reports: 0 },
    "community-only": entry("community-only", "off", 40, 30, { off: mode(40, 30) }),
    "retired-a": entry("retired-a", "off", 75, 200, { off: mode(75, 150) }, { status: "retired" }),
    "retired-b": shortEntry("retired-b", 27, "world", 0.7, { status: "retired" }),
    "held": entry("held", "off", 99, 300, { off: mode(99, 300) }, { status: "held" }),
    "nuked-ret": entry("nuked-ret", "off", 61.5, 874, { off: mode(61.5, 500) }, { status: "retired" }),
    "nuked-open": entry("nuked-open", "off", 80, 100, { off: mode(80, 100) }),
    "whiplash-nvidia": entry("whiplash-nvidia", "on", 58, 44, {
        on: mode(58, 20), off: mode(50, 24)
    }, { repo: null }),
    "cnf": entry("cnf", "off", 90.5, 1516, { off: mode(90.5, 30), on: mode(86.8, 400) }, { name: "LarpCity", repo: "larpcity/larp" })
};

const api = {
    endorsementsNeeded: 5,
    builds: [
        ["top", "testing", 300, 100], ["tie-z", "testing", 60, 101], ["tie-a", "testing", 60, 102],
        ["onbar-wait", "testing", 61, 103], ["short-hi", "testing", 34, 104],
        ["short-mid-a", "testing", 35, 300], ["short-mid-b", "testing", 22, 400], ["short-mid-c", "testing", 50, 500],
        ["step-world", "testing", 1, 1], ["step-loads", "testing", 1, 1], ["step-null", "testing", 4, 1], ["step-complete", "testing", 5, 1],
        ["ws-null", "testing", 10, 10], ["ws-zero", "testing", 10, 20],
        ["nolab", "testing", 0, 999], ["fresh", "testing", 2, 1000],
        ["retired-a", "retired", 200, 50], ["retired-b", "retired", 40, 60], ["held", "held", 300, 70],
        ["nuked-ret", "retired", 874, 40], ["nuked-open", "testing", 100, 41],
        ["whiplash-nvidia", "testing", 44, 42], ["cnf", "testing", 1516, 43]
    ].map(([id, status, testers, created]) => ({
        id: id, name: id === "cnf" ? "LarpCity" : id, repo: id === "whiplash-nvidia" ? null : (id === "cnf" ? "larpcity/larp" : "Org/" + id),
        source: "", effort_id: null, status: status, created_at: created, testing_at: created,
        endorsements: 5, endorse_points: 5, testers: testers
    })).concat([
        { id: "nom-a", name: "NomA", repo: "Org/a", source: "", effort_id: null, status: "nominated", created_at: 10, testing_at: null, endorsements: 2, endorse_points: 4, testers: 0 },
        { id: "nom-b", name: "NomB", repo: "Org/b", source: "", effort_id: null, status: "nominated", created_at: 20, testing_at: null, endorsements: 3, endorse_points: null, testers: 0 },
        { id: "nom-c", name: "NomC", repo: "Org/c", source: "", effort_id: null, status: "nominated", created_at: 30, testing_at: null, endorsements: 2, endorse_points: 4, testers: 0 }
    ])
};

const tracker = {
    updated: "2026-12-14T15:17:00Z",
    efforts: [],
    nukedBuilds: [
        { lab: "nuked-ret", name: "Nuked Retired", repo: "Org/nuked-ret", at: "2026-12-01", cause: "dmca", last: { score: 60.6, rt: "off", testers: 782 } },
        { lab: "nuked-open", name: "Nuked Open", repo: "Org/nuked-open", at: "2026-12-01", cause: "dmca" },
        { lab: null, effort: "x", name: "No lab id", at: "2026-11-27", cause: "tos" }
    ]
};

const community = { updated: "2026-12-14T16:22:10Z", note: "", reference: "RTX 4070 / Ryzen 7 7700X", totals: { testers: 5212, reports: 9572 }, builds: builds };
const fx = { community, api, tracker };
const NEEDS = ["short-hi", "whiplash-nvidia", "short-mid-a", "short-mid-b", "short-mid-c",
    "step-world", "step-loads", "step-complete", "step-null", "ws-zero", "ws-null", "fresh", "nolab"];

// M1. Needs testers: promise order with every tie-break, the same in every RT mode, API-only builds in the same sort
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    eq(ids(lab.needsItems), NEEDS);
    for (const m of ["on", "off"])
        eq(ids(Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: m }, NOW).needsItems), ids(lab.needsItems));
    assert.ok(!lab.needsItems.some((i) => ["community-only", "held", "retired-a", "nuked-ret"].indexOf(i.id) !== -1));
    assert.equal(lab.needsItems.find((i) => i.id === "fresh").apiOnly, true);
    assert.equal(lab.tabsFromApi, true);
    assert.equal(lab.needsTitle, "Needs testers");
    assert.equal(lab.needsEmptyText, "Every open build has its testers.");
    assert.ok(lab.needsSub.startsWith("Not on the bar yet: under 25 testers in both RT modes"));
    assert.ok(!("waitingItems" in lab) && !("waitingTitle" in lab));

    const reversed = Object.assign({}, fx.api, { builds: fx.api.builds.slice().reverse() });
    eq(ids(Model.buildLabModel(fx.community, reversed, fx.tracker, {}, NOW).needsItems), NEEDS);

    const noApi = Model.buildLabModel(fx.community, null, fx.tracker, {}, NOW);
    assert.equal(noApi.tabsFromApi, false);
    eq(ids(noApi.needsItems), ["short-hi", "whiplash-nvidia", "short-mid-a", "short-mid-b", "short-mid-c",
        "step-world", "step-loads", "step-null", "step-complete", "ws-null", "ws-zero", "nolab"]);
    eq(ids(noApi.nominatedItems), []);
    eq(ids(noApi.retiredItems), ["retired-a", "nuked-ret", "retired-b"]);
    eq(ids(Model.buildLabModel(fx.community, { builds: "x" }, fx.tracker, {}, NOW).needsItems), ids(noApi.needsItems));
}

// M2. LarpCity known-issue notice (whole build)
{
    eq(plain(Model.labNotice("cnf")), { mode: "", text: "Known issue: LarpCity keeps crashing on some PCs and needs a manual fix. Apply it before you test." });
    assert.equal(Model.labNoticeMode("cnf"), "");
    assert.equal(Model.labNotice("__proto__"), null);
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    const cnf = lab.rankedItems.find((i) => i.id === "cnf");
    assert.equal(cnf.notice, true);
    assert.equal(cnf.noticeMode, "");
    assert.equal(cnf.points, 17);
    assert.equal(cnf.name, "LarpCity");
}

// M3. Linux-only builds
{
    eq(Model.labRunsOn({}, "slaktarnvi").map((c) => c.name + (c.only ? "!" : "")), ["Linux!"]);
    eq(Model.labRunsOn({}, "victorynvidialinux").map((c) => c.name + (c.only ? "!" : "")), ["Linux!"]);
    eq(Model.labRunsOn({}, "linux-nvidia-vi").map((c) => c.name + (c.assumed ? "?" : "")), ["Windows?"]);
}

// M4. Intel "claimed" runs-on chips
{
    const c = Model.labRunsOn({ rt: "off", byVendor: { AMD: { reports: 9, fps: 20 } } }, "larp-amd");
    eq(c.map((x) => [x.name, x.kind, x.works, x.claimed === true, x.assumed === true]),
        [["Windows", "os", true, false, true], ["AMD", "gpu", true, false, false], ["Intel", "gpu", true, true, false]]);
    assert.equal(c[2].tip, "Its own README says it runs on Intel cards. Fewer than 5 reports from Intel cards yet to check it. Not enough reports from NVIDIA cards yet.");
    assert.equal(c[2].detailLabel, "Intel · claimed");
    assert.equal(c[2].poor, false);
    assert.equal(c[2].fps, null);
    const measuredIntel = Model.labRunsOn({ rt: "off", byVendor: { AMD: { reports: 9, fps: 20 }, Intel: { reports: 6, fps: 4 } } }, "larp-amd");
    eq(measuredIntel.filter((x) => x.kind === "gpu").map((x) => x.name + (x.claimed ? "~" : "") + (x.works ? "" : "✗")), ["AMD", "Intel✗"]);
    assert.ok(!Model.labRunsOn({ rt: "off", byVendor: { AMD: { reports: 9, fps: 20 } } }, "vodka").some((x) => x.name === "Intel"));
    assert.ok(!Model.labRunsOn({}, "__proto__").some((x) => x.claimed));
    eq(Model.labRunsOn(null, "clancy-larp").map((x) => x.name + (x.claimed ? "~" : "")), ["Windows", "Intel~"]);
    eq(Object.keys(Model.LAB_GPU_CLAIMS).sort(), ["clancy-larp", "larp-amd", "larp-amd-rdna1", "leila", "linkoarts-build", "longroad",
        "port-live", "projectmattia", "victory-intel", "victory-lite"]);
}

// S1. Retired list: promise order, no Report, no meters, no points
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    eq(ids(lab.retiredItems), ["retired-a", "nuked-ret", "retired-b"]);
    assert.ok(lab.retiredItems.every((i) => i.canReport === false && i.pointsText === "" && i.meters.length === 0));
    assert.ok(lab.retiredItems.every((i) => i.retired === true && i.reportUrl === "" && i.toGoChipText === "" && i.statusShort === "Retired"));
    assert.ok(!lab.rankedItems.some((i) => i.retired));
    const ra = lab.retiredItems[0];
    assert.equal(ra.statsUrl, "https://portwatch-vi.xyz/lab/#stats/retired-a");
    assert.equal(ra.fpsUrl, "https://portwatch-vi.xyz/fps/#build=retired-a&rt=off");
    assert.equal(ra.scoreSoFarText, "75%");
    assert.equal(ra.scoreSoFarRtLabel, "RT off");
    assert.equal(ra.hasScore, false);
    assert.equal(ra.statusLine, "Retired: far behind the others and no longer open for reports. Its reports still count.");
    assert.ok(ra.modes.every((m) => m.pointsText === "" && m.toGoText === ""));
    assert.equal(lab.retiredTitle, "Retired");
    assert.equal(lab.retiredEmptyText, "No retired builds.");
    for (const m of ["on", "off"])
        eq(ids(Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: m }, NOW).retiredItems), ids(lab.retiredItems));
}

// S2. No Nuked list; nuked builds stay out of the race and the bar
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    assert.ok(!lab.rankedItems.some((i) => i.id === "nuked-open" || i.id === "nuked-ret"));
    assert.equal(Model.buildDashboardModel(fx.tracker, fx.community, fx.api, {}, NOW).barLeader.id, "cnf");
    assert.ok(lab.retiredItems.some((i) => i.id === "nuked-ret"));
    assert.ok(!("nukedItems" in lab) && !("nukedTitle" in lab));
    assert.equal(typeof Model.labNukedItems, "undefined");
}

// S3. Per-mode "to go" on every open card, with the labNextMode guard
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    const ob = lab.rankedItems.find((i) => i.id === "onbar-wait");
    eq(ob.meters.map((m) => [m.mode, m.enough, m.isNext, m.toGoText]), [["on", true, false, ""], ["off", false, true, "6 to go"]]);
    assert.equal(ob.toGoChipText, "RT off: 6 to go");
    assert.equal(ob.toGoChipTip, "6 more reports with RT off and its RT off score counts in the race");
    assert.equal(ob.meters[0].tip, "RT on: 42 testers, its score counts on the bar.");
    assert.equal(ob.meters[1].toGoTip, "At least 6 more reports with RT off and its RT off score counts in the race.");
    assert.equal(ob.nextMode, "off");
    assert.equal(Model.labNextMode(fx.community.builds["onbar-wait"], "onbar-wait", ["on", "off"]), "off");
    eq(ob.modes.map((m) => [m.mode, m.isNext, m.toGoText, m.toGoLabel]), [["on", false, "", "In the race"], ["off", true, "6 to go", "In the race"]]);
    assert.equal(lab.rankedItems.find((i) => i.id === "top").meters.length, 0);
    assert.equal(lab.rankedItems.find((i) => i.id === "top").toGoChipText, "");
    const sh = lab.needsItems.find((i) => i.id === "short-hi");
    assert.equal(sh.toGoChipText, "RT on: 2 to go");
    assert.equal(sh.toGoChipTip, "2 more reports with RT on and the build goes on the bar");
    eq(sh.modes.map((m) => m.toGoLabel), ["On the bar", "On the bar"]);
    const wn = lab.needsItems.find((i) => i.id === "whiplash-nvidia");
    assert.equal(wn.toGoChipText, "RT on: 5 to go");
    eq(wn.meters.map((m) => [m.mode, m.isNext, m.noticed, m.countText]), [["on", true, false, "20/25"], ["off", false, true, "24/25"]]);
    assert.equal(lab.needsItems.find((i) => i.id === "fresh").toGoChipText, "");
    eq(lab.needsItems.find((i) => i.id === "fresh").meters.map((m) => m.countText), ["0/25", "0/25"]);
    assert.equal(lab.needsItems.find((i) => i.id === "step-world").toGoChipText, "RT on: 15 to go");
    for (const m of ["on", "off"]) {
        const filtered = Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: m }, NOW);
        const it = filtered.rankedItems.find((i) => i.id === "onbar-wait");
        if (it)
            assert.equal(it.toGoChipText, "RT off: 6 to go");
    }
}

// S4. Off-GitHub code hosts: positive allowlist, host label, team builds need an empty repo
{
    const L = (r) => plain(Model.labRepoLink(r));
    eq(L("Org/name"), { url: "https://github.com/Org/name", label: "Org/name", hostLabel: "GitHub", isGitHub: true });
    eq(L("codefloe.com/TrustNo1/Darner"), { url: "https://codefloe.com/TrustNo1/Darner", label: "codefloe.com/TrustNo1/Darner", hostLabel: "Codefloe", isGitHub: false });
    eq(L("codeberg.org/a/b").hostLabel, "Codeberg");
    eq(L("gitlab.com/a/b").hostLabel, "GitLab");
    for (const bad of ["git.larpcity.xyz/larpcity/larp", "git.gtahub.st/github/codefloe.com--TrustNo1--Darner", "codefloe.com/a/b/releases",
        "codefloe.com/../x", "codefloe.com/a/..", "codefloe.com/./b", "https://codefloe.com/a/b", "codefloe.com:443/a/b", "codefloe.com.evil.example/a/b",
        "evilcodefloe.com/a/b", "CODEFLOE.COM/a/b", "constructor/a/b", "__proto__/a/b", "codefloe.com/a b/c", "", null, undefined, 7])
        assert.equal(L(bad).url, "", "no link for " + bad);
    assert.equal(L("codefloe.com/a").url, "", "GitHub owners cannot contain dots");
    eq(plain(Model.REPO_HOSTS), { "codeberg.org": "Codeberg", "gitlab.com": "GitLab", "codefloe.com": "Codefloe" });
    assert.equal(typeof Model.LAB_CODE_HOSTS, "undefined");
    assert.equal(L("codefloe.com/.../b").url, "");
    eq(L("gitlab.com/o/n"), { url: "https://gitlab.com/o/n", label: "gitlab.com/o/n", hostLabel: Model.repoLinkLabel("gitlab.com/o/n"), isGitHub: false });

    const item = Model.buildLabModel({ builds: { d: { name: "D", repo: "codefloe.com/T/D", status: "testing", testers: 0 } } }, null, null, {}, NOW);
    const d = item.needsItems.find((i) => i.id === "d");
    assert.equal(d.openUrl, "https://codefloe.com/T/D");
    assert.equal(d.isTeamBuild, false);
    assert.equal(d.codeHostLabel, "Codefloe");
    assert.equal(d.repo, "codefloe.com/T/D");
    assert.equal(d.isGitHubLink, false);
    const x = Model.buildLabModel({ builds: { x: { name: "X", repo: "git.larpcity.xyz/a/b", status: "testing", testers: 0 } } }, null, null, {}, NOW).needsItems[0];
    assert.equal(x.openUrl, "");
    assert.equal(x.isTeamBuild, false);
    assert.equal(x.displayRepo, "Code hosted off GitHub · not linked");
    assert.equal(x.repo, "");
    assert.equal(x.offGitHub, true);
    assert.ok(!JSON.stringify(plain(x)).includes("larpcity.xyz"));

    const team = Model.buildLabModel({ builds: { t: { name: "T", repo: null, status: "testing", testers: 0 } } }, null, null, {}, NOW).needsItems[0];
    assert.equal(team.isTeamBuild, true);
    assert.equal(team.isPrivate, true);
    assert.equal(team.displayRepo, "No public code");

    const nomApi = { builds: [
        { id: "n1", name: "N1", repo: "gitlab.com/o/n", status: "nominated", endorse_points: 1 },
        { id: "n2", name: "N2", repo: "git.gtahub.st/o/n", status: "nominated", endorse_points: 1 }
    ] };
    const noms = Model.buildLabModel(fx.community, nomApi, null, {}, NOW).nominatedItems;
    eq(noms.map((n) => [n.id, n.openUrl, n.codeHostLabel, n.displayRepo]), [
        ["n1", "https://gitlab.com/o/n", "GitLab", "gitlab.com/o/n"],
        ["n2", "", "", "Code hosted off GitHub · not linked"]
    ]);

    const hosted = JSON.parse(JSON.stringify(fx.community));
    hosted.builds.cnf.repo = "codeberg.org/larpcity/larp";
    const bar = Model.buildDashboardModel(fx.tracker, hosted, null, {}, NOW).barLeader;
    eq([bar.id, bar.openUrl, bar.codeHostLabel, bar.isGitHubLink], ["cnf", "https://codeberg.org/larpcity/larp", "Codeberg", false]);
}

// S5. No Top-3 average
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    assert.ok(!("top3AvgText" in lab.headline) && !("top3Text" in lab.headline) && !("top3Average" in lab.headline));
    assert.ok(!("top3AvgText" in Model.buildLabModel(null, null, null, {}, NOW).headline));
    eq([lab.headline.leader.id, lab.headline.scoreText, lab.headline.furthestLabel, lab.headline.rankedCount, lab.headline.answer],
        ["cnf", "90.5%", "Playable", 6, "Mostly"]);
}

// S6. Race order: score, testers, then community.json key order (no name tie-break)
{
    eq(ids(Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW).rankedItems), ["cnf", "top", "onbar-wait", "tie-z", "tie-a", "community-only"]);
    eq(ids(Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: "on" }, NOW).rankedItems), ["cnf", "onbar-wait", "top"]);
    eq(ids(Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: "off" }, NOW).rankedItems), ["cnf", "top", "tie-z", "tie-a", "community-only"]);
    const swapped = { builds: { "tie-a": builds["tie-a"], "tie-z": builds["tie-z"] } };
    eq(ids(Model.buildLabModel(swapped, null, null, {}, NOW).rankedItems), ["tie-a", "tie-z"]);
    const both = { builds: { b: entry("b", "on", 50, 60, { on: mode(50, 30), off: mode(50, 30) }) } };
    assert.equal(Model.buildLabModel(both, null, null, {}, NOW).rankedItems[0].rt, "on");
}

// S7. Score so far on Needs rows, with its RT tag
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    const sh = lab.needsItems.find((i) => i.id === "short-hi");
    eq([sh.hasScore, sh.scoreText, sh.scoreSoFar, sh.scoreSoFarText, sh.scoreSoFarRt, sh.scoreSoFarRtLabel], [false, "—", 66.6, "66.6%", "on", "RT on"]);
    assert.ok(sh.scoreSoFarTip.startsWith("Lab score 66.6%, from RT on reports."));
    const nolab = lab.needsItems.find((i) => i.id === "nolab");
    eq([nolab.scoreSoFar, nolab.scoreSoFarText, nolab.scoreSoFarRt], [null, "—", ""]);
    assert.equal(nolab.scoreSoFarTip, "No score yet: scores are worked out about every 15 minutes.");
    assert.equal(nolab.fpsUrl, "https://portwatch-vi.xyz/fps/#build=nolab");
    const fresh = lab.needsItems.find((i) => i.id === "fresh");
    eq([fresh.statusLine, fresh.liveTesters, fresh.points], ["Not scored yet · 2 testers so far · scored about every 15 minutes", 2, 20]);
}

// S8. The points pill is the better-paying mode, skipping a noticed one
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    eq(["top", "cnf", "onbar-wait"].map((id) => lab.rankedItems.find((i) => i.id === id).points), [6, 17, 20]);
    assert.equal(lab.rankedItems.find((i) => i.id === "onbar-wait").pointsMode, "off");
    assert.equal(lab.needsItems.find((i) => i.id === "whiplash-nvidia").points, 20);
    assert.equal(lab.needsItems.find((i) => i.id === "whiplash-nvidia").pointsMode, "on");
    assert.equal(lab.rankedItems.find((i) => i.id === "top").pointsTip,
        "A report now earns 4 points with RT off and 6 with RT on, plus 10 with a 4K screenshot. Builds with fewer testers pay more: 20 points under 25 testers in the RT mode you test, 5 at 100, never under 2.");
    assert.ok(lab.needsItems.find((i) => i.id === "short-hi").pointsTip.startsWith("A report here earns 20 points"));
    assert.equal(lab.needsItems.find((i) => i.id === "short-hi").pointsHot, true);
    assert.equal(lab.rankedItems.find((i) => i.id === "top").pointsHot, false);
    const on = Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: "on" }, NOW);
    assert.equal(on.rankedItems.find((i) => i.id === "onbar-wait").points, 20);
}

// S9. Nominations: no nuked filter, endorsement points, newest, then API order
{
    eq(Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW).nominatedItems.map((i) => i.id + ":" + i.endorsePoints), ["nom-c:4", "nom-a:4", "nom-b:3"]);
    const twins = { builds: [
        { id: "y", name: "Same", status: "nominated", endorse_points: 2, created_at: 5 },
        { id: "x", name: "Same", status: "nominated", endorse_points: 2, created_at: 5 },
        { id: "nuked-open", name: "Nuked", status: "nominated", endorse_points: 1, created_at: 5 }
    ] };
    eq(ids(Model.buildLabModel(fx.community, twins, fx.tracker, {}, NOW).nominatedItems), ["y", "x", "nuked-open"]);
}

// Open builds only: team builds, byEffortId and byRepo
{
    const extra = JSON.parse(JSON.stringify(fx.community));
    extra.builds["whiplash-amd"] = Object.assign(shortEntry("whiplash-amd", 30, "playable", 0.8), { repo: null, status: "retired" });
    extra.builds["top"].effortId = "top-effort";
    extra.builds["retired-a"].effortId = "retired-effort";
    extra.builds["nolab"].effortId = "nolab-effort";
    const xApi = JSON.parse(JSON.stringify(fx.api));
    xApi.builds.push({ id: "whiplash-amd", name: "whiplash-amd", repo: null, source: "Shared in a server", status: "retired", testers: 30 });
    const lab = Model.buildLabModel(extra, xApi, fx.tracker, {}, NOW);
    eq(ids(lab.teamBuildItems), ["whiplash-nvidia"]);
    assert.ok(lab.retiredItems.some((i) => i.id === "whiplash-amd" && i.isTeamBuild));
    eq(Object.keys(lab.byEffortId).sort(), ["nolab-effort", "top-effort"]);
    eq(plain(lab.byEffortId["top-effort"]), { id: "top", name: "top", score: 70, scoreText: "70%", rt: "off", rtLabel: "RT off", testers: 120, qualified: true, scoreSoFarText: "70%" });
    eq(plain(lab.byEffortId["nolab-effort"]), { id: "nolab", name: "nolab", score: null, scoreText: "", rt: "", rtLabel: "", testers: 0, qualified: false, scoreSoFarText: "—" });
    const keys = Object.keys(lab.byRepo);
    assert.ok(keys.every((k) => k === k.toLowerCase()));
    eq(plain(lab.byRepo["larpcity/larp"]), { id: "cnf", name: "LarpCity", score: 90.5, scoreText: "90.5%", rt: "off", rtLabel: "RT off", testers: 30, qualified: true, scoreSoFarText: "90.5%" });
    assert.equal(lab.byRepo["org/onbar-wait"].id, "onbar-wait");
    assert.equal(lab.byRepo["org/short-hi"].qualified, false);
    assert.equal(lab.byRepo["org/fresh"].id, "fresh");
    for (const gone of ["org/retired-a", "org/retired-b", "org/nuked-ret", "org/nuked-open", "org/held", "org/a"])
        assert.ok(!(gone in lab.byRepo), gone);
    assert.equal(keys.length, ids(lab.bestRankedItems).length + lab.needsItems.filter((i) => i.isGitHubLink).length);
    const activity = Model.buildActivityModel(fx.tracker, lab, NOW);
    eq(activity.teamBuilds.map((b) => b.id), ["whiplash-nvidia"]);
}

// Detail view hooks: Estimate FPS link, best-mode fallback list, findable lists
{
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    assert.equal(lab.rankedItems.find((i) => i.id === "cnf").fpsUrl, "https://portwatch-vi.xyz/fps/#build=cnf&rt=off");
    assert.equal(lab.rankedItems.find((i) => i.id === "onbar-wait").fpsUrl, "https://portwatch-vi.xyz/fps/#build=onbar-wait&rt=on");
    assert.equal(lab.needsItems.find((i) => i.id === "whiplash-nvidia").fpsUrl, "https://portwatch-vi.xyz/fps/#build=whiplash-nvidia&rt=on");
    const odd = Model.buildLabModel({ builds: { "a b/c": { name: "Odd", testers: 30, rt: "on", lab: { score: 10 }, gta: {} } } }, null, null, {}, NOW);
    assert.equal(odd.rankedItems[0].fpsUrl, "https://portwatch-vi.xyz/fps/#build=a%20b%2Fc&rt=on");
    const on = Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: "on" }, NOW);
    eq(ids(on.bestRankedItems), ["cnf", "top", "onbar-wait", "tie-z", "tie-a", "community-only"]);
    assert.ok(!on.rankedItems.some((i) => i.id === "tie-z"));
    const all = JSON.stringify(plain(lab));
    assert.ok(!/http:\/\//.test(all));
    assert.ok(!/magnet:/.test(all));
    for (const i of lab.rankedItems.concat(lab.needsItems, lab.retiredItems))
        for (const u of [i.openUrl, i.statsUrl, i.reportUrl, i.fpsUrl])
            assert.ok(u === "" || u.startsWith("https://"), u);
}

// Community cache: testing and retired builds, known fields only, same Lab model
{
    const raw = JSON.parse(JSON.stringify(fx.community).replace("\"builds\":{", "\"builds\":{\"__proto__\":{\"name\":\"proto\",\"status\":\"testing\"},"));
    assert.ok(Object.keys(raw.builds).includes("__proto__"));
    raw.builds.top.unknownField = { big: "x".repeat(100) };
    raw.builds.top.modes.off.extra = [1, 2, 3];
    raw.builds.junk = "nope";
    raw.extraTop = 1;
    const c = Model.labCommunityCache(raw);
    eq(Object.keys(c).sort(), ["builds", "note", "reference", "totals", "updated"]);
    assert.ok(!("held" in c.builds) && !("junk" in c.builds));
    assert.ok("retired-a" in c.builds && "nuked-ret" in c.builds && "top" in c.builds);
    assert.ok(!("unknownField" in c.builds.top) && !("extra" in c.builds.top.modes.off));
    assert.equal(Object.keys(c.builds).length, Object.keys(fx.community.builds).length - 1);
    assert.ok(JSON.stringify(c).length < JSON.stringify(raw).length);
    for (const m of ["", "on", "off"]) {
        const a = Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: m }, NOW);
        const b = Model.buildLabModel(c, fx.api, fx.tracker, { rtMode: m }, NOW);
        eq(b.rankedItems, a.rankedItems);
        eq(b.needsItems, a.needsItems);
        eq(b.retiredItems, a.retiredItems);
        eq(Model.buildLabModel(c, null, fx.tracker, { rtMode: m }, NOW).needsItems, Model.buildLabModel(fx.community, null, fx.tracker, { rtMode: m }, NOW).needsItems.filter((i) => i.id !== "held"));
    }
    eq(plain(Model.labCommunityFromCache(JSON.stringify(c))), plain(c));
    eq(plain(Model.labCommunityFromCache(c)), plain(c));
    for (const bad of [null, undefined, "", "{", "[]", 5, [], {}, { builds: [] }, { builds: "x" }])
        assert.equal(Model.labCommunityFromCache(bad), null, JSON.stringify(bad));
    assert.equal(Model.isLabCommunity({ builds: {} }), true);
}

// Repos-tab Lab badges: effort id, then the ids it absorbed when deduped, then its GitHub repo (byRepo)
{
    const t = {
        updated: "2026-12-14T15:17:00Z",
        efforts: [
            { id: "by-id", name: "By id", repo: "Other/thing", tier: "tracked", gta: playable },
            { id: "kept", name: "Kept", repo: "Dup/Repo", tier: "tracked", gta: playable, assessedAt: "2026-12-11T00:00:00Z" },
            { id: "dropped", name: "Dropped", repo: "Dup/Repo", tier: "tracked", gta: playable, assessedAt: "2026-12-01T00:00:00Z" },
            { id: "by-repo", name: "By repo", repo: "ORG/Top", tier: "tracked", gta: playable },
            { id: "needs-repo", name: "Needs", repo: "org/short-hi", tier: "tracked", gta: playable },
            { id: "retired-repo", name: "Retired", repo: "Org/retired-a", tier: "tracked", gta: playable },
            { id: "hosted", name: "Hosted", repo: "codeberg.org/Org/top", tier: "tracked", gta: playable },
            { id: "none", name: "None", repo: null, tier: "tracked", gta: playable }
        ]
    };
    const c = JSON.parse(JSON.stringify(fx.community));
    c.builds["onbar-wait"].effortId = "by-id";
    c.builds["tie-z"].effortId = "dropped";
    const d = Model.buildDashboardModel(t, c, fx.api, {}, NOW);
    const by = (id) => d.tracker.items.find((e) => e.id === id);
    eq(plain(d.tracker.aliases), { dropped: "kept" });
    eq(["by-id", "kept", "by-repo", "needs-repo", "retired-repo", "hosted", "none"].map((id) => by(id).labBuildId),
        ["onbar-wait", "tie-z", "top", "short-hi", "", "", ""]);
    eq([by("by-repo").labBadgeText, by("by-repo").labDetailText], ["Lab 70%", "Community Lab score: 70% • RT off • 120 testers"]);
    eq([by("needs-repo").labBadgeText, by("needs-repo").labDetailText], ["Lab · needs testers", "PortWatch Lab: needs testers • 66.6% so far • RT on • 34 testers"]);
    eq([by("none").labBadgeText, by("none").labDetailText], ["", ""]);
    assert.equal(Model.labLinkForRepo(d.lab.byRepo, "org/TOP").id, "top");
    for (const bad of ["codeberg.org/org/top", "org.x/top", "constructor", "", null])
        assert.equal(Model.labLinkForRepo(d.lab.byRepo, bad), null, String(bad));
    assert.equal(Model.labLinkForRepo(null, "org/top"), null);
}

// Lab details: "Mods that work here" from settled works verdicts, never on retired builds
{
    const mods = { worksIndex: { cnf: ["A", "B", "C", "D", "E"], top: ["Solo"], "retired-a": ["X"], empty: [] } };
    const lab = Model.buildLabModel(fx.community, fx.api, fx.tracker, {}, NOW);
    const item = (id) => lab.rankedItems.concat(lab.needsItems, lab.retiredItems).find((i) => i.id === id);
    assert.equal(Model.labModsText(mods, item("cnf")), "Mods that work here: 5 · A, B, C and 2 more");
    assert.equal(Model.labModsText(mods, item("top")), "Mods that work here: 1 · Solo");
    assert.equal(Model.labModsText(mods, item("retired-a")), "");
    assert.equal(Model.labModsText(mods, item("onbar-wait")), "");
    assert.equal(Model.labModsText(mods, { id: "empty" }), "");
    assert.equal(Model.labModsText(null, item("cnf")), "");
    assert.equal(Model.labModsText(mods, null), "");
    assert.equal(Model.labModsText({ worksIndex: { cnf: ["A", "B", "C"] } }, item("cnf")), "Mods that work here: 3 · A, B, C");
}

// Lab review fixes: retired wins over API-only, API-retired builds are closed everywhere, "1 tester", odd ids
{
    const xApi = JSON.parse(JSON.stringify(fx.api));
    xApi.builds.push({ id: "r-only", name: "Retired first", repo: "Org/r-only", source: "", effort_id: null, status: "retired", created_at: 5, testing_at: 5, endorsements: 5, endorse_points: 5, testers: 3 });
    xApi.builds.find((b) => b.id === "top").status = "retired";
    const lab = Model.buildLabModel(fx.community, xApi, fx.tracker, {}, NOW);

    const ro = lab.retiredItems.find((i) => i.id === "r-only");
    eq([ro.apiOnly, ro.retired, ro.statusShort, ro.statusLine, ro.canReport, ro.reportUrl, ro.pointsText, ro.meters.length, ro.toGoChipText],
        [true, true, "Retired", "Retired: far behind the others and no longer open for reports. Its reports still count.", false, "", "", 0, ""]);
    assert.equal(ro.statsUrl, "https://portwatch-vi.xyz/lab/#stats/r-only");

    const rankedTop = lab.rankedItems.find((i) => i.id === "top");
    const retiredTop = lab.retiredItems.find((i) => i.id === "top");
    eq(ids(lab.rankedItems), ["cnf", "top", "onbar-wait", "tie-z", "tie-a", "community-only"]);
    eq([rankedTop.tab, rankedTop.retired, rankedTop.canReport, rankedTop.reportUrl, rankedTop.points, rankedTop.pointsText, rankedTop.toGoChipText, rankedTop.meters.length],
        ["ranked", true, false, "", 0, "", "", 0]);
    assert.ok(rankedTop.modes.every((m) => m.pointsText === "" && m.toGoText === ""));
    assert.equal(rankedTop.hasScore, true);
    eq([retiredTop.tab, retiredTop.canReport], ["retired", false]);
    assert.ok(!("org/top" in lab.byRepo));
    assert.equal(Model.findLabItem(lab, "top", "ranked"), rankedTop);
    assert.equal(Model.findLabItem(lab, "top", "retired"), retiredTop);
    assert.equal(Model.findLabItem(lab, "top", ""), retiredTop);
    assert.equal(Model.findLabItem(lab, "top"), retiredTop);
    assert.equal(Model.findLabItem(lab, "short-hi", "retired").tab, "needs");
    assert.equal(Model.findLabItem(lab, "cnf", "needs").tab, "ranked");
    assert.equal(Model.findLabItem(lab, "nope", ""), null);
    assert.equal(Model.findLabItem(null, "top", ""), null);
    const on = Model.buildLabModel(fx.community, fx.api, fx.tracker, { rtMode: "on" }, NOW);
    assert.equal(Model.findLabItem(on, "tie-z", "ranked").id, "tie-z");
    assert.equal(Model.labModsText({ worksIndex: { top: ["A"] } }, rankedTop), "");

    const one = Model.buildLabModel({ builds: { solo: Object.assign(shortEntry("solo", 12, "loads", 0.5), { status: "retired", testers: 1 }) } }, null, null, {}, NOW);
    eq([one.retiredItems[0].testers, one.retiredItems[0].testersText], [1, "1 tester"]);

    const odd = Model.buildLabModel({ builds: {
        ctor: Object.assign(entry("ctor", "off", 50, 60, { off: mode(50, 40) }), { effortId: "constructor", siteScore: null }),
        proto: Object.assign(entry("proto", "off", 49, 60, { off: mode(49, 40) }), { effortId: "__proto__", siteScore: null })
    } }, null, { efforts: JSON.parse("[{\"id\":\"__proto__\",\"name\":\"Proto effort\",\"repo\":\"P/p\",\"gta\":{\"loads\":1}}]") }, {}, NOW);
    const ctor = odd.rankedItems.find((i) => i.id === "ctor");
    const proto = odd.rankedItems.find((i) => i.id === "proto");
    eq([ctor.effortName, ctor.siteScore, ctor.siteScoreText], ["", null, ""]);
    eq([proto.effortName, proto.siteScoreText], ["Proto effort", "10%"]);
    eq(Object.keys(odd.byEffortId).sort(), ["__proto__", "constructor"]);

    const protoBuilds = JSON.parse("{\"builds\":{\"__proto__\":{\"name\":\"Proto\",\"status\":\"testing\",\"testers\":60,\"rt\":\"off\",\"lab\":{\"score\":95,\"reached\":\"playable\",\"playable\":true,\"tracks\":{}},\"gta\":{\"loads\":1,\"boots\":1,\"menu\":1,\"world\":1,\"playable\":1,\"fps\":20,\"render\":0.6,\"vramGb\":12,\"ramGb\":24},\"need\":{\"perf\":0,\"render\":0,\"memory\":0}},\"x\":{\"name\":\"X\",\"status\":\"testing\",\"testers\":60,\"rt\":\"off\",\"lab\":{\"score\":50,\"reached\":\"playable\",\"playable\":true,\"tracks\":{}},\"gta\":{\"loads\":1,\"boots\":1,\"menu\":1,\"world\":1,\"playable\":1,\"fps\":20,\"render\":0.6,\"vramGb\":12,\"ramGb\":24},\"need\":{\"perf\":0,\"render\":0,\"memory\":0}}}}");
    eq(ids(Model.buildLabModel(protoBuilds, null, null, {}, NOW).rankedItems), ["__proto__", "x"]);
    const nukedProto = { nukedBuilds: JSON.parse("[{\"lab\":\"__proto__\",\"name\":\"Proto\"},{\"lab\":\"constructor\",\"name\":\"C\"}]") };
    eq(Object.keys(Model.labNukedLabIds(nukedProto)).sort(), ["__proto__", "constructor"]);
    eq(ids(Model.buildLabModel(protoBuilds, null, nukedProto, {}, NOW).rankedItems), ["x"]);
    assert.equal(Model.buildDashboardModel(nukedProto, protoBuilds, null, {}, NOW).barLeader.id, "x");
}
