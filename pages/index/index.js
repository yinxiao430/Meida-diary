// pages/index/index.js
const { getWeather, getOutfitRecommendation } = require('../../utils/api.js')

Page({
  data: {
    weather: null,
    todayOutfit: null,
    userGender: null, // 用户性别
    showGenderSelector: false, // 是否显示性别选择器
    quickActions: [
      { icon: '✨', text: '今日推荐', url: '/pages/recommend/recommend', color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
      { icon: '🎨', text: '风格测试', url: '/pages/style/style', color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
      { icon: '👗', text: 'AR试衣', url: '/pages/ar-try/ar-try', color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
      { icon: '💬', text: '社区', url: '/pages/community/community', color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
      { icon: '👤', text: '我的', url: '/pages/profile/profile', color: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)' }
    ],
    loading: true
  },

  onLoad() {
    // 检查登录状态
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.reLaunch({
        url: '/pages/login/login'
      })
      return
    }
    
    this.checkUserGender()
    this.initPage()
  },

  onShow() {
    // 每次显示时检查性别并刷新推荐
    this.checkUserGender()
    this.loadTodayRecommendation()
  },

  // 检查用户性别
  checkUserGender() {
    // 先从全局数据获取
    const globalGender = getApp().globalData.userGender
    if (globalGender) {
      this.setData({ userGender: globalGender, showGenderSelector: false })
      return
    }
    
    // 从本地存储获取
    const localGender = wx.getStorageSync('userGender')
    if (localGender) {
      this.setData({ userGender: localGender, showGenderSelector: false })
      getApp().globalData.userGender = localGender
      return
    }
    
    // 从虚拟人物数据获取
    const avatar = wx.getStorageSync('virtualAvatar')
    if (avatar && avatar.gender) {
      this.setData({ userGender: avatar.gender, showGenderSelector: false })
      getApp().globalData.userGender = avatar.gender
      wx.setStorageSync('userGender', avatar.gender)
      return
    }
    
    // 如果没有设置性别，显示选择器
    this.setData({ showGenderSelector: true })
  },

  // 选择性别
  onSelectGender(e) {
    const gender = e.currentTarget.dataset.gender
    this.setData({ 
      userGender: gender,
      showGenderSelector: false
    })
    
    // 保存到本地存储和全局数据
    wx.setStorageSync('userGender', gender)
    getApp().globalData.userGender = gender
    
    // 如果虚拟人物存在，同步更新
    const avatar = wx.getStorageSync('virtualAvatar')
    if (avatar) {
      avatar.gender = gender
      wx.setStorageSync('virtualAvatar', avatar)
      getApp().globalData.virtualAvatar = avatar
    }
    
    // 重新加载推荐
    this.loadTodayRecommendation()
    
    wx.showToast({
      title: '设置成功',
      icon: 'success',
      duration: 1500
    })
  },

  // 修改性别
  onChangeGender() {
    this.setData({ showGenderSelector: true })
  },

  async initPage() {
    try {
      // 获取位置和天气
      await this.getLocationAndWeather()
      // 加载今日推荐
      await this.loadTodayRecommendation()
    } catch (error) {
      console.error('初始化失败:', error)
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 获取位置和天气
  async getLocationAndWeather() {
    try {
      const res = await wx.getLocation({
        type: 'gcj02'
      })
      const weather = await getWeather({
        latitude: res.latitude,
        longitude: res.longitude
      })
      
      this.setData({ weather })
    } catch (error) {
      console.error('获取天气失败:', error)
      // 使用默认天气
      this.setData({
        weather: {
          temperature: 20,
          condition: '晴',
          humidity: 60
        }
      })
    }
  },

  // 加载今日推荐
  async loadTodayRecommendation() {
    try {
      const weather = this.data.weather || {
        temperature: 20,
        condition: '晴',
        humidity: 60
      }
      
      const date = new Date()
      const season = this.getSeason(date.getMonth())
      
      // 获取用户性别，用于个性化推荐
      const gender = this.data.userGender || wx.getStorageSync('userGender') || 'female'
      
      const recommendations = await getOutfitRecommendation({
        weather: weather.condition,
        temperature: weather.temperature,
        season: season,
        scene: '日常',
        gender: gender 
      })
      
      // API返回的是数组，取第一个作为今日推荐
      const recommendation = Array.isArray(recommendations) ? recommendations[0] : recommendations
      
      console.log('推荐数据:', recommendation)
      console.log('商品列表:', recommendation?.items)
      
      // 确保商品数据存在
      if (recommendation && recommendation.items && recommendation.items.length > 0) {
        console.log('商品图片URL:', recommendation.items.map(item => ({ name: item.name, image: item.image })))
      }
      
      this.setData({ todayOutfit: recommendation })
    } catch (error) {
      console.error('加载推荐失败:', error)
      // 如果是域名问题，给用户友好提示
      if (error.errMsg && error.errMsg.includes('url not in domain list')) {
        console.warn('提示：请在微信开发者工具中设置"不校验合法域名"')
        // 使用模拟数据作为备用方案（根据性别显示不同内容）
        const gender = this.data.userGender || wx.getStorageSync('userGender') || 'female'
        const genderText = gender === 'male' ? '男' : '女'
        const mockItems = gender === 'male' 
          ? [
              { id: 201, name: '白色T恤', price: 53.0, image: 'https://img.alicdn.com/bao/uploaded/i1/1757689593/O1CN01ZtEyvF2KjeHIIPEnE_!!0-item_pic.jpg' },
              { id: 202, name: '卡其色阔腿裤', price: 45.0, image: 'https://cbu01.alicdn.com/img/ibank/O1CN01zWDdy42CXGqpDdb63_!!2219097048483-0-cib.310x310.jpg' },
              { id: 203, name: '简单套装', price: 120, image: 'https://www.keaitupian.cn/cjpic/frombd/2/253/1167746527/2120068928.jpg' },
            ]
          : [
              { id: 101, name: '绿色紧身上衣', price: 45.9, image: 'https://img.alicdn.com/bao/uploaded/i2/2201436561833/O1CN01YSmrkl1PPYmmRtZQh_!!0-item_pic.jpg' },
              { id: 102, name: '灰色短裙', price: 53.0, image: 'https://img.alicdn.com/bao/uploaded/i2/574609398/O1CN01bPcUT42JIL2GMnB9q_!!574609398.png' },
              { id: 103, name: '活力套装', price: 120, image: 'https://www.keaitupian.cn/cjpic/frombd/2/253/3789855763/3566220528.jpg' }
            ]
        
        this.setData({
          todayOutfit: {
            title: `${genderText}性今日推荐穿搭`,
            description: '根据当前天气为您推荐',
            image: mockItems[0]?.image || '/images/default-outfit.jpg',
            items: mockItems
          }
        })
      }
    }
  },

  // 获取季节
  getSeason(month) {
    if (month >= 2 && month <= 4) return '春'
    if (month >= 5 && month <= 7) return '夏'
    if (month >= 8 && month <= 10) return '秋'
    return '冬'
  },

  // 快速操作
  onQuickAction(e) {
    const { url } = e.currentTarget.dataset
    wx.navigateTo({ url })
  },

  // 查看推荐详情
  onViewRecommendation() {
    wx.navigateTo({
      url: '/pages/recommend/recommend'
    })
  },

  // 查看商品详情
onViewProduct(e) {
  const { id } = e.currentTarget.dataset
  const currentTemp = this.data.weather?.temperature || 20
  
  // 只传递id和温度，不传递outfit
  wx.navigateTo({
    url: `/pages/product/product?id=${id}&temp=${currentTemp}`
  })
},
  // 前往我的页面
  onGoToProfile() {
    wx.navigateTo({
      url: '/pages/profile/profile'
    })
  },

  // 图片加载错误处理
  onImageError(e) {
    const index = e.currentTarget.dataset.index
    console.error(`商品图片加载失败，索引: ${index}`, e.detail)
    const items = this.data.todayOutfit.items
    if (items && items[index]) {
      console.log('失败的图片URL:', items[index].image)
    }
  }
})
