# 工具层 —— 原理文档 v2.0

## 1. 新账号体系架构

### 三层账号模型

```
mock_admins 表：管理员（可多个，但每对情侣只有一个）
  - 注册时自动生成 6 位邀请码
  - boyUserId / girlUserId：绑定普通用户
  - 两者都非 null → 配对完成

mock_users 表：普通用户
  - role: 'user', gender: 'boy'|'girl'
  - adminId: 绑定到哪个管理员
  - partnerId / partnerName: 绑定到对象
```

### 邀请码注册流程

```
1. 管理员注册 registerAdmin
   → ensureSeedData()
   → 创建 admin 记录到 mock_admins（含随机邀请码）
   → 写入 currentUser

2. 男生注册 regByInvite({ gender:'boy', inviteCode:'ABC123' })
   → 查 mock_admins 找匹配邀请码
   → 检查 admin.boyUserId 是否已被占用
   → 创建 user 记录 → admin.boyUserId = user._id
   → 如果 admin.girlUserId 已存在（女生已注册）
     → 互绑 partnerId + partnerName
   → 写入 currentUser

3. 女生注册（同理，检查 girlUserId 坑位）
```

### 权限模型

| 操作 | 管理员 | 男生 | 女生 |
|---|---|---|---|
| 管理奖励/任务/菜系 | ✅ | ❌ | ❌ |
| 审核任务申请 | ✅ | ❌ | ❌ |
| 设置纪念日/头像/背景 | ✅ | ❌ | ❌ |
| 数据导出/导入 | ✅ | ❌ | ❌ |
| 做任务 | ❌ | ✅ (只能选"他做了") | ✅ (只能选"她做了") |
| 兑换 | ❌ | ✅ | ✅ |
| 查看积分/记录 | ❌ | ✅ | ✅ |
| 个人中心/设置 | ✅ | ✅ | ✅ |

---

## 2. requireXxx 守卫函数变化

```js
// v1.0: 两个函数完全相同
requireLogin() → 检查 isLogin
requireAdmin() → 检查 isLogin（等同于 requireLogin）

// v2.0: 三个不同守卫
requireLogin() → 检查 isLogin（任何已登录用户）
requireUser()  → 检查 isLogin + role !== 'admin'
requireAdmin() → 检查 isLogin + role === 'admin'
```

每个管理页面 `onShow` 开头调用 `requireAdmin()` → 非管理员自动 toast 并返回。每个用户操作（任务提交、兑换）调用 `requireUser()` → 管理员自动 toast 提示。

---

## 3. 数据同步原理

### 导出

管理员在 `admin-sync` 页导出时，`syncExport` handler 将全部 11 个 storage key 序列化为 JSON。数据包含：
- `mock_admins`（管理员账号信息含邀请码和已绑定的 userId）
- `mock_users`（所有已注册用户，含积分）
- 所有共享数据（categories, tasks, dishes, records, anniversary, home_bg, avatars, task_requests, cart）

### 导入

用户端粘贴 JSON → `syncImport` 解析 → 逐 key 覆盖写入 localStorage。导入后建议重启小程序以确保所有页面数据刷新。

### 工作流

```
管理员手机                       对象手机
  │                                │
  ├─ 注册管理员                    │
  ├─ 管理奖励/任务                │
  ├─ 导出 JSON ──微信发送──→      ├─ 粘贴 JSON 导入
  │                                ├─ 用自己的账号登录
  │                                ├─ 看到同步的奖励/任务
  ├─ 审核对象提交的任务 ←──提交── │
  ├─ 导出最新数据 ──微信发送──→   ├─ 导入获取积分变化
  │                                │
```

这不是真正的实时同步，但通过导出/导入机制可以在不同设备间保持数据一致。
