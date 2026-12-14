# Session 06 — Đặt phòng họp (Trước và Sau khi có quy ước `AGENTS.md`)

Repo chứa phiên bản **`app-b`** hoàn chỉnh sau khi bổ sung quy ước [`AGENTS.md`](AGENTS.md) và thiết kế tham khảo trong [`docs/design/`](docs/design/), kèm bảng đối chiếu [`comparison.md`](comparison.md) và ảnh so sánh Lượt A vs Lượt B.

## Cấu trúc chính

- [`AGENTS.md`](AGENTS.md) — 12 quyết định ngắn gọn, cụ thể và kiểm được trực tiếp trên web.
- [`docs/design/`](docs/design/) — Hai ảnh thiết kế tham khảo (`rooms.png`, `my-bookings.png`).
- [`comparison.md`](comparison.md) — Bảng so sánh chi tiết Lượt A (không có quy ước) và Lượt B (có quy ước) kèm bằng chứng kiểm thử và kết luận.
- [`docs/screenshots/`](docs/screenshots/) — Ảnh chụp màn hình thực tế của Lượt A, Lượt B và ảnh ghép đặt cạnh nhau.
- `server/`, `src/` — Mã nguồn API Node/SQLite và giao diện React/Vite của `app-b`.

## So sánh trực quan Lượt A vs Lượt B

### Màn "Phòng họp"
![So sánh màn Phòng họp](docs/screenshots/side-by-side-rooms.png)

### Màn "Lịch của tôi"
![So sánh màn Lịch của tôi](docs/screenshots/side-by-side-my-bookings.png)

## Cách chạy ứng dụng

Yêu cầu Node.js >= 22 (dùng `node:sqlite` tích hợp sẵn).

```bash
npm install
npm run server
npm run dev
```

Mở trình duyệt tại `http://localhost:5190`.
