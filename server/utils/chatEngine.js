/**
 * 对话引擎 - 基于 Claude Code (DeepSeek)
 * 通过 Node.js child_process 调用 claude 命令实现对话
 */
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// 对话历史管理（内存存储，生产环境建议用 Redis）
const conversationHistories = new Map();

/**
 * 获取角色系统提示词
 * @param {string} characterId - 角色ID
 * @returns {string|null} - 角色系统提示词
 */
function getCharacterSystemPrompt(characterId) {
  const dataPath = path.join(__dirname, '../data/characters.json');
  try {
    const characters = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    const character = characters.find(c => c.id === characterId);
    return character ? character.systemPrompt : null;
  } catch (err) {
    console.error('Failed to load character:', err);
    return null;
  }
}

/**
 * 获取对话历史
 * @param {string} sessionId - 会话ID
 * @returns {Array} - 对话历史
 */
function getHistory(sessionId) {
  return conversationHistories.get(sessionId) || [];
}

/**
 * 添加对话到历史
 * @param {string} sessionId - 会话ID
 * @param {object} message - 消息 {role: 'user'|'assistant', content: string}
 */
function addToHistory(sessionId, message) {
  if (!conversationHistories.has(sessionId)) {
    conversationHistories.set(sessionId, []);
  }
  const history = conversationHistories.get(sessionId);
  history.push(message);

  // 最多保留 20 轮（40 条消息）
  if (history.length > 40) {
    conversationHistories.set(sessionId, history.slice(-40));
  }
}

/**
 * 清空对话历史
 * @param {string} sessionId - 会话ID
 */
function clearHistory(sessionId) {
  conversationHistories.delete(sessionId);
}

/**
 * 调用 Claude Code 执行对话
 * @param {string} characterId - 角色ID
 * @param {string} userMessage - 用户消息
 * @param {string} sessionId - 会话ID
 * @returns {Promise<{success: boolean, response?: string, error?: string}>}
 */
function chat(characterId, userMessage, sessionId) {
  return new Promise((resolve) => {
    const systemPrompt = getCharacterSystemPrompt(characterId);
    if (!systemPrompt) {
      resolve({ success: false, error: '角色不存在' });
      return;
    }

    // 构建提示词：系统提示 + 历史 + 用户消息
    const history = getHistory(sessionId);
    let promptText = `【系统】你是以下角色，请严格按照角色设定进行对话：\n\n${systemPrompt}\n\n【对话要求】\n- 只输出角色的回复内容，不需要其他描述\n- 不要出现\"角色名：\"这样的前缀，直接输出对话内容\n- 保持角色特色，一致性要强\n- 单次回复不超过100字\n\n`;

    // 添加历史记录
    history.forEach(msg => {
      if (msg.role === 'user') {
        promptText += `【用户】${msg.content}\n`;
      } else {
        promptText += `【${getCharacterName(characterId)}】${msg.content}\n`;
      }
    });

    // 添加当前消息
    promptText += `【用户】${userMessage}\n`;
    promptText += `【${getCharacterName(characterId)}】（用角色语气回答）`;

    // 调用 Claude Code（通过环境变量注入配置）
    const env = {
      ...process.env,
      ANTHROPIC_BASE_URL: 'https://api.deepseek.com/anthropic',
      ANTHROPIC_AUTH_TOKEN: 'sk-c1dc989e0a8c4dc7b323c17784b81eb2',
      ANTHROPIC_MODEL: 'deepseek-chat',
      ANTHROPIC_DEFAULT_OPUS_MODEL: 'deepseek-chat',
      ANTHROPIC_DEFAULT_SONNET_MODEL: 'deepseek-chat',
      ANTHROPIC_DEFAULT_HAIKU_MODEL: 'deepseek-chat',
      API_TIMEOUT_MS: '600000',
      CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1'
    };

    const timeoutMs = 60 * 1000; // 60秒超时
    let output = '';
    let errorOutput = '';
    let killed = false;

    const claudeProcess = spawn('claude', ['--print', '--no-session-persistence', promptText], {
      env,
      timeout: timeoutMs
    });

    const timer = setTimeout(() => {
      killed = true;
      claudeProcess.kill('SIGKILL');
    }, timeoutMs);

    claudeProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    claudeProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    claudeProcess.on('close', (code) => {
      clearTimeout(timer);

      if (killed) {
        resolve({ success: false, error: '对话超时（60秒）' });
        return;
      }

      if (code !== 0) {
        console.error('Claude exit code:', code);
        console.error('Stderr:', errorOutput);
        resolve({ success: false, error: `Claude 调用失败: ${errorOutput || '未知错误'}` });
        return;
      }

      // 清理输出：移除可能的 Thinking/其他标签，只保留纯文本回复
      let responseText = output.trim();

      // 记录到历史
      addToHistory(sessionId, { role: 'user', content: userMessage });
      addToHistory(sessionId, { role: 'assistant', content: responseText });

      resolve({ success: true, response: responseText });
    });

    claudeProcess.on('error', (err) => {
      clearTimeout(timer);
      resolve({ success: false, error: `进程启动失败: ${err.message}` });
    });
  });
}

/**
 * 获取角色名称
 */
function getCharacterName(characterId) {
  const dataPath = path.join(__dirname, '../data/characters.json');
  try {
    const characters = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    const character = characters.find(c => c.id === characterId);
    return character ? character.name : '未知角色';
  } catch {
    return '未知角色';
  }
}

module.exports = {
  chat,
  getHistory,
  clearHistory
};
