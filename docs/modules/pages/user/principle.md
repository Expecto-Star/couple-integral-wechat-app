# 用户端页面 —— 原理文档

> 涵盖：index、login、earn、menu、cart、orders、dish-detail

---

## 1. 首页（index）

### 核心职责

首页是小程序的门面，集成了纪念日展示、情侣头像、积分状态、菜品推荐四个核心功能。

### 数据加载策略

```
onShow → loadAll()
  → Promise.all([
      getAnniversary,   // 纪念日日期
      getHomeBg,        // 背景图 base64
      getAvatars,       // 情侣头像
      getDishes         // 所有菜品
    ])
  → 计算：daysBetween(纪念日, 今天)
  → 装饰：每个菜品分配 emoji + 渐变色
  → 构建 bgStyle CSS：有自定义背景用 url()，无则用默认渐变
  → setData 一次性更新
```

### 背景图逻辑

- 默认：CSS `linear-gradient(135deg, #FFE4EC, #FFD6E2, #FFB8C9)`
- 自定义：`background-image: url("base64...")` 叠在渐变之上
- 半透明遮罩 `.bg-mask` 确保文字可读

### 瀑布流

使用 CSS `column-count: 2` 实现瀑布流布局，每个 `.item` 设置 `break-inside: avoid` 避免跨列断裂。

### 头像交互

点击头像 → 检查 `canManage`（已登录） → 跳转 `admin-avatars` 页。未登录点击无反应。

---

## 2. 登录页（login）

### 流程

```
输入账号密码 → 点登录
  → 前端校验非空
  → call('loginByPassword', { username, password })
    → mockHandlers.loginByPassword:
      1. ensureSeedData() 首次初始化所有数据
      2. 查 mock_users 表匹配账号
      3. 校验密码（明文比对）
      4. buildUserPublic 构建脱敏用户对象
      5. 写 mock_current_user (key: userInfo)
      6. 返回 { code: 0, data: userObj }
  → app.setLogin(data) 写 globalData + storage
  → toast "欢迎回来" → switchTab 首页
```

### 预填默认账号

`data.username = 'admin'`, `data.password = 'admin'`，方便开发调试。

---

## 3. 赚积分（earn）

### 双 Tab 设计

- **任务墙**（tab='wall'）：展示所有任务，每张卡片有"她做了 💗"和"他做了 💙"两个按钮
- **申请记录**（tab='mine'）：展示当前用户的所有申请，含待审核/已通过/已驳回状态

### 任务提交流程

```
点「她做了」/「他做了」
  → requireLogin() 守卫
  → 检查 task.pending（同一任务不可重复提交 pending）
  → confirm 弹窗确认
  → call('submitTaskRequest', { taskId, performer: 'girl'|'boy' })
    → mockHandlers.submitTaskRequest:
      1. 查 mock_tasks 表获取任务信息
      2. 检查是否已有 pending 申请（防重复）
      3. 生成 req_xxx ID
      4. 构建申请记录 { taskId, taskName, integral, performer, status:'pending' }
      5. push 到 mock_task_requests
  → showConfetti() 撒花动画
  → 重新 loadAll()
```

### 积分到账机制

提交申请不会立即加分。积分在管理员审核通过后才到账：
- 管理员在 `admin-requests` 点"通过"
- 调用 `approveTaskRequest`，执行加分 + 写积分流水
- 用户在 earn 页看到申请状态变为"已通过"

### 撒花动画

随机生成 18 个 emoji（位置随机 0-600rpx，延迟 0-300ms），CSS `@keyframes confetti-fall` 实现从上到下飘落 + 旋转 + 渐隐。

---

## 4. 兑换商城（menu）

### 菜系筛选

横向滚动 scroll-view 展示所有菜系 + "全部"选项。选中菜系时 `activeCat` 变化 → `applyFilter()` 过滤 `allDishes` → 更新瀑布流。

### 一键兑换 vs 加入购物车

- **一键兑换**：直接在瀑布流点「立即兑换」→ confirm → `call('orderDish')` → 立即扣积分 + 减库存
- **加入购物车**：点「+ 购物车」→ `call('addToCart')` → 仅记录到购物车，不扣积分

### 购物车 badge

菜单页右上角购物车图标上显示 `cartCount` 红色角标。每次 `loadAll()` 都会重取购物车数据更新角标。

---

## 5. 购物车（cart）

### 步进器逻辑

```
减号(-)：
  count > 1  → updateCartItem(count-1)
  count = 1  → confirm 确认 → removeFromCart

加号(+)：
  count < stock → updateCartItem(count+1)
  count = stock → toast "库存不够啦"
```

### 结算流程

```
点「立即兑换」
  → 前端校验：购物车非空 + 用户积分 >= 总价
  → confirm 确认弹窗
  → call('checkoutCart', { items: [{ dishId, count }] })
    → mockHandlers.checkoutCart:
      1. 遍历 items，逐个检查菜品存在 + 库存充足
      2. 计算总积分
      3. 校验用户积分
      4. 扣减积分 + 扣减库存
      5. 写积分流水记录
      6. 返回新余额
  → 更新 globalData.userInfo.integral
  → call('clearCart') 清空购物车
  → toast "兑换成功"
  → 重新 loadCart
```

---

## 6. 兑换记录（orders）

从积分流水表中筛选 `type === 'order'` 且有 `dishName` 的记录，按时间倒序展示。每条记录显示菜品名、数量、时间和扣除积分。

---

## 7. 菜品详情（dish-detail）

### 页面参数

从 URL `?id=xxx` 获取菜品 `_id`，在 `onShow` 中遍历全部菜品找到匹配项。

### 积分差提示

```
我的积分：500
（还差 100 分）  ← 当 userIntegral < dish.integral 时显示
```

### 操作按钮

| 按钮 | 条件 | 行为 |
|---|---|---|
| 加入购物车 | stock > 0 | `addToCart`，不扣积分 |
| 立即兑换 | stock > 0 | `orderDish`，直接扣积分 |
| 已抢光 | stock = 0 | 按钮灰色不可点击 |

兑换成功后 `setTimeout(() => wx.navigateBack(), 1000)` 自动返回上一页。
