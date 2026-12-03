import React from "react";
import { Composition } from "remotion";
import { FPS, LoftaMontage, TOTAL_FRAMES } from "./Montage";
import { Cover } from "./Cover";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Loftahammar" component={LoftaMontage} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ showCaptions: true }} />
      <Composition id="Cover" component={Cover} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    </>
  );
};
