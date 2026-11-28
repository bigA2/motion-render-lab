import React from 'react';
import {Composition} from 'remotion';
import {Demo} from './fx/Demo';
import {Talk60v2, TOTAL_FRAMES, Props} from './Talk60v2';

export const Root: React.FC = () => (
  <>
    <Composition id="Talk60v2-1x1" component={Talk60v2} width={1080} height={1080} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{ratio: '1x1', preview: true} as Props} />
    <Composition id="Talk60v2-4x5" component={Talk60v2} width={1080} height={1350} fps={30} durationInFrames={TOTAL_FRAMES} defaultProps={{ratio: '4x5', preview: true} as Props} />
    <Composition id="FxDemo-1x1" component={Demo} width={1080} height={1080} fps={30} durationInFrames={180} />
    <Composition id="FxDemo-4x5" component={Demo} width={1080} height={1350} fps={30} durationInFrames={180} />
  </>
);
