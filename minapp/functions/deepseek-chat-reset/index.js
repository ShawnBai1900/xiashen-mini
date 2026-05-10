/**
 * deepseek-chat-reset 云函数
 * 清空指定角色的对话历史
 */
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

exports.main = async (event, context) => {
  const { sessionId = 'default' } = event;

  try {
    const cloudStorage = cloud.storage();
    // 遍历删除所有相关历史 key（简化处理，删除默认session的历史）
    const key = `chat_history/default_${sessionId}`;
    await cloudStorage.delete({ key });
    return { success: true, message: '对话历史已清空' };
  } catch (e) {
    // 删除失败不算错误，可能本来就没有历史
    return { success: true, message: '对话历史已清空' };
  }
};
