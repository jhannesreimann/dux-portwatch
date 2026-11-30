# PortWatch VI

A [Dux Modular Shell (DMS)](https://github.com/duxlabs-dev/dux-shell) DankBar widget that tracks GTA VI PC port progress and PortWatch Lab community benchmarks from [4lwayz/portwatch-vi](https://github.com/4lwayz/portwatch-vi) and [portwatch-vi.xyz](https://portwatch-vi.xyz/).

![PortWatch VI](assets/screenshot.png)

## Features

- **Top bar pill**: Shows the active PortWatch leader and completion percentage in horizontal and vertical DankBars, with optional compact modes and FPS readout. Follows PortWatch Lab community scores by default (with automatic fallback to repo tracker scores, configurable in settings).
- **PortWatch Lab tab**: Tracks `data/community.json` scores (and `/api/lab/builds` metadata opened lazily with the popout), RT filtering (`Best mode`, `RT on`, `RT off`), sorting (`Score`, `Testers`, `FPS`), qualified ranked builds (`>= 25` testers in one RT mode), `"Needs more testers"` waiting builds (including no-repo team builds such as `Whiplash-NVIDIA` and `Whiplash-AMD` with source caution notices), and nominated builds.
- **Build & Repo details**:
  - **Lab details**: Side-by-side `RT on` vs `RT off` cards, 5-step ladder, 3 Lab tracks (`Frame rate / 30 FPS`, `Graphical fidelity`, `Memory use`), per-vendor GPU FPS chips, visual feature ratings vs Xbox Series X, and direct links to Lab stats / report submission.
  - **Repo tracker tab**: Keeps `Public`, `All`, and `Watchlist` views with GPU brand filtering (`AMD`, `NVIDIA`, `Intel`, `Mac`), sorting (`Score`, `Stars`, `Active`), `nuked.show` offline markers, cross-linked Lab badges, and full pros/cons/breakdown detail cards.
- **Teams & News tab**: Renders generic `teamBars` progress cards whenever present in `tracker.json`, surfaces no-repo Lab team builds (such as Whiplash without embedding third-party download or invite links), displays leaked Xbox executable status, and lists latest News & What Changed items (links open `portwatch-vi.xyz` or curated HTTPS sources from the tracker).
- **Caching & refresh**: Fetches via `dms dl` (`tracker.json` and `community.json` from `raw.githubusercontent.com/4lwayz/portwatch-vi`, plus `https://portwatch-vi.xyz/api/lab/builds` on popout open or manual refresh) and caches locally via `pluginService` (right-click the bar pill to refresh).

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
