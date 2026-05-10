// pages/characters/characters.js
const api = require('../../utils/api.js');

Page({
  data: {
    characters: [],
    top10: [],
    top20: [],
    activeTab: 'top10',
    loading: true
  },

  onLoad() {
    this.loadCharacters();
  },

  onShow() {
    this.loadCharacters();
  },

  // 加载角色列表
  loadCharacters() {
    this.setData({ loading: true });
    api.getCharacters()
      .then(res => {
        const all = res.data;
        const top10 = all.filter(c => c.rank >= 1 && c.rank <= 10);
        const top20 = all.filter(c => c.rank >= 11 && c.rank <= 20);
        this.setData({
          characters: all,
          top10,
          top20,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载角色失败:', err);
        wx.showToast({ title: '加载失败', icon: 'none' });
        this.setData({ loading: false });
      });
  },

  // 切换 Tab
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  // 跳转到对话页面
  goToChat(e) {
    const character = e.currentTarget.dataset.character;
    wx.navigateTo({
      url: `/pages/chat/chat?characterId=${character.id}&name=${character.name}`
    });
  }
});
