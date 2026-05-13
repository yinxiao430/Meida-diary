const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

const postsCollection = db.collection('community_posts')
const commentsCollection = db.collection('community_comments')
const usersCollection = db.collection('users')

exports.main = async (event = {}, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const action = event.action || 'list'

  console.log('[community] 收到请求:', { action, openid: openid ? '已登录' : '未登录', hasEvent: !!event })

  try {
    let result
    switch (action) {
      case 'list':
        result = await listPosts(openid, event)
        break
      case 'create':
        result = await createPost(openid, event)
        break
      case 'like':
        result = await likePost(openid, event)
        break
      case 'comment':
        result = await createComment(openid, event)
        break
      case 'myPosts':
        result = await listPosts(openid, { ...event, onlyMine: true })
        break
      case 'delete':
        result = await deletePost(openid, event)
        break
      default:
        result = failure('未知操作')
    }
    console.log('[community] 操作成功:', { action, success: result.success })
    return result
  } catch (error) {
    console.error('[community] 捕获到错误:', error)
    console.error('[community] 错误堆栈:', error.stack)
    return failure(error.message || error.toString() || '服务器错误')
  }
}

function failure(message) {
  return {
    success: false,
    message
  }
}

async function listPosts(openid, params = {}) {
  const {
    page = 1,
    pageSize = 10,
    scene,
    season,
    tag,
    onlyMine = false
  } = params

  const where = {}
  if (scene) where.scene = scene
  if (season) where.season = season
  if (tag) where.tags = _.in([tag])
  if (onlyMine && openid) where.authorOpenId = openid

  const skip = Math.max(page - 1, 0) * pageSize

  const snapshot = await postsCollection
    .where(where)
    .orderBy('createdAt', 'desc')
    .skip(skip)
    .limit(pageSize)
    .get()

  const list = await hydratePosts(snapshot.data, openid)

  return {
    success: true,
    data: {
      list,
      hasMore: snapshot.data.length === pageSize
    }
  }
}

async function createPost(openid, params = {}) {
  if (!openid) {
    return failure('请先登录')
  }

  const {
    content = '',
    media = [],
    tags = [],
    scene = '',
    season = '',
    type = 'post',
    extra = {}
  } = params

  console.log('[createPost] 参数:', { openid, content, mediaCount: media.length, scene, season })

  if (!content.trim() && (!media || media.length === 0)) {
    return failure('请输入内容或上传图片')
  }

  const authorInfo = await getAuthorInfo(openid)
  console.log('[createPost] 用户信息:', authorInfo)

  const normalizedMedia = (media || [])
    .map(item => {
      const normalized = normalizeMedia(item)
      console.log('[createPost] 处理媒体:', { item, normalized })
      return normalized
    })
    .filter(item => !!item.fileID)

  console.log('[createPost] 标准化后的媒体:', normalizedMedia)

  if (normalizedMedia.length === 0 && media.length > 0) {
    console.warn('[createPost] 警告: 有媒体但标准化后为空，原始数据:', media)
  }

  const now = db.serverDate()
  const record = {
    authorOpenId: openid,
    authorInfo,
    content: content.trim(),
    media: normalizedMedia,
    tags: tags || [],
    scene: scene || '',
    season: season || '',
    type: type || 'post',
    extra: extra || {},
    likeUsers: [],
    likesCount: 0,
    commentsCount: 0,
    createdAt: now,
    updatedAt: now
  }

  console.log('[createPost] 准备插入记录:', JSON.stringify(record, null, 2))

  try {
    const res = await postsCollection.add({
      data: record
    })

    console.log('[createPost] 插入成功，ID:', res._id)
    console.log('[createPost] 插入结果:', JSON.stringify(res))

    if (!res || !res._id) {
      throw new Error('数据库插入失败：未返回ID')
    }

    return {
      success: true,
      data: {
        id: res._id
      }
    }
  } catch (dbError) {
    console.error('[createPost] 数据库插入失败:', dbError)
    console.error('[createPost] 错误详情:', {
      message: dbError.message,
      errCode: dbError.errCode,
      errMsg: dbError.errMsg,
      code: dbError.code
    })
    throw new Error(`数据库插入失败: ${dbError.message || dbError.errMsg || '未知错误'}`)
  }
}

async function likePost(openid, params = {}) {
  if (!openid) {
    return failure('请先登录')
  }

  const { postId, action = 'toggle' } = params
  if (!postId) {
    return failure('缺少帖子ID')
  }

  const postRes = await postsCollection.doc(postId).get()
  if (!postRes.data) {
    return failure('帖子不存在或已删除')
  }

  const likeUsers = postRes.data.likeUsers || []
  const liked = likeUsers.includes(openid)
  let targetAction = action

  if (action === 'toggle') {
    targetAction = liked ? 'unlike' : 'like'
  }

  if (targetAction === 'like') {
    if (liked) {
      return {
        success: true,
        data: {
          liked: true,
          likesCount: postRes.data.likesCount
        }
      }
    }

    await postsCollection.doc(postId).update({
      data: {
        likeUsers: _.addToSet(openid),
        likesCount: _.inc(1),
        updatedAt: db.serverDate()
      }
    })

    return {
      success: true,
      data: {
        liked: true,
        likesCount: postRes.data.likesCount + 1
      }
    }
  } else if (targetAction === 'unlike') {
    if (!liked) {
      return {
        success: true,
        data: {
          liked: false,
          likesCount: Math.max(postRes.data.likesCount, 0)
        }
      }
    }

    await postsCollection.doc(postId).update({
      data: {
        likeUsers: _.pull(openid),
        likesCount: _.inc(-1),
        updatedAt: db.serverDate()
      }
    })

    return {
      success: true,
      data: {
        liked: false,
        likesCount: Math.max(postRes.data.likesCount - 1, 0)
      }
    }
  }

  return failure('未知点赞操作')
}

async function createComment(openid, params = {}) {
  if (!openid) {
    return failure('请先登录')
  }

  const { postId, content = '', parentId = '' } = params

  if (!postId || !content.trim()) {
    return failure('请提供评论内容')
  }

  const postRes = await postsCollection.doc(postId).get()
  if (!postRes.data) {
    return failure('帖子不存在或已删除')
  }

  const authorInfo = await getAuthorInfo(openid)
  const commentData = {
    postId,
    parentId: parentId || '',
    authorOpenId: openid,
    authorInfo,
    content: content.trim(),
    createdAt: db.serverDate()
  }

  const res = await commentsCollection.add({
    data: commentData
  })

  await postsCollection.doc(postId).update({
    data: {
      commentsCount: _.inc(1),
      updatedAt: db.serverDate()
    }
  })

  return {
    success: true,
    data: {
      id: res._id,
      ...commentData
    }
  }
}

async function deletePost(openid, params = {}) {
  if (!openid) {
    return failure('请先登录')
  }

  const { postId } = params
  if (!postId) {
    return failure('缺少帖子ID')
  }

  const postRes = await postsCollection.doc(postId).get()
  if (!postRes.data) {
    return failure('帖子不存在或已删除')
  }

  if (postRes.data.authorOpenId !== openid) {
    return failure('无权删除该帖子')
  }

  await postsCollection.doc(postId).remove()
  await commentsCollection.where({ postId }).remove()

  return {
    success: true,
    data: {
      id: postId
    }
  }
}

async function hydratePosts(posts = [], openid) {
  if (!posts.length) return []

  const fileIds = []
  posts.forEach(post => {
    ;(post.media || []).forEach(mediaItem => {
      if (mediaItem && mediaItem.fileID) {
        fileIds.push(mediaItem.fileID)
      }
    })
  })

  let fileMap = {}
  if (fileIds.length) {
    const uniqueIds = Array.from(new Set(fileIds))
    const fileRes = await cloud.getTempFileURL({
      fileList: uniqueIds
    })

    if (fileRes && fileRes.fileList) {
      fileRes.fileList.forEach(file => {
        if (file.status === 0) {
          fileMap[file.fileID] = file.tempFileURL
        }
      })
    }
  }

  return posts.map(post => {
    const mediaUrls = (post.media || []).map(item => {
      if (!item) return ''
      if (item.url) return item.url
      return fileMap[item.fileID] || ''
    }).filter(Boolean)

    return {
      id: post._id,
      author: post.authorInfo || {},
      authorOpenId: post.authorOpenId,
      content: post.content,
      media: mediaUrls,
      tags: post.tags || [],
      scene: post.scene || '',
      season: post.season || '',
      type: post.type || 'post',
      likesCount: post.likesCount || 0,
      commentsCount: post.commentsCount || 0,
      liked: !!(post.likeUsers || []).includes(openid),
      createdAt: post.createdAt,
      createdAtText: formatDate(post.createdAt),
      updatedAt: post.updatedAt
    }
  })
}

async function getAuthorInfo(openid) {
  if (!openid) {
    console.log('[getAuthorInfo] openid 为空')
    return {
      nickName: '匿名用户',
      avatarUrl: ''
    }
  }

  console.log('[getAuthorInfo] 查询用户，openid:', openid)
  const userRes = await usersCollection.where({
    openid
  }).limit(1).get()

  console.log('[getAuthorInfo] 查询结果:', {
    hasData: !!userRes.data,
    dataLength: userRes.data?.length || 0,
    firstUser: userRes.data?.[0] ? {
      openid: userRes.data[0].openid,
      hasUserInfo: !!userRes.data[0].userInfo,
      nickName: userRes.data[0].userInfo?.nickName,
      avatarUrl: userRes.data[0].userInfo?.avatarUrl
    } : null
  })

  if (!userRes.data || !userRes.data.length) {
    console.warn('[getAuthorInfo] 未找到用户数据')
    return {
      nickName: '匿名用户',
      avatarUrl: ''
    }
  }

  const user = userRes.data[0]
  const authorInfo = {
    nickName: user.userInfo?.nickName || '匿名用户',
    avatarUrl: user.userInfo?.avatarUrl || ''
  }
  console.log('[getAuthorInfo] 返回用户信息:', authorInfo)
  return authorInfo
}

function normalizeMedia(item) {
  if (!item) {
    console.warn('[normalizeMedia] item 为空')
    return {}
  }
  
  // 如果是字符串，直接作为 fileID
  if (typeof item === 'string') {
    return { fileID: item }
  }
  
  // 如果是对象，提取 fileID
  const fileID = item.fileID || item.tempFileURL || ''
  if (!fileID) {
    console.warn('[normalizeMedia] 无法提取 fileID，item:', JSON.stringify(item))
    return {}
  }
  
  return {
    fileID,
    cloudPath: item.cloudPath || '',
    url: item.url || ''
  }
}

function formatDate(date) {
  if (!date) return ''
  const d = date instanceof Date ? date : new Date(date)
  const pad = (n) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
 