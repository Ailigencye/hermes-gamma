# Hermes Gamma

**让启动时的轨道展开成 Hermes 的真实桌面。** · [安装与回退](#安装与回退) · [English](#english)

![Gamma 启动动画：信号抵达、晶体成形、轨道展开至输入框](docs/demo.gif)

> 非官方 Hermes Agent Desktop 扩展 · v2.3.0 · Windows 11 实测。上图来自离线分镜预览，界面为示意，不代表实机帧率。

一束光在中心凝成晶体。连接期间，四条轨道错速运转；网关连接、启动遮罩退出且编辑器布局稳定后，轨道从当前姿态展开，最后一道光落在真实输入框。

- 从桌面 CSS 变量取色，支持深色、浅色和减少动态效果。
- Canvas 2D 绘制，局部缓存晶体切面与轨道纹理；无需额外模型、远程资源或音频。
- 点击或按 `Esc` 可跳过。连接失败、引导及重试交回 Hermes，不伪造连接成功。

### 先看效果

下载并解压，双击 `preview.html`。可重播、持续等待、模拟就绪、切换主题。该文件是独立的 V2 设计预览，使用预置色板和演示桌面，不读取本机账户，不是插件性能测试。

## 安装与回退

需要带桌面插件 SDK 的 Hermes Desktop，**不是**命令行 Python 插件。仅安装来自可信来源的代码，桌面插件可以访问界面。

1. 从托盘完全退出 Hermes。找到应用实际使用的 `HERMES_HOME`（包含 `config.yaml` 的目录），不要把配置文件复制到项目里。
2. 将整个 `gamma-boot` 文件夹复制到 `HERMES_HOME/desktop-plugins/` 下。若已有同名目录，先移到插件目录外备份，不要合并。最终路径应为 `HERMES_HOME/desktop-plugins/gamma-boot/plugin.js`。
3. 重新打开桌面。若没有播放，检查插件启用状态、系统减少动态效果和桌面版本。连接已完成时不会补播。
4. 回退：退出桌面，将 `gamma-boot` 移出 `desktop-plugins`，如有旧版则放回备份；再启动。

**插件版不修改 Hermes 程序。** 由于加载顺序，可能短暂看到原生羽翼。需要首帧保护和阻止羽翼挂载时，另见 [可选原生增强](optional/README.md)。此项严格限定构建，不是通用安装器。

### 开发与兼容性

源码仓库使用 Node.js 24，`node build.cjs` 从 `source/` 生成 `gamma-boot/plugin.js`，无需联网。`node --check gamma-boot/plugin.js` 检查语法。可选：已安装 Microsoft Edge 与 `@playwright/test` 时运行 `node tests/lifecycle.cjs`（测试用 SDK 替身，不发送消息）。预览与 GIF 是单独的展示文件，不由该构建更新。

实测参考：Hermes 源码版本 `064c0c9df2d1df27a813b5978bcd11fd757dcb2d` 附近的 Windows 打包版。插件依赖 Portal 连接层及编辑器 DOM；桌面更新可能改变这些接口，其他平台未验证。完整原生版已验证深浅色交接、Esc、失败回退与编辑器输入；插件单独安装时首帧表现可能不同。

### English

An unofficial, theme-aware startup animation for Hermes Agent Desktop. Open `preview.html` offline for an interactive mock-up. Quit Hermes, back up any previous copy outside the plugin directory, then copy `gamma-boot/` into `$HERMES_HOME/desktop-plugins/`. Restart Hermes. Press Esc to skip. Move the folder out to uninstall. The optional native recipe is for one exact Windows build only. No Hermes application binaries are distributed here.

### 说明

本项目与 Nous Research 无官方隶属关系。Hermes 名称用于说明兼容性。原生增强涉及的上游代码许可见 [Hermes MIT 声明](optional/HERMES-LICENSE.txt)，该声明不代表 Gamma 自身的授权选择。
