const { call } = require('../../utils/api.js');
const { requireLogin, formatTime } = require('../../utils/util.js');
Page({
  data: { orders: [], loading: true },
  onShow() {
    if (!requireLogin()) return;
    this.load();
  },
  async load() {
    try {
      const records = await call('getRecords', { type: 'order', limit: 100 }, { silent: true });
      const list = (records || []).filter(r => r.dishName || r.summary).map(r => ({ ...r, timeText: formatTime(r.createdAt) }));
      this.setData({ orders: list, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  }
});