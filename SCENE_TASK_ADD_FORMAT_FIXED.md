# 场景任务添加接口数据格式修复

## 📋 问题描述

**错误信息**: `{"code": 400, "message": "请提供任务列表"}`  
**触发场景**: 在场景管理页面点击"配置任务"，选择任务后点击"添加"按钮  
**根本原因**: 前端传递的数据格式与后端期望的格式不匹配

---

## 🔍 问题分析

### 后端接口期望的数据格式

**接口**: `POST /api/admin/scenes/:id/tasks`

**后端代码** (`server/src/controllers/scene.controller.ts`):
```typescript
async addTasksToScene(ctx: Context) {
  try {
    const { id } = ctx.params;
    const { tasks } = ctx.request.body as any;  // ← 期望接收 tasks 数组

    if (!Array.isArray(tasks) || tasks.length === 0) {
      error(ctx, '请提供任务列表', 400);  // ← 错误提示
      return;
    }

    await sceneService.addTasksToScene(Number(id), tasks);
    success(ctx, null, '任务添加成功');
  } catch (err: any) {
    error(ctx, err.message, 400);
  }
}
```

**期望的数据格式**:
```json
{
  "tasks": [
    {
      "taskId": 1,
      "priority": 100,
      "position": 1,
      "weight": 10
    }
  ]
}
```

### 前端实际发送的数据格式

**错误代码**:
```javascript
async handleAddTask() {
  if (!this.newTask.taskId) {
    this.$message.warning('请选择任务')
    return
  }

  try {
    // ❌ 错误：直接传递单个任务对象
    await addSceneTasks(this.currentScene.id, this.newTask)
    this.$message.success('添加成功')
    // ...
  } catch (error) {
    this.$message.error(error.response?.data?.message || '添加失败')
  }
}
```

**实际发送的数据**:
```json
{
  "taskId": 1,
  "priority": 100,
  "position": 1,
  "weight": 10
}
```

**问题**:
- ❌ 缺少 `tasks` 数组包装
- ❌ 直接传递了单个任务对象
- ❌ 后端检查 `Array.isArray(tasks)` 时返回 `undefined`

---

## ✅ 解决方案

### 修改前端代码，使用正确的数据格式

```javascript
async handleAddTask() {
  if (!this.newTask.taskId) {
    this.$message.warning('请选择任务')
    return
  }

  try {
    // ✅ 正确：包装为 tasks 数组格式
    const submitData = {
      tasks: [
        {
          taskId: this.newTask.taskId,
          priority: this.newTask.priority,
          position: this.newTask.position,
          weight: this.newTask.weight
        }
      ]
    }
    
    console.log('添加任务到场景，提交数据:', submitData)
    
    await addSceneTasks(this.currentScene.id, submitData)
    this.$message.success('添加成功')
    
    // 重置表单
    this.newTask = {
      taskId: null,
      priority: 100,
      position: 1,
      weight: 10
    }
    
    // 刷新任务列表
    await this.getSceneTaskList()
  } catch (error) {
    console.error('添加任务失败:', error)
    this.$message.error(error.response?.data?.message || '添加失败')
  }
}
```

---

## 🔄 完整流程

### 添加任务到场景的完整流程

```
1. 用户在"场景任务配置"对话框中
   - 选择任务: "每日签到"
   - 设置优先级: 100
   - 设置位置: 1
   - 设置权重: 10
   ↓
2. 点击"添加"按钮
   ↓
3. 触发 handleAddTask()
   ↓
4. 构建提交数据
   {
     tasks: [
       {
         taskId: 1,
         priority: 100,
         position: 1,
         weight: 10
       }
     ]
   }
   ↓
5. 发送 POST 请求
   POST /api/admin/scenes/7/tasks
   Content-Type: application/json
   {
     "tasks": [
       {
         "taskId": 1,
         "priority": 100,
         "position": 1,
         "weight": 10
       }
     ]
   }
   ↓
6. 后端处理
   - 提取 tasks 数组 ✅
   - 验证数组非空 ✅
   - 批量插入数据库
   ↓
7. 返回成功响应
   {
     "code": 200,
     "message": "任务添加成功",
     "data": null
   }
   ↓
8. 前端处理
   - 显示成功提示 ✅
   - 重置表单 ✅
   - 刷新任务列表 ✅
```

---

## 🎯 数据格式对比

### 错误格式 vs 正确格式

| 方面 | 错误格式 | 正确格式 |
|------|---------|---------|
| **数据结构** | 单个对象 | 对象包含数组 |
| **根属性** | `taskId`, `priority`, ... | `tasks` |
| **任务数据** | 平铺在根级别 | 包装在 `tasks` 数组中 |
| **批量支持** | ❌ 不支持 | ✅ 支持 |

**错误格式**:
```json
{
  "taskId": 1,
  "priority": 100,
  "position": 1,
  "weight": 10
}
```

**正确格式**:
```json
{
  "tasks": [
    {
      "taskId": 1,
      "priority": 100,
      "position": 1,
      "weight": 10
    }
  ]
}
```

**批量添加示例** (一次添加多个任务):
```json
{
  "tasks": [
    {
      "taskId": 1,
      "priority": 100,
      "position": 1,
      "weight": 10
    },
    {
      "taskId": 2,
      "priority": 90,
      "position": 2,
      "weight": 5
    },
    {
      "taskId": 3,
      "priority": 80,
      "position": 3,
      "weight": 3
    }
  ]
}
```

---

## 🧪 测试验证

### 测试步骤

1. **打开场景管理页面**
   ```
   http://localhost:9529/#/points/scene
   ```

2. **点击任意场景的"配置任务"按钮**

3. **添加任务**:
   - 选择任务: 从下拉框选择一个任务
   - 优先级: 输入 100
   - 位置: 输入 1
   - 权重: 输入 10

4. **打开浏览器控制台**，观察日志

5. **点击"添加"按钮**

6. **查看控制台输出**:
   ```javascript
   添加任务到场景，提交数据: {
     tasks: [
       {
         taskId: 1,
         priority: 100,
         position: 1,
         weight: 10
       }
     ]
   }
   ```

7. **确认结果**:
   - ✅ 显示"添加成功"提示
   - ✅ 表单重置为初始值
   - ✅ 任务列表刷新，显示新添加的任务
   - ✅ 无 400 错误

### 预期网络请求

**Request**:
```http
POST /api/admin/scenes/7/tasks HTTP/1.1
Host: localhost:3000
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "tasks": [
    {
      "taskId": 1,
      "priority": 100,
      "position": 1,
      "weight": 10
    }
  ]
}
```

**Response (Success)**:
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "code": 200,
  "message": "任务添加成功",
  "data": null
}
```

---

## 💡 为什么使用数组格式？

### 设计理念

1. **批量操作支持**
   - 一次请求可以添加多个任务
   - 减少网络请求次数
   - 提高操作效率

2. **接口一致性**
   - 批量操作和单个操作使用同一个接口
   - 简化后端逻辑
   - 统一的数据格式

3. **事务保证**
   - 多个任务要么全部成功，要么全部失败
   - 保证数据一致性

4. **扩展性**
   - 未来可能需要批量添加功能
   - 现在的数据格式已经支持

### 后端处理逻辑

```typescript
// server/src/services/scene.service.ts
async addTasksToScene(sceneId: number, tasks: any[]) {
  const transaction = await sequelize.transaction();
  
  try {
    // 批量创建场景任务关联
    const sceneTaskRelations = tasks.map(task => ({
      sceneId: sceneId,
      taskId: task.taskId,
      priority: task.priority || 100,
      position: task.position || 1,
      weight: task.weight || 10
    }));

    await SceneTaskRelation.bulkCreate(sceneTaskRelations, { transaction });
    
    await transaction.commit();
    return true;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
```

---

## 🔧 扩展功能建议

### 1. 支持批量添加 UI

未来可以在前端添加批量选择功能：

```vue
<template>
  <el-form :inline="true">
    <!-- 多选任务 -->
    <el-form-item label="选择任务">
      <el-select
        v-model="selectedTaskIds"
        multiple
        placeholder="请选择任务（可多选）"
        filterable
        style="width: 300px"
      >
        <el-option
          v-for="task in availableTasks"
          :key="task.id"
          :label="`${task.title} (奖励: ${task.rewardPoints}分)`"
          :value="task.id"
        />
      </el-select>
    </el-form-item>
    
    <!-- 批量设置 -->
    <el-form-item label="统一优先级">
      <el-input-number v-model="batchPriority" />
    </el-form-item>
    
    <el-form-item>
      <el-button type="primary" @click="handleBatchAddTask">
        批量添加
      </el-button>
    </el-form-item>
  </el-form>
</template>

<script>
export default {
  data() {
    return {
      selectedTaskIds: [],
      batchPriority: 100
    }
  },
  methods: {
    async handleBatchAddTask() {
      if (this.selectedTaskIds.length === 0) {
        this.$message.warning('请至少选择一个任务')
        return
      }

      try {
        const submitData = {
          tasks: this.selectedTaskIds.map((taskId, index) => ({
            taskId: taskId,
            priority: this.batchPriority,
            position: index + 1,  // 自动递增位置
            weight: 10
          }))
        }
        
        await addSceneTasks(this.currentScene.id, submitData)
        this.$message.success(`成功添加 ${this.selectedTaskIds.length} 个任务`)
        
        this.selectedTaskIds = []
        await this.getSceneTaskList()
      } catch (error) {
        this.$message.error(error.response?.data?.message || '批量添加失败')
      }
    }
  }
}
</script>
```

### 2. 添加任务去重检查

```javascript
async handleAddTask() {
  if (!this.newTask.taskId) {
    this.$message.warning('请选择任务')
    return
  }

  // ✅ 检查任务是否已存在
  const existingTask = this.sceneTasks.find(t => t.taskId === this.newTask.taskId)
  if (existingTask) {
    this.$message.warning('该任务已经添加到场景中')
    return
  }

  try {
    // ... 提交逻辑
  } catch (error) {
    // ...
  }
}
```

### 3. 添加确认对话框

```javascript
async handleAddTask() {
  if (!this.newTask.taskId) {
    this.$message.warning('请选择任务')
    return
  }

  const selectedTask = this.availableTasks.find(t => t.id === this.newTask.taskId)
  
  this.$confirm(
    `确定要将任务"${selectedTask.title}"添加到场景"${this.currentScene.name}"吗？`,
    '确认添加',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(async() => {
    // ... 提交逻辑
  })
}
```

---

## 📝 API 文档

### 添加任务到场景

**接口**: `POST /api/admin/scenes/:id/tasks`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | number | 是 | 场景ID（路径参数） |
| `tasks` | array | 是 | 任务列表（请求体） |
| `tasks[].taskId` | number | 是 | 任务ID |
| `tasks[].priority` | number | 否 | 优先级，默认 100 |
| `tasks[].position` | number | 否 | 显示位置，默认 1 |
| `tasks[].weight` | number | 否 | 权重，默认 10 |

**请求示例**:
```json
{
  "tasks": [
    {
      "taskId": 1,
      "priority": 100,
      "position": 1,
      "weight": 10
    }
  ]
}
```

**成功响应**:
```json
{
  "code": 200,
  "message": "任务添加成功",
  "data": null
}
```

**错误响应**:
```json
{
  "code": 400,
  "message": "请提供任务列表"
}
```

或

```json
{
  "code": 400,
  "message": "任务已存在于该场景中"
}
```

---

## 🔗 相关文件

1. **前端页面**: `vue-admin-template/src/views/points/scene/index.vue`
2. **前端 API**: `vue-admin-template/src/api/scene.js`
3. **后端控制器**: `server/src/controllers/scene.controller.ts`
4. **后端服务**: `server/src/services/scene.service.ts`
5. **数据模型**: `server/src/models/sceneTaskRelation.model.ts`

---

**修复日期**: 2025-10-19  
**问题类型**: 数据格式不匹配  
**修复方式**: 前端包装数据为 tasks 数组格式  
**影响范围**: 场景任务配置-添加任务功能
