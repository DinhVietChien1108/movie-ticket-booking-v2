# Đặt Vé Xem Film

Website đặt vé xem film gồm backend FastAPI và frontend React. Bản này đã chỉnh lại giao diện, bỏ chữ fullstack/demo trên trang chủ, thêm nhiều phim mẫu, có đăng ký tài khoản, đăng ký Admin, thêm/sửa/xóa phim và màn hình thanh toán chuyển khoản bằng STK + QR ảo.

## Chức năng chính

- Đăng ký / đăng nhập tài khoản bằng JWT.
- Tạo tài khoản khách hàng hoặc Admin.
- Trang chủ hiển thị nhiều phim.
- Xem chi tiết phim, chọn suất chiếu, chọn ghế.
- Bấm thanh toán sẽ hiện ngân hàng, số tài khoản, nội dung chuyển khoản và QR ảo.
- Xác nhận thanh toán để tạo vé.
- Trang Vé của tôi xem lịch sử vé.
- Trang Admin thêm, sửa, xóa phim.
- Khi Admin thêm phim mới, backend tự tạo vài suất chiếu mẫu để phim đặt vé được ngay.

## Chạy bằng VS Code

Mở folder `movie-ticket-booking-v2` bằng VS Code.

### 1. Chạy backend

Mở Terminal 1:

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m app.seed
python -m uvicorn app.main:app --reload
```

Backend chạy ở:

```text
http://localhost:8000
```

Swagger API:

```text
http://localhost:8000/docs
```

### 2. Chạy frontend

Mở Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Frontend chạy ở:

```text
http://localhost:5173
```

## Tạo tài khoản

Vào:

```text
http://localhost:5173/register
```

Tạo tài khoản khách hàng bình thường.

Nếu muốn tạo Admin, chọn loại tài khoản `Admin quản trị`, nhập mã:

```text
CINEADMIN2026
```

Sau khi đăng ký Admin, menu `Quản trị` sẽ hiện ra để thêm/sửa/xóa phim.

## Nếu máy bạn có database cũ

Nếu bạn từng chạy bản cũ và vẫn thấy ít phim, xóa file database cũ trong `backend` rồi seed lại:

```bash
cd backend
del movie_ticket.db
python -m app.seed
```

Nếu tên file database khác, xem trong folder `backend` có file `.db` nào thì xóa file đó.

## Gợi ý ghi vào CV

```text
Movie Ticket Booking System | FastAPI, React, TypeScript, SQLAlchemy, SQLite, JWT

- Built a movie ticket booking website with user registration, JWT login, movie browsing, showtime selection, seat booking and booking history.
- Implemented an admin dashboard to create, update and delete movies with role-based authorization.
- Designed RESTful APIs for movies, showtimes, seats, bookings, authentication and admin management.
- Added a simulated bank transfer checkout flow showing bank account details, transfer content and a virtual QR code.
```
