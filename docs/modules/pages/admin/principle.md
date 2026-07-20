# 管理后台页面 —— 原理文档

## 1. 整体架构

管理后台由 1 个仪表盘页面 + 10 个子功能页面组成。所有页面都通过 `requireAdmin()` 守卫（与 `requireLogin()` 等价，因为情侣模式下任何登录用户都是管理员）。

### 导航关系

```
admin（仪表盘）
 ├── admin-anniversary  （纪念日设置）
 ├── admin-avatars      （情侣头像）
 ├── admin-homebg       （首页背景）
 ├── admin-requests     （任务审核）★ 核心流程
 ├── admin-category     （菜系管理）
 ├── admin-task         （任务管理）
 ├── admin-dish         （菜品管理）
 ├── admin-record       （积分记录）
 ├── admin-sync         （数据同步）
 └── admin-users        （用户管理，未展示入口）
```

---

## 2. 仪表盘（admin）

### 数据聚合策略

`loadAll()` 一次并行请求 6 个接口，计算统计摘要：

```
getCategories → stats.category 数量
getTasks      → stats.task 数量
getDishes     → stats.dish 数量
getAnniversary → anniversaryText: "YYYY-MM-DD（N天）"
getHomeBg     → bgText: "已自定义" / "默认渐变"
listTaskRequests(pending) → pendingCount + pendingText
```

### 卡片导航

每个统计卡片绑定一个 `goXxx()` 函数，点击跳转到对应的管理子页面。这种九宫格仪表盘模式便于快速访问。

---

## 3. 任务审核（admin-requests）—— 核心流程

### 审核状态机

```
pending ──→ approved （通过 + 加分）
pending ──→ rejected （驳回，不加分）
```

每种状态不可逆，已处理的申请（approved/rejected）不能再改为其他状态。

### 审核通过的业务逻辑

```
管理员点「通过」
  → approveTaskRequest(e)
    1. 查 mock_task_requests 找到申请
    2. 检查状态是否为 'pending'（防重复处理）
    3. 查 mock_users 找到申请人
    4. users[applicant].integral += task.integral
    5. 更新申请 status='approved', processedAt, processedBy, processNote
    6. 写积分流水记录（type='task'）
    7. 返回新积分余额
  → 如果管理员 = 申请人（审核自己的申请），也会更新页面上的积分显示
```

### 筛选机制

支持按状态筛选：`pending`（待审核）、`approved`（已通过）、`rejected`（已驳回）、`all`（全部）。筛选条件传给 `listTaskRequests({ status, all: true })`，后端只返回匹配状态的申请。

---

## 4. 图片上传（admin-avatars / admin-homebg / admin-task / admin-dish）

### 通用流程

```
wx.chooseMedia({ count:1, mediaType:['image'], sizeType:['compressed'] })
  → 获取 tempFilePath
  → wx.getFileSystemManager().readFileSync(tempFilePath, 'base64')
  → 判断文件扩展名设置 mime（.png → image/png, 其他 → image/jpeg）
  → 拼接 data:${mime};base64,${data}
  → 校验长度 ≤ 5 * 1024 * 1024（5MB）
  → call('setXxx', { imgData })
  → 更新页面展示
```

### 各页面上传差异

| 页面 | 存储 Key | 参数 | 特殊逻辑 |
|---|---|---|---|
| admin-avatars | mock_avatars | `slot: 'boy'/'girl'` | 支持单个恢复默认 |
| admin-homebg | mock_home_bg | `imgData` | 支持清空恢复渐变 |
| admin-task | mock_tasks[].imgPath | 嵌入 upsertTask | 支持清除图片 |
| admin-dish | mock_dishes[].imgPath | 嵌入 upsertDish | 支持清除图片 |

---

## 5. 菜系 / 任务 / 菜品管理（CRUD 模式）

三个管理页面采用相同的 CRUD 模式：

### 通用结构

```
data: { list, form, editing, saving, loading }
loadList(): 获取列表 → setData
onReset(): 清空 form + editing=false
onEdit(e): 填充 form + editing=true
onSave(): 校验 → call('upsertXxx') → onReset + loadList
onDelete(e): confirm → call('deleteXxx') → loadList
```

### 关键差异

| | admin-category | admin-task | admin-dish |
|---|---|---|---|
| 表单字段 | categoryId, name | taskId, name, integral, imgPath | dishId, name, integral, stock, imgPath, categoryId |
| 图片上传 | ❌ | ✅ | ✅ |
| 关联表 | — | — | categories（选菜系） |
| upsert 去重键 | categoryId | taskId | _id 或 dishId |
| delete 影响 | 菜系删除不影响菜品 | 任务删除不影响已有申请 | 菜品删除不清理购物车 |

### admin-category 特殊处理

`deleteCategory` 不会级联删除关联菜品，`getCategories` 会计算每个菜系下的菜品数量（`dishCount`）用于展示。

### admin-dish 菜系选择

使用 picker 组件选择菜系，`onCategoryChange` 同步更新 `form.categoryId` 和 `form.categoryName`。

---

## 6. 积分记录（admin-record）

与 `points-record`（用户端）的区别：

| | admin-record | points-record |
|---|---|---|
| 数据范围 | 全部用户（`getAllRecords`） | 仅自己（`getRecords`） |
| 权限 | requireAdmin | requireLogin |
| 筛选 | 按 type 下拉筛选 | 无筛选 |

---

## 7. 用户管理（admin-users）

虽然已从入口隐藏，但代码和 API 完整保留。功能包括：

- **添加用户**：`addUser` → 校验账号格式、密码长度、去重
- **调积分**：`updateIntegral` → 弹窗输入新值 → 写 admin 类型流水
- **重置密码**：`resetPassword` → 弹窗输入新密码 → 校验长度≥6
- **删除用户**：`deleteUser` → 不能删自己

管理员可以随时重新启用以支持多用户模式。

---

## 8. 数据同步（admin-sync）

### 导出

```
refreshExport() → util.exportAllData()
  → 遍历 10 个 MOCK_KEYS
  → JSON.stringify 所有数据
  → 展示在 textarea 中
  → 用户点"复制" → wx.setClipboardData
  → 通过微信发给对方/自己
```

### 导入

```
用户粘贴 JSON → 点"导入"
  → confirm "确认覆盖所有数据？"
  → util.importAllData(input)
    → JSON.parse
    → 遍历 keys → wx.setStorageSync(key, value)
    → 返回 { ok: true, count: N }
  → toast "已导入 N 项数据，请重启小程序"
```

### 注意事项

- 导入是**完全覆盖**模式，不是合并
- 导入后建议重启小程序以确保所有页面重新读取新数据
- base64 图片也会被序列化到 JSON 中，数据量可能很大
