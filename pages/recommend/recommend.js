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
  // pages/recommend/recommend.js - 修改loadRecommendations方法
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
    
    console.log('智能推荐调用参数:', filters)
    let recommendations = await getOutfitRecommendation(filters)
    
    console.log('原始推荐数据:', recommendations)
    
    // 过滤掉聚合推荐（标题为"今日推荐"的推荐）
    if (Array.isArray(recommendations)) {
      recommendations = recommendations.filter(rec => {
        // 跳过标题为"今日推荐"的聚合推荐
        if (rec.title && rec.title === '今日推荐') {
          console.log('过滤掉聚合推荐:', rec.title)
          return false
        }
        return true
      })
    }
    
    console.log('过滤后的推荐数据:', recommendations)
    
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
    const { item, index, outfitIndex } = e.currentTarget.dataset
    const currentTemp = this.data.filters.temperature || 20
    
    console.log('点击商品:', { item, index, outfitIndex })
    
    // 如果传入的是完整商品对象
    if (item && item.id) {
      console.log('商品ID:', item.id)
      wx.navigateTo({
        url: `/pages/product/product?id=${item.id}&temp=${currentTemp}`
      })
      return
    }

    // 从推荐中获取商品
    if (outfitIndex !== undefined && index !== undefined) {
      const outfit = this.data.recommendations[outfitIndex]
      if (outfit && outfit.items && outfit.items[index]) {
        const product = outfit.items[index]
        if (product.id) {
          console.log('从推荐中获取商品ID:', product.id)
          wx.navigateTo({
            url: `/pages/product/product?id=${product.id}&temp=${currentTemp}`
          })
          return
        }
      }
    }
    
    // 如果没有商品ID，显示错误
    console.error('无法获取商品ID', e.currentTarget.dataset)
    wx.showToast({
      title: '商品信息不完整',
      icon: 'none'
    })
  },

  // 查看穿搭详情
  onViewOutfit(e) {
    const { index } = e.currentTarget.dataset;
    const outfit = this.data.recommendations[index];
    // 假设穿搭数据里有主商品id，提取后传递
    const productId = outfit.mainProductId || outfit.items[0]?.id; 
    const currentTemp = this.data.filters.temperature || 20;
  
    if (productId) {
      // 和商品详情跳转逻辑统一，传商品ID
      wx.navigateTo({
        url: `/pages/product/product?id=${productId}&temp=${currentTemp}&outfit=${JSON.stringify(outfit)}`
      });
    } else {
      wx.showToast({ title: '未找到商品ID', icon: 'none' });
    }
  }
})

