# 🐺 Quản Trò Ma Sói Tự Động (Werewolf Host Tool)

Ứng dụng web hỗ trợ Quản trò điều hành trò chơi Ma Sói tự động mà không cần giọng nói quản trò (phát âm thanh). Giao diện tối ưu hoàn toàn cho thiết bị di động (Mobile-first) với thiết kế Dark Glassmorphism cao cấp, hiệu ứng chuyển động mượt mà.

## 🌟 Tính Năng Nổi Bật

- **Không Cần Giọng Nói**: Thích hợp cho các buổi chơi trực tiếp cần sự tập trung cao hoặc người chơi tự đọc diễn biến trên màn hình.
- **Hỗ Trợ 11 Vai Trò**: Dân thường, Ma sói, Tiên tri, Bảo vệ, Phù thủy, Thợ săn (ngắm bắn mỗi đêm), Thần tình yêu, Kẻ thổi sáo, Chán đời, Bán sói (hóa sói khi bị cắn), Kẻ phá hoại (cấm chat).
- **Hai Chế Độ Chia Bài**:
  - **Tự động chia bài ngẫu nhiên**: Người chơi lần lượt nhấp vào màn hình để xem vai trò một cách bảo mật.
  - **Quản trò tự điền bài**: Thích hợp khi chơi bài giấy thật ngoài đời, quản trò tự nhập vai trò để máy tính quản lý tiến trình.
- **Quản Lý Diễn Biến Đêm/Ngày**:
  - Máy trạng thái tự động sắp xếp thứ tự thức dậy của các vai trò trong đêm.
  - Tự động ghi chép các hành động: cắn của Sói, bảo vệ của Bảo vệ, cứu/độc của Phù thủy, soi của Tiên tri, cấm chat của Kẻ phá hoại, ngắm bắn của Thợ săn, ghép đôi của Cupid.
  - Xử lý các logic phức tạp: Tình nhân chết chung, Thợ săn kéo theo mục tiêu, Bán sói hóa sói khi bị cắn, Kẻ phá hoại cấm chat ngày hôm sau.
- **Nhật Ký Trò Chơi Chi Tiết**: Ghi chép tường tận mọi sự kiện xảy ra qua từng ngày đêm và hiển thị khi kết thúc trò chơi.
- **Tự Động Phát Hiện Thắng Thua**: Kết thúc game và hiển thị phe thắng cuộc ngay khi đạt điều kiện.

## 🚀 Hướng Dẫn Deploy Lên GitHub Pages

Để đưa trang web này lên GitHub Pages cá nhân của bạn hoàn toàn miễn phí, hãy làm theo các bước sau:

1. **Tạo Repository mới trên GitHub**:
   - Truy cập [GitHub](https://github.com/) và tạo một repository mới tên là `wolf-game` (hoặc tên tùy ý), để chế độ **Public**.

2. **Đẩy mã nguồn lên GitHub**:
   - Mở Terminal/Command Prompt trong thư mục dự án và chạy các lệnh:
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/<tên-tài-khoản-github>/<tên-repo>.git
     git push -u origin main
     ```

3. **Kích hoạt GitHub Pages**:
   - Truy cập vào repository của bạn trên GitHub.
   - Chọn mục **Settings** (Cài đặt) -> **Pages** (ở menu bên trái).
   - Tại phần **Build and deployment** -> **Source**, chọn **Deploy from a branch**.
   - Tại phần **Branch**, chọn nhánh `main` và thư mục `/ (root)`, sau đó nhấn **Save**.
   - Chờ khoảng 1-2 phút, GitHub sẽ cung cấp một đường link dạng `https://<tên-tài-khoản-github>.github.io/<tên-repo>/` để bạn truy cập và sử dụng trên điện thoại!

## 🛠️ Công Nghệ Sử Dụng

- **HTML5**: Cấu trúc ứng dụng dạng SPA (Single Page Application).
- **Vanilla CSS3**: Giao diện thiết kế theo hệ màu HSL, hiệu ứng mờ kính (Glassmorphism), chuyển động vi mô (Micro-animations).
- **Vanilla Javascript (ES6+)**: Xử lý logic và vòng đời trò chơi.
- Không sử dụng thư viện ngoài hay cơ sở dữ liệu để tải trang nhanh nhất và chạy mượt mà trên mọi trình duyệt di động.
