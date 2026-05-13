// pages/product/product.js
// pages/product/product.js
Page({
  data: {
    product: null,
    loading: true,
    currentImageIndex: 0,
    // 新增字段
    temperatureMatch: '',
    currentWeatherTemp: null,
    isDataFromCloud: false,
    errorMessage: '',
    showError: false
  },

  onLoad(options) {
    console.log('商品详情页参数:', options)
    
    // 获取当前温度
    const currentTemp = options.temp || 
                       (getApp().globalData.weather && getApp().globalData.weather.temperature) || 
                       20
    
    this.setData({ currentWeatherTemp: currentTemp })
    
    // 从options中获取商品ID
    const productId = options.id
    
    if (!productId) {
      console.error('未提供商品ID')
      this.showError('商品信息不完整')
      return
    }
    
    // 加载商品详情
    this.loadProductById(productId)
  },

  // 根据ID加载商品详情
  async loadProductById(productId) {
    this.setData({ loading: true, showError: false })
    
    try {
      const app = getApp()
      let product = null
      let isFromCloud = false
      
      // 策略1：先从全局内存中查找
      if (app.globalData.productMap && app.globalData.productMap[productId]) {
        console.log('从内存缓存获取商品')
        product = app.globalData.productMap[productId]
        isFromCloud = false
      } 
      // 策略2：调用云函数获取
      else if (wx.cloud) {
        console.log('调用云函数获取商品详情')
        const res = await wx.cloud.callFunction({
          name: 'getProductById',
          data: { productId }
        })
        
        if (res.result && res.result.success) {
          product = res.result.data
          isFromCloud = true
        } else {
          throw new Error(res.result?.message || '商品不存在')
        }
      } else {
        throw new Error('未启用云开发功能')
      }
      
      // 处理图片URL
      if (product.File_ID && !product.imageUrl) {
        product.imageUrl = product.File_ID
      }
      
      this.setData({
        product: product,
        loading: false,
        isDataFromCloud: isFromCloud
      })
      
      // 计算温度匹配度
      this.calculateTemperatureMatch(product)
      
      // 更新页面标题
      if (product.name) {
        wx.setNavigationBarTitle({
          title: product.name.substring(0, 12) + (product.name.length > 12 ? '...' : '')
        })
      }
      
    } catch (error) {
      console.error('加载商品失败:', error)
      this.showError(error.message || '加载商品失败，请重试')
    }
  },

  // 计算温度匹配提示
  calculateTemperatureMatch(product) {
    const currentTemp = this.data.currentWeatherTemp
    
    if (currentTemp === null || !product.minTemperature || !product.maxTemperature) {
      this.setData({ temperatureMatch: '' })
      return
    }
    
    const { minTemperature, maxTemperature } = product
    let matchText = ''
    let matchClass = ''
    
    if (currentTemp >= minTemperature && currentTemp <= maxTemperature) {
      matchText = `✅ 非常适合当前 ${currentTemp}°C 的天气`
      matchClass = 'good-match'
    } else if (currentTemp < minTemperature) {
      const diff = minTemperature - currentTemp
      matchText = `⚠️ 当前${currentTemp}°C，比推荐温度偏低${diff}°C`
      matchClass = 'cold-warning'
    } else {
      const diff = currentTemp - maxTemperature
      matchText = `⚠️ 当前${currentTemp}°C，比推荐温度偏高${diff}°C`
      matchClass = 'hot-warning'
    }
    
    this.setData({ 
      temperatureMatch: matchText,
      matchClass: matchClass
    })
  },

  // 显示错误信息
  showError(message) {
    this.setData({
      loading: false,
      errorMessage: message,
      showError: true
    })
  },

  // 重新加载
  onRetry() {
    const productId = this.data.product?._id
    if (productId) {
      this.loadProductById(productId)
    } else {
      wx.navigateBack()
    }
  },

  // 图片切换
  onImageChange(e) {
    this.setData({
      currentImageIndex: e.detail.current
    })
  },

  // 图片加载失败
  onImageError(e) {
    console.warn('商品图片加载失败:', e.detail.errMsg)
    // 可以设置默认图片
    const product = this.data.product
    if (product) {
      product.imageUrl = '/images/default-product.jpg'
      this.setData({ product })
    }
  },

  // 购买商品
  onBuy() {
    if (!this.data.product) return
    
    wx.showModal({
      title: '确认购买',
      content: `确定要购买《${this.data.product.name}》吗？`,
      success: (res) => {
        if (res.confirm) {
          // TODO: 调用购买接口
          wx.showLoading({ title: '购买中...' })
          
          setTimeout(() => {
            wx.hideLoading()
            wx.showToast({
              title: '购买成功',
              icon: 'success',
              duration: 2000
            })
          }, 1500)
        }
      }
    })
  },

  // 加入购物车
  onAddToCart() {
    if (!this.data.product) return
    
    // TODO: 调用购物车接口
    wx.showToast({
      title: '已加入购物车',
      icon: 'success',
      duration: 1500
    })
    
    // 可以保存到本地存储作为简单实现
    try {
      let cartItems = wx.getStorageSync('cartItems') || []
      const existingIndex = cartItems.findIndex(item => item._id === this.data.product._id)
      
      if (existingIndex >= 0) {
        cartItems[existingIndex].quantity += 1
      } else {
        cartItems.push({
          ...this.data.product,
          quantity: 1,
          selected: true
        })
      }
      
      wx.setStorageSync('cartItems', cartItems)
    } catch (error) {
      console.error('保存到购物车失败:', error)
    }
  },

  // 分享商品
  onShareAppMessage() {
    const product = this.data.product
    if (!product) return {}
    
    return {
      title: product.name,
      path: `/pages/product/product?id=${product._id}`,
      imageUrl: product.imageUrl || product.File_ID
    }
  },

  // 分享到朋友圈
  onShareTimeline() {
    const product = this.data.product
    if (!product) return {}
    
    return {
      title: product.name,
      query: `id=${product._id}`,
      imageUrl: product.imageUrl || product.File_ID
    }
  }
})
