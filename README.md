# 解释图卡拆层动画

把一段口播做成观众能读懂的图卡，再让图卡里的对象按讲解顺序运动。这个项目从一期 4 分 53 秒的教育视频中提取了一个完整镜头。静态图卡、网页播放器、MP4 和分层 PowerPoint 共用同一套 PNG 对象、坐标和时间表。

![九人图定稿](example/preview.jpg)

**先看效果** · [播放或下载约 15 秒的无声示例](example/animation.mp4) · [查看高清静态定稿](example/card.png) · [阅读制作手册](WORKFLOW.md)

### 直接试播

下载仓库，双击 `index.html`，点“播放”。拖动时间轴可以看清每一步。示例按原配音的顺序揭示信息。先出现红岭中学，约 2.75 秒出现 140 人。转到深圳科学高中后，约 5.68 秒先显示参加高考的 1067 人，约 9.83 秒再补上录取的 120 人。讲到“每九个”时九个人像入场，讲到“一个”时点亮其中一人。独立播放器提供字幕，发布的演示视频为无声版。

### 点画面回听原句

在浏览器打开 `index.html`，点“载入旁白”选取本镜头的音频，再播放或拖到要检查的位置。点已出现的名称、数值或图形，同一句的画面和原声会从句首同步播放，到句末停下。勾选“循环本句”可以反复核对。也可以从下拉列表选一句，点“回听本句”。“播放”从当前位置恢复连续播放。审片控件只在网页里显示。

- **分层动画。** 图层按 `cue` 所在的旁白句自动关联，普通定时图层按 `at` 关联。完整句默认取自 `captions`。当一句话拆成多条字幕时，在 `scene.sentences` 提供独立的 `{id,start,end,text}`；用图层的 `sentence` 显式指定句子，例如 `sentence: "school-a-score"`。这对重复数字、跨镜头沿用的标签很有用。装饰图层可设 `review: false`。用 `scene.narration` 配置默认音频相对路径，也可以临时选取本机文件。
- **已有 MP4。** 把成片文件名、完整句的起止秒数和文字在画面中的可点击区域写入 JSON。用下面的命令生成单文件审片页，和 MP4 放在一起即可双击打开。画面、配音和烧录字幕直接取自 MP4，适用于 Remotion、HyperFrames 或其他工具导出的影片。

```sh
node make-review.cjs review.json review.html
```

下面是一个四秒镜头的完整配置示例。坐标按原始画幅，时间按整条 MP4 的秒数。`at/end` 决定文字区域何时可以点击，`sentence` 决定回听哪句。同一个数字在不同镜头出现时分别配置。

```json
{
  "title": "人数对照",
  "video": "film.mp4",
  "width": 1920, "height": 1080, "duration": 4,
  "sentences": [{"id":"visitors","start":0.3,"end":3.7,"text":"本周有四十人参加。"}],
  "hotspots": [{"name":"40 人","x":320,"y":400,"w":220,"h":90,"at":1.8,"end":4,"sentence":"visitors"}]
}
```

### 旁白与画面的默认节奏

开场先给观众一个问题。旁白点到哪所学校，就出现哪所学校；读到具体数值，才开始绘制对应的柱、点或线，同时显示数值和单位。同一句里连续比较几所学校、几个数字时，每一项各自定时。讲过的项目留在原位，便于比较。字幕和标题也遵循这个顺序。制作时按[口播定时与成片验收](WORKFLOW.md#4-用口播给动作定时)执行。

### 同一组对象切换指标

[看转场示例（无声 MP4）](example/metric-switch.mp4) · [编辑三校示例的时间与数值](example/metric-switch-scene.js)

下载后双击 `example/metric-switch.html`，可以拖过切点反复检查。导出整个双镜头示例时运行 `npm run render -- --metric-switch`。可在命令末尾追加以这段开头为零点的配音文件路径。输出在 `build/metric-switch.mp4`。

在自己的 `window.SCENE` 中添加 `metricSwitch`，让相邻两镜共用一段时间轴。下面几项决定转场如何播放。

| 配置 | 用途 |
| --- | --- |
| `rows` | 每个对象提供稳定的 `id`、显示用的 `label` 和首次提及时间 `at`。行的位置只由这个数组决定。 |
| `from`、`to` | 每个指标单独设置 `label`、`unit`、`domain`、`ticks` 和 `mark`。数量柱用 `bar`、轴起点为零；分数等区间位置用 `point`。 |
| `values[id]` | 该对象的 `value` 和读到数值的 `at`。可添加 `focusAt`，在念到对象时短暂标出所在行。配音可以按另一种顺序讲。 |
| `switchAt` | 旁白从旧指标转向新指标的时刻。旧数值与旧刻度一起退出，新单位和新刻度出现，随后各值跟随旁白进入。默认退出 0.42 秒，进入 0.54 秒，可通过 `exitDuration`、`enterDuration` 调整。 |
| `plotLeft`、`labelSize` | 按最长名称调整绘图区起点和标签字号，坐标使用 1920 × 1080 的设计空间。 |

`context` 可以让年份、类别或满分按语音分次显示；数值的 `note` 可带一行口径或去向说明。两者都接收 `{text, at}` 数组。一个名字只有一个文字对象，水平参照线也跨镜保留；回听时，点击名字会随当前指标定位原句。这一组件采用 SVG，可从独立播放器直接导出视频。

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
2. 编辑 [镜头时间表](example/scene.js)。`x/y` 是左上角像素坐标，`w/h` 是图层尺寸，图层按数组顺序叠放。`at` 和 `duration` 分别是入场时刻和动作时长，单位为秒。字幕的 `start/end` 使用同一根时间轴。需要跟随旁白的图层用 `cue` 引用 `scene.cues` 中的词语起点。字幕用 `parts` 引用同一个起点，整句 `text` 保留作核对。
3. 选择入场动作。播放器支持 `still`（立即显示）、`fade`（渐显）、`lift`（轻微上移）和 `grow`（从基线长高）。把文字放在独立图层中，数字就能在柱体生长时保持原有字形。
4. 先批准静态排版，保存新的 `example/card.png`，再用浏览器拖动时间轴、导出成片。生成背景的[原始提示词](example/background-prompt.txt)也在仓库中。

本仓库是可独立运行的单镜头参考实现。制作整片时，逐镜头沿用同一坐标和时间约定，再按旁白时间线编排。
