# App 核心 —— 实现文档

> 本文档记录 `app.js` / `app.json` / `app.wxss` / `project.config.json` / `sitemap.json` 中每个函数与配置项的具体位置。代码修改后需同步更新。

---

## app.js

文件：`app.js`（29 行）

| 函数/成员 | 行号 | 说明 |
|---|---|---|
| `globalData` | 3-8 | 全局数据：`userInfo`、`isLogin`、`cloudEnvId`、`isMockMode` |
| `onLaunch()` | 10-16 | 小程序启动时从 storage 恢复 `userInfo`，自动设置登录态 |
| `setLogin(userInfo)` | 18-22 | 写入 `globalData.userInfo`、`isLogin=true`，同步到 `wx.setStorageSync('userInfo')` |
| `logout()` | 24-28 | 清空 `globalData.userInfo`、`isLogin=false`，清除 storage |

## app.json

文件：`app.json`（69 行）

| 配置项 | 行号 | 说明 |
|---|---|---|
| `pages` 数组 | 2-27 | 注册 23 个页面路径，第一项为首页 |
| `window.navigationBarBackgroundColor` | 30 | 导航栏背景色 `#FF8FA8`（粉色） |
| `window.navigationBarTitleText` | 31 | 默认导航栏标题「情侣积分」 |
| `window.backgroundColor` | 33 | 窗口背景色 `#FFF5F7` |
| `tabBar.list` | 41-64 | 4 个 Tab：首页、兑换、赚积分、我的 |
| `tabBar.selectedColor` | 37 | 选中色 `#FF6B8B` |
| `style` | 67 | `"v2"` 新版组件样式 |

## app.wxss

文件：`app.wxss`（7 行）

| 样式规则 | 行号 | 说明 |
|---|---|---|
| `page` | 2-6 | 全局页面底色 `#f6f6f6`，flex 列布局 |

## project.config.json

文件：`project.config.json`（24 行）

| 配置项 | 行号 | 说明 |
|---|---|---|
| `compileType` | 17 | `"miniprogram"` |
| `appid` | 23 | `"wx33f632619159cdea"` |
| `setting.es6` | 3 | `true` 启用 ES6→ES5 |
| `setting.enhance` | 7 | `true` 启用增强编译 |

## sitemap.json

文件：`sitemap.json`（7 行）

| 配置项 | 行号 | 说明 |
|---|---|---|
| `rules[0].action` | 3 | `"allow"` 允许所有页面被索引 |
| `rules[0].page` | 4 | `"*"` 匹配所有页面 |
