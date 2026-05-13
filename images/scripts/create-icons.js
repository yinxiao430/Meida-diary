// scripts/create-icons.js
// 使用Node.js创建简单的占位图标
// 需要安装: npm install canvas (或使用其他方法)

// 注意：这个脚本需要canvas库，如果无法安装，请手动创建图标
// 或者使用在线工具：https://www.iconfont.cn/ 或 https://www.flaticon.com/

console.log(`
请使用以下方法之一创建TabBar图标：

方法1: 使用在线图标库
1. 访问 https://www.iconfont.cn/ 或 https://www.flaticon.com/
2. 搜索并下载以下图标：
   - home (首页)
   - recommend/star (推荐)
   - camera/ar (AR试衣)
   - community/group (社区)
   - profile/user (我的)
3. 将图标调整为 81x81 像素
4. 创建两个版本：普通版（灰色）和选中版（绿色）
5. 保存到 images/ 目录

方法2: 使用占位图片
1. 创建 81x81 像素的透明PNG图片
2. 使用纯色填充（灰色 #7A7E83 和绿色 #3cc51f）
3. 保存为对应的文件名

方法3: 使用微信开发者工具
1. 在微信开发者工具中，右键点击 images 文件夹
2. 选择"新建文件"
3. 创建简单的占位图片

需要的图标文件：
- images/home.png
- images/home-active.png
- images/recommend.png
- images/recommend-active.png
- images/ar.png
- images/ar-active.png
- images/community.png
- images/community-active.png
- images/profile.png
- images/profile-active.png
`);

