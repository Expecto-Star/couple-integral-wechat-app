# 情侣积分兑换小程序 v2.0

情侣专属积分商城。管理员创建房间生成邀请码，男生和女生各自注册配对，管理员管理奖励/任务/审核，两人做任务赚积分、兑换好物、留言互动。数据通过微信云数据库自动跨设备同步。

---

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | 微信小程序原生（基础库 3.17.0） |
| 后端 | 微信云开发（云数据库 + 云存储） |
| 存储 | 云数据库（数据） + 云存储（菜品/任务图片） + localStorage（登录态 + 头像/背景图） |
| AppID | `wx33f632619159cdea` |
| 云环境 | `cloud1-d6gsd6dzt918867e2` |

## 账号体系

```
管理员（创建房间，获取邀请码）
  ├── 管理奖励分类、菜品、任务
  ├── 审核任务申请
  └── 不能做任务/兑换

男生 ──邀请码──→ 管理员 ←──邀请码── 女生
  └── 双方配对 ←──┘
  └── 各自做任务赚积分、兑换、留言
```

绑定规则：一个邀请码男号用1次+女号用1次，双方都注册后自动配对完成。

## 云数据库集合（10个）

| 集合 | 说明 |
|---|---|
| `admins` | 管理员 { username, password, inviteCode, boyUserId, girlUserId } |
| `users` | 普通用户 { username, password, role, gender, integral, adminId, partnerId, partnerName, avatar } |
| `categories` | 菜系分类 |
| `tasks` | 任务（imgPath 存 cloud:// 文件ID） |
| `dishes` | 菜品（imgPath 存 cloud:// 文件ID） |
| `records` | 积分流水 { userId, type, delta, content, dishName, summary, createdAt } |
| `config` | 单条配置 { key: anniversary/home_bg/avatars } |
| `task_requests` | 任务申请 { userId, taskId, performer, status } |
| `cart` | 购物车 { userId, dishId, count } |
| `messages` | 留言板 { userId, username, role, gender, content, createdAt } |

## 页面清单（19个）

**用户端：** 首页(index)、登录(login)、赚积分(earn)、兑换商城(menu)、购物车(cart)、兑换记录(orders)、菜品详情(dish-detail)、个人中心(profile)、积分流水(points-record)、修改密码(pwd)

**管理后台：** 管理首页(admin)、纪念日(admin-anniversary)、情侣头像(admin-avatars)、首页背景(admin-homebg)、任务审核(admin-requests)、菜系管理(admin-category)、任务管理(admin-task)、菜品管理(admin-dish)、积分记录(admin-record)

## 权限规则

| 操作 | 管理员 | 男生 | 女生 |
|---|---|---|---|
| 管理奖励/任务/菜系 | ✅ | ❌ | ❌ |
| 审核任务 | ✅ | ❌ | ❌ |
| 设置头像/背景/纪念日 | ✅ | ❌ | ❌ |
| 做任务 | ❌ | ✅ (只能"他做了") | ✅ (只能"她做了") |
| 兑换/购物车 | ❌ | ✅ | ✅ |
| 留言 | ✅ | ✅ | ✅ |

## 图片存储策略

| 类型 | 存储方式 |
|---|---|
| 菜品/任务图片 | 云存储（`wx.cloud.uploadFile` → `cloud://` ID，跨设备可访问） |
| 情侣头像/首页背景 | localStorage（`putImg/getImg`，仅当前设备可见） |
| 个人头像 | localStorage |

## 使用流程

1. 微信开发者工具打开项目 → 编译
2. 管理员注册 → 获取邀请码
3. 双方扫码进入体验版 → 输入邀请码注册 → 自动配对
4. 数据自动跨设备同步，无需手动导入导出

## 文档索引

- [App 核心](docs/modules/app/) — app.js/json/wxss 启动与配置
- [工具层](docs/modules/utils/) — api.js cloud 后端 / util.js 守卫 / auth.js 认证
- [用户端页面](docs/modules/pages/user/) — 首页 登录 赚积分 兑换 购物车 订单 详情
- [个人中心](docs/modules/pages/profile/) — profile pwd points-record
- [管理后台](docs/modules/pages/admin/) — 全部管理页面
