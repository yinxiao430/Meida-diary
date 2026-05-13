// pages/product/product.js
//const { getProductDetail } = require('../../utils/api.js')

Page({
  data: {
    product: null,
    loading: true,
    currentImageIndex: 0
  },

  onLoad(options) {
    if (options.id) {
      this.loadProduct(options.id)
    } else if (options.outfit) {
      // 如果是穿搭推荐
      const outfit = JSON.parse(options.outfit)
      this.setData({ product: outfit, loading: false })
    }
  },

  // 加载商品详情
  async loadProduct(id) {
    this.setData({ loading: true })
    try {
      const product = await getProductDetail(id)
      this.setData({ product })
    } catch (error) {
      console.error('加载失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 切换图片
  onImageChange(e) {
    this.setData({
      currentImageIndex: e.detail.current
    })
  },

  // 购买
  onBuy() {
    if (!this.data.product) return
    
    // 这里可以跳转到购买页面或调用购买API
    wx.showModal({
      title: '购买',
      content: `确定要购买 ${this.data.product.name} 吗？`,
      success: (res) => {
        if (res.confirm) {
          // 执行购买逻辑
          wx.showToast({
            title: '购买成功',
            icon: 'success'
          })
        }
      }
    })
  },

  // 加入购物车
  onAddToCart() {
    wx.showToast({
      title: '已加入购物车',
      icon: 'success'
    })
  }
})

