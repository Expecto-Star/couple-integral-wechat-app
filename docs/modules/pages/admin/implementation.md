# 管理后台页面 —— 实现文档 v2.0

## pages/admin/admin（仪表盘）

九宫格卡片：纪念日、情侣头像、首页背景、任务审核、菜系管理、任务管理、菜品管理、积分记录。统计数据从云数据库实时读取。

## pages/admin-anniversary（纪念日）

- `getAnniversary/setAnniversary` → `config` 集合
- 日期选择器 + 保存

## pages/admin-avatars（情侣头像）

- 双方头像上传：`wx.chooseMedia` → base64 → localStorage（`putImg`）
- 支持单方恢复默认

## pages/admin-homebg（首页背景）

- 背景图上传 → localStorage（`putImg`）
- 预览 + 恢复默认渐变

## pages/admin-requests（任务审核）

- 按状态筛选（待审核/已通过/已驳回）
- 通过：加分 + 写流水记录
- 驳回：仅更新状态

## pages/admin-category（菜系管理）

- 菜系 CRUD，ID 可编辑
- `getCategories` 返回每类菜品数量统计

## pages/admin-task（任务管理）

- 任务 CRUD，ID 可编辑
- 封面图上传走云存储（`wx.cloud.uploadFile`）

## pages/admin-dish（菜品管理）

- 菜品 CRUD，ID 可编辑
- 菜系下拉选择
- 菜品图片上传走云存储

## pages/admin-record（积分记录）

- 全局积分流水，按类型筛选
- 客户端排序，避免云数据库索引限制
