# Agent team tạo bài đăng cho trang B&D — Thiết kế

## Mục đích
Gõ `/bd-post <chủ đề>` trong Claude Code → một nhóm agent tạo bài Facebook hoàn chỉnh
(caption + ảnh hoặc video Reels) cho trang B&D, cho xem trước, và chỉ đăng khi người dùng đồng ý.

## Bối cảnh (đã kiểm tra)
- Trang B&D (Facebook Page id 170603899475945) đã nối qua Windsor.ai (`facebook_organic`).
- B&D: trang hài hước cho dân văn phòng Sài Gòn, cặp nhân vật Mèo (chăm chỉ/khổ) & Chó (lười/chill).
  Giọng: tiếng Việt đời thường, nhiều emoji, tình huống → punchline (👉) → câu hỏi kêu gọi comment (👇),
  hashtag luôn có #B&D #HàiHước.
- Repo là dự án Remotion trống → dùng để dựng ảnh (Still) và video bằng code.

## Mục tiêu
- Agent riêng cho từng vai: lên ý tưởng, viết caption, làm ảnh, làm video, kiểm tra, đăng bài.
- Mẫu ảnh 1080×1350 và mẫu Reels 1080×1920 (~15s) mang phong cách B&D, tái sử dụng bằng props.
- Hồ sơ thương hiệu `brand/bd-brand.md` dùng chung cho mọi agent.

## Không làm / Cấm
- Không bao giờ đăng khi chưa có lời đồng ý rõ ràng của người dùng trong lượt đó.
- Không dùng AI tạo ảnh/video (môi trường không có); hình là đồ hoạ Remotion: chữ, emoji, nhân vật
  Mèo/Chó vẽ bằng emoji/hình khối, ảnh do người dùng cung cấp nếu có.
- Không chạm vào Instagram/TikTok/YouTube (ngoài phạm vi).

## Cách tiếp cận
1. **Subagent trong `.claude/agents/` + slash command `.claude/commands/bd-post.md` điều phối** (chọn):
   chuẩn của Claude Code, mỗi agent có công cụ và chỉ dẫn riêng, dễ sửa từng vai.
2. Một skill duy nhất làm hết: đơn giản hơn nhưng không phải "agent team" như yêu cầu.
3. Script Node gọi API tự động: cần API key và dịch vụ ngoài, mất bước duyệt tự nhiên.

## Thiết kế
- `bd-planner`: chọn dạng bài (ảnh / Reels), viết brief JSON (`posts/<slug>/brief.json`).
- `bd-copywriter`: viết caption theo hồ sơ thương hiệu → `posts/<slug>/caption.txt`.
- `bd-visual`: tạo props cho composition `BDPost` và render Still → `posts/<slug>/image.png`.
- `bd-video`: tạo props cho composition `BDReel` và render → `posts/<slug>/reel.mp4`.
- `bd-reviewer`: soát chính tả, giọng, thông số (kích thước, thời lượng, độ dài caption).
- `bd-publisher`: đăng qua Windsor (`facebook_organic_create_photo_post` / `_create_reel`),
  đăng ngay hoặc đặt lịch; chỉ chạy sau khi người dùng duyệt.
- File media do Windsor cần URL công khai/upload: publisher dùng `upload_files` của Windsor trước khi đăng.
- `posts/` bị gitignore (đầu ra), mẫu Remotion và agent được commit.

## Để người làm quyết định
Bố cục cụ thể của mẫu, bảng màu (gợi ý vàng ấm + nâu cà phê), font.
