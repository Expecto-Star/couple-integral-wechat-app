// admin.js
const { call } = require('../../utils/api.js');
const { requireAdmin, daysBetween } = require('../../utils/util.js');
const app = getApp();

Page({
  data: {
    userInfo: null,
    stats: { category: 0, task: 0, dish: 0 },
    pendingCount: 0,
    pendingText: '查看',
    anniversaryText: '—',
    bgText: '默认'
  },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.setData({ userInfo: app.globalData.userInfo });
    this.loadAll();
  },

  async loadAll() {
    try {
      const [cats, tasks, dishes, ann, bg, requests] = await Promise.all([
        call('getCategories', {}, { silent: true }),
        call('getTasks', {}, { silent: true }),
        call('getDishes', {}, { silent: true }),
        call('getAnniversary', {}, { silent: true }),
        call('getHomeBg', {}, { silent: true }),
        call('listTaskRequests', { status: 'pending' }, { silent: true })
      ]);
      const pending = (requests || []).length;
      const days = daysBetween(ann.date, new Date());
      this.setData({
        stats: { category: cats.length, task: tasks.length, dish: dishes.length },
        pendingCount: pending,
        pendingText: pending > 0 ? '待处理 ' + pending + ' 条' : '暂无待审',
        anniversaryText: ann.date + '（' + days + '天）',
        bgText: (bg && bg.imgData) ? '已自定义' : '默认渐变'
      });
    } catch (e) {}
  },

  goAnniversary() { wx.navigateTo({ url: '/pages/admin-anniversary/admin-anniversary' }); },
  goAvatars() { wx.navigateTo({ url: '/pages/admin-avatars/admin-avatars' }); },
  goHomeBg() { wx.navigateTo({ url: '/pages/admin-homebg/admin-homebg' }); },
  goRequests() { wx.navigateTo({ url: '/pages/admin-requests/admin-requests' }); },
  goCategory() { wx.navigateTo({ url: '/pages/admin-category/admin-category' }); },
  goTask() { wx.navigateTo({ url: '/pages/admin-task/admin-task' }); },
  goDish() { wx.navigateTo({ url: '/pages/admin-dish/admin-dish' }); },
  goRecord() { wx.navigateTo({ url: '/pages/admin-record/admin-record' }); }
});