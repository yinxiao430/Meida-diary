// pages/settings/privacy/privacy.js
Page({
  data: {
    privacySettings: {
      showProfile: true,
      allowSearch: true,
      showLocation: false,
      allowRecommend: true
    }
  },

  onLoad() {
    const privacySettings = wx.getStorageSync('privacySettings')
    if (privacySettings) {
      this.setData({ privacySettings })
    }
  },

  // 切换显示个人资料
  onToggleShowProfile(e) {
    const value = e.detail.value
    this.setData({
      'privacySettings.showProfile': value
    })
    this.saveSettings()
  },

  // 切换允许被搜索
  onToggleAllowSearch(e) {
    const value = e.detail.value
    this.setData({
      'privacySettings.allowSearch': value
    })
    this.saveSettings()
  },

  // 切换显示位置信息
  onToggleShowLocation(e) {
    const value = e.detail.value
    this.setData({
      'privacySettings.showLocation': value
    })
    this.saveSettings()
  },

  // 切换允许推荐给好友
  onToggleAllowRecommend(e) {
    const value = e.detail.value
    this.setData({
      'privacySettings.allowRecommend': value
    })
    this.saveSettings()
  },

  // 保存设置
  saveSettings() {
    wx.setStorageSync('privacySettings', this.data.privacySettings)
  }
})

