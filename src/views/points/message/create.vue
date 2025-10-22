<template>
  <div class="message-create-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <el-page-header @back="goBack" content="创建: 弹窗信息" />
    </div>

    <el-form ref="form" :model="form" :rules="rules" label-width="140px" class="message-form">
      <!-- 基本信息 -->
      <div class="form-section">
        <h3 class="section-title">基本信息</h3>

        <el-form-item label="选择应用" prop="app_id">
          <el-select v-model="form.app_id" placeholder="请选择应用" style="width: 100%">
            <el-option
              v-for="app in appList"
              :key="app.id"
              :label="app.name"
              :value="app.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="消息名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入消息名称" />
        </el-form-item>

        <el-form-item label="消息标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入消息标题" />
        </el-form-item>

        <el-form-item label="消息内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="4"
            placeholder="请输入消息内容"
          />
        </el-form-item>

        <el-form-item label="平台" prop="platform">
          <el-radio-group v-model="form.platform">
            <el-radio label="iOS">iOS</el-radio>
            <el-radio label="Android">Android</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>

      <!-- 触发设置 -->
      <div class="form-section">
        <h3 class="section-title">触发设置</h3>

        <el-form-item label="触发条件" prop="trigger_type">
          <el-select v-model="form.trigger_type" placeholder="请选择触发条件" style="width: 100%">
            <el-option label="应用启动时" value="app_launch" />
            <el-option label="完成任务后" value="task_completed" />
            <el-option label="获得积分后" value="points_earned" />
            <el-option label="自定义事件" value="custom_event" />
          </el-select>
        </el-form-item>

        <el-form-item label="显示频率">
          <el-radio-group v-model="form.frequency">
            <el-radio label="every_time">每次</el-radio>
            <el-radio label="once_per_day">每天一次</el-radio>
            <el-radio label="once_per_session">每个会话一次</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>

      <!-- 样式配置 -->
      <div class="form-section">
        <h3 class="section-title">样式配置</h3>

        <el-form-item label="按钮文本">
          <el-input v-model="form.button_text" placeholder="确定" />
        </el-form-item>

        <el-form-item label="按钮颜色">
          <el-color-picker v-model="form.button_color" />
        </el-form-item>

        <el-form-item label="背景颜色">
          <el-color-picker v-model="form.background_color" />
        </el-form-item>
      </div>

      <!-- 操作按钮 -->
      <div class="form-actions">
        <el-button type="primary" size="large" @click="handleSave">保存</el-button>
        <el-button size="large" @click="handleCancel">取消</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { getAppList } from '@/api/points/app'

export default {
  name: 'MessageCreate',
  data() {
    return {
      appList: [],

      form: {
        app_id: '',
        name: '',
        title: '',
        content: '',
        platform: 'iOS',
        trigger_type: '',
        frequency: 'every_time',
        button_text: '确定',
        button_color: '#409EFF',
        background_color: '#FFFFFF'
      },

      rules: {
        app_id: [{ required: true, message: '请选择应用', trigger: 'change' }],
        name: [{ required: true, message: '请输入消息名称', trigger: 'blur' }],
        title: [{ required: true, message: '请输入消息标题', trigger: 'blur' }],
        content: [{ required: true, message: '请输入消息内容', trigger: 'blur' }],
        trigger_type: [{ required: true, message: '请选择触发条件', trigger: 'change' }]
      }
    }
  },

  created() {
    this.fetchAppList()
  },

  methods: {
    async fetchAppList() {
      try {
        const response = await getAppList({ page: 1, pageSize: 100 })
        this.appList = response.data.list || []
      } catch (error) {
        console.error('获取应用列表失败:', error)
        this.$message.error('获取应用列表失败')
      }
    },

    handleSave() {
      this.$refs.form.validate(valid => {
        if (valid) {
          console.log('保存弹窗信息:', this.form)
          this.$message.success('弹窗信息创建成功')
          this.$router.push('/points/content')
        }
      })
    },

    handleCancel() {
      this.$router.back()
    },

    goBack() {
      this.$router.back()
    }
  }
}
</script>

<style lang="scss" scoped>
.message-create-container {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 50px);
}

.page-header {
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 4px;
}

.message-form {
  background: white;
  padding: 30px;
  border-radius: 4px;
  max-width: 900px;
}

.form-section {
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 1px solid #EBEEF5;

  &:last-of-type {
    border-bottom: none;
  }
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  border-bottom: 2px solid #409EFF;
}

.form-actions {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 2px solid #EBEEF5;
  text-align: left;

  .el-button {
    margin-right: 15px;
  }
}

@media (max-width: 768px) {
  .message-create-container {
    padding: 10px;
  }

  .message-form {
    padding: 20px 15px;
  }
}
</style>
