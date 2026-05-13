# AI穿搭小程序

一个基于微信小程序的AI智能穿搭推荐系统，可以根据天气、场景、季节推荐穿搭，支持风格识别、AR试衣、社区分享等功能。

## 功能特性

### 1. 智能推荐
- 🌤️ **天气推荐**：根据实时天气和温度推荐合适的穿搭
- 🎯 **场景推荐**：支持日常、工作、约会、运动、聚会、旅行等多种场景
- 🍂 **季节推荐**：根据春夏秋冬不同季节推荐相应穿搭
- 🔗 **商品链接**：推荐包含完整的商品信息和购买链接

### 2. 风格识别
- 📷 **照片分析**：上传穿搭照片，AI自动分析你的风格偏好
- 📝 **问卷测试**：通过回答风格偏好问题，快速了解你的穿搭风格
- 👔 **风格推荐**：根据识别出的风格推荐相应的穿搭单品

### 3. AR试衣
- 👤 **虚拟人物**：设置身高、体重、三围等参数创建虚拟人物
- 📷 **AR试衣**：使用AR技术实现虚拟试衣功能
- 🛍️ **试衣购买**：试衣满意后可直接购买

### 4. 社区功能
- 📸 **分享穿搭**：上传自己的穿搭照片，分享给社区
- ♻️ **旧物交易**：上传旧衣物，支持二手交易
- ❤️ **互动交流**：点赞、评论等社交功能

### 5. 商品购买
- 🛒 **商品详情**：查看商品详细信息、价格、尺码等
- 💰 **购买功能**：支持加入购物车和直接购买
- 🔍 **商品搜索**：搜索和筛选商品

## 项目结构

```
.
├── pages/                  # 小程序页面
│   ├── index/             # 首页
│   ├── recommend/         # 推荐页面
│   ├── style/             # 风格测试页面
│   ├── ar-try/            # AR试衣页面
│   ├── virtual-avatar/    # 虚拟人物设置
│   ├── community/         # 社区页面
│   │   └── upload/        # 上传页面
│   ├── profile/           # 个人中心
│   └── product/           # 商品详情
├── components/            # 组件
├── utils/                 # 工具函数
│   └── api.js            # API封装
├── server/                # 后端服务
│   ├── routes/           # 路由
│   │   ├── weather.js    # 天气API
│   │   ├── outfit.js     # 穿搭推荐
│   │   ├── style.js      # 风格分析
│   │   ├── avatar.js     # 虚拟人物
│   │   ├── ar.js         # AR试衣
│   │   ├── community.js  # 社区
│   │   └── product.js    # 商品
│   └── app.js            # 服务器入口
├── app.js                # 小程序入口
├── app.json              # 小程序配置
└── README.md             # 项目说明
```

## 技术栈

### 前端（小程序）
- 微信小程序原生框架
- Skyline 渲染引擎
- Glass-easel 组件框架

### 后端
- Node.js
- Express
- Multer（文件上传）
- Axios（HTTP请求）

## 安装和运行

### 小程序端

1. 使用微信开发者工具打开项目
2. 配置 `app.js` 中的 `apiBaseUrl` 为你的后端API地址
3. 在微信开发者工具中编译运行

### 后端服务

1. 进入 `server` 目录
```bash
cd server
```

2. 安装依赖
```bash
npm install
```

3. 创建上传目录
```bash
mkdir uploads
```

4. 启动服务
```bash
npm start
# 或开发模式
npm run dev
```

5. 服务默认运行在 `http://localhost:3000`

## 配置说明

### 小程序配置

在 `app.js` 中修改API地址：
```javascript
globalData: {
  apiBaseUrl: 'https://your-api-domain.com/api'
}
```

### 后端配置

- 修改 `server/app.js` 中的端口号
- 配置真实的天气API（在 `server/routes/weather.js` 中）
- 配置数据库连接（当前使用模拟数据）

## API接口

### 天气接口
- `GET /api/weather` - 获取天气信息

### 穿搭推荐
- `POST /api/outfit/recommend` - 获取穿搭推荐

### 风格分析
- `POST /api/style/analyze` - 分析用户风格
- `POST /api/style/recommend` - 获取风格推荐

### 虚拟人物
- `POST /api/avatar/save` - 保存虚拟人物
- `GET /api/avatar/get` - 获取虚拟人物

### AR试衣
- `POST /api/ar/tryon` - AR试衣

### 社区
- `POST /api/community/upload` - 上传穿搭
- `POST /api/community/old-clothes` - 上传旧衣物
- `GET /api/community/posts` - 获取社区动态

### 商品
- `GET /api/product/:id` - 获取商品详情
- `POST /api/product/search` - 搜索商品

## 功能扩展建议

1. **AI模型集成**
   - 集成真实的图像识别模型进行风格分析
   - 使用推荐算法优化穿搭推荐

2. **AR功能增强**
   - 集成Three.js或WebGL实现更真实的AR试衣
   - 使用小程序AR能力（如果支持）

3. **数据库**
   - 使用MongoDB或MySQL存储用户数据
   - 实现用户认证和授权

4. **支付功能**
   - 集成微信支付
   - 实现订单管理

5. **推送通知**
   - 天气变化推送
   - 新商品推荐推送

## 注意事项

1. 当前版本使用模拟数据，生产环境需要连接真实数据库
2. AR试衣功能需要根据实际需求集成相应的AR SDK
3. 天气API需要申请真实的天气服务API密钥
4. 文件上传需要配置合适的存储方案（如OSS、COS等）
5. 需要配置HTTPS才能在小程序中使用

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎提交Issue或Pull Request。

