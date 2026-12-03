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
  openTurnoverYi: number;
  closeTurnoverYi: number;
  times: string[];
  turnoverYi: number[];
  sectors: SectorSeries[];
}

export const dataset = rawData as FlowDataset;

export const FPS = 30;
export const TOTAL_FRAMES = 360; // 12.0s at 30fps
export const TOP_N = 7;

export const RACE_START_FRAME = 54; // 1.8s: bars emerge as intro fades
export const RACE_END_FRAME = 306; // 10.2s: reaches 15:00 close, then 1.8s finale hold

export interface BarFrameState {
  code: string;
  name: string;
  kind: string;
  color: string;
  valueYi: number; // actual interpolated value in 亿元
  smoothValueYi: number; // smoothed value for bar width
  rank: number; // integer 0-based rank at this frame
  smoothRank: number; // smoothly interpolated Y slot
  opacity: number; // smoothly faded in/out for Top N membership
}

export interface FrameSnapshot {
  minuteIndex: number;
  timeLabel: string;
  sessionLabel: string;
  turnoverYi: number;
  inflowCount: number;
  outflowCount: number;
  maxScaleYi: number;
  bars: BarFrameState[];
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function buildTimeline(): FrameSnapshot[] {
  const sectors = dataset.sectors;
  const totalMinutes = dataset.times.length; // 240 (09:31..15:00)

  // Persistent smoothed state across frames
  const smoothRankMap = new Map<string, number>();
  const smoothValMap = new Map<string, number>();
  const smoothOpacityMap = new Map<string, number>();

  // Initialize from minute 0
  const initSorted = [...sectors].sort((a, b) => b.pointsYi[0] - a.pointsYi[0]);
  initSorted.forEach((s, idx) => {
    smoothRankMap.set(s.code, Math.min(idx, TOP_N + 0.6));
    smoothValMap.set(s.code, Math.max(0, s.pointsYi[0]));
    smoothOpacityMap.set(s.code, idx < TOP_N ? 1 : 0);
  });

  let smoothMaxScale = Math.max(10, initSorted[0].pointsYi[0] * 1.12);

  const snapshots: FrameSnapshot[] = [];

  for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
    // Map frame to fractional minute index [0, 239]
    const raceProgress = clamp(
      (frame - RACE_START_FRAME) / (RACE_END_FRAME - RACE_START_FRAME),
      0,
      1,
    );
    // Slight ease on very start & end of race for silky motion
    const curvedProgress =
      raceProgress <= 0
        ? 0
        : raceProgress >= 1
          ? 1
          : 0.92 * raceProgress + 0.08 * easeInOutCubic(raceProgress);

    const mFloat = curvedProgress * (totalMinutes - 1);
    const m0 = Math.floor(mFloat);
    const m1 = Math.min(totalMinutes - 1, m0 + 1);
    const frac = mFloat - m0;

    // Exact minute index for discrete clock & counts
    const minuteIndex = Math.round(mFloat);
    const timeLabel = dataset.times[minuteIndex];
    const sessionLabel =
      minuteIndex === totalMinutes - 1
        ? '收盘定格'
        : timeLabel <= '11:30'
          ? '早盘实时'
          : '午盘实时';

    const turnoverYi =
      dataset.turnoverYi[m0] + (dataset.turnoverYi[m1] - dataset.turnoverYi[m0]) * frac;

    let inflowCount = 0;
    let outflowCount = 0;

    const currentValues = sectors.map((s) => {
      const v0 = s.pointsYi[m0];
      const v1 = s.pointsYi[m1];
      const val = v0 + (v1 - v0) * frac;
      const discreteVal = s.pointsYi[minuteIndex];
      if (discreteVal > 0) inflowCount++;
      else if (discreteVal < 0) outflowCount++;
      return {sector: s, val};
    });

    // Sort descending by net inflow
    currentValues.sort((a, b) => b.val - a.val);

    const leaderVal = Math.max(8, currentValues[0].val);
    const targetMaxScale = leaderVal * 1.06;
    // Faster convergence near the end so closing frame settles crisply
    const scaleAlpha = frame >= RACE_END_FRAME ? 0.35 : 0.16;
    smoothMaxScale += (targetMaxScale - smoothMaxScale) * scaleAlpha;

    const rankAlpha = frame >= RACE_END_FRAME ? 0.34 : 0.22;
    const valAlpha = frame >= RACE_END_FRAME ? 0.38 : 0.28;

    const bars: BarFrameState[] = [];

    currentValues.forEach((item, rankIdx) => {
      const code = item.sector.code;
      const isVisible = rankIdx < TOP_N && item.val > 0;
      const targetRank = isVisible ? rankIdx : TOP_N + 1.25;
      const targetOpacity = isVisible ? 1 : 0;
      const targetVal = Math.max(0, item.val);

      const prevRank = smoothRankMap.get(code) ?? TOP_N + 1.25;
      const prevVal = smoothValMap.get(code) ?? targetVal;
      const prevOp = smoothOpacityMap.get(code) ?? 0;

      // If entering from invisible, start just below slot 7 so it glides in cleanly
      const startRank = prevOp < 0.02 && isVisible ? TOP_N + 0.45 : prevRank;
      const nextRank = startRank + (targetRank - startRank) * rankAlpha;
      const nextVal = prevVal + (targetVal - prevVal) * valAlpha;
      const opAlpha = frame >= RACE_END_FRAME ? 0.42 : isVisible ? 0.26 : 0.44;
      const nextOp = prevOp + (targetOpacity - prevOp) * opAlpha;

      smoothRankMap.set(code, nextRank);
      smoothValMap.set(code, nextVal);
      smoothOpacityMap.set(code, nextOp);

      if (nextOp > 0.03) {
        bars.push({
          code,
          name: item.sector.name,
          kind: item.sector.kind,
          color: item.sector.color,
          valueYi: frame >= RACE_END_FRAME ? item.sector.closeYi : item.val,
          smoothValueYi: nextVal,
          rank: rankIdx,
          smoothRank: nextRank,
          opacity: nextOp,
        });
      }
    });

    snapshots.push({
      minuteIndex,
      timeLabel,
      sessionLabel,
      turnoverYi: frame >= RACE_END_FRAME ? dataset.closeTurnoverYi : turnoverYi,
      inflowCount,
      outflowCount,
      maxScaleYi: smoothMaxScale,
      bars,
    });
  }

  return snapshots;
}

export const TIMELINE: FrameSnapshot[] = buildTimeline();
