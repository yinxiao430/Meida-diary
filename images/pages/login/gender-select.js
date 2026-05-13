// pages/login/gender-select.js
Page({
  data: {
    userInfo: null,
    selectedGender: null,
    loading: false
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
      // 从云端获取最新用户信息
      this.syncUserInfo()
    }
  },

  // 同步用户信息
  syncUserInfo() {
    wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'getUserProfile'
      },
      success: (res) => {
        if (res.result.code === 0) {
          const { userInfo } = res.result.data
          this.setData({ userInfo })
          
          // 更新本地存储
          wx.setStorageSync('userInfo', userInfo)
          getApp().globalData.userInfo = userInfo
        }
      },
      fail: (error) => {
        console.error('同步用户信息失败:', error)
      }
    })
  },

  // 选择性别
  onSelectGender(e) {
    const gender = e.currentTarget.dataset.gender
    this.setData({ selectedGender: gender })
  },

  // 确认并进入
  onConfirm() {
    if (!this.data.selectedGender) {
      wx.showToast({
        title: '请选择性别',
        icon: 'none'
      })
      return
    }

    this.setData({ loading: true })

    // 更新用户档案信息到云函数
    wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateProfile',
        profile: {
          gender: this.data.selectedGender
        }
      },
      success: (res) => {
        if (res.result.code === 0) {
          // 保存性别到本地
          wx.setStorageSync('userGender', this.data.selectedGender)
          getApp().globalData.userGender = this.data.selectedGender

          // 如果虚拟人物存在，同步更新
          const avatar = wx.getStorageSync('virtualAvatar')
          if (avatar) {
            avatar.gender = this.data.selectedGender
            wx.setStorageSync('virtualAvatar', avatar)
            getApp().globalData.virtualAvatar = avatar
          }

          this.setData({ loading: false })
          wx.showToast({
            title: '设置成功',
            icon: 'success'
          })

          // 跳转到首页
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/index/index'
            })
          }, 1500)
        } else {
          this.setData({ loading: false })
          wx.showToast({
            title: res.result.message || '设置失败',
            icon: 'error'
          })
        }
      },
      fail: (error) => {
        this.setData({ loading: false })
        console.error('更新性别失败:', error)
        wx.showToast({
          title: '网络错误，请重试',
          icon: 'error'
        })
      }
    })
  },

  // 修改头像
  onChangeAvatar() {
    const that = this
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempFilePath = res.tempFilePaths[0]
        that.uploadAvatar(tempFilePath)
      }
    })
  },

  // 上传头像到云存储
  uploadAvatar(tempFilePath) {
    const that = this
    this.setData({ loading: true })

    // 生成云存储路径
    const fileExtension = tempFilePath.split('.').pop()
    const fileName = `user-avatars/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExtension}`

    wx.cloud.uploadFile({
      cloudPath: fileName,
      filePath: tempFilePath,
      success: (uploadRes) => {
        const fileID = uploadRes.fileID
        
        // 获取文件临时链接
        wx.cloud.getTempFileURL({
          fileList: [fileID],
          success: (tempFileRes) => {
            if (tempFileRes.fileList && tempFileRes.fileList.length > 0) {
              const tempFileURL = tempFileRes.fileList[0].tempFileURL
              
              // 更新用户头像
              that.updateUserAvatar(tempFileURL, fileName, fileID)
            }
          },
          fail: (error) => {
            console.error('获取临时链接失败:', error)
            that.updateUserAvatar(fileID, fileName, fileID)
          }
        })
      },
      fail: (error) => {
        console.error('上传头像失败:', error)
        that.setData({ loading: false })
        wx.showToast({
          title: '上传失败，请重试',
          icon: 'error'
        })
      }
    })
  },

  // 更新用户头像到数据库
  updateUserAvatar(avatarUrl, cloudPath, fileID) {
    const that = this
    
    wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateAvatar',
        avatarUrl: avatarUrl,
        cloudPath: cloudPath
      },
      success: (res) => {
        that.setData({ loading: false })
        
        if (res.result.code === 0) {
          // 更新本地数据
          const userInfo = that.data.userInfo || {}
          userInfo.avatarUrl = avatarUrl
          that.setData({ userInfo })
          
          // 更新本地存储
          wx.setStorageSync('userInfo', userInfo)
          getApp().globalData.userInfo = userInfo
          
          wx.showToast({
            title: '头像已更新',
            icon: 'success'
          })
        } else {
          wx.showToast({
            title: res.result.message || '更新失败',
            icon: 'error'
          })
        }
      },
      fail: (error) => {
        that.setData({ loading: false })
        console.error('更新头像失败:', error)
        wx.showToast({
          title: '更新失败，请重试',
          icon: 'error'
        })
      }
    })
  },

  // 修改昵称
  onChangeNickname() {
    const that = this
    const currentNickname = this.data.userInfo?.nickName || ''
    
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入昵称',
      content: currentNickname,
      success(res) {
        if (res.confirm && res.content && res.content.trim()) {
          that.updateNickname(res.content.trim())
        }
      }
    })
  },

  // 更新昵称到数据库
  updateNickname(nickName) {
    const that = this
    this.setData({ loading: true })

    wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateNickname',
        nickName: nickName
      },
      success: (res) => {
        that.setData({ loading: false })
        
        if (res.result.code === 0) {
          // 更新本地数据
          const userInfo = that.data.userInfo || {}
          userInfo.nickName = nickName
          that.setData({ userInfo })
          
          // 更新本地存储
          wx.setStorageSync('userInfo', userInfo)
          getApp().globalData.userInfo = userInfo
          
          wx.showToast({
            title: '昵称已更新',
            icon: 'success'
          })
        } else {
          wx.showToast({
            title: res.result.message || '更新失败',
            icon: 'error'
          })
        }
      },
      fail: (error) => {
        that.setData({ loading: false })
        console.error('更新昵称失败:', error)
        wx.showToast({
          title: '更新失败，请重试',
          icon: 'error'
        })
      }
    })
  }
})