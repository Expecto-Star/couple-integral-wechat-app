# 工具层 —— 实现文档 v2.0

## utils/api.js（云开发后端，约 670 行）

### 云数据库工具

| 函数 | 说明 |
|---|---|
| `db()` | 懒初始化 `wx.cloud.database()` |
| `coll(name)` | 获取集合引用 |
| `uploadFile(filePath)` | 上传本地文件到云存储，返回 `cloud://` fileID |
| `putImg(dataUrl)` | base64 图存 localStorage，返回 `img_xxx` key（头像/背景用） |
| `getImg(val)` | 将 `img_xxx` key 还原为 base64 URL |

### mockHandlers —— 认证

| 函数 | 说明 |
|---|---|
| `registerAdmin(e)` | 注册管理员 → 生成邀请码 → `admins` 集合 |
| `loginAdmin(e)` | 管理员登录 → `admins` 集合查询 |
| `regByInvite(e)` | 邀请码注册：校验邀请码→创建用户→回填配对→互绑 partnerId |
| `loginUser(e)` | 用户登录 → `users` 集合查询 → 展开 avatar 图片 |
| `getUserInfo()` | 从云数据库刷新用户信息 |
| `getPairStatus()` | 查询配对状态 |
| `regenerateInviteCode()` | 重新生成邀请码 |
| `changePassword(e)` | 修改密码（管理员查 admins，用户查 users） |
| `updateAvatar(e)` | 更新个人头像 → `users` 集合 |

### mockHandlers —— 配置（config 集合）

| 函数 | 说明 |
|---|---|
| `getAnniversary/setAnniversary` | 纪念日读写 |
| `getHomeBg/setHomeBg/clearHomeBg` | 首页背景图 |
| `getAvatars/setAvatar/resetAvatar` | 情侣头像 |

### mockHandlers —— 菜系/任务/菜品

| 函数 | 说明 |
|---|---|
| `getCategories/upsertCategory/deleteCategory` | 菜系 CRUD（管理员） |
| `getTasks/upsertTask/deleteTask` | 任务 CRUD，imgPath 走云存储 |
| `getDishes/upsertDish/deleteDish` | 菜品 CRUD，图片自动转 `getTempFileURL` |

### mockHandlers —— 任务申请/审核

| 函数 | 说明 |
|---|---|
| `submitTaskRequest` | 用户提交任务申请，performer 自动取 `u.gender` |
| `listTaskRequests` | 查询申请（管理员全量，用户看自己） |
| `approveTaskRequest` | 通过 → 加分 + 写流水记录 |
| `rejectTaskRequest` | 驳回 |

### mockHandlers —— 购物车/兑换

| 函数 | 说明 |
|---|---|
| `getCart/addToCart/updateCartItem/removeFromCart/clearCart` | 云数据库 cart 集合 |
| `orderDish` | 单件兑换 → 扣积分 + 减库存 + 写记录 |
| `checkoutCart` | 批量结算 → 扣积分 + 减库存 + 写汇总记录 + 清空购物车 |

### mockHandlers —— 记录/留言

| 函数 | 说明 |
|---|---|
| `getRecords/getAllRecords` | 积分流水（合并 where 条件，客户端排序） |
| `getMessages/postMessage` | 留言板（messages 集合，限50条） |

### 公开 API

| 函数 | 说明 |
|---|---|
| `call(name, data, options)` | `.then().catch()` 链式调用，showLoading 计数器防重复 |
| `diagnose()` | 返回云开发状态 |
| `isMockMode()` | 返回 `false` |
| `uploadFile(filePath)` | 云存储上传，供页面直接调用 |

---

## utils/util.js（工具函数）

| 函数 | 说明 |
|---|---|
| `formatTime/formatDate/formatDayOnly` | 时间格式化 |
| `requireLogin()` | 检查 `isLogin` |
| `requireUser()` | 检查 `isLogin` + `role !== 'admin'` |
| `requireAdmin()` | 检查 `isLogin` + `role === 'admin'` |
| `confirm(c, t)` | Promise 版 `wx.showModal` |
| `daysBetween(a, b)` | UTC 对齐计算天数差 |

## utils/auth.js

| 函数 | 说明 |
|---|---|
| `registerAdmin(u,p)` | `call('registerAdmin')` + `app.setLogin` |
| `loginAdmin(u,p)` | `call('loginAdmin')` + `app.setLogin` |
| `regByInvite(u,p,g,code)` | `call('regByInvite')` + `app.setLogin` |
| `loginUser(u,p)` | `call('loginUser')` + `app.setLogin` |
| `logout()` | `app.logout()` |

## app.js

| 成员 | 说明 |
|---|---|
| `onLaunch()` | `wx.cloud.init` + 恢复登录态，未登录 `reLaunch` 到登录页 |
| `setLogin(u)` | 写入 `globalData.userInfo` + `localStorage` |
| `logout()` | 清空登录态 |
