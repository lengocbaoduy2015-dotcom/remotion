import { Composition, Still } from "remotion";
import { BDPost } from "./bd/BDPost";
import { BDReel, REEL_FPS, REEL_FRAMES } from "./bd/BDReel";
import { bdPostSchema, bdReelSchema } from "./bd/schema";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Still
        id="BDPost"
        component={BDPost}
        schema={bdPostSchema}
        width={1080}
        height={1350}
        defaultProps={{
          headline: "☕ Sáng thứ Bảy mà tưởng thứ Hai…",
          lines: [
            {
              who: "cat",
              text: "Deadline dí tới cổ, cà phê ly thứ 5 rồi mà mắt vẫn không mở nổi 😵‍💫",
            },
            { who: "dog", text: "Ủa có ai đi làm hả? Tui đang tắm nắng 😎" },
          ],
          punchline: "Hôm nay bạn là con nào? 🐱 hay 🐶",
        }}
      />
      <Composition
        id="BDReel"
        component={BDReel}
        schema={bdReelSchema}
        width={1080}
        height={1920}
        fps={REEL_FPS}
        durationInFrames={REEL_FRAMES}
        defaultProps={{
          hook: "🛵 7h30 sáng ở Sài Gòn…",
          scenes: [
            { who: "cat", text: "Sếp gọi lần thứ 7 rồi mà xe nhích được 3cm 😭" },
            { who: "dog", text: "Tui đi làm bằng niềm tin và sự kiên nhẫn 😎" },
            { who: "narrator", text: "Một con ốc sên vừa vượt mặt cả hai 🐌" },
          ],
          punchline: "Kỷ lục kẹt xe của bạn là bao lâu?",
          cta: "Comment cho mọi người biết nha 👇",
        }}
      />
    </>
  );
};
