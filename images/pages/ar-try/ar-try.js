// pages/ar-try/ar-try.js
const { getVirtualAvatar, tryOnClothes, searchProducts } = require('../../utils/api.js')

Page({
  data: {
    hasAvatar: false,
    avatar: null,
    cameraContext: null,
    showCamera: false,
    selectedClothes: null,
    clothesList: [],
    loading: false
  },

  onLoad() {
    this.checkAvatar()
    this.loadClothes()
  },

  onShow() {
    // 每次页面显示时重新检查虚拟人物（从设置页面返回时会触发）
    this.checkAvatar()
  },

  // 检查是否有虚拟人物
  async checkAvatar() {
    // 先从全局数据检查
    const globalAvatar = getApp().globalData.virtualAvatar
    if (globalAvatar && (globalAvatar.height || globalAvatar.id)) {
      this.setData({
        hasAvatar: true,
        avatar: globalAvatar
      })
    }
    
    // 然后从本地存储检查
    const localAvatar = wx.getStorageSync('virtualAvatar')
    if (localAvatar && (localAvatar.height || localAvatar.id)) {
      this.setData({
        hasAvatar: true,
        avatar: localAvatar
      })
      getApp().globalData.virtualAvatar = localAvatar
    }
    
    // 最后尝试从服务器获取
    try {
      const serverAvatar = await getVirtualAvatar()
      if (serverAvatar && (serverAvatar.id || serverAvatar.height)) {
        this.setData({
          hasAvatar: true,
          avatar: serverAvatar
        })
        getApp().globalData.virtualAvatar = serverAvatar
        // 同步到本地
        wx.setStorageSync('virtualAvatar', serverAvatar)
      }
    } catch (error) {
      console.warn('从服务器获取虚拟人物失败，使用本地数据:', error)
      // 如果服务器获取失败，使用本地数据
      if (localAvatar && (localAvatar.height || localAvatar.id)) {
        this.setData({
          hasAvatar: true,
          avatar: localAvatar
        })
      }
    }
    
    console.log('虚拟人物检查结果:', this.data.hasAvatar, this.data.avatar)
  },

  // 加载衣物列表
  async loadClothes() {
    this.setData({ loading: true })
    try {
      const result = await searchProducts('', { category: 'clothes' })
      this.setData({ clothesList: result.list || [] })
    } catch (error) {
      console.error('加载衣物失败:', error)
    } finally {
      this.setData({ loading: false })
    }
  },

  // 前往设置虚拟人物
  onSetAvatar() {
    wx.navigateTo({
      url: '/pages/virtual-avatar/virtual-avatar'
    })
  },

  // 开始AR试衣
  onStartARTry() {
    if (!this.data.hasAvatar) {
      wx.showModal({
        title: '提示',
        content: '请先设置虚拟人物',
        confirmText: '去设置',
        success: (res) => {
          if (res.confirm) {
            this.onSetAvatar()
          }
        }
      })
      return
    }

    this.setData({ showCamera: true })
    this.initCamera()
  },

  // 初始化相机
  initCamera() {
    const cameraContext = wx.createCameraContext()
    this.setData({ cameraContext })
  },

  // 选择衣物
  onSelectClothes(e) {
    const { id } = e.currentTarget.dataset
    const clothes = this.data.clothesList.find(item => item.id === id)
    this.setData({ selectedClothes: clothes })
    this.startTryOn(clothes)
  },

  // 开始试衣
  async startTryOn(clothes) {
    if (!this.data.avatar || !this.data.hasAvatar) {
      wx.showToast({
        title: '请先设置虚拟人物',
        icon: 'none'
      })
      return
    }

    wx.showLoading({ title: '加载中...' })
    try {
      // 使用avatar的id，如果没有则使用临时id
      const avatarId = this.data.avatar.id || 'local-' + Date.now()
      const result = await tryOnClothes(clothes.id, avatarId)
      // 这里应该显示AR试衣效果
      // 实际实现需要使用小程序AR能力或第三方AR SDK
      wx.showToast({
        title: '试衣成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('试衣失败:', error)
      // 即使API失败，也显示试衣界面（模拟）
      wx.showToast({
        title: '试衣功能开发中',
        icon: 'none',
        duration: 2000
      })
    } finally {
      wx.hideLoading()
    }
  },

  // 关闭相机
  onCloseCamera() {
    this.setData({ showCamera: false })
  },

  // 拍照
  onTakePhoto() {
    this.data.cameraContext.takePhoto({
      quality: 'high',
      success: (res) => {
        // 处理拍照结果
        console.log('拍照成功:', res)
      }
    })
  },

  // 查看3D效果
  onView3D() {
    wx.navigateTo({
      url: '/pages/virtual-avatar/3d-view/3d-view'
    })
  }
})

