/**
 * 角色 API 路由
 */
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// 加载角色数据
function loadCharacters() {
  const dataPath = path.join(__dirname, '../data/characters.json');
  return JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
}

/**
 * GET /api/characters
 * 获取所有角色列表
 */
router.get('/', (req, res) => {
  try {
    const characters = loadCharacters();
    // 返回简化版（不含 systemPrompt）
    const result = characters.map(({ systemPrompt, ...rest }) => rest);
    res.json({
      success: true,
      data: result,
      total: result.length
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/characters/:id
 * 获取单个角色详情
 */
router.get('/:id', (req, res) => {
  try {
    const characters = loadCharacters();
    const character = characters.find(c => c.id === req.params.id);

    if (!character) {
      return res.status(404).json({ success: false, error: '角色不存在' });
    }

    // 返回完整数据（包含 systemPrompt）
    res.json({ success: true, data: character });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/characters/group/:group
 * 按组获取角色 (top10 / top20)
 */
router.get('/group/:group', (req, res) => {
  try {
    const characters = loadCharacters();
    const group = req.params.group;
    const filtered = characters
      .filter(c => c.group === group)
      .map(({ systemPrompt, ...rest }) => rest);

    res.json({
      success: true,
      data: filtered,
      total: filtered.length
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
