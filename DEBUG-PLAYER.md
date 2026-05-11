# DEBUG CHECKLIST - Player View Đen

## Bước 1: Kiểm Tra Dev Server

**Quan trọng nhất**: Bạn phải chạy dev server TRƯỚC!

```bash
# Terminal 1
npm run dev
```

✅ Chờ thấy dòng này:
```
  ➜  Local:   http://localhost:3000/
```

❌ **KHÔNG** chạy Electron nếu chưa thấy dòng trên!

## Bước 2: Chạy Electron

```bash
# Terminal 2 (SAU KHI dev server ready)
npm run electron:start
```

## Bước 3: Tạo Map

- DM window: Click "New Map" hoặc "Load Map"
- Chọn background
- Player window sẽ tự mở

## Bước 4: Debug Console Logs

### DM Window Console (F12)

Bạn PHẢI thấy các logs này:

```javascript
[DM] New map created - opening Player window
[DM] Broadcasting initial state - Map: <tên map>
[DM View] Broadcasting state - Map: <tên map> Tokens: 0
```

Nếu KHÔNG thấy → **Vấn đề ở DM window**

### Player Window Console (F12)

Bạn PHẢI thấy các logs này:

```javascript
[Player View] ✅ IPC Connected - Listening for state updates from DM window
[Player View] Received state update from DM: (11) ['mapAsset', 'tokens', ...]
```

Nếu KHÔNG thấy → **Vấn đề ở IPC**

### Electron Main Console (Terminal chạy electron)

Bạn PHẢI thấy:

```
🎮 Creating DM Control Window...
✅ DM Window: Connected to dev server
[IPC] Request to open Player window received
👁️ Creating Player Display Window...
✅ Player Window: Connected to dev server
[IPC] State broadcasted to Player window
```

## Bước 5: Xác Định Vấn Đề

### Case 1: DM console KHÔNG có log "Broadcasting"
→ **Vấn đề**: DM không gọi broadcast
→ **Fix**: Check xem map có load đúng không

### Case 2: DM CÓ log, Player KHÔNG có log "Received"
→ **Vấn đề**: IPC không hoạt động
→ **Fix**: 
1. Restart cả 2 windows
2. Check bạn có chạy từ **dev server** không (port 3000)
3. Nếu chạy từ production build → **KHÔNG WORK**, phải chạy dev server!

### Case 3: Player có log "Received" nhưng vẫn đen
→ **Vấn đề**: Render issue
→ **Fix**: Check mapAsset có null không

## Quick Fix

**Cách nhanh nhất để test**:

1. **Kill tất cả** processes (Ctrl+C ở cả 2 terminals)
2. Chạy lại đúng thứ tự:

```bash
# Terminal 1
npm run dev
# ĐỢI thấy "Local: http://localhost:3000/"

# Terminal 2  
npm run electron:start
# HOẶC double-click: START-ALL.bat
```

3. DM window mở → Click "New Map"
4. Mở Console cả DM và Player (F12) để xem logs

## Nếu Vẫn Đen

Gửi cho tôi:
1. Screenshot DM Console (F12)
2. Screenshot Player Console (F12)
3. Copy logs từ terminal chạy Electron
