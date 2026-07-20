// admin-category.js
const { call } = require('../../utils/api.js');
const { requireAdmin, confirm } = require('../../utils/util.js');

Page({
  data: {
    list: [],
    loading: true,
    form: { categoryId: '', name: '' },
    editing: false,
    saving: false
  },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.loadList();
  },

  async loadList() {
    try {
      const list = await call('getCategories', {}, { silent: true });
      this.setData({ list, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  },

  onId(e) { this.setData({ 'form.categoryId': e.detail.value }); },
  onName(e) { this.setData({ 'form.name': e.detail.value }); },

  onReset() { this.setData({ form: { categoryId: '', name: '' }, editing: false }); },

  onEdit(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({ form: { categoryId: item.categoryId, name: item.name }, editing: true });
  },

  async onSave() {
    const { form } = this.data;
    if (!form.categoryId || !form.name) {
      wx.showToast({ title: '请填写完整', icon: 'none' });
      return;
    }
    this.setData({ saving: true });
    try {
      await call('upsertCategory', form, { loadingText: '保存中...' });
      wx.showToast({ title: '保存成功', icon: 'success' });
      this.onReset();
      this.loadList();
    } catch (e) {} finally {
      this.setData({ saving: false });
    }
  },

  async onDelete(e) {
    const id = e.currentTarget.dataset.id;
    const ok = await confirm('确认删除该菜系？关联的菜品也会被删除哦！');
    if (!ok) return;
    try {
      await call('deleteCategory', { id }, { loadingText: '删除中...' });
      wx.showToast({ title: '已删除', icon: 'success' });
      this.loadList();
    } catch (e) {}
  }
});
