// pages/settings/settings.js
Page({
  data: {
    // 我的尺码
    sizeInfo: {
      top: 'M',
      bottom: 'M',
      shoes: '39',
      dress: 'M'
    },
    
    // 隐私设置
    privacySettings: {
      showProfile: true, // 显示个人资料
      allowSearch: true, // 允许被搜索
      showLocation: false, // 显示位置信息
      allowRecommend: true // 允许推荐给好友
    },
    
    // 消息设置
    messageSettings: {
      pushNotification: true, // 推送通知
      newFollower: true, // 新粉丝通知
      newLike: true, // 点赞通知
      newComment: true, // 评论通知
      systemMessage: true // 系统消息
    },
    
    // 通用设置
    generalSettings: {
      autoPlay: false, // 自动播放视频
      downloadQuality: 'high', // 下载质量
      cacheSize: '0MB' // 缓存大小
    }
  },

  onLoad() {
    this.loadSettings()
  },

  // 加载设置
  loadSettings() {
    // 加载尺码信息
    const sizeInfo = wx.getStorageSync('sizeInfo')
    if (sizeInfo) {
      this.setData({ sizeInfo })
    }
    
    // 加载隐私设置
    const privacySettings = wx.getStorageSync('privacySettings')
    if (privacySettings) {
      this.setData({ privacySettings })
    }
    
    // 加载消息设置
    const messageSettings = wx.getStorageSync('messageSettings')
    if (messageSettings) {
      this.setData({ messageSettings })
    }
    
    // 加载通用设置
    const generalSettings = wx.getStorageSync('generalSettings')
    if (generalSettings) {
      this.setData({ generalSettings })
    }
    
    // 计算缓存大小
    this.calculateCacheSize()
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

  // 前往我的尺码
  onGoToSize() {
    wx.navigateTo({
      url: '/pages/settings/size/size'
    })
  },

  // 前往隐私设置
  onGoToPrivacy() {
    wx.navigateTo({
      url: '/pages/settings/privacy/privacy'
    })
  },

  // 前往消息设置
  onGoToMessage() {
    wx.navigateTo({
      url: '/pages/settings/message/message'
    })
  },

  // 前往通用设置
  onGoToGeneral() {
    wx.navigateTo({
      url: '/pages/settings/general/general'
    })
  },

  // 查看隐私政策
  onViewPrivacyPolicy() {
    wx.navigateTo({
      url: '/pages/settings/privacy-policy/privacy-policy'
    })
  },

  // 切换账号
  onSwitchAccount() {
    wx.showModal({
      title: '切换账号',
      content: '确定要切换账号吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除用户数据
          wx.removeStorageSync('userInfo')
          wx.removeStorageSync('token')
          wx.removeStorageSync('userGender')
          wx.removeStorageSync('virtualAvatar')
          wx.removeStorageSync('userStyle')
          
          // 重置全局数据
          const app = getApp()
          app.globalData.userInfo = null
          app.globalData.userGender = null
          app.globalData.virtualAvatar = null
          app.globalData.userStyle = null
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
          
          // 返回首页
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/index/index'
            })
          }, 1500)
        }
      }
    })
  },

  // 退出登录
  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除用户数据
          wx.removeStorageSync('userInfo')
          wx.removeStorageSync('token')
          wx.removeStorageSync('userGender')
          wx.removeStorageSync('virtualAvatar')
          wx.removeStorageSync('userStyle')
          
          // 重置全局数据
          const app = getApp()
          app.globalData.userInfo = null
          app.globalData.userGender = null
          app.globalData.virtualAvatar = null
          app.globalData.userStyle = null
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
          
          // 返回首页
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/index/index'
            })
          }, 1500)
        }
      }
    })
  }
})

