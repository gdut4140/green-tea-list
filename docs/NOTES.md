# 技术笔记

改这个项目之前值得先看一遍的东西。**每一条都是实际踩过的** —— 大部分症状
很隐蔽（构建成功、没有报错、就是不对），不知道的话能在上面耗掉半天。

---

## 一、布局与 CSS

### 圆角：`body` 上写不得

窗口是 `transparent` 的，靠 `.container` 上的 `border-radius` 切出透明圆角。
两个坑：

1. **`border-radius` 不能写在 `body` 上** —— body 的 `overflow` 会被「传播」到视口，
   body 自身反而变回 `visible`，裁不掉任何东西
2. **`body` 的背景必须清掉** —— 浏览器版 body 上铺着壁纸（全屏模式靠它），
   窗口模式下那层不撤掉就会把圆角又盖住

### `display: contents` 会让 `position: relative` 失效

`.stage` / `.todo-pane` 默认是 `display: contents` —— 这是让网页 / 全屏 / 窗口
三种形态共用一份 DOM 的手法：两栏下它们等于不存在，里面的东西还是原来的竖排。

但**窗口模式下必须把 `.stage` 的 `display` 显式写成 `flex`**。留着 `contents`
它就不生成盒子，`position: relative` 跟着失效，里面的格言会改认卡片的坐标 ——
`left/right:0` 于是横跨整张卡片、压到右栏的待办上去。

### `backdrop-filter` 会给 `position: fixed` 重新指定包含块

卡片上有 `backdrop-filter`，于是它成了后代里 `fixed` 元素的包含块。所以：

- **格言面板**（`placeQuotePanel`）
- **设置按钮**（`placeSettingsButton`）
- **时间框**（`placeClock`）

这三样都靠 JS 真的搬 DOM，而不只是靠 CSS 定位。不搬的话，全屏时它们会跟着卡片走，
而不是跟着屏幕：设置按钮钉不到屏幕左上角，时间框也居不到屏幕正中。

设置面板（`.settings-panel`）同理，另外它还躲着 `.container` 的 `overflow: hidden`。

### 选择器特异性：`hide-*` 那几颗开关

时间那条得把条件写进「让它露面」的规则里：

```css
html.desktop:not(.fullscreen):not(.hide-clock-win) .clock { display: block; }
```

而不是另开一条 `html.hide-clock-win .clock { display:none }` —— 后者只有 `(0,2,1)`，
压不住前者现在的 `(0,4,1)`。窄窗那条要收掉时间时，选择器也得一字不差地跟着升到 `(0,4,1)`。

### CSS 里的 URL 有 2MB 上限，超了**静默丢弃**

Chromium 给 CSS 里的 URL 设了 `2,097,152` 字符的硬上限。超过的**不报错、不 warn、
不触发 load 失败** —— 直接不画。

| 用法 | 超 2MB 会怎样 |
|---|---|
| `style="background-image:url(data:...)"`（行内属性） | 正常渲染 |
| `new Image(); img.src = dataUrl` | 正常加载 |
| `setProperty('--wp', 'url(data:...)')` + 样式表 `var(--wp)` | **静默丢弃** |

所以「取色成功了、主题色变了，但背景纹丝不动」这种自相矛盾的现象，根因就是这个 ——
壁纸走 `var()` 那条路。

**做法**：往 CSS 变量里塞 data URL 之前，先按**字符长度**（不是像素尺寸）压到 1.2MB 以下。
只按 `width > 1920` 判断要不要压缩是不够的 —— 一张 1920 宽的 PNG 也能有两三 MB。

---

## 二、像素单位

### 逻辑像素和物理像素别混用

这台机器的显示缩放变过好几次，所以**别把分辨率写进推理，每次现读**。

| 来源 | 单位 |
|---|---|
| `monitor.workArea` / `monitor.size` / `monitor.position` | **物理** |
| `outerPosition()` / `innerSize()` / `outerSize()` | **物理** |
| 指针事件的 `screenX` / `screenY` | **逻辑**（CSS 像素） |
| Windows PowerShell 的 `GetWindowRect` | **逻辑** |

混着算的时候，**缩放是 100% 时完全看不出来**，一旦不是 100% 就出错。

实际事故：拖动窗口的边界夹紧拿 `monitor.workArea`（物理）当界，而位置这一路全是逻辑 ——
结果**只有左上角有边界，右下能拖出屏幕**。因为 0 是唯一在两种单位下相等的数：

```js
x = Math.max(x, b.x)                  // b.x = 0 → 两种单位都是 0，左边看着是对的
x = Math.min(x, b.x + b.w - drag.w)   // b.w 是物理的 → 右边算到屏幕外面去了
```

**修法**：把 bounds 也 `÷ scaleFactor` 换成逻辑像素，跟位置用同一把尺子。

**自测的 mock 一定要带 `scaleFactor !== 1` 跑一遍**，否则这类 bug 永远测不出来。

---

## 三、构建与打包

### 换图标之后必须碰一下 `tauri.conf.json`

Tauri 的 `build.rs` 只盯着配置文件，`src-tauri/icons/` 下的文件变了它**不认为需要重编译**。
Rust 那边一个字没改，整个 crate 就被跳过 —— exe 里嵌的还是旧图标。

**症状特别隐蔽**：构建成功、退出码 0、exe 时间戳是新的，唯独**体积和上一次一模一样**。

```bash
npx tauri icon icon.png
touch src-tauri/tauri.conf.json     # ← 少了这一步白干
npm run build
```

想确认的话，把图标从 exe 里抠出来看：

```powershell
Add-Type -AssemblyName System.Drawing
$i = [System.Drawing.Icon]::ExtractAssociatedIcon((Resolve-Path "path\to.exe").Path)
$i.ToBitmap().Save("check.png", [System.Drawing.Imaging.ImageFormat]::Png)
```

> 注意：**任务栏那颗图标是运行期 `setIcon` 按壁纸动态设的**，跟 exe 内嵌的不是一回事。

### 重建前先关掉运行中的应用

否则链接阶段删不掉旧的 exe，报的却是权限错误，不提原因：

```
error: failed to remove file `...\target\release\what-a-day.exe`
Caused by: 拒绝访问。 (os error 5)
```

### 构建和 `tauri dev` 不能同时开着 —— 会做残包，而且**不报错**

`tauri dev` 会留一个 `scripts/watch-frontend.mjs` 常驻（PID 在 node 里）。
它的 `copyFrontend()` 第一步就是 `rm -rf dist/`，而构建的
`beforeBuildCommand` 也在写同一个 `dist/` —— 两个进程抢一个目录，
谁后动手谁说了算。

实际事故：构建日志明明白白写着 `[OK] dist/ 8 个文件，2559.9 KB`，
但那个僵尸 watcher 在 Tauri 读完 `dist/` 之前把它覆盖成了 2 个文件。
**构建成功、退出码 0、安装包也出来了**，只是里面没有背景图。

症状：**exe 体积骤降**（5.5 MB → 3.1 MB），而且没有任何一条报错。

```powershell
# 1. 看有没有残留的 watcher / 应用
Get-CimInstance Win32_Process -Filter "name='node.exe'" |
  Select-Object ProcessId, CommandLine

# 2. 杀掉之后重来 —— 先单独跑一次拷贝，确认是 8 个文件
node scripts/build-frontend.mjs
```

确认产物里真的嵌进去了（不要只看构建日志）：

```powershell
$bytes = [System.IO.File]::ReadAllBytes((Resolve-Path $exe).Path)
[System.Text.Encoding]::ASCII.GetString($bytes).Contains("backgrounds/meadow.jpg")
```

### `dist` 的时间戳判断不了新鲜度

`copyFile` 会保留源文件的 mtime，所以 `dist/` 和根目录的时间戳总是一样。
要比就比内容（hash），别比时间。

### NSIS 安装包的两张图有硬性尺寸

`src-tauri/installer/` 下的 `header.bmp`（**150×57**）和 `sidebar.bmp`（**164×314**）
是 24 位 BMP，尺寸是 NSIS 的规定，写错了 `makensis` 会直接编译失败。

### CI 上 `tauri-action` 的两条约定

这个脚手架当初是手写的、没走 `create-tauri-app` 模板，所以有两条约定得自己补：

1. **`package.json` 里要有 `"tauri": "tauri"`** —— `tauri-action` 是按
   `npm run tauri build` 调的，少了它报 `Missing script: "tauri"`，四个平台一起挂
2. **`bundle.targets` 不能只写 `["nsis"]`** —— NSIS 是 Windows 专属，
   在 Linux / macOS 上产出为零（`No artifacts were found`）。CI 里按平台传
   `--bundles` 覆盖：macOS 出 `app+dmg`，Linux 出 `deb+appimage`
3. 建 Release 需要 **`permissions: contents: write`** —— GitHub 现在默认给
   workflow 的 token 只读权限，不加会报 `Resource not accessible by integration`

---

## 四、Tauri 权限

`src-tauri/capabilities/default.json` 是白名单，**没列进去的接口调用会直接抛异常**。
`core:default` 并不包含所有东西 —— 显示器相关的、`set-always-on-top` 之类都得单独加。

实际事故：悬浮块的收起逻辑最后一步调 `setAlwaysOnTop(true)`，而权限里没有
`allow-set-always-on-top`。异常被 catch 接住了、回滚了类名，**却没回滚已经改小的窗口** ——
于是留下一个 72px 的小窗里装着正常布局。

**教训**：`try/catch` 里回滚状态时，要连「已经发生的副作用」一起回滚。

---

## 五、全屏切换的节奏

系统层的 `setFullscreen` 只有「切了」和「没切」两态，没有中间过程，硬调就是「啪」地胀开。

试过按缓动曲线一帧一帧推窗口（`setSize`/`setPosition` 逐帧发 IPC）—— 壁纸会跟着在眼前
放大缩小，那正是「画面在改变大小」，看得见就难看。

现在的做法：`.toggling` 把整个 `body` 淡到透明（窗口是 transparent 的，看起来就是
这个小组件从桌面上化掉），尺寸在一片空里瞬间换完，再淡回来。**切换期间一次尺寸/位置
调用都没有。**

两个调过两轮的时长：

- **淡出不能快**。0.16s 那种像「啪」地关灯，读起来就是一闪。现在 0.30s / 0.42s
- **中间不能留空档**。淡出走完必须立刻接着淡入 —— 中间停一下（哪怕 0.15s）看起来就是
  「黑了一下再亮」。所以 JS 里的 `FADE_MS` 只比 CSS 那条多 40ms 余量

这两个值是一对，改一个记得改另一个。

---

## 六、网页预览（不重建也能看效果）

桌面端的 CSS 只能靠 `html.desktop` 生效，普通浏览器打开看不到。而重建一次要几分钟。

**几秒出图的办法**：把 `.desktop` 类写死、丢给 Edge 无头模式截图 ——

```bash
msedge --headless=new --disable-gpu --hide-scrollbars \
  --window-size=960,681 --screenshot=out.png \
  "file:///D:/项目/green-tea-list/_preview.html"
```

预览文件要放在**项目根目录**（`quotes.js` / `backgrounds/` 才找得到）。

**三个会把人带沟里的坑：**

1. `--virtual-time-budget` 会把 **CSS 动画冻在 `t=0`**。带入场动画的元素
   （`animation: xxxIn`，`from { opacity: 0 }`）在截图里永远隐形，看着像「没渲染」
2. 页面里同步改 DOM（`classList.add('open')` 之类）**不一定**出现在截图里
3. **无头环境里 `__TAURI__` 不存在**，所以桌面端 JS 那半不会跑。要看窗口模式的真实布局，
   得手动补两件事：把格言面板搬进 `.stage`、塞几条假待办

**结论**：无头截图只看静态布局；带状态和动画的东西，量 `getComputedStyle` /
`getBoundingClientRect` 的数字，别信截图。

想跑桌面端那条分支（Tauri IPC），给 `window.__TAURI__` 塞个假桥就行 ——
把 `setSize` / `setPosition` / `setFullscreen` 都做成记日志的桩，跑完读日志。
比连真应用省事得多，也不抢鼠标。
