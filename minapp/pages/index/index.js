// pages/index/index.js
const api = require('../../utils/api.js');

Page({
  data: {
    book: null,
    topCharacters: [],
    loading: true
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadData();
  },

  // 加载数据
  loadData() {
    this.setData({ loading: true });

    Promise.all([
      api.getBook(),
      api.getCharacters()
    ]).then(([bookRes, charactersRes]) => {
      // 取 TOP 5 角色展示
      const top5 = charactersRes.data.slice(0, 5);
      this.setData({
        book: bookRes.data,
        topCharacters: top5,
        loading: false
      });
    }).catch(err => {
      console.error('加载失败:', err);
      wx.showToast({
        title: '加载失败，请检查网络',
        icon: 'none'
      });
      this.setData({ loading: false });
    });
  },

  // 跳转到章节页面
  goToChapters() {
    wx.navigateTo({
      url: '/pages/chapters/chapters'
    });
  },

  // 跳转到角色列表
  goToCharacters() {
    wx.switchTab({
      url: '/pages/characters/characters'
    });
  },

  // 跳转到角色对话
  goToChat(e) {
    const character = e.currentTarget.dataset.character;
    wx.navigateTo({
      url: `/pages/chat/chat?characterId=${character.id}&name=${character.name}`
    });
  }
});
