# 个人中心页面 —— 实现文档 v2.0

## pages/profile/profile（个人中心）

- 显示角色标签（管理员/男生/女生）
- 管理员：配对卡片 + 邀请码（复制/重新生成）+ 管理后台入口
- 用户：配对状态 + 积分余额 + 统计（兑换数/任务数）
- 菜单项：购物车/兑换记录/积分流水/修改密码/切换账号/退出登录
- `onShow` 从云数据库刷新用户积分

## pages/pwd/pwd（修改密码）

- 旧密码 + 新密码 + 确认新密码
- `changePassword` handler 区分管理员（admins 集合）和用户（users 集合）

## pages/points-record/points-record（积分流水）

- 显示所有积分变动记录（任务/兑换/管理员调整）
- 正数绿色（+），负数红色（-）
- emoji 图标按类型分配

## 已移除

| 页面 | 原因 |
|---|---|
| center/center | 与 profile 功能重复 |
| list/list | 旧版任务列表，API 不存在 |
| zone/zone | 与 points-record 重复 |
| admin-sync/admin-sync | 云数据库自动同步，不再需要手动导入导出 |
