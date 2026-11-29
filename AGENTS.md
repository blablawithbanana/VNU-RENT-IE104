# UI REDESIGN RULES — VNU-RENT (STRICT LEVEL 1: FRONTEND ONLY)

## 1. FILE CẤM SỬA ĐỔI TUYỆT ĐỐI (READ-ONLY BACKEND & CORE)
Tuyệt đối KHÔNG được sửa, xóa, đổi tên hoặc ghi đè bất kỳ file nào dưới đây:
- `assets/js/services/supabase-config.js`
- `assets/js/services/catalog-requests-service.js`
- `assets/js/services/auth-items-service.js`
- `assets/js/services/profile-service.js`
- `assets/js/services/chat-service.js`
- `assets/js/services/ai-assistant-service.js`
- `api/ai-chat.js`
- `supabase/schema.sql`
- `supabase/seed.sql`
- `docs/SPECIFICATION.md`

## 2. FILE ĐƯỢC PHÉP CHỈNH SỬA (FRONTEND UI & STYLES)
- CSS: `assets/css/base.css`, `assets/css/fe1.css`, `assets/css/fe2.css`, `assets/css/fe3.css`, `assets/css/ai-widget.css`
- HTML (9 trang): `index.html`, `category.html`, `borrow-requests.html`, `auth.html`, `post-item.html`, `item-detail.html`, `about.html`, `profile.html`, `chat.html`, `template.html`
- UI JS (`assets/js/ui-fe1.js`, `assets/js/ui-fe2.js`, `assets/js/ui-fe3.js`): Chỉ được sửa nếu cần tinh chỉnh hiệu ứng UI, NHƯNG bắt buộc giữ nguyên các hàm `window.*`, giữ nguyên file trong `<input type="file">`, và TUYỆT ĐỐI KHÔNG chặn sự kiện `submit` của bất kỳ `<form>` nào.

## 3. CÁC CLASS CSS ĐỘNG DO BACK-END JS SINH RA (BẮT BUỘC PHẢI ĐỊNH NGHĨA ĐẦY ĐỦ TRONG CSS)
Vì các file trong `assets/js/services/*.js` tự động render HTML bằng các class dưới đây, các file CSS BẮT BUỘC phải giữ và thiết kế đẹp cho đầy đủ các selector này (không được bỏ sót):
- **Danh mục & Yêu cầu (`fe1.css` / `base.css`):**
  `.ct-card`, `.catalog-card-link`, `.item-photo`, `.ct-card-img`, `.item-copy`, `.card-name`, `.card-meta`, `.item-duration`, `.posted-date`, `.ct-price`, `.ct-price-free`, `.request-card`, `.request-identity`, `.request-thumb`, `.request-thumb-placeholder`, `.request-note`, `.request-byline`, `.request-contact`, `.grid-status`, `.empty-state`, `.fe1-primary`, `.catalog-grid`, `.category-tiles`, `.filter-panel`.
- **Chi tiết & Đăng tin & Auth (`fe2.css`):**
  `.fe2-page`, `.page-heading`, `.form-card`, `.auth-page`, `.auth-card`, `.auth-tabs`, `.auth-form`, `.auth-submit`, `.image-preview`, `.image-upload-error`, `.price-preview`, `.detail-card`, `.detail-image`, `.detail-body`, `.detail-price`, `.detail-facts`, `.detail-description`, `.owner-info`, `.owner-actions`, `.detail-breadcrumb`.
- **Hồ sơ, Giới thiệu & Chat P2P (`fe3.css`):**
  `.fe3-card`, `.fe3-section-title`, `.profile-avatar-wrapper`, `.profile-avatar-img`, `.profile-avatar-upload-btn`, `.profile-email-locked`, `.profile-tab-nav`, `.profile-tab-btn`, `.profile-tab-btn.active`, `.profile-item-row`, `.profile-item-thumb`, `.profile-item-content`, `.profile-item-title`, `.profile-item-actions`, `.about-hero`, `.about-hero-title`, `.about-cat-box`, `.about-cat-icon`, `.about-step-card`, `.about-step-num`, `.about-accordion`, `.about-team-card`, `.about-team-badge`, `.chat-window-card`, `.chat-sidebar`, `.chat-sidebar-header`, `.chat-conversations-list`, `.chat-conversation-item`, `.chat-conversation-item.active`, `.chat-avatar-thumb`, `.chat-conv-preview`, `.chat-main-pane`, `.chat-header`, `.chat-item-context`, `.chat-item-context-img`, `.chat-messages-container`, `.chat-bubble-row`, `.chat-bubble-row.self`, `.chat-bubble-row.partner`, `.chat-bubble`, `.chat-bubble-time`, `.chat-quick-replies`, `.chat-quick-reply-btn`, `.chat-media-preview-box`, `.chat-input-bar`, `.chat-input-wrapper`, `.chat-attach-btn`.
- **Trợ lý AI & Navbar (`ai-widget.css` / `base.css`):**
  `.vnu-ai-widget`, `.vnu-ai-on-chat`, `.vnu-ai-toggle-btn`, `.vnu-ai-panel`, `.vnu-ai-header`, `.vnu-ai-header-title`, `.vnu-ai-header-icon`, `.vnu-ai-header-actions`, `.vnu-ai-icon-btn`, `.vnu-ai-messages`, `.vnu-ai-msg.user`, `.vnu-ai-msg.bot`, `.vnu-ai-bubble`, `.vnu-ai-cards`, `.vnu-ai-card`, `.vnu-ai-card-img`, `.vnu-ai-card-body`, `.vnu-ai-card-title`, `.vnu-ai-card-meta`, `.vnu-ai-prompts`, `.vnu-ai-prompt-chip`, `.vnu-ai-form`, `.ct-navbar`, `.ct-brand`, `.ct-nav-link`, `.btn-ct-orange`, `.ct-footer`, `.ct-nav-badge`, `#nav-auth-link.auth-pending`.

## 4. HỢP ĐỒNG DOM ID & SCRIPT (KHÔNG ĐƯỢC THAY ĐỔI)
- Giữ nguyên 100% mọi thuộc tính `id`, `name`, `value` của các `<option>`, `data-target`, `data-reply` và thứ tự thẻ `<script>` ở cuối 9 trang HTML đúng theo `docs/SPECIFICATION.md`.