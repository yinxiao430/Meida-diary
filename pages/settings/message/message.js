// pages/settings/message/message.js
Page({
  data: {
    messageSettings: {
      pushNotification: true,
      newFollower: true,
      newLike: true,
      newComment: true,
      systemMessage: true
    }
  },

  onLoad() {
    const messageSettings = wx.getStorageSync('messageSettings')
    if (messageSettings) {
      this.setData({ messageSettings })
    }
  },

  // 切换推送通知
  onTogglePushNotification(e) {
    const value = e.detail.value
    this.setData({
      'messageSettings.pushNotification': value
    })
    this.saveSettings()
  },

  // 切换新粉丝通知
  onToggleNewFollower(e) {
    const value = e.detail.value
    this.setData({
      'messageSettings.newFollower': value
    })
    this.saveSettings()
  },

  // 切换点赞通知
  onToggleNewLike(e) {
    const value = e.detail.value
    this.setData({
      'messageSettings.newLike': value
    })
    this.saveSettings()
  },

  // 切换评论通知
  onToggleNewComment(e) {
    const value = e.detail.value
    this.setData({
      'messageSettings.newComment': value
    })
    this.saveSettings()
  },

  // 切换系统消息
  onToggleSystemMessage(e) {
    const value = e.detail.value
    this.setData({
      'messageSettings.systemMessage': value
    })
    this.saveSettings()
  },

  // 保存设置
  saveSettings() {
    wx.setStorageSync('messageSettings', this.data.messageSettings)
  }
})

