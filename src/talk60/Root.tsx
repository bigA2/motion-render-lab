import React from 'react';
import {Composition, CalculateMetadataFunction} from 'remotion';
import {Talk60, Talk60Props, FPS, defaultProps} from './Talk60';

const calc: CalculateMetadataFunction<Talk60Props> = ({props}) => ({
  durationInFrames: Math.max(1, Math.round(props.totalSec * FPS)),
});

export const Root: React.FC = () => (
  <>
    <Composition id="Talk60-9x16" component={Talk60} width={1080} height={1920} fps={FPS} durationInFrames={60} defaultProps={defaultProps} calculateMetadata={calc} />
    <Composition id="Talk60-16x9" component={Talk60} width={1920} height={1080} fps={FPS} durationInFrames={60} defaultProps={defaultProps} calculateMetadata={calc} />
  </>
);
