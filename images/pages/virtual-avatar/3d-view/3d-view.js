// pages/virtual-avatar/3d-view/3d-view.js
Page({
  data: {
    avatar: null,
    rotationX: 0,
    rotationY: 0,
    isDragging: false,
    lastTouchX: 0,
    lastTouchY: 0
  },

  onLoad() {
    this.loadAvatar()
    this.initCanvas()
  },

  // 加载虚拟人物数据
  loadAvatar() {
    const avatar = wx.getStorageSync('virtualAvatar') || getApp().globalData.virtualAvatar
    if (avatar) {
      this.setData({ avatar })
    } else {
      wx.showToast({
        title: '请先设置虚拟人物',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  // 初始化Canvas
  initCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#avatar-canvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getSystemInfoSync().pixelRatio
        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)
        
        this.canvas = canvas
        this.ctx = ctx
        this.canvasWidth = res[0].width
        this.canvasHeight = res[0].height
        
        this.drawAvatar()
      })
  },

  // 绘制3D虚拟人物
  drawAvatar() {
    if (!this.ctx || !this.data.avatar) return
    
    const { rotationX, rotationY } = this.data
    const ctx = this.ctx
    const width = this.canvasWidth
    const height = this.canvasHeight
    
    // 清空画布
    ctx.clearRect(0, 0, width, height)
    
    // 设置背景
    ctx.fillStyle = '#f5f5f5'
    ctx.fillRect(0, 0, width, height)
    
    // 绘制3D人物（简化版，使用2D绘制模拟3D效果）
    ctx.save()
    ctx.translate(width / 2, height / 2)
    
    // 根据旋转角度调整绘制
    const scale = 0.8
    const headSize = 80 * scale
    const bodyWidth = 120 * scale
    const bodyHeight = 200 * scale
    
    // 绘制身体（使用渐变模拟3D）
    const bodyGradient = ctx.createLinearGradient(
      -bodyWidth / 2, -bodyHeight / 2,
      bodyWidth / 2, bodyHeight / 2
    )
    bodyGradient.addColorStop(0, '#e0e0e0')
    bodyGradient.addColorStop(0.5, '#ffffff')
    bodyGradient.addColorStop(1, '#d0d0d0')
    
    ctx.fillStyle = bodyGradient
    // 绘制圆角矩形
    this.drawRoundedRect(ctx, -bodyWidth / 2, -bodyHeight / 2 + headSize, bodyWidth, bodyHeight, 20)
    ctx.fill()
    
    // 绘制头部
    const headGradient = ctx.createRadialGradient(0, -bodyHeight / 2 + headSize, 0, 0, -bodyHeight / 2 + headSize, headSize)
    headGradient.addColorStop(0, '#fff5e6')
    headGradient.addColorStop(1, '#ffe0b2')
    
    ctx.fillStyle = headGradient
    ctx.beginPath()
    ctx.arc(0, -bodyHeight / 2 + headSize, headSize, 0, Math.PI * 2)
    ctx.fill()
    
    // 绘制眼睛
    ctx.fillStyle = '#333'
    ctx.beginPath()
    ctx.arc(-headSize * 0.2, -bodyHeight / 2 + headSize - headSize * 0.1, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(headSize * 0.2, -bodyHeight / 2 + headSize - headSize * 0.1, 5, 0, Math.PI * 2)
    ctx.fill()
    
    // 绘制嘴巴
    ctx.strokeStyle = '#333'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, -bodyHeight / 2 + headSize + headSize * 0.2, 8, 0, Math.PI)
    ctx.stroke()
    
    // 绘制手臂
    ctx.fillStyle = bodyGradient
    // 左臂
    ctx.fillRect(-bodyWidth / 2 - 30, -bodyHeight / 2 + headSize + 40, 30, 100)
    // 右臂
    ctx.fillRect(bodyWidth / 2, -bodyHeight / 2 + headSize + 40, 30, 100)
    
    // 绘制腿部
    const legWidth = 40 * scale
    const legHeight = 120 * scale
    // 左腿
    ctx.fillRect(-bodyWidth / 4 - legWidth / 2, bodyHeight / 2 + headSize, legWidth, legHeight)
    // 右腿
    ctx.fillRect(bodyWidth / 4 - legWidth / 2, bodyHeight / 2 + headSize, legWidth, legHeight)
    
    ctx.restore()
    
    // 绘制旋转提示
    ctx.fillStyle = '#999'
    ctx.font = '24rpx Arial'
    ctx.textAlign = 'center'
    ctx.fillText('拖动旋转查看', width / 2, height - 30)
  },

  // 触摸开始
  onTouchStart(e) {
    this.setData({
      isDragging: true,
      lastTouchX: e.touches[0].clientX,
      lastTouchY: e.touches[0].clientY
    })
  },

  // 触摸移动
  onTouchMove(e) {
    if (!this.data.isDragging) return
    
    const deltaX = e.touches[0].clientX - this.data.lastTouchX
    const deltaY = e.touches[0].clientY - this.data.lastTouchY
    
    let rotationY = this.data.rotationY + deltaX * 0.5
    let rotationX = this.data.rotationX - deltaY * 0.5
    
    // 限制X轴旋转角度
    rotationX = Math.max(-60, Math.min(60, rotationX))
    
    this.setData({
      rotationY: rotationY,
      rotationX: rotationX,
      lastTouchX: e.touches[0].clientX,
      lastTouchY: e.touches[0].clientY
    })
    
    this.drawAvatar()
  },

  // 触摸结束
  onTouchEnd() {
    this.setData({
      isDragging: false
    })
  },

  // 重置视角
  onReset() {
    this.setData({
      rotationX: 0,
      rotationY: 0
    })
    this.drawAvatar()
  },

  // 绘制圆角矩形
  drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
  }
})

