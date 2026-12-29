---
description: Tạo bài đăng có ảnh hoặc Reels cho trang Facebook B&D bằng nhóm agent, xem trước rồi mới đăng.
argument-hint: <chủ đề> [ảnh|reel]
---
Tạo một bài đăng cho trang Facebook B&D về: **$ARGUMENTS**

Chạy nhóm agent theo thứ tự, mỗi bước bằng Agent tool với đúng subagent_type:

1. **bd-planner** — giao chủ đề (và dạng bài nếu người dùng ghi "ảnh"/"reel"). Nhận `slug` và `format`.
2. Chạy **song song** trong cùng một lượt:
   - **bd-copywriter** với slug.
   - **bd-visual** (nếu format = photo) hoặc **bd-video** (nếu format = reel) với slug.
3. **bd-reviewer** với slug. Nếu `CẦN SỬA`: giao lại cho agent liên quan (copywriter hoặc visual/video)
   kèm các mục ❌, rồi review lại. Tối đa 2 vòng sửa.
4. **Trình bày bản xem trước cho người dùng** (không gọi publisher ở bước này):
   - Gửi file ảnh/video (SendUserFile nếu có, không thì nêu đường dẫn) và dán nguyên caption.
   - Kết quả review.
   - Nếu sau 2 vòng sửa review vẫn `CẦN SỬA`, nói rõ trong bản xem trước là bài chưa đạt và chưa thể đăng.
   - Hỏi: "Đăng ngay, hẹn giờ (cho mình biết giờ), hay sửa gì?"
     Với Reels, nói rõ: không hẹn giờ được, và video sẽ được đưa lên nhánh `bd-media` công khai của repo để Facebook tải về
     (hoặc người dùng đưa URL riêng).
   Rồi **kết thúc lượt** và chờ người dùng trả lời.
5. Khi người dùng trả lời:
   - Muốn sửa (kể cả "đăng đi nhưng sửa X") → giao agent liên quan, review lại, quay lại bước 4. Không đăng bản chưa xem.
   - Hẹn giờ → tự đổi thành ngày giờ cụ thể theo giờ Việt Nam (UTC+7; lấy ngày hôm nay bằng `TZ=Asia/Ho_Chi_Minh date`),
     nhắc lại cho người dùng ("Hẹn 20:00 thứ Bảy 20/12, đúng không?") và chỉ đăng khi họ xác nhận.
   - Đồng ý rõ ràng → gọi **bd-publisher** với: slug, `DUYỆT: "<nguyên văn câu trả lời>"`, giờ hẹn nếu có,
     và với Reels: có được phép đẩy lên nhánh `bd-media` không (chỉ khi người dùng đồng ý).
   - Trả lời mơ hồ → hỏi lại, không đăng.
6. Báo kết quả đăng (id/link bài, hoặc lý do chưa đăng).

Không bao giờ gọi bd-publisher khi người dùng chưa đồng ý rõ ràng trong lượt trả lời gần nhất.
Chỉ bd-publisher được gọi công cụ đăng bài của Windsor (tạo bài, tải ảnh lên). Bạn (phiên chính) không tự gọi chúng,
kể cả khi publisher trả về "CHƯA ĐĂNG" — khi đó báo lý do cho người dùng và dừng.
Mỗi bài chỉ đăng một lần: publisher từ chối nếu đã có `published.json`.
