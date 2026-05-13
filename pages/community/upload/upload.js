// pages/community/upload/upload.js
const { createCommunityPost } = require('../../../utils/api.js')

Page({
  data: {
    type: 'outfit', // 'outfit' 或 'oldClothes'
    images: [],
    content: '',
    tags: [],
    price: '',
    size: '',
    condition: '全新',
    loading: false,
    sceneOptions: ['日常', '工作', '约会', '运动', '聚会', '旅行'],
    seasonOptions: ['春', '夏', '秋', '冬'],
    sceneIndex: 0,
    seasonIndex: 0
  },

  onLoad(options) {
    if (options.type) {
      this.setData({ type: options.type })
    }
  },

  // 选择图片
  onChooseImage() {
    const that = this
    wx.chooseImage({
      count: 9 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        that.setData({
          images: [...that.data.images, ...res.tempFilePaths]
        })
      }
    })
  },

  // 删除图片
  onDeleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = this.data.images
    images.splice(index, 1)
    this.setData({ images })
  },

  // 预览图片
  onPreviewImage(e) {
    const current = e.currentTarget.dataset.src
    wx.previewImage({
      current,
      urls: this.data.images
    })
  },

  // 输入内容
  onContentInput(e) {
    this.setData({ content: e.detail.value })
  },

  // 输入价格
  onPriceInput(e) {
    this.setData({ price: e.detail.value })
  },

  // 输入尺码
  onSizeInput(e) {
    this.setData({ size: e.detail.value })
  },

  // 选择成色
  onConditionChange(e) {
    this.setData({ condition: e.detail.value })
  },

  // 选择场景
  onSceneChange(e) {
    this.setData({ sceneIndex: Number(e.detail.value) })
  },

  // 选择季节
  onSeasonChange(e) {
    this.setData({ seasonIndex: Number(e.detail.value) })
  },

  // 上传图片到云存储
  async uploadImagesToCloud() {
    if (!wx.cloud) {
      throw new Error('未开启云开发，无法上传图片')
    }

    console.log('[uploadImagesToCloud] 开始上传，图片数量:', this.data.images.length)

    const uploads = this.data.images.map((path, index) => {
      const ext = path.split('.').pop() || 'jpg'
      const cloudPath = `community-media/${Date.now()}_${index}_${Math.random().toString(36).slice(2, 8)}.${ext}`
      console.log(`[uploadImagesToCloud] 上传第 ${index + 1} 张图片:`, { path, cloudPath })
      
      return wx.cloud.uploadFile({
        cloudPath,
        filePath: path
      }).then(res => {
        console.log(`[uploadImagesToCloud] 第 ${index + 1} 张图片上传成功:`, res.fileID)
        return {
          fileID: res.fileID,
          cloudPath
        }
      }).catch(err => {
        console.error(`[uploadImagesToCloud] 第 ${index + 1} 张图片上传失败:`, err)
        throw new Error(`图片上传失败: ${err.message || err.errMsg || '未知错误'}`)
      })
    })

    const results = await Promise.all(uploads)
    console.log('[uploadImagesToCloud] 所有图片上传完成:', results)
    return results
  },

  // 发布
  async onPublish() {
    if (this.data.images.length === 0) {
      wx.showToast({
        title: '请至少上传一张图片',
        icon: 'none'
      })
      return
    }

    if (!this.data.content.trim()) {
      wx.showToast({
        title: '请输入描述',
        icon: 'none'
      })
      return
    }

    this.setData({ loading: true })
    try {
      // 上传图片到云存储
      console.log('[onPublish] 开始上传图片...')
      const media = await this.uploadImagesToCloud()
      console.log('[onPublish] 图片上传完成，media:', media)
      
      const payload = {
        content: this.data.content,
        media,
        tags: this.data.tags,
        scene: this.data.sceneOptions[this.data.sceneIndex],
        season: this.data.seasonOptions[this.data.seasonIndex],
        type: this.data.type,
        extra: {}
      }

      if (this.data.type === 'oldClothes') {
        payload.extra = {
          price: this.data.price,
          size: this.data.size,
          condition: this.data.condition
        }
      }

      console.log('[onPublish] 准备发布，payload:', payload)
      const result = await createCommunityPost(payload)
      console.log('[onPublish] 发布成功，result:', result)

      wx.showToast({
        title: '发布成功',
        icon: 'success'
      })
      
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (error) {
      console.error('[onPublish] 发布失败:', error)
      console.error('[onPublish] 错误详情:', {
        message: error.message,
        errMsg: error.errMsg,
        stack: error.stack
      })
      
      let errorMsg = '发布失败'
      if (error.message) {
        errorMsg = error.message
      } else if (error.errMsg) {
        errorMsg = error.errMsg
      }
      
      wx.showModal({
        title: '发布失败',
        content: errorMsg,
        showCancel: false,
        confirmText: '知道了'
      })
    } finally {
      this.setData({ loading: false })
    }
  }
})

