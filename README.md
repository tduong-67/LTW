# Hướng Dẫn Thực Hiện Lab 2: Appserver and Database

Dự án gồm 2 phần chính:

- **`photo-sharing-server`**: Backend Node.js / Express / MongoDB Mongoose API (Port: 8081).
- **`photo-sharing-client`**: Frontend React / Material-UI Single Page Application (Port: 3000).

---

## 1. Cấu hình Cơ sở dữ liệu MongoDB

Mở file `photo-sharing-server/.env` và đặt `DB_URL` thành URI kết nối MongoDB Atlas của bạn. Dùng URI `mongodb://` với các host và tùy chọn replica set, hoặc URI `mongodb+srv://` do Atlas cung cấp:

```env
DB_URL=mongodb://<username>:<password>@<host-1>:27017,<host-2>:27017,<host-3>:27017/photo_sharing?tls=true&replicaSet=<replica-set>&authSource=admin
PORT=8081
```

Thay các phần trong dấu `<...>` bằng giá trị từ MongoDB Atlas. Nếu username hoặc password có ký tự đặc biệt, hãy URL-encode chúng. Trong Atlas, chỉ thêm IP hiện tại vào **Network Access**; tránh mở truy cập cho mọi IP. Không commit file `.env`.

---

## 2. Nạp dữ liệu vào Database (`dbLoad.js`)

Mở terminal trong thư mục `photo-sharing-server`:

```bash
cd E:\Lab2-LTW\photo-sharing-server
node ./db/dbLoad.js
```

Sau khi chạy thành công, dữ liệu người dùng và hình ảnh mẫu sẽ được nạp đầy đủ vào database.

---

## 3. Khởi động Backend Server

Tại thư mục `photo-sharing-server`:

```bash
npm start
# hoặc: node index.js
```

Server sẽ lắng nghe tại `http://localhost:8081`.

### Các API đã được hỗ trợ:

1. `GET /user/list` (hoặc `/api/user/list`): Danh sách người dùng (chỉ gồm `_id, first_name, last_name`).
2. `GET /user/:id` (hoặc `/api/user/:id`): Chi tiết người dùng (`_id, first_name, last_name, location, description, occupation`). Trả về HTTP `400` nếu ID sai.
3. `GET /photosOfUser/:id` (hoặc `/api/photo/photosOfUser/:id`): Danh sách ảnh của user và toàn bộ comments kèm thông tin user (`_id, first_name, last_name`) của người bình luận. Trả về HTTP `400` nếu ID sai.
4. `GET /user/counts`: Đếm số lượng ảnh và số lượng bình luận của tất cả users (phục vụ Extra Credit count bubbles).
5. `GET /commentsOfUser/:id`: Danh sách tất cả bình luận do user viết kèm thumbnail ảnh (phục vụ Extra Credit).
6. `GET /test/info`: Thông tin phiên bản schema.

---

## 4. Khởi động Frontend Client

Mở một cửa sổ terminal mới trong thư mục `photo-sharing-client`:

```bash
cd E:\Lab2-LTW\photo-sharing-client
npm start
```

Ứng dụng sẽ tự động mở tại trình duyệt: `http://localhost:3000`.

---

## 5. Các tính năng nổi bật đã hoàn thành

1. **Problem 1 (40 điểm)**: Toàn bộ Backend API đúng chuẩn định dạng, xử lý lỗi 400 cho ID không hợp lệ, truy vấn Mongoose bất đồng bộ tối ưu.
2. **Problem 2 (10 điểm)**: Cài đặt `fetchModel` trong `lib/fetchModelData.js` và tích hợp vào `UserDetail`, `UserList`, `UserPhotos`.
3. **Extra Credit (10 điểm)**:
   - **Count Bubbles**: Thanh điều hướng bên trái có 2 bong bóng đếm cho mỗi user:
     - Bong bóng xanh lá: Số lượng ảnh user sở hữu.
     - Bong bóng đỏ: Số lượng bình luận user đã viết.
   - **User Comments View**: Nhấp vào bong bóng đỏ sẽ chuyển đến view hiển thị toàn bộ bình luận của user đó kèm hình thu nhỏ (thumbnail) của ảnh được bình luận. Nhấp vào bình luận hoặc ảnh thu nhỏ sẽ chuyển thẳng tới view chi tiết ảnh đó.
   - **Advanced Features (Stepper)**: Checkbox trên TopBar cho phép bật/tắt chế độ xem từng ảnh một (Next / Previous).
