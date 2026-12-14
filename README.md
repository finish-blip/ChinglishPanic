# 别再直译！ Chinglish Panic!

“我马上就到”要怎么翻译？在《别再直译！》里写下你的答案，看看晓燕老师会圈出哪几个词。你可以重写一稿，对照两次点评，也可以把名场面存成梗图。

## 开始游戏

下载并解压整个项目，使用近期的 Edge 或 Chrome 打开 [game/index.html](game/index.html) 即可离线游玩。无需服务器、账号或 npm。操作和快捷键见 [玩家说明](tools/play.txt)。

- **自由翻译**  从 96 条短句、8 篇四级和 8 篇六级原创模拟段落里选题。输入英文，按 Ctrl + Enter 交卷。点评基于本地规则，可能遗漏同义表达，仅供游戏参考。
- **宿舍互坑**  两到四人共用一台电脑，轮流写译文，匿名揭晓后选出本寝最佳。
- **经典电台**  八期节目共 96 题，包含选译、判断和拼句。错题可重练。
- **街机挑战**  在 60 秒内判断字幕能否播出，或在夜航快递中换道接住正确译文。

浏览器版与 Windows 版分别保存进度。浏览器版使用本地存储，桌面版使用 `%LOCALAPPDATA%\ChinglishPanic\WebView2`。清除对应的浏览器数据会丢失本地进度和草稿。

## 源码目录

- `game/index.html` 是入口。`game/papers.js` 和 `game/short.js` 提供自由翻译题目，`game/editor.js` 生成评语和提示，`game/writing.js` 负责交互和导出。
- `game/content.js` 是 8 组广播稿，每组固定 12 条，拼句行用 / 分隔四个词块。存档依赖题目顺序，发布后调整顺序须迁移旧 ID。
- `game/game.js` 管理答题、计时和存档。`game/ui.js` 生成画面。`game/flight.js` 包含夜航 24 条短语和换道计分。`game/sound.js` 用 Web Audio 合成声音。美术在 `game/art`。
- `tools/Studio.cs` 是 Windows 桌面宿主。它只加载打包目录中的游戏资源。录制与测试使用隔离存档。

## Windows 构建

在 Windows 10 或 11 x64 上，使用 PowerShell 7 从项目根目录执行。需要系统的 .NET Framework 4.8、WebView2 Evergreen 和 curl。首次构建下载固定版本 WebView2 SDK 并校验 SHA-512。Lucide 图标和窗口图标已随源码提供。

```powershell
./tools/build.ps1 -Smoke
```

构建后双击 `release/ChinglishPanic/ChinglishPanic.exe`，或完整解压 `release/ChinglishPanic-Win64.zip` 后启动。自检使用系统临时目录中的独立配置。发行包未做代码签名。

## 回归测试

需要 Node.js、Python 和 Chrome。没有 Chrome 时可运行 `python -m playwright install chromium` 安装测试用浏览器。测试使用独立浏览器上下文，截图输出到 `studio/`。

```powershell
python -m pip install playwright Pillow
node tools/check.cjs
python -B -X utf8 tools/writing_check.py
python -B -X utf8 tools/qa.py
python -B -X utf8 tools/sizes.py
```

界面图标来自 [Lucide](game/Lucide-LICENSE.txt)。如需重新生成图标，请先创建 `build/` 目录，再执行 `npm pack lucide-static@0.468.0 --ignore-scripts --pack-destination build` 和 `python -B tools/icons.py`。
