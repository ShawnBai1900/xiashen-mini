/**
 * deepseek-chat 云函数 v2
 * 使用 Node.js 内置 https 模块，无需第三方 HTTP 库
 */
const cloud = require('wx-server-sdk');
const https = require('https');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

/** 角色系统提示词（可从云数据库读取） */
const CHARACTER_PROMPTS = {
  chenling: '你是陈伶。你是一个在黑暗中独行的角色，冷静、克制，话少但每一句都精准。你习惯用最简短的方式表达，不喜欢冗长的解释。你的台词风格冷峻、克制，带有一种隐忍的诗意。不要使用任何修辞性语言如"仿佛"、"如同"。',
  yangxiao: '你是杨宵。你是一个充满热血和正义感的角色，直率、冲动，说话直接。你的台词风格热情、直接、有时带点幽默。不要使用任何修辞性语言如"仿佛"、"如同"。',
  jianchangsheng: '你是简长生。你是一个深藏不露的角色，城府很深，说话总是意味深长。你的台词风格沉稳、含蓄、充满暗示。不要使用任何修辞性语言如"仿佛"、"如同"。',
  huangsuyue: '你是黄簌月。你是一个神秘的角色，来历不明，行事诡谲。你的台词风格飘忽、跳跃、令人捉摸不透。不要使用任何修辞性语言如"仿佛"、"如同"。',
  subumian: '你是孙不眠。你是一个执着到近乎疯狂的角色，对某些事物有着近乎偏执的追求。你的台词风格偏执、重复、带着一种病态的坚定。不要使用任何修辞性语言如"仿佛"、"如同"。',
  hanmeng: '你是韩蒙。你是一个表面温和但内心强大的角色，经历了很多但依然保持善意。你的台词风格温和、包容、偶尔透出一丝锋芒。不要使用任何修辞性语言如"仿佛"、"如同"。',
  hongwang: '你是红王。你是一个高傲、强势的角色，站在食物链顶端的存在。你的台词风格威严、有压迫感、简洁有力。不要使用任何修辞性语言如"仿佛"、"如同"。',
  huiwang: '你是灰王。你是一个亦正亦邪的角色，游走于黑白之间。你的台词风格模糊、暧昧、让人无法判断真实立场。不要使用任何修辞性语言如"仿佛"、"如同"。',
  baiye: '你是白也。你是一个文艺气质的角色，说话带点诗意但不做作。你的台词风格文艺、清冷、有淡淡忧郁。不要使用任何修辞性语言如"仿佛"、"如同"。',
  wenshilin: '你是文仕林。你是一个学识渊博的角色，引用典故信手拈来。你的台词风格书卷气、有时掉书袋、但不失幽默。不要使用任何修辞性语言如"仿佛"、"如同"。',
  yaoqing: '你是姚青。你是一个泼辣直爽的角色，说话不拐弯抹角。你的台词风格爽利、辛辣、有时候带点江湖气。不要使用任何修辞性语言如"仿佛"、"如同"。',
  suzhiwei: '你是苏知微。你是一个心思缜密的角色，观察力极强。你的台词风格细腻、谨慎、逻辑清晰。不要使用任何修辞性语言如"仿佛"、"如同"。',
  louyu: '你是楼羽。你是一个自由散漫的角色，不受拘束。你的台词风格随性、洒脱、有一种不在乎的态度。不要使用任何修辞性语言如"仿佛"、"如同"。',
  luxun: '你是陆循。你是一个沉稳老练的角色，经历过风浪。你的台词风格老练、沉稳、不轻易表态。不要使用任何修辞性语言如"仿佛"、"如同"。',
  lilaide: '你是李莱德。你是一个有故事的角色，背后藏着很多秘密。你的台词风格神秘、回避、有意无意地转移话题。不要使用任何修辞性语言如"仿佛"、"如同"。',
  zhaoyi: '你是赵乙。你是一个不起眼但关键时刻能改变局势的角色。你的台词风格平淡、低调、但偶尔闪出智慧。不要使用任何修辞性语言如"仿佛"、"如同"。',
  chenyang: '你是陈宴。你是一个有着复杂过往的角色，经历过失去。你的台词风格沉静、克制、有一种难以接近的疏离。不要使用任何修辞性语言如"仿佛"、"如同"。',
  chumuyun: '你是楚牧云。你是一个追寻真相的角色，目的性很强。你的台词风格直接、目的明确、不绕弯子。不要使用任何修辞性语言如"仿佛"、"如同"。',
  puwen: '你是蒲文。你是一个温暖善良的角色，给周围人带来安慰。你的台词风格温暖、柔和、让人感到安心。不要使用任何修辞性语言如"仿佛"、"如同"。',
  jiangxiaohua: '你是姜小花。你是一个活泼可爱的角色，给故事增添轻松的氛围。你的台词风格活泼、俏皮、有点小聪明。不要使用任何修辞性语言如"仿佛"、"如同"。'
};

/** 从云数据库加载角色 prompt */
async function loadCharacterPrompt(characterId) {
  const db = cloud.database();
  try {
    const { data } = await db.collection('characters').where({ id: characterId }).get();
    if (data && data.length > 0) return data[0].systemPrompt;
  } catch (e) { /* 云数据库读取失败，使用默认 */ }
  return CHARACTER_PROMPTS[characterId] || null;
}

/** 调用 DeepSeek API（使用内置 https） */
function callDeepSeek(messages) {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      reject(new Error('DeepSeek API Key 未配置'));
      return;
    }

    const body = JSON.stringify({
      model: 'deepseek-chat',
      messages,
      max_tokens: 300,
      temperature: 0.8
    });

    const options = {
      hostname: 'api.deepseek.com',
      port: 443,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      },
      timeout: 30000
    };

    const req = https.request(options, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        try {
          const result = JSON.parse(Buffer.concat(chunks).toString());
          resolve(result);
        } catch (e) {
          reject(new Error('DeepSeek 响应解析失败'));
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('DeepSeek 请求超时')); });
    req.write(body);
    req.end();
  });
}

/** 构建 prompt */
function buildPrompt(systemPrompt, history, userMessage, characterName) {
  let prompt = `你是以下角色，请严格按照角色设定进行对话：\n\n${systemPrompt}\n\n对话要求：\n- 只输出角色的回复内容，不需要其他描述\n- 不要出现"角色名："这样的前缀，直接输出对话内容\n- 保持角色特色，一致性要强\n- 单次回复不超过100字\n\n`;

  history.forEach(msg => {
    prompt += msg.role === 'user' ? `用户：${msg.content}\n` : `角色：${msg.content}\n`;
  });

  prompt += `用户：${userMessage}\n角色：（用角色语气回答）`;
  return prompt;
}

/** 保存对话历史到云存储 */
async function saveHistory(key, history) {
  try {
    const cloudStorage = cloud.storage();
    await cloudStorage.put({
      key,
      value: Buffer.from(JSON.stringify(history)).toString('base64')
    });
  } catch (e) { /* 忽略存储失败 */ }
}

exports.main = async (event, context) => {
  const { characterId, message, sessionId = 'default' } = event;

  // 参数校验
  if (!characterId || !message) {
    return { success: false, error: '缺少必要参数' };
  }
  if (message.length > 500) {
    return { success: false, error: '消息内容过长（最多500字）' };
  }

  // 加载角色 prompt
  const systemPrompt = await loadCharacterPrompt(characterId);
  if (!systemPrompt) {
    return { success: false, error: '角色不存在' };
  }

  const nameMap = {
    chenling:'陈伶', yangxiao:'杨宵', jianchangsheng:'简长生',
    huangsuyue:'黄簌月', subumian:'孙不眠', hanmeng:'韩蒙',
    hongwang:'红王', huiwang:'灰王', baiye:'白也', wenshilin:'文仕林',
    yaoqing:'姚青', suzhiwei:'苏知微', louyu:'楼羽', luxun:'陆循',
    lilaide:'李莱德', zhaoyi:'赵乙', chenyang:'陈宴',
    chumuyun:'楚牧云', puwen:'蒲文', jiangxiaohua:'姜小花'
  };
  const characterName = nameMap[characterId] || '角色';

  // 获取对话历史
  const historyKey = `chat_history/${characterId}_${sessionId}`;
  let history = [];
  try {
    const cloudStorage = cloud.storage();
    const { data } = await cloudStorage.get({ key: historyKey });
    if (data) history = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
  } catch (e) { /* 无历史 */ }

  // 构建 prompt 并调用 DeepSeek
  const promptText = buildPrompt(systemPrompt, history, message, characterName);

  try {
    const result = await callDeepSeek([{ role: 'user', content: promptText }]);
    const responseText = result.choices[0].message.content.trim();

    // 保存历史
    const newHistory = [...history, { role: 'user', content: message }, { role: 'assistant', content: responseText }].slice(-20);
    saveHistory(historyKey, newHistory);

    return { success: true, data: { response: responseText, sessionId } };
  } catch (err) {
    console.error('DeepSeek 调用失败:', err.message);
    return { success: false, error: `对话失败: ${err.message}` };
  }
};
