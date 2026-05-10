/**
 * 书籍 API 路由
 */
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// 加载书籍数据
function loadBook() {
  const dataPath = path.join(__dirname, '../data/book.json');
  return JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
}

/**
 * GET /api/book
 * 获取书籍信息
 */
router.get('/', (req, res) => {
  try {
    const book = loadBook();
    // 返回书籍信息（不含章节内容）
    const { chapters, ...bookInfo } = book;
    res.json({ success: true, data: bookInfo });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/book/chapters
 * 获取经典段落列表
 */
router.get('/chapters', (req, res) => {
  try {
    const book = loadBook();
    // 只返回章节基本信息（不含完整内容）
    const chapters = book.chapters.map(({ content, ...rest }) => rest);
    res.json({
      success: true,
      data: chapters,
      total: chapters.length
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/book/chapters/:id
 * 获取单个章节完整内容
 */
router.get('/chapters/:id', (req, res) => {
  try {
    const book = loadBook();
    const chapter = book.chapters.find(c => c.id === req.params.id);

    if (!chapter) {
      return res.status(404).json({ success: false, error: '章节不存在' });
    }

    res.json({ success: true, data: chapter });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
