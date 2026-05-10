/**
 * 对话 API 路由
 */
const express = require('express');
const router = express.Router();
const { chat, getHistory, clearHistory } = require('../utils/chatEngine');

/**
 * POST /api/chat
 * 发送对话消息
 * Body: { characterId: string, message: string, sessionId?: string }
 */
router.post('/', async (req, res) => {
  try {
    const { characterId, message, sessionId = 'default' } = req.body;

    // 参数校验
    if (!characterId || !message) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数：characterId, message'
      });
    }

    if (message.length > 500) {
      return res.status(400).json({
        success: false,
        error: '消息内容过长（最多500字）'
      });
    }

    // 调用对话引擎
    const result = await chat(characterId, message, sessionId);

    if (result.success) {
      res.json({
        success: true,
        data: {
          response: result.response,
          sessionId
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error || '对话失败'
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/chat/reset
 * 重置对话历史
 * Body: { sessionId: string }
 */
router.post('/reset', (req, res) => {
  try {
    const { sessionId = 'default' } = req.body;
    clearHistory(sessionId);
    res.json({ success: true, message: '对话历史已清空' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/chat/history/:sessionId
 * 获取对话历史
 */
router.get('/history/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const history = getHistory(sessionId);
    res.json({ success: true, data: history });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
