import React from 'react';
import {AbsoluteFill} from 'remotion';

const pos: React.CSSProperties = {position: 'absolute'};

/**
 * 1080x1920 light frosted-glass luminous water background matching daily-sector-flow-video:
 * linear-gradient(155deg, #f4f8ff -> #ffffff -> #effcf8), ambient radial glows,
 * gentle diagonal white light beam, and 48 deterministic floating particles.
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
          left: 470 + Math.sin(t / 4) * 40,
          top: 60,
          width: 920,
          height: 1050,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, #b8d7ff55, transparent 70%)',
          filter: 'blur(45px)',
        }}
      />
      {/* Ambient ice-blue glow (mid left) */}
      <div
        style={{
          ...pos,
          left: -400,
          top: 480 + Math.cos(t / 4) * 65,
          width: 1000,
          height: 980,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, #dbeafe45, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
      {/* Ambient mint-water glow (bottom) */}
      <div
        style={{
          ...pos,
          left: 160,
          top: 1120,
          width: 1050,
          height: 1020,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, #a7f3d040, transparent 70%)',
          filter: 'blur(55px)',
        }}
      />

      {/* Soft diagonal translucent light beam */}
      <svg width={1080} height={1920} style={pos}>
        <defs>
          <linearGradient id="ranking-beam" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffffff" stopOpacity="0.68" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`M${140 + Math.sin(t / 6) * 90},0 L800,0 L460,1920 L-400,1920 Z`}
          fill="url(#ranking-beam)"
        />
      </svg>

      {/* 48 deterministic floating luminous particles */}
      {Array.from({length: 48}, (_, i) => {
        const x = (i * 173.21 + Math.sin(t * 0.3 + i) * 28 + 1080) % 1080;
        const y = ((i * 261.37 - t * (5 + (i % 6)) + 2400) % 2100) - 100;
        const r = 2 + (i % 4);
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
              background: isWhite ? '#ffffff' : '#b6d7fc',
              opacity: 0.24 + 0.36 * ((1 + Math.sin(t * 1.5 + i)) / 2),
              boxShadow: isWhite ? '0 0 14px 4px rgba(255,255,255,0.75)' : 'none',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
