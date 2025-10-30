<template>
  <div class="theme-selector">
    <!-- 主题选择 -->
    <div class="theme-selection">
      <el-row :gutter="20">
        <el-col
          v-for="theme in themes"
          :key="theme.value"
          :xs="12"
          :sm="8"
          :md="4"
          class="theme-col"
        >
          <div
            class="theme-card"
            :class="{ active: selectedTheme === theme.value }"
            @click="selectTheme(theme.value)"
          >
            <div class="theme-preview" :style="{ background: theme.gradient }">
              <div
                class="theme-header"
                :style="{ backgroundColor: theme.headerColor }"
              >
                <div class="theme-line" />
              </div>
              <div
                class="theme-content"
                :style="{ backgroundColor: theme.contentColor }"
              >
                <div class="theme-line" />
              </div>
            </div>
            <el-radio
              v-model="selectedTheme"
              :label="theme.value"
              class="theme-radio"
            >
              {{ theme.label }}
            </el-radio>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 实时预览 -->
    <div class="live-preview-section">
      <div class="preview-tabs">
        <el-button
          :type="previewTab === 'system' ? 'primary' : 'default'"
          size="small"
          @click="previewTab = 'system'"
        >
          系统默认值
        </el-button>
        <el-button
          :type="previewTab === 'custom' ? 'primary' : 'default'"
          size="small"
          @click="previewTab = 'custom'"
        >
          当切花框
        </el-button>
      </div>

      <div class="preview-container">
        <div class="preview-phone">
          <div
            class="phone-header"
            :style="{ backgroundColor: currentTheme.headerBg }"
          >
            <div class="hamburger-icon">☰</div>
            <div
              class="header-title"
              :style="{ color: currentTheme.headerText }"
            >
              Title message
            </div>
            <div class="close-icon">✕</div>
          </div>

          <div
            class="phone-content"
            :style="{ backgroundColor: currentTheme.contentBg }"
          >
            <!-- 任务列表 -->
            <div
              v-for="(task, index) in previewTasks"
              :key="index"
              class="task-item"
              :style="{
                backgroundColor: currentTheme.itemBg,
                borderBottom: `2px solid ${
                  currentTheme.itemBorderColor || currentTheme.itemBg
                }`,
              }"
            >
              <div class="task-icon">
                <div
                  class="icon-placeholder"
                  :style="{ backgroundColor: task.iconBg }"
                >
                  {{ task.iconText }}
                </div>
              </div>
              <div class="task-info">
                <div
                  class="task-title"
                  :style="{ color: currentTheme.titleColor }"
                >
                  {{ task.title }}
                </div>
                <div
                  class="task-subtitle"
                  :style="{ color: currentTheme.subtitleColor }"
                >
                  {{ task.subtitle }}
                </div>
              </div>
              <div
                class="task-reward"
                :style="{
                  backgroundColor: currentTheme.buttonBg,
                  color: currentTheme.buttonText,
                }"
              >
                <span class="coin-icon">🪙</span>
                <span class="reward-amount">{{ task.reward }}</span>
                <span class="reward-sub">{{ task.rewardSub }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ThemeSelector",
  props: {
    value: {
      type: String,
      default: "clean",
    },
    // 接收实时的颜色配置
    customColors: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      selectedTheme: this.value,
      previewTab: "system",

      themes: [
        {
          value: "clean",
          label: "Clean",
          gradient: "linear-gradient(to bottom, #e8e8e8, #f5f5f5)",
          headerColor: "#e8e8e8",
          contentColor: "#f5f5f5",
          // 预览样式配置
          headerBg: "#f5f5f5",
          headerText: "#333333",
          contentBg: "#ffffff",
          itemBg: "#f9f9f9",
          itemBorderColor: "#eaeaea", // 边缘颜色
          titleColor: "#333333",
          subtitleColor: "#666666",
          buttonBg: "#e0e0e0",
          buttonText: "#333333",
          backgroundColor: "#f0f0f0",
          // 表单颜色配置
          colors: {
            title_text: "文本",
            title_color: "#333333",
            title_bg: "#ffffff",
            ad_text: "标题",
            ad_text_color: "#a2a2a2",
            ad_bg: "边缘",
            ad_bg_color: "#eaeaea",
            ad_button_text: "文本",
            ad_button_color: "#ffffff",
            ad_button_bg: "#999999",
            vc_reward_text: "文本",
            vc_reward_color: "#808080",
            background: "背景",
            background_color: "#d2d2d2",
          },
        },
        {
          value: "bw",
          label: "B&W",
          gradient: "linear-gradient(to bottom, #333, #666)",
          headerColor: "#333",
          contentColor: "#666",
          // 预览样式配置
          headerBg: "#2c2c2c",
          headerText: "#ffffff",
          contentBg: "#1a1a1a",
          itemBg: "#333333",
          itemBorderColor: "#4b5e7b", // 边缘颜色
          titleColor: "#ffffff",
          subtitleColor: "#cccccc",
          buttonBg: "#000000",
          buttonText: "#ffffff",
          backgroundColor: "#0a0a0a",
          // 表单颜色配置
          colors: {
            title_text: "文本",
            title_color: "#ffffff",
            title_bg: "#333333",
            ad_text: "标题",
            ad_text_color: "#eef3ff",
            ad_bg: "边缘",
            ad_bg_color: "#4b5e7b",
            ad_button_text: "文本",
            ad_button_color: "#ffffff",
            ad_button_bg: "#000000",
            vc_reward_text: "文本",
            vc_reward_color: "#cccccc",
            background: "背景",
            background_color: "#d2d2d2",
          },
        },
        {
          value: "deep_blue",
          label: "Deep Blue",
          gradient: "linear-gradient(to bottom, #1e3a8a, #3b82f6)",
          headerColor: "#1e3a8a",
          contentColor: "#3b82f6",
          // 预览样式配置
          headerBg: "#1e40af",
          headerText: "#ffffff",
          contentBg: "#1e3a8a",
          itemBg: "#2563eb",
          itemBorderColor: "#324159", // 边缘颜色
          titleColor: "#ffffff",
          subtitleColor: "#bfdbfe",
          buttonBg: "#3b82f6",
          buttonText: "#ffffff",
          backgroundColor: "#172554",
          // 表单颜色配置（根据截图）
          colors: {
            title_text: "文本",
            title_color: "#ffffff",
            title_bg: "#0052b7",
            ad_text: "标题",
            ad_text_color: "#eef3ff",
            ad_bg: "边缘",
            ad_bg_color: "#324159",
            ad_button_text: "文本",
            ad_button_color: "#ffffff",
            ad_button_bg: "#009ca0",
            vc_reward_text: "文本",
            vc_reward_color: "#99d7f3",
            background: "背景",
            background_color: "#d2d2d2",
          },
        },
        {
          value: "tappy",
          label: "Tappy",
          gradient: "linear-gradient(to bottom, #dc2626, #f87171)",
          headerColor: "#dc2626",
          contentColor: "#f87171",
          // 预览样式配置
          headerBg: "#dc2626",
          headerText: "#ffffff",
          contentBg: "#fef2f2",
          itemBg: "#ffffff",
          itemBorderColor: "#fecaca", // 边缘颜色
          titleColor: "#7f1d1d",
          subtitleColor: "#991b1b",
          buttonBg: "#f97316",
          buttonText: "#ffffff",
          backgroundColor: "#fee2e2",
          // 表单颜色配置
          colors: {
            title_text: "文本",
            title_color: "#ffffff",
            title_bg: "#dc2626",
            ad_text: "标题",
            ad_text_color: "#7f1d1d",
            ad_bg: "边缘",
            ad_bg_color: "#fecaca",
            ad_button_text: "文本",
            ad_button_color: "#ffffff",
            ad_button_bg: "#f97316",
            vc_reward_text: "文本",
            vc_reward_color: "#991b1b",
            background: "背景",
            background_color: "#d2d2d2",
          },
        },
        {
          value: "tapout",
          label: "Tapout",
          gradient: "linear-gradient(to bottom, #7c2d12, #ea580c)",
          headerColor: "#7c2d12",
          contentColor: "#ea580c",
          // 预览样式配置
          headerBg: "#7c2d12",
          headerText: "#ffffff",
          contentBg: "#431407",
          itemBg: "#78350f",
          itemBorderColor: "#4c1c09", // 边缘颜色
          titleColor: "#ffffff",
          subtitleColor: "#fef3c7",
          buttonBg: "#dc2626",
          buttonText: "#ffffff",
          backgroundColor: "#292524",
          // 表单颜色配置
          colors: {
            title_text: "文本",
            title_color: "#3d110b",
            title_bg: "#ffffff",
            ad_text: "标题",
            ad_text_color: "#52a0c",
            ad_bg: "边缘",
            ad_bg_color: "#d0ecc2",
            ad_button_text: "文本",
            ad_button_color: "#ffffff",
            ad_button_bg: "#ef3e34",
            vc_reward_text: "文本",
            vc_reward_color: "#ff65a0",
            background: "背景",
            background_color: "#cdc4ca",
          },
        },
      ],

      // 预览任务数据
      previewTasks: [
        {
          iconBg: "#333333",
          iconText: "abc",
          title: "Check out the ABC news!",
          subtitle: "Watch a video...",
          reward: "30",
          rewardSub: "15",
        },
        {
          iconBg: "#ff6600",
          iconText: "",
          title: "Register today for your FREE Sample of Tide!",
          subtitle: "Register Now!",
          reward: "360",
          rewardSub: "180",
        },
        {
          iconBg: "#8b3a3a",
          iconText: "",
          title: "Join Disney Movie Club Today!",
          subtitle: "Subscribe Now",
          reward: "520",
          rewardSub: "260",
        },
        {
          iconBg: "#0097a7",
          iconText: "",
          title: "Play a mini-Game Of War for 60 seconds",
          subtitle: "Play a mini-Game of War!",
          reward: "160",
          rewardSub: "80",
        },
      ],
    };
  },

  computed: {
    // 当前选中的主题配置
    currentTheme() {
      const theme = this.themes.find((t) => t.value === this.selectedTheme);
      const baseTheme = theme || this.themes[0];

      // 如果有自定义颜色配置，则使用自定义颜色覆盖主题颜色
      if (this.customColors) {
        return {
          ...baseTheme,
          headerBg: this.customColors.title_bg || baseTheme.headerBg,
          headerText: this.customColors.title_color || baseTheme.headerText,
          contentBg: this.customColors.background_color || baseTheme.contentBg, // 整体背景色
          itemBg: this.customColors.task_item_bg || baseTheme.itemBg, // 任务条目背景色（广告背景）
          itemBorderColor:
            this.customColors.ad_bg_color || baseTheme.itemBorderColor, // 广告图片边缘
          titleColor: this.customColors.ad_text_color || baseTheme.titleColor,
          subtitleColor:
            this.customColors.ad_content_color || baseTheme.subtitleColor,
          buttonBg: this.customColors.ad_button_color || baseTheme.buttonBg,
          buttonText:
            this.customColors.ad_button_text_color || baseTheme.buttonText,
        };
      }

      return baseTheme;
    },
  },

  watch: {
    value(newVal) {
      this.selectedTheme = newVal;
    },
    selectedTheme(newVal) {
      const theme = this.themes.find((t) => t.value === newVal);
      this.$emit("input", newVal);
      this.$emit("change", newVal, theme ? theme.colors : null);
    },
    // 监听自定义颜色变化，确保预览实时更新
    customColors: {
      handler(newVal) {
        // 强制重新计算 currentTheme
        this.$forceUpdate();
      },
      deep: true,
    },
  },

  methods: {
    selectTheme(themeValue) {
      this.selectedTheme = themeValue;
    },
  },
};
</script>

<style lang="scss" scoped>
.theme-selector {
  margin: 20px 0;
}

// 主题选择样式
.theme-selection {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #e3e3e3;
  border-radius: 8px;
}

.theme-col {
  margin-bottom: 20px;
}

.theme-card {
  cursor: pointer;
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 10px;
  transition: all 0.3s;

  &:hover {
    border-color: #409eff;
    box-shadow: 0 2px 12px rgba(64, 158, 255, 0.3);
  }

  &.active {
    border-color: #409eff;
    background-color: #ecf5ff;
  }
}

.theme-preview {
  width: 100%;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.theme-header {
  height: 40%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.theme-content {
  height: 60%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.theme-line {
  width: 80%;
  height: 4px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 2px;
}

.theme-radio {
  width: 100%;
  text-align: center;

  ::v-deep .el-radio__label {
    font-size: 14px;
    font-weight: 500;
  }
}

// 实时预览样式
.live-preview-section {
  margin-top: 40px;
  padding: 30px;
  background: #fafafa;
  border-radius: 8px;
}

.preview-tabs {
  margin-bottom: 20px;
  text-align: center;

  .el-button {
    margin: 0 5px;
  }
}

.preview-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  border-radius: 8px;
  min-height: 600px;
  background-color: #e3e3e3;
}

.preview-phone {
  width: 375px;
  max-width: 100%;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.phone-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  transition: background-color 0.3s ease;

  .hamburger-icon,
  .close-icon {
    font-size: 20px;
    cursor: pointer;
    width: 30px;
    text-align: center;
  }

  .header-title {
    flex: 1;
    text-align: center;
    font-size: 16px;
    font-weight: 600;
    transition: color 0.3s ease;
  }
}

.phone-content {
  max-height: 500px;
  overflow-y: auto;
  padding: 10px;
  transition: background-color 0.3s ease;
}

.task-item {
  display: flex;
  align-items: center;
  padding: 15px;
  margin-bottom: 10px;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(5px);
  }
}

.task-icon {
  margin-right: 15px;

  .icon-placeholder {
    width: 50px;
    height: 50px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
    color: white;
  }
}

.task-info {
  flex: 1;
  min-width: 0;

  .task-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.3s ease;
  }

  .task-subtitle {
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.3s ease;
  }
}

.task-reward {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 15px;
  border-radius: 8px;
  min-width: 70px;
  transition: all 0.3s ease;

  .coin-icon {
    font-size: 16px;
    margin-bottom: 2px;
  }

  .reward-amount {
    font-size: 18px;
    font-weight: bold;
    line-height: 1;
  }

  .reward-sub {
    font-size: 11px;
    opacity: 0.8;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .preview-container {
    padding: 20px 10px;
    min-height: 500px;
  }

  .preview-phone {
    width: 100%;
  }

  .task-title {
    font-size: 13px !important;
  }

  .task-subtitle {
    font-size: 11px !important;
  }
}
</style>
