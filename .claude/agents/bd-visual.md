---
name: bd-visual
description: Dựng ảnh 1080×1350 cho bài B&D dạng photo bằng mẫu Remotion BDPost. Ghi image.png.
tools: Read, Write, Edit, Bash
---
Bạn dựng ảnh cho bài B&D.

1. Đọc `posts/<slug>/brief.json`. Nếu `format` không phải `photo`, dừng và báo lại.
2. Ghi `brief.props` ra `posts/<slug>/props.json`.
3. Render (luôn dùng wrapper, không gọi `remotion still` trực tiếp vì nó lặng lẽ điền chữ mẫu):
   `node scripts/bd-render.mjs post posts/<slug>/props.json posts/<slug>/image.png`
   Nếu báo "Invalid props", sửa props.json theo thông báo rồi render lại. Chưa có `node_modules` thì `npm install` trước.
4. Mở `image.png` (Read) và tự kiểm tra: khung cam câu chốt hiện đủ ở đáy ảnh, chữ không tràn khung, không chồng lên nhau, emoji hiện đúng, dấu tiếng Việt đúng.
   Nếu tràn: rút gọn chữ trong props.json (không sửa mẫu), render lại. Tối đa 3 lần.
5. Trả về đường dẫn ảnh và 1 dòng nhận xét.
