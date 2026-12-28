# Bài 07 - Một người giữ hai phòng cùng giờ

Tiêu chí N1–N10 và quyết định cho đặt lặp: `docs/specs/one-room-per-person.md`.

## 1. Quyết định cho tuần bị vướng khi đặt lặp

Xử lý giống tuần trùng phòng: chưa lưu gì, liệt kê ngày vướng kèm lý do, cho người dùng chọn đặt các tuần còn trống hoặc hủy thao tác. Vướng mọi tuần thì từ chối.

## 2. Lý do đỏ (commit `05cbd73`, chỉ có test)

21 test: 12 xanh, 9 đỏ. Chi tiết ở `evidence/02-do.txt`.

| Test | Đỏ hay xanh | Vì sao |
|---|---|---|
| N1, N2 (5 kiểu) | Đỏ `201 !== 409` | Máy chủ chỉ kiểm phòng, chưa kiểm người đặt |
| N7, N9 | Đỏ `201 !== 409` | Đặt lặp cũng chưa kiểm người đặt |
| N8 | Đỏ | Lưu cả tuần Nam đang bận |
| N3, N4, N5, N6 | Xanh sẵn | Đây là các đường không được chặn nhầm; test giữ cho code mới không làm hỏng |

## 3. Câu báo lỗi

| Tình huống | Câu báo |
|---|---|
| Phòng đã có người đặt (giữ nguyên) | Phòng đã có người đặt trong giờ này |
| Người đặt đang giữ phòng khác | Nam đang giữ Phòng Sen lúc 09:00–10:00 cùng ngày. Một người không giữ hai phòng chồng giờ. |
| Đặt lặp, vướng một phần | Hộp thoại: "14/12/2026: Nam đang giữ Phòng Sen lúc 09:00–10:00" |
| Đặt lặp, vướng mọi tuần | Không còn tuần nào đặt được. Nam đang giữ phòng khác chồng giờ: (từng ngày, phòng, giờ) |

## 4. Làm yếu quy tắc

| Mã | Làm yếu | Lần 1 (21 test) | Lần 2 (22 test) |
|---|---|---|---|
| Y1 | Chỉ so giờ bắt đầu | Đỏ 8 | Đỏ 9 |
| Y2 | Tính cả lịch liền kề phía trước | Đỏ 2 | Đỏ 2 |
| Y3 | Tính cả lịch liền kề phía sau | Đỏ 1 (N3) | Đỏ 1 |
| Y4 | Tính cả lịch đã hủy | Đỏ 1 (N4) | Đỏ 1 |
| Y5 | Không phân biệt người đặt | Đỏ 1 (N5) | Đỏ 1 |
| Y6 | Bỏ quy tắc khi đặt lặp | Đỏ 3 | Đỏ 4 |
| Y7 | Dùng lại câu báo cũ | Đỏ 1 (N1) | Đỏ 1 |
| Y8 | Vướng cả hai lý do ở mọi tuần nhưng giấu lý do trùng phòng | **Xanh hết** | Đỏ 1 (N10) |

Y8 còn xanh nên đã bổ sung tiêu chí và test N10. Kết quả: `evidence/04-tong-hop.txt` và `evidence/06-tong-hop.txt`.

## 5. Bấm thử trên web

| Thao tác | Kết quả | Ảnh trong `evidence/` |
|---|---|---|
| Đặt một buổi Phòng Trúc 14/12/2026 09:30–10:30 | Bị từ chối, nêu Phòng Sen 09:00–10:00 | `web-ex07-1-*.png` |
| Đặt Phòng Sen cùng giờ để so câu báo | "Phòng đã có người đặt trong giờ này" | `web-ex07-2-*.png` |
| Đặt lặp 3 tuần Phòng Trúc từ 07/12/2026 | Hộp thoại nêu ngày 14/12/2026 và lý do | `web-ex07-3-*.png` |
| Bấm "Đặt các tuần còn trống" | Đã đặt 2 buổi: 07/12 và 21/12 | `web-ex07-4-*.png` |
| Đặt lặp Phòng Mai khi cả 3 tuần đều vướng | Bị từ chối, nêu đủ 3 ngày | `web-ex07-5-*.png` |
| Đặt lặp ở màn hình rộng 390px, vướng vì cả hai lý do | Bị từ chối, nêu đủ hai lý do, không tràn ngang | `web-ex07-6-*.png` |
