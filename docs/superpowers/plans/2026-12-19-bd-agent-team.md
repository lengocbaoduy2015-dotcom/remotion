# B&D Agent Team Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/bd-post <chủ đề>` điều phối 6 subagent tạo caption + ảnh/Reels cho trang Facebook B&D và chỉ đăng sau khi người dùng duyệt.

**Architecture:** Hai composition Remotion (`BDPost` still, `BDReel` video) nhận props JSON; subagent trong `.claude/agents/`, điều phối bởi `.claude/commands/bd-post.md`; đăng qua Windsor.ai `facebook_organic`.

**Tech Stack:** Remotion 4, React 19, TypeScript, zod, Claude Code subagents, Windsor.ai MCP.

**Spec:** `docs/superpowers/specs/2026-12-19-bd-agent-team-design.md`

## Global Constraints
- Page: B&D, account id `170603899475945`, connector `facebook_organic`.
- Ảnh 1080×1350; Reels 1080×1920, 30fps, 450 frames (15s).
- Caption luôn có `#B&D #HàiHước`; kết bằng câu hỏi kêu gọi comment.
- Publisher KHÔNG đăng nếu người dùng chưa trả lời đồng ý rõ ràng trong lượt hiện tại.
- Đầu ra ở `posts/<slug>/` (gitignored).

## Review Focus
- Caption/tiêu đề dài 2–3 dòng tiếng Việt có dấu → chữ phải tự xuống dòng, không tràn khung (render thử với text dài).
- Emoji trong chữ hiển thị đúng khi render headless (render thử có emoji).
- Props thiếu trường → schema zod báo lỗi rõ, không render khung trống.
- Người dùng trả lời mơ hồ ("ừ để sau") → publisher không đăng.
- Windsor cần URL media công khai → publisher upload file trước (`upload_files`) rồi mới tạo bài.

---

### Task 1: Mẫu Remotion BDPost và BDReel

**Files:**
- Create: `src/bd/theme.ts`, `src/bd/BDPost.tsx`, `src/bd/BDReel.tsx`, `src/bd/schema.ts`
- Modify: `src/Root.tsx` (đăng ký 2 composition), `package.json` (thêm `zod`), `.gitignore` (thêm `posts/`)

**Interfaces:**
- Produces: `bdPostSchema = z.object({ headline: z.string(), lines: z.array(z.object({ who: z.enum(["cat","dog","narrator"]), text: z.string() })), punchline: z.string() })`; `bdReelSchema = z.object({ hook: z.string(), scenes: z.array(z.object({ who: z.enum(["cat","dog","narrator"]), text: z.string() })).min(1).max(6), punchline: z.string(), cta: z.string() })`. Composition ids `BDPost` (Still) và `BDReel`.
- Theme: nền vàng ấm `#FFE8A3`, nâu cà phê `#4B2E1E`, nhấn cam `#FF7A3D`; Mèo = 🐱, Chó = 🐶; logo chữ "B&D" góc trên.

- [ ] Step 1: `npm install && npm i zod@3` → thành công.
- [ ] Step 2: Viết schema + component; Reels chia đều scene theo thời gian, mỗi scene trượt/nảy vào bằng `spring`; hook 0–2s, punchline + CTA 2s cuối.
- [ ] Step 3: `npm run lint` → không lỗi.
- [ ] Step 4: `npx remotion still BDPost posts/_test/image.png --props='{"headline":"☕ Sáng thứ Bảy mà tưởng thứ Hai…","lines":[{"who":"cat","text":"Deadline dí tới cổ, cà phê ly thứ 5 rồi mà mắt vẫn không mở nổi 😵‍💫"},{"who":"dog","text":"Ủa có ai đi làm hả? Tui đang tắm nắng 😎"}],"punchline":"Hôm nay bạn là con nào?"}'` → PNG 1080×1350; mở ảnh, chữ không tràn, emoji hiện.
- [ ] Step 5: `npx remotion render BDReel posts/_test/reel.mp4 --props=<props mẫu tương tự>` → MP4 15s 1080×1920; chụp 3 khung (frame 30, 220, 430) kiểm tra.
- [ ] Step 6: Commit.

### Task 2: Hồ sơ thương hiệu, 6 subagent và lệnh /bd-post

**Files:**
- Create: `brand/bd-brand.md`, `.claude/agents/bd-planner.md`, `bd-copywriter.md`, `bd-visual.md`, `bd-video.md`, `bd-reviewer.md`, `bd-publisher.md`, `.claude/commands/bd-post.md`, `scripts/check-agents.mjs`

**Interfaces:**
- Consumes: composition ids và schema Task 1.
- Produces: `posts/<slug>/brief.json` (`{ format: "photo"|"reel", topic, angle, props }`), `caption.txt`, `image.png` | `reel.mp4`, `review.md`.

- [ ] Step 1: Viết `scripts/check-agents.mjs`: mỗi file trong `.claude/agents/` có frontmatter `name`, `description`, `tools`; `name` trùng tên file. Chạy → FAIL (chưa có agent).
- [ ] Step 2: Viết `brand/bd-brand.md` (giọng, nhân vật, cấu trúc bài, 2 bài mẫu thật, hashtag) và 6 agent; chỉ `bd-publisher` có tools Windsor; publisher phải đọc lại caption + đường dẫn media cho người dùng và chỉ đăng khi lượt đó có "đăng"/"ok đăng"/giờ hẹn rõ ràng.
- [ ] Step 3: Viết `.claude/commands/bd-post.md`: planner → copywriter ∥ (visual hoặc video) → reviewer → trình bày bản xem trước + hỏi "Đăng ngay, đặt lịch, hay sửa?" → publisher.
- [ ] Step 4: `node scripts/check-agents.mjs` → PASS.
- [ ] Step 5: Commit.

### Task 3: Chạy thử end-to-end (không đăng)

- [ ] Step 1: Chạy luồng `/bd-post "thứ Hai đầu tuần"` cho dạng photo và một lần dạng reel → `posts/<slug>/` có đủ file, review.md không còn lỗi.
- [ ] Step 2: Dừng ở bước hỏi duyệt; gửi ảnh/video cho người dùng xem. Không gọi Windsor để đăng.
- [ ] Step 3: Push nhánh `claude/happy-bell-1si6jn`.
