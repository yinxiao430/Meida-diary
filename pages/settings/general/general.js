// pages/settings/general/general.js
Page({
  data: {
    generalSettings: {
      autoPlay: false,
      downloadQuality: 'high',
      cacheSize: '0KB'
    },
    qualityOptions: ['high', 'medium', 'low']
  },

  onLoad() {
    this.loadSettings()
    this.calculateCacheSize()
  },

  // 加载设置
  loadSettings() {
    const generalSettings = wx.getStorageSync('generalSettings')
    if (generalSettings) {
      this.setData({ generalSettings })
    }
  },

  // 计算缓存大小
  calculateCacheSize() {
    try {
      const info = wx.getStorageInfoSync()
      const size = (info.currentSize / 1024).toFixed(2)
      this.setData({
        'generalSettings.cacheSize': size + 'KB'
      })
    } catch (error) {
      console.error('计算缓存失败:', error)
    }
  },

  // 切换自动播放
  onToggleAutoPlay(e) {
    const value = e.detail.value
    this.setData({
      'generalSettings.autoPlay': value
    })
    this.saveSettings()
  },

  // 选择下载质量
  onSelectQuality(e) {
    const quality = e.currentTarget.dataset.quality
    this.setData({
      'generalSettings.downloadQuality': quality
    })
    this.saveSettings()
  },

  // 清除缓存
  onClearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除所有缓存吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.clearStorageSync()
            // 保留重要数据
            const userInfo = wx.getStorageSync('userInfo')
            const userGender = wx.getStorageSync('userGender')
            const virtualAvatar = wx.getStorageSync('virtualAvatar')
            const userStyle = wx.getStorageSync('userStyle')
            
            if (userInfo) wx.setStorageSync('userInfo', userInfo)
            if (userGender) wx.setStorageSync('userGender', userGender)
            if (virtualAvatar) wx.setStorageSync('virtualAvatar', virtualAvatar)
            if (userStyle) wx.setStorageSync('userStyle', userStyle)
            
            this.calculateCacheSize()
            wx.showToast({
              title: '清除成功',
              icon: 'success'
            })
          } catch (error) {
            wx.showToast({
              title: '清除失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 保存设置
  saveSettings() {
    wx.setStorageSync('generalSettings', this.data.generalSettings)
  }
})

