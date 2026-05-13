// pages/profile/profile.js
Page({
  data: {
    userInfo: null,
    loading: false,
    menuItems: [
      { icon: '👤', text: '虚拟人物', url: '/pages/virtual-avatar/virtual-avatar' },
      { icon: '👔', text: '我的风格', url: '/pages/style/style' },
      { icon: '❤️', text: '我的收藏', url: '' },
      { icon: '📦', text: '我的订单', url: '' },
      { icon: '⚙️', text: '设置', url: '/pages/settings/settings' }
    ]
  },

  onLoad() {
    this.loadUserInfo()
  },

  onShow() {
    this.loadUserInfo()
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo') || getApp().globalData.userInfo
    if (userInfo) {
      this.setData({ userInfo })
    }
    this.fetchUserProfile()
  },

  // 同步云端最新数据
  fetchUserProfile() {
    if (!wx.cloud) return
    wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'getUserProfile'
      },
      success: (res) => {
        if (res.result.code === 0) {
          const { userInfo } = res.result.data
          if (userInfo) {
            this.setData({ userInfo })
            wx.setStorageSync('userInfo', userInfo)
            getApp().globalData.userInfo = userInfo
          }
        }
      },
      fail: (error) => {
        console.error('获取用户资料失败:', error)
      }
    })
  },

  // 修改头像
  onChangeAvatar() {
    if (this.data.loading) return
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0]
        this.uploadAvatar(tempFilePath)
      }
    })
  },

  // 上传头像到云存储
  uploadAvatar(tempFilePath) {
    this.setData({ loading: true })
    const fileExtension = tempFilePath.split('.').pop()
    const fileName = `user-avatars/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExtension}`

    wx.cloud.uploadFile({
      cloudPath: fileName,
      filePath: tempFilePath,
      success: (uploadRes) => {
        const fileID = uploadRes.fileID
        wx.cloud.getTempFileURL({
          fileList: [fileID],
          success: (tempRes) => {
            const tempUrl = tempRes.fileList?.[0]?.tempFileURL || fileID
            this.updateUserAvatar(tempUrl, fileName)
          },
          fail: (err) => {
            console.error('获取临时链接失败:', err)
            this.updateUserAvatar(fileID, fileName)
          }
        })
      },
      fail: (error) => {
        console.error('上传头像失败:', error)
        this.setData({ loading: false })
        wx.showToast({
          title: '上传失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  // 更新头像信息
  updateUserAvatar(avatarUrl, cloudPath) {
    wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateAvatar',
        avatarUrl,
        cloudPath
      },
      success: (res) => {
        this.setData({ loading: false })
        if (res.result.code === 0) {
          const userInfo = this.data.userInfo || {}
          userInfo.avatarUrl = avatarUrl
          this.setData({ userInfo })
          wx.setStorageSync('userInfo', userInfo)
          getApp().globalData.userInfo = userInfo
          wx.showToast({
            title: '头像已更新',
            icon: 'success'
          })
        } else {
          wx.showToast({
            title: res.result.message || '更新失败',
            icon: 'none'
          })
        }
      },
      fail: (error) => {
        this.setData({ loading: false })
        console.error('更新头像失败:', error)
        wx.showToast({
          title: '更新失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  // 修改昵称
  onChangeNickname() {
    const currentNickname = this.data.userInfo?.nickName || ''
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入昵称',
      content: currentNickname,
      success: (res) => {
        if (res.confirm && res.content && res.content.trim()) {
          this.updateNickname(res.content.trim())
        }
      }
    })
  },

  // 调用云函数更新昵称
  updateNickname(nickName) {
    this.setData({ loading: true })
    wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateNickname',
        nickName
      },
      success: (res) => {
        this.setData({ loading: false })
        if (res.result.code === 0) {
          const userInfo = this.data.userInfo || {}
          userInfo.nickName = nickName
          this.setData({ userInfo })
          wx.setStorageSync('userInfo', userInfo)
          getApp().globalData.userInfo = userInfo
          wx.showToast({
            title: '昵称已更新',
            icon: 'success'
          })
        } else {
          wx.showToast({
            title: res.result.message || '更新失败',
            icon: 'none'
          })
        }
      },
      fail: (error) => {
        this.setData({ loading: false })
        console.error('更新昵称失败:', error)
        wx.showToast({
          title: '更新失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  // 跳转到编辑资料页面
  onEditProfile() {
    wx.navigateTo({
      url: '/pages/profile/edit/edit'
    })
  },

  // 菜单点击
  onMenuClick(e) {
    const { url, index } = e.currentTarget.dataset
    if (url) {
      wx.navigateTo({ url })
    } else {
      // 如果url为空，显示提示
      const menuItem = this.data.menuItems[index]
      if (menuItem) {
        wx.showToast({
          title: `${menuItem.text}功能开发中`,
          icon: 'none'
        })
      }
    }
  }
})

