# A-Share Sector Capital Flow Ranking Animation (`2026-12-02`)

A Remotion bar-chart race animation visualizing real-time intraday A-share sector net capital inflow on **2026-12-02 (Wednesday, 09:30–15:00)** across the curated **32 core sectors** (`19` industries + `13` concepts) from `daily-sector-flow-video`, rendered at **1920×1080 · 60fps · 52 seconds**.

## Visual & Motion Highlights

- **Zero-Blank Opening (`frame = 0`)**: Starts immediately with the full frosted-glass ranking board, `09:30` auction state, live three-market turnover, and the opening Top 7 bars visibly populated—zero blank or empty intro frames.
- **32 Curated Core Sectors & High-Contrast Palette**: Matches `daily-sector-flow-video` by filtering out the 10 overlapping/duplicate sector codes (`BK0917`, `BK0891`, `BK1136`, `BK0448`, `BK1033`, `BK0968`, `BK0579`, `BK1138`, `BK0737`, `BK1134`). Each sector has an explicit high-contrast hue so newly entering sectors and rank overtakes stand out unmistakably.
- **52-Second Pacing Aligned with `daily-sector-flow-video`**:
  - `0.0s–1.0s`: `09:30` opening call-auction hold
  - `1.0s–3.0s`: `09:30 → 09:31` first-minute inflow emergence transition
  - `3.0s–25.0s`: Morning session (`09:31–11:30`, 120 minutes over 22s)
  - `25.0s–27.0s`: Midday lunch break (`11:30`, 2s hold)
  - `27.0s–49.0s`: Afternoon session (`13:01–15:00`, 120 minutes over 22s)
  - `49.0s–52.0s`: `15:00` closing freeze & summary callout banner (3s hold)
- **Light Frosted-Glass Theme**: Matches `daily-sector-flow-video` (`#f4f8ff → #ffffff → #effcf8`) with ambient radial glows, diagonal white light beam, 48 floating luminous particles, `.frost` glass containers, and `Nunito` tabular numerals.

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

Render the full `1920×1080` 60fps 52s MP4 video (`3120` frames):

```bash
npm run build
```

Render individual keyframe stills for inspection:

```bash
npm run still:frame0
npm run still:open
npm run still:morning
npm run still:lunch
npm run still:overtake
npm run still:finale
```
