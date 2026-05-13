// pages/virtual-avatar/virtual-avatar.js
const { saveVirtualAvatar, getVirtualAvatar } = require('../../utils/api.js')

Page({
  data: {
    avatar: {
      height: 170,
      weight: 60,
      bust: 85,
      waist: 70,
      hips: 90,
      gender: 'female'
    },
    loading: false
  },

  onLoad() {
    this.loadAvatar()
  },

  // 加载已有数据
  async loadAvatar() {
    // 先从本地存储加载
    const localAvatar = wx.getStorageSync('virtualAvatar')
    if (localAvatar) {
      this.setData({ avatar: localAvatar })
      getApp().globalData.virtualAvatar = localAvatar
    }
    
    // 然后尝试从服务器加载
    try {
      const serverAvatar = await getVirtualAvatar()
      if (serverAvatar && serverAvatar.id) {
        this.setData({ avatar: serverAvatar })
        getApp().globalData.virtualAvatar = serverAvatar
        // 同步到本地存储
        wx.setStorageSync('virtualAvatar', serverAvatar)
      }
    } catch (error) {
      console.warn('从服务器加载失败，使用本地数据:', error)
      // 如果服务器加载失败，继续使用本地数据
    }
  },

  // 输入身高
  onHeightInput(e) {
    this.setData({
      'avatar.height': parseInt(e.detail.value) || 0
    })
  },

  // 输入体重
  onWeightInput(e) {
    this.setData({
      'avatar.weight': parseInt(e.detail.value) || 0
    })
  },

  // 输入胸围
  onBustInput(e) {
    this.setData({
      'avatar.bust': parseInt(e.detail.value) || 0
    })
  },

  // 输入腰围
  onWaistInput(e) {
    this.setData({
      'avatar.waist': parseInt(e.detail.value) || 0
    })
  },

  // 输入臀围
  onHipsInput(e) {
    this.setData({
      'avatar.hips': parseInt(e.detail.value) || 0
    })
  },

  // 选择性别
  onGenderChange(e) {
    this.setData({
      'avatar.gender': e.detail.value
    })
  },

  // 保存
  async onSave() {
    // 验证数据
    if (!this.validateData()) {
      return
    }

    this.setData({ loading: true })
    try {
      // 先尝试保存到服务器
      try {
        await saveVirtualAvatar(this.data.avatar)
      } catch (apiError) {
        console.warn('API保存失败，使用本地存储:', apiError)
        // API失败时使用本地存储作为备用方案
      }
      
      // 确保有id字段（用于识别）
      const avatarData = {
        ...this.data.avatar,
        id: this.data.avatar.id || 'local-' + Date.now(),
        updatedAt: new Date().toISOString()
      }
      
      // 同时保存到本地存储
      wx.setStorageSync('virtualAvatar', avatarData)
      getApp().globalData.virtualAvatar = avatarData
      
      console.log('虚拟人物已保存:', avatarData)
      
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (error) {
      console.error('保存失败:', error)
      let errorMsg = '保存失败'
      
      // 提供更详细的错误信息
      if (error.errMsg) {
        if (error.errMsg.includes('fail')) {
          errorMsg = '网络连接失败，请检查网络或API配置'
        } else if (error.errMsg.includes('timeout')) {
          errorMsg = '请求超时，请稍后重试'
        }
      } else if (error.statusCode) {
        errorMsg = `服务器错误 (${error.statusCode})`
      }
      
      wx.showModal({
        title: '保存失败',
        content: errorMsg + '\n\n数据已保存到本地，但未同步到服务器',
        showCancel: false
      })
      
      // 即使API失败，也保存到本地
      try {
        const avatarData = {
          ...this.data.avatar,
          id: this.data.avatar.id || 'local-' + Date.now(),
          updatedAt: new Date().toISOString()
        }
        wx.setStorageSync('virtualAvatar', avatarData)
        getApp().globalData.virtualAvatar = avatarData
        console.log('虚拟人物已保存到本地:', avatarData)
      } catch (storageError) {
        console.error('本地存储也失败:', storageError)
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  // 验证数据
  validateData() {
    const { height, weight, bust, waist, hips } = this.data.avatar
    
    if (height < 100 || height > 250) {
      wx.showToast({
        title: '请输入正确的身高(100-250cm)',
        icon: 'none'
      })
      return false
    }
    
    if (weight < 30 || weight > 200) {
      wx.showToast({
        title: '请输入正确的体重(30-200kg)',
        icon: 'none'
      })
      return false
    }
    
    return true
  },

  // 查看3D效果
  onView3D() {
    // 先保存当前数据
    const avatarData = {
      ...this.data.avatar,
      id: this.data.avatar.id || 'local-' + Date.now(),
      updatedAt: new Date().toISOString()
    }
    wx.setStorageSync('virtualAvatar', avatarData)
    getApp().globalData.virtualAvatar = avatarData
    
    wx.navigateTo({
      url: '/pages/virtual-avatar/3d-view/3d-view'
    })
  }
})

