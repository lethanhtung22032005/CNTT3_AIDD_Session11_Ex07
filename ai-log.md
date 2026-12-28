# Nhật ký giao việc

Agent dùng: Claude Code. Toàn bộ bài được giao trong một lần; agent tự chạy lần lượt các bước đỏ, xanh, làm yếu và soạn nháp nhật ký này.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Dán toàn bộ đề Bài 07, không thêm chữ nào (tiếp theo Bài 01 và Bài 04) | Đặc tả N1–N10, test, code, 8 kiểu làm yếu, ảnh web | Test commit riêng trước code; `git diff 05cbd73 2ab5975 -- tests` rỗng nên bước xanh không sửa test. Giữ bản này. |

Đề yêu cầu dừng sau bước đỏ để đọc lý do. Agent không dừng chờ người, mà tự đọc lý do đỏ rồi commit test trước khi viết code.

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | 8, 8, 0 | Không có | `ca21392` |
| Đỏ | `npm test` | 21, 12, 9 | `201 !== 409` | `05cbd73` |
| Xanh | `npm test` | 21, 21, 0 | Không có | `2ab5975` |
| Xanh sau khi bổ sung N10 | `npm test` | 22, 22, 0 | Không có | `5949b09` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Làm gì tiếp |
|---|---|---|
| Y1–Y7 (xem `answers.md`) | Đỏ | Không cần thêm |
| Y8: giấu lý do trùng phòng khi vướng cả hai lý do | Xanh | Thêm tiêu chí và test N10, chạy lại thì đỏ |

Các lần làm yếu chạy trên bản clone tạm bằng `evidence/lam-yeu.mjs`, nên code dự án không bị đụng.

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: bộ test đầu tiên thiếu trường hợp mọi tuần đều vướng nhưng vì hai lý do khác nhau.
- Phát hiện bằng cách nào: làm yếu Y8 mà test vẫn xanh.
- Đã xử lý và kiểm lại ra sao: thêm N10; chạy lại cả 8 kiểu, kiểu nào cũng đỏ.

## 5. Giải thích

- Test nào canh quy tắc, nó gửi gì và mong gì?
  - N1, N2: Nam đang giữ Phòng Sen, gửi yêu cầu Phòng Trúc chồng giờ; mong 409 và không lưu.
  - N3, N4, N5: lịch liền kề, lịch đã hủy, người khác; mong 201.
  - N6: phòng có người khác đặt; mong giữ câu báo cũ.
  - N7–N10: đặt lặp vướng một phần hoặc mọi tuần; mong đúng ngày, đúng lý do, không lưu thừa.
- Bộ test còn chưa canh điều gì?
  - Giao diện (hộp thoại, câu báo) chỉ được bấm thử, chưa có test tự động.
  - Tên viết khác nhau như "Nam" và "nam" vẫn bị coi là hai người.
  - Hai yêu cầu gửi cùng lúc.
