# 解释图卡拆层动画

把一段口播做成观众能读懂的图卡，再让图卡里的对象按讲解顺序运动。这个项目从一期 4 分 53 秒的教育视频中提取了一个完整镜头。静态图卡、网页播放器、MP4 和分层 PowerPoint 共用同一套 PNG 对象、坐标和时间表。

![九人图定稿](example/preview.jpg)

**先看效果** · [播放或下载约 15 秒的无声示例](example/animation.mp4) · [查看高清静态定稿](example/card.png) · [阅读制作手册](WORKFLOW.md)

### 直接试播

下载仓库，双击 `index.html`，点“播放”。拖动时间轴可以看清每一步。示例先给出 120 名录取学生和 1067 名考生，再摆出九个人像。讲到“约有一人”时，第九个人从青色变为金色。九个人像表示约数，标签保留实际人数。独立播放器提供字幕，发布的演示视频为无声版。

### 导出 MP4

准备 Node.js 20 或更新版本、Chrome / Chromium 和带有 libx264 的 FFmpeg。在仓库根目录运行：

```sh
npm ci
npm run render
```

输出为 `build/example.mp4`，分辨率 1920 × 1080，30 fps。若工具安装在自定义位置，设置 `CHROME_PATH` 和 `FFMPEG` 为相应可执行文件路径。Linux 环境建议安装中文字体 Noto Sans CJK，供字幕使用。Windows 默认使用微软雅黑，macOS 默认使用苹方。

已有与这个镜头对齐的配音时，可以在导出时传入单独的音频：

```sh
npm run render -- "narration.wav"
```

音频从镜头零秒开始。导出按镜头长度截取，较短的音频在末尾补静音。

### 导出图卡和分层 PPT

准备 Python 3.9 或更新版本，在同一目录运行：

```sh
python -m pip install -r requirements.txt
python export_cards.py
```

输出为 `build/card.png` 和 `build/layers.pptx`。校名、数字、人像和背景都是可单独移动的图片对象。文字图层已栅格化，改字需要替换对应 PNG。脚本会把重组画面与定稿逐像素比较。

### 替换成自己的镜头

1. 在 `example/assets/` 放入背景图片和带透明通道的对象 PNG。
2. 编辑 [镜头时间表](example/scene.js)。`x/y` 是左上角像素坐标，`w/h` 是图层尺寸，图层按数组顺序叠放。`at` 和 `duration` 分别是入场时刻和动作时长，单位为秒。字幕的 `start/end` 使用同一根时间轴。
3. 选择入场动作。播放器支持 `still`（立即显示）、`fade`（渐显）、`lift`（轻微上移）和 `grow`（从基线长高）。把文字放在独立图层中，数字就能在柱体生长时保持原有字形。
4. 先批准静态排版，保存新的 `example/card.png`，再用浏览器拖动时间轴、导出成片。生成背景的[原始提示词](example/background-prompt.txt)也在仓库中。

本仓库是可独立运行的单镜头参考实现。制作整片时，逐镜头沿用同一坐标和时间约定，再按旁白时间线编排。
