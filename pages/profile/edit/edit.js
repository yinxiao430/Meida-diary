Page({
  data: {
    loading: false,
    userInfo: {
      nickName: '',
      avatarUrl: ''
    },
    profile: {
      gender: '',
      phone: '',
      birthday: '',
      height: '',
      weight: ''
    },
    genderOptions: [
      { label: '女', value: 'female' },
      { label: '男', value: 'male' }
    ],
    genderIndex: 0,
    genderText: ''
  },

  onLoad() {
    this.loadUserProfile()
  },

  // 加载云端用户资料
  loadUserProfile() {
    wx.showLoading({ title: '加载中', mask: true })
    wx.cloud.callFunction({
      name: 'user-edit',
      data: { action: 'getUserProfile' }
    }).then((res) => {
      wx.hideLoading()
      if (res.result.code === 0) {
        const { userInfo = {}, profile = {} } = res.result.data || {}
        const genderIndex = this.getGenderIndex(profile.gender)
        this.setData({
          userInfo: {
            nickName: userInfo.nickName || '',
            avatarUrl: userInfo.avatarUrl || ''
          },
          profile: {
            gender: profile.gender || '',
            phone: profile.phone || '',
            birthday: profile.birthday || '',
            height: profile.height || '',
            weight: profile.weight || ''
          },
          genderIndex,
          genderText: this.getGenderText(profile.gender)
        })
      } else {
        wx.showToast({ title: res.result.message || '加载失败', icon: 'none' })
      }
    }).catch((error) => {
      wx.hideLoading()
      console.error('加载用户资料失败:', error)
      wx.showToast({ title: '加载失败', icon: 'none' })
    })
  },

  getGenderIndex(gender) {
    const idx = this.data.genderOptions.findIndex(item => item.value === gender)
    return idx >= 0 ? idx : 0
  },

  getGenderText(gender) {
    const match = this.data.genderOptions.find(item => item.value === gender)
    return match ? match.label : ''
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    if (!field) return
    this.setData({
      [field]: e.detail.value
    })
  },

  onGenderChange(e) {
    const index = Number(e.detail.value)
    const gender = this.data.genderOptions[index]?.value || ''
    this.setData({
      genderIndex: index,
      genderText: this.data.genderOptions[index]?.label || '',
      'profile.gender': gender
    })
  },

  onDateChange(e) {
    this.setData({
      'profile.birthday': e.detail.value
    })
  },

  onChooseAvatar() {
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

  uploadAvatar(tempFilePath) {
    this.setData({ loading: true })
    const ext = tempFilePath.split('.').pop()
    const fileName = `user-avatars/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${ext}`
    wx.cloud.uploadFile({
      cloudPath: fileName,
      filePath: tempFilePath
    }).then((uploadRes) => {
      const fileID = uploadRes.fileID
      return wx.cloud.getTempFileURL({
        fileList: [fileID]
      }).then((tempRes) => {
        const tempUrl = tempRes.fileList?.[0]?.tempFileURL || fileID
        return this.updateAvatar(tempUrl, fileName)
      }).catch(() => this.updateAvatar(fileID, fileName))
    }).catch((error) => {
      console.error('上传头像失败:', error)
      this.setData({ loading: false })
      wx.showToast({ title: '上传失败，请重试', icon: 'none' })
    })
  },

  updateAvatar(avatarUrl, cloudPath) {
    return wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateAvatar',
        avatarUrl,
        cloudPath
      }
    }).then((res) => {
      this.setData({ loading: false })
      if (res.result.code === 0) {
        this.setData({
          'userInfo.avatarUrl': avatarUrl
        })
        wx.showToast({ title: '头像已更新', icon: 'success' })
        const localInfo = wx.getStorageSync('userInfo') || {}
        localInfo.avatarUrl = avatarUrl
        wx.setStorageSync('userInfo', localInfo)
        getApp().globalData.userInfo = localInfo
      } else {
        wx.showToast({ title: res.result.message || '更新失败', icon: 'none' })
      }
    }).catch((error) => {
      this.setData({ loading: false })
      console.error('更新头像失败:', error)
      wx.showToast({ title: '更新失败，请重试', icon: 'none' })
    })
  },

  onSubmit() {
    if (!this.data.userInfo.nickName) {
      wx.showToast({ title: '请填写昵称', icon: 'none' })
      return
    }

    this.setData({ loading: true })
    const updateUserInfo = wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateUserInfo',
        userInfo: this.data.userInfo
      }
    })

    const updateProfile = wx.cloud.callFunction({
      name: 'user-edit',
      data: {
        action: 'updateProfile',
        profile: this.data.profile
      }
    })

    Promise.all([updateUserInfo, updateProfile])
      .then(([userInfoRes, profileRes]) => {
        this.setData({ loading: false })
        if (userInfoRes.result.code === 0 && profileRes.result.code === 0) {
          wx.setStorageSync('userInfo', this.data.userInfo)
          getApp().globalData.userInfo = this.data.userInfo
          wx.showToast({ title: '保存成功', icon: 'success' })
          setTimeout(() => {
            wx.navigateBack({ delta: 1 })
          }, 1200)
        } else {
          wx.showToast({ title: '保存失败，请重试', icon: 'none' })
        }
      })
      .catch((error) => {
        this.setData({ loading: false })
        console.error('保存用户资料失败:', error)
        wx.showToast({ title: '保存失败，请重试', icon: 'none' })
      })
  }
})

