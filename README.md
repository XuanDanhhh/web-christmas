# Songs for Công Chúa Disney — From xd

Trang web quà tặng kỹ thuật số theo phong cách băng cassette & hoa nở tương tác.

## 1. Cách viết nội dung lá thư (Liner Note)
Mở file `config.js`, tìm mục `linerNote` và viết lời nhắn của bạn vào giữa hai dấu `` ` ``:

```js
linerNote: `Hey you,

I made you a mixtape — every song here reminds me of you.
Press play.`,
```

## 2. Cách thêm ảnh kỷ niệm của 2 người
1. Bỏ các tấm ảnh của hai bạn vào thư mục `assets/photos/` với tên:
   - `photo1.jpg`
   - `photo2.jpg`
   - `photo3.jpg`
   - `photo4.jpg`
2. Mở `config.js` → mục `couplePhotos` để đổi dòng chú thích (`caption`), ngày kỷ niệm (`date`), hoặc thêm nhiều ảnh hơn nữa.

## 3. Cách xem thử trên máy
- Vì trình phát nhạc YouTube cần chạy qua HTTP để hoạt động ổn định nhất, bạn chỉ cần mở PowerShell trong thư mục này và chạy:
  ```powershell
  python -m http.server 8080
  ```
  rồi mở `http://localhost:8080` trên trình duyệt.

## 4. Cách gửi link miễn phí cho bạn gái
Bạn có thể đưa thư mục này lên web hoàn toàn miễn phí trong 1 phút:
- **Netlify Drop**: Kéo thả nguyên thư mục `songs-for-cong-chua-disney` vào [app.netlify.com/drop](https://app.netlify.com/drop) → có ngay link gửi cho bạn gái!
- **Vercel / GitHub Pages**: Đẩy lên GitHub rồi kết nối Vercel hoặc bật GitHub Pages.
