// pages/style/style.js
const { analyzeUserStyle, getStyleRecommendation } = require('../../utils/api.js')

Page({
  data: {
    currentStep: 0, // 0: 选择方式, 1: 上传照片, 2: 选择风格, 3: 结果
    analysisMethod: null, // 'photo' 或 'questionnaire'
    uploadedImages: [],
    selectedStyles: [],
    styleOptions: [
      { id: 'casual', name: '休闲', icon: '👕' },
      { id: 'formal', name: '正式', icon: '👔' },
      { id: 'sporty', name: '运动', icon: '🏃' },
      { id: 'vintage', name: '复古', icon: '📻' },
      { id: 'minimalist', name: '极简', icon: '⚪' },
      { id: 'street', name: '街头', icon: '🛹' },
      { id: 'elegant', name: '优雅', icon: '👗' },
      { id: 'bohemian', name: '波西米亚', icon: '🌺' }
    ],
    analysisResult: null,
    recommendations: []
  },

  onLoad() {
    // 检查是否已有风格偏好
    const userStyle = wx.getStorageSync('userStyle')
    if (userStyle) {
      this.setData({
        currentStep: 3,
        analysisResult: userStyle
      })
      this.loadStyleRecommendations(userStyle.styleType)
    }
  },

  // 选择分析方式
  onSelectMethod(e) {
    const method = e.currentTarget.dataset.method
    this.setData({
      analysisMethod: method,
      currentStep: method === 'photo' ? 1 : 2
    })
  },

  // 上传照片
  onUploadPhoto() {
    const that = this
    const remainingCount = 5 - this.data.uploadedImages.length
    
    wx.chooseImage({
      count: remainingCount,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        // 先显示本地图片
        const newImages = [...that.data.uploadedImages, ...res.tempFilePaths]
        that.setData({
          uploadedImages: newImages
        })
        
        // 逐个上传图片到云存储
        that.uploadImagesToCloud(res.tempFilePaths)
      }
    })
  },

  // 上传图片到云存储
  async uploadImagesToCloud(tempFilePaths) {
    wx.showLoading({ title: '上传中...' })
    
    try {
      const currentImages = [...this.data.uploadedImages]
      const startIndex = currentImages.length - tempFilePaths.length
      
      const uploadPromises = tempFilePaths.map((tempPath, index) => {
        return this.uploadSingleImage(tempPath, startIndex + index)
      })
      
      const uploadResults = await Promise.all(uploadPromises)
      
      // 更新图片数组为云端URL
      uploadResults.forEach(result => {
        currentImages[result.arrayIndex] = result.cloudURL
      })
      
      this.setData({
        uploadedImages: currentImages
      })
      
      wx.hideLoading()
      wx.showToast({
        title: '上传成功',
        icon: 'success'
      })
      
    } catch (error) {
      console.error('上传失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '上传失败，请重试',
        icon: 'none'
      })
    }
  },

  // 上传单个图片
  uploadSingleImage(tempFilePath, arrayIndex) {
    return new Promise((resolve, reject) => {
      // 生成唯一文件名
      const fileExtension = tempFilePath.split('.').pop()
      const fileName = `user-clothing-style/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExtension}`
      
      wx.cloud.uploadFile({
        cloudPath: fileName,
        filePath: tempFilePath,
        success: (res) => {
          console.log('上传成功:', res.fileID)
          
          // 调用云函数获取临时访问链接
          wx.cloud.callFunction({
            name: 'uploadImage',
            data: {
              fileID: res.fileID
            },
            success: (cloudRes) => {
              if (cloudRes.result && cloudRes.result.success) {
                resolve({
                  arrayIndex: arrayIndex,
                  cloudURL: cloudRes.result.tempFileURL,
                  fileID: res.fileID
                })
              } else {
                reject(new Error('获取图片链接失败'))
              }
            },
            fail: (error) => {
              reject(error)
            }
          })
        },
        fail: (error) => {
          console.error('上传失败:', error)
          reject(error)
        }
      })
    })
  },

  // 分析风格
  async analyzeStyle() {
    if (this.data.uploadedImages.length === 0) {
      wx.showToast({
        title: '请先上传照片',
        icon: 'none'
      })
      return
    }

    wx.showLoading({ title: '分析中...' })
    try {
      // 检查图片是否已上传到云端（包含http或cloud://）
      const cloudImages = this.data.uploadedImages.filter(img => 
        img.includes('http') || img.includes('cloud://')
      )
      
      if (cloudImages.length === 0) {
        wx.hideLoading()
        wx.showToast({
          title: '请等待图片上传完成',
          icon: 'none'
        })
        return
      }

      const result = await analyzeUserStyle(cloudImages)
      this.setData({
        analysisResult: result,
        currentStep: 3
      })
      wx.setStorageSync('userStyle', result)
      this.loadStyleRecommendations(result.styleType)
    } catch (error) {
      console.error('分析失败:', error)
      wx.showToast({
        title: '分析失败，请重试',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
    }
  },

  // 选择风格偏好
  onSelectStyle(e) {
    const styleId = e.currentTarget.dataset.id
    const selectedStyles = [...this.data.selectedStyles]
    const index = selectedStyles.indexOf(styleId)
    
    if (index > -1) {
      selectedStyles.splice(index, 1)
    } else {
      selectedStyles.push(styleId)
    }
    
    this.setData({ selectedStyles })
  },

  // 完成风格选择
  async onCompleteStyleSelection() {
    if (this.data.selectedStyles.length === 0) {
      wx.showToast({
        title: '请至少选择一个风格',
        icon: 'none'
      })
      return
    }

    wx.showLoading({ title: '生成推荐...' })
    try {
      // 使用第一个选择的风格作为主要风格
      const mainStyle = this.data.selectedStyles[0]
      const result = {
        styleType: mainStyle,
        styles: this.data.selectedStyles
      }
      
      this.setData({
        analysisResult: result,
        currentStep: 3
      })
      wx.setStorageSync('userStyle', result)
      this.loadStyleRecommendations(mainStyle)
    } catch (error) {
      console.error('生成推荐失败:', error)
    } finally {
      wx.hideLoading()
    }
  },

  // 加载风格推荐
  async loadStyleRecommendations(styleType) {
    try {
      const recommendations = await getStyleRecommendation(styleType)
      this.setData({ recommendations })
    } catch (error) {
      console.error('加载推荐失败:', error)
    }
  },

  // 查看商品
  onViewProduct(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/product/product?id=${id}`
    })
  },

  // 重新测试
  onRetest() {
    this.setData({
      currentStep: 0,
      analysisMethod: null,
      uploadedImages: [],
      selectedStyles: [],
      analysisResult: null,
      recommendations: []
    })
  }
})

