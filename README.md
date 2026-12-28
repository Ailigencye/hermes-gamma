<div align="center">

# Hermes Gamma

[![Release](https://img.shields.io/github/v/release/Ailigencye/hermes-gamma?style=flat-square&color=8B5CF6)](https://github.com/Ailigencye/hermes-gamma/releases/latest)
[![Stars](https://img.shields.io/github/stars/Ailigencye/hermes-gamma?style=flat-square&color=EAB308)](https://github.com/Ailigencye/hermes-gamma/stargazers)
[![Downloads](https://img.shields.io/github/downloads/Ailigencye/hermes-gamma/total?style=flat-square&color=22C55E)](https://github.com/Ailigencye/hermes-gamma/releases)
[![License](https://img.shields.io/github/license/Ailigencye/hermes-gamma?style=flat-square&color=3B82F6)](https://github.com/Ailigencye/hermes-gamma/blob/main/LICENSE)
![Platform](https://img.shields.io/badge/Platform-Windows%2011-0078D4?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-Canvas%202D-F7DF1E?style=flat-square)

**四条轨道展开，成为你的 Hermes 桌面。**

A theme-aware startup animation for Hermes Agent Desktop.

[**在线体验 · Live demo**](https://ailigencye.github.io/hermes-gamma/preview.html)　·　[**下载 v2.3.0**](https://github.com/Ailigencye/hermes-gamma/releases/download/v2.3.0/Hermes-Gamma-v2.3.0.zip)　·　[安装教程](#安装教程)　·　[English](#english)

[![点击动图，在线体验一束光凝成晶体、轨道展开为桌面的过程](docs/demo.gif)](https://ailigencye.github.io/hermes-gamma/preview.html)

<sub>非官方桌面插件 · Windows 11 实测 · Canvas 2D</sub>

</div>

## 试试在不同的瞬间展开

打开 [交互预览](https://ailigencye.github.io/hermes-gamma/preview.html)，保持「持续等待」开启。等光点沿轨道交会时，点击 **模拟就绪**。再按 `R` 重播，换个时机试一次。

每次展开都从轨道当下的位置开始。外环沿窗口边缘拉开，内侧的弧线逐渐贴合侧栏、顶栏和输入框。晶体收成一个光点，最后停在可以打字的地方。

预览页可以切换主题、拖动进度条、调慢播放速度，按 `H` 隐藏控件。也可以解压下载包，双击 `preview.html` 离线观看。网页和 GIF 使用示意桌面，不会连接你的 Hermes。

## 装进桌面后

- **跟随当前主题。** 轨道、晶体、文字与高光直接取色于 Hermes 桌面的 CSS 变量。切换明暗主题，不用另配色板。
- **等到真的能输入。** 网关连接期间，轨道持续运转，不会重复开场。等连接遮罩退出、编辑器位置稳定后，动画才展开，露出实际工作区。
- **随时跳过。** 点击或按 `Esc` 即可退出动画，不会跳过连接流程。遇到错误、重试或首次引导，Gamma 把控制权交还 Hermes。开启系统「减少动态效果」时不播放。

## 安装教程

需要支持桌面插件 SDK 的 **Hermes Agent Desktop**。普通安装只需复制一个文件夹，不需要 Node.js、Python 或 API 密钥。

1. [下载安装包](https://github.com/Ailigencye/hermes-gamma/releases/download/v2.3.0/Hermes-Gamma-v2.3.0.zip) 并解压。也可到 [发布页](https://github.com/Ailigencye/hermes-gamma/releases/latest) 查看版本说明和 `SHA256SUMS.txt`。
2. 从系统托盘完全退出 Hermes。找到桌面实际使用的 `HERMES_HOME`，也就是存放 `config.yaml` 的目录。
3. 将解压后的整个 `gamma-boot` 文件夹放到 `desktop-plugins` 下。没有 `desktop-plugins` 就新建一个。如果已有同名插件，先移到插件目录外备份。
4. 重新启动 Hermes。安装后目录应如下，注意不要多套一层文件夹：

```text
HERMES_HOME/
├── config.yaml
└── desktop-plugins/
    └── gamma-boot/
        └── plugin.js
```

**卸载或回退：** 退出 Hermes，将 `gamma-boot` 移出 `desktop-plugins`。如果之前做过备份，把旧版放回原位即可。使用过原生增强的用户，请先按下方说明恢复程序文件。

### 是否需要原生增强？

大多数人先装普通插件即可。两种方式使用同一套动画，区别在于谁先接管启动画面。

| | 普通插件（推荐） | [可选原生增强](optional/README.md) |
|---|---|---|
| 修改 Hermes 程序文件 | 不修改 | 修改两份桌面渲染资源 |
| 启动第一帧 | 可能短暂看见原生羽翼 | Gamma 正常接管时不创建羽翼画布 |
| 适用范围 | 需要兼容的桌面 SDK 和界面结构 | 仅适配通过文件校验的特定 Windows 构建 |

> 原生增强不是通用补丁。请先备份，校验不通过就保留普通插件。Hermes 升级后，不要用旧版资源覆盖新版程序。

## 常见问题

**复制后为什么没有播放？** 先检查文件夹层级、插件是否启用，以及系统是否开启了「减少动态效果」。如果安装时已经连接完成，Gamma 不会在当前会话补播。请从托盘退出后重新启动。

**网页和实机为什么看起来不完全一样？** 网页使用预设主题和示意布局。插件则测量实际窗口、侧栏和输入框的位置，等待时长也取决于这次连接。GIF 只展示动作，不代表实机帧率。

**遇到兼容性问题？** 请在 [Issues](https://github.com/Ailigencye/hermes-gamma/issues) 附上桌面版本、操作系统、安装方式和出问题的动画阶段。请勿上传密钥、配置文件或私人会话。

## 开发与测试

插件用 Canvas 2D 绘制轨道和晶体，分别缓存轨道前后两面的纹理与晶体切面。展开时，外环轮廓直接决定工作区的可见区域，不需要截取桌面快照。

在源码仓库根目录使用 Node.js 24：

```sh
node build.cjs
node --check gamma-boot/plugin.js
```

`build.cjs` 从 `source/` 生成插件，不会更新独立预览或 GIF。已安装 Microsoft Edge 和 `@playwright/test` 时，可运行 `node tests/lifecycle.cjs`。测试使用模拟 SDK，不发送聊天消息。

实测环境为 Windows 11，参考 Hermes 源码提交 `064c0c9df2d1df27a813b5978bcd11fd757dcb2d`。插件依赖 Portal 连接层与编辑器的页面结构，桌面更新可能影响兼容性。其他平台尚未验证。

## English

[Try the interactive demo](https://ailigencye.github.io/hermes-gamma/preview.html) · [Download v2.3.0](https://github.com/Ailigencye/hermes-gamma/releases/download/v2.3.0/Hermes-Gamma-v2.3.0.zip) · [Release notes](https://github.com/Ailigencye/hermes-gamma/releases/latest)

Hermes Gamma turns four moving orbits into the edges of your Hermes workspace. The plugin uses your desktop theme and waits for the gateway and editor to be ready. The last point of light lands in the message box.

In the browser demo, click **模拟就绪** to trigger the transition. Press `R` to replay or `H` to hide the controls. The demo uses a mock workspace and never connects to your desktop.

**Install:** Quit Hermes from the system tray. Extract the ZIP and copy `gamma-boot/` into `$HERMES_HOME/desktop-plugins/`. Back up any existing copy outside that directory first. Restart Hermes. Press `Esc` or click to skip. To uninstall, quit Hermes and move the folder out again.

The standard plugin leaves application files untouched. The optional native patch suppresses the original wings during startup and only supports one verified Windows build. Do not apply it if the file checks fail.

## 关于项目

由 [Ailigencye](https://github.com/Ailigencye) 维护。Hermes Gamma 是独立社区项目，与 Nous Research 无官方隶属关系。原生增强涉及的上游代码遵循 [Hermes 的 MIT 许可](optional/HERMES-LICENSE.txt)。
