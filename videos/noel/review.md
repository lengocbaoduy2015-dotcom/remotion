# Vòng hình ảnh lần 2: ĐẠT

Đã xem lại 7 ảnh `out/noel/canh-01.png` đến `canh-07.png` (1080x1920). Vùng an toàn theo `src/funny/theme.ts`: `SAFE = { top: 220, bottom: 420, left: 70, right: 150 }`, tức nội dung phải nằm trong x 70–930, y 220–1500.
Giọng đọc AI chưa có do mạng chặn: đã biết, không tính là lỗi hình.

Đối chiếu 3 lỗi vòng 1:
1. Phụ đề: đã sửa. `Subtitle` giờ dùng `bottom: SAFE.bottom`, `Safe` dùng `paddingBottom: SAFE.bottom + 160`. Hộp phụ đề nằm ở y≈1368–1500, x 70–930 ở cả 7 cảnh.
2. Cảnh 7: đã sửa. `camera: "static"`, tiêu đề "Hội bạn có đứa nào..." nằm ở x≈72–928.
3. Cảnh 5: đã sửa. `camera: "static"`, dòng "Tối 24/12, ra quán trà" nằm ở x≈78–922.

| Tiêu chí | Kết quả | Ghi chú |
|---|---|---|
| Chữ tràn / bị cắt / chồng nhau | Đạt | Không còn dòng nào lấn lề. Cảnh 2–3: khung chat kết thúc ở y≈1340, phụ đề bắt đầu ở y≈1368, không đè nhau. Cảnh 5: dòng dưới kết thúc ở y≈1275. Cảnh 6 (dutch): chữ nằm trong x≈85–885. |
| Vùng an toàn (mép dưới) | Đạt | Phụ đề và mọi nội dung kết thúc ở y≤1500, dải 420px dưới cùng để trống. |
| Emoji | Đạt | 🎄 🤞 🙈 🙂 😶 🎅 🧋 👇 đều hiện đúng, không có ô vuông. |
| Tương phản màu | Đạt | Chữ trắng có bóng trên nền xanh, chữ đen trên khung vàng và bong bóng chat, phụ đề trắng trên nền navy: đều dễ đọc. |
| Đúng ý kịch bản | Đạt | Hook, 2 khung chat, "cho đỡ quê", meme quán trà sữa, câu chốt "khác bàn" góc dutch, CTA có nút Follow @FunnyVids: khớp `script.json`. |
| Bố cục khác | Ghi chú nhẹ | Cảnh 1: khung vàng của hook rộng x≈37–958 (góc punch, khung nghiêng), chữ bên trong vẫn ở x≈100–895. Không bắt sửa. |

## Cần sửa
Không có. Có thể render MP4 cuối (sau khi có giọng đọc).
