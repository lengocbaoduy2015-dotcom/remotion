# FunnyVids: đội AI agent làm video hài

Repo này dựng video hài dọc 9:16 (1080x1920, 30fps) về đời sống xã hội hiện nay cho kênh **FunnyVids**, bằng Remotion.

## Cách dùng
Người dùng giao chủ đề bằng lệnh `/video <chủ đề> [phong cách ...]`, ví dụ `/video noel phong cách 3d`. Trưởng nhóm (lệnh `/video`) điều phối 6 agent trong `.claude/agents/`:

| Agent | Việc | Ghi ra |
|---|---|---|
| `y-tuong` | 3 góc hài, tự chấm, chọn 1 | `videos/<slug>/brief.md` |
| `bien-kich` | Kịch bản: hook, cảnh, lời đọc AI, CTA, caption | `videos/<slug>/script.json` |
| `dao-dien` | Góc máy ảo, chuyển cảnh, nhịp, tông màu | sửa `script.json` |
| `am-thanh` | Nhạc nền, hiệu ứng âm thanh, giọng đọc | sửa `script.json` |
| `kiem-duyet` | Chấm kịch bản rồi chấm ảnh xem trước, ĐẠT/SỬA | `videos/<slug>/review.md` |
| `dung-video` | Giọng AI, ảnh xem trước, render MP4 | `public/voice/<slug>/`, `out/<slug>/` |

Vòng sửa: kịch bản tối đa 3 lần, hình ảnh tối đa 2 lần.

## Phong cách hình ảnh (trường `style` của kịch bản)
| Giá trị `style` | Tên | Hợp với |
|---|---|---|
| `motion` | Đồ hoạ chuyển động (mặc định) | Meme, tin nhắn, chữ động, mọi chủ đề |
| `nguoi-que` | Người que vẽ tay trên giấy vở | Chuyện đời thường kể nhanh, tự giễu, "POV" |
| `hoat-hinh-2d` | Hoạt hình 2D phẳng, nhân vật có màu | Tình huống có 2–3 nhân vật đối thoại |
| `3d` | Hoạt hình 3D nhân vật đồ chơi | Chuyện vui nhẹ, gia đình, trẻ trung |
| `cinematic` | Điện ảnh: thanh đen, hạt phim, chỉnh màu | Drama giả nghiêm túc, "phim tài liệu" về chuyện vặt |
| `truyen-tranh` | Truyện tranh: chấm halftone, viền đen, chữ comic | Phản ứng phóng đại, siêu anh hùng đời thường |
| `pixel` | Pixel 8-bit kiểu game cũ | Chủ đề game, "level up", nhiệm vụ đời sống |
| `neon` | Neon đêm, người que phát sáng | Đêm khuya, cú đêm, tiệc, drama tình cảm |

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
- `src/funny/SkitScene.tsx`: cảnh `skit` (nhân vật diễn, bong bóng thoại); `characters.tsx` (tư thế, người que, hoạt hình 2D); `Toy3D.tsx` (nhân vật 3D bằng @remotion/three); `sets.tsx` (bối cảnh)
- `src/funny/styles.tsx`: định nghĩa 8 phong cách (font, màu, lớp phủ, kiểu nhân vật). Thêm phong cách: thêm vào `styleNames` trong schema và `STYLES` ở đây.
- `src/funny/FunnyVideo.tsx`: ghép cảnh, góc máy (`Camera`), chuyển cảnh (`Enter`), phụ đề, SFX, nhạc nền tự giảm khi có giọng
- `src/funny/theme.ts`: bảng màu, font Be Vietnam Pro, vùng an toàn TikTok
- Thêm SFX hoặc nhạc mới: viết hàm trong `scripts/gen-audio.py` (hoặc thả file mp3 tự có bản quyền vào `public/`), thêm tên vào `sfxNames`/`musicTracks` trong schema và mô tả trong `.claude/agents/am-thanh.md`.
- Render trong môi trường không tải được Chrome của Remotion: đặt `REMOTION_CHROME=<đường dẫn chrome>`.
- Thêm loại cảnh mới: thêm vào schema, viết component, thêm vào `SceneSwitch` trong `FunnyVideo.tsx`, cập nhật hướng dẫn trong `.claude/agents/bien-kich.md`.
