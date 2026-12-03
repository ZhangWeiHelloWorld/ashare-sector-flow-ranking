import React from 'react';
import {AbsoluteFill} from 'remotion';

const pos: React.CSSProperties = {position: 'absolute'};

/**
 * Light frosted-glass luminous water background matching daily-sector-flow-video:
 * linear-gradient(155deg, #f4f8ff -> #ffffff -> #effcf8), soft sky-blue & mint glows,
 * gentle diagonal light beam, and 48 deterministic floating particles.
 */
export const Background: React.FC<{t: number}> = ({t}) => {
  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        background: 'linear-gradient(155deg, #f4f8ff 0%, #ffffff 45%, #effcf8 100%)',
      }}
    >
      {/* Ambient sky-blue glow (top right) */}
      <div
        style={{
          ...pos,
          left: 1080 + Math.sin(t / 3.5) * 55,
          top: -180,
          width: 1050,
          height: 820,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, #b8d7ff55, transparent 70%)',
          filter: 'blur(48px)',
        }}
      />
      {/* Ambient ice-blue glow (mid left) */}
      <div
        style={{
          ...pos,
          left: -260,
          top: 180 + Math.cos(t / 4) * 55,
          width: 960,
          height: 820,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, #dbeafe50, transparent 70%)',
          filter: 'blur(52px)',
        }}
      />
      {/* Ambient mint-water glow (bottom center-right) */}
      <div
        style={{
          ...pos,
          left: 620 + Math.sin(t / 5) * 45,
          top: 520,
          width: 1120,
          height: 760,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, #a7f3d042, transparent 70%)',
          filter: 'blur(56px)',
        }}
      />

      {/* Soft diagonal translucent light beam */}
      <svg width={1920} height={1080} style={pos}>
        <defs>
          <linearGradient id="ranking-beam" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffffff" stopOpacity="0.72" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`M${280 + Math.sin(t / 5.5) * 110},0 L1180,0 L760,1080 L-160,1080 Z`}
          fill="url(#ranking-beam)"
        />
      </svg>

      {/* 48 deterministic floating luminous particles */}
      {Array.from({length: 48}, (_, i) => {
        const x = (i * 217.31 + Math.sin(t * 0.45 + i) * 32 + 1920) % 1920;
        const y = ((i * 157.89 - t * (14 + (i % 7) * 3) + 1400) % 1220) - 70;
        const r = 2.2 + (i % 4) * 0.9;
        const isWhite = i % 3 !== 0;
        return (
          <div
            key={i}
            style={{
              ...pos,
              left: x,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: isWhite ? '#ffffff' : '#93c5fd',
              opacity: 0.26 + 0.38 * ((1 + Math.sin(t * 1.8 + i)) / 2),
              boxShadow: isWhite ? '0 0 14px 4px rgba(255,255,255,0.85)' : 'none',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
