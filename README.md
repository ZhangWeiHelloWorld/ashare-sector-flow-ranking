# A-Share Sector Capital Flow Ranking Animation (`2026-12-02`)

A Remotion **9:16 portrait (`1080×1920`)** Douyin-safe bar-chart race animation visualizing real-time intraday A-share sector net capital flow on **2026-12-02 (Wednesday, 09:30–15:00)** across **all 32 curated core sectors** (`19` industries + `13` concepts) from `daily-sector-flow-video`, rendered at **60fps · 52 seconds**.

## Visual & Mobile Safe-Area Highlights

- **Single-Column All-32 Layout (`#1–#32`)**: Displays all 32 curated core sectors (filtering out the 10 overlapping/duplicate codes from `daily-sector-flow-video`) in one vertical frosted-glass ranking column (`x = 56..930`, `y = 344..1494`).
- **Douyin & Multi-Phone Safe Zone**:
  - Top `150px` clear for Douyin navigation/search bar
  - Right `150px` (`x = 930..1080`) clear for like/comment/bookmark/share buttons
  - Bottom `380px` (`y = 1540..1920`) clear for author/caption overlay (all 32 bars and the intraday progress bar sit above `y = 1538`)
  - Left `56px` breathing margin protects sector rank pills and names even on tall `19.5:9` / `20:9` phone screens
- **Zero-Blank Opening (`frame = 0`)**: Starts immediately with the complete header, `09:30` auction state, live three-market turnover, and all 32 opening bars visibly populated.
- **Signed Inflow / Outflow Styling & Sublinear Bar Scaling**:
  - **Net Inflow (`+`)**: Solid flat frosted-glass gradient bar in each sector's high-contrast hue with crimson tabular numerals.
  - **Net Outflow (`−`)**: Translucent bar overlaid with subtle diagonal frosted stripes and an emerald-green left accent border with emerald tabular numerals.
  - **Sublinear Scale (`^0.65`)**: Keeps smaller-flow sectors cleanly readable alongside `#1` (`+90.37亿`) on mobile screens.
- **52-Second Pacing Aligned with `daily-sector-flow-video`**:
  - `0.0s–1.0s`: `09:30` opening call-auction hold
  - `1.0s–3.0s`: `09:30 → 09:31` first-minute inflow emergence transition
  - `3.0s–25.0s`: Morning session (`09:31–11:30`, 120 minutes over 22s)
  - `25.0s–27.0s`: Midday lunch break (`11:30`, 2s hold)
  - `27.0s–49.0s`: Afternoon session (`13:01–15:00`, 120 minutes over 22s)
  - `49.0s–52.0s`: `15:00` closing freeze & highlight footer (3s hold)

## Data Scope

- **Date**: `2026-12-02` (周三)
- **Tracked Universe**: 32 core A-share sectors (`19` industry + `13` concept) × 240 intraday minutes (`09:31–15:00`)
- **Three-Market Turnover**: `162.40亿` (`09:30`) → `18,350.11亿` (`15:00`, 沪深京行情口径)
- **Data Source**: Eastmoney / MX (`东方财富 / 妙想 MX`)

## Quick Start

```bash
npm install
npm run typecheck
npm run dev
```

## Render Commands

Render the full `1080×1920` (9:16) 60fps 52s MP4 video (`3120` frames):

```bash
npm run build
```

Render individual keyframe stills and Douyin safe-area check:

```bash
npm run still:frame0
npm run still:morning
npm run still:lunch
npm run still:finale
npm run still:safearea
```
