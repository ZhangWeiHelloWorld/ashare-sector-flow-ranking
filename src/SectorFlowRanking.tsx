import React from 'react';
import {
  AbsoluteFill,
  interpolate,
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

const ROW_PITCH = 35;
const ROW_HEIGHT = 31;
const BAR_HEIGHT = 22;
const MAX_BAR_WIDTH = 508;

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

export type SectorFlowRankingProps = {
  showSafeArea?: boolean;
};

export const SectorFlowRanking: React.FC<SectorFlowRankingProps> = ({
  showSafeArea = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const snap = TIMELINE[Math.min(TIMELINE.length - 1, frame)];
  const pillColors = sessionPillStyle(snap.sessionTone);

  const finaleBlend = interpolate(
    t,
    [MARKET_CLOSE - 0.2, MARKET_CLOSE + 0.35],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{overflow: 'hidden', color: C.ink}}>
      {/* 1080x1920 light frosted-glass water background (consistent with daily-sector-flow-video) */}
      <Background t={t} />

      <AbsoluteFill>
        {/* ================= TOP HEADER (x = 56..930, y = 148..332) ================= */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 148,
            width: 874,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 21,
              fontWeight: 800,
              color: C.blue,
              letterSpacing: 0.6,
            }}
          >
            <span>
              ● A股 · {TOP_N}核心板块 ({dataset.industryCount}行业 ·{' '}
              {dataset.conceptCount}概念)
            </span>
            <span
              className="numeral"
              style={{color: C.muted, fontWeight: 700}}
            >
              {dataset.date.split('-').join('.')} {dataset.weekday}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
            }}
          >
            <div
              style={{
                fontSize: 54,
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: -1,
                color: C.ink,
              }}
            >
              板块资金排行
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  padding: '5px 14px',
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
                  fontSize: 62,
                  fontWeight: 800,
                  lineHeight: 0.92,
                  letterSpacing: -2,
                  color: C.ink,
                }}
              >
                {snap.timeLabel}
              </span>
            </div>
          </div>

          {/* Compact Frosted Telemetry Strip */}
          <div
            className="frost-pill"
            style={{
              borderRadius: 16,
              padding: '10px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            <div style={{display: 'flex', alignItems: 'baseline', gap: 6}}>
              <span style={{color: C.muted, fontSize: 17}}>三市成交</span>
              <span
                className="numeral"
                style={{fontSize: 23, fontWeight: 800, color: C.ink}}
              >
                {formatTurnover(snap.turnoverYi)}
              </span>
              <span style={{color: C.muted, fontSize: 16}}>亿</span>
            </div>

            <div
              style={{
                width: 1.5,
                height: 18,
                background: 'rgba(96, 114, 140, 0.22)',
              }}
            />

            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <span style={{color: C.red}}>
                ● 流入 <span className="numeral">{snap.inflowCount}</span>
              </span>
              <span style={{color: C.green}}>
                ● 流出 <span className="numeral">{snap.outflowCount}</span>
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
                gap: 10,
                fontSize: 16,
                color: C.muted,
              }}
            >
              <span
                style={{display: 'inline-flex', alignItems: 'center', gap: 5}}
              >
                <span
                  style={{
                    width: 16,
                    height: 11,
                    borderRadius: 3,
                    background: '#e11d48',
                    display: 'inline-block',
                  }}
                />
                流入
              </span>
              <span
                style={{display: 'inline-flex', alignItems: 'center', gap: 5}}
              >
                <span
                  style={{
                    width: 16,
                    height: 11,
                    borderRadius: 3,
                    backgroundColor: '#4f46e5b8',
                    backgroundImage:
                      'repeating-linear-gradient(-45deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 3px, transparent 3px, transparent 6px)',
                    borderLeft: '3px solid #10b981',
                    display: 'inline-block',
                  }}
                />
                流出
              </span>
            </div>
          </div>
        </div>

        {/* ================= SINGLE-COLUMN 32-SECTOR FROSTED PANEL ================= */}
        <div
          className="frost"
          style={{
            position: 'absolute',
            left: 56,
            top: 344,
            width: 874,
            height: 1150,
            borderRadius: 26,
            padding: '15px 14px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 1120,
              overflow: 'hidden',
            }}
          >
            {snap.bars.map((bar) => {
              const norm = Math.pow(
                Math.min(1, bar.smoothAbsYi / snap.maxAbsScaleYi),
                0.65,
              );
              const barWidth = Math.max(12, norm * MAX_BAR_WIDTH);
              const isTop3 = bar.rank < 3;
              const rankBg =
                bar.rank === 0
                  ? 'rgba(225, 29, 72, 0.14)'
                  : isTop3
                    ? 'rgba(70, 105, 183, 0.14)'
                    : 'rgba(96, 114, 140, 0.1)';
              const rankColor =
                bar.rank === 0 ? C.red : isTop3 ? C.blue : C.muted;

              return (
                <div
                  key={bar.code}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: bar.smoothRank * ROW_PITCH + 2,
                    height: ROW_HEIGHT,
                    borderRadius: 8,
                    background: 'rgba(251, 253, 255, 0.99)',
                    padding: '0 4px',
                    display: 'flex',
                    alignItems: 'center',
                    zIndex: 40 - Math.min(39, bar.rank),
                    willChange: 'transform',
                  }}
                >
                  {/* Rank Pill */}
                  <div
                    className="numeral"
                    style={{
                      width: 38,
                      height: 23,
                      borderRadius: 999,
                      background: rankBg,
                      color: rankColor,
                      fontSize: 15,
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

                  {/* Color Indicator Dot */}
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: bar.color,
                      flexShrink: 0,
                      marginRight: 6,
                    }}
                  />

                  {/* Sector Name */}
                  <div
                    style={{
                      width: 130,
                      paddingRight: 10,
                      fontSize: 22,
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

                  {/* Horizontal Bar + Signed Value */}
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
                          borderRadius: 7,
                          background: `linear-gradient(90deg, ${bar.color}d8 0%, ${bar.color}f5 100%)`,
                          border: '1.2px solid rgba(255, 255, 255, 0.85)',
                          boxShadow: `0 3px 10px ${bar.color}26`,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: barWidth,
                          height: BAR_HEIGHT,
                          borderRadius: 7,
                          backgroundColor: `${bar.color}b8`,
                          backgroundImage:
                            'repeating-linear-gradient(-45deg, rgba(255,255,255,0.32) 0px, rgba(255,255,255,0.32) 4px, transparent 4px, transparent 8px)',
                          border: '1.2px solid rgba(16, 185, 129, 0.55)',
                          borderLeft: '4px solid #10b981',
                          boxShadow: '0 3px 8px rgba(16, 185, 129, 0.14)',
                        }}
                      />
                    )}

                    {snap.isAuction ? (
                      <div
                        style={{
                          marginLeft: 10,
                          fontSize: 16,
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
                          fontSize: 20,
                          fontWeight: 800,
                          color: bar.isPositive ? C.red : C.green,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {bar.isPositive
                          ? `+${bar.valueYi.toFixed(2)}`
                          : `−${Math.abs(bar.valueYi).toFixed(2)}`}
                        亿
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= INTRADAY PROGRESS BAR (y = 1502..1538) ================= */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 1502,
            width: 874,
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 7,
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
                    ? 'linear-gradient(90deg, #38bdf8 0%, #4669b7 55%, #e11d48 100%)'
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
                background: 'rgba(255, 255, 255, 0.92)',
              }}
            />
          </div>
          <div
            className="numeral"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 17,
              fontWeight: 700,
              color: C.muted,
            }}
          >
            <span>09:30 开市</span>
            <span>11:30 / 13:00</span>
            <span>15:00 收盘</span>
          </div>
        </div>

        {/* ================= AUXILIARY FOOTER / CLOSING SUMMARY ================= */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 1556,
            width: 874,
            fontSize: 19,
            lineHeight: 1.5,
            fontWeight: 600,
          }}
        >
          {finaleBlend > 0.05 ? (
            <div
              style={{
                color: C.ink,
                fontWeight: 800,
                opacity: finaleBlend,
              }}
            >
              华为概念午后逆袭{' '}
              <span className="numeral" style={{color: C.green}}>
                -27.31亿
              </span>{' '}
              →{' '}
              <span className="numeral" style={{color: C.red}}>
                +90.37亿
              </span>{' '}
              登顶 · 数据来源：{dataset.source}
            </div>
          ) : (
            <div style={{color: C.muted}}>
              单位：亿元 · 按绝对净额幂次比例显示 · 数据来源：{dataset.source}
            </div>
          )}
        </div>

        {/* ================= OPTIONAL DOUYIN SAFE-AREA OVERLAY ================= */}
        {showSafeArea && (
          <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 80}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: 150,
                background: 'rgba(227, 153, 35, 0.22)',
                borderBottom: '3px dashed rgba(194, 109, 52, 0.8)',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 10,
                fontSize: 22,
                fontWeight: 800,
                color: '#9a3412',
              }}
            >
              抖音顶部栏预留 (0 ~ 150px)
            </div>
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 520,
                width: 150,
                bottom: 380,
                background: 'rgba(227, 153, 35, 0.20)',
                borderLeft: '3px dashed rgba(194, 109, 52, 0.8)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
                fontSize: 20,
                fontWeight: 800,
                color: '#9a3412',
              }}
            >
              <span>点赞</span>
              <span>评论</span>
              <span>收藏</span>
              <span>转发</span>
              <span style={{fontSize: 16, opacity: 0.85}}>右预留 150px</span>
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 380,
                background: 'rgba(227, 153, 35, 0.20)',
                borderTop: '3px dashed rgba(194, 109, 52, 0.8)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                paddingTop: 16,
                fontSize: 22,
                fontWeight: 800,
                color: '#9a3412',
              }}
            >
              抖音底部作者/文案遮挡区 (1540 ~ 1920px，核心榜全部在此之上)
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 150,
                bottom: 380,
                width: 56,
                borderRight: '2px dashed rgba(70, 105, 183, 0.45)',
                background: 'rgba(70, 105, 183, 0.06)',
              }}
            />
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
