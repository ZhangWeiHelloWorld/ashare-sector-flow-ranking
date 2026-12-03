import rawData from './data/sectorFlow20261202.json';

export interface SectorSeries {
  code: string;
  name: string;
  kind: string;
  color: string;
  closeYi: number;
  minYi: number;
  maxYi: number;
  pointsYi: number[];
}

export interface FlowDataset {
  date: string;
  weekday: string;
  scope: string;
  source: string;
  industryCount: number;
  conceptCount: number;
  openTurnoverYi: number;
  closeTurnoverYi: number;
  times: string[];
  turnoverYi: number[];
  sectors: SectorSeries[];
}

export const dataset = rawData as FlowDataset;

export const FPS = 60;
export const SECONDS = 52;
export const TOTAL_FRAMES = FPS * SECONDS; // 3120 frames
export const TOP_N = 32;
export const COL_ROWS = 16;

export const OPENING_HOLD = 1.0; // 0.0s - 1.0s: 09:30 集合竞价开盘
export const OPENING_END = 3.0; // 1.0s - 3.0s: 09:30 -> 09:31 首分钟资金涌入平滑过渡
export const MORNING_END = 25.0; // 3.0s - 25.0s: 上午 120 分钟回放 (22.0s)
export const AFTERNOON_START = 27.0; // 25.0s - 27.0s: 午间休市暂停 (2.0s)
export const MARKET_CLOSE = 49.0; // 27.0s - 49.0s: 下午 120 分钟回放 (22.0s), 49.0s-52.0s 收盘定格 3.0s

export type SessionTone = 'open' | 'live' | 'lunch' | 'close';

export interface MarketMoment {
  mFloat: number;
  minuteIndex: number;
  openProgress: number;
  clock: string;
  session: string;
  sessionTone: SessionTone;
  progress: number;
}

export interface BarFrameState {
  code: string;
  name: string;
  kind: string;
  color: string;
  valueYi: number; // signed actual interpolated value in 亿元
  smoothAbsYi: number; // smoothed |valueYi| for bar width
  isPositive: boolean;
  rank: number; // integer 0..31 rank at this frame
  smoothRank: number; // smoothly interpolated continuous rank 0..31
  opacity: number;
}

export interface FrameSnapshot {
  minuteIndex: number;
  timeLabel: string;
  sessionLabel: string;
  sessionTone: SessionTone;
  isAuction: boolean;
  progress: number;
  turnoverYi: number;
  inflowCount: number;
  outflowCount: number;
  maxAbsScaleYi: number;
  bars: BarFrameState[];
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const smoothstep = (x: number): number => {
  const p = clamp(x, 0, 1);
  return p * p * (3 - 2 * p);
};

export function marketAt(t: number): MarketMoment {
  if (t < OPENING_HOLD) {
    return {
      mFloat: 0,
      minuteIndex: 0,
      openProgress: 0,
      clock: '09:30',
      session: '开市 · 集合竞价',
      sessionTone: 'open',
      progress: 0,
    };
  }
  if (t < OPENING_END) {
    const p = (t - OPENING_HOLD) / (OPENING_END - OPENING_HOLD);
    return {
      mFloat: 0,
      minuteIndex: 0,
      openProgress: p,
      clock: p < 0.5 ? '09:30' : '09:31',
      session: p < 0.5 ? '开市 · 集合竞价' : '开盘 · 首分钟涌入',
      sessionTone: 'open',
      progress: p / 240,
    };
  }
  if (t < MORNING_END) {
    const mFloat = ((t - OPENING_END) / (MORNING_END - OPENING_END)) * 119;
    const minuteIndex = Math.min(119, Math.round(mFloat));
    return {
      mFloat,
      minuteIndex,
      openProgress: 1,
      clock: dataset.times[minuteIndex],
      session: '上午交易',
      sessionTone: 'live',
      progress: (mFloat + 1) / 240,
    };
  }
  if (t < AFTERNOON_START) {
    return {
      mFloat: 119,
      minuteIndex: 119,
      openProgress: 1,
      clock: '11:30',
      session: '午间休市 · 13:01继续',
      sessionTone: 'lunch',
      progress: 0.5,
    };
  }
  if (t < MARKET_CLOSE) {
    const mFloat = 120 + ((t - AFTERNOON_START) / (MARKET_CLOSE - AFTERNOON_START)) * 119;
    const minuteIndex = Math.min(239, Math.round(mFloat));
    return {
      mFloat,
      minuteIndex,
      openProgress: 1,
      clock: dataset.times[minuteIndex],
      session: '下午交易',
      sessionTone: 'live',
      progress: (mFloat + 1) / 240,
    };
  }
  return {
    mFloat: 239,
    minuteIndex: 239,
    openProgress: 1,
    clock: '15:00',
    session: '收盘定格',
    sessionTone: 'close',
    progress: 1,
  };
}

function buildTimeline(): FrameSnapshot[] {
  const sectors = dataset.sectors.slice(0, TOP_N);
  const totalMinutes = dataset.times.length; // 240 (09:31..15:00)

  const smoothRankMap = new Map<string, number>();
  const smoothAbsMap = new Map<string, number>();

  // Initialize from minute 0 so frame 0 renders all 32 sectors immediately
  const initSorted = [...sectors].sort((a, b) => b.pointsYi[0] - a.pointsYi[0]);
  initSorted.forEach((s, idx) => {
    smoothRankMap.set(s.code, idx);
    smoothAbsMap.set(s.code, Math.abs(s.pointsYi[0]) * 0.28);
  });

  const initMaxAbs = Math.max(...sectors.map((s) => Math.abs(s.pointsYi[0])));
  let smoothMaxAbsScale = Math.max(8, initMaxAbs * 1.06);

  const scaleAlphaLive = 1 - Math.exp(-6 / FPS);
  const scaleAlphaClose = 1 - Math.exp(-16 / FPS);
  const rankAlphaLive = 1 - Math.exp(-16 / FPS);
  const rankAlphaClose = 1 - Math.exp(-22 / FPS);
  const valAlphaLive = 1 - Math.exp(-10 / FPS);
  const valAlphaClose = 1 - Math.exp(-18 / FPS);

  const snapshots: FrameSnapshot[] = [];

  for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
    const t = frame / FPS;
    const at = marketAt(t);
    const isClosing = t >= MARKET_CLOSE;
    const smoothOpen = smoothstep(at.openProgress);

    const m0 = Math.floor(at.mFloat);
    const m1 = Math.min(totalMinutes - 1, m0 + 1);
    const frac = at.mFloat - m0;

    const turnoverYi =
      at.openProgress < 1
        ? dataset.openTurnoverYi + (dataset.turnoverYi[0] - dataset.openTurnoverYi) * smoothOpen
        : isClosing
          ? dataset.closeTurnoverYi
          : dataset.turnoverYi[m0] + (dataset.turnoverYi[m1] - dataset.turnoverYi[m0]) * frac;

    let inflowCount = 0;
    let outflowCount = 0;
    let frameMaxAbs = 8;

    const currentValues = sectors.map((s) => {
      const discreteVal = s.pointsYi[at.minuteIndex];
      if (discreteVal > 0) inflowCount++;
      else if (discreteVal < 0) outflowCount++;

      if (at.openProgress < 1) {
        const base = s.pointsYi[0];
        frameMaxAbs = Math.max(frameMaxAbs, Math.abs(base));
        return {
          sector: s,
          sortVal: base,
          displayVal: base * smoothOpen,
          targetAbsVal: Math.abs(base) * (0.28 + 0.72 * smoothOpen),
          isPositive: base >= 0,
        };
      }

      const v0 = s.pointsYi[m0];
      const v1 = s.pointsYi[m1];
      const val = isClosing ? s.closeYi : v0 + (v1 - v0) * frac;
      frameMaxAbs = Math.max(frameMaxAbs, Math.abs(val));
      return {
        sector: s,
        sortVal: val,
        displayVal: val,
        targetAbsVal: Math.abs(val),
        isPositive: val >= 0,
      };
    });

    // Sort all 32 sectors descending by signed net flow
    currentValues.sort((a, b) => b.sortVal - a.sortVal);

    const targetMaxAbsScale = frameMaxAbs * 1.06;
    const scaleAlpha = isClosing ? scaleAlphaClose : scaleAlphaLive;
    smoothMaxAbsScale += (targetMaxAbsScale - smoothMaxAbsScale) * scaleAlpha;

    const rankAlpha = isClosing ? rankAlphaClose : rankAlphaLive;
    const valAlpha = isClosing ? valAlphaClose : valAlphaLive;

    const bars: BarFrameState[] = currentValues.map((item, rankIdx) => {
      const code = item.sector.code;
      const prevRank = smoothRankMap.get(code) ?? rankIdx;
      const prevAbs = smoothAbsMap.get(code) ?? item.targetAbsVal;

      const nextRank = frame === 0 ? prevRank : prevRank + (rankIdx - prevRank) * rankAlpha;
      const nextAbs = frame === 0 ? prevAbs : prevAbs + (item.targetAbsVal - prevAbs) * valAlpha;

      smoothRankMap.set(code, nextRank);
      smoothAbsMap.set(code, nextAbs);

      return {
        code,
        name: item.sector.name,
        kind: item.sector.kind,
        color: item.sector.color,
        valueYi: item.displayVal,
        smoothAbsYi: nextAbs,
        isPositive: item.isPositive,
        rank: rankIdx,
        smoothRank: nextRank,
        opacity: 1,
      };
    });

    snapshots.push({
      minuteIndex: at.minuteIndex,
      timeLabel: at.clock,
      sessionLabel: at.session,
      sessionTone: at.sessionTone,
      isAuction: at.openProgress === 0,
      progress: at.progress,
      turnoverYi,
      inflowCount,
      outflowCount,
      maxAbsScaleYi: smoothMaxAbsScale,
      bars,
    });
  }

  return snapshots;
}

export const TIMELINE: FrameSnapshot[] = buildTimeline();
