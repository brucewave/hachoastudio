# Hắc Hoá Studio

Website danh mục phim của Hắc Hoá Studio, bản local với giao diện nền tối theo bố cục tham khảo từ [Coi Gì Đây](https://www.coigiday.xyz/).

- [Kênh YouTube chính thức](https://www.youtube.com/@HacHoaStudio1)
- [Phim trên Facebook](https://www.facebook.com/hachoastudio/reels/)

## Chạy local

Cần Node.js 18 trở lên. Không cần cài thêm thư viện.

```sh
npm start
```

Mở **http://localhost:5173**. Trên Windows có thể nhấp đúp `start-local.cmd` để chạy và mở trình duyệt. Nhấn `Ctrl+C` trong terminal để dừng.

## Chức năng

- Tìm phim bằng tiếng Việt có hoặc không dấu, lọc thể loại và sắp xếp.
- Hiển thị 10 link reel thật cùng ảnh bìa được lưu trong `assets/`.
- Mở chi tiết phim, danh sách tập cùng bộ và link xem từng tập trên Facebook.
- Lưu yêu thích, lịch sử mở tập và biệt danh trên trình duyệt đang dùng.
- Chia sẻ link chi tiết và xuất ảnh danh sách phim 3×3.
- Bố cục thích ứng với máy tính và điện thoại; phím `/` để tìm kiếm, `Esc` để đóng hộp thoại.
- Mục **Yêu cầu dịch phim** hiển thị ở đầu trang và thanh điều hướng dưới, khách không cần đăng nhập. Form cho nhập tên phim, link, ghi chú và chọn tối đa 3 ảnh JPG/PNG/WebP (5 MB mỗi ảnh), có xem trước và chỉnh sửa. Đây là giao diện thử: chưa gửi yêu cầu hoặc ảnh tới máy chủ và không lưu lại sau khi tải lại trang.

Video được giữ dưới dạng liên kết mở Facebook, không tải hay nhúng video. Dữ liệu phim và lượt xem hiện là dữ liệu nhập sẵn, chưa tự đồng bộ từ Facebook. Hồ sơ và danh sách đã lưu dùng `localStorage`, chưa có đăng nhập hoặc đồng bộ tài khoản qua máy chủ.

## Chỉnh sửa

| File | Nội dung |
| --- | --- |
| `index.html` | Cấu trúc trang và các liên kết thương hiệu |
| `styles.css` | Giao diện và bố cục responsive |
| `app.js` | Tìm kiếm, bộ lọc, yêu thích, chi tiết phim, xuất ảnh |
| `requests.js` | Form yêu cầu dịch phim và xem trước ảnh trên trình duyệt |
| `data.js` | Danh mục phim, thể loại và link từng tập |
| `assets/` | Logo và ảnh bìa phim |
| `scripts/local-server.mjs` | HTTP server phục vụ bản local trên loopback |
| `scripts/build.mjs` | Đóng gói các file công khai vào `dist/` |
| `vercel.json` | Cấu hình Vercel phục vụ website tĩnh |

Kiểm tra cú pháp JavaScript:

```sh
npm run check
```

Xem `README.txt` để biết thêm ghi chú về dữ liệu nguồn.

## Triển khai Vercel

`vercel.json` chọn preset **Other** (`framework: null`), chạy `npm run build` và phục vụ thư mục `dist/`. Không chạy server local trên Vercel và không tạo serverless function cho trang chủ.

Build và xem thử đúng các file sẽ được triển khai:

```sh
npm run build
npm run preview
```

Server local chỉ nằm trong `scripts/` để tránh bị tự nhận diện làm entrypoint backend khi import repo. Thư mục build chỉ chứa HTML, CSS, JavaScript trình duyệt và ảnh; các script local và file cấu hình không được đưa vào nội dung công khai.
