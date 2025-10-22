# 接口验证文档

## 📋 前后端接口对接验证

### ✅ 前端配置

#### 1. API 定义 (`src/api/user.js`)
```javascript
export function login(data) {
  return request({
    url: '/auth/login',        // 接口路径
    method: 'post',            // 请求方法
    data                       // 请求数据 { username, password }
  })
}
```

#### 2. Vuex Action (`src/store/modules/user.js`)
```javascript
login({ commit }, userInfo) {
  const { username, password } = userInfo
  return new Promise((resolve, reject) => {
    login({ username: username.trim(), password: password })
      .then(response => {
        const { data } = response
        commit('SET_TOKEN', data.token)
        setToken(data.token)
        resolve()
      })
      .catch(error => {
        reject(error)
      })
  })
}
```

#### 3. 组件调用 (`src/views/login/index.vue`)
```javascript
this.$store.dispatch('user/login', this.loginForm)
```

---

### ✅ 后端配置

#### 1. 路由注册 (`server/src/routes/index.ts`)
```typescript
router.use(authRoutes.routes(), authRoutes.allowedMethods());
```

#### 2. 认证路由 (`server/src/routes/auth.routes.ts`)
```typescript
const router = new Router({ prefix: '/api/auth' });
router.post('/login', authController.login);
```

#### 3. 控制器 (`server/src/controllers/auth.controller.ts`)
```typescript
async login(ctx: Context) {
  const { username, password } = ctx.request.body;
  const result = await authService.login(username, password);
  success(ctx, result, '登录成功');
}
```

#### 4. 服务层 (`server/src/services/auth.service.ts`)
```typescript
async login(username: string, password: string) {
  // 1. 查找用户
  // 2. 验证密码
  // 3. 检查状态
  // 4. 检查审核
  // 5. 生成 token
  // 6. 返回结果
}
```

---

### 🔗 完整请求流程

```
前端发起请求
    ↓
POST /api/auth/login
    ↓
Vue 代理 (vue.config.js)
    ↓
http://localhost:3000/api/auth/login
    ↓
Koa 服务器接收
    ↓
路由匹配: /api/auth
    ↓
子路由匹配: POST /login
    ↓
执行 authController.login
    ↓
调用 authService.login
    ↓
数据库查询和验证
    ↓
返回响应 { code: 200, data: { token, user, roles, permissions }, message }
    ↓
前端接收响应
    ↓
保存 token
    ↓
跳转到首页
```

---

### 📊 接口对比表

| 项目 | 前端 | 后端 | 是否匹配 |
|------|------|------|---------|
| 请求路径 | `/auth/login` | `/api/auth` + `/login` | ✅ 匹配 |
| 完整路径 | `/api/auth/login` | `/api/auth/login` | ✅ 完全一致 |
| 请求方法 | `POST` | `POST` | ✅ 一致 |
| 请求参数 | `{ username, password }` | `{ username, password }` | ✅ 一致 |
| 响应格式 | 期望 `{ code, data, message }` | 返回 `{ code, data, message }` | ✅ 一致 |
| Token 字段 | `data.token` | `data.token` | ✅ 一致 |

---

### 🧪 测试用例

#### 测试1: 使用 curl 测试后端接口
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

**预期响应**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "email": null,
      "phone": null,
      "avatar": null
    },
    "roles": [...],
    "permissions": [...]
  }
}
```

#### 测试2: 浏览器控制台测试
打开浏览器控制台（F12），在 Console 中执行：
```javascript
fetch('http://localhost:9529/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: 'admin123' })
})
.then(res => res.json())
.then(data => console.log(data))
```

#### 测试3: 前端登录页面测试
1. 访问 `http://localhost:9529/#/login`
2. 输入用户名: `admin`
3. 输入密码: `admin123`
4. 点击登录
5. 打开 Network 面板查看请求

**预期结果**:
- Request URL: `http://localhost:9529/api/auth/login`
- Request Method: `POST`
- Status Code: `200 OK`
- Response: 包含 token 和用户信息

---

### ✅ 验证清单

- [x] 前端 API 函数已定义 (`src/api/user.js`)
- [x] Vuex action 已配置 (`src/store/modules/user.js`)
- [x] 组件正确调用 Vuex action (`src/views/login/index.vue`)
- [x] 后端路由已注册 (`server/src/routes/index.ts`)
- [x] 认证路由已配置 (`server/src/routes/auth.routes.ts`)
- [x] 控制器方法已实现 (`server/src/controllers/auth.controller.ts`)
- [x] 服务层逻辑已实现 (`server/src/services/auth.service.ts`)
- [x] 代理配置正确 (`vue.config.js`)
- [x] 响应格式统一 (都使用 `{ code, data, message }`)
- [x] Token 处理正确 (前端保存，后端验证)

---

### 🎉 结论

**接口完全对接！** `user/login` Vuex action 对应的服务端接口是：

```
POST /api/auth/login
```

该接口已在以下文件中正确配置：
- ✅ `server/src/routes/auth.routes.ts` - 路由定义
- ✅ `server/src/controllers/auth.controller.ts` - 控制器
- ✅ `server/src/services/auth.service.ts` - 业务逻辑

前端通过以下方式调用：
- ✅ `src/views/login/index.vue` - 触发登录
- ✅ `src/store/modules/user.js` - Vuex action
- ✅ `src/api/user.js` - API 封装
- ✅ `src/utils/request.js` - HTTP 请求

**一切都已配置完成，接口可以正常使用！** 🚀
