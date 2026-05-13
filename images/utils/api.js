// utils/api.js - API工具类
/*const app = getApp()

/ 获取天气信息
function getWeather(location) {
  return app.request({
    url: '/weather',
    method: 'GET',
    data: { location }
  })
}

// 获取穿搭推荐
function getOutfitRecommendation(params) {
  
 // return app.request({
   // url: '/outfit/recommend',
    //method: 'POST',
    //data: params
 // })
if(wx.cloud){
  return wx.cloud.callFunction({
    name: 'goodsRecommend',
    data:params
  }).then(res => {
    if(res && res.result){
      if(res.result.success){
        return res.result.data || []
      }
      throw new Error (res.result.error || '获取推荐失败')
    }
    return []
  })
}
}

// 获取风格推荐
function getStyleRecommendation(styleType) {
  return app.request({
    url: '/style/recommend',
    method: 'POST',
    data: { styleType }
  })
}

// 分析用户风格
function analyzeUserStyle(images) {
  return app.request({
    url: '/style/analyze',
    method: 'POST',
    data: { images }
  })
}

// 保存虚拟人物
function saveVirtualAvatar(avatarData) {
  return app.request({
    url: '/avatar/save',
    method: 'POST',
    data: avatarData
  })
}

// 获取虚拟人物
function getVirtualAvatar() {
  return app.request({
    url: '/avatar/get',
    method: 'GET'
  })
}

// AR试衣
function tryOnClothes(clothesId, avatarId) {
  return app.request({
    url: '/ar/tryon',
    method: 'POST',
    data: { clothesId, avatarId }
  })
}

// 上传穿搭
function uploadOutfit(data) {
  return app.request({
    url: '/community/upload',
    method: 'POST',
    data
  })
}

// 上传旧衣物
function uploadOldClothes(data) {
  return app.request({
    url: '/community/old-clothes',
    method: 'POST',
    data
  })
}

// 获取社区动态
function getCommunityPosts(page = 1, limit = 10) {
  return app.request({
    url: '/community/posts',
    method: 'GET',
    data: { page, limit }
  })
}

// 获取商品详情
function getProductDetail(productId) {
  return app.request({
    url: `/product/${productId}`,
    method: 'GET'
  })
}

// 搜索商品
function searchProducts(keyword, filters = {}) {
  return app.request({
    url: '/product/search',
    method: 'POST',
    data: { keyword, ...filters }
  })
}

module.exports = {
  getWeather,
  getOutfitRecommendation,
  getStyleRecommendation,
  analyzeUserStyle,
  saveVirtualAvatar,
  getVirtualAvatar,
  tryOnClothes,
  uploadOutfit,
  uploadOldClothes,
  getCommunityPosts,
  getProductDetail,
  searchProducts
}*/
const app = getApp()

function ensureAppRequest() {
  if (!app || !app.request) {
    throw new Error('App request 未初始化')
  }
}

function callCommunity(action, data = {}) {
  if (!wx.cloud) {
    return Promise.reject(new Error('未开启云开发，无法调用社区接口'))
  }
  return wx.cloud.callFunction({
    name: 'community',
    data: {
      action,
      ...data
    }
  }).then(res => {
    if (res && res.result) {
      if (res.result.success) {
        return res.result.data
      }
      throw new Error(res.result.message || '社区接口异常')
    }
    throw new Error('社区接口无响应')
  })
}

function callGoodsRecommend(params) {
  if (wx.cloud) {
    return wx.cloud.callFunction({
      name: 'goodsRecommend',
      data: params
    }).then(res => {
      if (res && res.result) {
        if (res.result.success) {
          return res.result.data || []
        }
        throw new Error(res.result.error || '获取推荐失败')
      }
      return []
    })
  }
  ensureAppRequest()
  return app.request({
    url: '/outfit/recommend',
    method: 'POST',
    data: params
  })
}

function getWeather(location) {
  ensureAppRequest()
  return app.request({
    url: '/weather',
    method: 'GET',
    data: { location }
  })
}

function getOutfitRecommendation(params) {
  return callGoodsRecommend(params)
}

function getStyleRecommendation(styleType) {
  ensureAppRequest()
  return app.request({
    url: '/style/recommend',
    method: 'POST',
    data: { styleType }
  })
}

function analyzeUserStyle(images) {
  ensureAppRequest()
  return app.request({
    url: '/style/analyze',
    method: 'POST',
    data: { images }
  })
}

function saveVirtualAvatar(avatarData) {
  ensureAppRequest()
  return app.request({
    url: '/avatar/save',
    method: 'POST',
    data: avatarData
  })
}

function getVirtualAvatar() {
  ensureAppRequest()
  return app.request({
    url: '/avatar/get',
    method: 'GET'
  })
}

function tryOnClothes(clothesId, avatarId) {
  ensureAppRequest()
  return app.request({
    url: '/ar/tryon',
    method: 'POST',
    data: { clothesId, avatarId }
  })
}

function uploadOutfit(data) {
  ensureAppRequest()
  return app.request({
    url: '/community/upload',
    method: 'POST',
    data
  })
}

function uploadOldClothes(data) {
  ensureAppRequest()
  return app.request({
    url: '/community/old-clothes',
    method: 'POST',
    data
  })
}

function getCommunityPosts(params = {}) {
  if (typeof params === 'number') {
    return callCommunity('list', {
      page: params,
      pageSize: arguments[1] || 10
    })
  }
  return callCommunity('list', params)
}

function createCommunityPost(data) {
  return callCommunity('create', data)
}

function likeCommunityPost(postId, action = 'toggle') {
  return callCommunity('like', { postId, action })
}

function addCommunityComment(data) {
  return callCommunity('comment', data)
}

function getMyCommunityPosts(params = {}) {
  return callCommunity('myPosts', params)
}

function deleteCommunityPost(postId) {
  return callCommunity('delete', { postId })
}

function getProductDetail(productId) {
  ensureAppRequest()
  return app.request({
    url: `/product/${productId}`,
    method: 'GET'
  })
}

function searchProducts(keyword, filters = {}) {
  ensureAppRequest()
  return app.request({
    url: '/product/search',
    method: 'POST',
    data: { keyword, ...filters }
  })
}

module.exports = {
  getWeather,
  getOutfitRecommendation,
  getStyleRecommendation,
  analyzeUserStyle,
  saveVirtualAvatar,
  getVirtualAvatar,
  tryOnClothes,
  uploadOutfit,
  uploadOldClothes,
  getCommunityPosts,
  createCommunityPost,
  likeCommunityPost,
  addCommunityComment,
  getMyCommunityPosts,
  deleteCommunityPost,
  getProductDetail,
  searchProducts
}

