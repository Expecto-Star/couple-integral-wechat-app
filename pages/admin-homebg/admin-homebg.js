// pages/admin-homebg/admin-homebg.js
const { call, compressImage } = require('../../utils/api.js');
const { requireAdmin } = require('../../utils/util.js');

Page({
  data: { currentBg: '' },
  onShow() { if (!requireAdmin()) { wx.navigateBack(); return; } this.load(); },

  async load() {
    try {
      const bg = await call('getHomeBg', {}, { silent: true });
      this.setData({ currentBg: bg.imgData || '' });
    } catch (e) {}
  },

  onPick() {
    const that = this;
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'],
      success: async (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (!file) return;
        try {
          const imgData = await compressImage(file.tempFilePath, 1200);
          const r = await call('setHomeBg', { imgData }, { loadingText: '上传中...' });
          that.setData({ currentBg: r.imgData });
          wx.showToast({ title: '背景已更新', icon: 'success' });
        } catch (e) { wx.showToast({ title: (e && e.message) || '上传失败，请选更小的图片', icon: 'none', duration: 3000 }); }
      }
    });
  },

  async onClear() {
    const ok = await new Promise(r => wx.showModal({ title: '提示', content: '恢复默认背景？', success: x => r(x.confirm) }));
    if (!ok) return;
    try { await call('clearHomeBg', {}, { loadingText: '恢复中...' }); this.setData({ currentBg: '' }); wx.showToast({ title: '已恢复', icon: 'success' }); } catch (e) {}
  }
});
