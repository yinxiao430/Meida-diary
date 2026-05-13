// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  console.log('用户编辑云函数调用:', { action: event.action, openid: openid })

  try {
    switch (event.action) {
      case 'updateUserInfo':
        return await updateUserInfo(openid, event.userInfo)
      case 'updateProfile':
        return await updateProfile(openid, event.profile)
      case 'updateAvatar':
        return await updateAvatar(openid, event.avatarUrl, event.cloudPath)
      case 'updateNickname':
        return await updateNickname(openid, event.nickName)
      case 'getUserProfile':
        return await getUserProfile(openid)
      default:
        return {
          code: -1,
          message: '未知操作类型',
          data: null
        }
    }
  } catch (error) {
    console.error('用户编辑云函数错误:', error)
    return {
      code: -1,
      message: error.message || '服务器错误',
      data: null
    }
  }
}

// 更新用户基本信息
async function updateUserInfo(openid, userInfo) {
  try {
    if (!openid) {
      return {
        code: -1,
        message: '用户身份验证失败',
        data: null
      }
    }

    const userQuery = await db.collection('users').where({
      openid: openid
    }).get()

    if (userQuery.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在',
        data: null
      }
    }

    const userId = userQuery.data[0]._id
    
    await db.collection('users').doc(userId).update({
      data: {
        userInfo: userInfo,
        updateTime: new Date()
      }
    })

    return {
      code: 0,
      message: '用户信息更新成功',
      data: {
        userInfo: userInfo
      }
    }
  } catch (error) {
    console.error('更新用户信息错误:', error)
    throw error
  }
}

// 更新用户档案信息
async function updateProfile(openid, profile) {
  try {
    if (!openid) {
      return {
        code: -1,
        message: '用户身份验证失败',
        data: null
      }
    }

    const userQuery = await db.collection('users').where({
      openid: openid
    }).get()

    if (userQuery.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在',
        data: null
      }
    }

    const userId = userQuery.data[0]._id
    const existingProfile = userQuery.data[0].profile || {}
    const updatedProfile = { ...existingProfile, ...profile }
    
    await db.collection('users').doc(userId).update({
      data: {
        profile: updatedProfile,
        updateTime: new Date()
      }
    })

    return {
      code: 0,
      message: '用户档案更新成功',
      data: {
        profile: updatedProfile
      }
    }
  } catch (error) {
    console.error('更新用户档案错误:', error)
    throw error
  }
}

// 更新用户头像
async function updateAvatar(openid, avatarUrl, cloudPath) {
  try {
    if (!openid) {
      return {
        code: -1,
        message: '用户身份验证失败',
        data: null
      }
    }

    const userQuery = await db.collection('users').where({
      openid: openid
    }).get()

    if (userQuery.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在',
        data: null
      }
    }

    const userId = userQuery.data[0]._id
    const existingUserInfo = userQuery.data[0].userInfo || {}
    
    const updatedUserInfo = {
      ...existingUserInfo,
      avatarUrl: avatarUrl
    }
    
    await db.collection('users').doc(userId).update({
      data: {
        userInfo: updatedUserInfo,
        updateTime: new Date()
      }
    })

    if (cloudPath) {
      await db.collection('users').doc(userId).update({
        data: {
          'profile.avatarCloudPath': cloudPath,
          updateTime: new Date()
        }
      })
    }

    return {
      code: 0,
      message: '头像更新成功',
      data: {
        avatarUrl: avatarUrl,
        cloudPath: cloudPath
      }
    }
  } catch (error) {
    console.error('更新头像错误:', error)
    throw error
  }
}

// 更新用户昵称
async function updateNickname(openid, nickName) {
  try {
    if (!openid) {
      return {
        code: -1,
        message: '用户身份验证失败',
        data: null
      }
    }

    const userQuery = await db.collection('users').where({
      openid: openid
    }).get()

    if (userQuery.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在',
        data: null
      }
    }

    const userId = userQuery.data[0]._id
    const existingUserInfo = userQuery.data[0].userInfo || {}
    
    const updatedUserInfo = {
      ...existingUserInfo,
      nickName: nickName
    }
    
    await db.collection('users').doc(userId).update({
      data: {
        userInfo: updatedUserInfo,
        updateTime: new Date()
      }
    })

    return {
      code: 0,
      message: '昵称更新成功',
      data: {
        nickName: nickName
      }
    }
  } catch (error) {
    console.error('更新昵称错误:', error)
    throw error
  }
}

// 获取用户完整资料
async function getUserProfile(openid) {
  try {
    if (!openid) {
      return {
        code: -1,
        message: '用户身份验证失败',
        data: null
      }
    }

    const userQuery = await db.collection('users').where({
      openid: openid
    }).get()

    if (userQuery.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在',
        data: null
      }
    }

    const user = userQuery.data[0]
    
    return {
      code: 0,
      message: '获取用户资料成功',
      data: {
        userId: user._id,
        openid: user.openid,
        userInfo: user.userInfo,
        profile: user.profile,
        createTime: user.createTime,
        updateTime: user.updateTime
      }
    }
  } catch (error) {
    console.error('获取用户资料错误:', error)
    throw error
  }
}