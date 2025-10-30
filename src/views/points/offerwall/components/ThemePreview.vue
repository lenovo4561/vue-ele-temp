<template>
  <div class="theme-preview-wrapper">
    <!-- 实时预览 -->
    <div class="preview-container">
      <div class="preview-phone">
        <div
          class="phone-header"
          :style="{ backgroundColor: computedTheme.headerBg }"
        >
          <div class="hamburger-icon">☰</div>
          <div
            class="header-title"
            :style="{ color: computedTheme.headerText }"
          >
            Title message
          </div>
          <div class="close-icon">✕</div>
        </div>

        <div
          class="phone-content"
          :style="{ backgroundColor: computedTheme.contentBg }"
        >
          <!-- 任务列表 -->
          <div
            v-for="(task, index) in previewTasks"
            :key="index"
            class="task-item"
            :style="{
              backgroundColor: computedTheme.itemBg,
              borderBottom: `2px solid ${
                computedTheme.itemBorderColor || computedTheme.itemBg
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
                :style="{ color: computedTheme.titleColor }"
              >
                {{ task.title }}
              </div>
              <div
                class="task-subtitle"
                :style="{ color: computedTheme.subtitleColor }"
              >
                {{ task.subtitle }}
              </div>
            </div>
            <div
              class="task-reward"
              :style="{
                backgroundColor: computedTheme.buttonBg,
                color: computedTheme.buttonText,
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

    <!-- 颜色配置详情 -->
    <div class="color-details">
      <h4 style="margin-bottom: 15px; color: #303133">颜色配置</h4>
      <div class="color-config-grid">
        <div class="color-item">
          <span class="color-label">标题文字</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{
                backgroundColor: customColors.title_color || '#333333',
              }"
            />
            <span class="color-code">{{
              customColors.title_color || "#333333"
            }}</span>
          </div>
        </div>
        <div class="color-item">
          <span class="color-label">标题背景</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{ backgroundColor: customColors.title_bg || '#ffffff' }"
            />
            <span class="color-code">{{
              customColors.title_bg || "#ffffff"
            }}</span>
          </div>
        </div>
        <div class="color-item">
          <span class="color-label">广告标题</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{
                backgroundColor: customColors.ad_text_color || '#333333',
              }"
            />
            <span class="color-code">{{
              customColors.ad_text_color || "#333333"
            }}</span>
          </div>
        </div>
        <div class="color-item">
          <span class="color-label">广告内容</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{
                backgroundColor: customColors.ad_content_color || '#666666',
              }"
            />
            <span class="color-code">{{
              customColors.ad_content_color || "#666666"
            }}</span>
          </div>
        </div>
        <div class="color-item">
          <span class="color-label">按钮文字</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{
                backgroundColor: customColors.ad_button_text_color || '#ffffff',
              }"
            />
            <span class="color-code">{{
              customColors.ad_button_text_color || "#ffffff"
            }}</span>
          </div>
        </div>
        <div class="color-item">
          <span class="color-label">按钮背景</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{
                backgroundColor: customColors.ad_button_color || '#999999',
              }"
            />
            <span class="color-code">{{
              customColors.ad_button_color || "#999999"
            }}</span>
          </div>
        </div>
        <div class="color-item">
          <span class="color-label">奖励文字</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{
                backgroundColor: customColors.vc_reward_color || '#808080',
              }"
            />
            <span class="color-code">{{
              customColors.vc_reward_color || "#808080"
            }}</span>
          </div>
        </div>
        <div class="color-item">
          <span class="color-label">背景颜色</span>
          <div class="color-display">
            <div
              class="color-box"
              :style="{
                backgroundColor: customColors.background_color || '#d2d2d2',
              }"
            />
            <span class="color-code">{{
              customColors.background_color || "#d2d2d2"
            }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ThemePreview",
  props: {
    theme: {
      type: String,
      default: "clean",
    },
    customColors: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      // 主题默认配置
      themeDefaults: {
        clean: {
          headerBg: "#f5f5f5",
          headerText: "#333333",
          contentBg: "#ffffff",
          itemBg: "#f9f9f9",
          itemBorderColor: "#eaeaea",
          titleColor: "#333333",
          subtitleColor: "#666666",
          buttonBg: "#e0e0e0",
          buttonText: "#333333",
        },
        bw: {
          headerBg: "#2c2c2c",
          headerText: "#ffffff",
          contentBg: "#1a1a1a",
          itemBg: "#333333",
          itemBorderColor: "#4b5e7b",
          titleColor: "#ffffff",
          subtitleColor: "#cccccc",
          buttonBg: "#000000",
          buttonText: "#ffffff",
        },
        deep_blue: {
          headerBg: "#1e40af",
          headerText: "#ffffff",
          contentBg: "#1e3a8a",
          itemBg: "#2563eb",
          itemBorderColor: "#324159",
          titleColor: "#ffffff",
          subtitleColor: "#bfdbfe",
          buttonBg: "#3b82f6",
          buttonText: "#ffffff",
        },
        tappy: {
          headerBg: "#dc2626",
          headerText: "#ffffff",
          contentBg: "#fef2f2",
          itemBg: "#ffffff",
          itemBorderColor: "#fecaca",
          titleColor: "#7f1d1d",
          subtitleColor: "#991b1b",
          buttonBg: "#f97316",
          buttonText: "#ffffff",
        },
        tapout: {
          headerBg: "#7c2d12",
          headerText: "#ffffff",
          contentBg: "#431407",
          itemBg: "#78350f",
          itemBorderColor: "#4c1c09",
          titleColor: "#ffffff",
          subtitleColor: "#fef3c7",
          buttonBg: "#dc2626",
          buttonText: "#ffffff",
        },
      },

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
    // 计算当前应用的主题样式
    computedTheme() {
      const baseTheme =
        this.themeDefaults[this.theme] || this.themeDefaults.clean;

      // 如果有自定义颜色，用自定义颜色覆盖
      if (this.customColors && Object.keys(this.customColors).length > 0) {
        return {
          headerBg: this.customColors.title_bg || baseTheme.headerBg,
          headerText: this.customColors.title_color || baseTheme.headerText,
          contentBg: this.customColors.background_color || baseTheme.contentBg, // 整体背景色
          itemBg: this.customColors.task_item_bg || baseTheme.itemBg, // 任务条目背景色（广告背景）
          itemBorderColor:
            this.customColors.ad_bg_color || baseTheme.itemBorderColor,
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
};
</script>

<style lang="scss" scoped>
.theme-preview-wrapper {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

// 实时预览样式
.preview-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  border-radius: 8px;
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

// 颜色配置详情
.color-details {
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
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
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.color-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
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
  font-family: "Courier New", monospace;
}

// 响应式调整
@media (max-width: 1200px) {
  .color-config-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .preview-container {
    padding: 20px 10px;
  }

  .preview-phone {
    width: 100%;
  }

  .color-config-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .task-title {
    font-size: 13px !important;
  }

  .task-subtitle {
    font-size: 11px !important;
  }
}
</style>
