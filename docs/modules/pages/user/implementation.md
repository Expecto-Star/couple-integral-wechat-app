# 用户端页面 —— 实现文档 v2.0

## pages/index/index（首页）

- 根据角色显示不同内容（管理员/男生/女生标签）
- 纪念日卡片 + 情侣头像 + 配对状态提示
- 留言板：最新留言在上，底部输入框发留言
- `onShow` 从云数据库刷新用户积分
- 未登录直接 `reLaunch` 到登录页

## pages/login/login（登录页）

三步向导：
1. `step='identity'`：三张身份卡片（管理员/男生/女生）
2. `step='admin'`：登录/注册 Tab，成功后显示邀请码
3. `step='user'`：邀请码输入 + 注册/登录

## pages/earn/earn（赚积分）

- 管理员：显示屏蔽页，引导去管理后台
- 用户：全宽任务卡片列表，emoji+名称+积分+性别按钮
- 男生只显示"他做了"，女生只显示"她做了"
- 申请记录 Tab 显示状态（待审核/已通过/已驳回）

## pages/menu/menu（兑换商城）

- 菜系横向滚动筛选
- 瀑布流展示菜品，有 `imgPath` 时显示真实照片（cloud:// 经 getTempFileURL 转换）
- 管理员预览模式（不可兑换）
- 一键兑换 / 加入购物车

## pages/cart/cart（购物车）

- `requireUser` 守卫
- 步进器加减数量，底部结算栏
- 批量结算 `checkoutCart`

## pages/orders/orders（兑换记录）

- 显示 `type: 'order'` 的积分流水
- 同时支持单件（dishName）和批量（summary）

## pages/dish-detail/dish-detail（菜品详情）

- 大图展示区，有照片显示照片、无照片显示 emoji
- 底部操作栏：加入购物车 + 立即兑换
- 管理员预览模式
