# VNU-RENT

Nền tảng chia sẻ và cho mượn đồ dùng học tập, sinh hoạt dành cho sinh viên Làng Đại học Quốc gia TP.HCM.

- **Môn học:** IE104 - Internet và Công nghệ Web
- **Trường:** Trường Đại học Công nghệ Thông tin, ĐHQG-HCM (UIT)
- **Nhóm thực hiện:** Nhóm 6
- **Live Demo:** [https://vnu-rent-ie104.vercel.app](https://vnu-rent-ie104.vercel.app)

---

## 1. Giới thiệu

VNU-RENT là website kết nối sinh viên tại KTX Khu A, KTX Khu B và các trường thành viên ĐHQG-HCM có nhu cầu mượn hoặc cho thuê đồ ngắn hạn theo mô hình P2P, tập trung vào 4 nhóm chính:
- **Điện tử:** Máy tính Casio, chuột, cáp sạc, sạc dự phòng, loa thuyết trình...
- **Tài liệu:** Giáo trình đại cương, sách chuyên ngành, tài liệu ôn thi...
- **Quần áo:** Áo vest thuyết trình, áo dài kỷ yếu, quân phục GDQP...
- **Dụng cụ:** Kit Arduino / linh kiện điện tử, lều trại, dụng cụ thể thao...

## 2. Các trang và chức năng chính

Hệ thống gồm 9 trang giao diện và 1 Trợ lý AI tích hợp:
- `index.html`: Trang chủ, tìm kiếm nhanh, khám phá 4 danh mục, hiển thị đồ mới đăng và nhu cầu cần mượn gần đây.
- `category.html`: Bộ lọc đồ dùng theo từ khóa, danh mục, khu vực tại Làng ĐHQG và sắp xếp giá / lọc đồ miễn phí.
- `item-detail.html`: Xem chi tiết món đồ, thông tin người đăng; đổi trạng thái (*Còn trống* / *Đang cho mượn*) hoặc xóa tin đối với chủ bài đăng.
- `auth.html`: Đăng ký và đăng nhập tài khoản (Supabase Auth), hỗ trợ ẩn/hiện mật khẩu và chuyển hướng thông minh (`?redirect=...`).
- `post-item.html`: Đăng tin cho mượn đồ (hỗ trợ xem trước giá thuê và tải ảnh tối đa 2 MB).
- `borrow-requests.html`: Danh sách tin tìm mượn và cửa sổ Modal đăng yêu cầu mượn mới (kèm ảnh minh họa tối đa 2 MB).
- `profile.html`: Cập nhật thông tin cá nhân, đổi ảnh đại diện (Avatar), quản lý danh sách đồ cho mượn và nhu cầu cần mượn đã đăng.
- `chat.html`: Nhắn tin P2P thời gian thực qua Supabase Realtime, gửi ảnh (<= 2 MB), video ngắn (<= 10 MB), thanh tin nhắn mẫu nhanh, đếm tin chưa đọc và gắn thẻ ngữ cảnh món đồ đang trao đổi.
- `about.html`: Giới thiệu dự án, 4 nhóm hàng trọng tâm, quy trình 4 bước mượn đồ an toàn, Câu hỏi thường gặp (FAQ) và thông tin nhóm phát triển.
- **Trợ lý AI `VNU-RENT AI` (`ai-assistant-service.js` & `api/ai-chat.js`):** Widget chat AI nổi kết nối Google Gemini API thông qua Vercel Serverless Function, trực tiếp đọc dữ liệu đồ đang cho mượn (`items`) và nhu cầu cần mượn (`borrow_requests`) từ Supabase để tư vấn và dẫn link sản phẩm thực tế.

## 3. Công nghệ sử dụng

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla ES6), Bootstrap 5.3.2, Bootstrap Icons 1.11.3
- **Backend / Database (BaaS):** Supabase (Auth, PostgreSQL với RLS & Trigger, Realtime WebSocket, Storage Bucket `media`)
- **AI Integration:** Google Gemini API (`gemini-3.5-flash-lite`) qua Vercel Serverless Function (`POST /api/ai-chat`)
- **Deployment & Quản lý mã nguồn:** Git, GitHub (GitHub Flow & Pull Requests), Vercel

## 4. Cấu trúc thư mục

```text
VNU-RENT-IE104/
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md
├── api/
│   └── ai-chat.js                       # Vercel Serverless Function gọi Gemini API
├── docs/
│   └── SPECIFICATION.md                 # Đặc tả kỹ thuật & quy ước ánh xạ FE-DB
├── supabase/
│   ├── schema.sql                       # Khởi tạo 4 bảng, Trigger, RLS, Realtime, Storage
│   └── seed.sql                         # Dữ liệu mẫu (8 đồ dùng + 4 nhu cầu mượn)
├── assets/
│   ├── css/
│   │   ├── base.css                     # CSS gốc, Navbar & Footer dùng chung
│   │   ├── ai-widget.css                # CSS bong bóng & hộp thoại Trợ lý AI
│   │   ├── fe1.css
│   │   ├── fe2.css
│   │   └── fe3.css
│   └── js/
│       ├── ui-fe1.js
│       ├── ui-fe2.js
│       ├── ui-fe3.js
│       └── services/
│           ├── supabase-config.js
│           ├── catalog-requests-service.js
│           ├── auth-items-service.js
│           ├── profile-service.js
│           ├── chat-service.js
│           └── ai-assistant-service.js
├── template.html
├── index.html
├── category.html
├── borrow-requests.html
├── auth.html
├── post-item.html
├── item-detail.html
├── about.html
├── profile.html
└── chat.html
```

## 5. Hướng dẫn chạy thử cục bộ (Local)

1. **Clone mã nguồn:**
   ```bash
   git clone https://github.com/blablawithbanana/VNU-RENT-IE104.git
   cd VNU-RENT-IE104
   ```

2. **Cấu hình Supabase (nếu khởi tạo Database mới):**
   - Chạy script `supabase/schema.sql` (và `supabase/seed.sql` sau khi tạo 1 user mẫu) trong Supabase SQL Editor.
   - Tắt `Confirm email` trong *Authentication > Sign In / Providers > Email*.
   - Cập nhật `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` trong `assets/js/services/supabase-config.js`.

3. **Chạy dự án qua Local Server:**
   - **Cách 1 (Test giao diện & các luồng Supabase):** Dùng extension **Live Server** trong VS Code, nhấn chuột phải vào `index.html` chọn *Open with Live Server* (`http://127.0.0.1:5500`).
   - **Cách 2 (Test đầy đủ cả Serverless API `/api/ai-chat` của Trợ lý AI):** Tạo file `.env.local` ở thư mục gốc chứa `GEMINI_API_KEY=<key_của_bạn>`, sau đó chạy:
     ```bash
     npx vercel dev
     ```

## 6. Phân công nhiệm vụ (Nhóm 6)

| Thành viên | GitHub | Hạng mục phụ trách |
| :--- | :--- | :--- |
| **Nguyễn Hữu Việt Hoàng** | [@blablawithbanana](https://github.com/blablawithbanana) | **Nhóm trưởng:** Thiết kế DB (`schema.sql`, `seed.sql`), core config & Global Footer (`supabase-config.js`), Chat P2P Realtime (`chat-service.js`), Trợ lý AI (`api/ai-chat.js`, `ai-assistant-service.js`, `ai-widget.css`), review PR & deploy Vercel |
| **Lê Huy Hoàng** | [@Hhoang156](https://github.com/Hhoang156) | Trang chủ (`index.html`), Danh mục & Bộ lọc (`category.html`), Nhu cầu mượn (`borrow-requests.html`), `fe1.css`, `ui-fe1.js`, `catalog-requests-service.js` |
| **Đồng Nhật Hoàng** | [@Subi568](https://github.com/Subi568) | Đăng nhập/Đăng ký (`auth.html`), Đăng tin (`post-item.html`), Chi tiết đồ dùng (`item-detail.html`), `fe2.css`, `ui-fe2.js`, `auth-items-service.js` |
| **Nguyễn Sỹ Hoàn** | [@Os3rL](https://github.com/Os3rL) | Trang cá nhân & Quản lý tin (`profile.html`), Trang giới thiệu (`about.html`), UI khung Chat (`chat.html`), `fe3.css`, `ui-fe3.js`, `profile-service.js` |