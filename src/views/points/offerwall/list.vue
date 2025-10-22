<template>
  <div class="offerwall-list-container">
    <el-card class="box-card">
      <!-- 搜索栏 -->
      <div class="filter-container">
        <el-input
          v-model="listQuery.keyword"
          placeholder="搜索积分墙名称"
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
          v-model="listQuery.platform"
          placeholder="平台"
          clearable
          style="width: 120px"
          class="filter-item"
          @change="handleFilter"
        >
          <el-option label="iOS" value="ios" />
          <el-option label="Android" value="android" />
        </el-select>
        <el-select
          v-model="listQuery.status"
          placeholder="状态"
          clearable
          style="width: 120px"
          class="filter-item"
          @change="handleFilter"
        >
          <el-option label="草稿" :value="0" />
          <el-option label="待审核" :value="1" />
          <el-option label="已锁定" :value="2" />
          <el-option label="已拒绝" :value="3" />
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
          创建积分墙
        </el-button>
      </div>

      <!-- 调试信息 (开发环境显示) -->
      <el-alert
        v-if="!listLoading"
        type="info"
        :closable="false"
        style="margin-top: 10px;"
      >
        <span>数据状态: 共 {{ total }} 条记录 | 当前显示 {{ list.length }} 条 | 加载状态: {{ listLoading ? '加载中' : '已完成' }}</span>
      </el-alert>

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
        <el-table-column label="积分墙名称" min-width="150">
          <template slot-scope="{row}">
            <span style="font-weight: bold;">{{ row.name || '未命名' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="所属应用" align="center" width="150">
          <template slot-scope="{row}">
            <span>{{ row.app ? row.app.name : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="平台" align="center" width="100">
          <template slot-scope="{row}">
            <el-tag v-if="row.platform && row.platform.toLowerCase() === 'ios'" type="primary">iOS</el-tag>
            <el-tag v-else-if="row.platform && row.platform.toLowerCase() === 'android'" type="success">Android</el-tag>
            <el-tag v-else type="info">{{ row.platform || '未知' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="版本" prop="version" align="center" width="80" />
        <el-table-column label="状态" align="center" width="100">
          <template slot-scope="{row}">
            <el-tag v-if="row.status === 0" type="info">草稿</el-tag>
            <el-tag v-else-if="row.status === 1" type="warning">待审核</el-tag>
            <el-tag v-else-if="row.status === 2" type="success">已锁定</el-tag>
            <el-tag v-else-if="row.status === 3" type="danger">已拒绝</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当前模板样式" align="center" width="120">
          <template slot-scope="{row}">
            <el-tag v-if="row.theme === 'clean'" type="success">Clean</el-tag>
            <el-tag v-else-if="row.theme === 'bw'" type="info">黑白</el-tag>
            <el-tag v-else-if="row.theme === 'deep_blue'" type="primary">深蓝</el-tag>
            <el-tag v-else-if="row.theme === 'tappy'" type="warning">Tappy</el-tag>
            <el-tag v-else-if="row.theme === 'tapout'" type="danger">Tapout</el-tag>
            <el-tag v-else>{{ row.theme || '默认' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="位置配置" align="center" width="100">
          <template slot-scope="{row}">
            <el-tag v-if="row.positions && row.positions.length > 0" type="success">
              {{ row.positions.length }} 个
            </el-tag>
            <el-tag v-else type="info">未配置</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" width="160">
          <template slot-scope="{row}">
            <span>{{ row.createdAt | formatDate }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="280" fixed="right">
          <template slot-scope="{row}">
            <el-button type="primary" size="mini" @click="handleView(row)">
              查看
            </el-button>
            <el-button
              type="warning"
              size="mini"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="success"
              size="mini"
              @click="handleSubmitAudit(row)"
            >
              提交审核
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

    <!-- 查看详情对话框 -->
    <el-dialog
      title="积分墙详情"
      :visible.sync="detailDialogVisible"
      width="900px"
    >
      <div v-if="currentOfferwall" class="detail-content">
        <!-- 基本信息 -->
        <el-card class="detail-card" shadow="never">
          <div slot="header" class="detail-card-header">
            <span>基本信息</span>
          </div>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">配置ID:</span>
                <span class="detail-value">{{ currentOfferwall.id }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">积分墙名称:</span>
                <span class="detail-value">{{ currentOfferwall.name || '未命名' }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">所属应用:</span>
                <span class="detail-value">{{ currentOfferwall.app ? currentOfferwall.app.name : '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20" style="margin-top: 15px;">
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">平台:</span>
                <el-tag v-if="currentOfferwall.platform && currentOfferwall.platform.toLowerCase() === 'ios'" type="primary" size="small">iOS</el-tag>
                <el-tag v-else-if="currentOfferwall.platform && currentOfferwall.platform.toLowerCase() === 'android'" type="success" size="small">Android</el-tag>
                <el-tag v-else type="info" size="small">{{ currentOfferwall.platform || '未知' }}</el-tag>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">状态:</span>
                <el-tag v-if="currentOfferwall.status === 0" type="info" size="small">草稿</el-tag>
                <el-tag v-else-if="currentOfferwall.status === 1" type="warning" size="small">待审核</el-tag>
                <el-tag v-else-if="currentOfferwall.status === 2" type="success" size="small">已锁定</el-tag>
                <el-tag v-else-if="currentOfferwall.status === 3" type="danger" size="small">已拒绝</el-tag>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">创建时间:</span>
                <span class="detail-value">{{ currentOfferwall.createdAt | formatDate }}</span>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- 当前模板样式预览 -->
        <el-card class="detail-card" shadow="never" style="margin-top: 15px;">
          <div slot="header" class="detail-card-header">
            <span>模板样式预览</span>
            <el-tag :type="getThemeTagType(currentOfferwall.theme)" size="small" style="margin-left: 10px;">
              {{ getThemeName(currentOfferwall.theme) }}
            </el-tag>
          </div>

          <!-- 使用 ThemeSelector 组件显示实际预览 -->
          <theme-preview
            :theme="currentOfferwall.theme"
            :custom-colors="getCustomColors(currentOfferwall)"
          />
        </el-card>

        <!-- 虚拟货币配置 -->
        <el-card class="detail-card" shadow="never" style="margin-top: 15px;">
          <div slot="header" class="detail-card-header">
            <span>虚拟货币配置</span>
          </div>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">货币类型:</span>
                <span class="detail-value">{{ getCurrencyTypeName(currentOfferwall.currency_type) }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">汇率类型:</span>
                <span class="detail-value">{{ getExchangeRateTypeName(currentOfferwall.exchange_rate_type) }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">汇率值:</span>
                <span class="detail-value">{{ currentOfferwall.exchange_rate_value || '1.0' }}</span>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- 展示位置 -->
        <el-card class="detail-card" shadow="never" style="margin-top: 15px;">
          <div slot="header" class="detail-card-header">
            <span>展示位置配置 ({{ currentOfferwall.positions ? currentOfferwall.positions.length : 0 }} 个)</span>
          </div>
          <div v-if="currentOfferwall.positions && currentOfferwall.positions.length > 0" class="position-tags">
            <el-tag
              v-for="(position, index) in currentOfferwall.positions"
              :key="index"
              type="primary"
              style="margin-right: 10px; margin-bottom: 10px;"
            >
              {{ getPositionName(position) }}
            </el-tag>
          </div>
          <el-alert v-else type="info" title="暂无位置配置" :closable="false" />
        </el-card>

        <!-- 高级设置 -->
        <el-card class="detail-card" shadow="never" style="margin-top: 15px;">
          <div slot="header" class="detail-card-header">
            <span>高级设置</span>
          </div>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">自动刷新:</span>
                <el-tag :type="currentOfferwall.auto_refresh ? 'success' : 'info'" size="small">
                  {{ currentOfferwall.auto_refresh ? '开启' : '关闭' }}
                </el-tag>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">显示数量:</span>
                <span class="detail-value">{{ currentOfferwall.display_count || 10 }} 个</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="detail-item">
                <span class="detail-label">测试模式:</span>
                <el-tag :type="currentOfferwall.is_test ? 'warning' : 'success'" size="small">
                  {{ currentOfferwall.is_test ? '是' : '否' }}
                </el-tag>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getOfferwallConfigList, deleteOfferwallConfig, lockOfferwallConfig } from '@/api/offerwallConfig'
import { getAppList } from '@/api/points/app'
import Pagination from '@/components/Pagination'
import ThemePreview from './components/ThemePreview'

export default {
  name: 'OfferwallList',
  components: { Pagination, ThemePreview },
  filters: {
    formatDate(value) {
      if (!value) return '-'
      const date = new Date(value)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  },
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
        platform: null,
        status: null
      },
      apps: [],
      detailDialogVisible: false,
      currentOfferwall: null
    }
  },
  created() {
    this.getList()
    this.getApps()
  },
  methods: {
    async getList() {
      this.listLoading = true
      try {
        // response 已经被拦截器处理过，直接是 { code: 200, message: '操作成功', data: { list, total } }
        const response = await getOfferwallConfigList(this.listQuery)
        console.log('===== 积分墙列表数据 =====')
        console.log('完整响应:', response)
        console.log('响应数据部分:', response.data)
        console.log('列表数据:', response.data.list)
        console.log('总数:', response.data.total)
        console.log('列表长度:', response.data.list ? response.data.list.length : 0)

        // 响应拦截器已经处理过，结构是: { code: 200, data: { list: [], total: 0 } }
        this.list = response.data.list || []
        this.total = response.data.total || 0

        console.log('Vue data.list:', this.list)
        console.log('Vue data.total:', this.total)
      } catch (error) {
        console.error('获取积分墙列表失败:', error)
        console.error('错误详情:', error.message)
        this.$message.error('获取积分墙列表失败: ' + (error.message || '未知错误'))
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
    handleFilter() {
      this.listQuery.page = 1
      this.getList()
    },
    handleCreate() {
      this.$router.push('/points/offerwall/create')
    },
    handleView(row) {
      this.currentOfferwall = row
      this.detailDialogVisible = true
    },
    handleEdit(row) {
      this.$router.push({
        path: '/points/offerwall/create',
        query: { id: row.id }
      })
    },
    async handleSubmitAudit(row) {
      this.$confirm('确定要锁定配置吗？锁定后配置将发布到客户端', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        try {
          await lockOfferwallConfig(row.id)
          this.$message.success('锁定成功')
          this.getList()
        } catch (error) {
          this.$message.error(error.response?.data?.message || '锁定失败')
        }
      })
    },
    handleDelete(row) {
      this.$confirm(`确定要删除积分墙 "${row.name || '未命名'}" 吗?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        try {
          await deleteOfferwallConfig(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (error) {
          this.$message.error(error.response?.data?.message || '删除失败')
        }
      })
    },
    getUiConfigValue(path, defaultValue) {
      if (!this.currentOfferwall || !this.currentOfferwall.uiConfig) {
        return defaultValue
      }
      const keys = path.split('.')
      let value = this.currentOfferwall.uiConfig
      for (const key of keys) {
        if (value && typeof value === 'object' && key in value) {
          value = value[key]
        } else {
          return defaultValue
        }
      }
      return value || defaultValue
    },
    getCurrencyTypeName(type) {
      const map = {
        'coin': '金币',
        'points': '积分',
        'diamond': '钻石',
        'gem': '宝石'
      }
      return map[type] || type || '-'
    },
    getExchangeRateTypeName(type) {
      const map = {
        'default': '默认',
        'custom': '自定义',
        'tiered': '分级',
        'percentage': '百分比'
      }
      return map[type] || type || '默认'
    },
    getPositionName(position) {
      const map = {
        'app_launch': '应用启动',
        'main_menu': '主菜单',
        'after_level': '关卡后',
        'store': '商店',
        'settings': '设置',
        'pause_menu': '暂停菜单',
        'game_over': '游戏结束'
      }
      return map[position] || position
    },
    getThemeName(theme) {
      const map = {
        'clean': 'Clean 主题',
        'bw': '黑白主题',
        'deep_blue': '深蓝主题',
        'tappy': 'Tappy 主题',
        'tapout': 'Tapout 主题'
      }
      return map[theme] || theme || '默认主题'
    },
    getThemeTagType(theme) {
      const map = {
        'clean': 'success',
        'bw': 'info',
        'deep_blue': 'primary',
        'tappy': 'warning',
        'tapout': 'danger'
      }
      return map[theme] || ''
    },
    getCustomColors(offerwall) {
      if (!offerwall) return {}
      return {
        title_color: offerwall.title_color,
        title_bg: offerwall.title_bg,
        ad_text_color: offerwall.ad_text_color,
        ad_content_color: offerwall.ad_content_color,
        ad_button_text_color: offerwall.ad_button_text_color,
        ad_button_color: offerwall.ad_button_color,
        ad_bg_color: offerwall.ad_bg_color,
        ad_inner_bg: offerwall.ad_inner_bg,
        vc_reward_color: offerwall.vc_reward_color,
        background_color: offerwall.background_color
      }
    }
  }
}
</script>

<style scoped>
.offerwall-list-container {
  padding: 20px;
}

.filter-container {
  padding-bottom: 10px;
}

.filter-item {
  margin-right: 10px;
  margin-bottom: 10px;
}

.detail-content {
  padding: 0;
}

.detail-card {
  margin-bottom: 0;
  border: 1px solid #ebeef5;
}

.detail-card-header {
  font-weight: 600;
  font-size: 15px;
  color: #303133;
}

.detail-item {
  display: flex;
  align-items: center;
  min-height: 32px;
}

.detail-label {
  color: #606266;
  font-size: 14px;
  margin-right: 8px;
  min-width: 80px;
}

.detail-value {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

/* 主题样式预览 */
.theme-preview {
  width: 100%;
}

.theme-info {
  margin-bottom: 20px;
}

.theme-name {
  font-size: 16px;
  font-weight: 600;
}

.color-config-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.color-item {
  display: flex;
  flex-direction: column;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}

.color-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.color-display {
  display: flex;
  align-items: center;
}

.color-box {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  margin-right: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.color-code {
  font-size: 12px;
  color: #909399;
  font-family: 'Courier New', monospace;
}

/* 位置标签 */
.position-tags {
  display: flex;
  flex-wrap: wrap;
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .color-config-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .color-config-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
