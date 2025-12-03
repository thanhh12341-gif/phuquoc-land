# Hướng dẫn Setup Admin

## Tạo Admin đầu tiên

Chạy lệnh sau để tạo tài khoản admin:

```bash
npx tsx scripts/setup-admin.ts admin@example.com YourSecurePassword123
```

Thay thế:
- `admin@example.com` bằng email của bạn
- `YourSecurePassword123` bằng mật khẩu mạnh

## Đăng nhập

1. Truy cập: `http://localhost:3000/login`
2. Nhập email và mật khẩu đã tạo
3. Sau khi đăng nhập thành công, bạn sẽ được chuyển đến `/admin`

## Lưu ý

- Mật khẩu được hash bằng bcrypt (salt rounds = 10)
- Session lưu trong HTTP-only cookies, hết hạn sau 7 ngày
- Nếu gặp lỗi, hãy xóa cookies và đăng nhập lại

