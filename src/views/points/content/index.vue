<template>
  <div class="content-creation-container">
    <!-- 顶部警告提示 -->
    <el-alert
      type="warning"
      :closable="false"
      class="top-alert"
    >
      <span style="display: flex; align-items: center;">
        <i class="el-icon-warning" style="margin-right: 8px;" />
        Your account is currently in review with a member of our team. Please ensure you have added at least one application along with its store URL.
      </span>
    </el-alert>

    <!-- 创建内容标题 -->
    <div class="page-header">
      <h2 class="page-title">创建内容</h2>
    </div>

    <!-- 内容卡片网格 -->
    <el-row :gutter="24" class="content-grid">
      <!-- 积分墙Plus -->
      <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
        <div class="content-card">
          <div class="card-header">
            <h3 class="card-title">积分墙Plus</h3>
          </div>
          <div class="card-body">
            <p class="card-description">
              让用户赚取自己生成的货币或用于应用内货币，即积分墙Plus货币为您的广告。访问您推广的广告，现在包括认证，现在会更轻松和用户体验化的测试化。
            </p>
            <el-button type="default" class="card-button" @click="handleCreateOfferwall">
              建立
            </el-button>
          </div>
          <div class="card-preview">
            <img
              src="../img/img_custom_offerwall.png"
              alt="积分墙Plus预览"
              class="preview-image"
            >
          </div>
        </div>
      </el-col>

      <!-- 弹窗信息 -->
      <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
        <div class="content-card">
          <div class="card-header">
            <h3 class="card-title">弹窗信息</h3>
          </div>
          <div class="card-body">
            <p class="card-description">
              在应用内给客户提供奖励通过使用我们的图标，这些灵活的可定义的呈现方式，使突变的您的用户对奖励机制的支持方法。
            </p>
            <el-button type="default" class="card-button" @click="handleCreateMessage">
              建立
            </el-button>
          </div>
          <div class="card-preview">
            <img
              src="../img/img_message_to_earn.gif"
              alt="弹窗信息预览"
              class="preview-image"
            >
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { getAppList } from '@/api/points/app'

export default {
  name: 'ContentCreation',
  data() {
    return {
      appList: []
    }
  },

  created() {
    this.fetchAppList()
  },

  methods: {
    // 获取应用列表
    async fetchAppList() {
      try {
        const response = await getAppList({ page: 1, pageSize: 100 })
        this.appList = response.data.list || []
      } catch (error) {
        console.error('获取应用列表失败:', error)
        this.$message.error('获取应用列表失败')
      }
    },

    // 创建积分墙Plus
    handleCreateOfferwall() {
      if (this.appList.length === 0) {
        this.$message.warning('请先创建应用')
        this.$router.push('/points/app')
        return
      }
      // 跳转到积分墙Plus创建页面
      this.$router.push('/points/offerwall/create')
    },

    // 创建弹窗信息
    handleCreateMessage() {
      if (this.appList.length === 0) {
        this.$message.warning('请先创建应用')
        this.$router.push('/points/app')
        return
      }
      // 跳转到弹窗信息创建页面
      this.$router.push('/points/message/create')
    }
  }
}
</script>

<style lang="scss" scoped>
.content-creation-container {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 50px);
}

.top-alert {
  margin-bottom: 20px;
  border-radius: 4px;

  ::v-deep .el-alert__content {
    display: flex;
    align-items: center;
  }
}

.page-header {
  margin-bottom: 30px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.content-grid {
  margin: 0 -12px;
}

.content-card {
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }
}

.card-header {
  padding: 20px 24px;
  border-bottom: 1px solid #EBEEF5;
}

.card-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.card-body {
  padding: 24px;
}

.card-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  margin-bottom: 20px;
  min-height: 80px;
}

.card-button {
  width: 100%;
  height: 40px;
  font-size: 16px;
  border-radius: 4px;

  &:hover {
    background-color: #409EFF;
    color: white;
    border-color: #409EFF;
  }
}

.card-preview {
  padding: 0 24px 24px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  background: linear-gradient(to bottom, #ffffff 0%, #f9f9f9 100%);
}

.preview-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

::v-deep .el-dialog__header {
  border-bottom: 1px solid #EBEEF5;
  padding: 20px 20px 15px;
}

::v-deep .el-dialog__title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

::v-deep .el-dialog__body {
  padding: 30px 20px;
}

.dialog-footer {
  text-align: right;
}

// 响应式设计
@media (max-width: 768px) {
  .content-creation-container {
    padding: 10px;
  }

  .page-title {
    font-size: 24px;
  }

  .card-description {
    min-height: auto;
  }

  .card-preview {
    min-height: 200px;
  }

  .preview-image {
    max-height: 250px;
  }
}
</style>
