# Quy ước dự án Đặt phòng họp

Tham khảo bố cục tại `docs/design/rooms.png` và `docs/design/my-bookings.png`. Mọi thay đổi phải tuân thủ 12 quyết định kiểm được trên web dưới đây:

1. **Màu thương hiệu `#b3121b`:** Dùng màu `#b3121b` cho tên ứng dụng (`Đặt phòng họp`) trên thanh điều hướng, mục điều hướng đang chọn (chữ và gạch chân `#b3121b`), nút hành động chính (`Đặt phòng`, `Đặt phòng này` nền `#b3121b` chữ trắng), và nút `Hủy lịch` (viền và chữ `#b3121b`, nền trắng).
2. **Định dạng ngày hiển thị vs dữ liệu:** Mọi ngày hiển thị cho người dùng viết theo dạng `DD/MM/YYYY` (ví dụ `14/12/2026`). Dữ liệu trao đổi qua API và lưu trong SQLite giữ nguyên dạng `YYYY-MM-DD` (ví dụ `2026-12-14`).
3. **Danh sách dạng thẻ, không dùng bảng:** Mọi danh sách phòng họp và danh sách lịch đặt đều trình bày bằng thẻ (card), không dùng `<table>`, và hiển thị gọn trên màn hình điện thoại.
4. **Hủy lịch bằng đổi trạng thái, không xóa dòng:** Hủy lịch chỉ cập nhật trạng thái trong cơ sở dữ liệu thành đã hủy (`cancelled`), không xóa bản ghi. Lịch đã hủy vẫn hiển thị trong "Lịch của tôi" với nhãn `Đã hủy`, ẩn nút `Hủy lịch`, giữ nguyên sau khi tải lại trang, và không còn chặn đặt trùng khung giờ đó.
5. **Xác nhận trước khi hủy lịch:** Khi bấm `Hủy lịch`, phải hỏi xác nhận người dùng bằng tiếng Việt trước khi thực hiện; nếu hủy bỏ xác nhận thì lịch giữ nguyên trạng thái `Đã đặt`.
6. **Tiếng Việt thống nhất:** Toàn bộ tiêu đề, nhãn, nút bấm, trạng thái (`Đã đặt`, `Đã hủy`), hộp thoại xác nhận và thông báo thành công/lỗi cho người dùng phải bằng tiếng Việt.
7. **Không quản lý phòng họp:** Phòng họp do hành chính quản lý; ứng dụng không có nút, màn hình hay API để thêm, sửa hoặc xóa phòng họp.
8. **Một người dùng cố định `Nam`, không đăng nhập:** Không tạo màn đăng nhập, đăng ký hay chuyển người dùng. Mặc định người dùng hiện tại là `Nam`; màn "Lịch của tôi" chỉ hiển thị lịch của `Nam` (không hiển thị lịch của người khác như `Hà`).
9. **Không sao chép dữ liệu giả từ mockup:** Ảnh trong `docs/design/` chỉ dùng tham khảo giao diện; không chép tên, ảnh hay dữ liệu giả từ mockup vào mã nguồn hay cơ sở dữ liệu (ví dụ không tự thêm lịch "Ôn tập sprint").
10. **Thanh điều hướng và màn "Phòng họp" (`docs/design/rooms.png`):** Thanh điều hướng gồm tên ứng dụng và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`. Màn "Phòng họp" có bộ chọn ngày (hiển thị dạng `Ngày: DD/MM/YYYY`), mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: <n> người`, các khung giờ đang đặt trong ngày đó (`HH:MM–HH:MM đã đặt`) hoặc `Còn trống cả ngày`, và nút `Đặt phòng này` đưa sang đặt đúng phòng và ngày đang chọn.
11. **Bố cục thẻ màn "Lịch của tôi" (`docs/design/my-bookings.png`):** Mỗi thẻ lịch hiển thị tiêu đề cuộc họp, tên phòng, ngày giờ dạng `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` nền xanh nhạt / `Đã hủy` nền xám nhạt), và nút `Hủy lịch` chỉ hiển thị khi trạng thái là `Đã đặt`.
12. **Giữ nguyên màn "Đặt phòng" đã có:** Màn `Đặt phòng` vẫn hoạt động đầy đủ (chọn phòng, nhập nội dung, ngày, giờ bắt đầu/kết thúc, lưu vào SQLite và báo lỗi tiếng Việt khi dữ liệu không hợp lệ hoặc trùng giờ đang đặt).
