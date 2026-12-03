# A-Share Sector Capital Flow Ranking Animation (`2026-12-02`)

A Remotion bar-chart race animation visualizing real-time intraday A-share sector net capital flow on **2026-12-02 (Wednesday, 09:30–15:00)** across **all 32 curated core sectors** (`19` industries + `13` concepts) from `daily-sector-flow-video`, displayed simultaneously in a dual-column (`#1–#16` | `#17–#32`) frosted-glass board at **1920×1080 · 60fps · 52 seconds**.

## Visual & Motion Highlights

- **All 32 Core Sectors Simultaneously (`#1–#16` | `#17–#32`)**: Displays all 32 curated sectors (matching `daily-sector-flow-video` with the 10 overlapping/duplicate codes filtered out) across two side-by-side frosted-glass panels with smooth cross-column rank transitions.
- **Zero-Blank Opening (`frame = 0`)**: Starts immediately with the complete dual-column board, `09:30` auction state, live three-market turnover, and all 32 opening bars visibly populated.
- **Signed Inflow / Outflow Styling & Sublinear Bar Scaling**:
  - **Net Inflow (`+`)**: Solid flat frosted-glass gradient bar in each sector's high-contrast hue with crimson tabular numerals.
  - **Net Outflow (`−`)**: Translucent bar overlaid with subtle diagonal frosted stripes and an emerald-green left accent border with emerald tabular numerals.
  - **Sublinear Scale (`^0.65`)**: Keeps smaller-flow mid-table sectors cleanly readable alongside `#1` (`+90.37亿`) while both columns share a unified global reference scale.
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
