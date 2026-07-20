// pages/profile/profile.js
const { call, compressImage } = require('../../utils/api.js');
const { logout } = require('../../utils/auth.js');
const { GENDER_ICON } = require('../../utils/util.js');
const app = getApp();
const DEFAULT_EMOJI = ['🍳','🧹','🧽','🛒','🍰','🌸','💖','✨','🎀'];

function pickEmoji(seed) {
  const i = Math.abs(String(seed || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % DEFAULT_EMOJI.length;
  return DEFAULT_EMOJI[i];
}

Page({
  data: {
    userInfo: null,
    myOrders: 0, myTasks: 0,
    isAdmin: false,
    pairStatus: null
  },

  async onShow() {
    let u = app.globalData.userInfo;
    if (u) {
      try { const fresh = await call('getUserInfo', {}, { silent: true }); u = fresh; app.setLogin(fresh); } catch (e) {}
      if (!u.avatarEmoji) u.avatarEmoji = pickEmoji(u.username);
    }
    this.setData({ userInfo: u, isAdmin: u && u.role === 'admin' });
    if (u) { this.loadStats(); this.loadPair(); }
  },

  async loadStats() {
    try {
      const records = await call('getRecords', { limit: 200 }, { silent: true });
      const orders = (records || []).filter(r => r.type === 'order').length;
      const tasks = (records || []).filter(r => r.type === 'task').length;
      this.setData({ myOrders: orders, myTasks: tasks });
    } catch (e) {}
  },

  async loadPair() {
    try {
      const status = await call('getPairStatus', {}, { silent: true });
      this.setData({ pairStatus: status });
    } catch (e) {}
  },

  goLogin() { wx.navigateTo({ url: '/pages/login/login' }); },
  goCart() { wx.navigateTo({ url: '/pages/cart/cart' }); },
  goOrders() { wx.navigateTo({ url: '/pages/orders/orders' }); },
  goRecords() { wx.navigateTo({ url: '/pages/points-record/points-record' }); },
  goPwd() { wx.navigateTo({ url: '/pages/pwd/pwd' }); },
  goAdmin() { wx.navigateTo({ url: '/pages/admin/admin' }); },

  onCopyInvite() {
    if (!this.data.pairStatus || !this.data.pairStatus.inviteCode) return;
    wx.setClipboardData({
      data: this.data.pairStatus.inviteCode,
      success: () => wx.showToast({ title: '邀请码已复制，发给TA吧 💌', icon: 'success' })
    });
  },

  async onRegenInvite() {
    const ok = await new Promise(r => wx.showModal({
      title: '重新生成邀请码？', content: '旧的邀请码将失效。确定重新生成？',
      success: x => r(x.confirm)
    }));
    if (!ok) return;
    try {
      const res = await call('regenerateInviteCode', {}, { loadingText: '生成中...' });
      const u = app.globalData.userInfo;
      u.inviteCode = res.inviteCode;
      app.setLogin(u);
      await this.loadPair();
      wx.showToast({ title: '新邀请码已生成', icon: 'success' });
    } catch (e) {}
  },

  onEditAvatar() {
    const that = this;
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'],
      success: async (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (!file) return;
        try {
          const avatar = await compressImage(file.tempFilePath, 400);
          const r = await call('updateAvatar', { avatar }, { loadingText: '上传中...' });
          const u = app.globalData.userInfo;
          u.avatar = r.avatar;
          app.setLogin(u);
          that.setData({ userInfo: u });
          wx.showToast({ title: '头像已更新', icon: 'success' });
        } catch (e) { wx.showToast({ title: '上传失败', icon: 'none' }); }
      }
    });
  },

  onSwitchAccount() {
    wx.showModal({
      title: '切换账号',
      content: '退出当前账号后可以重新登录其他账号',
      success: r => {
        if (r.confirm) {
          logout();
          this.setData({ userInfo: null, isAdmin: false, pairStatus: null });
          wx.navigateTo({ url: '/pages/login/login' });
        }
      }
    });
  },

  onLogout() {
    wx.showModal({
      title: '提示', content: '确认退出登录？',
      success: r => {
        if (r.confirm) {
          logout();
          this.setData({ userInfo: null, isAdmin: false, pairStatus: null });
          wx.showToast({ title: '已退出', icon: 'success' });
        }
      }
    });
  },

  onDeleteAccount() {
    wx.showModal({
      title: '注销账号',
      content: '确认注销？所有数据将永久删除，不可恢复！',
      success: async r => {
        if (!r.confirm) return;
        try {
          await call('deleteAccount', {}, { loadingText: '注销中...' });
          wx.showToast({ title: '已注销', icon: 'success' });
          setTimeout(() => wx.reLaunch({ url: '/pages/login/login' }), 800);
        } catch (e) {}
      }
    });
  },

});
