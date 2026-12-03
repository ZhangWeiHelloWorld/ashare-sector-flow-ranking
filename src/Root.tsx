import React from 'react';
import {Composition} from 'remotion';
import {SectorFlowRanking, SectorFlowRankingProps} from './SectorFlowRanking';
import {FPS, TOTAL_FRAMES} from './simulation';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SectorFlowRanking"
      component={SectorFlowRanking}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{showSafeArea: false} satisfies SectorFlowRankingProps}
    />
  );
};
