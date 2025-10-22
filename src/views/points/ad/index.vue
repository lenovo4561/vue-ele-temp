<template>
  <div class="ad-container">
    <el-card class="box-card">
      <!-- 搜索栏 -->
      <div class="filter-container">
        <el-input
          v-model="listQuery.keyword"
          placeholder="搜索广告名称"
          style="width: 200px;"
          class="filter-item"
          @keyup.enter.native="handleFilter"
        />
        <el-select
          v-model="listQuery.adType"
          placeholder="广告类型"
          clearable
          style="width: 150px"
          class="filter-item"
        >
          <el-option label="视频广告" value="video" />
          <el-option label="插屏广告" value="interstitial" />
          <el-option label="横幅广告" value="banner" />
          <el-option label="激励视频" value="rewarded_video" />
        </el-select>
        <el-select
          v-model="listQuery.status"
          placeholder="状态"
          clearable
          style="width: 120px"
          class="filter-item"
        >
          <el-option label="启用" value="active" />
          <el-option label="禁用" value="inactive" />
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
          新建广告
        </el-button>
      </div>

      <!-- 表格 -->
      <el-table
        v-loading="listLoading"
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%;"
      >
        <el-table-column label="ID" prop="id" align="center" width="80" />
        <el-table-column label="广告名称" min-width="150">
          <template slot-scope="{row}">
            <span>{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column label="广告类型" width="120" align="center">
          <template slot-scope="{row}">
            <el-tag :type="getAdTypeTag(row.adType)">{{ getAdTypeName(row.adType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="广告平台" width="120" align="center">
          <template slot-scope="{row}">
            <span>{{ row.platform }}</span>
          </template>
        </el-table-column>
        <el-table-column label="奖励积分" width="100" align="center">
          <template slot-scope="{row}">
            <span style="color: #E6A23C; font-weight: bold;">{{ row.points }}</span>
          </template>
        </el-table-column>
        <el-table-column label="每日限制" width="100" align="center">
          <template slot-scope="{row}">
            <span>{{ row.dailyLimit || '不限' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="观看次数" width="100" align="center">
          <template slot-scope="{row}">
            <span>{{ row.watchCount || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="{row}">
            <el-switch
              v-model="row.status"
              active-value="active"
              inactive-value="inactive"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="200" fixed="right">
          <template slot-scope="{row}">
            <el-button
              type="primary"
              size="mini"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="info"
              size="mini"
              @click="handleViewStats(row)"
            >
              统计
            </el-button>
            <el-button
              type="danger"
              size="mini"
              @click="handleDelete(row)"
            >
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
        :limit.sync="listQuery.limit"
        @pagination="getList"
      />
    </el-card>

    <!-- 广告表单对话框 -->
    <el-dialog
      :title="dialogStatus === 'create' ? '新建广告' : '编辑广告'"
      :visible.sync="dialogFormVisible"
      width="800px"
    >
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="120px"
      >
        <el-form-item label="广告名称" prop="name">
          <el-input v-model="temp.name" placeholder="请输入广告名称" />
        </el-form-item>
        <el-form-item label="广告类型" prop="adType">
          <el-select v-model="temp.adType" placeholder="请选择广告类型" style="width: 100%">
            <el-option label="视频广告" value="video" />
            <el-option label="插屏广告" value="interstitial" />
            <el-option label="横幅广告" value="banner" />
            <el-option label="激励视频" value="rewarded_video" />
          </el-select>
        </el-form-item>
        <el-form-item label="广告平台" prop="platform">
          <el-input v-model="temp.platform" placeholder="如：穿山甲、优量汇等" />
        </el-form-item>
        <el-form-item label="广告位ID" prop="adUnitId">
          <el-input v-model="temp.adUnitId" placeholder="广告平台提供的广告位ID" />
        </el-form-item>
        <el-form-item label="广告描述">
          <el-input
            v-model="temp.description"
            type="textarea"
            :rows="3"
            placeholder="请输入广告描述"
          />
        </el-form-item>
        <el-form-item label="奖励积分" prop="points">
          <el-input-number v-model="temp.points" :min="0" :max="1000" />
          <span style="margin-left: 10px; color: #909399;">观看完成后获得的积分</span>
        </el-form-item>
        <el-form-item label="每日限制">
          <el-input-number v-model="temp.dailyLimit" :min="0" :max="100" />
          <span style="margin-left: 10px; color: #909399;">每人每天最多观看次数，0表示不限</span>
        </el-form-item>
        <el-form-item label="最小时长">
          <el-input-number v-model="temp.minDuration" :min="0" :max="300" />
          <span style="margin-left: 10px; color: #909399;">秒，视频广告最少观看时长</span>
        </el-form-item>
        <el-form-item label="有效期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="temp.sort" :min="0" :max="9999" />
          <span style="margin-left: 10px; color: #909399;">数值越大越靠前</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="temp.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 高级配置 -->
        <el-divider content-position="left">高级配置</el-divider>
        <el-form-item label="配置参数">
          <el-input
            v-model="configJson"
            type="textarea"
            :rows="6"
            placeholder="JSON格式，如：{&quot;backgroundColor&quot;: &quot;#FFFFFF&quot;, &quot;skipTime&quot;: 5}"
          />
          <div style="margin-top: 5px; color: #909399; font-size: 12px;">
            可配置项：backgroundColor(背景色)、skipTime(可跳过时间)、autoPlay(自动播放)等
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="saveData">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getAdConfigs, getAdConfigDetail, createAdConfig, updateAdConfig, deleteAdConfig } from '@/api/points/ad'
import Pagination from '@/components/Pagination'

export default {
  name: 'AdManagement',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        page: 1,
        limit: 10,
        keyword: '',
        adType: null,
        status: null
      },
      temp: {
        id: undefined,
        name: '',
        adType: 'rewarded_video',
        platform: '',
        adUnitId: '',
        description: '',
        points: 0,
        dailyLimit: 0,
        minDuration: 0,
        startTime: null,
        endTime: null,
        sort: 0,
        status: 'active',
        config: {}
      },
      configJson: '',
      dateRange: null,
      dialogFormVisible: false,
      dialogStatus: '',
      rules: {
        name: [{ required: true, message: '请输入广告名称', trigger: 'blur' }],
        adType: [{ required: true, message: '请选择广告类型', trigger: 'change' }],
        platform: [{ required: true, message: '请输入广告平台', trigger: 'blur' }],
        adUnitId: [{ required: true, message: '请输入广告位ID', trigger: 'blur' }],
        points: [{ required: true, message: '请输入奖励积分', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    async getList() {
      this.listLoading = true
      try {
        const response = await getAdConfigs(this.listQuery)
        this.list = response.data.list
        this.total = response.data.total
      } catch (error) {
        console.error('获取广告列表失败:', error)
        this.$message.error('获取广告列表失败')
      }
      this.listLoading = false
    },
    handleFilter() {
      this.listQuery.page = 1
      this.getList()
    },
    getAdTypeName(type) {
      const map = {
        'video': '视频广告',
        'interstitial': '插屏广告',
        'banner': '横幅广告',
        'rewarded_video': '激励视频'
      }
      return map[type] || type
    },
    getAdTypeTag(type) {
      const map = {
        'video': 'success',
        'interstitial': 'warning',
        'banner': 'info',
        'rewarded_video': 'danger'
      }
      return map[type] || 'info'
    },
    resetTemp() {
      this.temp = {
        id: undefined,
        name: '',
        adType: 'rewarded_video',
        platform: '',
        adUnitId: '',
        description: '',
        points: 0,
        dailyLimit: 0,
        minDuration: 0,
        startTime: null,
        endTime: null,
        sort: 0,
        status: 'active',
        config: {}
      }
      this.configJson = ''
      this.dateRange = null
    },
    handleCreate() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    async handleEdit(row) {
      try {
        const response = await getAdConfigDetail(row.id)
        this.temp = Object.assign({}, response.data)

        if (this.temp.config && Object.keys(this.temp.config).length > 0) {
          this.configJson = JSON.stringify(this.temp.config, null, 2)
        } else {
          this.configJson = ''
        }

        if (this.temp.startTime && this.temp.endTime) {
          this.dateRange = [this.temp.startTime, this.temp.endTime]
        } else {
          this.dateRange = null
        }

        this.dialogStatus = 'update'
        this.dialogFormVisible = true
        this.$nextTick(() => {
          this.$refs['dataForm'].clearValidate()
        })
      } catch (error) {
        console.error('获取广告详情失败:', error)
        this.$message.error('获取广告详情失败')
      }
    },
    saveData() {
      this.$refs['dataForm'].validate(async(valid) => {
        if (valid) {
          const tempData = Object.assign({}, this.temp)

          // 处理日期
          if (this.dateRange && this.dateRange.length === 2) {
            tempData.startTime = this.dateRange[0]
            tempData.endTime = this.dateRange[1]
          }

          // 处理配置JSON
          if (this.configJson) {
            try {
              tempData.config = JSON.parse(this.configJson)
            } catch (error) {
              this.$message.error('配置参数格式错误，请检查JSON格式')
              return
            }
          } else {
            tempData.config = {}
          }

          try {
            if (this.dialogStatus === 'create') {
              await createAdConfig(tempData)
              this.$message.success('创建成功')
            } else {
              await updateAdConfig(tempData.id, tempData)
              this.$message.success('更新成功')
            }
            this.dialogFormVisible = false
            this.getList()
          } catch (error) {
            console.error('保存失败:', error)
            this.$message.error('保存失败')
          }
        }
      })
    },
    async handleStatusChange(row) {
      const oldStatus = row.status
      try {
        await updateAdConfig(row.id, { status: row.status })
        this.$message.success('状态更新成功')
      } catch (error) {
        console.error('状态更新失败:', error)
        this.$message.error('状态更新失败')
        // 回滚状态
        row.status = oldStatus === 'active' ? 'inactive' : 'active'
      }
    },
    handleDelete(row) {
      this.$confirm('确定要删除该广告吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        try {
          await deleteAdConfig(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (error) {
          console.error('删除失败:', error)
          this.$message.error('删除失败')
        }
      })
    },
    handleViewStats(row) {
      this.$router.push({ path: '/points/ad-statistics', query: { adId: row.id }})
    }
  }
}
</script>

<style lang="scss" scoped>
.ad-container {
  padding: 20px;

  .filter-container {
    margin-bottom: 20px;

    .filter-item {
      margin-right: 10px;
      margin-bottom: 10px;
    }
  }
}
</style>
