/**
 * VNU-RENT — ai-assistant-service.js (Nhóm trưởng phụ trách)
 * Bong bóng Trợ lý AI nổi kết nối Vercel Serverless (/api/ai-chat) + dữ liệu thật từ Supabase.
 * Tự bỏ qua auth.html và tự nâng vị trí trên chat.html để không đè nút Gửi.
 */

(function () {
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  if (currentFile === 'auth.html') return;

  const esc = (str) => (typeof window.escapeHTML === 'function' ? window.escapeHTML(str) : String(str ?? ''));
  const safeUrl = (url) => (/^https?:\/\//i.test(url || '') ? url : '');

  let cachedItems = [];
  let cachedRequests = [];
  let lastFetchedAt = 0;
  let currentViewerId = null;
  let isBusy = false;
  const chatHistory = []; // [{ role: 'user'|'model', text }]

  function ensureStylesheet() {
    if (document.querySelector('link[href*="ai-widget.css"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'assets/css/ai-widget.css';
    document.head.appendChild(link);
  }

  function formatReplyText(text) {
    return esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  async function refreshDatabaseContext(force = false) {
    const now = Date.now();
    if (!force && now - lastFetchedAt < 60000 && (cachedItems.length > 0 || cachedRequests.length > 0)) {
      return;
    }
    if (!window.supabaseClient) return;

    const [itemsRes, requestsRes, user] = await Promise.all([
      window.supabaseClient
        .from('items')
        .select('id, owner_id, title, category, description, price_amount, price_unit, duration, area, status, image_url')
        .eq('status', 'available')
        .order('created_at', { ascending: false })
        .limit(40),
      window.supabaseClient
        .from('borrow_requests')
        .select('id, requester_id, item_name, desired_price, desired_duration, note, status, image_url')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(25),
      typeof window.getCurrentUser === 'function' ? window.getCurrentUser() : Promise.resolve(null)
    ]);

    if (!itemsRes.error && Array.isArray(itemsRes.data)) cachedItems = itemsRes.data;
    if (!requestsRes.error && Array.isArray(requestsRes.data)) cachedRequests = requestsRes.data;
    currentViewerId = user?.id || null;
    lastFetchedAt = now;
  }

  function buildSuggestedCardsHTML(itemIds, requestIds) {
    const cards = [];

    if (Array.isArray(itemIds) && itemIds.length > 0) {
      itemIds.forEach((id) => {
        const item = cachedItems.find((it) => String(it.id) === String(id));
        if (!item) return;
        const img = safeUrl(item.image_url) || window.VNU_CONFIG?.DEFAULT_ITEM_IMAGE || '';
        const price = typeof window.formatRentPrice === 'function'
          ? window.formatRentPrice(item.price_amount, item.price_unit)
          : `${item.price_amount}đ`;
        const priceCls = typeof window.getPriceClass === 'function'
          ? window.getPriceClass(item.price_amount)
          : 'ct-price';

        cards.push(`
          <a class="vnu-ai-card" href="item-detail.html?id=${encodeURIComponent(item.id)}">
            <img class="vnu-ai-card-img" src="${esc(img)}" alt="" loading="lazy">
            <div class="vnu-ai-card-body">
              <div class="vnu-ai-card-title">${esc(item.title)}</div>
              <div class="${priceCls}" style="font-size: 0.82rem;">${esc(price)}</div>
              <div class="vnu-ai-card-meta"><i class="bi bi-geo-alt me-1"></i>${esc(item.area)} &bull; ${esc(item.duration)}</div>
            </div>
            <i class="bi bi-chevron-right text-muted"></i>
          </a>
        `);
      });
    }

    if (Array.isArray(requestIds) && requestIds.length > 0) {
      requestIds.forEach((id) => {
        const req = cachedRequests.find((r) => String(r.id) === String(id));
        if (!req) return;
        const canChat = req.requester_id && req.requester_id !== currentViewerId;
        const href = canChat
          ? `chat.html?partner_id=${encodeURIComponent(req.requester_id)}`
          : 'borrow-requests.html';
        const img = safeUrl(req.image_url);
        const thumb = img
          ? `<img class="vnu-ai-card-img" src="${esc(img)}" alt="" loading="lazy">`
          : `<div class="vnu-ai-card-img d-flex align-items-center justify-content-center bg-warning bg-opacity-25 text-dark"><i class="bi bi-megaphone"></i></div>`;

        cards.push(`
          <a class="vnu-ai-card" href="${href}">
            ${thumb}
            <div class="vnu-ai-card-body">
              <span class="badge bg-warning text-dark mb-1" style="font-size: 0.68rem;">Đang cần mượn</span>
              <div class="vnu-ai-card-title">${esc(req.item_name)}</div>
              <div class="vnu-ai-card-meta">${esc(req.desired_price)} &bull; ${esc(req.desired_duration)}</div>
            </div>
            <i class="bi bi-chevron-right text-muted"></i>
          </a>
        `);
      });
    }

    return cards.length > 0 ? `<div class="vnu-ai-cards">${cards.join('')}</div>` : '';
  }

  function initAiWidget() {
    if (document.getElementById('vnu-ai-widget')) return;
    ensureStylesheet();

    const root = document.createElement('div');
    root.id = 'vnu-ai-widget';
    root.className = 'vnu-ai-widget';
    if (document.getElementById('chat-message-form')) {
      root.classList.add('vnu-ai-on-chat');
    }

    root.innerHTML = `
      <div id="vnu-ai-panel" class="vnu-ai-panel d-none" role="dialog" aria-label="Trợ lý VNU-RENT AI">
        <div class="vnu-ai-header">
          <div class="vnu-ai-header-title">
            <span class="vnu-ai-header-icon"><i class="bi bi-robot"></i></span>
            <div class="min-w-0">
              <div class="fw-bold lh-sm" style="font-size: 0.95rem;">VNU-RENT AI</div>
              <small class="d-block opacity-75" style="font-size: 0.74rem;">Tìm đồ &amp; gợi ý nhu cầu mượn</small>
            </div>
          </div>
          <div class="vnu-ai-header-actions">
            <button type="button" id="vnu-ai-refresh-btn" class="vnu-ai-icon-btn" title="Làm mới dữ liệu đồ dùng">
              <i class="bi bi-arrow-clockwise"></i>
            </button>
            <button type="button" id="vnu-ai-close-btn" class="vnu-ai-icon-btn" title="Đóng">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <div id="vnu-ai-messages" class="vnu-ai-messages" aria-live="polite">
          <div class="vnu-ai-msg bot">
            <div class="vnu-ai-bubble">
              Chào bạn! Mình là <strong>VNU-RENT AI</strong>. Bạn cần tìm mượn đồ gì quanh Làng ĐHQG, hay muốn xem sinh viên nào đang cần mượn đồ bạn có sẵn?
            </div>
          </div>
        </div>

        <div id="vnu-ai-prompts" class="vnu-ai-prompts">
          <button type="button" class="vnu-ai-prompt-chip">Ở KTX Khu B có đồ gì cho mượn?</button>
          <button type="button" class="vnu-ai-prompt-chip">Có tài liệu nào miễn phí không?</button>
          <button type="button" class="vnu-ai-prompt-chip">Ai đang cần mượn đồ gấp?</button>
          <button type="button" class="vnu-ai-prompt-chip">Quy trình mượn đồ an toàn?</button>
        </div>

        <form id="vnu-ai-form" class="vnu-ai-form">
          <input id="vnu-ai-input" type="text" class="form-control form-control-sm" placeholder="Hỏi tìm máy tính, giáo trình, đồ vest..." maxlength="500" autocomplete="off">
          <button id="vnu-ai-send-btn" type="submit" class="btn btn-ct-orange btn-sm px-3" aria-label="Gửi">
            <i class="bi bi-send-fill"></i>
          </button>
        </form>
      </div>

      <button type="button" id="vnu-ai-toggle-btn" class="vnu-ai-toggle-btn" aria-expanded="false" aria-controls="vnu-ai-panel">
        <i class="bi bi-stars"></i>
        <span>Trợ lý AI</span>
      </button>
    `;

    document.body.appendChild(root);

    const panel = document.getElementById('vnu-ai-panel');
    const toggleBtn = document.getElementById('vnu-ai-toggle-btn');
    const closeBtn = document.getElementById('vnu-ai-close-btn');
    const refreshBtn = document.getElementById('vnu-ai-refresh-btn');
    const messagesBox = document.getElementById('vnu-ai-messages');
    const promptsBox = document.getElementById('vnu-ai-prompts');
    const form = document.getElementById('vnu-ai-form');
    const input = document.getElementById('vnu-ai-input');
    const sendBtn = document.getElementById('vnu-ai-send-btn');

    function scrollBottom() {
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }

    function appendMessage(role, htmlContent) {
      const wrap = document.createElement('div');
      wrap.className = `vnu-ai-msg ${role}`;
      wrap.innerHTML = `<div class="vnu-ai-bubble">${htmlContent}</div>`;
      messagesBox.appendChild(wrap);
      scrollBottom();
      return wrap;
    }

    function setPanelOpen(open) {
      panel.classList.toggle('d-none', !open);
      toggleBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        refreshDatabaseContext(false);
        input.focus();
        scrollBottom();
      }
    }

    toggleBtn.addEventListener('click', () => setPanelOpen(panel.classList.contains('d-none')));
    closeBtn.addEventListener('click', () => setPanelOpen(false));
    refreshBtn.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      await refreshDatabaseContext(true);
      appendMessage('bot', `<span class="text-success small"><i class="bi bi-check-circle me-1"></i>Đã đồng bộ ${cachedItems.length} món đồ và ${cachedRequests.length} yêu cầu cần mượn mới nhất.</span>`);
      refreshBtn.disabled = false;
    });

    promptsBox.addEventListener('click', (e) => {
      const chip = e.target.closest('.vnu-ai-prompt-chip');
      if (!chip || isBusy) return;
      input.value = chip.textContent.trim();
      form.requestSubmit();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isBusy) return;
      const question = input.value.trim();
      if (!question) return;

      isBusy = true;
      input.value = '';
      input.disabled = true;
      sendBtn.disabled = true;

      appendMessage('user', esc(question));
      const loadingEl = appendMessage(
        'bot',
        '<span class="spinner-border spinner-border-sm text-warning me-2"></span><span class="text-muted">Đang tra cứu dữ liệu VNU-RENT...</span>'
      );

      try {
        await refreshDatabaseContext(false);
        const res = await fetch('/api/ai-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: question,
            history: chatHistory.slice(-6),
            itemsContext: cachedItems,
            requestsContext: cachedRequests
          })
        });

        if (res.status === 404) {
          throw new Error('Không tìm thấy /api/ai-chat. Hãy chạy local bằng "npx vercel dev" hoặc mở trên link Vercel.');
        }

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
        }

        const replyText = data.reply || 'Mình đã tìm thấy các gợi ý phù hợp bên dưới.';
        const cardsHTML = buildSuggestedCardsHTML(data.suggestedItemIds, data.suggestedRequestIds);

        loadingEl.querySelector('.vnu-ai-bubble').innerHTML = `${formatReplyText(replyText)}${cardsHTML}`;
        chatHistory.push({ role: 'user', text: question });
        chatHistory.push({ role: 'model', text: replyText });
      } catch (err) {
        loadingEl.querySelector('.vnu-ai-bubble').innerHTML =
          `<span class="text-danger"><i class="bi bi-exclamation-triangle me-1"></i>${esc(err.message)}</span>`;
      } finally {
        isBusy = false;
        input.disabled = false;
        sendBtn.disabled = false;
        input.focus();
        scrollBottom();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initAiWidget);
})();