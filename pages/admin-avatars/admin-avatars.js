// pages/admin-avatars/admin-avatars.js
const { call, compressImage } = require('../../utils/api.js');
const { requireAdmin } = require('../../utils/util.js');

Page({
  data: { avatars: { girl: '/images/avatar-default.png', boy: '/images/avatar-default.png' } },

  onShow() { if (!requireAdmin()) { wx.navigateBack(); return; } this.load(); },

  async load() {
    try {
      const avs = await call('getAvatars', {}, { silent: true });
      this.setData({ avatars: { girl: avs.girl || '/images/avatar-default.png', boy: avs.boy || '/images/avatar-default.png' } });
    } catch (e) {}
  },

  pickImage(slot) {
    const that = this;
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'],
      success: async (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (!file) return;
        try {
          const imgData = await compressImage(file.tempFilePath, 400);
          const r = await call('setAvatar', { slot, imgData }, { loadingText: '上传中...' });
          that.setData({ avatars: { girl: r.girl, boy: r.boy } });
          wx.showToast({ title: (slot === 'girl' ? '她' : '他') + '的头像已更新', icon: 'success' });
        } catch (e) { wx.showToast({ title: '上传失败', icon: 'none' }); }
      }
    });
  },

  onPickGirl() { this.pickImage('girl'); },
  onPickBoy() { this.pickImage('boy'); },
  onResetGirl() { this.reset('girl'); },
  onResetBoy() { this.reset('boy'); },

  async reset(slot) {
    try {
      const r = await call('resetAvatar', { slot }, { loadingText: '恢复中...' });
      this.setData({ avatars: { girl: r.girl, boy: r.boy } });
      wx.showToast({ title: '已恢复默认', icon: 'success' });
    } catch (e) {}
  }
});
