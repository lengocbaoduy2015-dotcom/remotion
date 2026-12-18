# Vòng hình ảnh lần 1: ĐẠT

Phong cách: `hoat-hinh-2d`, 7 ảnh `out/tinh-yeu/canh-01.png` đến `canh-07.png`. Giọng đọc chưa có do lỗi mạng, không tính là lỗi. Vùng an toàn lấy theo `SAFE` trong `src/funny/theme.ts` (trên 220, dưới 420, trái 70, phải 150).

| Cảnh | Kết quả | Ghi chú |
|---|---|---|
| 1 hook | Đạt | Emoji 🤝 hiển thị đúng, chữ đen trên nền vàng rõ, không tràn. Phụ đề nằm trên mép an toàn dưới (y ≈ 1500). |
| 2 skit | Đạt | Bong bóng "Để anh mượn đồng hồ xịn của bố!" chỉ đúng vào Anh. Em đứng tư thế `shock`, Anh tư thế `laugh`, đúng với kịch bản. Không ai bị che hay cắt khỏi khung, tay chân bình thường. |
| 3 chat | Đạt | Emoji 👀 và 🤫 hiển thị đúng. Bình luận của người khác nằm bên trái, của mình nằm bên phải màu xanh, đúng vai. Chữ không bị cắt. |
| 4 skit | Đạt | Bong bóng chỉ đúng vào Anh, cả hai cùng `laugh` đúng như kịch bản. Mép phải bong bóng (x ≈ 968) lấn khoảng 38px vào vùng nút TikTok, nhưng chữ vẫn nằm trong vùng an toàn (x ≤ 880). |
| 5 chat | Đạt | Emoji 🔥 hiển thị đúng, hai bình luận của Bố rõ ràng, nhìn là thấy cú twist. |
| 6 skit | Đạt | Bong bóng chỉ đúng vào Em (người nói), Em đang `facepalm`, Bố và Anh đang `shock` đúng như kịch bản. Tay giơ lên của Anh chạm sát mép dưới bong bóng nhưng không bị che. |
| 7 cta | Đạt | Chữ trắng có viền bóng, đủ tương phản trên nền hồng. Nút "Follow @FunnyVids" rõ, nằm trong vùng an toàn. |

Không thấy lỗi hiển thị nào cần chặn: không ô vuông thay emoji, không chữ chồng lên nhau, không nhân vật bị cắt, bong bóng thoại chỉ đúng người nói ở cả 3 cảnh skit.

## Cần sửa
Không có lỗi chặn. Mấy gợi ý dưới đây làm được thì tốt, không bắt buộc:
1. Cảnh 6, nhân vật Bố (**đạo diễn**, có thể cần code ở `src/funny/characters.tsx`): Bố và Anh vẽ giống hệt nhau, chỉ khác màu áo. Người xem phải đọc nhãn mới biết ai là bố. Nên thêm nét cho người lớn tuổi (ria mép, kính, tóc hai bên mai bạc) nếu code có hỗ trợ.
2. Cảnh 6, beat 3, trường `line` (**biên kịch**): bong bóng xuống dòng chỉ còn mỗi chữ "em" ở dòng cuối. Rút gọn thành "Anh ơi… bố anh vừa kết bạn với em" để vừa 2 dòng.
3. Cảnh 4, bong bóng thoại (**đạo diễn**): bong bóng lấn nhẹ vào vùng nút TikTok bên phải. Nếu dễ thì giới hạn độ rộng bong bóng trong `SAFE.right`.
