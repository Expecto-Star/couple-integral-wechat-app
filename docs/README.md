# 情侣积分兑换小程序 —— 项目总览 v2.0

## 1. 技术栈

| 层 | 技术 |
|---|---|
| 框架 | 微信小程序原生（基础库 3.17.0） |
| 后端 | 微信云开发（云数据库 `cloud1-d6gsd6dzt918867e2` + 云存储） |
| 登录态 | localStorage `userInfo` |
| AppID | `wx33f632619159cdea` |

## 2. 账号体系

```
管理员(创建→邀请码) ──审核任务──→ 男生(做任务)
                  ──审核任务──→ 女生(做任务)
男生 ←──邀请码配对──→ 女生
```

- 一个邀请码绑定恰好一个男生 + 一个女生
- 双方都注册后自动互绑 partnerId，配对完成

## 3. 数据模型（云数据库 10 集合）

| 集合 | 核心字段 |
|---|---|
| admins | username, password, inviteCode, boyUserId, girlUserId |
| users | username, password, role, gender, integral, adminId, partnerId, partnerName, avatar |
| categories | categoryId, name |
| tasks | taskId, name, integral, imgPath |
| dishes | dishId, name, integral, stock, imgPath, categoryId |
| records | userId, type, delta, content, dishName, summary, createdAt |
| config | key(anniversary/home_bg/avatars), date/imgData/boy/girl |
| task_requests | userId, taskId, performer, status |
| cart | userId, dishId, count |
| messages | userId, username, role, gender, content, createdAt |

## 4. 页面清单（19个）

**用户端 Tab：** index, menu, earn, profile  
**用户端子页：** login, cart, orders, points-record, dish-detail, pwd  
**管理后台：** admin, admin-anniversary, admin-avatars, admin-homebg, admin-requests, admin-category, admin-task, admin-dish, admin-record

## 5. 权限矩阵

| | 管理员 | 男生 | 女生 |
|---|---|---|---|
| 管理任务/菜品/菜系 | ✅ | ❌ | ❌ |
| 审核任务 | ✅ | ❌ | ❌ |
| 做任务 | ❌ | ✅ | ✅ |
| 兑换 | ❌ | ✅ | ✅ |
| 留言 | ✅ | ✅ | ✅ |

## 6. 图片存储

| 类型 | 方式 | 跨设备 |
|---|---|---|
| 菜品/任务图 | 云存储 `wx.cloud.uploadFile` → `cloud://` ID → `getTempFileURL` | ✅ |
| 情侣头像/背景 | localStorage `putImg`/`getImg` | ❌ |
| 个人头像 | localStorage | ❌ |

## 7. 文档索引

- [App 核心](modules/app/) — 启动流程、路由、配置
- [工具层](modules/utils/) — api.js cloud 后端、util.js 守卫、auth.js 认证
- [用户端](modules/pages/user/) — 首页、登录、赚积分、兑换、购物车、菜品详情
- [个人中心](modules/pages/profile/) — profile、修改密码、积分流水
- [管理后台](modules/pages/admin/) — 仪表盘、纪念日、头像、审核、菜系/任务/菜品管理
