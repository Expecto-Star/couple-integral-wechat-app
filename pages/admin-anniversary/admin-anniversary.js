// pages/admin-anniversary/admin-anniversary.js
const { call } = require('../../utils/api.js');
const { requireAdmin, daysBetween, formatTime } = require('../../utils/util.js');

Page({
  data: {
    anniversary: { date: '2025-02-27', setBy: 'system', updatedAt: 0 },
    days: 0,
    form: { date: '' },
    saving: false,
    updatedAtText: ''
  },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.load();
  },

  async load() {
    try {
      const ann = await call('getAnniversary', {}, { silent: true });
      const days = daysBetween(ann.date, new Date());
      this.setData({
        anniversary: ann,
        days,
        form: { date: ann.date },
        updatedAtText: ann.updatedAt ? formatTime(ann.updatedAt) : ''
      });
    } catch (e) {}
  },

  onDateChange(e) {
    this.setData({ 'form.date': e.detail.value });
  },

  async onSave() {
    const { date } = this.data.form;
    if (!date) return wx.showToast({ title: '请选择日期', icon: 'none' });
    this.setData({ saving: true });
    try {
      const ann = await call('setAnniversary', { date }, { loadingText: '保存中...' });
      const days = daysBetween(ann.date, new Date());
      this.setData({ anniversary: ann, days, updatedAtText: formatTime(ann.updatedAt) });
      wx.showToast({ title: '纪念日已更新 💖', icon: 'success' });
    } catch (e) {} finally {
      this.setData({ saving: false });
    }
  }
});
