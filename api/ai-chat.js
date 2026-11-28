/**
 * VNU-RENT AI — Vercel Serverless Function (POST /api/ai-chat)
 * Ẩn tuyệt đối GEMINI_API_KEY trên Server, đọc cả items và borrow_requests.
 */

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Chưa cấu hình GEMINI_API_KEY trong biến môi trường (.env.local hoặc Vercel Environment Variables).'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const userMessage = String(body.message || '').trim().slice(0, 1000);
    if (!userMessage) {
      return res.status(400).json({ error: 'Tin nhắn không được để trống.' });
    }

    const items = Array.isArray(body.itemsContext) ? body.itemsContext.slice(0, 40) : [];
    const requests = Array.isArray(body.requestsContext) ? body.requestsContext.slice(0, 25) : [];
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    const validItemIds = new Set(items.map((it) => String(it.id)));
    const validRequestIds = new Set(requests.map((rq) => String(rq.id)));

    const compactItems = items.map((it) => ({
      id: it.id,
      title: it.title,
      category: it.category,
      price: Number(it.price_amount) <= 0 ? 'Miễn phí' : `${Number(it.price_amount).toLocaleString('vi-VN')}đ / ${it.price_unit}`,
      duration: it.duration,
      area: it.area,
      description: String(it.description || '').slice(0, 140)
    }));

    const compactRequests = requests.map((rq) => ({
      id: rq.id,
      item_name: rq.item_name,
      desired_price: rq.desired_price,
      desired_duration: rq.desired_duration,
      note: String(rq.note || '').slice(0, 120)
    }));

    const systemPrompt = [
      'Bạn là VNU-RENT AI — trợ lý hỗ trợ sinh viên Làng ĐHQG TP.HCM trên nền tảng cho mượn/thuê đồ dùng VNU-RENT.',
      'Nguyên tắc trả lời:',
      '1. Trả lời bằng tiếng Việt ngắn gọn, rõ ràng, thân thiện, đi thẳng vào nhu cầu sinh viên.',
      '2. CHỈ được gợi ý các món đồ và yêu cầu CÓ THẬT trong dữ liệu JSON bên dưới. Tuyệt đối không tự bịa tên món đồ, giá tiền hay ID.',
      '3. Khi sinh viên muốn TÌM MƯỢN đồ: đối chiếu trong `items` (đồ đang còn trống), nêu tên, giá, khu vực và đưa ID vào `suggestedItemIds` (tối đa 4 ID phù hợp nhất). Nếu chưa có món nào khớp, khuyên sinh viên vào mục "Cần mượn" (borrow-requests.html) để tạo yêu cầu.',
      '4. Khi sinh viên có đồ nhàn rỗi muốn CHO MƯỢN / hỏi ai đang cần mượn gì: đối chiếu trong `borrow_requests`, đưa ID phù hợp vào `suggestedRequestIds` (tối đa 4 ID) và gợi ý vào trang "Đăng tin" (post-item.html).',
      '5. Có thể hướng dẫn nhanh quy trình mượn đồ an toàn (chat xác nhận tình trạng đồ, chụp ảnh khi nhận, hẹn gặp tại sảnh KTX/khuôn viên trường).',
      '6. BẮT BUỘC trả về đúng định dạng JSON hợp lệ gồm 3 trường:',
      '   {"reply": "Nội dung trả lời ngắn gọn", "suggestedItemIds": ["id1"], "suggestedRequestIds": ["id2"]}',
      '',
      '=== DỮ LIỆU ĐỒ ĐANG CHO MƯỢN (items) ===',
      JSON.stringify(compactItems),
      '',
      '=== DỮ LIỆU NHU CẦU SINH VIÊN ĐANG CẦN MƯỢN (borrow_requests) ===',
      JSON.stringify(compactRequests)
    ].join('\n');

    // Xây dựng lịch sử hội thoại đảm bảo xen kẽ user/model và luôn kết thúc bằng user
    const contents = [];
    for (const turn of history) {
      if (!turn || !turn.text) continue;
      const role = turn.role === 'model' ? 'model' : 'user';
      if (contents.length === 0 && role === 'model') continue;
      if (contents.length > 0 && contents[contents.length - 1].role === role) continue;
      contents.push({ role, parts: [{ text: String(turn.text).slice(0, 600) }] });
    }
    if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
      contents.pop();
    }
    contents.push({ role: 'user', parts: [{ text: userMessage }] });

    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 2048
        }
      })
    });

    const data = await geminiRes.json();
    if (!geminiRes.ok) {
      const apiErr = data?.error?.message || `Gemini API lỗi HTTP ${geminiRes.status}`;
      return res.status(geminiRes.status).json({ error: apiErr });
    }

    // Lọc bỏ phần thought (nếu model bật thinking) để lấy đúng phần text JSON kết quả
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const rawText = parts
      .filter((p) => !p.thought && typeof p.text === 'string')
      .map((p) => p.text)
      .join('')
      .trim();

    let parsed = { reply: '', suggestedItemIds: [], suggestedRequestIds: [] };
    try {
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed.reply = rawText || 'Xin lỗi, mình chưa xử lý được câu hỏi này. Bạn thử hỏi lại ngắn gọn hơn nhé!';
    }

    const safeItemIds = Array.isArray(parsed.suggestedItemIds)
      ? [...new Set(parsed.suggestedItemIds.map(String))].filter((id) => validItemIds.has(id)).slice(0, 4)
      : [];

    const safeRequestIds = Array.isArray(parsed.suggestedRequestIds)
      ? [...new Set(parsed.suggestedRequestIds.map(String))].filter((id) => validRequestIds.has(id)).slice(0, 4)
      : [];

    return res.status(200).json({
      reply: String(parsed.reply || 'Mình đã tìm giúp bạn các kết quả phù hợp bên dưới.'),
      suggestedItemIds: safeItemIds,
      suggestedRequestIds: safeRequestIds
    });
  } catch (err) {
    console.error('[VNU-RENT AI] Server error:', err);
    return res.status(500).json({ error: `Lỗi máy chủ AI: ${err.message}` });
  }
};