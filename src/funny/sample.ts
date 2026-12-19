import type { ScriptInput } from "./schema";

/** Kịch bản mẫu, dùng làm mặc định khi mở Remotion Studio. */
export const sampleScript: ScriptInput = {
  title: "Mẫu",
  topic: "Video mẫu",
  theme: "hong",
  voice: { name: "vi-VN-HoaiMyNeural", rate: "+15%", pitch: "+0Hz" },
  scenes: [
    {
      type: "hook",
      text: "Ai cũng từng như này 😭",
      emoji: "📱",
      durationSec: 2.5,
    },
    {
      type: "chat",
      contactName: "Sếp",
      messages: [
        { from: "them", text: "Em ơi" },
        { from: "me", text: "Dạ?" },
        { from: "them", text: "Thôi mai nói" },
      ],
      durationSec: 4,
    },
    {
      type: "meme",
      emoji: "💀",
      bottom: "Đêm đó em không ngủ",
      durationSec: 2.5,
    },
    {
      type: "cta",
      text: "Bạn có từng bị vậy?",
      handle: "@FunnyVids",
      durationSec: 3,
    },
  ],
  caption: "Ai hiểu nỗi đau này 😭",
  hashtags: ["#FunnyVids", "#congso"],
};
