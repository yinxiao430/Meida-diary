// pages/recommend/recommend.js
const { getOutfitRecommendation, getWeather } = require('../../utils/api.js')

Page({
  data: {
    filters: {
      weather: '晴',
      temperature: 20,
      season: '春',
      scene: '日常'
    },
    recommendations: [],
    loading: false,
    scenes: ['日常', '工作', '约会', '运动', '聚会', '旅行'],
    seasons: ['春', '夏', '秋', '冬']
  },

  onLoad() {
    this.initFilters()
    this.loadRecommendations()
  },

  // 初始化筛选条件
  async initFilters() {
    try {
      const res = await wx.getLocation({ type: 'gcj02' })
      const weather = await getWeather({
        latitude: res.latitude,
        longitude: res.longitude
      })
      
      const date = new Date()
      const season = this.getSeason(date.getMonth())
      
      this.setData({
        'filters.weather': weather.condition,
        'filters.temperature': weather.temperature,
        'filters.season': season
      })
    } catch (error) {
      console.error('获取天气失败:', error)
    }
  },

  // 获取季节
  getSeason(month) {
    if (month >= 2 && month <= 4) return '春'
    if (month >= 5 && month <= 7) return '夏'
    if (month >= 8 && month <= 10) return '秋'
    return '冬'
  },

  // 加载推荐
  async loadRecommendations() {
    this.setData({ loading: true })
    try {
      // 获取用户性别信息
      const userInfo = wx.getStorageSync('userInfo') || getApp().globalData.userInfo
      const userGender = userInfo?.profile?.gender || userInfo?.gender || wx.getStorageSync('userGender')
      
      const filters = {
        ...this.data.filters,
        gender: userGender
      }
      
      console.log('推荐筛选条件:', filters)
      const recommendations = await getOutfitRecommendation(filters)
      this.setData({ recommendations })
    } catch (error) {
      console.error('加载推荐失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 选择场景
  onSelectScene(e) {
    const scene = e.currentTarget.dataset.scene
    this.setData({
      'filters.scene': scene
    })
    this.loadRecommendations()
  },

  // 选择季节
  onSelectSeason(e) {
    const season = e.currentTarget.dataset.season
    this.setData({
      'filters.season': season
    })
    this.loadRecommendations()
  },

  // 查看商品详情
  onViewProduct(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/product/product?id=${id}`
    })
  },

  // 查看穿搭详情
  onViewOutfit(e) {
    const { index } = e.currentTarget.dataset
    const outfit = this.data.recommendations[index]
    wx.navigateTo({
      url: `/pages/product/product?outfit=${JSON.stringify(outfit)}`
    })
  }
})

