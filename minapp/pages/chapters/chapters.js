// pages/chapters/chapters.js
const api = require('../../utils/api.js');

Page({
  data: {
    chapters: [],
    loading: true,
    expandedId: null  // 当前展开的章节ID
  },

  onLoad() {
    this.loadChapters();
  },

  // 加载章节列表
  loadChapters() {
    this.setData({ loading: true });
    api.getChapters()
      .then(res => {
        this.setData({
          chapters: res.data,
          loading: false
        });
      })
      .catch(err => {
        console.error('加载章节失败:', err);
        wx.showToast({ title: '加载失败', icon: 'none' });
        this.setData({ loading: false });
      });
  },

  // 展开/收起章节
  toggleChapter(e) {
    const id = e.currentTarget.dataset.id;
    const { expandedId, chapters } = this.data;

    if (expandedId === id) {
      // 收起
      this.setData({ expandedId: null });
    } else {
      // 展开 - 加载完整内容
      this.setData({ expandedId: id });
      // 加载完整内容
      api.getChapter(id)
        .then(res => {
          const chapters = this.data.chapters.map(ch => {
            if (ch.id === id) {
              return { ...ch, fullContent: res.data.content };
            }
            return ch;
          });
          this.setData({ chapters });
        })
        .catch(err => {
          console.error('加载章节内容失败:', err);
        });
    }
  },

  // 收藏章节（本地存储）
  favoriteChapter(e) {
    const id = e.currentTarget.dataset.id;
    const favorites = wx.getStorageSync('favorites') || [];
    const index = favorites.indexOf(id);

    if (index > -1) {
      favorites.splice(index, 1);
      wx.showToast({ title: '已取消收藏', icon: 'none' });
    } else {
      favorites.push(id);
      wx.showToast({ title: '已收藏', icon: 'success' });
    }

    wx.setStorageSync('favorites', favorites);
    this.setData({});  // 触发重新渲染
  }
});
