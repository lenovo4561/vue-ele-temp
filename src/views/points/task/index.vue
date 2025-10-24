<template>
  <div class="task-container">
    <el-card class="box-card">
      <!-- 搜索栏 -->
      <div class="filter-container">
        <el-input
          v-model="listQuery.keyword"
          placeholder="搜索任务名称"
          style="width: 200px"
          class="filter-item"
          @keyup.enter.native="handleFilter"
        />
        <el-select
          v-model="listQuery.taskTypeId"
          placeholder="任务类型"
          clearable
          style="width: 150px"
          class="filter-item"
        >
          <el-option
            v-for="type in taskTypes"
            :key="type.id"
            :label="type.name"
            :value="type.id"
          />
        </el-select>
        <el-select
          v-model="listQuery.status"
          placeholder="任务状态"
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
          新建任务
        </el-button>
        <el-button
          class="filter-item"
          type="info"
          icon="el-icon-setting"
          @click="handleManageTypes"
        >
          任务类型管理
        </el-button>
      </div>

      <!-- 表格 -->
      <el-table
        v-loading="listLoading"
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%"
      >
        <el-table-column label="ID" prop="id" align="center" width="80" />
        <el-table-column label="任务图标" align="center" width="100">
          <template slot-scope="{ row }">
            <el-image
              v-if="row.icon"
              :src="row.icon"
              style="width: 50px; height: 50px"
              fit="cover"
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="任务名称" min-width="150">
          <template slot-scope="{ row }">
            <span>{{ row.title }}</span>
          </template>
        </el-table-column>
        <el-table-column label="任务类型" width="120" align="center">
          <template slot-scope="{ row }">
            <el-tag>{{ row.taskType ? row.taskType.name : "-" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="奖励积分" width="100" align="center">
          <template slot-scope="{ row }">
            <span style="color: #e6a23c; font-weight: bold">{{
              row.rewardPoints
            }}</span>
          </template>
        </el-table-column>
        <el-table-column label="每日限制" width="100" align="center">
          <template slot-scope="{ row }">
            <span>{{ row.dailyLimit || "不限" }}</span>
          </template>
        </el-table-column>
        <el-table-column label="停留时长" width="100" align="center">
          <template slot-scope="{ row }">
            <span v-if="row.pageDuration">{{ row.pageDuration }}秒</span>
            <span v-else style="color: #909399">-</span>
          </template>
        </el-table-column>
        <el-table-column label="任务进度" width="120" align="center">
          <template slot-scope="{ row }">
            <span>{{ row.progress || 0 }}/{{ row.targetCount || 0 }}</span>
            <el-progress
              v-if="row.targetCount > 0"
              :percentage="
                Math.min(
                  100,
                  Math.floor(((row.progress || 0) / row.targetCount) * 100)
                )
              "
              :color="row.progress >= row.targetCount ? '#67C23A' : '#409EFF'"
              style="margin-top: 5px"
            />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="{ row }">
            <el-switch
              :value="row.status === 1"
              @change="handleStatusChange(row, $event)"
            />
          </template>
        </el-table-column>
        <el-table-column label="排序" width="80" align="center">
          <template slot-scope="{ row }">
            <span>{{ row.sort }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="200" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="primary" size="mini" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="info" size="mini" @click="handleViewStats(row)">
              统计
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
        :limit.sync="listQuery.limit"
        @pagination="getList"
      />
    </el-card>

    <!-- 任务表单对话框 -->
    <el-dialog
      :title="dialogStatus === 'create' ? '新建任务' : '编辑任务'"
      :visible.sync="dialogFormVisible"
      width="800px"
    >
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="100px"
      >
        <el-form-item label="任务类型" prop="taskTypeId">
          <el-select
            v-model="temp.taskTypeId"
            placeholder="请选择任务类型"
            style="width: 100%"
            filterable
          >
            <el-option
              v-for="type in taskTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="temp.title" placeholder="请输入任务标题" />
        </el-form-item>
        <el-form-item label="任务描述" prop="description">
          <el-input
            v-model="temp.description"
            type="textarea"
            :rows="3"
            placeholder="请输入任务描述"
          />
        </el-form-item>
        <el-form-item label="国际文案">
          <div class="i18n-container">
            <!-- 语言选择和添加按钮 -->
            <div class="i18n-selector">
              <el-select
                v-model="currentLanguage"
                placeholder="繁中"
                size="medium"
                style="width: 120px"
                filterable
              >
                <el-option
                  v-for="lang in availableLanguages"
                  :key="lang.code"
                  :label="lang.name"
                  :value="lang.code"
                >
                  <span>{{ lang.name }}</span>
                  <span
                    style="color: #8492a6; font-size: 12px; margin-left: 5px"
                    >{{ lang.nativeName }}</span
                  >
                </el-option>
              </el-select>
              <el-button
                type="text"
                icon="el-icon-circle-plus-outline"
                style="font-size: 24px; color: #409eff; margin-left: 10px"
                @click="addLanguage"
              />
            </div>

            <!-- 已添加的语言列表 -->
            <div v-if="i18nList.length > 0" class="i18n-list">
              <div
                v-for="(item, index) in i18nList"
                :key="item.code"
                class="i18n-row"
              >
                <div class="language-name">{{ item.name }}</div>
                <el-input
                  v-model="item.content"
                  placeholder="请输入任务描述的国际化翻译"
                  class="language-input"
                  @input="updateI18nContent"
                />
                <el-button
                  type="text"
                  icon="el-icon-delete"
                  style="color: #409eff; font-size: 18px"
                  @click="removeLanguage(index)"
                />
              </div>
            </div>

            <!-- 空状态 -->
            <div v-else class="i18n-empty-state">暂无国际文案</div>
          </div>
        </el-form-item>
        <el-form-item label="任务图标">
          <el-input v-model="temp.icon" placeholder="图标URL" />
          <el-image
            v-if="temp.icon"
            :src="temp.icon"
            style="width: 80px; height: 80px; margin-top: 10px"
            fit="cover"
          />
        </el-form-item>
        <el-form-item label="跳转链接">
          <el-input v-model="temp.jumpUrl" placeholder="任务跳转链接（可选）" />
        </el-form-item>
        <el-form-item label="页面停留时长">
          <el-input-number
            v-model="temp.pageDuration"
            :min="0"
            :max="3600"
            placeholder="0"
          />
          <span style="margin-left: 10px; color: #909399"
            >单位：秒，0表示不限制（用于验证用户是否完成任务）</span
          >
        </el-form-item>
        <el-form-item label="奖励积分" prop="points">
          <el-input-number v-model="temp.points" :min="0" :max="100000" />
        </el-form-item>
        <el-form-item label="目标完成次数" prop="targetCount">
          <el-input-number v-model="temp.targetCount" :min="1" :max="10000" />
          <span style="margin-left: 10px; color: #909399"
            >用户需要完成的目标次数</span
          >
        </el-form-item>
        <el-form-item label="当前进度" prop="progress">
          <el-input-number
            v-model="temp.progress"
            :min="0"
            :max="10000"
            disabled
          />
          <span style="margin-left: 10px; color: #909399"
            >任务的当前完成进度</span
          >
        </el-form-item>
        <el-form-item label="每日限制">
          <el-input-number v-model="temp.dailyLimit" :min="0" :max="1000" />
          <span style="margin-left: 10px; color: #909399">0表示不限制</span>
        </el-form-item>
        <el-form-item label="总次数限制">
          <el-input-number v-model="temp.totalLimit" :min="0" :max="100000" />
          <span style="margin-left: 10px; color: #909399">0表示不限制</span>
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
          <span style="margin-left: 10px; color: #909399">数值越大越靠前</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="temp.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          :disabled="i18nList.length <= 1"
          @click="automaticTranslation"
        >
          自动翻译
        </el-button>
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="saveData">确定</el-button>
      </div>
    </el-dialog>

    <!-- 任务类型管理对话框 -->
    <el-dialog
      title="任务类型管理"
      :visible.sync="typeDialogVisible"
      width="600px"
    >
      <el-button
        type="primary"
        size="small"
        icon="el-icon-plus"
        style="margin-bottom: 15px"
        @click="handleCreateType"
      >
        新建类型
      </el-button>
      <el-table :data="taskTypes" border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="类型名称" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作" width="150">
          <template slot-scope="{ row }">
            <el-button size="mini" @click="handleEditType(row)">编辑</el-button>
            <el-button size="mini" type="danger" @click="handleDeleteType(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 任务类型表单对话框 -->
    <el-dialog
      :title="typeDialogStatus === 'create' ? '新建类型' : '编辑类型'"
      :visible.sync="typeFormVisible"
      width="500px"
    >
      <el-form
        ref="typeForm"
        :model="typeTemp"
        :rules="typeRules"
        label-width="100px"
      >
        <el-form-item label="类型名称" prop="name">
          <el-input v-model="typeTemp.name" placeholder="请输入类型名称" />
        </el-form-item>
        <el-form-item label="类型描述">
          <el-input
            v-model="typeTemp.description"
            type="textarea"
            :rows="3"
            placeholder="请输入类型描述"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="typeFormVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTypeData">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  getTaskTypes,
  createTaskType,
  updateTaskType,
  deleteTaskType,
} from "@/api/points/task";
import Pagination from "@/components/Pagination";
import languages from "@/utils/languages";
import { batchTranslate } from "@/api/translate";

export default {
  name: "TaskManagement",
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        page: 1,
        limit: 10,
        keyword: "",
        taskTypeId: null,
        status: null,
      },
      taskTypes: [],
      temp: {
        id: undefined,
        taskTypeId: null,
        title: "",
        description: "",
        i18nContent: {}, // 国际文案对象 { zh_TW: '描述', es: 'descripción', ... }
        icon: "",
        jumpUrl: "",
        pageDuration: 0,
        points: 0,
        targetCount: 1, // 目标完成次数
        progress: 0, // 当前进度
        dailyLimit: 0,
        totalLimit: 0,
        startTime: null,
        endTime: null,
        sort: 0,
        status: "active",
      },
      dateRange: null,
      currentLanguage: "", // 当前选择的语言
      i18nList: [], // 已添加的语言列表 [{ code: 'zh_TW', name: '繁體中文', content: '...' }]
      availableLanguages: languages, // 全球语言包
      dialogFormVisible: false,
      dialogStatus: "",
      rules: {
        taskTypeId: [
          { required: true, message: "请选择任务类型", trigger: "change" },
        ],
        title: [{ required: true, message: "请输入任务标题", trigger: "blur" }],
        points: [
          { required: true, message: "请输入奖励积分", trigger: "blur" },
        ],
      },
      typeDialogVisible: false,
      typeFormVisible: false,
      typeDialogStatus: "",
      typeTemp: {
        id: undefined,
        name: "",
        description: "",
      },
      typeRules: {
        name: [{ required: true, message: "请输入类型名称", trigger: "blur" }],
      },
    };
  },
  created() {
    this.getTaskTypes();
    this.getList();
  },
  methods: {
    async getList() {
      this.listLoading = true;
      try {
        const response = await getTasks(this.listQuery);
        this.list = response.data.list;
        this.total = response.data.total;
      } catch (error) {
        console.error("获取任务列表失败:", error);
        this.$message.error("获取任务列表失败");
      }
      this.listLoading = false;
    },
    async getTaskTypes() {
      try {
        const response = await getTaskTypes();
        this.taskTypes = response.data;
      } catch (error) {
        console.error("获取任务类型失败:", error);
      }
    },
    handleFilter() {
      this.listQuery.page = 1;
      this.getList();
    },
    getLanguageName(code) {
      const lang = this.availableLanguages.find((l) => l.code === code);
      return lang ? lang.name : code;
    },
    addLanguage() {
      if (!this.currentLanguage) {
        this.$message.warning("请先选择语言");
        return;
      }

      // 检查是否已添加
      const exists = this.i18nList.find(
        (item) => item.code === this.currentLanguage
      );
      if (exists) {
        this.$message.warning("该语言已添加");
        return;
      }

      // 获取语言信息
      const langInfo = this.availableLanguages.find(
        (l) => l.code === this.currentLanguage
      );
      if (!langInfo) {
        this.$message.error("语言信息不存在");
        return;
      }

      // 添加到列表
      this.i18nList.push({
        code: langInfo.code,
        name: langInfo.name,
        content: "",
      });

      // 同步到 temp.i18nContent
      this.updateI18nContent();

      // 清空选择
      this.currentLanguage = "";

      this.$message.success("添加成功");
    },
    removeLanguage(index) {
      this.i18nList.splice(index, 1);
      this.updateI18nContent();
      this.$message.success("删除成功");
    },
    updateI18nContent() {
      // 将列表同步到 temp.i18nContent 对象
      const i18nObj = {};
      this.i18nList.forEach((item) => {
        if (item.content) {
          i18nObj[item.code] = item.content;
        }
      });
      this.temp.i18nContent = i18nObj;
    },
    loadI18nList() {
      // 将 temp.i18nContent 对象转换为列表
      this.i18nList = [];
      if (this.temp.i18nContent && typeof this.temp.i18nContent === "object") {
        Object.keys(this.temp.i18nContent).forEach((code) => {
          const langInfo = this.availableLanguages.find((l) => l.code === code);
          if (langInfo) {
            this.i18nList.push({
              code: code,
              name: langInfo.name,
              content: this.temp.i18nContent[code] || "",
            });
          }
        });
      }
    },
    resetTemp() {
      this.temp = {
        id: undefined,
        taskTypeId: null,
        title: "",
        description: "",
        i18nContent: {},
        icon: "",
        jumpUrl: "",
        pageDuration: 0,
        points: 0,
        dailyLimit: 0,
        totalLimit: 0,
        startTime: null,
        endTime: null,
        sort: 0,
        status: "active",
      };
      this.dateRange = null;
      this.currentLanguage = "";
      this.i18nList = [];
    },
    handleCreate() {
      this.resetTemp();
      this.dialogStatus = "create";
      this.dialogFormVisible = true;
      this.$nextTick(() => {
        this.$refs["dataForm"].clearValidate();
      });
    },
    handleEdit(row) {
      console.log("🔍 ========== [handleEdit] 开始编辑任务 ==========");
      console.log("🔍 [1] 原始行数据完整对象:", JSON.stringify(row, null, 2));

      // 检查所有关键字段（驼峰和下划线格式）
      console.log("\n🔍 [2] 字段值检查:");
      console.log("  📌 任务ID:");
      console.log("    - row.id:", row.id);
      console.log("  📌 任务标题:");
      console.log("    - row.title:", row.title);
      console.log("  📌 任务类型:");
      console.log("    - row.taskTypeId:", row.taskTypeId);
      console.log("    - row.task_type_id:", row.task_type_id);
      console.log("  📌 奖励积分:");
      console.log("    - row.rewardPoints:", row.rewardPoints);
      console.log("    - row.reward_points:", row.reward_points);
      console.log("  📌 跳转链接:");
      console.log("    - row.jumpUrl:", row.jumpUrl);
      console.log("    - row.jump_url:", row.jump_url);
      console.log("  � 页面停留时长:");
      console.log("    - row.pageDuration:", row.pageDuration);
      console.log("    - row.page_duration:", row.page_duration);
      console.log("  📌 任务图标:");
      console.log("    - row.icon:", row.icon);
      console.log("  📌 每日限制:");
      console.log("    - row.dailyLimit:", row.dailyLimit);
      console.log("    - row.daily_limit:", row.daily_limit);
      console.log("  📌 总限制:");
      console.log("    - row.totalLimit:", row.totalLimit);
      console.log("    - row.total_limit:", row.total_limit);
      console.log("  📌 状态:");
      console.log("    - row.status:", row.status);
      console.log("  📌 国际化内容:");
      console.log("    - row.i18nContent:", row.i18nContent);
      console.log("    - row.i18n_content:", row.i18n_content);

      // 字段映射转换：后端字段名 → 前端字段名
      this.temp = Object.assign({}, row, {
        points: row.rewardPoints || row.reward_points || 0, // rewardPoints → points
        status: row.status === 1 ? "active" : "inactive", // 1/0 → 'active'/'inactive'
        i18nContent:
          row.i18nContent || row.i18n_content
            ? typeof (row.i18nContent || row.i18n_content) === "string"
              ? JSON.parse(row.i18nContent || row.i18n_content)
              : row.i18nContent || row.i18n_content
            : {}, // 解析 JSON
        taskTypeId: row.taskTypeId || row.task_type_id, // 任务类型ID
        jumpUrl: row.jumpUrl || row.jump_url || "", // 跳转链接（支持驼峰和下划线）
        pageDuration: row.pageDuration || row.page_duration || 0, // 页面停留时长
        dailyLimit: row.dailyLimit || row.daily_limit || 0, // 每日限制
        totalLimit: row.totalLimit || row.total_limit || 0, // 总限制
      });

      console.log(
        "\n✅ [3] 转换后的 temp 对象:",
        JSON.stringify(this.temp, null, 2)
      );
      console.log("\n✅ [4] 关键字段转换结果:");
      console.log("  - temp.taskTypeId:", this.temp.taskTypeId);
      console.log("  - temp.points:", this.temp.points);
      console.log("  - temp.jumpUrl:", this.temp.jumpUrl);
      console.log("  - temp.pageDuration:", this.temp.pageDuration);
      console.log("  - temp.dailyLimit:", this.temp.dailyLimit);
      console.log("  - temp.totalLimit:", this.temp.totalLimit);
      console.log("  - temp.status:", this.temp.status);
      console.log("🔍 ========== [handleEdit] 结束 ==========\n");

      if (row.startTime && row.endTime) {
        this.dateRange = [row.startTime, row.endTime];
      } else {
        this.dateRange = null;
      }
      // 加载国际文案列表
      this.loadI18nList();

      this.dialogStatus = "update";
      this.dialogFormVisible = true;
      this.$nextTick(() => {
        this.$refs["dataForm"].clearValidate();
      });
    },
    saveData() {
      this.$refs["dataForm"].validate(async (valid) => {
        if (valid) {
          const tempData = Object.assign({}, this.temp);

          // 处理日期范围
          if (this.dateRange && this.dateRange.length === 2) {
            tempData.startTime = this.dateRange[0];
            tempData.endTime = this.dateRange[1];
          }

          try {
            // 验证 taskTypeId 是否有效
            if (!tempData.taskTypeId) {
              this.$message.error("请选择任务类型");
              return;
            }

            // 字段映射转换：前端字段名 → 后端字段名
            const submitData = {
              taskTypeId: tempData.taskTypeId,
              title: tempData.title,
              description: tempData.description || "",
              i18nContent: JSON.stringify(tempData.i18nContent || {}), // ✅ 国际文案转为 JSON 字符串
              icon: tempData.icon || "",
              jumpUrl: tempData.jumpUrl || "", // ✅ 跳转链接
              pageDuration: tempData.pageDuration || null, // ✅ 页面停留时长
              rewardPoints: tempData.points || 0, // ✅ points → rewardPoints
              targetCount: tempData.targetCount || 1, // ✅ 目标完成次数
              dailyLimit: tempData.dailyLimit || null,
              totalLimit: tempData.totalLimit || null,
              isNewbie: tempData.isNewbie || 0, // ✅ 是否新手任务
              requireLogin: tempData.requireLogin || 0, // ✅ 是否需要登录
              priority: tempData.priority || 0, // ✅ 优先级
              startTime: tempData.startTime || null,
              endTime: tempData.endTime || null,
              status: tempData.status === "active" ? 1 : 0, // ✅ 'active'/'inactive' → 1/0
              sort: tempData.sort || 0,
              extraConfig: tempData.extraConfig || null,
            };

            // 编辑时需要传递 ID
            if (this.dialogStatus === "update") {
              submitData.id = tempData.id;
            }

            console.log("提交的任务数据:", submitData);

            if (this.dialogStatus === "create") {
              await createTask(submitData);
              this.$message.success("创建成功");
            } else {
              await updateTask(submitData.id, submitData);
              this.$message.success("更新成功");
            }

            // 关闭对话框
            this.dialogFormVisible = false;

            // 刷新任务列表
            await this.getList();

            // 刷新任务类型列表（因为可能创建了新类型）
            await this.getTaskTypes();
          } catch (error) {
            console.error("保存失败:", error);
            this.$message.error(error.response?.data?.message || "保存失败");
          }
        }
      });
    },
    async handleStatusChange(row, newValue) {
      const oldStatus = row.status;
      const newStatus = newValue ? 1 : 0;
      try {
        // 后端接口需要 ids 数组和 status
        await updateTaskStatus({ ids: [row.id], status: newStatus });
        row.status = newStatus; // 更新本地状态
        this.$message.success("状态更新成功");
      } catch (error) {
        console.error("状态更新失败:", error);
        this.$message.error("状态更新失败");
        // 状态已回滚（因为 value 绑定不是 v-model）
      }
    },
    handleDelete(row) {
      this.$confirm("确定要删除该任务吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        try {
          await deleteTask(row.id);
          this.$message.success("删除成功");
          this.getList();
        } catch (error) {
          console.error("删除失败:", error);
          this.$message.error("删除失败");
        }
      });
    },
    handleViewStats(row) {
      this.$router.push({
        path: "/points/statistics",
        query: { taskId: row.id },
      });
    },
    handleManageTypes() {
      this.typeDialogVisible = true;
    },
    handleCreateType() {
      this.typeTemp = {
        id: undefined,
        name: "",
        description: "",
      };
      this.typeDialogStatus = "create";
      this.typeFormVisible = true;
      this.$nextTick(() => {
        this.$refs["typeForm"].clearValidate();
      });
    },
    handleEditType(row) {
      this.typeTemp = Object.assign({}, row);
      this.typeDialogStatus = "update";
      this.typeFormVisible = true;
      this.$nextTick(() => {
        this.$refs["typeForm"].clearValidate();
      });
    },
    saveTypeData() {
      this.$refs["typeForm"].validate(async (valid) => {
        if (valid) {
          try {
            if (this.typeDialogStatus === "create") {
              await createTaskType(this.typeTemp);
              this.$message.success("创建成功");
            } else {
              await updateTaskType(this.typeTemp.id, this.typeTemp);
              this.$message.success("更新成功");
            }
            this.typeFormVisible = false;
            this.getTaskTypes();
          } catch (error) {
            console.error("保存失败:", error);
            this.$message.error("保存失败");
          }
        }
      });
    },
    handleDeleteType(row) {
      this.$confirm("确定要删除该类型吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        try {
          await deleteTaskType(row.id);
          this.$message.success("删除成功");
          this.getTaskTypes();
        } catch (error) {
          console.error("删除失败:", error);
          this.$message.error("删除失败");
        }
      });
    },
    async automaticTranslation() {
      // 自动翻译功能
      if (this.i18nList.length <= 1) {
        this.$message.warning("请至少添加2种语言");
        return;
      }

      // 获取源文本（第一个语言的内容）
      const sourceText = this.i18nList[0].content;
      if (!sourceText || !sourceText.trim()) {
        this.$message.warning("第一个语言的内容不能为空");
        return;
      }

      // 获取需要翻译的目标语言（排除第一个）
      const targetLanguages = this.i18nList.slice(1).map((item) => ({
        code: item.code,
        name: item.name,
      }));

      // 显示加载提示
      const loading = this.$loading({
        lock: true,
        text: "正在翻译中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)",
      });

      try {
        // 调用批量翻译API
        const results = await batchTranslate(sourceText, targetLanguages);

        // 更新翻译结果到i18nList（从第二个开始）
        let successCount = 0;
        let failCount = 0;

        results.forEach((result, index) => {
          const targetIndex = index + 1; // 因为第一个是源文本
          if (result.content && !result.error) {
            this.i18nList[targetIndex].content = result.content;
            successCount++;
          } else {
            failCount++;
            console.error(`翻译${result.name}失败:`, result.error);
          }
        });

        // 同步到temp.i18nContent
        this.updateI18nContent();

        // 提示结果
        if (failCount === 0) {
          this.$message.success(`翻译完成！成功翻译${successCount}种语言`);
        } else {
          this.$message.warning(
            `翻译完成！成功${successCount}个，失败${failCount}个`
          );
        }
      } catch (error) {
        console.error("自动翻译失败:", error);
        this.$message.error("翻译失败：" + (error.message || "未知错误"));
      } finally {
        loading.close();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.task-container {
  padding: 20px;

  .filter-container {
    margin-bottom: 20px;

    .filter-item {
      margin-right: 10px;
      margin-bottom: 10px;
    }
  }
}

// 国际文案容器
.i18n-container {
  width: 100%;

  // 选择器行
  .i18n-selector {
    display: flex;
    align-items: center;
    margin-bottom: 15px;

    .label-text {
      font-size: 14px;
      color: #606266;
      margin-right: 10px;
      white-space: nowrap;
    }

    .el-button--text {
      padding: 0;

      &:hover {
        color: #66b1ff;
      }
    }
  }

  // 语言列表
  .i18n-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  // 每一行
  .i18n-row {
    display: flex;
    align-items: center;
    gap: 10px;

    .language-name {
      min-width: 120px;
      height: 40px;
      line-height: 40px;
      padding: 0 12px;
      background-color: #f5f7fa;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
      font-size: 14px;
      color: #606266;
      text-align: center;
      flex-shrink: 0;
      box-sizing: border-box;
    }

    .language-input {
      flex: 1;
    }

    .el-button--text {
      padding: 0;
      margin-left: 5px;
      flex-shrink: 0;

      &:hover {
        color: #66b1ff;
      }
    }
  }

  // 空状态
  .i18n-empty-state {
    padding: 20px;
    text-align: center;
    color: #909399;
    font-size: 14px;
    background-color: #f5f7fa;
    border-radius: 4px;
    border: 1px dashed #dcdfe6;
  }
}
</style>
