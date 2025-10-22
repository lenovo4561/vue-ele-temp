<template>
  <div class="app-container">
    <!-- 顶部操作栏 -->
    <div class="filter-container">
      <el-input
        v-model="listQuery.keyword"
        placeholder="搜索应用名称或包名"
        style="width: 200px;"
        class="filter-item"
        @keyup.enter.native="handleFilter"
      />
      <el-select
        v-model="listQuery.platform"
        placeholder="平台"
        clearable
        style="width: 120px"
        class="filter-item"
      >
        <el-option label="Android" value="android" />
        <el-option label="iOS" value="ios" />
        <el-option label="Web" value="web" />
      </el-select>
      <el-select
        v-model="listQuery.status"
        placeholder="状态"
        clearable
        style="width: 120px"
        class="filter-item"
      >
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
      </el-select>
      <el-button class="filter-item" type="primary" icon="el-icon-search" @click="handleFilter">
        搜索
      </el-button>
      <el-button class="filter-item" style="margin-left: 10px;" type="success" icon="el-icon-plus" @click="handleCreate">
        添加应用
      </el-button>
      <div style="margin-top: 10px; font-size: 12px; color: #909399;">
        <i class="el-icon-info" /> 提示: 每个应用都有独立的任务、广告和签到配置
      </div>
    </div>

    <!-- 应用列表 -->
    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column label="ID" prop="id" align="center" width="80">
        <template slot-scope="{row}">
          <span>{{ row.id }}</span>
        </template>
      </el-table-column>

      <el-table-column label="应用信息" min-width="250">
        <template slot-scope="{row}">
          <div style="display: flex; align-items: center;">
            <el-avatar v-if="row.icon_url" :src="row.icon_url" :size="50" style="margin-right: 12px;" />
            <el-avatar v-else icon="el-icon-mobile-phone" :size="50" style="margin-right: 12px; background: #f0f0f0; color: #999;" />
            <div style="flex: 1;">
              <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">{{ row.name }}</div>
              <div style="font-size: 12px; color: #999;">{{ row.package_name }}</div>
              <div v-if="row.extra_config && row.extra_config.store_url" style="margin-top: 4px;">
                <el-link :href="row.extra_config.store_url" target="_blank" type="primary" :underline="false" style="font-size: 12px;">
                  <i class="el-icon-link" /> Store链接
                </el-link>
              </div>
              <div v-else-if="row.extra_config && row.extra_config.not_in_store" style="margin-top: 4px;">
                <el-tag size="mini" type="info">测试应用</el-tag>
              </div>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="平台" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag v-if="row.platform === 'android'" type="success">Android</el-tag>
          <el-tag v-else-if="row.platform === 'ios'" type="primary">iOS</el-tag>
          <el-tag v-else type="info">Web</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="APP密钥" min-width="150">
        <template slot-scope="{row}">
          <div style="font-family: monospace; font-size: 12px;">
            {{ row.app_key }}
            <el-button type="text" size="mini" @click="handleCopy(row.app_key)">
              <i class="el-icon-copy-document" />
            </el-button>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="客户" align="center" width="120">
        <template slot-scope="{row}">
          <span v-if="row.client">{{ row.client.username }}</span>
        </template>
      </el-table-column>

      <el-table-column label="配置" align="center" width="220">
        <template slot-scope="{row}">
          <div style="font-size: 12px;">
            <el-tag v-if="row.extra_config && row.extra_config.orientation" size="mini" style="margin: 2px;">
              {{ row.extra_config.orientation === 'landscape' ? '横屏' : row.extra_config.orientation === 'portrait' ? '竖屏' : '自适应' }}
            </el-tag>
            <el-tag v-if="row.extra_config && row.extra_config.category" size="mini" type="info" style="margin: 2px;">
              {{ getCategoryName(row.extra_config.category) }}
            </el-tag>
            <el-tag v-if="row.extra_config && row.extra_config.currency" size="mini" type="success" style="margin: 2px;">
              {{ row.extra_config.currency }}
            </el-tag>
          </div>
          <div style="font-size: 12px; color: #999; margin-top: 4px;">
            <el-tag v-if="row.enable_whitelist" size="mini" type="warning">白名单</el-tag>
            <el-tag v-if="row.enable_statistics" size="mini" type="success">统计</el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="状态" align="center" width="100">
        <template slot-scope="{row}">
          <el-switch
            v-model="row.status"
            :active-value="1"
            :inactive-value="0"
            @change="handleStatusChange(row)"
          />
        </template>
      </el-table-column>

      <el-table-column label="创建时间" align="center" width="160">
        <template slot-scope="{row}">
          <span>{{ row.created_at | parseTime('{y}-{m}-{d} {h}:{i}') }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="260" fixed="right">
        <template slot-scope="{row}">
          <el-button type="primary" size="mini" @click="handleUpdate(row)">
            编辑
          </el-button>
          <el-button type="info" size="mini" @click="handleConfig(row)">
            配置
          </el-button>
          <el-button type="warning" size="mini" @click="handleResetKey(row)">
            重置密钥
          </el-button>
          <el-button type="danger" size="mini" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="listQuery.page"
      :limit.sync="listQuery.pageSize"
      @pagination="getList"
    />

    <!-- 创建/编辑对话框 - 参照TapJoy设计 -->
    <el-dialog :title="dialogStatus === 'create' ? '创建您的App' : '编辑应用'" :visible.sync="dialogFormVisible" width="700px">
      <div style="margin-bottom: 20px; color: #666;">
        <i class="el-icon-info" /> 告知您的app平台
      </div>

      <!-- 平台选择标签页 -->
      <el-tabs v-model="temp.platform" type="card" style="margin-bottom: 20px;">
        <el-tab-pane label="iOS" name="ios">
          <i class="el-icon-mobile" /> iOS
        </el-tab-pane>
        <el-tab-pane label="Android" name="android">
          <i class="el-icon-mobile-phone" /> Android
        </el-tab-pane>
        <el-tab-pane label="Web" name="web">
          <i class="el-icon-monitor" /> Web
        </el-tab-pane>
      </el-tabs>

      <el-form ref="dataForm" :rules="rules" :model="temp" label-position="left" label-width="120px">
        <!-- 应用名称 -->
        <el-form-item label="应用名称" prop="name">
          <el-input v-model="temp.name" placeholder="请输入应用名称" />
        </el-form-item>

        <!-- 包名/Bundle ID -->
        <el-form-item :label="temp.platform === 'ios' ? 'Bundle ID' : temp.platform === 'android' ? 'Package Name' : 'App URL'" prop="package_name">
          <el-input
            v-model="temp.package_name"
            :placeholder="temp.platform === 'ios' ? 'com.example.app' : temp.platform === 'android' ? 'com.example.app' : 'https://example.com'"
          />
        </el-form-item>

        <!-- 应用方向 -->
        <el-form-item label="应用方向">
          <el-select v-model="temp.orientation" placeholder="请选择方向" style="width: 100%;">
            <el-option label="横屏" value="landscape" />
            <el-option label="竖屏" value="portrait" />
            <el-option label="两者皆可" value="both" />
          </el-select>
        </el-form-item>

        <!-- 平台类型 -->
        <el-form-item label="平台">
          <el-select v-model="temp.category" placeholder="请选择平台类型" style="width: 100%;">
            <el-option label="游戏" value="game" />
            <el-option label="社交" value="social" />
            <el-option label="工具" value="utility" />
            <el-option label="娱乐" value="entertainment" />
            <el-option label="教育" value="education" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>

        <!-- 货币单位 -->
        <el-form-item label="货币单位">
          <el-select v-model="temp.currency" placeholder="请选择货币" style="width: 100%;">
            <el-option label="USD ($)" value="USD" />
            <el-option label="KRW (₩)" value="KRW" />
            <el-option label="CNY (¥)" value="CNY" />
            <el-option label="JPY (¥)" value="JPY" />
            <el-option label="EUR (€)" value="EUR" />
            <el-option label="GBP (£)" value="GBP" />
          </el-select>
        </el-form-item>

        <!-- App Store URL -->
        <el-form-item label="App Store URL">
          <el-input
            v-model="temp.store_url"
            :placeholder="temp.platform === 'ios' ? 'https://apps.apple.com/...' : temp.platform === 'android' ? 'https://play.google.com/...' : 'https://...'"
          />
          <div style="font-size: 12px; color: #999; margin-top: 5px;">
            <el-checkbox v-model="temp.not_in_store">This app is not in the App Store yet / Test App</el-checkbox>
          </div>
        </el-form-item>

        <!-- 应用图标 -->
        <el-form-item label="应用图标">
          <el-input v-model="temp.icon_url" placeholder="https://example.com/icon.png" />
          <div style="font-size: 12px; color: #999; margin-top: 5px;">
            建议尺寸: 512x512px, PNG格式
          </div>
        </el-form-item>

        <!-- 回调地址 -->
        <el-form-item label="回调地址">
          <el-input v-model="temp.callback_url" placeholder="https://example.com/api/task/callback" />
          <div style="font-size: 12px; color: #999; margin-top: 5px;">
            用于任务完成后通知应用服务器，接收金币奖励通知（可选）
          </div>
        </el-form-item>

        <!-- COPPA合规 -->
        <el-form-item label="COPPA合规">
          <el-select v-model="temp.coppa_compliant" placeholder="请选择" style="width: 100%;">
            <el-option label="是 - 面向13岁以下儿童" :value="1" />
            <el-option label="否 - 不面向13岁以下儿童" :value="0" />
          </el-select>
          <div style="font-size: 12px; color: #999; margin-top: 5px;">
            COPPA: 儿童在线隐私保护法案
          </div>
        </el-form-item>

        <!-- 客户ID (仅管理员可见) -->
        <el-form-item label="所属客户" prop="client_id">
          <el-input-number v-model="temp.client_id" :min="1" />
        </el-form-item>

        <!-- 备注 -->
        <el-form-item label="备注">
          <el-input v-model="temp.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>

        <!-- Unity Terms of Service -->
        <div style="font-size: 12px; color: #666; margin-top: 20px; padding: 10px; background: #f5f5f5; border-radius: 4px;">
          <i class="el-icon-info" /> 提交即表示您同意我们的
          <el-link type="primary" href="#" target="_blank">服务条款</el-link>
        </div>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="dialogStatus==='create'?createData():updateData()">
          {{ dialogStatus === 'create' ? '提交创建' : '保存修改' }}
        </el-button>
      </div>
    </el-dialog>

    <!-- 配置对话框 -->
    <el-dialog title="积分墙配置" :visible.sync="configDialogVisible" width="700px">
      <el-form ref="configForm" :model="configTemp" label-position="left" label-width="120px">
        <el-form-item label="启用白名单">
          <el-switch v-model="configTemp.enable_whitelist" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item v-if="configTemp.enable_whitelist" label="IP白名单">
          <el-input
            v-model="configTemp.ip_whitelist"
            type="textarea"
            :rows="3"
            placeholder="多个IP用逗号分隔，如: 192.168.1.1, 192.168.1.2"
          />
          <div style="font-size: 12px; color: #999; margin-top: 5px;">
            提示：启用白名单后，只有白名单中的IP才能访问该应用的积分墙
          </div>
        </el-form-item>
        <el-form-item label="启用统计">
          <el-switch v-model="configTemp.enable_statistics" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item label="默认语言">
          <el-select v-model="configTemp.default_language" placeholder="请选择默认语言" style="width: 100%;">
            <el-option label="简体中文" value="zh_CN" />
            <el-option label="繁体中文" value="zh_TW" />
            <el-option label="英语" value="en_US" />
            <el-option label="日语" value="ja_JP" />
            <el-option label="韩语" value="ko_KR" />
          </el-select>
        </el-form-item>
        <el-form-item label="默认地区">
          <el-select v-model="configTemp.default_region" placeholder="请选择默认地区" style="width: 100%;">
            <el-option label="中国大陆" value="CN" />
            <el-option label="中国香港" value="HK" />
            <el-option label="中国台湾" value="TW" />
            <el-option label="美国" value="US" />
            <el-option label="日本" value="JP" />
            <el-option label="韩国" value="KR" />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="configDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveConfig">保存配置</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getAppList,
  createApp,
  updateApp,
  deleteApp,
  updateAppStatus,
  updatePointsWallConfig,
  resetAppKey
} from '@/api/points/app'
import Pagination from '@/components/Pagination'

export default {
  name: 'AppManagement',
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
        platform: '',
        status: undefined
      },
      temp: {
        id: undefined,
        name: '',
        package_name: '',
        platform: 'ios',
        icon_url: '',
        callback_url: '',
        client_id: 1,
        orientation: 'portrait',
        category: 'game',
        currency: 'USD',
        store_url: '',
        not_in_store: false,
        coppa_compliant: 0,
        remark: ''
      },
      configTemp: {
        enable_whitelist: 0,
        ip_whitelist: '',
        enable_statistics: 1,
        default_language: 'zh_CN',
        default_region: 'CN'
      },
      dialogFormVisible: false,
      configDialogVisible: false,
      dialogStatus: '',
      rules: {
        name: [{ required: true, message: '请输入应用名称', trigger: 'blur' }],
        package_name: [{ required: true, message: '请输入包名', trigger: 'blur' }],
        platform: [{ required: true, message: '请选择平台', trigger: 'change' }],
        client_id: [{ required: true, message: '请输入客户ID', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    getList() {
      this.listLoading = true
      getAppList(this.listQuery).then(response => {
        this.list = response.data.list || []
        this.total = response.data.total || 0
        this.listLoading = false
      }).catch(() => {
        this.list = []
        this.total = 0
        this.listLoading = false
      })
    },
    handleFilter() {
      this.listQuery.page = 1
      this.getList()
    },
    resetTemp() {
      this.temp = {
        id: undefined,
        name: '',
        package_name: '',
        platform: 'ios',
        icon_url: '',
        callback_url: '',
        client_id: 1,
        orientation: 'portrait',
        category: 'game',
        currency: 'USD',
        store_url: '',
        not_in_store: false,
        coppa_compliant: 0,
        remark: ''
      }
    },
    handleCreate() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    createData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          // 将额外字段放入extra_config
          const submitData = {
            name: this.temp.name,
            package_name: this.temp.package_name,
            platform: this.temp.platform,
            icon_url: this.temp.icon_url,
            callback_url: this.temp.callback_url,
            client_id: this.temp.client_id,
            remark: this.temp.remark,
            extra_config: {
              orientation: this.temp.orientation,
              category: this.temp.category,
              currency: this.temp.currency,
              store_url: this.temp.store_url,
              not_in_store: this.temp.not_in_store,
              coppa_compliant: this.temp.coppa_compliant
            }
          }

          console.log('提交数据:', submitData)

          createApp(submitData).then((response) => {
            console.log('创建成功:', response)
            this.dialogFormVisible = false
            this.$message({
              message: '创建成功',
              type: 'success'
            })
            this.getList()
          }).catch(error => {
            console.error('创建失败:', error)
            this.$message({
              message: error.message || '创建失败，请检查控制台',
              type: 'error',
              duration: 5000
            })
          })
        } else {
          console.log('表单验证失败')
          this.$message({
            message: '请填写必填项',
            type: 'warning'
          })
        }
      })
    },
    handleUpdate(row) {
      this.temp = Object.assign({}, row)

      // 从extra_config中恢复额外字段
      if (row.extra_config) {
        this.temp.orientation = row.extra_config.orientation || 'portrait'
        this.temp.category = row.extra_config.category || 'game'
        this.temp.currency = row.extra_config.currency || 'USD'
        this.temp.store_url = row.extra_config.store_url || ''
        this.temp.not_in_store = row.extra_config.not_in_store || false
        this.temp.coppa_compliant = row.extra_config.coppa_compliant || 0
      }

      this.dialogStatus = 'update'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    updateData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          // 将额外字段放入extra_config
          const submitData = {
            name: this.temp.name,
            package_name: this.temp.package_name,
            platform: this.temp.platform,
            icon_url: this.temp.icon_url,
            callback_url: this.temp.callback_url,
            client_id: this.temp.client_id,
            remark: this.temp.remark,
            extra_config: {
              orientation: this.temp.orientation,
              category: this.temp.category,
              currency: this.temp.currency,
              store_url: this.temp.store_url,
              not_in_store: this.temp.not_in_store,
              coppa_compliant: this.temp.coppa_compliant
            }
          }

          updateApp(this.temp.id, submitData).then(() => {
            this.dialogFormVisible = false
            this.$message({
              message: '更新成功',
              type: 'success'
            })
            this.getList()
          })
        }
      })
    },
    handleDelete(row) {
      this.$confirm('确定要删除该应用吗? 这将删除所有关联的任务和配置!', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteApp(row.id).then(() => {
          this.$message({
            message: '删除成功',
            type: 'success'
          })
          this.getList()
        })
      })
    },
    handleStatusChange(row) {
      const originalStatus = row.status
      updateAppStatus(row.id, row.status).then(() => {
        this.$message({
          message: '状态更新成功',
          type: 'success'
        })
      }).catch(() => {
        row.status = originalStatus === 1 ? 0 : 1
      })
    },
    handleConfig(row) {
      this.configTemp = {
        id: row.id,
        enable_whitelist: row.enable_whitelist,
        ip_whitelist: row.ip_whitelist || '',
        enable_statistics: row.enable_statistics,
        default_language: row.default_language,
        default_region: row.default_region
      }
      this.configDialogVisible = true
    },
    saveConfig() {
      const { id, ...config } = this.configTemp
      updatePointsWallConfig(id, config).then(() => {
        this.configDialogVisible = false
        this.$message({
          message: '配置保存成功',
          type: 'success'
        })
        this.getList()
      })
    },
    handleResetKey(row) {
      this.$confirm('确定要重置该应用的密钥吗? 重置后需要更新客户端配置!', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        resetAppKey(row.id).then(() => {
          this.$message({
            message: '密钥重置成功',
            type: 'success'
          })
          this.getList()
        })
      })
    },
    handleCopy(text) {
      const input = document.createElement('input')
      input.value = text
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      this.$message({
        message: '复制成功',
        type: 'success'
      })
    },
    getCategoryName(category) {
      const categoryMap = {
        game: '游戏',
        social: '社交',
        utility: '工具',
        entertainment: '娱乐',
        education: '教育',
        other: '其他'
      }
      return categoryMap[category] || category
    }
  }
}
</script>

<style scoped>
.filter-container {
  padding-bottom: 20px;
}
.filter-item {
  margin-right: 10px;
}

/* TapJoy风格的对话框样式 */
::v-deep .el-dialog__header {
  border-bottom: 1px solid #e8e8e8;
  padding: 20px;
}

::v-deep .el-dialog__title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

::v-deep .el-dialog__body {
  padding: 20px 30px;
}

::v-deep .el-tabs__item {
  font-size: 14px;
  padding: 0 30px;
}

::v-deep .el-tabs__item.is-active {
  color: #409EFF;
  font-weight: 500;
}

::v-deep .el-form-item__label {
  font-weight: 500;
  color: #606266;
}

::v-deep .el-input__inner,
::v-deep .el-textarea__inner {
  border-radius: 4px;
}

::v-deep .el-select {
  width: 100%;
}
</style>
