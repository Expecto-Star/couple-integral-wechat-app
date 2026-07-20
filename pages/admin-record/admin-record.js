// admin-record.js
const { call } = require('../../utils/api.js');
const { requireAdmin, formatTime } = require('../../utils/util.js');

const TYPE_LABEL = {
  task: '做任务', order: '兑换', admin: '管理操作', register: '注册', password: '改密'
};

Page({
  data: { type: 'all', records: [], loading: true },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.load();
  },

  setType(e) {
    const v = e.currentTarget.dataset.v;
    this.setData({ type: v, loading: true }, () => this.load());
  },

  async load() {
    try {
      const params = { limit: 200 };
      if (this.data.type !== 'all') params.type = this.data.type;
      const records = await call('getAllRecords', params, { silent: true });
      const list = records.map(r => ({
        ...r,
        timeText: formatTime(r.createdAt),
        typeLabel: TYPE_LABEL[r.type] || r.type
      }));
      this.setData({ records: list, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  }
});
