# Đặc tả: Một người không giữ hai phòng cùng giờ

## 1. Vấn đề

Nam đặt được Phòng Sen và Phòng Trúc cùng khung giờ. Phòng bị giữ chỗ mà không ai dùng.

## 2. Quy tắc

- Một người (`owner`) không giữ hai lịch `Đã đặt` chồng giờ trong cùng ngày, dù khác phòng.
- Chồng giờ: lịch cũ bắt đầu trước khi lịch mới kết thúc **và** kết thúc sau khi lịch mới bắt đầu.
- Lịch liền kề và lịch `Đã hủy` không tính.
- Phòng đã có người đặt thì vẫn báo lỗi cũ. Lỗi mới chỉ dùng khi phòng trống nhưng người đặt đang bận.

## 3. Quyết định cho đặt lặp hằng tuần

Tuần bị vướng vì người đặt đang giữ phòng khác được xử lý **giống tuần trùng phòng**:

- Vướng một phần: chưa lưu gì, liệt kê ngày vướng kèm lý do, cho chọn "Đặt các tuần còn trống" hoặc "Hủy thao tác".
- Vướng mọi tuần: từ chối, không lưu gì.

Lý do: người dùng đã quen luồng này. Tự động bỏ tuần thì họ không biết mình thiếu buổi; từ chối cả chuỗi thì họ phải đặt lại từng tuần.

Máy chủ trả `conflictDates` (mọi ngày vướng, như cũ) và thêm `ownerConflicts` (các ngày vướng vì người đặt: `date`, `roomName`, `startTime`, `endTime`).

## 4. Tiêu chí nghiệm thu

Cho trước chung: Nam đã giữ Phòng Sen 09:00–10:00.

| Số | Loại | Khi | Thì |
|---|---|---|---|
| N1 | Từ chối | Nam đặt Phòng Trúc 09:30–10:30 cùng ngày | 409; câu báo nêu Phòng Sen và 09:00–10:00, khác câu "phòng đã có người đặt"; không lưu, lịch cũ còn nguyên |
| N2 | Từ chối | Nam đặt Phòng Trúc trùng khít, bao trùm, nằm trong, hoặc chỉ lấn 1 phút ở đầu hay cuối | 409 mỗi trường hợp, không lưu |
| N3 | Ranh giới | Nam đặt Phòng Trúc 08:00–09:00 và 10:00–11:00 | 201 cả hai |
| N4 | Đường đúng | Lịch Phòng Sen đã hủy, Nam đặt Phòng Trúc 09:00–10:00 | 201 |
| N5 | Đường đúng | Hà đặt Phòng Trúc 09:00–10:00 | 201 |
| N6 | Từ chối | Hà đặt Phòng Sen 09:30–10:30 | 409, vẫn là câu "Phòng đã có người đặt trong giờ này" |
| N7 | Từ chối (lặp) | Nam đặt lặp 3 tuần ở Phòng Trúc, vướng tuần 2 | 409 `partialConflict`; `ownerConflicts` nêu ngày, phòng, giờ; chưa lưu buổi nào |
| N8 | Đường đúng (lặp) | Như N7 nhưng chọn đặt các tuần còn trống | 201, chỉ lưu tuần 1 và 3 |
| N9 | Từ chối (lặp) | Nam vướng mọi tuần của chuỗi | 409, không có `partialConflict`, câu báo nêu lý do người đặt đang bận, không lưu |
| N10 | Từ chối (lặp) | Mọi tuần đều vướng, tuần thì vì Nam bận, tuần thì vì phòng có người đặt | 409, câu báo nêu đủ hai lý do, không lưu |

## 5. Ngoài phạm vi

- Không gộp tên viết khác nhau ("Nam", "nam"): ứng dụng chưa có đăng nhập.
- Không sửa các lịch chồng giờ đã có từ trước.
