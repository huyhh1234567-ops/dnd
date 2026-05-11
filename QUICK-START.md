# Hướng Dẫn Chạy VTT Engine với DM/Player Views

## Cách Chạy Nhanh (Khuyến Nghị)

### Option 1: Dùng Script Tự Động
```bash
# Double-click file này để mở tất cả:
START-ALL.bat
```
Script này sẽ tự động:
1. Mở Dev Server (Vite)
2. Đợi 3 giây
3. Mở Electron App

### Option 2: Chạy Thủ Công (2 Terminal)

**Terminal 1 - Dev Server**:
```bash
npm run dev
```
✅ Đợi thấy: `Local: http://localhost:3000/`

**Terminal 2 - Electron** (sau khi dev server đã chạy):
```bash
npm run electron:start
# hoặc
./start-electron.bat
```

## Flow Hoạt Động

1. **App khởi động**: Chỉ mở DM Window với MainMenu
2. **Chọn "New Map" hoặc "Load Map"**: Player Window tự động mở
3. **DM điều khiển** trên DM Window → **Player xem** trên Player Window

## Lỗi Thường Gặp

### ❌ Màn hình đen khi mở Electron
**Nguyên nhân**: Dev server chưa chạy  
**Giải pháp**: 
1. Đảm bảo `npm run dev` đang chạy TRƯỚC
2. Xem terminal có hiển thị `Local: http://localhost:3000/`
3. SAU ĐÓ mới chạy Electron

### ❌ Player window không mở
**Nguyên nhân**: Chưa load map  
**Giải pháp**: Trong DM window, click "New Map" hoặc "Load Map"

### ❌ Player window đen
**Nguyên nhân**: Chưa nhận được state từ DM  
**Giải pháp**: Đợi 1-2 giây, nếu vẫn đen thì check console logs

## Production Build

Nếu muốn chạy production (không cần dev server):
```bash
npm run build
npm run electron:start
```

Electron sẽ tự động load từ folder `dist/`

## Console Logs để Debug

**DM Window** nên thấy:
```
[DM] Map loaded - opening Player window
[DM] Initial state sent to newly opened Player window
[DM View] Broadcasting state to Player window
```

**Player Window** nên thấy:
```
[Player View] ✅ IPC Connected
[Player View] Received state update from DM
```

**Electron Main** nên thấy:
```
🎮 Creating DM Control Window...
[IPC] Request to open Player window received
👁️ Creating Player Display Window...
```
