# PortWatch VI

A [Dux Modular Shell (DMS)](https://github.com/duxlabs-dev/dux-shell) DankBar widget that tracks GTA VI PC port progress and PortWatch Lab community benchmarks from [portwatch-vi.xyz](https://portwatch-vi.xyz/).

PortWatch's GitHub repo [4lwayz/portwatch-vi](https://github.com/4lwayz/portwatch-vi) was archived on 2026-12-11, so its raw data files are frozen at that date. Since v1.4.1 the plugin reads the live data from portwatch-vi.xyz: `/data/tracker.json`, `/data/community.json`, `/data/pinned.json` and (since v1.5.0) `/data/mods.json`, plus `/api/lab/builds`.

![PortWatch VI](assets/screenshot.png)

## Features

- **Top bar pill**: Shows the active PortWatch leader and completion percentage in horizontal and vertical DankBars, with optional compact modes and FPS readout. Follows PortWatch Lab community scores by default (with automatic fallback to repo tracker scores, configurable in settings).
- **PortWatch Lab tab**: Tracks `/data/community.json` scores and the Lab's build list from `/api/lab/builds` (fetched lazily with the popout; until it arrives, the lists fall back to the statuses in `community.json`), mirroring the sections of PortWatch's Lab page:
  - **Ranked builds**: the PortWatch race. A build ranks (and counts on the bar) in an RT mode once it has 25 testers there and its frame rate, fidelity and memory use are all measured; ties go to the build listed first in `community.json`. The RT chips (`Best mode`, `RT on`, `RT off`) and the sort (`Score`, `Testers`, `FPS`) apply to this list only. Each row shows the points a report earns now (the better-paying RT mode: 20 under 25 testers, then fewer as testers grow, never under 2), "RT off: N to go" when its other mode still needs reports to count in the race, and "Runs on" labels for Windows/Linux and AMD/NVIDIA/Intel worked out from testers' reports (struck through where a build runs badly, outlined where only the build's own README claims Intel support).
  - **Needs testers**: open builds not on the bar yet, in the Lab's order of promise (score so far, furthest step, share of PCs it runs on, testers, newest). Each row shows the score so far with its RT mode, a per-mode meter (`n/25`, or the parts of the score still missing) with the closest mode marked "N to go", the points a report earns, and a direct **Report** button. Newly opened builds the Lab has not scored yet are listed in the same order.
  - **Nominated builds** (endorsement points out of 5) and a collapsed, greyed **Retired** list (builds staff closed to reports; their score so far and stats stay, without points or a Report button) follow. Builds taken off GitHub never appear in the ranking or on the bar.
  - Known-issue notes from PortWatch (such as LarpCity's crash fix) show on the build's row and details. Builds without a public repository sit in whichever section their testers put them, with PortWatch's note on where their files come from.
  - Code links: GitHub repos open on GitHub; a build whose official code lives on Codeberg, Codefloe or GitLab gets a button named after that host. Builds hosted anywhere else show "Code hosted off GitHub · not linked" and get no link.
- **Build & Repo details**:
  - **Lab details**: Side-by-side `RT on` vs `RT off` cards (the mode closest to counting outlined), 5-step ladder, 3 Lab tracks (`Frame rate / 30 FPS`, `Graphical fidelity`, `Memory use`), what each mode still lacks and the points a report there earns, "Runs on" labels with their frame rates, how many catalogue mods testers say work on the build (up to 3 named; open builds only, once the Mods data has loaded), visual feature ratings vs Xbox Series X, and direct links to report submission (open builds only), Lab stats, PortWatch's FPS estimator, and the build's code.
  - **Repos tab (plugin-only)**: Lists the efforts in `tracker.json`. portwatch-vi.xyz stopped showing its repo tracker, watchlist and toolkit on 2026-12-06. Their scores are PortWatch's editorial estimates from project READMEs and commits, streams and news reports (many assessed automatically from READMEs), not Lab test results. Rows assessed automatically carry a small **README** marker, and their detail says "From README (auto-assessed <date>)".
    - `Public`, `All` and `Watchlist` views with GPU brand filtering (`AMD`, `NVIDIA`, `Intel`, `Mac`) and sorting (`Score`, `Stars`, `Active`).
    - One entry per repository and branch: when the tracker lists a repo twice, the latest assessment is kept.
    - DMCA'd and deleted repos show "DMCA'd <date>" or "Repo gone (404)" and sit after the live repos; they are never the top repo or the bar leader. Their detail offers the DMCA notice instead of the repo link.
    - `nuked.show` offline markers (the watchlist leaves nuked efforts out) and full pros/cons/breakdown detail cards.
    - Lab badges link an effort to its open PortWatch Lab build: by the Lab's own effort link, by the duplicate entries it absorbed, or by its GitHub repository. They show the ranked score, or "needs testers" with the score so far, and open the build's Lab details.
    - Repo links open GitHub, or Codeberg, GitLab or Codefloe for `host/owner/name` repos. "Watch proof" opens only YouTube, v.redd.it, Rumble, X, portwatch-vi.xyz, or a page of the effort's own GitHub repo (its front page, code, issues, pull requests, discussions, wiki or commits; never a download). "Story" opens only pages on portwatch-vi.xyz.
- **Teams & News tab**, from top to bottom:
  - PortWatch's pinned owner message from `/data/pinned.json` when one is shown: name, letter avatar, age, and the message with bold text. Links to `portwatch-vi.xyz` and the archived PortWatch GitHub repo are clickable; other links are not shown and appear as "(link)".
  - The pin's optional call-out, shown the same way under the message. Its button appears only when it links to one of those pages, never to an invite or a download. A pin with only a call-out shows too. Avatar images and GIFs are not loaded.
  - Generic `teamBars` progress cards, whenever `tracker.json` has any (none since 2026-11-30).
  - A **No-Repo Team Builds** card for open Lab builds without a public repository. Every Whiplash build is retired now, so none of them is listed. Third-party download and invite links are never embedded.
  - The **Mods** card (below).
  - The leaked Xbox executable status. Its source links only to XDA Developers or portwatch-vi.xyz; any other source shows as plain text.
  - The latest News & What Changed items. News links open the article on `portwatch-vi.xyz`; no other site is linked.
- **Mods card**: PortWatch's mod catalogue from `/data/mods.json`: mods their creators submitted, Trusted Testers nominated or staff added, each shown with its licence as the catalogue gives it (not all of them are open source).
  - Shows the Pick of the day (name, category, licence, likes, stars and a two-line description), the next 4 mods in the site's trending order, and the mod count per category. Mods the site hides or that are archived are left out.
  - Every link opens the mod or category on `portwatch-vi.xyz/mods/`. No images, and no repo, homepage, release or download links.
  - Fetched only while the Teams & News tab is open (at most every 30 minutes) and on a manual refresh, never on the bar's refresh timer.
- **Caching & refresh**: Fetches via `dms dl` and caches locally via `pluginService` (right-click the bar pill to refresh).
  - `tracker.json`, `community.json` and `pinned.json` come from `https://portwatch-vi.xyz/data/`, `https://portwatch-vi.xyz/api/lab/builds` on popout open or manual refresh, and `mods.json` as described above.
  - The tracker cache keeps only the fields the plugin shows (about 110 KB instead of 185 KB on 2026-12-14). The Lab cache keeps the open and retired builds of `community.json`, stored as compact JSON (about 180 KB instead of 355 KB). The mods cache keeps the pick, the top 12, the category counts and which mods work on which Lab build (about 5 KB).
  - A cache written by an older version that read GitHub still loads and is replaced by the first fetch from portwatch-vi.xyz.

## Installation

1. Clone into your DMS plugins directory:

   ```bash
   mkdir -p ~/.config/dms/plugins
   git clone https://github.com/jhannesreimann/dux-portwatch.git ~/.config/dms/plugins/PortWatchVI
   ```

2. Rescan and enable the plugin:

   ```bash
   dms ipc call plugin-scan scan
   ```

   Open **DMS Settings → Plugins** (set **Filter** to **All** if it doesn't show up under **Enabled**), enable **PortWatch VI**, and add it to your DankBar layout.

## Settings

- **Top Bar Score Source**: `PortWatch Lab (Community-tested)` (default) or `Repo Tracker (editorial estimates, not Lab tests)`
- **Default Popout Tab**: `PortWatch Lab` (default), `Repo Tracker`, or `Teams & News`
- **Bar Label Style**: `Repo + Percentage`, `Short Tag + Percentage`, or `Percentage Only`
- **Show FPS in Top Bar**: Append FPS when `> 0`
- **Include Private Builds in Top Bar**: Allow unlinked private builds (`repo: null`) to claim the #1 Repo Tracker bar slot
- **Refresh Interval**: Polling interval in minutes (5–180 min, default 15 min)

## Testing

```bash
node --test tests/*.test.mjs
```
