# PortWatch VI

A [Dux Modular Shell (DMS)](https://github.com/duxlabs-dev/dux-shell) DankBar widget that tracks GTA VI PC port progress and PortWatch Lab community benchmarks from [portwatch-vi.xyz](https://portwatch-vi.xyz/).

PortWatch's GitHub repo [4lwayz/portwatch-vi](https://github.com/4lwayz/portwatch-vi) was archived on 2026-12-11, so its raw data files are frozen at that date. Since v1.4.1 the plugin reads the live data from portwatch-vi.xyz: `/data/tracker.json`, `/data/community.json` and `/data/pinned.json`, plus `/api/lab/builds`.

![PortWatch VI](assets/screenshot.png)

## Features

- **Top bar pill**: Shows the active PortWatch leader and completion percentage in horizontal and vertical DankBars, with optional compact modes and FPS readout. Follows PortWatch Lab community scores by default (with automatic fallback to repo tracker scores, configurable in settings).
- **PortWatch Lab tab**: Tracks `/data/community.json` scores (and `/api/lab/builds` metadata opened lazily with the popout), RT filtering (`Best mode`, `RT on`, `RT off`) and sorting (`Score`, `Testers`, `FPS`), in the PortWatch race's order:
  - **Ranked builds**: a build ranks (and counts on the bar) in an RT mode once it has 25 testers there and its frame rate, fidelity and memory use are all measured. Each row shows the points a report in that mode earns now (20 under 25 testers, then fewer as testers grow, never under 2) and "Runs on" labels for Windows/Linux and AMD/NVIDIA/Intel worked out from testers' reports (struck through where a build runs badly).
  - **Needs more reports to go on the bar**: builds that don't count yet, best-paying first, with a per-mode meter (`n/25`, or the parts of the score still missing), the mode closest to the bar marked "N to go", the points a report earns, and a direct **Report** button. Newly opened builds the Lab has not scored yet are listed here too, at the points they pay.
  - **Nominated builds** (endorsement points out of 5) and a collapsed **Nuked** list of builds taken off GitHub (DMCA / GitHub ToS, with the notice link and their last Lab score) follow. Nuked builds never appear in the ranking or on the bar.
  - No-repo team builds such as the Whiplash builds sit in whichever section their testers put them, with source caution notices and PortWatch's known-issue notes.
- **Build & Repo details**:
  - **Lab details**: Side-by-side `RT on` vs `RT off` cards, 5-step ladder, 3 Lab tracks (`Frame rate / 30 FPS`, `Graphical fidelity`, `Memory use`), what each mode still lacks and the points a report there earns, "Runs on" labels with their frame rates, visual feature ratings vs Xbox Series X, and direct links to Lab stats / report submission.
  - **Repo tracker tab**: Keeps `Public`, `All`, and `Watchlist` views with GPU brand filtering (`AMD`, `NVIDIA`, `Intel`, `Mac`), sorting (`Score`, `Stars`, `Active`), `nuked.show` offline markers (the watchlist skips nuked efforts, as on PortWatch), cross-linked Lab badges, and full pros/cons/breakdown detail cards.
- **Teams & News tab**: Starts with PortWatch's pinned owner message from `/data/pinned.json` when one is shown (name, letter avatar, age, and the message with bold text; links to `portwatch-vi.xyz` and the archived PortWatch GitHub repo are clickable, other links are not shown and appear as "(link)"; text only, so no avatar images, GIFs or call-out links are loaded). Then renders generic `teamBars` progress cards whenever present in `tracker.json`, surfaces no-repo Lab team builds (such as Whiplash without embedding third-party download or invite links), displays leaked Xbox executable status, and lists latest News & What Changed items (links open `portwatch-vi.xyz` or curated HTTPS sources from the tracker).
- **Caching & refresh**: Fetches via `dms dl` (`tracker.json`, `community.json` and `pinned.json` from `https://portwatch-vi.xyz/data/`, plus `https://portwatch-vi.xyz/api/lab/builds` on popout open or manual refresh) and caches locally via `pluginService` (right-click the bar pill to refresh). A cache written by an older version that read GitHub still loads and is replaced by the first fetch from portwatch-vi.xyz.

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

- **Top Bar Score Source**: `PortWatch Lab (Community-tested)` (default) or `Repo Tracker (Code milestones)`
- **Default Popout Tab**: `PortWatch Lab` (default), `Repo Tracker`, or `Teams & News`
- **Bar Label Style**: `Repo + Percentage`, `Short Tag + Percentage`, or `Percentage Only`
- **Show FPS in Top Bar**: Append FPS when `> 0`
- **Include Private Builds in Top Bar**: Allow unlinked private builds (`repo: null`) to claim the #1 Repo Tracker bar slot
- **Refresh Interval**: Polling interval in minutes (5–180 min, default 15 min)

## Testing

```bash
node tests/model.test.mjs
```
