# 彬彬 · AI 产品演示剪辑

将录屏、截图和口播制作成动画演示的 Codex Skill。支持单张截图起步，默认输出 1080p、60 fps。SRT 用于同步动作，默认不显示底部字幕。

| 模板 | 适用场景 |
| --- | --- |
| 一 · 透视讲解 | 聚焦一个操作，跟随鼠标运镜 |
| 二 · 动态时间轴 | 串联多个操作阶段 |
| 三 · 动态引线 | 指出界面位置和分工 |
| 四 · 三维分层 | 拆开界面模块再归位 |
| 五 · 沉浸式交互 | 选择模型、图片飞入、打字和荧光笔高亮 |

## v5.6 安装与自检

把下面这句话发给 Codex 即可。仅下载仓库不会触发安装。

> 请从 https://github.com/Achang-8/binbin-demo-edit 安装 binbin-demo-edit Skill，已有版本请先备份。按当前系统运行仓库的环境配置脚本，完成试渲染并告诉我结果。

也可在下载的 Skill 根目录运行对应命令。

| 系统 | 配置并首次试渲染 |
| --- | --- |
| Windows x64（PowerShell） | `.\scripts\setup.cmd` |
| macOS（Apple 芯片或 Intel） | `bash scripts/setup.sh` |

首次配置需要联网。优先复用 Node.js 22+ 和 npm，缺少时从 Node.js 官网下载 24.15.0 并校验 SHA-256。脚本按锁文件安装 Remotion 等依赖，优先使用本机 FFmpeg、ffprobe 和 Chrome，缺少时使用 Remotion 随附的媒体工具或下载无头浏览器。自定义浏览器可设置 BINBIN_CHROME 指向可执行文件。

缓存位于 Windows 的 `%LOCALAPPDATA%\binbin-demo-edit` 或 Mac 的 `~/Library/Caches/binbin-demo-edit`。无需修改系统 PATH。首次成功会显示 PASS，后续复用缓存。命令后可加 `--check` 只检测（缺项返回 2）、`--test` 重新试渲染或 `--repair` 备份并重装项目依赖。Windows 已实测，macOS 已做脚本语法检查，尚未实机验证。

重新启动 Codex 后，在新对话中附上素材并调用 $binbin-demo-edit。可以让助手根据口播和素材选模板，也可以直接说“用模板五演示图片飞入和提示词输入，只高亮运镜词”。

## 使用

可提供口播 MP4、SRT 和录屏，按需附截图。也可只提供录屏与截图，或单张截图。模板五的提示词请提供可复制文本。助手负责判断重点、测量坐标和安排时间。生成脚本只读取已编排的计划。

[完整制作流程](SKILL.md) · [模板五参数与示例](references/interaction.md)

每次剪辑先运行上面的配置命令。按 SKILL.md 使用同一脚本的 prepare、still、render 和 mux 子命令。新工程会链接到共享依赖，请使用空输出目录。

## 素材和字体

- 自备动态背景，计划中设置 bg 或使用环境变量 BINBIN_DEMO_BG。默认透明度 45%，未提供时使用深色背景。
- 英文默认 Montserrat，可选 Oswald 或 Orbitron。中文标题使用站酷庆科黄油体。随附字体的许可见 assets 下同名字体说明。
- 中文小字按需出现。可自行将有权使用的 OPlusSans3-Medium.ttf 放进 assets，缺少时使用系统字体。
- 示例仅用于说明编排，使用自己的素材替换路径、文案与坐标。仓库不包含个人录屏、音频和背景视频。
