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

function getNiceStep(maxVal: number): number {
  const rough = maxVal / 4;
  if (rough <= 2) return 2;
  if (rough <= 5) return 5;
  if (rough <= 10) return 10;
  if (rough <= 15) return 15;
  if (rough <= 20) return 20;
  return 25;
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

export const SectorFlowRanking: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const snap = TIMELINE[Math.min(TIMELINE.length - 1, frame)];
  const pillColors = sessionPillStyle(snap.sessionTone);

  // Closing summary banner appears cleanly at 15:00 close (48.8s .. 52.0s)
  const finaleStartFrame = Math.round((MARKET_CLOSE - 0.2) * fps);
  const finaleSpring = spring({
    frame: Math.max(0, frame - finaleStartFrame),
    fps,
    config: {damping: 18, stiffness: 120, mass: 0.9},
  });
  const finaleOpacity = frame >= finaleStartFrame ? finaleSpring : 0;
  const finaleY = interpolate(finaleOpacity, [0, 1], [32, 0]);

  // Layout constants for the frosted ranking container
  const LABEL_WIDTH = 248;
  const MAX_BAR_WIDTH = 1275;
  const ROW_TOP_OFFSET = 34;
  const ROW_PITCH = 92;
  const BAR_HEIGHT = 58;
  const BARS_AREA_HEIGHT = ROW_TOP_OFFSET + TOP_N * ROW_PITCH - 18;

  // Dynamic x-axis gridlines
  const stepYi = getNiceStep(snap.maxScaleYi);
  const ticks: number[] = [];
  for (let v = stepYi; v < snap.maxScaleYi * 0.98; v += stepYi) {
    ticks.push(v);
  }

  return (
    <AbsoluteFill style={{overflow: 'hidden', color: C.ink}}>
      {/* Luminous light frosted-glass water background (consistent with daily-sector-flow-video) */}
      <Background t={t} />

      {/* ================= HEADER & TELEMETRY (VISIBLE AT FRAME 0) ================= */}
      <AbsoluteFill>
        {/* Top-Left Metadata & Market Telemetry */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            top: 30,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 18,
              fontWeight: 600,
              color: C.muted,
            }}
          >
            <span style={{color: C.ink, fontWeight: 700}}>
              板块主力资金净流入 TOP {TOP_N}
            </span>
            <span>·</span>
            <span>
              {dataset.sectors.length}核心板块 ({dataset.industryCount}行业 ·{' '}
              {dataset.conceptCount}概念)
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
              gap: 20,
              padding: '10px 22px',
              borderRadius: 16,
              width: 'fit-content',
            }}
          >
            <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
              <span style={{fontSize: 16, fontWeight: 600, color: C.muted}}>
                沪深京累计成交额
              </span>
              <span
                className="numeral"
                style={{fontSize: 24, fontWeight: 800, color: C.ink}}
              >
                {formatTurnover(snap.turnoverYi)}
              </span>
              <span style={{fontSize: 15, fontWeight: 600, color: C.muted}}>
                亿
              </span>
            </div>

            <div
              style={{
                width: 1.5,
                height: 20,
                background: 'rgba(96, 114, 140, 0.22)',
              }}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                fontSize: 16,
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
                    width: 9,
                    height: 9,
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
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    background: '#10b981',
                  }}
                />
                净流出 <span className="numeral">{snap.outflowCount}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right Giant Trading Clock */}
        <div
          style={{
            position: 'absolute',
            right: 64,
            top: 18,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
          }}
        >
          <div
            className="numeral"
            style={{
              fontSize: 92,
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
              marginTop: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                padding: '3px 12px',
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
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: 3.5,
                color: C.muted,
              }}
            >
              CAPITAL FLOW RACE
            </span>
          </div>
        </div>

        {/* Main Frosted-Glass Ranking Board Container */}
        <div
          className="frost"
          style={{
            position: 'absolute',
            left: 64,
            right: 64,
            top: 152,
            height: 774,
            borderRadius: 28,
            padding: '20px 36px',
            overflow: 'hidden',
          }}
        >
          {/* Dynamic Vertical Gridlines & Scale Ticks */}
          <div
            style={{
              position: 'absolute',
              left: 36 + LABEL_WIDTH,
              top: 18,
              height: BARS_AREA_HEIGHT,
              width: MAX_BAR_WIDTH,
              pointerEvents: 'none',
            }}
          >
            {/* Zero Axis Line */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 22,
                bottom: 0,
                width: 1.5,
                background: 'rgba(70, 105, 183, 0.18)',
              }}
            />
            <div
              className="numeral"
              style={{
                position: 'absolute',
                left: -6,
                top: 0,
                fontSize: 13,
                fontWeight: 700,
                color: 'rgba(96, 114, 140, 0.65)',
              }}
            >
              0
            </div>

            {ticks.map((tickVal) => {
              const xPos = (tickVal / snap.maxScaleYi) * MAX_BAR_WIDTH;
              return (
                <React.Fragment key={tickVal}>
                  <div
                    style={{
                      position: 'absolute',
                      left: xPos,
                      top: 22,
                      bottom: 0,
                      width: 1,
                      borderLeft: '1.5px dashed rgba(70, 105, 183, 0.12)',
                    }}
                  />
                  <div
                    className="numeral"
                    style={{
                      position: 'absolute',
                      left: xPos,
                      top: 0,
                      transform: 'translateX(-50%)',
                      fontSize: 13,
                      fontWeight: 700,
                      color: 'rgba(96, 114, 140, 0.65)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    +{tickVal}亿
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Animated Ranking Bars */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: BARS_AREA_HEIGHT,
              overflow: 'hidden',
            }}
          >
            {snap.bars.map((bar) => {
              const y = ROW_TOP_OFFSET + bar.smoothRank * ROW_PITCH;
              const widthRatio = Math.max(
                0.02,
                Math.min(1, bar.smoothValueYi / snap.maxScaleYi),
              );
              const barWidth = Math.max(18, widthRatio * MAX_BAR_WIDTH);
              const isLeader = bar.rank === 0;
              const kindLabel = bar.kind === 'industry' ? '行业' : '概念';

              return (
                <div
                  key={bar.code}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: y,
                    height: BAR_HEIGHT,
                    display: 'flex',
                    alignItems: 'center',
                    opacity: bar.opacity,
                    zIndex: 50 - Math.min(49, bar.rank),
                    willChange: 'transform, opacity',
                  }}
                >
                  {/* Left Column: Sector Name + Code/Kind */}
                  <div
                    style={{
                      width: LABEL_WIDTH,
                      paddingRight: 22,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          width: 11,
                          height: 11,
                          borderRadius: '50%',
                          background: bar.color,
                          boxShadow: `0 0 10px ${bar.color}66`,
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontSize: 27,
                          fontWeight: 700,
                          color: C.ink,
                          lineHeight: 1.15,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {bar.name}
                      </span>
                    </div>
                    <div
                      className="numeral"
                      style={{
                        marginTop: 3,
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: C.muted,
                        letterSpacing: 0.4,
                      }}
                    >
                      {bar.code} · {kindLabel}
                    </div>
                  </div>

                  {/* Right Column: Flat Frosted-Glass Horizontal Bar + Value */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        width: barWidth,
                        height: BAR_HEIGHT,
                        borderRadius: 14,
                        background: `linear-gradient(90deg, ${bar.color}db 0%, ${bar.color}f5 100%)`,
                        border: '1.6px solid rgba(255, 255, 255, 0.85)',
                        boxShadow: isLeader
                          ? `0 10px 26px ${bar.color}38, inset 0 1px 0 rgba(255, 255, 255, 0.65)`
                          : `0 6px 18px ${bar.color}26, inset 0 1px 0 rgba(255, 255, 255, 0.52)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0 14px',
                        overflow: 'hidden',
                      }}
                    >
                      {barWidth > 68 && (
                        <span
                          className="numeral"
                          style={{
                            fontSize: 16,
                            fontWeight: 800,
                            color: '#ffffff',
                            background: 'rgba(15, 23, 42, 0.24)',
                            textShadow: '0 1px 2px rgba(0, 0, 0, 0.28)',
                            padding: '3px 10px',
                            borderRadius: 999,
                            letterSpacing: 0.5,
                          }}
                        >
                          #{bar.rank + 1}
                        </span>
                      )}
                    </div>

                    {/* Dynamic Capital Flow Value */}
                    {snap.isAuction ? (
                      <div
                        style={{
                          marginLeft: 16,
                          fontSize: 18,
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
                          marginLeft: 16,
                          fontSize: isLeader ? 29 : 25,
                          fontWeight: 800,
                          color: isLeader ? C.red : C.ink,
                          whiteSpace: 'nowrap',
                          letterSpacing: -0.3,
                        }}
                      >
                        +{bar.valueYi.toFixed(2)}
                        <span
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: C.muted,
                            marginLeft: 3,
                          }}
                        >
                          亿
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sleek Intraday Trading Timeline Progress Bar */}
          <div
            style={{
              position: 'absolute',
              left: 36 + LABEL_WIDTH,
              right: 36,
              bottom: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 6,
                borderRadius: 999,
                background: 'rgba(70, 105, 183, 0.12)',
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
              {/* Midday 11:30 / 13:00 tick marker */}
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
        </div>

        {/* ================= CLOSING SUMMARY CALLOUT CARD ================= */}
        {finaleOpacity > 0.005 && (
          <div
            className="frost"
            style={{
              position: 'absolute',
              left: 64,
              right: 64,
              bottom: 24,
              height: 102,
              borderRadius: 22,
              padding: '18px 28px 18px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 6,
              opacity: finaleOpacity,
              transform: `translateY(${finaleY}px)`,
              overflow: 'hidden',
            }}
          >
            {/* Left Accent Stripe */}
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
                fontSize: 24,
                fontWeight: 800,
                color: C.ink,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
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
              <span>登顶全天榜首</span>
            </div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: C.muted,
              }}
            >
              2026-12-02 周三 · 沪深京三市总成交额{' '}
              <span className="numeral" style={{color: C.ink, fontWeight: 700}}>
                18,350.11 亿元
              </span>{' '}
              · 数据中心 (+64.13亿)、人工智能 (+54.51亿) 紧随其后 · 32核心板块 20净流入
              12净流出 · 数据来源：{dataset.source}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
