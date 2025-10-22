# `/statistics/popular-tasks` 接口 401 认证失败 - 排查指南

## 📋 问题描述
前端调用 `/statistics/popular-tasks` 接口时返回 401 认证失败。

## ✅ 已验证的事实

### 1. 后端接口正常
**测试命令**:
```powershell
$token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywidXNlcm5hbWUiOiJhZG1pbiIsImlhdCI6MTc2MDg0NDYxNSwiZXhwIjoxNzYxNDQ5NDE1fQ.fYLHPEwEHz8yX2SfbcGgdbAiUjfLWoKa73Z62MZrJ84'
$headers = @{Authorization="Bearer $token"}
Invoke-RestMethod -Uri 'http://localhost:3000/api/statistics/popular-tasks' -Method Get -Headers $headers
```

**结果**: ✅ 返回 200 成功
```json
{
  "code": 200,
  "message": "获取热门任务排行成功",
  "data": []
}
```

### 2. 路由配置正确
**文件**: `server/src/routes/statistics.routes.ts`
```typescript
router.get('/popular-tasks', authenticate, expressToKoa(statisticsController.getPopularTasks.bind(statisticsController)));
```
- ✅ 使用了 `authenticate` 中间件（需要认证）
- ✅ 路由路径正确: `/statistics/popular-tasks`

### 3. 前端 API 配置正确
**文件**: `vue-admin-template/src/api/points/statistics.js`
```javascript
export function getPopularTasks(params) {
  return request({
    url: '/statistics/popular-tasks',
    method: 'get',
    params
  })
}
```
- ✅ 路径正确
- ✅ 使用 request 工具（会自动添加 Token）

### 4. 前端调用位置
**文件**: `vue-admin-template/src/views/points/dashboard/index.vue`
```javascript
const tasksRes = await getPopularTasks({ ...params, limit: 10 })
```

## 🔍 可能的原因分析

### 原因 1: Token 未正确传递 ⭐ 最可能
**症状**: 
- PowerShell 测试成功（有 Token）
- 前端调用失败（可能没 Token）

**检查点**:
1. 用户是否已登录？
2. Token 是否存储在 Cookie 中？
3. Token 是否过期？

**验证步骤**:
```javascript
// 在浏览器控制台运行
console.log('Token:', Cookies.get('vue_admin_template_token'))
console.log('Store Token:', this.$store.getters.token)
```

### 原因 2: Token 已过期
**Token 有效期**: 7 天
```typescript
// server/src/utils/jwt.ts
expiresIn: '7d'
```

**当前 Token 信息**:
```json
{
  "id": 3,
  "username": "admin",
  "iat": 1760844615,  // 签发时间: 2025-10-18
  "exp": 1761449415   // 过期时间: 2025-10-25
}
```

**检查**: ✅ Token 未过期（有效期到 10月25日）

### 原因 3: 用户状态异常
**认证中间件检查**:
```typescript
if (!user || user.status !== 1) {
  return res.status(401).json({
    code: 401,
    message: '用户不存在或已被禁用',
    data: null
  });
}
```

**验证**: 需要检查数据库中 `users` 表的 `status` 字段是否为 1

### 原因 4: 前端请求拦截器问题
**文件**: `vue-admin-template/src/utils/request.js`

**Token 添加逻辑**:
```javascript
if (store.getters.token) {
  config.headers['Authorization'] = 'Bearer ' + getToken()
}
```

**可能问题**:
- `store.getters.token` 为空
- `getToken()` 返回 undefined
- Token 格式不正确

### 原因 5: 跨域或网络请求问题
**检查点**:
- 请求是否真的发送到 `http://localhost:3000`？
- 是否被代理拦截？
- 是否有 CORS 错误？

## 🛠️ 排查步骤

### 步骤 1: 检查前端 Token 状态
**在浏览器控制台（F12）执行**:
```javascript
// 1. 检查 Cookie
console.log('Cookie Token:', Cookies.get('vue_admin_template_token'))

// 2. 检查 Store
console.log('Store Token:', this.$store.getters.token)

// 3. 检查 LocalStorage
console.log('LocalStorage:', localStorage.getItem('vue_admin_template_token'))

// 4. 查看所有 Cookie
console.log('All Cookies:', document.cookie)
```

### 步骤 2: 检查网络请求
**在浏览器 Network 标签**:
1. 刷新页面或重新访问 Dashboard
2. 找到 `popular-tasks` 请求
3. 查看 **Request Headers**:
   - 是否有 `Authorization: Bearer xxx`？
   - Token 值是否正确？
4. 查看 **Response**:
   - 状态码是多少？
   - 返回的错误信息是什么？

### 步骤 3: 添加调试日志
**修改 Dashboard 页面**:
```javascript
async fetchData() {
  try {
    console.log('===== 开始请求数据 =====')
    console.log('Token:', this.$store.getters.token)
    console.log('Cookie Token:', Cookies.get('vue_admin_template_token'))
    
    const params = this.getDateParams()
    
    // 获取热门任务
    const tasksRes = await getPopularTasks({ ...params, limit: 10 })
    console.log('热门任务响应:', tasksRes)
    this.popularTasks = tasksRes.data || []
  } catch (error) {
    console.error('获取数据失败 - 完整错误:', error)
    console.error('错误响应:', error.response)
    this.$message.error('获取统计数据失败')
  }
}
```

### 步骤 4: 检查用户登录状态
**在浏览器控制台执行**:
```javascript
// 查看当前用户信息
console.log('User Info:', this.$store.getters.name)
console.log('User State:', this.$store.state.user)
```

### 步骤 5: 重新登录
**操作**:
1. 退出登录
2. 清除浏览器缓存和 Cookie
3. 重新登录（admin/123456）
4. 访问 Dashboard 页面

### 步骤 6: 检查后端日志
**查看后端控制台输出**:
- 是否有 "🔐 Koa认证中间件" 日志？
- Token 是否被正确解析？
- 用户状态是什么？

后端中间件已有详细日志：
```typescript
console.log('🔐 Koa认证中间件 - Token:', token ? token.substring(0, 20) + '...' : 'null');
console.log('✅ Token解析成功:', { id: decoded.id, username: decoded.username });
console.log('👤 用户查询结果:', user ? { id: user.id, username: user.username, status: user.status } : 'null');
```

### 步骤 7: 数据库检查
**SQL 查询**:
```sql
-- 检查用户状态
SELECT id, username, status, auditStatus, createdAt, updatedAt 
FROM users 
WHERE username = 'admin';

-- 结果应该是:
-- status = 1 (正常)
-- auditStatus = 2 (已审核通过)
```

## 🔧 快速修复方案

### 方案 1: 强制刷新 Token
**在浏览器控制台执行**:
```javascript
// 1. 清除旧 Token
Cookies.remove('vue_admin_template_token')
localStorage.clear()

// 2. 刷新页面
location.reload()

// 3. 重新登录
```

### 方案 2: 手动设置 Token（临时测试）
**在浏览器控制台执行**:
```javascript
// 设置已知有效的 Token
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywidXNlcm5hbWUiOiJhZG1pbiIsImlhdCI6MTc2MDg0NDYxNSwiZXhwIjoxNzYxNDQ5NDE1fQ.fYLHPEwEHz8yX2SfbcGgdbAiUjfLWoKa73Z62MZrJ84'
Cookies.set('vue_admin_template_token', token)
this.$store.commit('user/SET_TOKEN', token)

// 刷新数据
location.reload()
```

### 方案 3: 检查 API 代理配置
**文件**: `vue-admin-template/vue.config.js`
```javascript
devServer: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      pathRewrite: {
        '^/api': '/api'
      }
    }
  }
}
```

确认代理配置正确。

## 📊 诊断清单

### 前端检查
- [ ] Token 存在于 Cookie 中
- [ ] Token 存在于 Store 中
- [ ] Token 格式正确（Bearer + JWT）
- [ ] Token 未过期
- [ ] 用户已登录
- [ ] 请求头包含 Authorization
- [ ] Network 请求显示 401

### 后端检查
- [ ] 后端服务正常运行（http://localhost:3000）
- [ ] 路由配置正确
- [ ] 认证中间件生效
- [ ] 用户 status = 1
- [ ] Token 验证通过
- [ ] 控制台有认证日志

### 数据库检查
- [ ] 用户存在
- [ ] status = 1
- [ ] auditStatus = 2

## 🎯 最可能的问题及解决方案

### 问题 1: Token 丢失 ⭐⭐⭐⭐⭐
**现象**: 前端没有发送 Authorization 头

**原因**:
- 用户未登录
- Token 被清除
- Cookie 过期

**解决**:
1. 重新登录
2. 检查 Cookie 设置
3. 确认 Token 正确存储

### 问题 2: Token 过期 ⭐⭐⭐⭐
**现象**: 401 错误，提示 "认证失败"

**原因**:
- Token 超过 7 天有效期
- JWT 签名验证失败

**解决**:
1. 重新登录获取新 Token
2. 延长 Token 有效期（修改 jwt.ts）

### 问题 3: 用户状态异常 ⭐⭐⭐
**现象**: 401 错误，提示 "用户不存在或已被禁用"

**原因**:
- 用户 status != 1
- 用户被删除

**解决**:
```sql
UPDATE users SET status = 1 WHERE username = 'admin';
```

### 问题 4: 请求拦截器失效 ⭐⭐
**现象**: 请求没有添加 Authorization 头

**原因**:
- request.js 配置错误
- Store 状态异常

**解决**:
检查 `vue-admin-template/src/utils/request.js` 的拦截器逻辑

### 问题 5: 跨域问题 ⭐
**现象**: 请求被阻止，CORS 错误

**原因**:
- 代理配置错误
- 后端 CORS 设置问题

**解决**:
检查 `vue.config.js` 和后端 CORS 配置

## 📝 推荐操作流程

1. **打开浏览器开发者工具（F12）**

2. **访问 Dashboard 页面**: http://localhost:9529/#/points/dashboard

3. **查看 Console 标签**:
   - 是否有错误信息？
   - 是否有认证相关的日志？

4. **查看 Network 标签**:
   - 找到 `popular-tasks` 请求
   - 查看 Request Headers 中是否有 `Authorization`
   - 查看 Response 的具体错误信息

5. **在 Console 中执行检查命令**:
   ```javascript
   console.log('Token:', Cookies.get('vue_admin_template_token'))
   console.log('Store:', this.$store.state.user)
   ```

6. **如果没有 Token，重新登录**

7. **如果有 Token 但仍然 401，查看后端日志**

8. **根据后端日志的具体错误信息进行针对性修复**

## 🚨 紧急修复

如果需要立即使用，执行以下步骤：

1. **清除浏览器数据**:
   ```javascript
   localStorage.clear()
   sessionStorage.clear()
   // 清除所有 Cookie
   document.cookie.split(";").forEach(c => {
     document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/")
   })
   ```

2. **刷新页面**: `Ctrl + Shift + R`

3. **重新登录**: admin / 123456

4. **访问 Dashboard**

## 📧 需要提供的信息

如果问题仍未解决，请提供以下信息：

1. **浏览器 Console 截图**
2. **Network 标签中 popular-tasks 请求的详细信息**:
   - Request Headers
   - Response Headers
   - Response Body
3. **后端控制台日志**（如果有认证相关的输出）
4. **执行以下命令的输出**:
   ```javascript
   console.log({
     cookieToken: Cookies.get('vue_admin_template_token'),
     storeToken: this.$store.getters.token,
     userName: this.$store.getters.name,
     userState: this.$store.state.user
   })
   ```

## ✅ 预期正常状态

**Request Headers** 应该包含:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response** 应该是:
```json
{
  "code": 200,
  "message": "获取热门任务排行成功",
  "data": []
}
```

**Console 输出** 应该是:
```javascript
{
  cookieToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  storeToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  userName: "admin",
  userState: { token: "...", name: "admin", ... }
}
```
