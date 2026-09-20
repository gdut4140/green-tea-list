<div align="center">

<img src="docs/screenshot.png" width="760" alt="What a Day 窗口模式">

# 🍵 What a Day

**一张网页，一抹茶香，一份从容。**

贴在桌面上的待办小组件 · 不吵不闹，随时能收起来

[![最新版本](https://img.shields.io/github/v/release/gdut4140/what-a-day?style=flat-square&color=66bb6a&label=%E6%9C%80%E6%96%B0%E7%89%88%E6%9C%AC)](https://github.com/gdut4140/what-a-day/releases/latest)
[![许可证](https://img.shields.io/badge/license-MIT-66bb6a?style=flat-square)](LICENSE)
[![平台](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-66bb6a?style=flat-square)](#-下载)

**[⬇️ 去下载](https://github.com/gdut4140/what-a-day/releases/latest)** &nbsp;·&nbsp; [功能一览](#-功能一览) &nbsp;·&nbsp; [自己构建](#-自己构建)

</div>

---

## ✨ 是什么

一个**极致轻量**的桌面待办小工具。

应用本体是**一张纯 HTML + 原生 JS 的网页** —— 没有任何框架、没有构建步骤、没有依赖。
桌面版用 [Tauri](https://tauri.app/) 把它包成一个原生窗口，但外面那层包装随时可以剥掉：
去掉 `src-tauri/`，双击 `index.html` 照样能用。

| | |
|---|---|
| 🪶 **轻** | Windows 上安装包 3.8 MB、免安装单文件 5.5 MB。不背 Electron 那几百 MB 的运行时 |
| 🔒 **私** | 待办、设置、背景全部存在本地 `localStorage`，不联网、不上传、不追踪 |
| 🎨 **静** | 毛玻璃 + 内置美图 + 流畅动画。没有广告、弹窗、社交 |

---

## ⬇️ 下载

去 **[Releases](https://github.com/gdut4140/what-a-day/releases/latest)** 挑一个：

| 系统 | 下载 | 说明 |
|---|---|---|
| **Windows** | `what-a-day.exe` | **免安装** —— 双击就跑，不想要了直接删文件 |
| | `What.a.Day_*_x64-setup.exe` | 安装包 —— 装进当前用户目录，**不需要管理员权限**，带开始菜单快捷方式 |
| **macOS** | `What.a.Day_*_aarch64.dmg` | Apple 芯片（M 系列） |
| | `What.a.Day_*_x64.dmg` | Intel 芯片 |
| **Linux** | `What.a.Day_*_amd64.deb` | Debian / Ubuntu |
| | `What.a.Day_*_amd64.AppImage` | 通用免安装 |

> ⚠️ **没有代码签名**，两个系统都会拦一下：
>
> - **Windows**：SmartScreen 蓝屏 →「更多信息」→「仍要运行」
> - **macOS**：可能直接说「已损坏」→ 右键点图标选「打开」，或者跑
>   `xattr -dr com.apple.quarantine "/Applications/What a Day.app"`
>
> 个人开发者的未签名应用都这样，**不是病毒提示**。

---

## 🎨 功能一览

### 🖼️ 背景：五张内置 + 随手换

<img src="docs/picker.png" width="560" align="right" alt="背景选择器">

- 🎛️ **选背景** —— 铺满窗口的手风琴画廊：五张并排，指到哪张哪张展开、
  其余收窄并转灰，点一下换上
- 📷 **换背景** —— 点击或拖拽上传任意图片（大图会自动压到合适大小）
- 💾 选中的背景自动记忆，网页图标 / 任务栏图标也跟着变

<br clear="right">

### ⚙️ 一颗齿轮，什么都在这儿

| 设置 | 范围 | 说明 |
|---|---|---|
| 换背景 / 选背景 | — | 上传自己的，或者从五张内置里挑 |
| 磨砂透明度 | 0–100 | 0 实心白 → 100 全透，只剩磨砂 |
| 磨砂强度 | 0–40px | 模糊半径 |
| 窗口时间 / 全屏时间 | 60%–200% | **等比例**缩放，两块各存各的 |
| 时间颜色 | 黑 → 白 | 时间字的明暗，凹槽本身就是那道渐变 |
| 悬浮块大小 | 60–200px | 收起后那颗方块多大 |
| 显示开关 | — | 两块时间各一颗圆点，格言一颗按钮，悬浮块一颗圆点 |

> 🧩 磨砂那两项是**真·全局**：卡片、待办栏、格言、按钮、列表条目、输入框……
> 全家一起跟着走，而且彼此原本的浓淡关系不会被拉平。

### 🪟 窗口：拖走、缩放、贴边

- **按住任意空白处拖走**，想放哪放哪
- **拖四条边 / 四个角等比缩放** —— 整块面板是一张定死的 960×680 设计稿，
  缩放改的是稿子的比例，布局不会塌
- **拖到离屏幕边 24px 以内自动吸附**，贴得严丝合缝
- 鼠标**移出窗口**：待办栏和设置收起，时间滑到正中、格言通栏居中；
  移回来立刻还原。**正在输入框里敲字时不收** —— 鼠标挪开不代表人走了，
  他可能只是把鼠标推到一边，眼睛还盯着待办在敲
- 右上角那三颗 **全屏 / 最小化 / 关闭** 平时隐身，鼠标进卡片才淡出来 ——
  干净的桌面比常驻的按钮重要

### 🐱 收起成一只猫

<img src="dock.png" width="220" align="right" alt="收起后的悬浮块">

窗口模式下**点到软件外面**，整块窗「啪」地收成一颗方块贴在屏幕边上 ——
不占地方，但还看得见，提醒你事情还没做完。

- **点一下** → 窗口摊回来
- **长按 / 拖动** → 不展开，把它拖着走；松手吸到最近的左 / 右边（纵向留在原处）
- 系统文件对话框弹出来时**不会误收** —— 挑壁纸挑多久都行
- 不想要它，设置里那颗圆点关掉即可（默认开启）

<br clear="right">

### 🌙 全屏发呆模式

- `F11`，或者右上角那颗全屏按钮 —— 壁纸铺满整屏、卡片浮在上面，`Esc` 退出
- 鼠标**既不在组件上、又三秒没动** → 界面整个收掉，**时间浮到屏幕正中，大大的**
- 动一下鼠标（或按一下键）立刻回来

### ✅ 待办清单

- ➕ 添加 / ✔️ 勾选完成 / 🗑️ 删除
- ⬇️ **勾掉的自动沉到最后**，取消勾选会回到原来那一组的位置
- 📊 进度条实时反馈
- 💾 localStorage 持久化

### 🔔 关掉窗口不退出

点 `✕` 只是把窗口收进**系统托盘** —— 待办是常驻的东西，一点就整个没了不合理。
托盘图标右键：**显示主窗口 / 退出**。

后台已经有一个在跑了，再双击一次图标**不会起第二个** —— 它会把原来那个叫到面前
（要是正收成悬浮块，就顺手摊开）。两个托盘图标、两份互不相干的待办，这种事不会发生。

---

## 🚀 当网页用

不装桌面版也行 —— 应用本体就是一张网页：

```bash
双击 index.html          # 最省事
npx serve .              # 或者任意静态服务器
python -m http.server
```

> 🪄 **无构建 · 无安装 · 无配置** —— 浏览器打开就是全部。
> 网页版和桌面版共用同一份 `index.html`，桌面端那些适配代码全包在
> `html.desktop` 之下，浏览器里一条都不生效。

---

## 🔨 自己构建

前置：[Rust](https://rustup.rs/)（含 MSVC 工具链）+ Node.js。

```bash
npm install
npm run build      # 完整构建，产物在 src-tauri/target/release/bundle/
npm run portable   # 只要那个免安装的单文件 exe
npm run dev        # 开发模式：改根目录的源文件即时刷新
```

首次构建要编译整个 Tauri 依赖树，约 5–15 分钟；之后增量构建几十秒。

> 🎨 **换图标**：改根目录的 `icon.png`（正方形、1024 以上、带透明通道），
> 然后 `npx tauri icon icon.png`，各平台那一整套会重新生成到 `src-tauri/icons/`。
>
> ⚠️ 换完**还得碰一下 `tauri.conf.json` 再构建**（`touch` 一下就行）。Tauri 的
> `build.rs` 只盯着配置文件，图标换了它不认为需要重编译 —— Rust 那边一个字没改，
> 整个 crate 就被跳过，**exe 里嵌的还是旧图标**。症状很隐蔽：构建成功、时间戳是新的、
> **产物大小分毫未变**。
>
> ⚠️ `package.json` 里有一条看着多余的 `"tauri": "tauri"` —— **别删**。
> CI 上的 `tauri-action` 是按 `npm run tauri build` 调的，少了它四个平台一起挂。

### 发一个新版本

```bash
git tag v1.1.2
git push green-tea-list v1.1.2      # 这个仓库的 remote 叫 green-tea-list，不是 origin
```

推 tag 会触发 [GitHub Actions](.github/workflows/release.yml)：在 Windows / macOS /
Linux 上各自构建，**自动建好 Release 并挂上所有产物**。之后去 Releases 页面看一眼即可。

> 本机（Windows）出不了 `.dmg` 和 `.deb` —— macOS 的签名/dmg 工具链只有 Mac 有，
> Linux 的打包工具只有 Linux 有。所以三平台只能靠 CI。

改代码之前，建议先看 **[docs/NOTES.md](docs/NOTES.md)** —— 里面记着这个项目
踩过的坑（像素单位、CSS 长度上限、NSIS 规格、Tauri 的构建缓存、
「构建和 `tauri dev` 同时开着会做出残包」……），能省你不少时间。

---

## 🧩 浏览器兼容

| Chrome | Edge | Firefox | Safari |
|:------:|:----:|:-------:|:------:|
| ✅ | ✅ | ✅ | ✅ |

> 💡 毛玻璃依赖 `backdrop-filter`，主流浏览器均已支持。

---

## 🎯 设计哲学

| 理念 | 说明 |
|------|------|
| 🪶 **轻如鸿毛** | 零依赖，一张网页走天下，脚手架只是包装 |
| 🧘 **少即是多** | 一个待办列表 + 一句格言 + 一张美图 = 够了 |
| 🌬️ **不打扰** | 没有推送、没有徽章、没有「你已连续打卡 7 天」 |
| 🔒 **数据自主** | 全部存本地，不上传、不追踪 |

---

## 📜 License

[MIT](LICENSE) · 拿去用，不用客气 🎁

<div align="center">
<sub>Made with 🍵 & ☁️ | 轻量化到只剩呼吸</sub>
</div>
