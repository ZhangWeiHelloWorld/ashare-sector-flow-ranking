import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Background} from './components/Background';
import {
  BarFrameState,
  COL_ROWS,
  dataset,
  MARKET_CLOSE,
  SessionTone,
  TIMELINE,
  TOP_N,
} from './simulation';
import './style.css';

const C = {
  ink: '#263853',
  muted: '#60728c',
  red: '#b83453',
  green: '#12705a',
  blue: '#4669b7',
  amber: '#b45309',
};

function formatTurnover(yi: number): string {
  return yi.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function sessionPillStyle(tone: SessionTone): {bg: string; color: string} {
  if (tone === 'close') {
    return {bg: 'rgba(225, 29, 72, 0.12)', color: C.red};
  }
  if (tone === 'lunch') {
    return {bg: 'rgba(217, 119, 6, 0.14)', color: C.amber};
  }
  return {bg: 'rgba(70, 105, 183, 0.12)', color: C.blue};
}

interface PositionedBar {
  bar: BarFrameState;
  y: number;
  opacity: number;
}

const ROW_TOP = 5;
const ROW_PITCH = 43;
const ROW_HEIGHT = 36;
const BAR_HEIGHT = 28;
const MAX_BAR_WIDTH = 564;

function getColumnBars(
  bars: BarFrameState[],
  colIndex: 0 | 1,
): PositionedBar[] {
  const result: PositionedBar[] = [];

  for (const bar of bars) {
    const sr = bar.smoothRank;
    if (colIndex === 0) {
      if (sr <= COL_ROWS - 1) {
        result.push({
          bar,
          y: ROW_TOP + sr * ROW_PITCH,
          opacity: 1,
        });
      } else if (sr < COL_ROWS) {
        const u = sr - (COL_ROWS - 1);
        if (u < 0.5) {
          result.push({
            bar,
            y: ROW_TOP + (COL_ROWS - 1 + u * 0.6) * ROW_PITCH,
            opacity: Math.max(0, 1 - u * 2),
          });
        }
      }
    } else {
      if (sr >= COL_ROWS) {
        result.push({
          bar,
          y: ROW_TOP + (sr - COL_ROWS) * ROW_PITCH,
          opacity: 1,
        });
      } else if (sr > COL_ROWS - 1) {
        const u = sr - (COL_ROWS - 1);
        if (u >= 0.5) {
          result.push({
            bar,
            y: ROW_TOP + (-(1 - u) * 0.6) * ROW_PITCH,
            opacity: Math.max(0, (u - 0.5) * 2),
          });
        }
      }
    }
  }

  return result;
}

const SectorRow: React.FC<{
  item: PositionedBar;
  maxAbsScaleYi: number;
  isAuction: boolean;
}> = ({item, maxAbsScaleYi, isAuction}) => {
  const {bar, y, opacity} = item;
  const norm = Math.pow(Math.min(1, bar.smoothAbsYi / maxAbsScaleYi), 0.65);
  const barWidth = Math.max(14, norm * MAX_BAR_WIDTH);
  const isTop3 = bar.rank < 3;

  const rankBadgeBg =
    bar.rank === 0
      ? 'rgba(225, 29, 72, 0.14)'
      : isTop3
        ? 'rgba(70, 105, 183, 0.14)'
        : 'rgba(96, 114, 140, 0.1)';
  const rankBadgeColor =
    bar.rank === 0 ? C.red : isTop3 ? C.blue : C.muted;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: y,
        height: ROW_HEIGHT,
        padding: '0 4px',
        borderRadius: 10,
        background: 'rgba(251, 253, 255, 0.99)',
        display: 'flex',
        alignItems: 'center',
        opacity,
        zIndex: 40 - Math.min(39, bar.rank),
        willChange: 'transform, opacity',
      }}
    >
      {/* Rank Pill (#1 .. #32) */}
      <div
        className="numeral"
        style={{
          width: 38,
          height: 24,
          borderRadius: 999,
          background: rankBadgeBg,
          color: rankBadgeColor,
          fontSize: 12.5,
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginRight: 6,
        }}
      >
        #{bar.rank + 1}
      </div>

      {/* Colored Indicator Dot */}
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: '50%',
          background: bar.color,
          boxShadow: `0 0 8px ${bar.color}66`,
          flexShrink: 0,
          marginRight: 6,
        }}
      />

      {/* Sector Name */}
      <div
        style={{
          width: 112,
          paddingRight: 10,
          fontSize: 18.5,
          fontWeight: 700,
          color: C.ink,
          textAlign: 'right',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          lineHeight: 1.1,
        }}
      >
        {bar.name}
      </div>

      {/* Horizontal Bar (Solid for Net Inflow, Green-Accent Striped for Net Outflow) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: 1,
        }}
      >
        {bar.isPositive ? (
          <div
            style={{
              width: barWidth,
              height: BAR_HEIGHT,
              borderRadius: 10,
              background: `linear-gradient(90deg, ${bar.color}d8 0%, ${bar.color}f5 100%)`,
              border: '1.3px solid rgba(255, 255, 255, 0.85)',
              boxShadow: `0 4px 12px ${bar.color}26, inset 0 1px 0 rgba(255, 255, 255, 0.55)`,
            }}
          />
        ) : (
          <div
            style={{
              width: barWidth,
              height: BAR_HEIGHT,
              borderRadius: 10,
              backgroundColor: `${bar.color}b8`,
              backgroundImage:
                'repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.28) 0px, rgba(255, 255, 255, 0.28) 5px, transparent 5px, transparent 10px)',
              border: '1.3px solid rgba(16, 185, 129, 0.55)',
              borderLeft: '4px solid #10b981',
              boxShadow: '0 4px 10px rgba(16, 185, 129, 0.14)',
            }}
          />
        )}

        {/* Signed Value Label */}
        {isAuction ? (
          <div
            style={{
              marginLeft: 10,
              fontSize: 14,
              fontWeight: 700,
              color: C.muted,
              whiteSpace: 'nowrap',
            }}
          >
            集合竞价
          </div>
        ) : (
          <div
            className="numeral"
            style={{
              marginLeft: 10,
              fontSize: 17,
              fontWeight: 800,
              color: bar.isPositive ? C.red : C.green,
              whiteSpace: 'nowrap',
              letterSpacing: -0.2,
            }}
          >
            {bar.isPositive
              ? `+${bar.valueYi.toFixed(2)}`
              : `−${Math.abs(bar.valueYi).toFixed(2)}`}
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: C.muted,
                marginLeft: 2,
              }}
            >
              亿
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const SectorFlowRanking: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const snap = TIMELINE[Math.min(TIMELINE.length - 1, frame)];
  const pillColors = sessionPillStyle(snap.sessionTone);

  const leftBars = getColumnBars(snap.bars, 0);
  const rightBars = getColumnBars(snap.bars, 1);

  // Closing summary banner appears cleanly at 15:00 close (48.8s .. 52.0s)
  const finaleStartFrame = Math.round((MARKET_CLOSE - 0.2) * fps);
  const finaleSpring = spring({
    frame: Math.max(0, frame - finaleStartFrame),
    fps,
    config: {damping: 18, stiffness: 120, mass: 0.9},
  });
  const finaleOpacity = frame >= finaleStartFrame ? finaleSpring : 0;
  const finaleY = interpolate(finaleOpacity, [0, 1], [28, 0]);

  return (
    <AbsoluteFill style={{overflow: 'hidden', color: C.ink}}>
      {/* Luminous light frosted-glass water background (consistent with daily-sector-flow-video) */}
      <Background t={t} />

      <AbsoluteFill>
        {/* ================= TOP-LEFT HEADER & TELEMETRY (VISIBLE AT FRAME 0) ================= */}
        <div
          style={{
            position: 'absolute',
            left: 48,
            top: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 17,
              fontWeight: 600,
              color: C.muted,
            }}
          >
            <span style={{color: C.ink, fontWeight: 700}}>
              板块主力资金流向全景排行榜
            </span>
            <span>·</span>
            <span>
              {TOP_N}核心板块 ({dataset.industryCount}行业 · {dataset.conceptCount}
              概念)
            </span>
            <span>·</span>
            <span>单位：亿元</span>
            <span>·</span>
            <span className="numeral">
              {dataset.date} {dataset.weekday}
            </span>
          </div>

          <div
            className="frost-pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 16,
              padding: '7px 18px',
              borderRadius: 14,
              width: 'fit-content',
            }}
          >
            <div style={{display: 'flex', alignItems: 'baseline', gap: 8}}>
              <span style={{fontSize: 15, fontWeight: 600, color: C.muted}}>
                沪深京累计成交额
              </span>
              <span
                className="numeral"
                style={{fontSize: 22, fontWeight: 800, color: C.ink}}
              >
                {formatTurnover(snap.turnoverYi)}
              </span>
              <span style={{fontSize: 14, fontWeight: 600, color: C.muted}}>
                亿
              </span>
            </div>

            <div
              style={{
                width: 1.5,
                height: 18,
                background: 'rgba(96, 114, 140, 0.22)',
              }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  color: C.red,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#e11d48',
                  }}
                />
                净流入 <span className="numeral">{snap.inflowCount}</span>
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  color: C.green,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#10b981',
                  }}
                />
                净流出 <span className="numeral">{snap.outflowCount}</span>
              </span>
            </div>

            <div
              style={{
                width: 1.5,
                height: 18,
                background: 'rgba(96, 114, 140, 0.22)',
              }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontSize: 13.5,
                fontWeight: 700,
                color: C.muted,
              }}
            >
              <span style={{display: 'inline-flex', alignItems: 'center', gap: 5}}>
                <span
                  style={{
                    width: 18,
                    height: 11,
                    borderRadius: 4,
                    background: '#e11d48',
                  }}
                />
                实心柱 净流入
              </span>
              <span style={{display: 'inline-flex', alignItems: 'center', gap: 5}}>
                <span
                  style={{
                    width: 18,
                    height: 11,
                    borderRadius: 4,
                    backgroundColor: '#4f46e5b8',
                    backgroundImage:
                      'repeating-linear-gradient(-45deg, rgba(255,255,255,0.38) 0px, rgba(255,255,255,0.38) 3px, transparent 3px, transparent 6px)',
                    borderLeft: '3px solid #10b981',
                  }}
                />
                绿边斜纹 净流出
              </span>
            </div>
          </div>
        </div>

        {/* ================= TOP-RIGHT GIANT TRADING CLOCK ================= */}
        <div
          style={{
            position: 'absolute',
            right: 48,
            top: 14,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
          }}
        >
          <div
            className="numeral"
            style={{
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 0.94,
              letterSpacing: -2,
              color: C.ink,
              textShadow: '0 6px 24px rgba(70, 105, 183, 0.1)',
            }}
          >
            {snap.timeLabel}
          </div>
          <div
            style={{
              marginTop: 6,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                padding: '3px 11px',
                borderRadius: 999,
                background: pillColors.bg,
                color: pillColors.color,
              }}
            >
              {snap.sessionLabel}
            </span>
            <span
              className="numeral"
              style={{
                fontSize: 13.5,
                fontWeight: 700,
                letterSpacing: 3.2,
                color: C.muted,
              }}
            >
              CAPITAL FLOW RACE
            </span>
          </div>
        </div>

        {/* ================= DUAL-COLUMN 32-SECTOR FROSTED BOARD ================= */}
        <div
          style={{
            position: 'absolute',
            left: 48,
            right: 48,
            top: 130,
            height: 782,
            display: 'flex',
            gap: 20,
          }}
        >
          {[
            {title: '排名 #1 — #16', items: leftBars},
            {title: '排名 #17 — #32', items: rightBars},
          ].map((col, idx) => (
            <div
              key={idx}
              className="frost"
              style={{
                width: 902,
                height: 782,
                borderRadius: 24,
                padding: '14px 20px',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              {/* Column Sub-Header */}
              <div
                style={{
                  height: 24,
                  marginBottom: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexShrink: 0,
                }}
              >
                <span
                  className="numeral"
                  style={{fontSize: 14, fontWeight: 800, color: C.ink}}
                >
                  {col.title}
                </span>
                <span
                  className="numeral"
                  style={{fontSize: 12.5, fontWeight: 700, color: C.muted}}
                >
                  按绝对净额幂次比例显示 · 最大参考值 ±
                  {Math.round(snap.maxAbsScaleYi)}亿
                </span>
              </div>

              {/* Bars Viewport (16 rows per column) */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 716,
                  overflow: 'hidden',
                }}
              >
                {col.items.map((item) => (
                  <SectorRow
                    key={item.bar.code}
                    item={item}
                    maxAbsScaleYi={snap.maxAbsScaleYi}
                    isAuction={snap.isAuction}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ================= INTRADAY TRADING TIMELINE PROGRESS BAR ================= */}
        <div
          style={{
            position: 'absolute',
            left: 48,
            right: 48,
            top: 922,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 6,
              borderRadius: 999,
              background: 'rgba(70, 105, 183, 0.14)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.max(0, Math.min(100, snap.progress * 100))}%`,
                height: '100%',
                borderRadius: 999,
                background:
                  snap.sessionTone === 'close'
                    ? 'linear-gradient(90deg, #4669b7 0%, #e11d48 100%)'
                    : 'linear-gradient(90deg, #38bdf8 0%, #4669b7 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 0,
                bottom: 0,
                width: 2,
                background: 'rgba(255, 255, 255, 0.9)',
              }}
            />
          </div>
          <div
            className="numeral"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12,
              fontWeight: 700,
              color: C.muted,
            }}
          >
            <span>09:30</span>
            <span>11:30 / 13:00</span>
            <span>15:00</span>
          </div>
        </div>

        {/* ================= CLOSING SUMMARY CALLOUT CARD ================= */}
        {finaleOpacity > 0.005 && (
          <div
            className="frost"
            style={{
              position: 'absolute',
              left: 48,
              right: 48,
              bottom: 18,
              height: 92,
              borderRadius: 20,
              padding: '14px 26px 14px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 5,
              opacity: finaleOpacity,
              transform: `translateY(${finaleY}px)`,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 6,
                background: 'linear-gradient(180deg, #e11d48 0%, #f43f5e 100%)',
              }}
            />
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: C.ink,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span style={{color: C.red}}>华为概念</span>
              <span>：午后强势逆袭，从早盘最低</span>
              <span className="numeral" style={{color: C.green}}>
                -27.31亿
              </span>
              <span>飙升至</span>
              <span className="numeral" style={{color: C.red}}>
                +90.37亿
              </span>
              <span>登顶 32 板块榜首</span>
            </div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: C.muted,
              }}
            >
              2026-12-02 周三 · 沪深京三市总成交额{' '}
              <span className="numeral" style={{color: C.ink, fontWeight: 700}}>
                18,350.11 亿元
              </span>{' '}
              · 32核心板块 20净流入 / 12净流出 · 净流出居前：新能源车 (-25.58亿)、锂电池概念
              (-19.52亿) · 数据来源：{dataset.source}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
