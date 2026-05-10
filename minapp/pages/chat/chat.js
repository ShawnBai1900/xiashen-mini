// pages/chat/chat.js
const api = require('../../utils/api.js');
const app = getApp();

Page({
  data: {
    characterId: '',
    characterName: '',
    messages: [],        // 对话消息列表
    inputValue: '',     // 输入框内容
    loading: false,      // 发送中
    scrollTop: 0
  },

  onLoad(options) {
    const { characterId, name } = options;
    this.setData({
      characterId,
      characterName: name || '角色'
    });
    // 设置页面标题
    wx.setNavigationBarTitle({ title: `与 ${name} 对话` });
    // 加载历史记录
    this.loadHistory();
  },

  // 加载对话历史（从本地存储）
  loadHistory() {
    const key = `${app.globalData.chatHistoryPrefix}${this.data.characterId}`;
    const saved = wx.getStorageSync(key);
    if (saved && saved.length > 0) {
      this.setData({ messages: saved });
      this.scrollToBottom();
    }
  },

  // 保存对话历史到本地
  saveHistory() {
    const key = `${app.globalData.chatHistoryPrefix}${this.data.characterId}`;
    wx.setStorageSync(key, this.data.messages);
  },

  // 监听输入
  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  // 发送消息
  sendMessage() {
    const { inputValue, characterId, loading } = this.data;
    if (!inputValue.trim() || loading) return;

    const text = inputValue.trim();
    // 清空输入框
    this.setData({ inputValue: '', loading: true });

    // 添加用户消息
    const userMsg = { role: 'user', content: text };
    const messages = [...this.data.messages, userMsg];
    this.setData({ messages, loading: true });
    this.scrollToBottom();

    // 调用 API
    api.sendChat(characterId, text, characterId)
      .then(res => {
        const assistantMsg = { role: 'assistant', content: res.data.response };
        this.setData({
          messages: [...messages, assistantMsg],
          loading: false
        });
        this.saveHistory();
        this.scrollToBottom();
      })
      .catch(err => {
        console.error('发送失败:', err);
        wx.showToast({
          title: '发送失败，请重试',
          icon: 'none'
        });
        this.setData({ loading: false });
      });
  },

  // 滚动到底部
  scrollToBottom() {
    setTimeout(() => {
      this.setData({ scrollTop: 99999 });
    }, 100);
  },

  // 重新开始
  resetChat() {
    wx.showModal({
      title: '确认重新开始',
      content: '确定要清空与该角色的对话历史吗？',
      success: res => {
        if (res.confirm) {
          api.resetChat(this.data.characterId)
            .then(() => {
              this.setData({ messages: [] });
              const key = `${app.globalData.chatHistoryPrefix}${this.data.characterId}`;
              wx.removeStorageSync(key);
              wx.showToast({ title: '已清空', icon: 'success' });
            })
            .catch(() => {
              // 即使 API 失败，也清空本地
              this.setData({ messages: [] });
              const key = `${app.globalData.chatHistoryPrefix}${this.data.characterId}`;
              wx.removeStorageSync(key);
            });
        }
      }
    });
  }
});
