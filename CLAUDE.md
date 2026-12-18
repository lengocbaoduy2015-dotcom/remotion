# FunnyVids: đội AI agent làm video hài

Repo này dựng video hài dọc 9:16 (1080x1920, 30fps) về đời sống xã hội hiện nay cho kênh **FunnyVids**, bằng Remotion.

## Cách dùng
Người dùng giao chủ đề bằng lệnh `/video <chủ đề>`. Trưởng nhóm (lệnh `/video`) điều phối 6 agent trong `.claude/agents/`:

| Agent | Việc | Ghi ra |
|---|---|---|
| `y-tuong` | 3 góc hài, tự chấm, chọn 1 | `videos/<slug>/brief.md` |
| `bien-kich` | Kịch bản: hook, cảnh, lời đọc AI, CTA, caption | `videos/<slug>/script.json` |
| `dao-dien` | Góc máy ảo, chuyển cảnh, nhịp, tông màu | sửa `script.json` |
| `am-thanh` | Nhạc nền, hiệu ứng âm thanh, giọng đọc | sửa `script.json` |
| `kiem-duyet` | Chấm kịch bản rồi chấm ảnh xem trước, ĐẠT/SỬA | `videos/<slug>/review.md` |
| `dung-video` | Giọng AI, ảnh xem trước, render MP4 | `public/voice/<slug>/`, `out/<slug>/` |

Vòng sửa: kịch bản tối đa 3 lần, hình ảnh tối đa 2 lần.

## Lệnh
- `npm run check -- <slug>`: kiểm tra kịch bản (schema + luật kênh)
- `npm run voice -- <slug>`: tạo giọng đọc AI (Edge TTS, cần mạng tới speech.platform.bing.com)
- `npm run render -- <slug> [--stills-only]`: ảnh xem trước từng cảnh và MP4
- `npm run audio`: tạo lại thư viện SFX (`public/sfx/`) và nhạc nền (`public/music/`) bằng tổng hợp âm thanh, cần Python + numpy + ffmpeg
- `npm run dev`: mở Remotion Studio để xem/sửa trực tiếp
- `npm run lint`: eslint + tsc, chạy sau khi sửa code trong `src/`

## Code
- `src/funny/schema.ts`: định dạng kịch bản (nguồn sự thật cho cả đội)
- `src/funny/scenes.tsx`: các loại cảnh `hook`, `chat`, `meme`, `text`, `versus`, `cta`
- `src/funny/FunnyVideo.tsx`: ghép cảnh, góc máy (`Camera`), chuyển cảnh (`Enter`), phụ đề, SFX, nhạc nền tự giảm khi có giọng
- `src/funny/theme.ts`: bảng màu, font Be Vietnam Pro, vùng an toàn TikTok
- Thêm SFX hoặc nhạc mới: viết hàm trong `scripts/gen-audio.py` (hoặc thả file mp3 tự có bản quyền vào `public/`), thêm tên vào `sfxNames`/`musicTracks` trong schema và mô tả trong `.claude/agents/am-thanh.md`.
- Render trong môi trường không tải được Chrome của Remotion: đặt `REMOTION_CHROME=<đường dẫn chrome>`.
- Thêm loại cảnh mới: thêm vào schema, viết component, thêm vào `SceneSwitch` trong `FunnyVideo.tsx`, cập nhật hướng dẫn trong `.claude/agents/bien-kich.md`.
