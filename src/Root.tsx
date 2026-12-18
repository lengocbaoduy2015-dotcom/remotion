import { Composition } from "remotion";
import { calculateFunnyMetadata, FunnyVideo } from "./funny/FunnyVideo";
import { sampleScript } from "./funny/sample";
import { FPS, scriptSchema } from "./funny/schema";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="FunnyVideo"
      component={FunnyVideo}
      schema={scriptSchema}
      defaultProps={sampleScript}
      calculateMetadata={calculateFunnyMetadata}
      durationInFrames={300}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
