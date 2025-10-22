# 登录接口对接问题诊断指南

## ✅ 当前状态检查

### 1. 后端服务状态
- ✅ 后端服务正在运行：`http://localhost:3000`
- ✅ 数据库连接成功
- ✅ 登录接口路径：`POST /api/auth/login`

### 2. 前端服务状态
- ✅ 前端服务正在运行：`http://localhost:9529`
- ✅ 代理配置正确：`/api` → `http://localhost:3000/api`
- ✅ 登录页面路径：`http://localhost:9529/#/login`

### 3. 接口配置
- ✅ API 基础路径：`/api`
- ✅ 登录接口：`/auth/login`
- ✅ 完整请求路径：`/api/auth/login` → `http://localhost:3000/api/auth/login`

---

## 🔍 问题诊断步骤

### 步骤1：确认后端服务运行
打开终端查看后端日志，应该看到：
```
🚀 服务器运行在: http://localhost:3000
📝 环境: development
```

### 步骤2：确认前端服务运行
打开终端查看前端日志，应该看到：
```
App running at:
  - Local:   http://localhost:9529/
```

### 步骤3：测试登录功能
1. 打开浏览器：`http://localhost:9529/#/login`
2. 输入用户名：`admin`
3. 输入密码：`admin123`（或 `111111`）
4. 点击登录按钮
5. 打开浏览器开发者工具（F12）查看：
   - Network 标签页：查看 `/api/auth/login` 请求
   - Console 标签页：查看是否有错误信息

### 步骤4：检查网络请求
在浏览器 Network 面板中查看：
- **请求URL**：应该是 `http://localhost:9529/api/auth/login`
- **请求方法**：`POST`
- **请求头**：`Content-Type: application/json`
- **请求体**：`{"username":"admin","password":"admin123"}`
- **响应状态**：
  - `200`：登录成功
  - `400`：请求参数错误或用户验证失败
  - `500`：服务器错误

---

## 🐛 常见问题和解决方案

### 问题1：代理错误 - ECONNREFUSED

**症状**：
```
Proxy error: Could not proxy request /api/auth/login 
from localhost:9529 to http://localhost:3000/. (ECONNREFUSED)
```

**原因**：后端服务未启动或已停止

**解决方案**：
1. 检查后端服务是否在运行
2. 重新启动后端服务：
   ```bash
   cd d:\Desktop\jifen\server
   npm run dev
   ```

### 问题2：404 Not Found

**症状**：接口返回 404 错误

**原因**：接口路径不正确

**解决方案**：
检查后端路由配置 `server/src/routes/auth.routes.ts`：
```typescript
router.post('/login', authController.login);
```
完整路径应该是：`/api/auth/login`

### 问题3：CORS 跨域错误

**症状**：
```
Access to XMLHttpRequest at 'http://localhost:3000/api/auth/login' 
from origin 'http://localhost:9529' has been blocked by CORS policy
```

**原因**：跨域配置问题

**解决方案**：
1. 确认 `vue.config.js` 中代理配置正确
2. 确认后端已启用 CORS 中间件

### 问题4：用户不存在或审核未通过

**症状**：登录失败，显示错误提示

**可能的错误信息**：
- "该用户不存在，请先注册"
- "密码错误，请重新输入"
- "您的账号正在审核中，请耐心等待管理员审核"
- "您的账号审核未通过，原因：xxx，请联系管理员"
- "您的账号已被禁用，请联系管理员"

**解决方案**：
1. 确认用户存在于数据库
2. 检查用户的审核状态（auditStatus）：
   - 0：待审核 → 需要管理员审核
   - 1：审核通过 → 可以登录
   - 2：审核拒绝 → 无法登录
3. 使用默认管理员账号登录：
   - 用户名：`admin`
   - 密码：`admin123`

### 问题5：登录成功但无法跳转

**症状**：登录成功，显示成功提示，但页面未跳转

**解决方案**：
1. 检查浏览器控制台是否有路由错误
2. 确认 `permission.js` 中的路由守卫配置
3. 确认用户信息获取成功

---

## 🧪 测试登录流程

### 测试1：成功登录
```
用户名：admin
密码：admin123
预期结果：
  - 显示"登录成功"提示
  - 跳转到首页 (http://localhost:9529/#/)
  - 后端日志显示：--> POST /api/auth/login 200
```

### 测试2：用户不存在
```
用户名：notexist
密码：123456
预期结果：
  - 显示"该用户不存在，请先注册"
  - 停留在登录页
  - 后端日志显示：--> POST /api/auth/login 200 (返回错误信息)
```

### 测试3：密码错误
```
用户名：admin
密码：wrongpass
预期结果：
  - 显示"密码错误，请重新输入"
  - 停留在登录页
```

### 测试4：待审核用户
```
步骤：
1. 先注册一个新用户
2. 使用新用户登录
预期结果：
  - 显示"您的账号正在审核中，请耐心等待管理员审核"
  - 停留在登录页
```

---

## 📊 请求流程图

```
用户点击登录
    ↓
前端表单验证
    ↓
调用 login API (/api/auth/login)
    ↓
Vue 代理转发到 http://localhost:3000/api/auth/login
    ↓
后端接收请求
    ↓
验证用户存在性
    ↓
验证密码
    ↓
检查用户状态（status）
    ↓
检查审核状态（auditStatus）
    ↓
生成 Token
    ↓
返回响应给前端
    ↓
前端保存 Token
    ↓
跳转到首页
```

---

## 🔧 快速修复命令

### 重启后端服务
```bash
cd d:\Desktop\jifen\server
npm run dev
```

### 重启前端服务
```bash
cd d:\Desktop\jifen\vue-admin-template
npm run dev
```

### 查看后端日志
查看终端中的 server 服务日志，关注：
- 数据库连接状态
- 服务器启动信息
- 请求日志（POST /api/auth/login）

### 查看前端日志
查看终端中的 vue 项目日志，关注：
- 编译状态
- 代理错误信息

---

## ✅ 成功标志

登录功能正常工作的标志：
1. ✅ 后端显示：`--> POST /api/auth/login 200`
2. ✅ 前端显示："登录成功"提示
3. ✅ 浏览器跳转到 `http://localhost:9529/#/`
4. ✅ localStorage 中保存了 token
5. ✅ 顶部显示用户名

---

## 📞 需要帮助？

如果以上步骤都无法解决问题，请提供：
1. 浏览器控制台的完整错误信息
2. 前端终端的完整日志
3. 后端终端的完整日志
4. Network 面板中的请求详情（请求和响应）
