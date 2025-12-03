# Hướng dẫn Thiết lập Admin

## Bước 1: Tạo bảng admin_users trong Supabase

Đảm bảo bạn đã tạo bảng `admin_users` với cấu trúc sau:

```sql
CREATE TABLE admin_users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Bước 2: Tạo tài khoản Admin đầu tiên

Có 2 cách để tạo tài khoản admin:

### Cách 1: Sử dụng Script (Khuyến nghị)

1. Cài đặt tsx nếu chưa có:
```bash
npm install -g tsx
```

2. Chạy script:
```bash
npx tsx scripts/setup-admin.ts admin@example.com YourSecurePassword123
```

### Cách 2: Sử dụng Node.js REPL

1. Tạo file tạm `create-admin.js`:
```javascript
const { createInitialAdmin } = require('./lib/adminSetup.ts');

createInitialAdmin('admin@example.com', 'YourSecurePassword123')
  .then(() => {
    console.log('✅ Admin created successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
```

2. Chạy: `node create-admin.js`

## Bước 3: Đăng nhập

1. Truy cập `/login`
2. Nhập email và mật khẩu đã tạo
3. Sau khi đăng nhập thành công, bạn sẽ được chuyển đến `/admin`

## Lưu ý Bảo mật

- Mật khẩu được hash bằng bcrypt với salt rounds = 10
- Session được lưu trong HTTP-only cookies
- Cookies có secure flag trong production
- Session hết hạn sau 7 ngày

## Cấu trúc Authentication

- **Login**: `/api/auth/login` - Xác thực và tạo session
- **Logout**: `/api/auth/logout` - Xóa session
- **Check**: `/api/auth/check` - Kiểm tra trạng thái đăng nhập

## Troubleshooting

### Lỗi "Email hoặc mật khẩu không đúng"
- Kiểm tra email và mật khẩu đã nhập đúng chưa
- Đảm bảo tài khoản admin đã được tạo trong database

### Lỗi khi tạo admin "Email đã tồn tại"
- Email này đã có trong hệ thống
- Sử dụng email khác hoặc reset mật khẩu

### Không thể truy cập `/admin`
- Đảm bảo đã đăng nhập thành công
- Kiểm tra cookies trong browser
- Thử đăng nhập lại



