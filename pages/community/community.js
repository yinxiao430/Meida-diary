// pages/community/community.js
const { getCommunityPosts } = require('../../utils/api.js')

Page({
  data: {
    posts: [],
    loading: false,
    page: 1,
    hasMore: true
  },

  onLoad() {
    this.loadPosts()
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMore()
    }
  },

  // 加载帖子
  async loadPosts() {
    this.setData({ loading: true })
    try {
      const result = await getCommunityPosts(1, 10)
      this.setData({
        posts: result.list || [],
        hasMore: result.hasMore || false,
        page: 1
      })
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

  // 加载更多
  async loadMore() {
    this.setData({ loading: true })
    try {
      const nextPage = this.data.page + 1
      const result = await getCommunityPosts(nextPage, 10)
      this.setData({
        posts: [...this.data.posts, ...(result.list || [])],
        hasMore: result.hasMore || false,
        page: nextPage
      })
    } catch (error) {
      console.error('加载失败:', error)
    } finally {
      this.setData({ loading: false })
    }
  },

  // 前往上传
  onUpload() {
    wx.navigateTo({
      url: '/pages/community/upload/upload'
    })
  },

  // 查看详情
  onViewDetail(e) {
    const { id } = e.currentTarget.dataset
    // 可以跳转到详情页
    console.log('查看详情:', id)
  }
})

