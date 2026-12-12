# 观影

年轻化、简约风格的 Jellyfin / Emby 双端客户端。一套核心逻辑，移动端用 React Native，桌面端用 Electron。

## 架构

```
packages/core     纯 TypeScript API 客户端（认证 / 媒体库 / 搜索 / 播放地址），双端 100% 共用
packages/design   共享设计 token（配色 / 间距 / 圆角 / 字号），两端同一套视觉语言
apps/mobile       Expo + React Native —— 安卓 / iOS
apps/desktop      Electron + React + Vite —— Windows / macOS / Linux
```

RN 和 Electron 不能打包成同一个 App，因此采用「核心层共用 + UI 层各自渲染」的架构：业务逻辑、类型、设计 token 完全复用，视图层分别用原生组件和 DOM 实现。

## 环境

Node.js >= 20，npm 10+。

```bash
npm install
```

## 桌面端

```bash
npm run dev:desktop       # 开发模式（Vite + Electron 热更新）
npm run build:desktop     # 构建到 apps/desktop/dist 与 dist-electron
npm run start -w @guanying/desktop   # 运行构建版
```

## 移动端

```bash
npm run start:mobile      # 启动 Expo 开发服务
npm run android -w @guanying/mobile  # 连接设备/模拟器运行
```

### 下载现成 APK

每次打 tag（如 `v0.3.0`）会自动触发 GitHub Actions 构建带签名的 Release APK，并发布到 [Releases](https://github.com/zfraspire/guanying/releases)。直接下载 APK 安装即可（Android 8.0+，首次安装需允许「未知来源」）。签名证书固定在仓库中，从 v0.1.0 起可直接覆盖安装升级。

### 本地打包

本地打包需要 JDK 17+ 与 Android SDK：

```bash
cd apps/mobile
npx expo prebuild --platform android --clean
python3 scripts/configure-android.py   # 固定签名 / 版本号 / 网络安全配置 / 平板 Manifest
cd android && ./gradlew assembleRelease -x :expo:generateInlineModules
```

产物在 `android/app/build/outputs/apk/release/`。`configure-android.py` 会把 `scripts/guanying-release.p12` 转成 JKS 并注入签名配置，本地与 CI 产物签名一致。

## 功能

- 服务器配置：地址 + 用户名密码登录，自动识别 Jellyfin / Emby
- 多服务器保存与切换，会话恢复
- 首页：继续观看、最近添加、媒体库入口
- 媒体库浏览与分页加载
- 全文搜索（片名 / 类型等）
- 详情页：海报、评分、简介、类型标签
- 直链播放：视频用原生播放器，音频用音频组件
- 明暗双主题（默认明亮，可切换「跟随系统」，选择会记忆）
- 响应式布局：手机底部标签栏，8.8 寸等平板侧边导航 + 多列网格 + 详情双栏，支持横竖屏
- 全新品牌 Logo：`assets/brand/`，应用图标 / 启动页 / 页面标识统一使用
- 蓝绿配色、大圆角卡片

## v0.3.0 更新

- 修复 Android 17 启动闪退：恢复 `:expo:generateInlineModules` 任务并修正其 JSON 参数，让 `ExpoInlineModulesList` 真正编译进 APK；`MainActivity` 注入 `RNScreensFragmentFactory`，避免系统重建 Activity 时 `react-native-screens` 恢复 Fragment 崩溃
- 修复应用图标黑边：换用透明底矢量导出的图标，自适应前图层按 66dp 安全区居中留白，新增 Android 13+ 主题单色图标
- CI 新增 dex 原生模块注册校验与 Android 17 模拟器启动冒烟测试（自动打印 logcat 崩溃栈）

## v0.2.0 更新

- 修复 Android 17 无法打开：网络安全配置放行局域网 HTTP 明文（Android 17 起 `usesCleartextTraffic` 被弃用）、固定签名证书便于覆盖升级、解除竖屏锁定、关闭 R8 混淆
- CI 增加 16 KB 页对齐与 ELF LOAD 段检查，验证 Android 17 原生库兼容
- 新增主题系统、平板自适应与品牌标识接入

## 已知限制

- 播放使用 `Static=true` 直链，不会触发服务端转码；不兼容的格式可能无法播放
- 认证 Token 保存在本机存储（移动端 AsyncStorage / 桌面端 userData JSON），未加密
- HTTP 明文地址仅建议局域网使用；公网请套 HTTPS
- 移动端播放依赖原生模块，Expo Go 可能受限，建议使用 development build
- 当前为可运行 MVP，未做离线缓存、字幕加载、播放器手势等进阶功能
