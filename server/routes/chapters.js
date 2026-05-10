/**
 * 章节（经典段落）API 路由
 * 挂载在 /api/chapters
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
 * GET /api/chapters
 * 获取经典段落列表
 */
router.get('/', (req, res) => {
  try {
    const book = loadBook();
    const chapters = book.chapters.map(({ content, ...rest }) => rest);
    res.json({ success: true, data: chapters, total: chapters.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/chapters/:id
 * 获取单个章节完整内容
 */
router.get('/:id', (req, res) => {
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
