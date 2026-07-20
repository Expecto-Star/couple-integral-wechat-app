// pages/index/index.js
const { call } = require('../../utils/api.js');
const { daysBetween, formatTime } = require('../../utils/util.js');
const app = getApp();

const DEFAULT_BG = 'linear-gradient(135deg, #FFE4EC 0%, #FFD6E2 50%, #FFB8C9 100%)';

Page({
  data: {
    userInfo: null,
    isAdmin: false, isUser: false,
    integral: 0,
    avatars: { boy: '/images/avatar-default.png', girl: '/images/avatar-default.png' },
    anniversaryDate: '2025-02-27', setByText: '', days: 0, bgImg: '',
    pairStatus: null,
    // 留言板
    messages: [], msgInput: '', posting: false
  },

  async onShow() {
    if (!app.globalData.isLogin) { wx.reLaunch({ url: '/pages/login/login' }); return; }
    let u = app.globalData.userInfo;
    if (u) {
      try { const fresh = await call('getUserInfo', {}, { silent: true }); u = fresh; app.setLogin(fresh); } catch (e) {}
    }
    this.setData({
      userInfo: u, integral: (u && u.integral) || 0,
      isAdmin: u && u.role === 'admin', isUser: u && u.role === 'user',
      canManage: u && u.role === 'admin'
    });
    this.loadAll();
  },

  async loadAll() {
    try {
      const [ann, bg, avs] = await Promise.all([
        call('getAnniversary', {}, { silent: true }),
        call('getHomeBg', {}, { silent: true }),
        call('getAvatars', {}, { silent: true })
      ]);
      const bgImg = (bg && bg.imgData) || '';
      const setByText = (ann && ann.setBy && ann.setBy !== 'system') ? `by ${ann.setBy}` : '';

      let pairStatus = null;
      if (this.data.isAdmin || this.data.isUser) {
        try { pairStatus = await call('getPairStatus', {}, { silent: true }); } catch (e) {}
      }

      this.setData({
        anniversaryDate: ann.date, days: daysBetween(ann.date, new Date()), bgImg, setByText,
        avatars: { boy: avs.boy, girl: avs.girl }, pairStatus
      });

      // 加载留言
      try {
        const msgs = await call('getMessages', {}, { silent: true });
        this.setData({
          messages: (msgs || []).map(m => ({
            ...m,
            timeText: formatTime(m.createdAt),
            badge: m.role === 'admin' ? '⚙️' : (m.gender === 'boy' ? '💙' : '💗')
          }))
        });
      } catch (e) {}
    } catch (e) {}
  },

  onMsgInput(e) { this.setData({ msgInput: e.detail.value }); },

  async onPostMsg() {
    const content = this.data.msgInput.trim();
    if (!content) return wx.showToast({ title: '请输入留言', icon: 'none' });
    this.setData({ posting: true });
    try {
      await call('postMessage', { content }, { loadingText: '发送中...' });
      this.setData({ msgInput: '' });
      this.loadAll();
    } catch (e) {} finally { this.setData({ posting: false }); }
  },

  goEarn() {
    if (this.data.isAdmin) { wx.showToast({ title: '管理员不能做任务，去管理后台吧', icon: 'none' }); return; }
    wx.switchTab({ url: '/pages/earn/earn' });
  },
  goMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
  goAdmin() { wx.navigateTo({ url: '/pages/admin/admin' }); },
  goEditAvatars() { if (this.data.isAdmin) wx.navigateTo({ url: '/pages/admin-avatars/admin-avatars' }); },
  goEditBg() { if (this.data.isAdmin) wx.navigateTo({ url: '/pages/admin-homebg/admin-homebg' }); },
  onTapAvatarGirl() { if (this.data.canManage) this.goEditAvatars(); },
  onTapAvatarBoy() { if (this.data.canManage) this.goEditAvatars(); }
});
