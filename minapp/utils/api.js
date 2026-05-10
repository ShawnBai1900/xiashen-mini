/**
 * API 工具类
 * 封装所有与后端的交互
 */

const app = getApp();

/**
 * 发送请求的封装
 * @param {string} url - 请求路径（不含 baseUrl）
 * @param {object} data - 请求数据
 * @param {string} method - 请求方法 GET/POST
 */
function request(url, data = {}, method = 'GET') {
  const baseUrl = app.globalData.apiBase;
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseUrl}${url}`,
      data,
      method,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.data.success) {
          resolve(res.data);
        } else {
          reject(new Error(res.data.error || '请求失败'));
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
}

/**
 * 获取角色列表
 */
function getCharacters() {
  return request('/api/characters');
}

/**
 * 获取单个角色详情
 */
function getCharacter(id) {
  return request(`/api/characters/${id}`);
}

/**
 * 获取书籍信息
 */
function getBook() {
  return request('/api/book');
}

/**
 * 获取章节列表
 */
function getChapters() {
  return request('/api/chapters');
}

/**
 * 获取单个章节详情
 */
function getChapter(id) {
  return request(`/api/chapters/${id}`);
}

/**
 * 发送对话消息
 * @param {string} characterId - 角色ID
 * @param {string} message - 消息内容
 * @param {string} sessionId - 会话ID（可选，默认用角色ID）
 */
function sendChat(characterId, message, sessionId = null) {
  return request('/api/chat', {
    characterId,
    message,
    sessionId: sessionId || characterId
  }, 'POST');
}

/**
 * 重置对话历史
 * @param {string} sessionId - 会话ID
 */
function resetChat(sessionId) {
  return request('/api/chat/reset', { sessionId }, 'POST');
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
