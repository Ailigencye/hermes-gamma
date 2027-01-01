<div align="center">

# Hermes Gamma

[![Release](https://img.shields.io/github/v/release/Ailigencye/hermes-gamma?style=flat-square&color=8B5CF6)](https://github.com/Ailigencye/hermes-gamma/releases/latest)
[![Stars](https://img.shields.io/github/stars/Ailigencye/hermes-gamma?style=flat-square&color=EAB308)](https://github.com/Ailigencye/hermes-gamma/stargazers)
[![Downloads](https://img.shields.io/github/downloads/Ailigencye/hermes-gamma/total?style=flat-square&color=22C55E)](https://github.com/Ailigencye/hermes-gamma/releases)
[![License](https://img.shields.io/github/license/Ailigencye/hermes-gamma?style=flat-square&color=3B82F6)](https://github.com/Ailigencye/hermes-gamma/blob/main/LICENSE)
![Platform](https://img.shields.io/badge/Platform-Windows%2011-0078D4?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-Canvas%202D-F7DF1E?style=flat-square)

**光丝织成晶体，轨道展开为你的 Hermes 桌面。**

A theme-aware startup animation for Hermes Agent Desktop.

[**在线体验 · Live demo**](https://ailigencye.github.io/hermes-gamma/preview.html)　·　[**下载 v4.1.0**](https://github.com/Ailigencye/hermes-gamma/releases/download/v4.1.0/Hermes-Gamma-v4.1.0.zip)　·　[安装教程](#安装教程)　·　[English](#english)

[![点击查看光丝成晶与透镜展开](docs/demo.gif)](https://ailigencye.github.io/hermes-gamma/preview.html)

<sub>非官方扩展 · Windows 11 指定构建 · WebContentsView + OffscreenCanvas</sub>

</div>

## 从光点到输入框

**v4.1.0 · Filament** 从一个光点开始。细线伸向两极，晶面从边缘向内闭合。球面光波依次留下六道光环，第二次脉冲沿轨道装配金属结构，最后照亮 HERMES 字标。

网关连接期间，轨道持续运行，不重播开场。连接层退出、输入框位置稳定后，机械结构沿原路收回，光环转成一枚透镜，露出正在加载的桌面。最后一道光落在输入框上。

- **主题**：读取桌面当前生效的色彩，支持明暗外观。浏览器预览使用随包提供的示例主题。
- **节奏**：限制卡顿后单帧追赶幅度，合并刻度绘制，减少跨进程通知。高负载下仍可能出现长帧。
- **控制**：按 `Esc` 跳过动画，连接继续；鼠标点击不跳过。连接失败或需要用户操作时交还界面。系统开启减少动态效果时跳过启动动画。

[在线预览](https://ailigencye.github.io/hermes-gamma/preview.html) 或离线打开 `preview.html`。点「模拟就绪」观察交接，`R` 重播，`H` 隐藏控制条。网页和 GIF 使用模拟桌面，不连接网关，不代表实机帧率。

## 安装教程

> **先检查兼容性。** 4.1 是本地生成的并排桌面副本，不是通用单文件插件。仅验证 Windows 11 上特定的 `win-unpacked` 构建（Hermes 源码参考 `064c0c9df2d1df27a813b5978bcd11fd757dcb2d`）。普通安装版、商店版和其他构建可能无法通过检查。只想装插件或校验失败？请用 [v2.3.0 普通版](https://github.com/Ailigencye/hermes-gamma/releases/tag/v2.3.0)。

**如何辨认支持的构建：** 与 v3.1.0 相同，不代表支持所有新版 Hermes。`Hermes.exe` SHA-256 应为 `1aaf7bd24a99ac62b9150ca3d1303debc7140a836669d43cba217f7a05a39c70`，安装器还会核对 ASAR 和资源。若出现 `Unsupported`，请勿跳过校验或降级日常客户端，可直接使用网页预览。

**从旧版升级：** 仍以原始 `win-unpacked` 为源，不要选已生成的 3.1 或 4.x 副本。旧版入口可以保留。

1. 下载并解压 [Hermes-Gamma-v4.1.0.zip](https://github.com/Ailigencye/hermes-gamma/releases/download/v4.1.0/Hermes-Gamma-v4.1.0.zip)。使用 Node.js 24，在解压后含 `v41` 的目录打开终端。将以下路径换为您可信的、只含程序文件的 Hermes 目录。**不要选用户数据目录**。

```powershell
node v41/install.cjs "D:\Apps\win-unpacked"
```

2. 看到 `Compatible host` 才继续。完全退出 Hermes。若已装本包同版 `gamma-boot`，保留即可；否则将旧插件移至插件目录外备份，再将包内 `gamma-boot` 复制到当前 `HERMES_HOME/desktop-plugins/`，确保 `gamma-boot/plugin.js` 只有一层。它是 **2.3.0 兼容入口**，单独复制不会启用 4.1。保留本包原始内容，修改后可能无法匹配。
3. 确保程序的上级目录可写，留出一份程序副本的空间。执行：

```powershell
node v41/install.cjs "D:\Apps\win-unpacked" --apply
```

4. 启动同级新目录 `Hermes-Gamma-4.1.0/Hermes.exe`。确保插件已启用。两份程序共用桌面设置，切换前请从托盘完全退出。原快捷方式仍然打开原版。

**回退：** 退出副本，打开原来的 Hermes。若不再使用 Gamma，将新增的 `gamma-boot` 移出插件目录，必要时恢复自己的备份。安装器不会覆盖已有目标；遇到失败不要运行残缺副本。上游更新后请优先使用更新的原程序，勿将旧资源复制回新版。

## 安装器改动了什么？

`v41/install.cjs` 校验 EXE、ASAR 和关键资源，接受指定原始构建或匹配的 2.3 原生增强构建。只在新副本写入启动页、连接组件、插件加载模块、主进程、预加载脚本和独立动画页面。仅当加载器识别到本包的 2.3.0 入口源码时，副本才改用 4.1 适配器。原程序不被修改。安装器不下载程序，不需要管理员权限、API 密钥或模型服务；指纹检查不等于验证第三方程序的安全性。

`v41/` 是本版源码，`v31/` 仅供旧版使用。内部 `gamma31` 是沿用的通信接口名。`build.cjs` 与 `source/` 仅构建 2.3 兼容入口，`optional/` 保留旧版说明和上游声明，请勿在 4.1 副本上重复打补丁。测试涵盖深浅色、鼠标、Esc、连接失败、输入焦点与视图释放。独立渲染仍共享 GPU，不能保证消除所有长帧。请在 [Issues](https://github.com/Ailigencye/hermes-gamma/issues) 提供系统、构建与出错阶段，不要上传会话或密钥。

## English

Gamma 4.1 builds a crystal from light filaments and opens a lens onto the real desktop. It renders the orbits in a transparent Electron view using a dedicated worker. The last light lands on the real editor. Press Esc to skip; mouse clicks no longer dismiss the animation. The browser demo is a visual mock-up.

**Windows, one exact unpacked build only.** Use the original application folder, not a previous Gamma copy. With Node.js 24, run the first command above against a trusted app-only folder. If compatible, quit Hermes, back up any existing plugin and copy the included `gamma-boot` into `$HERMES_HOME/desktop-plugins/`. Run the second command with `--apply`, then launch the sibling `Hermes-Gamma-4.1.0/Hermes.exe`. The 2.3 plugin is the compatibility entry, not the complete 4.1 release. Switch back by quitting the copy and launching the original. Never transplant old files after an update. Use [v2.3.0](https://github.com/Ailigencye/hermes-gamma/releases/tag/v2.3.0) if the check fails.

## License

[MIT](LICENSE) · Ailigencye · [Hermes Agent upstream notice](optional/HERMES-LICENSE.txt). Unofficial community project, not affiliated with Nous Research. No Hermes application binaries are distributed.
