/**
 * 《我不是戏神》微信小程序后端服务
 * Node.js + Express
 */
const express = require('express');
const cors = require('cors');
const charactersRouter = require('./routes/characters');
const chaptersRouter = require('./routes/chapters');
const chatRouter = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// 请求日志（简单版）
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${new Date().toISOString()} ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// API 路由
app.use('/api/characters', charactersRouter);
app.use('/api/book', require('./routes/book'));
app.use('/api/chapters', chaptersRouter);
app.use('/api/chat', chatRouter);

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '服务运行正常',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// 根路径
app.get('/', (req, res) => {
  res.json({
    success: true,
    name: '《我不是戏神》小程序后端',
    version: '1.0.0',
    endpoints: [
      'GET  /api/characters        - 获取角色列表',
      'GET  /api/characters/:id   - 获取角色详情',
      'GET  /api/book             - 获取书籍信息',
      'GET  /api/chapters         - 获取章节列表',
      'GET  /api/chapters/:id     - 获取章节详情',
      'POST /api/chat             - 发送对话',
      'POST /api/chat/reset       - 重置对话历史',
      'GET  /health               - 健康检查'
    ]
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'API 不存在' });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ success: false, error: '服务器内部错误' });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`  《我不是戏神》小程序后端服务`);
  console.log(`  Version: 1.0.0`);
  console.log(`  Port: ${PORT}`);
  console.log(`  URL: http://localhost:${PORT}`);
  console.log(`========================================\n`);
});

module.exports = app;
