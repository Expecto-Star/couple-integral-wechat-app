// admin-users.js
const { call } = require('../../utils/api.js');
const { requireAdmin, confirm } = require('../../utils/util.js');
const app = getApp();

Page({
  data: {
    users: [],
    loading: true,
    form: { username: '', password: '', integral: '0' },
    saving: false
  },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.load();
  },

  async load() {
    try {
      const users = await call('listUsers', {}, { silent: true });
      const me = app.globalData.userInfo;
      const decorated = (users || []).map(u => ({
        ...u,
        isSelf: me && u._id === me._id,
        firstChar: (u.username || '?').slice(0, 1).toUpperCase()
      }));
      this.setData({ users: decorated, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  },

  onUsername(e) { this.setData({ 'form.username': e.detail.value }); },
  onPassword(e) { this.setData({ 'form.password': e.detail.value }); },
  onIntegral(e) { this.setData({ 'form.integral': e.detail.value }); },

  async onAdd() {
    const { form } = this.data;
    if (!form.username || !form.password) {
      wx.showToast({ title: '请填写账号密码', icon: 'none' });
      return;
    }
    this.setData({ saving: true });
    try {
      await call('addUser', {
        username: form.username.trim(),
        password: form.password,
        integral: parseInt(form.integral) || 0
      }, { loadingText: '添加中...' });
      wx.showToast({ title: '已添加', icon: 'success' });
      this.setData({ form: { username: '', password: '', integral: '0' } });
      this.load();
    } catch (e) {} finally {
      this.setData({ saving: false });
    }
  },

  async onEditIntegral(e) {
    const { id, username, integral } = e.currentTarget.dataset;
    wx.showModal({
      title: '调整 ' + username + ' 的积分',
      editable: true,
      placeholderText: '请输入新积分',
      content: '当前积分：' + integral,
      success: async (r) => {
        if (!r.confirm || !r.content) return;
        const v = parseInt(r.content, 10);
        if (isNaN(v) || v < 0) {
          wx.showToast({ title: '积分必须 ≥ 0', icon: 'none' });
          return;
        }
        try {
          await call('updateIntegral', { userId: id, integral: v }, { loadingText: '更新中...' });
          wx.showToast({ title: '已调整', icon: 'success' });
          this.load();
        } catch (e) {}
      }
    });
  },

  async onResetPwd(e) {
    const { id, username } = e.currentTarget.dataset;
    wx.showModal({
      title: '重置 ' + username + ' 的密码',
      editable: true,
      placeholderText: '新密码（至少 6 位）',
      success: async (r) => {
        if (!r.confirm || !r.content) return;
        if (r.content.length < 6) {
          wx.showToast({ title: '密码至少 6 位', icon: 'none' });
          return;
        }
        try {
          await call('resetPassword', { userId: id, newPassword: r.content }, { loadingText: '重置中...' });
          wx.showToast({ title: '密码已重置', icon: 'success' });
        } catch (e) {}
      }
    });
  },

  async onDelete(e) {
    const { id, username, isSelf } = e.currentTarget.dataset;
    if (isSelf) return wx.showToast({ title: '不能删除自己', icon: 'none' });
    const ok = await confirm('确认删除账号「' + username + '」？该用户的积分记录会保留但无法再登录。');
    if (!ok) return;
    try {
      await call('deleteUser', { userId: id }, { loadingText: '删除中...' });
      wx.showToast({ title: '已删除', icon: 'success' });
      this.load();
    } catch (e) {}
  }
});
