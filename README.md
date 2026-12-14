# Photo Sharing App (Full-Stack Project)

Dự án gồm 2 phần chính:

- **`photo-sharing-server`**: Backend Node.js / Express / MongoDB Mongoose API (Port: 8081).
- **`photo-sharing-client`**: Frontend React / Material-UI Single Page Application (Port: 3000).

---

## 1. Cấu hình Cơ sở dữ liệu MongoDB

Mở file `photo-sharing-server/.env` và đặt `DB_URL` thành URI kết nối MongoDB Atlas của bạn. Trong MongoDB Atlas, đảm bảo đã thêm IP hiện tại vào **Network Access**. Không commit file `.env`.

---

## 2. Nạp dữ liệu vào Database (`dbLoad.js`)

Mở terminal trong thư mục `photo-sharing-server`:

```bash
cd E:\Lab2-LTW\photo-sharing-server
node ./db/dbLoad.js
```

Sau khi chạy thành công, dữ liệu 6 người dùng mẫu, ảnh và bình luận sẽ được nạp vào database. Mỗi tài khoản mẫu có `login_name` là họ viết thường (`malcolm`, `ripley`, `took`, `kenobi`, `ludgate`, `ousterhout`) và mật khẩu mặc định là `weak`.

---

## 3. Khởi động Backend Server

Tại thư mục `photo-sharing-server`:

```bash
npm start
# hoặc: node index.js
```

Server sẽ lắng nghe tại `http://localhost:8081`.

### Các API đã được hỗ trợ:

1. `POST /admin/login` (hoặc `/api/admin/login`): Đăng nhập bằng `{ login_name, password }`, lưu phiên đăng nhập (`express-session`), trả về thông tin user (`_id`, `first_name`, `last_name`, `login_name`). Trả về `400` nếu sai thông tin.
2. `POST /admin/logout` (hoặc `/api/admin/logout`): Đăng xuất bằng cách xóa session. Trả về `400` nếu chưa đăng nhập.
3. `GET /admin/session` (hoặc `/api/admin/session`): Kiểm tra session hiện tại (`401` nếu chưa đăng nhập).
4. `POST /user` (hoặc `/api/user`): Đăng ký tài khoản mới (`login_name`, `password`, `first_name`, `last_name`, `location`, `description`, `occupation`). Trả về `400` kèm chuỗi mô tả lỗi nếu dữ liệu không hợp lệ hoặc trùng `login_name`.
5. `GET /user/list` (hoặc `/api/user/list`): Danh sách người dùng (`_id, first_name, last_name`).
6. `GET /user/:id` (hoặc `/api/user/:id`): Chi tiết người dùng. Trả về `400` nếu ID sai.
7. `GET /photosOfUser/:id` (hoặc `/api/photo/photosOfUser/:id`): Danh sách ảnh và bình luận của user.
8. `POST /commentsOfPhoto/:photo_id` (hoặc `/api/photo/commentsOfPhoto/:photo_id`): Thêm bình luận mới `{ comment }` vào ảnh (`400` nếu rỗng).
9. `POST /photos/new` (hoặc `/api/photo/photos/new`): Upload ảnh mới (`multipart/form-data`), lưu vào thư mục `images/` với tên duy nhất (`400` nếu không có file).
10. `GET /user/counts`: Đếm số lượng ảnh và bình luận của các users.
11. `GET /commentsOfUser/:id`: Danh sách bình luận do user viết kèm thumbnail ảnh.
12. `GET /test/info`: Thông tin phiên bản schema.

> Tất cả các API (ngoại trừ `/admin/login`, `/admin/logout` và đăng ký `POST /user`) sẽ trả về `401 Unauthorized` nếu chưa đăng nhập.

---

## 4. Khởi động Frontend Client

Mở một cửa sổ terminal mới trong thư mục `photo-sharing-client`:

```bash
cd E:\Lab2-LTW\photo-sharing-client
npm start
```

Ứng dụng sẽ chạy tại `http://localhost:3000`.
