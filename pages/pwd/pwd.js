const { call } = require('../../utils/api.js');
const { requireLogin } = require('../../utils/util.js');
Page({
  data: { oldPwd: '', newPwd: '', confirmPwd: '', submitting: false },
  onOld(e) { this.setData({ oldPwd: e.detail.value }); },
  onNew(e) { this.setData({ newPwd: e.detail.value }); },
  onConfirm(e) { this.setData({ confirmPwd: e.detail.value }); },
  async onSubmit() {
    if (!requireLogin()) return;
    const { oldPwd, newPwd, confirmPwd } = this.data;
    if (!oldPwd || !newPwd || !confirmPwd) { wx.showToast({ title: '请填写完整', icon: 'none' }); return; }
    if (newPwd.length < 6) { wx.showToast({ title: '新密码至少 6 位', icon: 'none' }); return; }
    if (newPwd !== confirmPwd) { wx.showToast({ title: '两次密码不一致', icon: 'none' }); return; }
    this.setData({ submitting: true });
    try {
      await call('changePassword', { oldPwd, newPwd }, { loadingText: '提交中...' });
      wx.showToast({ title: '修改成功，请重新登录', icon: 'success' });
      setTimeout(() => { getApp().logout(); wx.navigateBack(); }, 1000);
    } catch (e) {} finally { this.setData({ submitting: false }); }
  }
});