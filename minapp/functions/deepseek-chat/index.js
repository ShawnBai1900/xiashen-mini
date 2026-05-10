/**
 * deepseek-chat 云函数
 * 接收小程序 callFunction 请求，调用 DeepSeek API 返回角色对话
 */
const got = require('got');
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV  // 自动使用当前云环境
});

/** 角色系统提示词（可以从云数据库读取，这里先写死） */
const CHARACTER_PROMPTS = {
  chenling: '你是陈伶。你是一个在黑暗中独行的角色...',
  yangxiao: '你是杨宵...',
  jianchangsheng: '你是简长生...',
  huangsuyue: '你是黄簌月...',
  subumian: '你是孙不眠...',
  hanmeng: '你是韩蒙...',
  hongwang: '你是红王...',
  huiwang: '你是灰王...',
 baiye: '你是白也...',
  wenshilin: '你是文仕林...',
  yaoqing: '你是姚青...',
  suzhiwei: '你是苏知微...',
  louyu: '你是楼羽...',
  luxun: '你是陆循...',
  lilaide: '你是李莱德...',
  zhaoyi: '你是赵乙...',
  chenyang: '你是陈宴...',
  chumuyun: '你是楚牧云...',
  puwen: '你是蒲文...',
  jiangxiaohua: '你是姜小花...'
};

/** 从云数据库加载角色 prompt */
async function loadCharacterPrompt(characterId) {
  const db = cloud.database();
  try {
    const { data } = await db.collection('characters').where({ id: characterId }).get();
    if (data && data.length > 0) {
      return data[0].systemPrompt;
    }
  } catch (e) {
    console.warn('云数据库读取失败，使用默认prompt:', e.message);
  }
  return CHARACTER_PROMPTS[characterId] || null;
}

/** 调用 DeepSeek API */
async function callDeepSeek(messages) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error('DeepSeek API Key 未配置，请在云函数环境变量中设置 DEEPSEEK_API_KEY');
  }

  const response = await got.post('https://api.deepseek.com/v1/chat/completions', {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    json: {
      model: 'deepseek-chat',
      messages,
      max_tokens: 300,
      temperature: 0.8
    },
    timeout: {
      request: 30000
    },
    responseType: 'json'
  });

  return response.body;
}

/** 构建 prompt 文本 */
function buildPromptText(systemPrompt, history, userMessage, characterName) {
  let prompt = `【系统】你是以下角色，请严格按照角色设定进行对话：\n\n${systemPrompt}\n\n【对话要求】\n- 只输出角色的回复内容，不需要其他描述\n- 不要出现"角色名："这样的前缀，直接输出对话内容\n- 保持角色特色，一致性要强\n- 单次回复不超过100字\n\n`;

  history.forEach(msg => {
    if (msg.role === 'user') {
      prompt += `【用户】${msg.content}\n`;
    } else {
      prompt += `【${characterName}】${msg.content}\n`;
    }
  });

  prompt += `【用户】${userMessage}\n`;
  prompt += `【${characterName}】（用角色语气回答）`;

  return prompt;
}

exports.main = async (event, context) => {
  const { characterId, message, sessionId = 'default' } = event;

  // 参数校验
  if (!characterId || !message) {
    return { success: false, error: '缺少必要参数：characterId, message' };
  }

  if (message.length > 500) {
    return { success: false, error: '消息内容过长（最多500字）' };
  }

  // 加载角色 system prompt
  const systemPrompt = await loadCharacterPrompt(characterId);
  if (!systemPrompt) {
    return { success: false, error: '角色不存在或未配置' };
  }

  // 获取角色名称
  const nameMap = {
    chenling: '陈伶', yangxiao: '杨宵', jianchangsheng: '简长生',
    huangsuyue: '黄簌月', subumian: '孙不眠', hanmeng: '韩蒙',
    hongwang: '红王', huiwang: '灰王', baiye: '白也', wenshilin: '文仕林',
    yaoqing: '姚青', suzhiwei: '苏知微', louyu: '楼羽', luxun: '陆循',
    lilaide: '李莱德', zhaoyi: '赵乙', chenyang: '陈宴',
    chumuyun: '楚牧云', puwen: '蒲文', jiangxiaohua: '姜小花'
  };
  const characterName = nameMap[characterId] || '角色';

  // 获取对话历史（从云开发的存储）
  const cloudStorage = cloud.storage();
  const historyKey = `chat_history/${characterId}_${sessionId}`;
  let history = [];
  try {
    const { data } = await cloudStorage.get({ key: historyKey });
    if (data) {
      history = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
    }
  } catch (e) {
    // 无历史记录，从头开始
  }

  // 构建 prompt
  const promptText = buildPromptText(systemPrompt, history, message, characterName);

  // 调用 DeepSeek
  try {
    const result = await callDeepSeek([
      { role: 'user', content: promptText }
    ]);

    const responseText = result.choices[0].message.content.trim();

    // 保存对话历史到云存储
    const newHistory = [
      ...history,
      { role: 'user', content: message },
      { role: 'assistant', content: responseText }
    ].slice(-20); // 最多保留10轮

    try {
      await cloudStorage.put({
        key: historyKey,
        value: Buffer.from(JSON.stringify(newHistory)).toString('base64')
      });
    } catch (e) {
      console.warn('保存对话历史失败:', e.message);
    }

    return {
      success: true,
      data: {
        response: responseText,
        sessionId
      }
    };
  } catch (err) {
    console.error('DeepSeek 调用失败:', err.message);
    return {
      success: false,
      error: `对话失败: ${err.message}`
    };
  }
};
