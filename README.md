# 《我不是戏神》微信小程序

> 与 TOP20 角色对话互动，感受小说的魅力

## 功能特性

- 📚 **书籍介绍** - 了解《我不是戏神》的故事背景与设定
- 📖 **经典段落** - 阅读 10 个精选动人章节
- 💬 **角色对话** - 与 TOP 20 高人气角色实时对话

## 角色列表

### TOP1-10（核心高人气）

| 排名 | 角色 | 称号 | 道系 |
|------|------|------|------|
| 1 | 陈伶 | 红心6/嘲灾 | 戏神道 |
| 2 | 杨宵 | 极光君 | 九君 |
| 3 | 简长生 | 黑桃6 | 兵神道 |
| 4 | 黄簌月 | 黄小姐 | 黄氏集团 |
| 5 | 孙不眠 | 方块6 | 轮回者 |
| 6 | 韩蒙 | 三区执法官总长 | 兵神道 |
| 7 | 红王 | 戏神道魁首 | 黄昏社双王 |
| 8 | 灰王 | 娼神道魁首 | 黄昏社双王 |
| 9 | 白也 | 盗圣 | 盗神道 |
| 10 | 文仕林 | 记者/红心9 | 黄昏社 |

### TOP11-20（重要配角/高战力）

| 排名 | 角色 | 称号 | 道系 |
|------|------|------|------|
| 11 | 姚青 | 青神道魁首 | - |
| 12 | 苏知微 | 红尘君 | 九君 |
| 13 | 楼羽 | 无极君 | 九君（反派） |
| 14 | 陆循 | 天枢君 | 九君 |
| 15 | 李莱德 | 白银之王 | 盗神道魁首 |
| 16 | 赵乙 | 陈伶发小 | 灾厄融合者 |
| 17 | 陈宴 | 陈伶弟弟 | - |
| 18 | 楚牧云 | 医生 | 黄昏社 |
| 19 | 蒲文 | 极光城议员 | - |
| 20 | 姜小花 | 方块6 | 地底路径 |

## 技术架构

```
xiashen-mini/
├── server/                 # Node.js + Express 后端
│   ├── index.js           # 服务入口
│   ├── routes/            # API 路由
│   │   ├── characters.js  # 角色 API
│   │   ├── chapters.js    # 章节 API
│   │   └── chat.js        # 对话 API
│   ├── utils/
│   │   └── chatEngine.js  # Claude 对话引擎
│   └── data/
│       ├── characters.json # 20 个角色数据
│       └── book.json      # 书籍 + 章节数据
├── minapp/                 # 微信小程序前端
│   ├── app.js / app.json / app.wxss
│   ├── pages/
│   │   ├── index/         # 首页（书籍介绍）
│   │   ├── chapters/      # 经典段落
│   │   ├── characters/    # 角色列表
│   │   └── chat/          # 角色对话
│   └── utils/
│       └── api.js         # API 封装
└── tests/
    └── run.js             # 测试用例
```

## API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /health | 健康检查 |
| GET | /api/characters | 获取角色列表 |
| GET | /api/characters/:id | 获取角色详情 |
| GET | /api/book | 获取书籍信息 |
| GET | /api/chapters | 获取章节列表 |
| GET | /api/chapters/:id | 获取章节详情 |
| POST | /api/chat | 发送对话消息 |
| POST | /api/chat/reset | 重置对话历史 |
| GET | /api/chat/history/:sessionId | 获取对话历史 |

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动后端服务

```bash
npm start
# 服务运行在 http://localhost:3000
```

### 3. 运行测试

```bash
npm test
```

### 4. 微信开发者工具

1. 下载并打开 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入 `minapp/` 目录
3. 修改 `minapp/utils/api.js` 中的 `apiBase` 为实际服务器地址
4. 点击「编译预览」

## 对话引擎配置

Claude Code 对话引擎使用 DeepSeek 模型，配置文件位于 `~/.claude/settings.json`：

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://api.deepseek.com/anthropic",
    "ANTHROPIC_AUTH_TOKEN": "你的API密钥",
    "ANTHROPIC_MODEL": "deepseek-chat",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "deepseek-chat",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "deepseek-chat",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "deepseek-chat",
    "API_TIMEOUT_MS": 600000,
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": 1
  }
}
```

## 项目结构

### 角色数据结构

```json
{
  "id": "chenling",
  "rank": 1,
  "name": "陈伶",
  "title": "红心6 / 嘲灾",
  "dao": "戏神道",
  "score": "主角",
  "group": "top10",
  "description": "角色简介...",
  "personality": "性格特点...",
  "speakingStyle": "说话风格...",
  "systemPrompt": "AI对话系统提示词...",
  "avatarColor": "#C41E3A"
}
```

### 对话 API 请求格式

```json
POST /api/chat
{
  "characterId": "chenling",
  "message": "你好，陈伶",
  "sessionId": "optional_session_id"
}
```

### 对话 API 响应格式

```json
{
  "success": true,
  "data": {
    "response": "角色回复内容...",
    "sessionId": "session_id"
  }
}
```

## 测试结果

```
✅ 通过: 21
❌ 失败: 0
总计: 21
```

## License

MIT
