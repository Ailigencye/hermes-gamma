## Hermes Gamma v3.1.0 · 独立渲染版

四条轨道依旧从当前姿态展开，动画现在由独立的 Electron 透明视图和 Web Worker 绘制。

- 修复启动时鼠标左、中、右键误跳过；保留 Esc。
- 跟随桌面主题，等待真实网关和输入框就绪，结束后释放动画视图。
- 在指定 Windows 构建上生成并排副本，保留原程序和原快捷方式。

**安装前请读 [安装说明](https://github.com/Ailigencye/hermes-gamma/blob/v3.1.0/README.md#安装教程)。** 下载 `Hermes-Gamma-v3.1.0.zip`，使用 Node.js 24 运行 `node v31/install.cjs "程序目录"` 先检查。仅复制 gamma-boot 仍是兼容版。检查失败请保留 [2.3.0](https://github.com/Ailigencye/hermes-gamma/releases/tag/v2.3.0)，不要强制替换文件。

[在线视觉预览](https://ailigencye.github.io/hermes-gamma/preview.html) · 仍可能出现偶发长帧，不承诺固定帧率。

**English:** Dedicated renderer and worker, click protection and side-by-side installation. One verified Windows unpacked build only. The ZIP contains a local generator, not Hermes binaries. Check compatibility before applying. Quit the copy and launch the original to roll back.
