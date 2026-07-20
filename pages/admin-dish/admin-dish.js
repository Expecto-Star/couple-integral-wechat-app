// admin-dish.js
const { call, compressImage } = require('../../utils/api.js');
const { requireAdmin, confirm } = require('../../utils/util.js');

const EMOJI_POOL = ['🥛','🍲','🥪','🥘','🍳','🍰','🥞','🧋','🥤','🌶️','🍢','🍱','🎂','☕','🍜','🥟','🍕','🍔','🍟','🌮'];

Page({
  data: {
    list: [],
    categories: [],
    categoryIndex: -1,
    loading: true,
    form: {
      dishId: '', name: '', integral: '', stock: '',
      imgPath: '', categoryId: '', categoryName: ''
    },
    editing: false,
    saving: false
  },

  onShow() {
    if (!requireAdmin()) { wx.navigateBack(); return; }
    this.loadAll();
  },

  async loadAll() {
    try {
      const [dishes, categories] = await Promise.all([
        call('getDishes', {}, { silent: true }),
        call('getCategories', {}, { silent: true })
      ]);
      const decorated = (dishes || []).map((d, i) => ({ ...d, emoji: EMOJI_POOL[i % EMOJI_POOL.length] }));
      this.setData({ list: decorated, categories, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  },

  emojiOf(name) {
    let h = 0;
    for (let i = 0; i < (name || '').length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
    return EMOJI_POOL[h % EMOJI_POOL.length];
  },

  onCategoryChange(e) {
    const idx = parseInt(e.detail.value, 10);
    const c = this.data.categories[idx];
    if (!c) return;
    this.setData({
      categoryIndex: idx,
      'form.categoryId': c.categoryId,
      'form.categoryName': c.name
    });
  },

  onId(e) { this.setData({ 'form.dishId': e.detail.value }); },
  onName(e) { this.setData({ 'form.name': e.detail.value }); },
  onIntegral(e) { this.setData({ 'form.integral': e.detail.value }); },
  onStock(e) { this.setData({ 'form.stock': e.detail.value }); },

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
    this.setData({
      form: { dishId: '', name: '', integral: '', stock: '', imgPath: '', categoryId: '', categoryName: '' },
      categoryIndex: -1,
      editing: false
    });
  },

  onEdit(e) {
    const item = e.currentTarget.dataset.item;
    const categoryIndex = this.data.categories.findIndex(c => c.categoryId === item.categoryId);
    this.setData({
      form: {
        _id: item._id,
        dishId: item.dishId,
        name: item.name,
        integral: String(item.integral),
        stock: String(item.stock),
        imgPath: item.imgPath || '',
        categoryId: item.categoryId,
        categoryName: item.categoryName
      },
      categoryIndex,
      editing: true
    });
  },

  async onSave() {
    const { form, categories } = this.data;
    const integral = parseInt(form.integral, 10);
    const stock = parseInt(form.stock, 10);
    if (!form.dishId || !form.name || !integral || integral <= 0 || isNaN(stock) || stock < 0 || !form.categoryId) {
      wx.showToast({ title: '请填写完整', icon: 'none' });
      return;
    }
    this.setData({ saving: true });
    try {
      await call('upsertDish', {
        _id: form._id,
        dishId: form.dishId,
        name: form.name,
        integral,
        stock,
        imgPath: form.imgPath,
        categoryId: form.categoryId,
        categoryName: form.categoryName
      }, { loadingText: '保存中...' });
      wx.showToast({ title: '保存成功', icon: 'success' });
      this.onReset();
      this.loadAll();
    } catch (e) {} finally {
      this.setData({ saving: false });
    }
  },

  async onDelete(e) {
    const id = e.currentTarget.dataset.id;
    const ok = await confirm('确认删除该菜品？');
    if (!ok) return;
    try {
      await call('deleteDish', { id }, { loadingText: '删除中...' });
      wx.showToast({ title: '已删除', icon: 'success' });
      this.loadAll();
    } catch (e) {}
  }
});
