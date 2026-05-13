// pages/login/login.js
Page({
  data: {
    userInfo: null
  },

  onLoad() {
    // 检查是否已登录
    const userInfo = wx.getStorageSync('userInfo')
    const token = wx.getStorageSync('token')
    
    if (userInfo && token) {
      // 已登录，检查是否需要选择性别
      this.checkGenderAndRedirect()
      return
    }
  },

  // 检查性别并跳转
  checkGenderAndRedirect() {
    const userGender = wx.getStorageSync('userGender')
    if (userGender) {
      // 已选择性别，跳转到首页
      wx.reLaunch({
        url: '/pages/index/index'
      })
    } else {
      // 未选择性别，跳转到性别选择
      wx.reLaunch({
        url: '/pages/login/gender-select'
      })
    }
  },

  // 直接登录（无需授权）
  onDirectLogin() {
    // 创建默认用户信息
    const userInfo = {
      nickName: '用户' + Math.floor(Math.random() * 10000),
      avatarUrl: '/images/default-avatar.png',
      gender: 0,
      country: '中国',
      province: '',
      city: ''
    }

    // 生成token
    const token = 'token_' + Date.now()
    
    // 保存到本地
    wx.setStorageSync('userInfo', userInfo)
    wx.setStorageSync('token', token)
    getApp().globalData.userInfo = userInfo

    wx.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1000
    })

    // 跳转到性别选择
    setTimeout(() => {
      wx.redirectTo({
        url: '/pages/login/gender-select'
      })
    }, 1000)
  }
})

