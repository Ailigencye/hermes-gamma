## Hermes Gamma v4.1.0 · Filament / 光丝成晶

从中心的一束光，到输入框里的光标。

- 重做开场：光丝勾勒晶体，半透明切面逐面凝结；球面光波留下六道光环，机械轨道从节点双向展开。
- 重做交接：就绪后沿轨道回收机械结构，光环合成透镜，显露真实桌面。
- 调整高刷新率下的绘制节奏，限制长帧后单步推进至 32 ms，减少字标和轨道跳变。仍可能出现偶发卡顿，不保证固定帧率。
- 沿用独立透明视图、桌面主题、Esc 跳过及连接异常回退。

### 安装与升级

下载附件 `Hermes-Gamma-v4.1.0.zip` 和 `SHA256SUMS.txt`。使用 Node.js 24，先执行 `node v41/install.cjs "D:\Apps\win-unpacked"`（替换为原程序路径）。兼容范围与 v3.1.0 一致，仅支持通过指纹检查的 Windows 构建，不支持任意新版 Hermes。**不要在旧 Gamma 副本上覆盖安装。** 仅复制 `gamma-boot` 得到的是兼容版。退出副本即可切回原程序。

[安装与回退](https://github.com/Ailigencye/hermes-gamma/blob/v4.1.0/README.md#安装教程) · [在线预览](https://ailigencye.github.io/hermes-gamma/preview.html)

**English** — A new filament crystal, six orbital rings and a lens transition to the real editor. Frame pacing reduces abrupt jumps after stalls. Use Node.js 24 and the original supported Windows unpacked build. Check compatibility first; install side by side, never over an older Gamma copy. No Hermes binaries included.
