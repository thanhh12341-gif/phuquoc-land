# Hướng dẫn lấy Google Maps API Key

## Bước 1: Tạo Google Cloud Project

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Đăng nhập bằng tài khoản Google của bạn
3. Tạo một Project mới:
   - Click vào dropdown project ở đầu trang
   - Chọn "New Project"
   - Đặt tên project (ví dụ: "Phu Quoc Land")
   - Click "Create"

## Bước 2: Bật Google Maps JavaScript API

1. Trong Google Cloud Console, vào **APIs & Services** > **Library**
2. Tìm kiếm "Maps JavaScript API"
3. Click vào "Maps JavaScript API"
4. Click nút **"Enable"** để bật API

**Lưu ý:** Bạn cũng có thể cần bật các API sau (tùy chọn):
- **Maps Embed API** (để nhúng bản đồ trong iframe)
- **Geocoding API** (nếu cần chuyển đổi địa chỉ thành tọa độ)

## Bước 3: Tạo API Key

1. Vào **APIs & Services** > **Credentials**
2. Click nút **"+ CREATE CREDENTIALS"** ở đầu trang
3. Chọn **"API key"**
4. API Key sẽ được tạo tự động và hiển thị trong popup
5. **Copy API Key này** (bạn sẽ cần nó sau)

## Bước 4: Cấu hình API Key (Quan trọng cho bảo mật)

1. Click vào API Key vừa tạo để chỉnh sửa
2. Trong phần **"Application restrictions"**:
   - Chọn **"HTTP referrers (web sites)"**
   - Thêm các domain/URL được phép:
     ```
     localhost:3000/*
     yourdomain.com/*
     *.yourdomain.com/*
     ```
3. Trong phần **"API restrictions"**:
   - Chọn **"Restrict key"**
   - Chọn các API được phép:
     - ✅ Maps JavaScript API
     - ✅ Maps Embed API (nếu đã bật)
4. Click **"Save"**

## Bước 5: Thêm API Key vào dự án

1. Tạo hoặc mở file `.env.local` trong thư mục gốc của dự án
2. Thêm dòng sau:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSy...your_actual_api_key_here
```

**Lưu ý:**
- Thay `AIzaSy...your_actual_api_key_here` bằng API Key thực tế bạn đã copy
- Không có khoảng trắng xung quanh dấu `=`
- File `.env.local` đã được gitignore, nên API Key sẽ không bị commit lên Git

## Bước 6: Restart Development Server

Sau khi thêm API Key vào `.env.local`, bạn cần restart Next.js development server:

1. Dừng server hiện tại (Ctrl + C)
2. Chạy lại: `npm run dev` hoặc `yarn dev`

## Kiểm tra API Key hoạt động

1. Mở trình duyệt và vào trang chi tiết bất động sản có Google Map
2. Mở Developer Console (F12)
3. Kiểm tra xem có lỗi liên quan đến Google Maps API không
4. Nếu map hiển thị được, API Key đã hoạt động!

## Lưu ý về Billing (Thanh toán)

- Google Maps API có **$200 free credit mỗi tháng**
- Với lượng truy cập vừa phải, thường không mất phí
- Bạn có thể theo dõi usage trong Google Cloud Console
- Nếu lo ngại về chi phí, có thể set up billing alerts

## Troubleshooting

### Lỗi "This API key is not authorized"
- Kiểm tra xem đã bật Maps JavaScript API chưa
- Kiểm tra API restrictions trong Credentials

### Lỗi "RefererNotAllowedMapError"
- Kiểm tra HTTP referrer restrictions
- Đảm bảo domain của bạn đã được thêm vào danh sách allowed referrers

### Map không hiển thị
- Kiểm tra API Key trong `.env.local` đã đúng chưa
- Kiểm tra console để xem lỗi cụ thể
- Đảm bảo đã restart server sau khi thêm API Key

## Tài liệu tham khảo

- [Google Maps Platform Documentation](https://developers.google.com/maps/documentation)
- [Maps JavaScript API Guide](https://developers.google.com/maps/documentation/javascript)
- [Maps Embed API Guide](https://developers.google.com/maps/documentation/embed)

