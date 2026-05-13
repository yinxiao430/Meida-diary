// app.js
App({
  globalData: {
    userInfo: null,
    // 开发环境：使用本地服务器
    // 生产环境：替换为实际API地址
    apiBaseUrl: 'http://localhost:3000/api', // 开发环境
    // apiBaseUrl: 'https://your-api-domain.com/api', // 生产环境
    virtualAvatar: null, // 虚拟人物数据
    userStyle: null, // 用户风格偏好
    userGender: null // 用户性别
  },

  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'cloud1-4grzeevdcb8c561f', // 从环境查询获得的ID
        traceUser: true
      })
      console.log('云开发初始化成功')
    }
    
    // 检查登录状态
    this.checkLogin()
  },

  // 检查登录状态
  checkLogin() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    
    // 如果没有用户信息，跳转到登录页
    if (!userInfo) {
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]
      if (currentPage && currentPage.route !== 'pages/login/login') {
        wx.reLaunch({
          url: '/pages/login/login'
        })
      }
      return
    }

    // 已登录，保存到全局数据
    this.globalData.userInfo = userInfo
    
    // 如果没有token，创建一个
    if (!token) {
      wx.setStorageSync('token', 'token_' + Date.now())
    }
    
    // 检查是否选择了性别
    const userGender = wx.getStorageSync('userGender')
    if (!userGender) {
      // 未选择性别，跳转到性别选择页
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]
      if (currentPage && currentPage.route !== 'pages/login/gender-select' && 
          currentPage.route !== 'pages/login/login') {
        wx.redirectTo({
          url: '/pages/login/gender-select'
        })
      }
    } else {
      this.globalData.userGender = userGender
    }
  },

  // 获取用户信息
  getUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
    }
  },

  // API请求封装
  request(options) {
    return new Promise((resolve, reject) => {
      const token = wx.getStorageSync('token')
      const url = this.globalData.apiBaseUrl + options.url
      
      console.log('API请求:', options.method || 'GET', url, options.data)
      
      wx.request({
        url: url,
        method: options.method || 'GET',
        data: options.data || {},
        header: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        success: (res) => {
          console.log('API响应:', res.statusCode, res.data)
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            const error = new Error(`HTTP ${res.statusCode}`)
            error.statusCode = res.statusCode
            error.data = res.data
            reject(error)
          }
        },
        fail: (err) => {
          console.error('API请求失败:', err)
          // 提供更详细的错误信息
          if (err.errMsg) {
            if (err.errMsg.includes('url not in domain list')) {
              err.message = 'API地址未配置或不在合法域名列表中，请在微信开发者工具中设置"不校验合法域名"'
              console.warn('💡 解决方案：')
              console.warn('1. 点击微信开发者工具右上角"详情"按钮')
              console.warn('2. 在"本地设置"中勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"')
              console.warn('3. 重新编译小程序')
            } else if (err.errMsg.includes('fail')) {
              err.message = '网络请求失败，请检查后端服务是否运行'
              console.warn('💡 提示：请确保后端服务已启动（在server目录运行 npm start）')
            }
          }
          reject(err)
        }
      })
    })
  }
})
