<template>
  <div class="offerwall-create-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <el-page-header @back="goBack" :content="pageTitle" />
    </div>

    <el-form
      ref="form"
      :model="form"
      :rules="rules"
      label-width="140px"
      class="offerwall-form"
    >
      <!-- 基本信息 -->
      <div class="form-section">
        <h3 class="section-title">基本信息</h3>

        <el-form-item label="品牌" prop="app_id">
          <el-row :gutter="10">
            <el-col :span="4">
              <el-button type="success" size="small">推荐</el-button>
            </el-col>
            <el-col :span="20">
              <el-select
                v-model="form.app_id"
                placeholder="如何绑定应用关联品牌，再在这里选择。"
                style="width: 100%"
              >
                <el-option
                  v-for="app in appList"
                  :key="app.id"
                  :label="app.name"
                  :value="app.id"
                />
              </el-select>
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="内容名称" prop="name">
          <el-input v-model="form.name" placeholder="名字" />
        </el-form-item>

        <el-form-item label="图长" prop="icon_url">
          <el-input v-model="form.icon_url" placeholder="图长" />
        </el-form-item>

        <el-form-item label="平台" prop="platform">
          <el-radio-group v-model="form.platform">
            <el-radio label="iOS">iOS</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="测试">
          <el-checkbox v-model="form.is_test">只显示测试此位</el-checkbox>
          <div class="help-text">
            <a href="#" class="link-text">验证你的测试状态</a>
          </div>
        </el-form-item>

        <el-form-item label="A/B Test">
          <div class="help-text">⚠️ Please select Virtual Currency first.</div>
        </el-form-item>
      </div>

      <!-- VC Reward -->
      <div class="form-section">
        <h3 class="section-title">VC Reward</h3>

        <el-form-item label="虚拟货币" prop="currency_type">
          <el-select
            v-model="form.currency_type"
            placeholder="没有货币"
            style="width: 100%"
          >
            <el-option label="金币" value="coin" />
            <el-option label="积分" value="points" />
            <el-option label="钻石" value="diamond" />
          </el-select>
        </el-form-item>

        <el-form-item label="Exchange Rate">
          <el-row :gutter="10">
            <el-col :span="6">
              <el-button
                :type="
                  form.exchange_rate_type === 'default' ? 'primary' : 'default'
                "
                @click="form.exchange_rate_type = 'default'"
              >
                Default
              </el-button>
            </el-col>
            <el-col :span="6">
              <el-button
                :type="
                  form.exchange_rate_type === 'custom' ? 'primary' : 'default'
                "
                @click="form.exchange_rate_type = 'custom'"
              >
                Custom
              </el-button>
            </el-col>
            <el-col :span="6">
              <el-button
                :type="
                  form.exchange_rate_type === 'tiered' ? 'primary' : 'default'
                "
                @click="form.exchange_rate_type = 'tiered'"
              >
                Tiered
              </el-button>
            </el-col>
            <el-col :span="6">
              <el-button
                :type="
                  form.exchange_rate_type === 'percentage'
                    ? 'primary'
                    : 'default'
                "
                @click="form.exchange_rate_type = 'percentage'"
              >
                日民随学
              </el-button>
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="奖励类型" prop="reward_type">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-button
                :type="form.reward_type === 'default' ? 'primary' : 'default'"
                @click="form.reward_type = 'default'"
              >
                默认奖励
              </el-button>
            </el-col>
            <el-col :span="8">
              <el-button
                :type="form.reward_type === 'fixed' ? 'primary' : 'default'"
                @click="form.reward_type = 'fixed'"
              >
                固定奖励
              </el-button>
            </el-col>
          </el-row>
          <div class="help-text" style="margin-top: 10px">
            Use default rewards to allow dynamic offer-based rewards (most
            common); use fixed reward if the publisher requested a fixed reward
            regardless of offer.
          </div>
        </el-form-item>
      </div>

      <!-- 积分墙 Plus 类型 -->
      <div class="form-section">
        <h3 class="section-title">积分墙 Plus 类型</h3>

        <!-- 主题选择器组件 -->
        <theme-selector
          v-model="form.theme"
          :custom-colors="currentColors"
          @change="handleThemeChange"
        />

        <!-- 图片框样式 -->
        <el-form-item label="图片框样式">
          <el-row :gutter="10">
            <el-col :span="6">
              <el-button
                :type="form.image_style === 'system' ? 'primary' : 'default'"
                @click="form.image_style = 'system'"
              >
                系统默认值
              </el-button>
            </el-col>
            <el-col :span="6">
              <el-button
                :type="form.image_style === 'custom' ? 'primary' : 'default'"
                @click="form.image_style = 'custom'"
              >
                自切花框
              </el-button>
            </el-col>
          </el-row>
        </el-form-item>

        <!-- 颜色配置 -->
        <div class="color-config-section">
          <!-- 标题图像 - 第一行 -->
          <el-form-item label="标题图像">
            <el-button size="small" @click="handleUploadDefault"
              >默认图片</el-button
            >
            <el-button
              size="small"
              style="margin-left: 10px"
              @click="handleUploadPromo"
              >货币促销图片</el-button
            >
            <el-upload
              ref="imageUpload"
              class="upload-hidden"
              action="#"
              :auto-upload="false"
              :show-file-list="false"
              :on-change="handleImageUpload"
              accept="image/*"
            />
            <span class="help-text" style="margin-left: 10px"
              >(图像尺寸: 宽~750px, 高~最小240px)
              <a href="#" class="link-text">下载PSD样本</a></span
            >
          </el-form-item>

          <!-- 标题信息 - 第二行，有输入框 + 颜色选择器 -->
          <el-form-item label="标题信息">
            <el-row :gutter="10">
              <el-col :span="8">
                <el-input
                  v-model="form.title_name"
                  size="small"
                  placeholder="标题信息"
                />
              </el-col>
              <el-col :span="8">
                <div class="color-picker-group">
                  <span class="color-label">文本</span>
                  <el-input v-model="form.title_color" size="small" readonly>
                    <el-color-picker
                      v-model="form.title_color"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="color-picker-group">
                  <span class="color-label">背景</span>
                  <el-input v-model="form.title_bg" size="small" readonly>
                    <el-color-picker
                      v-model="form.title_bg"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
            </el-row>
          </el-form-item>

          <!-- 广告文本 - 第三行开始，只有颜色选择器 -->
          <el-form-item label="广告文本">
            <el-row :gutter="10">
              <el-col :span="12">
                <div class="color-picker-group">
                  <span class="color-label">标题</span>
                  <el-input v-model="form.ad_text_color" size="small" readonly>
                    <el-color-picker
                      v-model="form.ad_text_color"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="color-picker-group">
                  <span class="color-label">内容</span>
                  <el-input
                    v-model="form.ad_content_color"
                    size="small"
                    readonly
                  >
                    <el-color-picker
                      v-model="form.ad_content_color"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
            </el-row>
          </el-form-item>

          <!-- 广告图片 -->
          <el-form-item label="广告图片">
            <el-row :gutter="10">
              <el-col :span="12">
                <div class="color-picker-group">
                  <span class="color-label">边缘</span>
                  <el-input v-model="form.ad_bg_color" size="small" readonly>
                    <el-color-picker
                      v-model="form.ad_bg_color"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="color-picker-group">
                  <span class="color-label">背景</span>
                  <el-input v-model="form.ad_inner_bg" size="small" readonly>
                    <el-color-picker
                      v-model="form.ad_inner_bg"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
            </el-row>
          </el-form-item>

          <!-- 广告背景（任务条目背景） -->
          <el-form-item label="广告背景">
            <el-row :gutter="10">
              <el-col :span="12">
                <div class="color-picker-group">
                  <span class="color-label">任务条目</span>
                  <el-input v-model="form.task_item_bg" size="small" readonly>
                    <el-color-picker
                      v-model="form.task_item_bg"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
            </el-row>
          </el-form-item>

          <!-- 广告按钮 -->
          <el-form-item label="广告按钮">
            <el-row :gutter="10">
              <el-col :span="12">
                <div class="color-picker-group">
                  <span class="color-label">文本</span>
                  <el-input
                    v-model="form.ad_button_text_color"
                    size="small"
                    readonly
                  >
                    <el-color-picker
                      v-model="form.ad_button_text_color"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="color-picker-group">
                  <span class="color-label">背景</span>
                  <el-input
                    v-model="form.ad_button_color"
                    size="small"
                    readonly
                  >
                    <el-color-picker
                      v-model="form.ad_button_color"
                      slot="append"
                      size="small"
                    />
                  </el-input>
                </div>
              </el-col>
            </el-row>
          </el-form-item>
        </div>

        <!-- VC图标 -->
        <el-form-item label="VC图标">
          <el-button size="small" @click="handleUploadCurrency"
            >货币图标</el-button
          >
          <el-button
            size="small"
            type="text"
            icon="el-icon-edit"
            style="margin-left: 5px"
            >📎</el-button
          >
          <el-button size="small" type="text" icon="el-icon-close"
            >❌</el-button
          >
          <span class="file-name" style="margin-left: 10px">{{
            form.currency_icon_name || "currency_bnw.png"
          }}</span>
          <el-upload
            ref="currencyUpload"
            class="upload-hidden"
            action="#"
            :auto-upload="false"
            :show-file-list="false"
            :on-change="handleCurrencyUpload"
            accept="image/png"
          />
          <span class="help-text" style="margin-left: 10px"
            >(图像尺寸: 44*44px)</span
          >
        </el-form-item>

        <!-- VC奖励组织 -->
        <el-form-item label="VC奖励组织">
          <el-row :gutter="10">
            <el-col :span="12">
              <div class="color-picker-group">
                <span class="color-label">文本</span>
                <el-input v-model="form.vc_reward_color" size="small" readonly>
                  <el-color-picker
                    v-model="form.vc_reward_color"
                    slot="append"
                    size="small"
                  />
                </el-input>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="color-picker-group">
                <span class="color-label">背景</span>
                <el-input v-model="form.vc_reward_bg" size="small" readonly>
                  <el-color-picker
                    v-model="form.vc_reward_bg"
                    slot="append"
                    size="small"
                  />
                </el-input>
              </div>
            </el-col>
          </el-row>
        </el-form-item>

        <!-- 背景 -->
        <el-form-item label="背景">
          <el-row :gutter="10">
            <el-col :span="12">
              <div class="color-picker-group">
                <span class="color-label">背景</span>
                <el-input v-model="form.background_color" size="small" readonly>
                  <el-color-picker
                    v-model="form.background_color"
                    slot="append"
                    size="small"
                  />
                </el-input>
              </div>
            </el-col>
          </el-row>
        </el-form-item>
      </div>

      <!-- 展示位置 -->
      <div class="form-section">
        <h3 class="section-title">展示位置</h3>

        <el-form-item label="逻辑检索位置">
          <div class="position-search">
            <el-input
              v-model="positionSearch"
              placeholder="搜索位置"
              prefix-icon="el-icon-search"
            />
            <div class="position-list">
              <el-checkbox-group v-model="form.positions">
                <el-checkbox label="app_launch">打动收听 AppLaunch</el-checkbox>
                <el-checkbox label="task_complete" disabled>t</el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="help-text" style="margin-top: 10px">
              现在第一个位置年本不空闲至当前存在时，否在是你想需使用的方法。
              <a href="#" class="link-text">你谓是否位置</a>
            </div>
          </div>
        </el-form-item>
      </div>

      <!-- 高级设置折叠 -->
      <div class="form-section">
        <el-collapse v-model="activeCollapse">
          <el-collapse-item name="advanced">
            <template slot="title">
              <h3 class="section-title" style="margin: 0">高级设置 ▼</h3>
            </template>
            <div class="advanced-settings">
              <el-form-item label="自动刷新">
                <el-switch v-model="form.auto_refresh" />
              </el-form-item>
              <el-form-item label="显示数量">
                <el-input-number
                  v-model="form.display_count"
                  :min="1"
                  :max="50"
                />
              </el-form-item>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>

      <!-- 操作按钮 -->
      <div class="form-actions">
        <el-button
          type="primary"
          size="large"
          :loading="loading"
          @click="handleSave"
        >
          {{ isEditMode ? "更新" : "保存" }}
        </el-button>
        <el-button
          type="success"
          size="large"
          :loading="loading"
          @click="handleLock"
        >
          {{ isEditMode ? "更新并锁定" : "保存并锁定" }}
        </el-button>
        <el-button size="large" @click="handleCancel">取消</el-button>
        <el-button
          v-if="isEditMode"
          type="danger"
          size="large"
          icon="el-icon-delete"
          @click="handleDelete"
        >
          删除
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { getAppList } from "@/api/points/app";
import {
  createOfferwallConfig,
  lockOfferwallConfig,
  getOfferwallConfigById,
  updateOfferwallConfig,
} from "@/api/offerwallConfig";
import { uploadImage } from "@/api/upload";
import ThemeSelector from "./components/ThemeSelector.vue";

export default {
  name: "OfferwallCreate",
  components: {
    ThemeSelector,
  },
  data() {
    return {
      loading: false,
      isEditMode: false, // 是否为编辑模式
      configId: null, // 编辑的配置ID
      isLoadingData: false, // 是否正在加载数据（防止主题切换覆盖）
      appList: [],
      positionSearch: "",
      activeCollapse: [],
      currentUploadType: "default", // 'default' 或 'promo'

      form: {
        app_id: "",
        name: "",
        icon_url: "",
        platform: "iOS",
        is_test: false,
        currency_type: "",
        exchange_rate_type: "default",
        reward_type: "default",
        theme: "clean",
        image_style: "system",

        // 图片上传
        default_image: "",
        promo_image: "",
        currency_icon: "",
        currency_icon_name: "currency_bnw.png",

        // 颜色配置
        title_name: "标题信息",
        title_color: "#333333",
        title_bg: "#ffffff",
        ad_text_color: "#a2a2a2",
        ad_content_color: "#666666",
        ad_bg_color: "#eaeaea",
        ad_inner_bg: "#f5f5f5",
        task_item_bg: "#16213e", // 任务条目背景色（广告背景）
        ad_button_text_color: "#ffffff",
        ad_button_color: "#999999",
        vc_reward_color: "#808080",
        vc_reward_bg: "#f0f0f0",
        background_color: "#d2d2d2",

        // 展示位置
        positions: ["app_launch"],

        // 高级设置
        auto_refresh: false,
        display_count: 10,
      },
      rules: {
        app_id: [{ required: true, message: "请选择应用", trigger: "change" }],
        name: [{ required: true, message: "请输入内容名称", trigger: "blur" }],
        platform: [
          { required: true, message: "请选择平台", trigger: "change" },
        ],
      },
    };
  },

  computed: {
    currentColors() {
      return {
        title_color: this.form.title_color,
        title_bg: this.form.title_bg,
        ad_text_color: this.form.ad_text_color,
        ad_content_color: this.form.ad_content_color,
        ad_bg_color: this.form.ad_bg_color, // 广告图片边缘（border-bottom）
        ad_inner_bg: this.form.ad_inner_bg, // 广告图片背景（任务项背景）
        task_item_bg: this.form.task_item_bg, // 任务条目背景色（广告背景）
        ad_button_color: this.form.ad_button_color,
        ad_button_text_color: this.form.ad_button_text_color,
        vc_reward_color: this.form.vc_reward_color,
        vc_reward_bg: this.form.vc_reward_bg,
        background_color: this.form.background_color, // 整体背景
      };
    },
    pageTitle() {
      return this.isEditMode ? "编辑: 积分墙Plus" : "创建: 积分墙Plus";
    },
  },

  created() {
    this.fetchAppList();
    this.checkEditMode();
  },

  methods: {
    // 检查是否为编辑模式
    checkEditMode() {
      const { id } = this.$route.query;
      if (id) {
        this.isEditMode = true;
        this.configId = Number(id);
        this.loadConfigData();
      }
    },

    // 加载配置数据
    async loadConfigData() {
      try {
        this.loading = true;
        this.isLoadingData = true; // 标记正在加载数据
        const response = await getOfferwallConfigById(this.configId);
        const config = response.data;

        console.log("===== 编辑页面加载配置数据 =====");
        console.log("原始配置数据:", config);
        console.log("positions 类型:", typeof config.positions);
        console.log("positions 值:", config.positions);

        // 处理 positions 字段（可能是字符串或数组）
        let positions = config.positions || ["app_launch"];
        if (typeof positions === "string") {
          try {
            positions = JSON.parse(positions);
            console.log("positions 解析后:", positions);
          } catch (e) {
            console.error("positions 解析失败:", e);
            positions = ["app_launch"];
          }
        }

        // 填充表单数据
        this.form = {
          app_id: config.app_id,
          name: config.name,
          icon_url: config.icon_url || "",
          platform: config.platform || "iOS",
          is_test: config.is_test || false,
          currency_type: config.currency_type || "",
          exchange_rate_type: config.exchange_rate_type || "default",
          reward_type: config.reward_type || "default",
          theme: config.theme || "clean",
          image_style: config.image_style || "system",

          // 图片
          default_image: config.default_image || "",
          promo_image: config.promo_image || "",
          currency_icon: config.currency_icon || "",
          currency_icon_name: config.currency_icon_name || "currency_bnw.png",

          // 颜色配置
          title_name: config.title_name || "标题信息",
          title_color: config.title_color || "#333333",
          title_bg: config.title_bg || "#ffffff",
          ad_text_color: config.ad_text_color || "#a2a2a2",
          ad_content_color: config.ad_content_color || "#666666",
          ad_bg_color: config.ad_bg_color || "#eaeaea",
          ad_inner_bg: config.ad_inner_bg || "#f5f5f5",
          task_item_bg: config.task_item_bg || "#16213e", // 任务条目背景色
          ad_button_text_color: config.ad_button_text_color || "#ffffff",
          ad_button_color: config.ad_button_color || "#999999",
          vc_reward_color: config.vc_reward_color || "#808080",
          vc_reward_bg: config.vc_reward_bg || "#f0f0f0",
          background_color: config.background_color || "#d2d2d2",

          // 展示位置
          positions: positions,

          // 高级设置
          auto_refresh: config.auto_refresh || false,
          display_count: config.display_count || 10,
        };

        console.log("表单数据填充完成:", this.form);
        console.log("表单 positions:", this.form.positions);
        console.log("表单 ad_button_color:", this.form.ad_button_color);
        console.log("表单 theme:", this.form.theme);

        this.$message.success("配置数据加载成功");
      } catch (error) {
        console.error("加载配置数据失败:", error);
        this.$message.error("加载配置数据失败");
        this.$router.back();
      } finally {
        this.loading = false;
        // 延迟清除加载标志，确保 Vue 响应式更新完成
        this.$nextTick(() => {
          this.isLoadingData = false;
          console.log("数据加载完成，isLoadingData 设为 false");
        });
      }
    },

    async fetchAppList() {
      try {
        const response = await getAppList({ page: 1, pageSize: 100 });
        this.appList = response.data.list || [];
      } catch (error) {
        console.error("获取应用列表失败:", error);
        this.$message.error("获取应用列表失败");
      }
    },

    handleThemeChange(theme, colors) {
      console.log("主题切换:", theme, colors);
      console.log("isLoadingData:", this.isLoadingData);

      // 如果正在加载数据，不要覆盖已加载的配置
      if (this.isLoadingData) {
        console.log("正在加载数据，跳过主题切换");
        return;
      }

      // 如果提供了颜色配置，则更新表单
      if (colors) {
        this.form.title_color = colors.title_color;
        this.form.title_bg = colors.title_bg;
        this.form.ad_text_color = colors.ad_text_color;
        this.form.ad_content_color = colors.ad_text_color;
        this.form.ad_bg_color = colors.ad_bg_color;
        this.form.ad_inner_bg = colors.ad_bg_color;
        this.form.task_item_bg = colors.task_item_bg || "#16213e"; // 任务条目背景色
        this.form.ad_button_text_color = colors.ad_button_color;
        this.form.ad_button_color = colors.ad_button_bg;
        this.form.vc_reward_color = colors.vc_reward_color;
        this.form.vc_reward_bg = colors.ad_bg_color;
        this.form.background_color = colors.background_color;
      }

      this.$message.success(`已切换到 ${theme} 主题`);
    },

    handleUploadDefault() {
      this.$refs.imageUpload.$el.querySelector("input").click();
      this.currentUploadType = "default";
    },

    handleUploadPromo() {
      this.$refs.imageUpload.$el.querySelector("input").click();
      this.currentUploadType = "promo";
    },

    handleUploadCurrency() {
      this.$refs.currencyUpload.$el.querySelector("input").click();
    },

    async handleImageUpload(file) {
      console.log("上传图片:", file, this.currentUploadType);

      try {
        // 上传图片到服务器
        const loading = this.$loading({
          lock: true,
          text: "上传中...",
          spinner: "el-icon-loading",
          background: "rgba(0, 0, 0, 0.7)",
        });

        const response = await uploadImage(file.raw);
        loading.close();

        if (response.code === 200 && response.data) {
          const imageUrl = "http://192.168.6.235:3000" + response.data.url;

          if (this.currentUploadType === "default") {
            this.form.default_image = imageUrl;
            this.form.default_image_name = file.name;
            this.$message.success("默认图片上传成功");
          } else if (this.currentUploadType === "promo") {
            this.form.promo_image = imageUrl;
            this.form.promo_image_name = file.name;
            this.$message.success("货币促销图片上传成功");
          }
        } else {
          this.$message.error("上传失败：" + (response.message || "未知错误"));
        }
      } catch (error) {
        console.error("上传图片失败:", error);
        this.$message.error("上传失败：" + (error.message || "网络错误"));
      }

      return false; // 阻止 Element UI 的默认上传行为
    },

    async handleCurrencyUpload(file) {
      console.log("上传货币图标:", file);

      try {
        // 上传图标到服务器
        const loading = this.$loading({
          lock: true,
          text: "上传中...",
          spinner: "el-icon-loading",
          background: "rgba(0, 0, 0, 0.7)",
        });

        const response = await uploadImage(file.raw);
        loading.close();

        if (response.code === 200 && response.data) {
          this.form.currency_icon =
            "http://192.168.6.235:3000" + response.data.url;
          this.form.currency_icon_name = file.name;
          this.$message.success("货币图标上传成功");
        } else {
          this.$message.error("上传失败：" + (response.message || "未知错误"));
        }
      } catch (error) {
        console.error("上传货币图标失败:", error);
        this.$message.error("上传失败：" + (error.message || "网络错误"));
      }

      return false; // 阻止 Element UI 的默认上传行为
    },
    handleSave() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            this.loading = true;

            if (this.isEditMode) {
              // 编辑模式：更新配置
              await updateOfferwallConfig(this.configId, this.form);
              this.$message.success("积分墙Plus更新成功");
            } else {
              // 创建模式：创建新配置
              await createOfferwallConfig(this.form);
              this.$message.success("积分墙Plus创建成功");
            }

            this.$router.push("/points/offerwall/list");
          } catch (error) {
            console.error("保存失败:", error);
            this.$message.error(error.message || "保存失败，请重试");
          } finally {
            this.loading = false;
          }
        }
      });
    },

    async handleLock() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            this.loading = true;

            let configId = this.configId;

            if (this.isEditMode) {
              // 编辑模式：先更新配置
              await updateOfferwallConfig(this.configId, this.form);
            } else {
              // 创建模式：先创建配置
              const response = await createOfferwallConfig(this.form);
              configId = response.data.id;
            }

            // 然后锁定配置
            await lockOfferwallConfig(configId);

            this.$message.success("积分墙Plus已锁定并发布到客户端");
            this.$router.push("/points/offerwall/list");
          } catch (error) {
            console.error("锁定失败:", error);
            this.$message.error(error.message || "锁定失败，请重试");
          } finally {
            this.loading = false;
          }
        } else {
          this.$message.warning("请检查必填项");
        }
      });
    },

    handleCancel() {
      this.$router.back();
    },

    handleDelete() {
      this.$confirm("确定要删除此积分墙配置吗？删除后无法恢复", "警告", {
        confirmButtonText: "确定删除",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          try {
            this.loading = true;
            const { deleteOfferwallConfig } = await import(
              "@/api/offerwallConfig"
            );
            await deleteOfferwallConfig(this.configId);
            this.$message.success("删除成功");
            this.$router.push("/points/offerwall/list");
          } catch (error) {
            console.error("删除失败:", error);
            this.$message.error("删除失败，请重试");
          } finally {
            this.loading = false;
          }
        })
        .catch(() => {
          // 取消删除
        });
    },

    goBack() {
      this.$router.back();
    },
  },
};
</script>

<style lang="scss" scoped>
.offerwall-create-container {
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

.offerwall-form {
  background: white;
  padding: 30px;
  border-radius: 4px;
}

.form-section {
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 1px solid #ebeef5;

  &:last-of-type {
    border-bottom: none;
  }
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 20px 0;
  padding: 10px 15px;
  background-color: #e3e3e3;
  border-radius: 4px;
  border-bottom: 2px solid #409eff;
}

.help-text {
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

.link-text {
  color: #409eff;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

// 展示位置样式
.position-search {
  .position-list {
    margin-top: 15px;
    padding: 15px;
    background-color: #f9f9f9;
    border-radius: 4px;

    .el-checkbox {
      display: block;
      margin: 10px 0;
    }
  }
}

// 颜色配置区域样式
.color-config-section {
  margin-top: 20px;

  .el-form-item {
    margin-bottom: 20px;
  }
}

// 颜色选择器组样式
.color-picker-group {
  display: flex;
  align-items: center;

  .color-label {
    min-width: 50px;
    margin-right: 10px;
    font-size: 14px;
    color: #606266;
  }

  .el-input {
    flex: 1;

    ::v-deep .el-input__inner {
      background-color: #f5f5f5;
      cursor: default;
    }
  }

  ::v-deep .el-input-group__append {
    padding: 0;
    background-color: white;
    border-left: 1px solid #dcdfe6;

    .el-color-picker {
      display: flex;
      align-items: center;
      padding: 0 8px;
    }

    .el-color-picker__trigger {
      width: 32px;
      height: 32px;
      border: 1px solid #dcdfe6;
    }
  }
}

// 隐藏的上传组件
.upload-hidden {
  display: none;
}

// 上传相关样式
.upload-inline {
  display: inline-block;
  margin: 0 5px;
}

.file-name {
  color: #606266;
  font-size: 14px;
}

// 颜色选择器样式
::v-deep .el-input-group__append {
  padding: 0 10px;
  background-color: white;
}
::v-deep .el-color-picker {
  .el-color-picker__trigger {
    width: 30px;
    height: 30px;
  }
}

// 上传样式
.upload-inline {
  display: inline-block;
  margin: 0 5px;
}

.file-name {
  margin-left: 10px;
  color: #606266;
  font-size: 14px;
}

// 高级设置样式
.advanced-settings {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

// 操作按钮
.form-actions {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 2px solid #ebeef5;
  text-align: left;

  .el-button {
    margin-right: 15px;
  }
}

// 响应式
@media (max-width: 768px) {
  .offerwall-create-container {
    padding: 10px;
  }

  .offerwall-form {
    padding: 20px 15px;
  }

  ::v-deep .el-form-item__label {
    text-align: left !important;
  }
}
</style>
