# App 核心 —— 原理文档

## 1. 小程序启动流程

```
用户打开小程序
  → App.onLaunch()
    → wx.getStorageSync('userInfo')
      ├─ 有缓存 → globalData.userInfo = 缓存值, isLogin = true
      └─ 无缓存 → globalData.userInfo = null, isLogin = false
  → 渲染首页 (pages/index/index)
    → index.onShow() 读取 globalData.userInfo
      ├─ 已登录 → 加载首页数据
      └─ 未登录 → 显示空状态，引导登录
```

## 2. 全局状态管理

小程序本身不提供全局状态管理库，本项目使用 `getApp().globalData` 作为简易全局状态：

```
getApp().globalData = {
  userInfo: null,   // 当前登录用户对象 { _id, username, integral, avatar, isAdmin }
  isLogin: false,   // 登录状态标记
  isMockMode: true  // 始终为 true（无云开发）
}
```

- **写入**：`app.setLogin(userInfo)` — 同时更新内存和 storage
- **读取**：各页面 `const app = getApp(); app.globalData.userInfo`
- **清除**：`app.logout()` — 同时清空内存和 storage
- **持久化**：登录态通过 `wx.setStorageSync('userInfo', ...)` 持久化，下次冷启动自动恢复

## 3. TabBar 导航结构

4 个主 Tab，对应小程序的 4 个一级入口：

| Tab | 路径 | 定位 |
|---|---|---|
| 首页 | pages/index/index | 展示纪念日、头像、积分、菜品瀑布流 |
| 兑换 | pages/menu/menu | 按菜系浏览 + 兑换/加购物车 |
| 赚积分 | pages/earn/earn | 任务墙 + 申请记录 |
| 我的 | pages/profile/profile | 个人中心 + 管理后台入口 |

非 Tab 页面（如购物车、菜品详情、管理页面等）通过 `wx.navigateTo` 跳转。

## 4. 路由体系

项目共 23 个注册页面。核心路由关系：

```
首页 (Tab)
 ├─ 菜品详情 (navigateTo)
 ├─ 购物车 (navigateTo)
 ├─ 头像编辑 (navigateTo)
 └─ 背景编辑 (navigateTo)

兑换 (Tab)
 ├─ 菜品详情 (navigateTo)
 └─ 购物车 (navigateTo)

赚积分 (Tab)
 └─ (任务墙 + 申请记录，均在页面内切换 tab)

我的 (Tab)
 ├─ 登录 (navigateTo)
 ├─ 购物车 (navigateTo)
 ├─ 兑换记录 (navigateTo)
 ├─ 积分流水 (navigateTo)
 ├─ 修改密码 (navigateTo)
 ├─ 管理后台 (navigateTo)
 └─ 数据同步 (navigateTo)

管理后台
 ├─ 纪念日 (navigateTo)
 ├─ 情侣头像 (navigateTo)
 ├─ 首页背景 (navigateTo)
 ├─ 任务审核 (navigateTo)
 ├─ 菜系管理 (navigateTo)
 ├─ 任务管理 (navigateTo)
 ├─ 菜品管理 (navigateTo)
 ├─ 积分记录 (navigateTo)
 └─ 数据同步 (navigateTo)
```

## 5. 登录机制

- 情侣共用同一账号 `admin/admin`
- 初次使用自动 seed 数据（`ensureSeedData()` 在首次 API 调用时触发）
- 登录成功后 `app.setLogin(userInfo)` 写入内存 + storage
- 各页面通过 `requireLogin()` / `requireAdmin()` 守卫（本质相同，因为唯一用户就是管理员）
- 实际上任意登录用户即管理员，`isAdmin` 固定为 `true`
