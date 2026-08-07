import { Composition } from "remotion";
import { SynchronousClock, CLOCK_FPS, CLOCK_DURATION_IN_FRAMES } from "./SynchronousClock";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SynchronousClock"
        component={SynchronousClock}
        durationInFrames={CLOCK_DURATION_IN_FRAMES}
        fps={CLOCK_FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
