// pages/admin-requests/admin-requests.js
const { call } = require('../../utils/api.js');
const { requireAdmin, formatTime } = require('../../utils/util.js');

const FILTER_TEXT = { pending: '待审核', approved: '已通过', rejected: '已驳回', all: '记录' };
const PERFORMER_LABEL = { girl: '她 💗', boy: '他 💙' };

Page({
  data: { filter: 'pending', requests: [], loading: true, filterText: '待审核' },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.load();
  },

  setFilter(e) {
    const v = e.currentTarget.dataset.v;
    this.setData({ filter: v, loading: true, filterText: FILTER_TEXT[v] || '记录' }, () => this.load());
  },

  async load() {
    try {
      const list = await call('listTaskRequests', { status: this.data.filter, all: true }, { silent: true });
      const requests = list.map(r => ({
        ...r,
        performerLabel: PERFORMER_LABEL[r.performer] || '未指定',
        timeText: formatTime(r.createdAt),
        processedAtText: r.processedAt ? formatTime(r.processedAt) : ''
      }));
      this.setData({ requests, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  },

  onApprove(e) {
    const { id, item } = e.currentTarget.dataset;
    const that = this;
    const who = PERFORMER_LABEL[item.performer] || '有人';
    wx.showModal({
      title: '确认通过',
      content: who + ' 申请「' + item.taskName + '」+ ' + item.integral + ' 积分？',
      success: async (r) => {
        if (!r.confirm) return;
        try {
          const res = await call('approveTaskRequest', { id }, { loadingText: '处理中...' });
          wx.showToast({ title: '已通过 +' + item.integral, icon: 'success' });
          const u = getApp().globalData.userInfo;
          if (u && u._id === item.userId) {
            u.integral = res.balanceAfter;
            getApp().setLogin(u);
          }
          that.load();
        } catch (e) {}
      }
    });
  },

  onReject(e) {
    const { id, item } = e.currentTarget.dataset;
    const that = this;
    const who = PERFORMER_LABEL[item.performer] || '该申请';
    wx.showModal({
      title: '确认驳回',
      content: '驳回 ' + who + ' 的「' + item.taskName + '」申请？',
      success: async (r) => {
        if (!r.confirm) return;
        try {
          await call('rejectTaskRequest', { id }, { loadingText: '处理中...' });
          wx.showToast({ title: '已驳回', icon: 'none' });
          that.load();
        } catch (e) {}
      }
    });
  }
});
