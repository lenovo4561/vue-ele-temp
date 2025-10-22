<template>
  <div class="scene-container">
    <el-card class="box-card">
      <!-- 搜索栏 -->
      <div class="filter-container">
        <el-input
          v-model="listQuery.keyword"
          placeholder="搜索场景名称或代码"
          style="width: 200px;"
          class="filter-item"
          @keyup.enter.native="handleFilter"
        />
        <el-select
          v-model="listQuery.appId"
          placeholder="选择应用"
          clearable
          style="width: 150px"
          class="filter-item"
          @change="handleFilter"
        >
          <el-option
            v-for="app in apps"
            :key="app.id"
            :label="app.name"
            :value="app.id"
          />
        </el-select>
        <el-select
          v-model="listQuery.status"
          placeholder="场景状态"
          clearable
          style="width: 120px"
          class="filter-item"
          @change="handleFilter"
        >
          <el-option label="激活" value="active" />
          <el-option label="停用" value="inactive" />
        </el-select>
        <el-button
          class="filter-item"
          type="primary"
          icon="el-icon-search"
          @click="handleFilter"
        >
          搜索
        </el-button>
        <el-button
          class="filter-item"
          type="success"
          icon="el-icon-plus"
          @click="handleCreate"
        >
          新建场景
        </el-button>
      </div>

      <!-- 表格 -->
      <el-table
        v-loading="listLoading"
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%; margin-top: 20px;"
      >
        <el-table-column label="ID" prop="id" align="center" width="80" />
        <el-table-column label="场景代码" prop="code" align="center" width="150">
          <template slot-scope="{row}">
            <el-tag type="info">{{ row.code }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="场景名称" prop="name" min-width="150" />
        <el-table-column label="所属应用" align="center" width="120">
          <template slot-scope="{row}">
            <span>{{ getAppName(row.appId) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="触发条件" prop="triggerCondition" min-width="150" show-overflow-tooltip />
        <el-table-column label="触发频率" align="center" width="100">
          <template slot-scope="{row}">
            <el-tag v-if="row.triggerFrequency === 'always'" type="warning">每次</el-tag>
            <el-tag v-else-if="row.triggerFrequency === 'once'" type="info">一次</el-tag>
            <el-tag v-else-if="row.triggerFrequency === 'daily'" type="success">每天</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="展示类型" align="center" width="100">
          <template slot-scope="{row}">
            <el-tag v-if="row.displayType === 'popup'" type="primary">弹窗</el-tag>
            <el-tag v-else-if="row.displayType === 'embedded'" type="success">嵌入</el-tag>
            <el-tag v-else-if="row.displayType === 'fullscreen'" type="warning">全屏</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="优先级" prop="priority" align="center" width="80" />
        <el-table-column label="状态" align="center" width="80">
          <template slot-scope="{row}">
            <el-switch
              v-model="row.status"
              active-value="active"
              inactive-value="inactive"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="280" fixed="right">
          <template slot-scope="{row}">
            <el-button type="primary" size="mini" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="warning" size="mini" @click="handleManageTasks(row)">
              配置任务
            </el-button>
            <el-button type="danger" size="mini" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="listQuery.page"
        :limit.sync="listQuery.pageSize"
        @pagination="getList"
      />
    </el-card>

    <!-- 创建/编辑场景对话框 -->
    <el-dialog
      :title="dialogStatus === 'create' ? '新建场景' : '编辑场景'"
      :visible.sync="dialogFormVisible"
      width="600px"
    >
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="100px"
      >
        <el-form-item label="所属应用" prop="appId">
          <el-select v-model="temp.appId" placeholder="请选择应用" style="width: 100%">
            <el-option
              v-for="app in apps"
              :key="app.id"
              :label="app.name"
              :value="app.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="场景代码" prop="code">
          <el-input v-model="temp.code" placeholder="例如: app_launch" :disabled="dialogStatus === 'update'" />
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">
            预置代码: app_launch, main_menu, after_level, store, settings, before_exit
          </div>
        </el-form-item>
        <el-form-item label="场景名称" prop="name">
          <el-input v-model="temp.name" placeholder="例如: 应用启动场景" />
        </el-form-item>
        <el-form-item label="场景描述" prop="description">
          <el-input v-model="temp.description" type="textarea" :rows="3" placeholder="场景的详细描述" />
        </el-form-item>
        <el-form-item label="触发条件" prop="triggerCondition">
          <el-input v-model="temp.triggerCondition" placeholder="例如: 用户启动应用时触发" />
        </el-form-item>
        <el-form-item label="触发频率" prop="triggerFrequency">
          <el-radio-group v-model="temp.triggerFrequency">
            <el-radio label="always">每次都触发</el-radio>
            <el-radio label="once">仅触发一次</el-radio>
            <el-radio label="daily">每天一次</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="展示类型" prop="displayType">
          <el-radio-group v-model="temp.displayType">
            <el-radio label="popup">弹窗</el-radio>
            <el-radio label="embedded">嵌入式</el-radio>
            <el-radio label="fullscreen">全屏</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-input-number v-model="temp.priority" :min="0" :max="1000" style="width: 100%" />
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">
            数值越大优先级越高
          </div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="temp.status"
            active-value="active"
            inactive-value="inactive"
            active-text="激活"
            inactive-text="停用"
          />
        </el-form-item>
        <el-form-item label="配置信息">
          <el-input
            v-model="configJson"
            type="textarea"
            :rows="5"
            placeholder='{"showCloseButton": true, "autoClose": false}'
          />
          <div style="color: #909399; font-size: 12px; margin-top: 5px;">
            JSON格式的场景配置,可选
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
          确定
        </el-button>
      </div>
    </el-dialog>

    <!-- 任务配置对话框 -->
    <el-dialog
      title="场景任务配置"
      :visible.sync="taskDialogVisible"
      width="900px"
    >
      <div v-if="currentScene">
        <el-alert
          :title="`场景: ${currentScene.name} (${currentScene.code})`"
          type="info"
          :closable="false"
          style="margin-bottom: 20px;"
        />

        <!-- 添加任务 -->
        <el-card style="margin-bottom: 20px;">
          <div slot="header">
            <span>添加任务到场景</span>
          </div>
          <el-form :inline="true">
            <el-form-item label="选择任务">
              <el-select
                v-model="newTask.taskId"
                placeholder="请选择任务"
                filterable
                style="width: 250px"
              >
                <el-option
                  v-for="task in availableTasks"
                  :key="task.id"
                  :label="`${task.title} (奖励: ${task.rewardPoints}分)`"
                  :value="task.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="优先级">
              <el-input-number v-model="newTask.priority" :min="0" :max="1000" style="width: 120px" />
            </el-form-item>
            <el-form-item label="位置">
              <el-input-number v-model="newTask.position" :min="1" :max="100" style="width: 120px" />
            </el-form-item>
            <el-form-item label="权重">
              <el-input-number v-model="newTask.weight" :min="0" :max="100" style="width: 120px" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-plus" @click="handleAddTask">
                添加
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 场景任务列表 -->
        <el-table
          v-loading="taskListLoading"
          :data="sceneTasks"
          border
          style="width: 100%"
          class="scene-task-table"
          row-key="taskId"
        >
          <el-table-column label="拖拽" width="60" align="center">
            <template>
              <i class="el-icon-rank drag-handle" style="cursor: move; font-size: 18px; color: #909399;" />
            </template>
          </el-table-column>
          <el-table-column label="任务ID" prop="taskId" width="80" align="center" />
          <el-table-column label="任务名称" min-width="200">
            <template slot-scope="{row}">
              <span>{{ row.task ? row.task.title : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="奖励积分" width="100" align="center">
            <template slot-scope="{row}">
              <span style="color: #E6A23C; font-weight: bold;">{{ row.task ? row.task.rewardPoints : 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="120" align="center">
            <template slot-scope="{row}">
              <el-input-number
                v-model="row.priority"
                :min="0"
                :max="1000"
                size="small"
                @change="handleUpdateTaskConfig(row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="位置" width="120" align="center">
            <template slot-scope="{row}">
              <el-input-number
                v-model="row.position"
                :min="1"
                :max="100"
                size="small"
                @change="handleUpdateTaskConfig(row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="权重" width="120" align="center">
            <template slot-scope="{row}">
              <el-input-number
                v-model="row.weight"
                :min="0"
                :max="100"
                size="small"
                @change="handleUpdateTaskConfig(row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" align="center">
            <template slot-scope="{row}">
              <el-button type="danger" size="mini" @click="handleRemoveTask(row)">
                移除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getSceneList, createScene, updateScene, deleteScene, getSceneTasks, addSceneTasks, updateSceneTask, removeSceneTask } from '@/api/scene'
import { getAppList } from '@/api/points/app'
import { getTasks } from '@/api/points/task'
import Pagination from '@/components/Pagination'
import Sortable from 'sortablejs'

export default {
  name: 'SceneManagement',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        page: 1,
        pageSize: 10,
        keyword: '',
        appId: null,
        status: null
      },
      apps: [],
      dialogFormVisible: false,
      dialogStatus: '',
      temp: {
        id: null,
        appId: null,
        code: '',
        name: '',
        description: '',
        triggerCondition: '',
        triggerFrequency: 'always',
        displayType: 'popup',
        priority: 100,
        status: 'active',
        config: {}
      },
      configJson: '',
      rules: {
        appId: [{ required: true, message: '请选择应用', trigger: 'change' }],
        code: [
          { required: true, message: '请输入场景代码', trigger: 'blur' },
          { pattern: /^[a-z_]+$/, message: '场景代码只能包含小写字母和下划线', trigger: 'blur' }
        ],
        name: [{ required: true, message: '请输入场景名称', trigger: 'blur' }],
        triggerFrequency: [{ required: true, message: '请选择触发频率', trigger: 'change' }],
        displayType: [{ required: true, message: '请选择展示类型', trigger: 'change' }]
      },
      taskDialogVisible: false,
      currentScene: null,
      sceneTasks: [],
      availableTasks: [],
      taskListLoading: false,
      newTask: {
        taskId: null,
        priority: 100,
        position: 1,
        weight: 10
      },
      sortable: null // 拖拽排序实例
    }
  },
  created() {
    this.getList()
    this.getApps()
  },
  beforeDestroy() {
    // 组件销毁时清理拖拽实例
    if (this.sortable) {
      this.sortable.destroy()
    }
  },
  watch: {
    taskDialogVisible(val) {
      if (!val && this.sortable) {
        // 对话框关闭时销毁拖拽实例
        this.sortable.destroy()
        this.sortable = null
      }
    }
  },
  methods: {
    async getList() {
      this.listLoading = true
      try {
        // 转换查询参数中的状态值：'active' -> 1, 'inactive' -> 0
        const queryParams = { ...this.listQuery }
        if (queryParams.status === 'active') {
          queryParams.status = 1
        } else if (queryParams.status === 'inactive') {
          queryParams.status = 0
        }

        const response = await getSceneList(queryParams)
        console.log('获取场景列表响应:', response)

        // 检查响应数据结构（注意：后端返回的是 scenes 而不是 list）
        if (response && response.data && response.data.scenes) {
          // 转换返回数据中的状态值：1 -> 'active', 0 -> 'inactive'
          this.list = response.data.scenes.map(item => ({
            ...item,
            status: item.status === 1 ? 'active' : 'inactive'
          }))
          this.total = response.data.total || 0
        } else {
          console.error('场景列表数据格式错误:', response)
          this.$message.warning('场景列表数据格式异常')
          this.list = []
          this.total = 0
        }
      } catch (error) {
        console.error('获取场景列表失败:', error)
        this.$message.error('获取场景列表失败')
        this.list = []
        this.total = 0
      } finally {
        this.listLoading = false
      }
    },
    async getApps() {
      try {
        const response = await getAppList({ page: 1, pageSize: 100 })
        console.log('获取应用列表响应:', response)

        // 检查响应数据结构
        if (response && response.data && response.data.list) {
          this.apps = response.data.list
        } else {
          console.error('应用列表数据格式错误:', response)
          this.$message.warning('应用列表数据格式异常')
          this.apps = []
        }
      } catch (error) {
        console.error('获取应用列表失败:', error)
        this.$message.error('获取应用列表失败')
        this.apps = []
      }
    },
    async getTasks() {
      try {
        const response = await getTasks({ page: 1, pageSize: 1000, status: 1 })
        console.log('获取任务列表响应:', response)

        // 访问正确的数据路径
        if (response && response.data && response.data.list) {
          this.availableTasks = response.data.list
        } else {
          console.error('任务列表数据格式错误:', response)
          this.availableTasks = []
        }
      } catch (error) {
        console.error('获取任务列表失败:', error)
        this.$message.error('获取任务列表失败')
        this.availableTasks = []
      }
    },
    handleFilter() {
      this.listQuery.page = 1
      this.getList()
    },
    getAppName(appId) {
      const app = this.apps.find(a => a.id === appId)
      return app ? app.name : '-'
    },
    resetTemp() {
      this.temp = {
        id: null,
        appId: null,
        code: '',
        name: '',
        description: '',
        triggerCondition: '',
        triggerFrequency: 'always',
        displayType: 'popup',
        priority: 100,
        status: 'active',
        config: {}
      }
      this.configJson = ''
    },
    handleCreate() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    handleEdit(row) {
      this.temp = {
        ...row,
        config: row.config || {},
        // 转换状态值：1 -> 'active', 0 -> 'inactive'
        status: row.status === 1 ? 'active' : 'inactive'
      }
      this.configJson = JSON.stringify(row.config || {}, null, 2)
      this.dialogStatus = 'update'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    createData() {
      this.$refs['dataForm'].validate(async(valid) => {
        if (valid) {
          try {
            // 解析配置 JSON
            if (this.configJson.trim()) {
              try {
                this.temp.config = JSON.parse(this.configJson)
              } catch (e) {
                this.$message.error('配置信息格式错误,请检查JSON格式')
                return
              }
            }

            // 转换状态值：'active' -> 1, 'inactive' -> 0
            const submitData = {
              ...this.temp,
              status: this.temp.status === 'active' ? 1 : 0
            }

            await createScene(submitData)
            this.dialogFormVisible = false
            this.$message.success('创建成功')
            this.getList()
          } catch (error) {
            this.$message.error(error.response?.data?.message || '创建失败')
          }
        }
      })
    },
    updateData() {
      this.$refs['dataForm'].validate(async(valid) => {
        if (valid) {
          try {
            // 解析配置 JSON
            if (this.configJson.trim()) {
              try {
                this.temp.config = JSON.parse(this.configJson)
              } catch (e) {
                this.$message.error('配置信息格式错误,请检查JSON格式')
                return
              }
            }

            const { id, ...updateData } = this.temp
            // 转换状态值：'active' -> 1, 'inactive' -> 0
            updateData.status = updateData.status === 'active' ? 1 : 0

            await updateScene(id, updateData)
            this.dialogFormVisible = false
            this.$message.success('更新成功')
            this.getList()
          } catch (error) {
            this.$message.error(error.response?.data?.message || '更新失败')
          }
        }
      })
    },
    handleDelete(row) {
      this.$confirm(`确定要删除场景 "${row.name}" 吗?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        try {
          await deleteScene(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (error) {
          this.$message.error(error.response?.data?.message || '删除失败')
        }
      })
    },
    async handleStatusChange(row) {
      try {
        // 转换状态值：'active' -> 1, 'inactive' -> 0
        const statusValue = row.status === 'active' ? 1 : 0
        await updateScene(row.id, { status: statusValue })
        this.$message.success('状态更新成功')
        this.getList()
      } catch (error) {
        this.$message.error('状态更新失败')
        // 恢复原状态
        row.status = row.status === 'active' ? 'inactive' : 'active'
      }
    },
    async handleManageTasks(row) {
      this.currentScene = row
      this.taskDialogVisible = true
      this.getTasks()
      await this.getSceneTaskList()
    },
    async getSceneTaskList() {
      if (!this.currentScene) return

      this.taskListLoading = true
      try {
        const response = await getSceneTasks(this.currentScene.id)
        console.log('获取场景任务列表响应:', response)

        // 后端返回格式: { code: 200, data: [...任务数组], message: '...' }
        if (response && response.data) {
          this.sceneTasks = response.data
          console.log('场景任务列表:', this.sceneTasks)
        } else {
          console.error('场景任务列表数据格式错误:', response)
          this.sceneTasks = []
        }
      } catch (error) {
        console.error('获取场景任务列表失败:', error)
        this.$message.error('获取场景任务列表失败')
        this.sceneTasks = []
      } finally {
        this.taskListLoading = false
        // 在数据加载完成后初始化拖拽排序
        this.$nextTick(() => {
          this.initSortable()
        })
      }
    },
    initSortable() {
      const el = document.querySelector('.scene-task-table .el-table__body-wrapper tbody')
      if (!el) return

      // 如果已经初始化过，先销毁
      if (this.sortable) {
        this.sortable.destroy()
      }

      this.sortable = Sortable.create(el, {
        animation: 150,
        handle: '.drag-handle', // 拖拽手柄
        ghostClass: 'sortable-ghost',
        onEnd: async(evt) => {
          const { oldIndex, newIndex } = evt

          if (oldIndex === newIndex) return

          // 更新本地数组顺序
          const movedItem = this.sceneTasks.splice(oldIndex, 1)[0]
          this.sceneTasks.splice(newIndex, 0, movedItem)

          // 批量更新所有任务的位置
          await this.batchUpdatePositions()
        }
      })
    },
    async batchUpdatePositions() {
      try {
        // 根据当前顺序更新所有任务的 position 字段
        const updates = this.sceneTasks.map((task, index) => ({
          taskId: task.taskId,
          position: index + 1,
          priority: task.priority,
          weight: task.weight
        }))

        console.log('批量更新任务位置:', updates)

        // 逐个更新（如果后端没有批量更新接口）
        for (const update of updates) {
          await updateSceneTask(this.currentScene.id, update.taskId, update)
        }

        this.$message.success('排序已保存')
      } catch (error) {
        console.error('更新排序失败:', error)
        this.$message.error('更新排序失败，请刷新页面')
        // 刷新列表恢复原状态
        await this.getSceneTaskList()
      }
    },
    async handleAddTask() {
      if (!this.newTask.taskId) {
        this.$message.warning('请选择任务')
        return
      }

      try {
        // 后端期望接收 tasks 数组格式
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
        this.newTask = {
          taskId: null,
          priority: 100,
          position: 1,
          weight: 10
        }
        await this.getSceneTaskList()
      } catch (error) {
        console.error('添加任务失败:', error)
        this.$message.error(error.response?.data?.message || '添加失败')
      }
    },
    async handleUpdateTaskConfig(row) {
      try {
        await updateSceneTask(this.currentScene.id, row.taskId, {
          priority: row.priority,
          position: row.position,
          weight: row.weight
        })
        this.$message.success('更新成功')
      } catch (error) {
        this.$message.error('更新失败')
        await this.getSceneTaskList()
      }
    },
    async handleRemoveTask(row) {
      this.$confirm('确定要从该场景中移除此任务吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        try {
          await removeSceneTask(this.currentScene.id, row.taskId)
          this.$message.success('移除成功')
          await this.getSceneTaskList()
        } catch (error) {
          this.$message.error(error.response?.data?.message || '移除失败')
        }
      })
    }
  }
}
</script>

<style scoped>
.scene-container {
  padding: 20px;
}

.filter-container {
  padding-bottom: 10px;
}

.filter-item {
  margin-right: 10px;
  margin-bottom: 10px;
}

/* 拖拽相关样式 */
.drag-handle {
  cursor: move;
}

.drag-handle:hover {
  color: #409EFF !important;
}

.sortable-ghost {
  opacity: 0.5;
  background-color: #f0f9ff;
}

/* 拖拽时的行样式 */
.scene-task-table >>> .el-table__body-wrapper tbody tr {
  transition: all 0.3s;
}

.scene-task-table >>> .sortable-ghost td {
  background-color: #f0f9ff !important;
}
</style>
