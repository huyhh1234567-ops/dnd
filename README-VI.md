# Resource VTT Engine - Hướng Dẫn Nhanh 🎲

## Cách Sử Dụng (Siêu Đơn Giản!)

### Lần Đầu Tiên Sử Dụng:
1. **Double-click** vào `setup.bat`
2. Đợi cài đặt xong (vài phút)
3. Xong!

### Chạy Dev Server:
- **Double-click** vào `start-dev.bat`
- Server sẽ tự động mở tại: **http://localhost:3001**

### Mở Browser (Nếu Chưa Tự Mở):
- **Double-click** vào `open-browser.bat`

---

## Các File Quan Trọng

| File | Mục Đích |
|------|----------|
| `start-dev.bat` | ⭐ Chạy server (dùng file này thường xuyên) |
| `setup.bat` | 🔧 Cài đặt lần đầu (chỉ chạy 1 lần) |
| `open-browser.bat` | 🌐 Mở browser nếu chưa tự mở |

---

## Tính Năng Đã Có

✅ **Spell Progression** - Tự động tăng spell slots khi lên cấp  
✅ **Class Features** - 12 classes đầy đủ (Barbarian → Wizard)  
✅ **Racial Traits** - 9 races + 20+ subraces  
✅ **Subraces** - High Elf, Wood Elf, Drow, Mountain Dwarf, 10 màu Dragonborn...  
✅ **Tool Proficiencies** - Hiển thị công cụ thành thạo  
✅ **Currency System** - CP, SP, EP, GP, PP  
✅ **Vietnamese UI** - Giao diện tiếng Việt hoàn chỉnh  

---

## Yêu Cầu Hệ Thống

- **Node.js** >= 18.x ([Download tại đây](https://nodejs.org/))
- **npm** (đi kèm với Node.js)
- **Windows** 10/11

---

## Troubleshooting

### "npm không được nhận dạng"
→ Cài đặt Node.js: https://nodejs.org/

### Port 3001 đã được sử dụng
→ Tắt ứng dụng đang dùng port 3001, hoặc đổi port trong `package.json`

### Lỗi khi cài đặt
→ Chạy CMD as Administrator, sau đó chạy `npm install`

---

## Phát Triển

```bash
# Cài dependencies
npm install

# Chạy dev server
npm run dev

# Build production
npm run build
```

---

**Enjoy your D&D 5e VTT! 🎲🐉**
