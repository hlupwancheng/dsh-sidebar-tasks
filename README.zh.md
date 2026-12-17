# 随手待办 · DeepSeek Harness 左侧栏插件

**一份住在 DSH 左侧栏里的轻量待办清单，数据只留在当前浏览器。**

[English](README.md) | 简体中文

![亮色主题下的 Quick tasks](assets/screenshots/tasks-light.png)

随手待办在左侧栏的「全局面板」区增加一个 **待办**（英文界面为 **Tasks**）入口。点击后，主区域打开一页专注的清单：快速写下一件要做的事、勾选完成、按状态筛选，误删后还能在 8 秒内撤销。界面跟随 DSH 当前语言以及亮色 / 暗色主题。

## 功能

- **真正的侧栏入口**：通过 DSH 的 `sidebar.panellist` 与 `main` 槽位注册主题感知的便签图标和本地化标签 **待办 / Tasks**，可与其他全局面板并列，也支持收起后的图标栏。
- **快速记录**：输入后按 `Enter` 或点击 **添加** 即可创建。空白不会创建，连续空白会被整理；单条最多 160 个用户感知字符，表情符号按一个字素簇计数，不会被截断成半个。
- **勾选完成**：点击整条事项或左侧圆圈即可切换状态；已完成事项显示实心对勾与带删除线的次要文字。
- **筛选与计数**：**全部 / 待办 / 已完成** 各自显示数量；新增事项后自动回到「全部」。
- **可撤销的删除**：点击垃圾桶后事项被移除，页面底部出现 8 秒的 **撤销** 提示。撤销会把事项放回原位置；再次删除另一个事项会替换上一次的撤销机会。
- **明确的空状态**：分别处理列表为空、当前筛选为空和全部完成后的情景。
- **兼顾键盘与触屏**：在筛选视图下勾选导致当前事项消失时，焦点会移到相邻事项或输入框；焦点样式清晰；粗指针设备下交互目标提升到 44px；过渡遵循 `prefers-reduced-motion`。
- **不联网、不调用模型**：Host 半部为空，事项不会离开当前浏览器。

## 界面截图

以下图片均由 DSH Desktop 0.3.0-rc.3 中的真实界面截取，使用英文演示数据，并分别展示亮色与暗色主题。

| 亮色主题 | 暗色主题 |
| --- | --- |
| ![亮色主题的待办清单](assets/screenshots/tasks-light.png) | ![暗色主题的待办清单](assets/screenshots/tasks-dark.png) |

<p>
  <img src="assets/screenshots/sidebar-entry.png" width="260" alt="DSH 左侧栏全局面板中的 Tasks 入口">
</p>

## 安装

要求 DSH `^0.3.0-rc.3`。兼容范围故意收得较窄，因为这是本版本实际开发和测试所用的发行版。

本包已作为 **`dsh-sidebar-tasks`** 发布到 npm，可直接从公共 registry 安装：

- **DSH Desktop / 插件页**：打开 **插件**，选择 **添加插件**，输入 `dsh-sidebar-tasks`，然后安装并启用。
- **DSH CLI（网页配置）**：`dsh plugin --profile web add dsh-sidebar-tasks`。若使用其他配置名，请把 `web` 换掉。
- **本地开发**：在插件页把本仓库目录作为本地 bundle 安装。它没有运行时依赖，也不需要构建。

启用后，在左侧栏点击 **待办**（英文界面为 **Tasks**）。本地安装时如果 DSH 窗口已经打开，按 DSH 正常的 HMR 提示或刷新页面即可。

## 使用

1. 在左侧栏「全局面板」中点击 **待办**。
2. 在顶部输入框写下事项，按 `Enter` 或点击 **添加**。
3. 点击事项或它的圆圈即可完成；再点一次恢复为未完成。
4. 使用 **全部 / 待办 / 已完成** 切换视图，每个标签内的数字是对应数量。
5. 点击行尾垃圾桶可删除；若是误删，请在 8 秒内点击底部 **撤销**。

输入时右侧显示 `当前字数/160`。上限通过 `Intl.Segmenter` 按字素簇计算（有码点回退），因此表情符号和组合字符都算作单个可见字符。

## 数据、隐私与限制

- 数据仅保存在当前浏览器的 `localStorage` 中，键名为 `dsh.sidebar-tasks.v1`。它按浏览器和站点来源隔离，不按 DSH 账号隔离；不会同步到其他设备或浏览器，也不会写入 DSH 会话日志。
- 插件不发起网络请求，不调用模型，不读取会话内容或工作区文件，也不会为智能体注册工具或提示词。其 Host 入口只有一个空的 `apply` 函数。
- 如果浏览器禁止存储或存储空间不足，页面会显示警告，并仅在当前页面内存中保留更改；刷新或关闭后这些更改可能丢失。
- 停用插件后入口和页面消失，但浏览器里的存储仍在。清除 DSH 页面来源的站点数据会一并清除待办。
- 同一浏览器配置下的多个 DSH 窗口可以收到 `storage` 同步事件，但没有跨窗口并发锁；几乎同时发生的修改以最后一次写入为准，一个窗口可能覆盖另一个窗口的更改。需要可靠编辑时请只保留一个窗口。
- 不包含：云同步、导入 / 导出、提醒、截止日期、编辑已有事项或回收站。撤销只对最近一次删除生效且限 8 秒；再次删除、超时、刷新或关闭页面后，旧删除无法恢复。
- 仅测试过 DSH `0.3.0-rc.3`。其他 DSH 版本可能调整侧栏或语言 API，在测试通过前不声明兼容。插件使用 `sidebar.panellist`、`main` 槽位、`ctx.locale` 和文档列出的 `--dsw-alias-*` 主题变量。

## 开发

这是无需构建的纯 JavaScript 插件，没有运行时依赖。React 和 DSH 客户端服务由宿主提供。

| 文件 | 用途 |
| --- | --- |
| `client.js` | 以 `dsh-sidebar-tasks` 注册的客户端模块；包含界面、本地存储、本地化与槽位注册。 |
| `index.js` | bundle 需要的空 Host 入口。 |
| `cordis.patch.yml` | 向 DSH Loader 插入 `sidebar-tasks` 行。 |
| `locale/en.json`、`locale/zh.json` | 插件页和插件市场使用的展示文案。 |
| `icon.svg` | 原创的 36×36 图标，用于插件页和商店列表。 |
| `assets/screenshots/` | 真实界面截图，由 `screenshots.json` 列出供商店展示。 |
| `scripts/check.mjs` | 无依赖的仓库与打包预检，由 `npm run check` 和 `prepack` 调用。 |
| `submission/` | 可直接改写的社区插件索引 PR 模板。 |

需要 Node.js 20 或更新版本运行检查：

```sh
npm run check
npm pack --dry-run
```

界面样式只引用 DSH 主题变量（`--dsw-alias-*`）及宿主的框架留白变量，不嵌入字面 UI 颜色。`client.js` 不直接导入任何 DSH 客户端 UI 包。

### 发布状态

公开仓库 [`hlupwancheng/dsh-sidebar-tasks`](https://github.com/hlupwancheng/dsh-sidebar-tasks) 已上线，`main` 已推送并设置了 `dsh-plugin` topic。npm 包已发布为 `dsh-sidebar-tasks@1.0.1`。发布验证与后续社区市场投稿步骤见 [RELEASING.md](RELEASING.md)。

## 许可证

[MIT](LICENSE) © 2026 hlupwancheng。

DeepSeek Harness 与 DeepSeek 名称仅用于说明兼容性。本社区插件不是 DeepSeek 官方产品。
