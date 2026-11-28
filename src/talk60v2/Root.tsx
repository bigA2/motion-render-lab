import React from 'react';
import {Composition} from 'remotion';
import {Demo} from './fx/Demo';

export const Root: React.FC = () => (
  <>
    <Composition id="FxDemo-1x1" component={Demo} width={1080} height={1080} fps={30} durationInFrames={180} />
    <Composition id="FxDemo-4x5" component={Demo} width={1080} height={1350} fps={30} durationInFrames={180} />
  </>
);
