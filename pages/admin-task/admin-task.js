// admin-task.js
const { call, compressImage } = require('../../utils/api.js');
const { requireAdmin, confirm } = require('../../utils/util.js');

const TASK_ICONS = {'做饭':'🍳','洗碗':'🧽','拖地':'🧹','倒垃圾':'🗑️','打扫':'🧼','整理房间':'👔','取快递':'📦','买菜':'🥬','叠衣服':'👕','擦窗户':'🪟','洗衣服':'🧺'};

Page({
  data: {
    list: [],
    loading: true,
    form: { taskId: '', name: '', integral: '', imgPath: '' },
    editing: false,
    saving: false
  },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.loadList();
  },

  async loadList() {
    try {
      const list = await call('getTasks', {}, { silent: true });
      const decorated = (list || []).map(t => ({ ...t, icon: TASK_ICONS[t.name] || '🎯' }));
      this.setData({ list: decorated, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  },

  onId(e) { this.setData({ 'form.taskId': e.detail.value }); },
  onName(e) { this.setData({ 'form.name': e.detail.value }); },
  onIntegral(e) { this.setData({ 'form.integral': e.detail.value }); },

  onPickImg() {
    const that = this;
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'],
      success: async (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (!file) return;
        try {
          const imgData = await compressImage(file.tempFilePath);
          that.setData({ 'form.imgPath': imgData });
        } catch (e) { wx.showToast({ title: '上传失败', icon: 'none' }); }
      }
    });
  },

  onClearImg() { this.setData({ 'form.imgPath': '' }); },

  onReset() {
    this.setData({ form: { taskId: '', name: '', integral: '', imgPath: '' }, editing: false });
  },

  onEdit(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({
      form: { taskId: item.taskId, name: item.name, integral: String(item.integral), imgPath: item.imgPath || '' },
      editing: true
    });
  },

  async onSave() {
    const { form } = this.data;
    const integral = parseInt(form.integral, 10);
    if (!form.taskId || !form.name || !integral || integral <= 0) {
      wx.showToast({ title: '请填写完整，积分需 > 0', icon: 'none' });
      return;
    }
    this.setData({ saving: true });
    try {
      await call('upsertTask', {
        taskId: form.taskId, name: form.name, integral, imgPath: form.imgPath || ''
      }, { loadingText: '保存中...' });
      wx.showToast({ title: '保存成功', icon: 'success' });
      this.onReset();
      this.loadList();
    } catch (e) {} finally {
      this.setData({ saving: false });
    }
  },

  async onDelete(e) {
    const id = e.currentTarget.dataset.id;
    const ok = await confirm('确认删除该任务？');
    if (!ok) return;
    try {
      await call('deleteTask', { id }, { loadingText: '删除中...' });
      wx.showToast({ title: '已删除', icon: 'success' });
      this.loadList();
    } catch (e) {}
  }
});
