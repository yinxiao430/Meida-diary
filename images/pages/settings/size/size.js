// pages/settings/size/size.js
Page({
  data: {
    sizeInfo: {
      top: 'M',
      bottom: 'M',
      shoes: '39',
      dress: 'M'
    },
    topSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    bottomSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    dressSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    shoeSizes: ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45']
  },

  onLoad() {
    const sizeInfo = wx.getStorageSync('sizeInfo')
    if (sizeInfo) {
      this.setData({ sizeInfo })
    }
  },

  // 选择上装尺码
  onSelectTopSize(e) {
    const size = e.currentTarget.dataset.size
    this.setData({
      'sizeInfo.top': size
    })
    this.saveSizeInfo()
  },

  // 选择下装尺码
  onSelectBottomSize(e) {
    const size = e.currentTarget.dataset.size
    this.setData({
      'sizeInfo.bottom': size
    })
    this.saveSizeInfo()
  },

  // 选择鞋码
  onSelectShoeSize(e) {
    const size = e.currentTarget.dataset.size
    this.setData({
      'sizeInfo.shoes': size
    })
    this.saveSizeInfo()
  },

  // 选择连衣裙尺码
  onSelectDressSize(e) {
    const size = e.currentTarget.dataset.size
    this.setData({
      'sizeInfo.dress': size
    })
    this.saveSizeInfo()
  },

  // 保存尺码信息
  saveSizeInfo() {
    wx.setStorageSync('sizeInfo', this.data.sizeInfo)
    wx.showToast({
      title: '保存成功',
      icon: 'success',
      duration: 1000
    })
  }
})

