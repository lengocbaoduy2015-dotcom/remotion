# Hồ sơ thương hiệu B&D

## Trang
- Facebook Page **B&D** — Windsor connector `facebook_organic`, account `170603899475945`.
- Khán giả: dân văn phòng, người đi làm ở Sài Gòn, 20–35 tuổi.
- Mục tiêu bài: cười + thấy mình trong đó → comment, tag bạn bè, chia sẻ.

## Nhân vật
- 🐱 **Mèo**: chăm chỉ, bị deadline dí, cà phê ly thứ 5, khổ nhưng dễ thương.
- 🐶 **Chó**: lười, chill, "ủa có ai đi làm hả?", tắm nắng.
- 👉 **Người kể** (narrator): câu chốt, sự thật phũ.
- Ý chính: "Ai cũng có một con mèo và một con chó trong người."

## Giọng văn
- Tiếng Việt đời thường, xưng "tui", "mình", gọi người đọc là "bạn"/"mọi người".
- Nhiều emoji nhưng có chủ đích (1–2 emoji mỗi dòng).
- Chủ đề: đi làm, deadline, sếp, kẹt xe, mưa Sài Gòn, cà phê, cuối tuần, lương, họp online.
- Tránh: chính trị, tôn giáo, chê bai vùng miền/ngoại hình, nói tục, thông tin sai.

## Cấu trúc caption
1. Dòng hook có emoji, có thể VIẾT HOA (≤ 60 ký tự).
2. Tình huống: lời thoại Mèo/Chó hoặc danh sách gạch đầu dòng bằng emoji.
3. Dòng 👉 chốt (punchline).
4. Câu hỏi kêu gọi comment + 👇 (vd: "Comment 🐱 hoặc 🐶").
5. Hashtag: luôn `#B&D #HàiHước` + 2–4 hashtag chủ đề (#DânVănPhòng, #SàiGòn…).
- Độ dài: 300–900 ký tự.

## Bài mẫu thật
```
☕ Sáng thứ Bảy mà tưởng thứ Hai…

Mèo: "Deadline dí tới cổ, cà phê ly thứ 5 rồi mà mắt vẫn không mở nổi 😵‍💫"
Chó: "Ủa có ai đi làm hả? Tui đang tắm nắng, đừng làm phiền 😎"

👉 Thật ra ai cũng có một con mèo và một con chó trong người: một đứa muốn chăm chỉ, một đứa chỉ muốn nằm ườn.

Hôm nay bạn đang là con nào? Comment 🐱 hoặc 🐶 cho mọi người biết nha! 👇

#B&D #HàiHước #CuốiTuần #DânVănPhòng #MèoVàChó
```
```
🛵 KẸT XE SÀI GÒN – CUỘC ĐUA KHÔNG CÂN SỨC 🐌

7h30 sáng:
☀️ Trời nắng chang chang… nhưng vẫn mặc áo mưa (vì 5 phút nữa sẽ mưa, tin tui đi)
🥖 Tay trái: ổ bánh mì ăn dở
📱 Tay phải: Sếp đang gọi lần thứ 7
🛵 Bánh xe: nhích được đúng… 3cm

Và rồi một con ốc sên trên vỉa hè lướt qua, nhìn mình bằng ánh mắt khinh bỉ 😤

👉 Người ta đi làm bằng xe máy, mình đi làm bằng… niềm tin và sự kiên nhẫn.

Thành thật đi: kỷ lục kẹt xe lâu nhất của bạn là bao nhiêu phút? Comment xem ai là "chiến thần kẹt xe" nào! 👇😂

#B&D #HàiHước #KẹtXe #SàiGòn #DânVănPhòng #ĐiLàmMuộn
```

## Hình ảnh
- Mẫu ảnh `BDPost` (1080×1350) và Reels `BDReel` (1080×1920, 15s) trong `src/bd/`.
- Âm thanh Reels: nhạc nền vui tươi tự tạo (`scripts/make-bd-audio.mjs`, không lo bản quyền), tiếng "bụp" mỗi cảnh, "ting" ở câu chốt.
  Muốn dùng nhạc riêng: thay `public/audio/bd-music.wav` bằng file cùng tên (nhạc có bản quyền hợp lệ).
- Màu: nền vàng ấm `#FFE8A3`, nâu cà phê `#4B2E1E`, cam `#FF7A3D`. Font Be Vietnam Pro.
- Chữ trên hình ngắn hơn caption: headline ≤ 60 ký tự, mỗi bong bóng ≤ 110, punchline ≤ 70 (reel ≤ 100); ảnh: tổng chữ các bong bóng ≤ 300.
- Không dùng emoji 📅 / 🗓️ trên hình: font emoji vẽ sẵn ngày "July 17". Dùng ⏰ ☕ 😩 thay thế.
