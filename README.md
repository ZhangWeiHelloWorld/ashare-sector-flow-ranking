# A-Share Sector Capital Flow Ranking Animation (`2026-12-02`)

A Remotion bar-chart race animation visualizing real-time intraday A-share sector net capital inflow on **2026-12-02 (Wednesday, 09:31–15:00)**, combining a smooth horizontal ranking race structure with a bright frosted-glass flat aesthetic.

## Visual & Motion Highlights

- **Light Frosted-Glass Palette**: Matches `daily-sector-flow-video` (`#f4f8ff → #ffffff → #effcf8`) with soft sky-blue & mint ambient radial glows, diagonal white light beam, 48 floating luminous particles, and frosted-glass (`.frost`) containers.
- **Flat Glass Ranking Bars**: Left column displays sector names with color indicators and sector codes/types (`概念` / `行业`); right column renders flat frosted-glass horizontal bars with dynamic scale gridlines and smooth tabular-nums (`Nunito`) value labels.
- **Smooth Intraday Overtakes**: Precomputed per-frame exponential smoothing (`src/simulation.ts`) drives silky Y-axis rank transitions, dynamic x-axis rescaling, and smooth entry/exit opacity across all 240 trading minutes (`09:31–15:00`).
- **Live Market Telemetry**: Header displays live three-market cumulative turnover (`162.40亿 → 18,350.11亿`), net inflow/outflow sector counts across 42 tracked sectors, and a large tabular trading clock.
- **Three-Act Structure**:
  1. **Intro Reveal** (`0.0s–2.0s`): Staggered title reveal over the luminous canvas.
  2. **Intraday Capital Flow Race** (`1.8s–10.2s`): Live Top 7 sector ranking race from `09:31` to `15:00`.
  3. **Closing Summary Banner** (`10.2s–12.0s`): Frosted-glass finale callout highlighting Huawei Concept's afternoon reversal (`-27.31亿 → +90.37亿`) and market close stats.

## Data Scope

- **Date**: `2026-12-02` (周三)
- **Tracked Universe**: 42 A-share industry & concept sectors × 240 intraday minutes (`09:31–15:00`)
- **Three-Market Turnover**: `18,350.11 亿元` (沪深京行情口径)
- **Data Source**: Eastmoney / MX (`东方财富 / 妙想 MX`)

## Quick Start

```bash
npm install
npm run typecheck
npm run dev
```

## Render Commands

Render the full `1920×1080` 30fps MP4 video:

```bash
npm run build
```

Render individual keyframe stills for inspection:

```bash
npm run still:intro
npm run still:morning
npm run still:midday
npm run still:overtake
npm run still:finale
```
