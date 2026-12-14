import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modelSource = fs
    .readFileSync(path.join(__dirname, "..", "PortWatchModel.js"), "utf8")
    .replace(/^\.pragma library\s*\n/, "");

const context = { Math, Number, String, Array, Object, Date, RegExp, encodeURIComponent };
vm.createContext(context);
vm.runInContext(modelSource, context);
const Model = context;

const plain = (v) => JSON.parse(JSON.stringify(v));
const NOW = Date.parse("2026-12-14T16:30:00Z");

function effort(id, extra) {
    return Object.assign({
        id: id,
        name: id,
        repo: "Org/" + id,
        tier: "tracked",
        gta: { loads: 1, boots: 1, menu: 0, world: 0, playable: 0 },
        stats: { stars: 10 }
    }, extra || {});
}

const MENU = { loads: 1, boots: 1, menu: 1, world: 0, playable: 0 };
const WORLD = { loads: 1, boots: 1, menu: 1, world: 1, playable: 0 };

test("M1: one effort per repo and branch, latest assessedAt wins, ties go to the later entry", () => {
    const raw = {
        updated: "2026-12-14T15:17:29Z",
        efforts: [
            effort("victoryx", { name: "Project ReVIve", repo: "VictoryX-dev/Revive", branch: "main", assessedAt: "2026-12-12", gta: MENU }),
            effort("el1xr", { repo: "bonemeld/El1xr", branch: "el1xr", assessedAt: "2026-12-11" }),
            effort("ink", { repo: "EternaPeptix/ink-box", branch: "main", tier: "watchlist", assessedAt: "2026-12-11" }),
            effort("ink-box", { repo: "EternaPeptix/ink-box", branch: "main", tier: "watchlist", assessedAt: "2026-12-11" }),
            effort("el1xr-2", { repo: "bonemeld/El1xr", branch: "el1xr", assessedAt: "2026-12-12" }),
            effort("revive", { name: "ReVIve", repo: "victoryx-dev/revive", branch: "main", assessedAt: "2026-12-12", gta: WORLD }),
            effort("new-early", { repo: "Org/same", assessedAt: "2026-12-13" }),
            effort("old-late", { repo: "Org/same", assessedAt: "2026-12-01" }),
            effort("other-branch", { repo: "Org/same", branch: "dev", assessedAt: "2026-12-01" }),
            effort("priv-a", { name: "Private", repo: null, byline: "In private" }),
            effort("priv-b", { name: "Private", repo: null, byline: "In private" }),
            effort("fan", { basedOn: ["victoryx"] })
        ]
    };
    const labByEffortId = { victoryx: { id: "victoryx", score: 87.9, rt: "off", testers: 120 } };
    const m = Model.buildModel(raw, false, NOW, { labByEffortId: labByEffortId });
    const ids = m.items.map((e) => e.id).sort();
    assert.deepEqual(plain(ids), ["el1xr-2", "fan", "ink-box", "new-early", "other-branch", "priv-a", "priv-b", "revive"]);
    assert.deepEqual(plain(m.aliases), { victoryx: "revive", el1xr: "el1xr-2", ink: "ink-box", "old-late": "new-early" });

    const repos = m.allTrackedItems.filter((e) => !e.isPrivate).map((e) => e.repo.toLowerCase() + "#" + e.branch);
    assert.equal(new Set(repos).size, repos.length);
    assert.equal(m.raceItems.filter((e) => e.repo.toLowerCase() === "victoryx-dev/revive").length, 1);

    assert.equal(Model.findTrackerItem(m, "victoryx").id, "revive");
    assert.equal(Model.findTrackerItem(m, "revive").id, "revive");
    assert.equal(Model.findTrackerItem(m, "ink").id, "ink-box");
    assert.equal(Model.findTrackerItem(m, "nope"), null);
    assert.equal(Model.findTrackerItem(null, "revive"), null);
    assert.equal(Model.findTrackerItem(m, ""), null);

    assert.equal(m.items.find((e) => e.id === "fan").basedOnText, "Based on Project ReVIve");
    const kept = m.items.find((e) => e.id === "revive");
    assert.equal(kept.labScoreText, "87.9%");
    assert.equal(kept.labBuildId, "victoryx");
    assert.equal(m.privateItems.length, 2);
});

test("M2: DMCA'd and gone repos get the right label, sort after live repos and never lead", () => {
    const dmca = (date, n) => ({ date: date, url: "https://github.com/github/dmca/blob/master/2026/12/" + date + "-take-two" + n + ".md" });
    const raw = {
        efforts: [
            effort("kelvaroq", { gta: WORLD, stats: { stars: 900, missing: true, missingStatus: 451, dmca: dmca("2026-12-03", "") } }),
            effort("xcl", { gta: MENU, stats: { stars: 800, missing: true, missingStatus: 451, dmca: dmca("2026-12-03", "-3") } }),
            effort("vitoriabr", { gta: MENU, stats: { stars: 5, missing: true, missingStatus: 404 } }),
            effort("leonida", { gta: MENU, stats: { missing: true, missingStatus: 404, dmca: dmca("2026-11-24", "") } }),
            effort("blocked", { stats: { missing: true, missingStatus: 451 } }),
            effort("badurl", { stats: { missing: true, missingStatus: 451, dmca: { date: "2026-12-03", url: "https://evil.example/github/dmca/x" } } }),
            effort("restored", { stats: { stars: 3, missing: false, missingStatus: 404, dmca: dmca("2026-12-01", "") } }),
            effort("live", { stats: { stars: 1 } }),
            effort("nuked", { gta: WORLD, nuked: { at: "2026-12-01", show: true }, stats: { missing: true, missingStatus: 451 } })
        ]
    };
    const m = Model.buildModel(raw, false, NOW);
    const by = (id) => m.items.find((e) => e.id === id);

    assert.equal(by("kelvaroq").repoGoneLabel, "DMCA'd 3 Dec");
    assert.equal(by("kelvaroq").repoDmca, true);
    assert.equal(by("kelvaroq").dmcaUrl, "https://github.com/github/dmca/blob/master/2026/12/2026-12-03-take-two.md");
    assert.equal(by("kelvaroq").openUrl, "");
    assert.equal(by("kelvaroq").isGitHubLink, false);
    assert.equal(by("xcl").repoGoneLabel, "DMCA'd 3 Dec");
    assert.equal(by("vitoriabr").repoGoneLabel, "Repo gone (404)");
    assert.equal(by("vitoriabr").dmcaUrl, "");
    assert.equal(by("leonida").repoGoneLabel, "DMCA'd 24 Nov");
    assert.equal(by("blocked").repoGoneLabel, "DMCA'd");
    assert.equal(by("badurl").repoGoneLabel, "DMCA'd 3 Dec");
    assert.equal(by("badurl").dmcaUrl, "");
    assert.equal(by("restored").repoMissing, false);
    assert.equal(by("restored").repoGoneLabel, "");
    assert.equal(by("restored").dmcaUrl, "");
    assert.equal(by("restored").openUrl, "https://github.com/Org/restored");

    const race = m.raceItems.map((e) => e.id);
    assert.deepEqual(plain(race.slice(0, 2)), ["restored", "live"]);
    assert.deepEqual(plain(race.slice(2, 4)), ["kelvaroq", "xcl"]);
    assert.equal(race[race.length - 1], "nuked");
    assert.equal(m.topPublic.id, "restored");
    assert.equal(m.barLeader.id, "restored");
    assert.equal(Model.buildModel(raw, true, NOW).barLeader.id, "restored");

    for (const sort of ["stars", "active"]) {
        const s = Model.buildModel(raw, false, NOW, { sort: sort }).raceItems;
        const firstGone = s.findIndex((e) => e.repoMissing || e.nuked);
        assert.ok(s.slice(firstGone).every((e) => e.repoMissing || e.nuked), sort);
        assert.equal(s[s.length - 1].id, "nuked", sort);
    }

    const allGone = Model.buildModel({ efforts: [raw.efforts[0], raw.efforts[1]] }, false, NOW);
    assert.equal(allGone.barLeader, null);
    assert.equal(allGone.topPublic, null);

    assert.equal(Model.safeDmcaUrl("https://portwatch-vi.xyz/news/2026-11-27-belobug-dmca"), "https://portwatch-vi.xyz/news/2026-11-27-belobug-dmca");
    for (const bad of ["https://github.com/github/dmca", "https://github.com/github/dmca-x/a", "https://github.com/github/dmca/../x",
        "https://github.com@evil.example/github/dmca/x", "http://github.com/github/dmca/x", "https://portwatch-vi.xyz.evil.example/x"])
        assert.equal(Model.safeDmcaUrl(bad), "", bad);
});

test("S1 and S2: empty provenOn and README-assessed efforts", () => {
    const raw = {
        efforts: [
            effort("quoted", { provenOn: "\"\"", assessedBy: "claude", assessedAt: "2026-12-11" }),
            effort("single", { provenOn: "''", assessedBy: "manual", assessedAt: "2026-11-27" }),
            effort("blank", { provenOn: "  -  " }),
            effort("real", { provenOn: "Minecraft Preview: playable" }),
            effort("cyrillic", { provenOn: "Вулкан" }),
            effort("nodate", { assessedBy: "claude" })
        ]
    };
    const m = Model.buildModel(raw, false, NOW);
    const by = (id) => m.items.find((e) => e.id === id);
    assert.equal(by("quoted").provenOn, "");
    assert.equal(by("single").provenOn, "");
    assert.equal(by("blank").provenOn, "");
    assert.equal(by("real").provenOn, "Minecraft Preview: playable");
    assert.equal(by("cyrillic").provenOn, "Вулкан");
    assert.equal(by("quoted").autoAssessed, true);
    assert.equal(by("quoted").assessedText, "From README (auto-assessed 11 Dec)");
    assert.equal(by("single").autoAssessed, false);
    assert.equal(by("single").assessedText, "");
    assert.equal(by("nodate").assessedText, "From README (auto-assessed)");
});

test("S4: safeRepoUrl is the single repo helper with a positive host allowlist", () => {
    assert.deepEqual(plain(Model.REPO_HOSTS), { "codeberg.org": "Codeberg", "gitlab.com": "GitLab", "codefloe.com": "Codefloe" });
    assert.equal(Model.safeRepoUrl("constructor/o/n"), "");
    assert.equal(Model.safeRepoUrl("__proto__/o/n"), "");
    assert.equal(Model.safeRepoUrl("Org/name"), "https://github.com/Org/name");
    assert.equal(Model.safeRepoUrl("Org/name", "main"), "https://github.com/Org/name");
    assert.equal(Model.safeRepoUrl("Org/name", "dev/x"), "https://github.com/Org/name/tree/dev%2Fx");
    assert.equal(Model.safeRepoUrl("codeberg.org/TrustNo1/Darner"), "https://codeberg.org/TrustNo1/Darner");
    assert.equal(Model.safeRepoUrl("gitlab.com/o/n.x", "dev"), "https://gitlab.com/o/n.x");
    assert.equal(Model.safeRepoUrl("codefloe.com/o/n"), "https://codefloe.com/o/n");
    for (const bad of [
        "git.gtahub.st/github/codefloe.com--TrustNo1--Darner",
        "git.gtahub.st/github/codefloe.com--TrustNo1--Darner/releases",
        "codeberg.org/o/n/releases",
        "codeberg.org/o",
        "Codeberg.org/o/n",
        "github.com/o/n",
        "evil.example/o/n",
        "o/n/x",
        "../..",
        "./x",
        "o/..",
        "o n/x",
        "o/n?x",
        "",
        null,
        42
    ])
        assert.equal(Model.safeRepoUrl(bad), "", String(bad));

    assert.equal(Model.safeRepoUrl("Org/name", "dev"), "https://github.com/Org/name/tree/dev");
    assert.equal(Model.safeRepoUrl("codeberg.org/o/n", "dev"), "https://codeberg.org/o/n");
    assert.equal(typeof Model.safeGitHubUrl, "undefined");
    assert.equal(Model.repoLinkLabel("Org/name"), "GitHub");
    assert.equal(Model.repoLinkLabel("codeberg.org/o/n"), "Codeberg");
    assert.equal(Model.repoLinkLabel("gitlab.com/o/n"), "GitLab");
    assert.equal(Model.repoLinkLabel("codefloe.com/o/n"), "Codefloe");
    assert.equal(Model.repoLinkLabel("git.larpcity.xyz/o/n"), "");
    assert.equal(Model.repoLinkLabel("x"), "");

    const m = Model.buildModel({ efforts: [effort("berg", { repo: "codeberg.org/o/n" }), effort("gh", {})] }, false, NOW);
    const berg = m.items.find((e) => e.id === "berg");
    assert.equal(berg.isPrivate, false);
    assert.equal(berg.openUrl, "https://codeberg.org/o/n");
    assert.equal(berg.isGitHubLink, false);
    assert.equal(berg.repoLinkLabel, "Codeberg");
    assert.equal(berg.displayRepo, "codeberg.org/o/n");
    assert.ok(m.raceItems.some((e) => e.id === "berg"));
    const gh = m.items.find((e) => e.id === "gh");
    assert.equal(gh.isGitHubLink, true);
    assert.equal(gh.repoLinkLabel, "GitHub");
});

test("S6: pinned call-out is plain text, its button only links allowed pages", () => {
    const lab = { title: "Send your build", text: "Use the **Lab** form: https://portwatch-vi.xyz/lab/ or https://fluxer.gg/abc", label: "Open the Lab", url: "https://portwatch-vi.xyz/lab/" };
    const p = Model.parsePinned({ show: true, name: "4lwayz", text: "", cta: lab, gif: "assets/img/pinned/x.gif", avatar: "assets/img/4lwayz-2.jpg" }, NOW);
    assert.ok(p);
    assert.equal(p.text, "");
    assert.equal(p.cta.title, "Send your build");
    assert.equal(p.cta.label, "Open the Lab");
    assert.equal(p.cta.url, "https://portwatch-vi.xyz/lab/");
    assert.equal(p.cta.hasButton, true);
    assert.ok(p.cta.richText.includes("<b>Lab</b>"));
    assert.ok(p.cta.richText.includes("<a href=\"https://portwatch-vi.xyz/lab/\">"));
    assert.ok(!p.cta.richText.includes("fluxer"));
    assert.equal(p.cta.plainText, "Use the Lab form: https://portwatch-vi.xyz/lab/ or (link)");
    assert.equal(p.gif, undefined);
    assert.equal(p.avatar, undefined);
    assert.ok(!JSON.stringify(plain(p)).includes("assets/img"));

    const invite = Model.parsePinned({ text: "", cta: { title: "Join us", text: "Chat with the team", label: "Join", url: "https://fluxer.gg/abc" } }, NOW);
    assert.ok(invite, "a cta-only pin shows even when its button is not allowed");
    assert.equal(invite.cta.hasButton, false);
    assert.equal(invite.cta.url, "");
    assert.ok(!JSON.stringify(plain(invite)).includes("fluxer.gg"));

    for (const url of ["https://github.com/4lwayz/portwatch-vi/releases/download/v1/x.zip", "https://portwatch-vi.xyz/files/build.exe",
        "https://discord.gg/abc", "https://portwatch-vi.xyz.evil.example/lab/", "https://portwatch-vi.xyz/lab/../x"]) {
        const c = Model.parsePinned({ text: "hi", cta: { title: "T", label: "Go", url: url } }, NOW).cta;
        assert.equal(c.hasButton, false, url);
        assert.equal(c.url, "", url);
    }
    assert.equal(Model.parsePinned({ text: "hi", cta: { title: "T", label: "Go", url: "https://github.com/4lwayz/portwatch-vi" } }, NOW).cta.hasButton, true);

    assert.equal(Model.parsePinned({ text: "hi", cta: { title: "No label", url: "https://portwatch-vi.xyz/" } }, NOW).cta, null);
    assert.equal(Model.parsePinned({ text: "hi", cta: { title: "Insecure", label: "Go", url: "http://portwatch-vi.xyz/" } }, NOW).cta, null);
    assert.equal(Model.parsePinned({ text: "", cta: { label: "Go", url: "https://fluxer.gg/abc" } }, NOW), null);
    assert.equal(Model.parsePinned({ text: "", cta: "nope" }, NOW), null);
    assert.equal(Model.parsePinned({ show: false, text: "", cta: lab }, NOW), null);

    const long = Model.parsePinned({ text: "x", cta: { title: "t".repeat(80), text: "y".repeat(400), label: "l".repeat(80), url: "https://portwatch-vi.xyz/" } }, NOW).cta;
    assert.equal(long.title.length, 40);
    assert.equal(long.text.length, 240);
    assert.equal(long.label.length, 40);

    const cached = Model.pinnedCtaCacheOf(Object.assign({ extra: "dropped" }, lab));
    assert.deepEqual(Object.keys(cached).sort(), ["label", "text", "title", "url"]);
    assert.deepEqual(plain(Model.parsePinned({ text: "", cta: cached }, NOW).cta), plain(p.cta));
    assert.equal(Model.pinnedCtaCacheOf(null), null);
});

test("S7: proof and exe source links use positive allowlists", () => {
    const own = "stellarr-studio/kelvaroq";
    const ok = [
        "https://www.youtube.com/watch?v=abc",
        "https://youtube.com/watch?v=abc",
        "https://youtu.be/abc",
        "https://v.redd.it/137k5pow5w3i1",
        "https://rumble.com/v7iv98i-gta6-modding-stream.html",
        "https://x.com/Stu9ao",
        "https://portwatch-vi.xyz/news/x.html",
        "https://github.com/stellarr-studio/kelvaroq",
        "https://github.com/Stellarr-Studio/Kelvaroq/",
        "https://github.com/stellarr-studio/kelvaroq/blob/main/README.md",
        "https://github.com/stellarr-studio/kelvaroq/tree/dev/docs",
        "https://github.com/stellarr-studio/kelvaroq/issues/3",
        "https://github.com/stellarr-studio/kelvaroq/pull/7",
        "https://github.com/stellarr-studio/kelvaroq/discussions/2",
        "https://github.com/stellarr-studio/kelvaroq/wiki",
        "https://github.com/stellarr-studio/kelvaroq/commit/abc123"
    ];
    for (const url of ok)
        assert.equal(Model.safeProofUrl(url, own), url, url);
    const bad = [
        "https://github.com/fablinoo/kelvaroq#external-playtest-one-36-minute-session",
        "https://github.com/stellarr-studio/kelvaroq/blob/main/game.exe?raw=true",
        "https://github.com/stellarr-studio/kelvaroq/blob/main/game.exe",
        "https://github.com/stellarr-studio/kelvaroq/blob/main/game.exe?raw=1",
        "https://github.com/stellarr-studio/kelvaroq/blob/main/README.md#proof",
        "https://github.com/Stellarr-Studio/Kelvaroq#external-playtest",
        "https://github.com/stellarr-studio/kelvaroq?tab=readme",
        "https://github.com/stellarr-studio/kelvaroq/assets/1/abc.zip",
        "https://github.com/stellarr-studio/kelvaroq/assets/1/abc",
        "https://github.com/stellarr-studio/kelvaroq/raw/main/game.exe",
        "https://github.com/stellarr-studio/kelvaroq/zipball/main",
        "https://github.com/stellarr-studio/kelvaroq/tarball/main",
        "https://github.com/stellarr-studio/kelvaroq/actions",
        "https://portwatch-vi.xyz/files/build.zip",
        "https://www.youtube.com/watch?v=abc&download=1",
        "https://www.reddit.com/r/FitGirlRepack/comments/1y67xnd/belo_top_dawg/",
        "https://github.com/stellarr-studio/kelvaroq/releases/download/v1/x.zip",
        "https://github.com/stellarr-studio/kelvaroq/archive/main.zip",
        "https://github.com/stellarr-studio/kelvaroq-fork",
        "https://github.com/stellarr-studio/kelvaroq/../evil",
        "https://m.youtube.com/watch?v=abc",
        "https://youtube.com.evil.example/x",
        "https://user@youtube.com/x",
        "https://youtube.com:8443/x",
        "http://youtube.com/x",
        "HTTPS://youtube.com/x",
        "https://twitter.com/x",
        "javascript:alert(1)",
        ""
    ];
    for (const url of bad)
        assert.equal(Model.safeProofUrl(url, own), "", url);
    assert.equal(Model.safeProofUrl("https://github.com/stellarr-studio/kelvaroq", null), "");

    const m = Model.buildModel({ efforts: [
        effort("kelvaroq", { repo: own, proof: { label: "36-minute external playtest", url: bad[0] } }),
        effort("belobug", { repo: null, proof: { label: "Belo", url: bad[1] } }),
        effort("cgbj", { repo: null, proof: { label: "Watch video", url: "https://v.redd.it/137k5pow5w3i1" } })
    ] }, false, NOW);
    assert.equal(m.items.find((e) => e.id === "kelvaroq").proofUrl, "");
    assert.equal(m.items.find((e) => e.id === "belobug").proofUrl, "");
    assert.equal(m.items.find((e) => e.id === "cgbj").proofUrl, "https://v.redd.it/137k5pow5w3i1");

    const exeOf = (source) => Model.buildActivityModel({ exe: { status: "released", source: source } }, null, NOW).exe;
    const xda = "https://www.xda-developers.com/gta-6-xbox-executable-leaked/";
    assert.equal(exeOf(xda).sourceUrl, xda);
    assert.equal(exeOf(xda).sourceHost, "xda-developers.com");
    assert.equal(exeOf("https://portwatch-vi.xyz/news/x.html").sourceUrl, "https://portwatch-vi.xyz/news/x.html");
    assert.equal(exeOf("https://www.dsogaming.com/news/x/").sourceUrl, "");
    assert.equal(exeOf("https://www.dsogaming.com/news/x/").sourceHost, "dsogaming.com");
    assert.equal(exeOf("https://xda-developers.com/x").sourceUrl, "");
    assert.equal(exeOf("http://insecure.example").sourceHost, "");
    assert.equal(exeOf(undefined).sourceUrl, "");
});

function modsFixture(pickId) {
    const mods = [
        { id: "americaslauncher", name: "Americas Launcher", category: "launchers", also: [], likes: 65, trending: 40, stale: false,
            repo: "o/americas", repoUrl: "https://gitlab.com/o/americas",
            gh: { stars: 3300, licence: "MIT", description: "A launcher\nwith   spaces", lead: "Download · Launcher", image: "https://raw.githubusercontent.com/o/a/img.png",
                avatar: "https://avatars.githubusercontent.com/u/1", homepage: "https://discord.gg/invite", release: { tag: "v1", at: "2026-12-01" } },
            works: [{ build: "vodka", name: "vodka", yes: 3, n: 3 }, { build: "cnf", name: "CNF", yes: 1, n: 1 }] },
        { id: "kerosene", category: "menus", also: ["multiplayer", "bogus", "menus"], likes: 30, trending: 40,
            gh: { stars: 100, licence: "GPL-3.0", description: "", lead: "Lead text" }, works: [{ build: "vodka", yes: 4, n: 5 }] },
        { id: "revivedmp", name: "ReVIvedMP", category: "multiplayer", likes: 11, trending: 35,
            gh: { stars: 41, licence: "GPL-3.0", description: "free MP", homepage: "https://revive.mp" },
            works: [{ build: "vodka", yes: 5, n: 5 }, { build: "larp", yes: 1, n: 1 }] },
        { id: "staleone", name: "Stale", category: "fun", likes: 999, trending: 999, stale: true, gh: { stars: 1 } },
        { id: "gone", category: "fun", hidden: "gone", likes: 1000, trending: 1000, gh: {} },
        { id: "archived", category: "fun", likes: 1000, trending: 1000, gh: { archived: true } },
        { id: "Bad_ID", category: "fun", trending: 500, gh: {} },
        { id: "broken-mod", name: "Broken", category: "unknowncat", also: ["hooks"], likes: 2, trending: 1, gh: {},
            works: [{ build: "vodka", yes: 0, n: 4 }, { build: "__proto__", yes: 3, n: 3 }, { build: "cnf", yes: 2, n: 4 }, null, { build: 5, yes: 3, n: 3 }] }
    ];
    for (let i = 1; i <= 15; i++)
        mods.push({ id: "filler-" + i, name: "Filler " + i, category: "other", likes: i, trending: 0, gh: { stars: i } });
    return { updated: "2026-12-14T16:28:48.417Z", pick: pickId === undefined ? { id: "revivedmp", day: "2026-12-14" } : pickId, testers: 177, mods: mods };
}

test("Mods: shown filter, site trending order, pick of the day and category counts", () => {
    const raw = modsFixture();
    const m = Model.buildModsModel(raw, NOW);
    assert.equal(m.valid, true);
    assert.equal(m.updatedAgo, "1m ago");
    assert.equal(m.shown, 20);
    assert.equal(m.pick.id, "revivedmp");
    assert.equal(m.pick.name, "ReVIvedMP");
    assert.equal(m.pick.categoryLabel, "Multiplayer");
    assert.equal(m.pick.licence, "GPL-3.0");
    assert.equal(m.pick.blurb, "free MP");
    assert.equal(m.pick.url, "https://portwatch-vi.xyz/mods/#revivedmp");
    assert.equal(m.pick.metaText, "Multiplayer · GPL-3.0 · ♥ 11 · ★ 41");
    assert.deepEqual(plain(m.more.map((x) => x.id)), ["americaslauncher", "kerosene", "broken-mod", "filler-15"]);
    const americas = m.more[0];
    assert.equal(americas.blurb, "A launcher with spaces");
    assert.equal(americas.starsText, "3.3k");
    assert.equal(m.more[1].name, "kerosene");
    assert.equal(m.more[1].blurb, "Lead text");
    assert.equal(m.more[1].categoriesText, "Mod menus + Multiplayer");
    assert.equal(m.more[2].categoryLabel, "Other");
    assert.equal(m.more[2].categoriesText, "Script hooks");

    const counts = Object.fromEntries(m.categories.map((c) => [c.key, c.count]));
    assert.deepEqual(counts, { launchers: 1, menus: 1, multiplayer: 2, hooks: 1, fun: 1, other: 15 });
    assert.equal(m.categories[0].url, "https://portwatch-vi.xyz/mods/#cat=launchers");
    assert.deepEqual(plain(m.categories.map((c) => c.key)), ["launchers", "menus", "multiplayer", "hooks", "fun", "other"]);

    const noPick = Model.buildModsModel(modsFixture(null), NOW);
    assert.equal(noPick.pick, null);
    assert.deepEqual(plain(noPick.more.map((x) => x.id)), ["americaslauncher", "kerosene", "revivedmp", "broken-mod"]);
    assert.equal(Model.buildModsModel(modsFixture({ id: "gone" }), NOW).pick, null);
    assert.equal(Model.buildModsModel(modsFixture({ id: "filler-1" }), NOW).pick.id, "filler-1");

    assert.equal(Model.buildModsModel(null, NOW).valid, false);
    assert.equal(Model.buildModsModel({ mods: "x" }, NOW).valid, false);
    const empty = Model.buildModsModel({ mods: [] }, NOW);
    assert.equal(empty.valid, true);
    assert.equal(empty.pick, null);
    assert.equal(empty.more.length, 0);
    assert.equal(empty.categories.length, 0);
});

test("Mods: verdicts mirror modVerdict / WORKS_MIN and modsWorkingOn counts settled works", () => {
    const v = (yes, n) => plain(Model.modsVerdict(yes, n));
    assert.equal(Model.modsVerdict(0, 0), null);
    assert.deepEqual(v(3, 3), { kind: "works", early: false, yes: 3, n: 3, share: 1 });
    assert.equal(v(1, 1).early, true);
    assert.equal(v(3, 4).kind, "works");
    assert.equal(v(2, 4).kind, "mixed");
    assert.equal(v(1, 4).kind, "broken");
    assert.equal(v(0, 4).kind, "broken");

    const m = Model.buildModsModel(modsFixture(), NOW);
    assert.deepEqual(plain(Model.modsWorkingOn(m, "vodka")), { count: 3, names: ["Americas Launcher", "kerosene", "ReVIvedMP"] });
    assert.deepEqual(plain(Model.modsWorkingOn(m, "cnf")), { count: 0, names: [] });
    assert.deepEqual(plain(Model.modsWorkingOn(m, "larp")), { count: 0, names: [] });
    assert.deepEqual(plain(Model.modsWorkingOn(m, "__proto__")), { count: 0, names: [] });
    assert.deepEqual(plain(Model.modsWorkingOn(m, "toString")), { count: 0, names: [] });
    assert.deepEqual(plain(Model.modsWorkingOn(null, "vodka")), { count: 0, names: [] });
    assert.deepEqual(plain(Model.modsWorkingOn(m, 5)), { count: 0, names: [] });
});

test("Mods: links only go to the site's mods page; compact cache keeps the card identical", () => {
    assert.equal(Model.modsUrl("menyoo-dx12"), "https://portwatch-vi.xyz/mods/#menyoo-dx12");
    for (const bad of ["Bad_ID", "a/b", "x".repeat(65), "", "a b", "../x", null])
        assert.equal(Model.modsUrl(bad), "", String(bad));
    assert.equal(Model.modsCategoryUrl("hooks"), "https://portwatch-vi.xyz/mods/#cat=hooks");
    for (const bad of ["bogus", "__proto__", "", null])
        assert.equal(Model.modsCategoryUrl(bad), "", String(bad));
    assert.equal(Model.MODS_CATEGORIES.length, 8);

    const raw = modsFixture({ id: "filler-1" });
    const model = Model.buildModsModel(raw, NOW);
    const compact = Model.compactModsCache(raw);
    assert.equal(compact.mods.length, 13);
    assert.ok(compact.mods.some((x) => x.id === "filler-1"));
    assert.deepEqual(plain(Model.buildModsModel(plain(compact), NOW)), plain(model));
    assert.ok(Model.isList(compact.mods));

    for (const text of [JSON.stringify(plain(model)), JSON.stringify(plain(compact))]) {
        for (const banned of ["github", "gitlab", "discord", "revive.mp", "releases", "img.png", "avatars", "Download"])
            assert.ok(!text.includes(banned), banned);
        const urls = text.match(/https:\/\/[^"\s]+/g) || [];
        assert.ok(urls.every((u) => u === "https://portwatch-vi.xyz/mods/" || u.startsWith("https://portwatch-vi.xyz/mods/#")), urls.join(" "));
    }

    const tampered = plain(compact);
    tampered.mods[0].name = { evil: true };
    tampered.mods[0].likes = "lots";
    tampered.mods.push({ id: "../x", name: "bad" });
    const t = Model.buildModsModel(tampered, NOW);
    const first = [t.pick].concat(t.more).find((x) => x && x.id === tampered.mods[0].id);
    if (first) {
        assert.equal(typeof first.name, "string");
        assert.equal(first.likes, 0);
    }
    assert.ok(![t.pick].concat(t.more).some((x) => x && x.id === "../x"));
});

test("S5: compact tracker cache drops unread fields and renders the same", () => {
    const raw = {
        updated: "2026-12-14T15:17:29Z",
        site: { title: "PortWatch", heroImage: "assets/img/hero.jpg" },
        candidates: [{ repo: "a/b" }],
        efforts: [
            effort("a", { assessedBy: "claude", assessedAt: "2026-12-11", claims: [{ text: "long claim" }], readmeSha: "abc", readmeChangedAt: "2026-12-11",
                related: ["b"], avatar: "assets/img/efforts/a.jpg", gta: WORLD, proof: { label: "Video", url: "https://youtu.be/x" },
                stats: { stars: 5, mentions7d: 3, createdAt: "2026-11-01", missing: false, pushedAt: "2026-12-10T00:00:00Z" } }),
            effort("b", { tier: "watchlist", stats: { missing: true, missingStatus: 451, dmca: { date: "2026-12-03", url: "https://github.com/github/dmca/blob/master/x.md" } } }),
            effort("c", { repo: null, byline: "Private", evidence: "Shown" }),
            "junk"
        ],
        nukedBuilds: [{ lab: "x", name: "X" }],
        teamBars: [],
        exe: { status: "released", releasedAt: "2026-11-23T14:36:00Z", source: "https://www.xda-developers.com/x" },
        changes: Array.from({ length: 20 }, (_, i) => ({ date: "2026-12-" + String(i + 1).padStart(2, "0"), kind: "new", text: "Change " + i, extra: "x" })),
        news: [{ id: "n1", title: "One", dek: "d", category: "lab", date: "2026-12-13", publishedAt: "2026-12-13T10:00:00Z", body: "long body", sources: [{ url: "https://x" }], image: { url: "https://img" }, notices: [] }]
    };
    const compact = Model.compactTrackerData(raw);
    assert.deepEqual(Object.keys(compact).sort(), ["changes", "efforts", "exe", "news", "nukedBuilds", "teamBars", "updated"]);
    assert.equal(compact.efforts.length, 3);
    const a = compact.efforts[0];
    for (const k of ["claims", "readmeSha", "readmeChangedAt", "related", "avatar"])
        assert.ok(!(k in a), k);
    assert.ok(!("mentions7d" in a.stats) && !("createdAt" in a.stats));
    assert.equal(compact.efforts[1].stats.dmca.date, "2026-12-03");
    assert.deepEqual(Object.keys(compact.news[0]).sort(), ["category", "date", "dek", "id", "publishedAt", "title"]);
    assert.equal(compact.changes.length, 15);
    assert.equal(compact.changes[14].text, "Change 19");
    assert.ok(!("extra" in compact.changes[0]));
    assert.ok(JSON.stringify(compact).length < JSON.stringify(raw).length);

    const a1 = Model.buildDashboardModel(raw, null, null, { topBarSource: "tracker" }, NOW);
    const a2 = Model.buildDashboardModel(plain(compact), null, null, { topBarSource: "tracker" }, NOW);
    assert.deepEqual(plain(a2.tracker), plain(a1.tracker));
    assert.deepEqual(plain(a2.activity), plain(a1.activity));
    assert.deepEqual(plain(a2.barLeader), plain(a1.barLeader));
    assert.ok(Model.isList(compact.efforts));
});

test("Review fixes: download forms, news links, leader without a live public repo, id-keyed maps, default branch, mods note", () => {
    const page = "https://github.com/4lwayz/portwatch-vi/blob/main/README.md";
    assert.equal(Model.pinnedCtaUrl(page), page);
    assert.equal(Model.pinnedCtaUrl("https://portwatch-vi.xyz/lab/"), "https://portwatch-vi.xyz/lab/");
    for (const url of [
        "https://github.com/4lwayz/portwatch-vi/zipball/main",
        "https://github.com/4lwayz/portwatch-vi/tarball/main",
        "https://github.com/4lwayz/portwatch-vi/archive/refs/heads/main.zip",
        "https://github.com/4lwayz/portwatch-vi/archive/main",
        "https://github.com/4lwayz/portwatch-vi/releases/download/v1/build.7z",
        "https://github.com/4lwayz/portwatch-vi/releases",
        "https://github.com/4lwayz/portwatch-vi/raw/main/data/tracker.json",
        "https://github.com/4lwayz/portwatch-vi/blob/main/data/tracker.json?raw=true",
        "https://github.com/4lwayz/portwatch-vi/blob/main/x?download=1",
        "https://github.com/4lwayz/portwatch-vi/suites/1/artifacts/2",
        "https://portwatch-vi.xyz/files/build.zip",
        "https://portwatch-vi.xyz/downloads/x"
    ])
        assert.equal(Model.pinnedCtaUrl(url), "", url);
    for (const url of ["https://raw.githubusercontent.com/4lwayz/portwatch-vi/main/x", "https://codeload.github.com/4lwayz/portwatch-vi/zip/main",
        "https://objects.githubusercontent.com/x"])
        assert.ok(Model.PINNED_DOWNLOAD_RE.test(url), url);
    for (const url of ["https://portwatch-vi.xyz/news/x.html", "https://github.com/4lwayz/portwatch-vi", "https://www.youtube.com/watch?v=a", "https://x.com/Stu9ao"])
        assert.ok(!Model.PINNED_DOWNLOAD_RE.test(url), url);

    const N = (v) => Model.safeNewsUrl(v);
    assert.equal(N("2026-12-01-x"), "https://portwatch-vi.xyz/news/2026-12-01-x.html");
    assert.equal(N("news/2026-12-01-x.html"), "https://portwatch-vi.xyz/news/2026-12-01-x.html");
    assert.equal(N("/news/2026-12-01-x.html"), "https://portwatch-vi.xyz/news/2026-12-01-x.html");
    assert.equal(N("https://portwatch-vi.xyz/news/x.html"), "https://portwatch-vi.xyz/news/x.html");
    assert.equal(N("https://www.portwatch-vi.xyz/lab/#stats/x"), "https://www.portwatch-vi.xyz/lab/#stats/x");
    assert.equal(N("https://portwatch-vi.xyz"), "https://portwatch-vi.xyz");
    for (const bad of ["https://discord.gg/x", "https://example.com/news/x.html", "https://portwatch-vi.xyz.evil.example/news/x.html",
        "https://portwatch-vi.xyz@evil.example/x", "https://evil.example@portwatch-vi.xyz/x", "https://portwatch-vi.xyz:8443/news/x.html",
        "https://portwatch-vi.xyz/news/../x", "https://portwatch-vi.xyz/%2e%2e/x", "http://portwatch-vi.xyz/news/x.html",
        "https://PORTWATCH-VI.XYZ/news/x.html", "news/../x.html", "javascript:alert(1)", "", null, 3])
        assert.equal(N(bad), "", String(bad));
    const story = Model.buildModel({ efforts: [effort("a", { link: "https://discord.gg/x" }), effort("b", { link: "news/2026-12-01-b.html" })] }, false, NOW);
    assert.deepEqual(plain(story.items.map((e) => e.id + ":" + e.storyUrl).sort()), ["a:", "b:https://portwatch-vi.xyz/news/2026-12-01-b.html"]);
    const news = Model.buildActivityModel({ news: [{ id: "https://discord.gg/x", title: "Invite", date: "2026-12-01" }, { id: "2026-12-02-ok", title: "Ok", date: "2026-12-02" }] }, null, NOW);
    assert.deepEqual(plain(news.news.map((n) => n.title + ":" + n.openUrl)), ["Ok:https://portwatch-vi.xyz/news/2026-12-02-ok.html", "Invite:"]);

    const gone = { stats: { stars: 5, missing: true, missingStatus: 404 } };
    const allGone = { efforts: [effort("pub", Object.assign({ gta: WORLD }, gone)), effort("priv", { repo: null, byline: "In private", gta: WORLD })] };
    const off = Model.buildModel(allGone, false, NOW);
    assert.equal(off.barLeader, null);
    assert.equal(off.leaderLabel, "");
    assert.equal(off.topPublic, null);
    assert.equal(off.topOverall.id, "priv");
    const on = Model.buildModel(allGone, true, NOW);
    assert.equal(on.barLeader.id, "priv");
    assert.equal(on.leaderLabel, "TOP PRIVATE BUILD");
    const live = Model.buildModel({ efforts: [effort("pub", { gta: WORLD }), effort("priv", { repo: null, byline: "In private", gta: WORLD })] }, false, NOW);
    assert.equal(live.barLeader.id, "pub");
    assert.equal(live.leaderLabel, "TOP REPO");
    const dash = Model.buildDashboardModel(allGone, null, null, { topBarSource: "tracker" }, NOW);
    assert.equal(dash.barLeader, null);
    assert.equal(dash.barSource, "");
    assert.equal(Model.emptyTrackerModel().leaderLabel, "");

    for (const id of ["__proto__", "constructor", "toString", "hasOwnProperty"]) {
        assert.equal(Model.labLinkFor({}, id), null, id);
        assert.equal(Model.labLinkFor({ x: { id: "x" } }, id), null, id);
    }
    assert.equal(Model.labLinkFor({ constructor: { id: "c" } }, "constructor").id, "c");
    const odd = { efforts: [effort("__proto__", { repo: "Odd/proto" }), effort("constructor", { repo: "Odd/ctor", basedOn: ["toString"] })] };
    const lab = Model.buildLabModel({ builds: { b: { name: "B", repo: "Org/b", status: "testing", testers: 0 } } }, null, null, {}, NOW);
    const m = Model.buildModel(odd, false, NOW, { labByEffortId: lab.byEffortId, labByRepo: lab.byRepo });
    assert.deepEqual(plain(m.items.map((e) => e.id + ":" + e.labBuildId + ":" + e.labBadgeText).sort()), ["__proto__::", "constructor::"]);
    assert.equal(m.items.find((e) => e.id === "constructor").basedOnText, "Based on toString");
    const dupProto = Model.buildModel({ efforts: [effort("__proto__", { repo: "Odd/x", assessedAt: "2026-12-01" }), effort("keep", { repo: "Odd/x", assessedAt: "2026-12-02" })] }, false, NOW);
    assert.deepEqual(plain(Object.keys(dupProto.aliases)), ["__proto__"]);
    assert.equal(Model.findTrackerItem(dupProto, "__proto__").id, "keep");
    assert.equal(Model.findTrackerItem(dupProto, "constructor"), null);

    const branches = Model.buildModel({ efforts: [
        effort("none", { repo: "Org/same", assessedAt: "2026-12-01" }),
        effort("main", { repo: "Org/same", branch: "main", assessedAt: "2026-12-02" }),
        effort("master", { repo: "Org/same", branch: "master", assessedAt: "2026-12-03" }),
        effort("empty", { repo: "Org/same", branch: "", assessedAt: "2026-11-01" }),
        effort("dev", { repo: "Org/same", branch: "dev", assessedAt: "2026-11-01" })
    ] }, false, NOW);
    assert.deepEqual(plain(branches.items.map((e) => e.id).sort()), ["dev", "master"]);
    assert.deepEqual(plain(branches.aliases), { none: "master", main: "master", empty: "master" });

    assert.equal(Model.modsErrorNote(true, "network", "Could not reach portwatch-vi.xyz."), "Offline: showing saved mods. Could not reach portwatch-vi.xyz.");
    assert.equal(Model.modsErrorNote(true, "invalid", "Invalid mods JSON from portwatch-vi.xyz."), "Showing saved mods. Invalid mods JSON from portwatch-vi.xyz.");
    assert.equal(Model.modsErrorNote(false, "network", "Could not reach portwatch-vi.xyz."), "Could not load mods. Could not reach portwatch-vi.xyz.");
    assert.equal(Model.modsErrorNote(false, "invalid", "Invalid mods JSON from portwatch-vi.xyz."), "Could not load mods. Invalid mods JSON from portwatch-vi.xyz.");
    assert.equal(Model.modsErrorNote(true, "network", ""), "");
});

test("Pinned inline links: downloads in the message or call-out text render as (link), site pages stay clickable", () => {
    const bad = [
        "https://github.com/4lwayz/portwatch-vi/releases/download/x.exe",
        "https://github.com/4lwayz/portwatch-vi/zipball/main",
        "https://portwatch-vi.xyz/a.zip"
    ];
    const good = ["https://portwatch-vi.xyz/lab/", "https://portwatch-vi.xyz/news/2026-12-01-x.html"];
    for (const url of bad) {
        const text = "Get it: " + url + " now";
        assert.equal(Model.pinnedPlainText(text), "Get it: (link) now", url);
        assert.equal(Model.pinnedRichText(text), "Get it: (link) now", url);
    }
    for (const url of good) {
        const text = "See " + url + ".";
        assert.equal(Model.pinnedPlainText(text), "See " + url + ".", url);
        assert.equal(Model.pinnedRichText(text), "See <a href=\"" + url + "\">" + url.replace(/^https:\/\//, "").replace(/\/$/, "") + "</a>.", url);
    }
    const p = Model.parsePinned({
        show: true,
        name: "4lwayz",
        text: "Build: " + bad[0] + " and **news** " + good[1],
        cta: { title: "Try it", text: "Zip " + bad[1] + " or " + bad[2] + " or the Lab " + good[0], label: "Open", url: good[0] },
        updated: "2026-12-14T10:00:00Z"
    }, NOW);
    assert.equal(p.plainText, "Build: (link) and news " + good[1]);
    assert.ok(p.richText.indexOf("<a href=\"" + good[1] + "\">") !== -1);
    assert.ok(!/releases\/download|zipball|a\.zip/.test(p.richText + p.plainText + p.cta.richText + p.cta.plainText));
    assert.equal(p.cta.plainText, "Zip (link) or (link) or the Lab " + good[0]);
    assert.ok(p.cta.richText.indexOf("<a href=\"" + good[0] + "\">") !== -1);
    assert.equal(p.cta.url, good[0]);
    assert.equal(p.cta.hasButton, true);
});
