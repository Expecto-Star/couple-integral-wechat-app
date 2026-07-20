# 个人中心相关页面 —— 原理文档

## 1. profile vs center

项目中有两个"个人中心"页面：

| | profile | center |
|---|---|---|
| 路径 | `pages/profile/profile` | `pages/center/center` |
| Tab 页 | ✅ 是（第 4 个 Tab） | ❌ 否 |
| 主要使用 | ✅ 当前使用 | ❌ 旧版保留 |
| avatarEmoji | 用户名 hash | 随机数 |
| 头像编辑 | ✅ 有（chooseMedia 上传） | ❌ 无 |

`center` 是早期版本，保留了更清晰的权限控制（isAdmin 判断显示不同菜单项），但功能与 `profile` 重叠。`profile` 是当前活跃使用的版本。

## 2. 头像编辑流程（profile）

```
onEditAvatar()
  → wx.chooseMedia({ count:1, mediaType:['image'], sizeType:['compressed'] })
  → readFileSync(tempFilePath, 'base64')
  → 拼接 data:image/jpeg;base64,...
  → call('updateAvatar', { avatar })
    → mockHandlers.updateAvatar:
      1. 查 mock_users 找到当前用户
      2. 更新 avatar 字段
      3. 同步更新 mock_current_user
  → app.setLogin(u) 刷新全局状态
  → setData 刷新页面
```

注意：这个头像（个人头像）与 `admin-avatars` 的情侣头像（首页展示的双方头像）是**两套不同的数据**：
- 个人头像：存 `mock_users[].avatar`，在 profile 页展示
- 情侣头像：存 `mock_avatars.{boy,girl}`，在首页和 admin-avatars 管理

## 3. 修改密码流程

```
输入旧密码 + 新密码 + 确认新密码
  → 前端校验：
    - 三项非空
    - 新密码长度 >= 6
    - 两次新密码一致
  → call('changePassword', { oldPassword, newPassword })
    → mockHandlers.changePassword:
      1. 查 mock_users 匹配当前用户
      2. 校验旧密码（明文比对）
      3. 更新 password 字段
  → toast "修改成功，请重新登录"
  → setTimeout 1s → logout() → navigateBack
```

修改密码后必须重新登录，因为密码已变但 currentUser 仍保留旧登录态（mock 模式下 currentUser 不含密码，所以实际不影响，但为了安全做了 logout）。

## 4. 积分流水（points-record / zone）

两个页面功能相似，区别：

| | points-record | zone |
|---|---|---|
| 入口 | profile → 积分流水 | app.json 注册但无直接入口 |
| 数据源 | `getRecords`（只看自己） | `getRecords`（只看自己） |
| emoji 分配 | task→任务emoji, dish→🍱, admin→⚙️ | 多了 register→🎉, password→🔒 |
| UI | 无专门 WXSS 文件 | 有独立样式，卡片式布局 |

## 5. list 页面（旧版任务列表）

这是一个未完成/废弃的页面：

- **JS 逻辑**：尝试调用 `earnIntegralByTask`，但 `api.js` 中**不存在这个函数**，所以实际无法工作
- **WXML**：280 行代码中大量硬编码占位文本，未使用 `wx:for` 绑定实际数据
- **功能已迁移**：任务管理功能已迁移到 `earn`（赚积分 Tab）+ `admin-requests`（任务审核）
- 建议：如果不需要可删除或重构
