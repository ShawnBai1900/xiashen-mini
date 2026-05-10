/**
 * 《我不是戏神》微信小程序
 * 入口文件
 */
App({
  globalData: {
    // 后端 API 地址（开发环境）
    // 生产环境需要改成实际的服务器地址
    apiBase: 'http://localhost:3000',
    // 当前对话的角色
    currentCharacter: null,
    // 对话历史（本地存储的 key 前缀）
    chatHistoryPrefix: 'chat_history_'
  },

  onLaunch() {
    // 小程序启动时检查版本更新
    const updateManager = wx.getUpdateManager();
    updateManager.onCheckUpdate(res => {
      if (res.hasUpdate) {
        console.log('有新版本，请重启小程序');
      }
    });
  }
});
