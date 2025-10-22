# 前端 API 认证失败问题排查指南

## 🔍 问题现象

访问 `/api/tasks/types` 等接口时，返回 **401 认证失败**

---

## ✅ 已修复问题

### 1. API 路径不一致问题

**问题:** 
前端 API 调用路径混乱，部分接口多加了 `/api` 前缀

**原因:**
- `baseURL` 已经配置为 `/api` (在 `.env.development` 中)
- 实际请求 URL = `baseURL` + `url`
- 如果 `url` 再加 `/api` 前缀，会导致路径变成 `/api/api/tasks/types/:id`

**已修复的接口:**
- ❌ `updateTaskType`: `/api/tasks/types/:id` → ✅ `/tasks/types/:id`
- ❌ `deleteTaskType`: `/api/tasks/types/:id` → ✅ `/tasks/types/:id`
- ❌ `getTaskDetail`: `/api/tasks/:id` → ✅ `/tasks/:id`
- ❌ `updateTask`: `/api/tasks/:id` → ✅ `/tasks/:id`
- ❌ `deleteTask`: `/api/tasks/:id` → ✅ `/tasks/:id`
- ❌ `getTaskStatistics`: `/api/tasks/:id/statistics` → ✅ `/tasks/:id/statistics`

---

## 🔧 认证失败排查步骤

### 步骤 1: 检查是否已登录

1. 打开浏览器控制台 (F12)
2. 查看 **Application > Cookies**
3. 确认是否存在 `vue_admin_template_token`

**如果没有 Token:**
- 前往登录页面: http://localhost:9528/login
- 使用管理员账号登录

---

### 步骤 2: 检查 Token 是否有效

**方法 1: 查看网络请求**
1. 打开浏览器 **Network** 面板
2. 刷新页面或触发 API 请求
3. 查看请求头 (Request Headers)
4. 确认是否包含: `Authorization: Bearer <token>`

**方法 2: 手动测试 Token**
```javascript
// 在浏览器控制台执行
import { getToken } from '@/utils/auth'
console.log('Token:', getToken())
```

**如果 Token 存在但无效:**
- Token 可能已过期
- 解决方案: 重新登录

---

### 步骤 3: 检查后端服务器

**确认后端是否正常运行:**
```powershell
# 检查进程
Get-Process -Name node

# 访问健康检查端点
curl http://localhost:3000/api/health
```

**预期响应:**
```json
{
  "code": 200,
  "message": "OK",
  "data": {
    "status": "healthy",
    "timestamp": "2025-10-19T..."
  }
}
```

---

### 步骤 4: 检查请求路径

**正确的请求路径:**
```
完整 URL = baseURL + 请求路径

开发环境:
- baseURL = /api (配置在 .env.development)
- 请求路径 = /tasks/types
- 实际请求 = /api/tasks/types ✅

错误示例:
- 请求路径 = /api/tasks/types
- 实际请求 = /api/api/tasks/types ❌
```

---

### 步骤 5: 查看详细错误信息

**浏览器控制台查看:**
1. 打开 **Console** 面板
2. 查看是否有错误日志
3. 查看 **Network** 面板中的响应内容

**常见错误响应:**

**401 未提供认证令牌:**
```json
{
  "code": 401,
  "message": "未提供认证令牌",
  "data": null
}
```
**解决方案:** 检查 Token 是否存在

**401 用户不存在或已被禁用:**
```json
{
  "code": 401,
  "message": "用户不存在或已被禁用",
  "data": null
}
```
**解决方案:** 检查用户状态，或重新登录

**401 认证失败:**
```json
{
  "code": 401,
  "message": "认证失败",
  "data": null
}
```
**解决方案:** Token 格式错误或已过期，重新登录

---

## 🛠️ 解决方案

### 方案 1: 重新登录

最简单的解决方案：
1. 退出登录
2. 清除浏览器缓存和 Cookies
3. 重新登录

### 方案 2: 检查用户状态

在数据库中检查用户状态：
```sql
-- 查看用户状态
SELECT id, username, email, status FROM users WHERE id = YOUR_USER_ID;

-- 如果 status 不是 1，更新为 1
UPDATE users SET status = 1 WHERE id = YOUR_USER_ID;
```

### 方案 3: 手动设置 Token (调试用)

如果有有效的 Token，可以手动设置：
```javascript
// 在浏览器控制台执行
import Cookies from 'js-cookie'
Cookies.set('vue_admin_template_token', 'YOUR_VALID_TOKEN')
```

---

## 📋 完整测试流程

### 1. 测试登录
```javascript
// 登录请求
POST http://localhost:9528/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "your_password"
}
```

### 2. 测试任务类型接口

**获取任务类型列表:**
```javascript
GET http://localhost:9528/api/tasks/types/list
Authorization: Bearer <your_token>
```

**创建任务类型:**
```javascript
POST http://localhost:9528/api/tasks/types
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "name": "测试任务类型",
  "description": "这是一个测试任务类型",
  "icon": "el-icon-star-on"
}
```

**更新任务类型:**
```javascript
PUT http://localhost:9528/api/tasks/types/1
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "name": "更新后的任务类型"
}
```

**删除任务类型:**
```javascript
DELETE http://localhost:9528/api/tasks/types/1
Authorization: Bearer <your_token>
```

---

## 🔍 调试技巧

### 1. 使用浏览器开发者工具

**Network 面板:**
- 查看请求 URL 是否正确
- 查看请求头是否包含 Authorization
- 查看响应状态码和内容

**Console 面板:**
- 查看 JavaScript 错误
- 手动测试函数调用

**Application 面板:**
- 查看 Cookies 中的 Token
- 查看 LocalStorage 和 SessionStorage

### 2. 添加请求拦截器日志

临时修改 `src/utils/request.js`，添加日志：
```javascript
service.interceptors.request.use(
  config => {
    console.log('🚀 发送请求:', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      headers: config.headers
    })
    
    if (store.getters.token) {
      config.headers['Authorization'] = 'Bearer ' + getToken()
    }
    return config
  },
  // ...
)
```

### 3. 添加响应拦截器日志

```javascript
service.interceptors.response.use(
  response => {
    console.log('✅ 响应成功:', {
      url: response.config.url,
      status: response.status,
      data: response.data
    })
    // ...
  },
  error => {
    console.log('❌ 响应失败:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data
    })
    // ...
  }
)
```

---

## ✅ 验证修复

修复后，测试以下功能：

1. ✅ 登录成功
2. ✅ Token 正确保存在 Cookies 中
3. ✅ 请求头包含 `Authorization: Bearer <token>`
4. ✅ 获取任务类型列表成功
5. ✅ 创建任务类型成功
6. ✅ 更新任务类型成功
7. ✅ 删除任务类型成功

---

## 📞 还是无法解决？

如果按照上述步骤仍无法解决，请提供以下信息：

1. **浏览器控制台截图** (Console + Network)
2. **请求详情:**
   - 请求 URL
   - 请求方法
   - 请求头
   - 响应状态码
   - 响应内容
3. **Token 信息** (是否存在，内容是什么)
4. **后端日志** (如果有)

---

## 🎯 快速检查清单

- [ ] 已修复 API 路径问题 (移除多余的 `/api` 前缀)
- [ ] 已重新登录
- [ ] Token 存在于 Cookies 中
- [ ] 请求头包含 Authorization
- [ ] 后端服务器正常运行
- [ ] 请求 URL 正确 (例如: `/api/tasks/types`)
- [ ] 用户状态正常 (status = 1)
- [ ] 浏览器控制台没有错误

---

**提示:** 99% 的认证问题都是由于 Token 过期或路径错误导致的。先尝试重新登录！
