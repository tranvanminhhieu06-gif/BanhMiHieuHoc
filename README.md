# Bánh Mì Hiếu Học

Landing page của Bánh Mì Hiếu Học: giới thiệu mô hình bánh mì cho học sinh, sinh viên, **tuyển thành viên** và **kêu gọi nhà đầu tư** (mỗi phần có form đăng ký riêng).

## Chạy thử

Mở trực tiếp `index.html` bằng trình duyệt, hoặc chạy server tĩnh:

```bash
python -m http.server 5173
```

rồi vào http://localhost:5173

## Cấu trúc

- `index.html` — nội dung trang, icon và hình minh hoạ SVG
- `styles.css` — giao diện (design tokens ở đầu file)
- `app.js` — thực đơn trưng bày, kiểm tra và gửi form ứng tuyển / đầu tư
- `assets/` — logo, favicon
- `design-system/` — design system (màu, font, quy tắc)

## Ghi chú

- Form ứng tuyển và form đầu tư **chưa gửi dữ liệu đi đâu** (chưa có backend). Chỗ cần nối là hàm `submitLead()` trong `app.js`.
