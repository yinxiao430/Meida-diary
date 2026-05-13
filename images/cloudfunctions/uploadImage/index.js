const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { fileID } = event

  try {
    // 获取上传文件的临时链接
    const result = await cloud.getTempFileURL({
      fileList: [fileID]
    })

    if (result.fileList && result.fileList.length > 0) {
      const fileInfo = result.fileList[0]
      
      if (fileInfo.status === 0) {
        // 成功获取临时链接
        return {
          success: true,
          fileID: fileID,
          tempFileURL: fileInfo.tempFileURL,
          maxAge: fileInfo.maxAge
        }
      } else {
        throw new Error('获取文件链接失败')
      }
    } else {
      throw new Error('文件信息为空')
    }
  } catch (error) {
    console.error('获取图片链接失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}