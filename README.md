# 月亮来信 · 圣诞假窗

把电视、投影幕或闲置显示器变成一扇雪夜的窗。窗边的蜡烛微微跳动，屋外的极光掠过山脊。等上十几秒，四只驯鹿会拉着雪橇飞过月亮，留下一束点亮圣诞树的星光。

![雪橇经过满月，窗外是积雪的村庄与发亮的圣诞树](docs/preview.jpg)

**36 秒循环** · **1920 × 1080** · **30 帧/秒** · **三轨立体声** · **MIT**

## 直接播放

1. 在 Gitee 下载仓库 ZIP 并解压，或用下面的命令克隆仓库。
2. 在浏览器里打开**仓库根目录的 `index.html`**。它已包含画面、声音和动画代码，也可以单独复制到其他电脑上离线使用。
3. 点击画面或右下角的「开启声音」。用调音按钮分别调整壁炉、铃铛和音乐。双击进入全屏，移动鼠标可以唤回控制栏。

```sh
git clone https://gitee.com/mymoyi/christmas-window.git
cd christmas-window
```

| 操作 | 快捷键 |
| --- | --- |
| 全屏或退出全屏 | 双击画面或按 F |
| 暂停或继续 | 空格键 |
| 静音或恢复声音 | M |
| 关闭调音面板 | Esc |

想只听木头燃烧的声音，可以把铃铛和音乐调到零。浏览器播放时无需安装任何依赖。电视如果只能播放视频文件，可以按下文导出 MP4，再打开播放器的单片循环。

## 修改窗景

| 文件 | 内容 |
| --- | --- |
| `chalet/assets/winter.js` | 飘雪、极光、窗框遮挡、树灯、炊烟、烛火与杯口热气 |
| `chalet/assets/flight.js` | 驯鹿步态、雪橇路线、挥手动作和金色尾迹 |
| `chalet/assets/chalet.png` | 窗景底图，遮罩与灯光按这张图的坐标定位 |
| `chalet/assets/hearth.wav`、`sleigh.wav`、`score.wav` | 壁炉、雪橇铃和音乐，均为 36 秒、48 kHz、双声道、16 位 PCM |
| `web/` | 播放器模板、样式、快捷键与 Web Audio 混音 |
| `chalet/compositions/window.html` | HyperFrames 单镜头时间线 |

例如，调整 `winter.js` 里生成 `snow` 数组的长度可以改变雪量。修改 `flight.js` 的 `xAt` 时，记得一起检查铃声的方向和星光落点。

### 重新生成离线播放器

修改源文件后，在仓库根目录用 Python 3 运行以下命令。脚本只使用标准库。根目录的 `index.html` 是构建产物，直接编辑它的改动会在下次构建时被覆盖。

```sh
python3 scripts/build.py
python3 scripts/build.py --check
```

动画按当前时间计算，最后一帧与下一轮第一帧正好相隔 1/30 秒。声音由同一个 Web Audio 时钟驱动，三条音轨同时循环。铃声的首尾静音会在打包时裁掉，播放时再按原始采样位置放回。

### 预览和导出 MP4

需要 Node.js 22.19 或更高版本、npm、FFmpeg 和 FFprobe。首次安装和获取 HyperFrames CLI 需要网络。以下命令从仓库根目录开始执行。

```sh
cd chalet
npm ci
npm run check
npm run render
```

视频会写入仓库根目录的 `christmas-window.mp4`。执行 `npm run dev` 可以打开 HyperFrames 预览。若要使用 HyperFrames 桌面应用，在 `chalet` 目录运行 `npm ci` 和 `npm run setup`，再用应用打开该目录。

## 素材与许可

- 项目采用 [MIT 许可证](LICENSE)。作者为 [MoYi](https://gitee.com/mymoyi)。
- 窗景底图使用 OpenAI 图像生成工具制作，壁炉、雪橇铃及原创音乐使用 OpenAI Sound 生成并分轨混音。预览图取自本项目画面。
- 离线播放器使用浏览器原生 Canvas 2D 与 Web Audio。视频工程使用 [HyperFrames](https://hyperframes.heygen.com/) 和 [GSAP](https://gsap.com/standard-license/)，这些第三方依赖各自适用其原有许可。
