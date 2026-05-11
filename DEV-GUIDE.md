# VTT Engine - Hướng dẫn Development

## Cách chạy ứng dụng

### 1. Web Mode (Browser) - Dành cho Debug và Development ⭐ KHUYẾN NGHỊ
Chạy ứng dụng trên trình duyệt web:
```bash
npm run dev
```
Hoặc double-click vào file: `start-web.bat`

Sau đó mở trình duyệt và vào: http://localhost:3000

**Ưu điểm:**
- ✅ Có thể dùng DevTools của Chrome để debug
- ✅ Hot reload nhanh hơn
- ✅ Dễ dàng test và sửa lỗi
- ✅ Có thể mở nhiều tab để test
- ✅ **Code thay đổi ngay lập tức, không cần restart**

### 2. Electron App Mode - Dành cho test Desktop features

⚠️ **LƯU Ý**: Để chạy Electron với HOT RELOAD, bạn cần:

**Cách 1 - Dùng batch file (Tự động):**
```bash
# Double-click vào file:
start-electron.bat
```
Script này sẽ tự động:
1. Start Vite dev server (port 3000)
2. Đợi 3 giây
3. Launch Electron và kết nối tới dev server
4. Code changes sẽ tự động reload!

**Cách 2 - Manual (Nếu batch file không hoạt động):**

Terminal 1 - Chạy dev server:
```bash
npm run dev
```

Terminal 2 - Sau khi dev server đã chạy, launch Electron:
```bash
npm run electron:dev
```

**Ưu điểm:**
- Trải nghiệm như ứng dụng desktop thật
- Có thể đóng gói thành .exe sau này
- Full feature của Electron
- **Giờ đã có hot reload khi dùng đúng cách!**

## Các Scripts Khác

- `npm run build` - Build production
- `npm run preview` - Preview production build
- `npm run electron:build` - Build Electron app (.exe)
- `npm run electron:pack` - Package Electron app

## Lưu ý quan trọng ⚠️

### Khi code không cập nhật trong Electron:
1. **Đảm bảo dev server đang chạy** (`npm run dev`) trước khi start Electron
2. Kiểm tra Electron DevTools (tự động mở) - xem có lỗi không
3. Nếu vẫn không work, dùng Web Mode để debug nhanh hơn

### Workflow khuyến nghị:
1. **Development/Debugging**: Luôn dùng **Web Mode** (browser)
2. **Test Desktop features**: Dùng **Electron Mode** (nhớ start dev server trước)
3. **Build final app**: `npm run electron:build`

## Troubleshooting

**Q: Electron không hiển thị code mới?**
- A: Chắc chắn `npm run dev` đang chạy TRƯỚC khi start Electron

**Q: Tôi muốn debug code?**
- A: Dùng Web Mode với Chrome DevTools (F12)

**Q: Hot reload không hoạt động trong Electron?**
- A: Xem console trong Electron DevTools, có thể dev server chưa sẵn sàng

