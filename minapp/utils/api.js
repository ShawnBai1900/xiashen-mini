/**
 * API 工具类
 * 混合模式：
 *  - 书籍/角色/章节 → 访问本地 Express 后端
 *  - 对话 → 直接调用微信云函数 deepseek-chat
 */

const app = getApp();

/**
 * 发送请求到 Express 后端
 */
function request(url, data = {}, method = 'GET') {
  const baseUrl = app.globalData.apiBase;
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseUrl}${url}`,
      data,
      method,
      header: { 'Content-Type': 'application/json' },
      success: (res) => {
        if (res.data.success) {
          resolve(res.data);
        } else {
          reject(new Error(res.data.error || '请求失败'));
        }
      },
      fail: (err) => reject(err)
    });
  });
}

/**
 * 调用微信云函数
 * @param {string} name - 云函数名
 * @param {object} data - 传入参数
 */
function callCloudFunction(name, data) {
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success: (res) => {
        console.log(`[云函数 ${name}] 响应:`, res);
        if (res.errMsg && res.errMsg.includes('ok')) {
          resolve(res.result);
        } else {
          reject(new Error(res.errMsg || '云函数调用失败'));
        }
      },
      fail: (err) => {
        console.error(`[云函数 ${name}] 调用失败:`, err);
        reject(err);
      }
    });
  });
}

/**
 * 获取角色列表（Express）
 */
function getCharacters() {
  return request('/api/characters');
}

/**
 * 获取单个角色详情（Express）
 */
function getCharacter(id) {
  return request(`/api/characters/${id}`);
}

/**
 * 获取书籍信息（Express）
 */
function getBook() {
  return request('/api/book');
}

/**
 * 获取章节列表（Express）
 */
function getChapters() {
  return request('/api/chapters');
}

/**
 * 获取单个章节详情（Express）
 */
function getChapter(id) {
  return request(`/api/chapters/${id}`);
}

/**
 * 发送对话消息（云函数 + DeepSeek）
 * @param {string} characterId - 角色ID
 * @param {string} message - 消息内容
 * @param {string} sessionId - 会话ID（可选）
 */
function sendChat(characterId, message, sessionId = null) {
  return callCloudFunction('deepseek-chat', {
    characterId,
    message,
    sessionId: sessionId || characterId
  });
}

/**
 * 重置对话历史（云函数）
 * @param {string} sessionId - 会话ID
 */
function resetChat(sessionId) {
  return callCloudFunction('deepseek-chat-reset', {
    sessionId
  });
}

module.exports = {
  getCharacters,
  getCharacter,
  getBook,
  getChapters,
  getChapter,
  sendChat,
  resetChat
};
