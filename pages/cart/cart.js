// pages/cart/cart.js
const { call } = require('../../utils/api.js');
const { requireUser, confirm } = require('../../utils/util.js');
const app = getApp();

const DISH_EMOJI = {'豆浆油条':'🥛','皮蛋瘦肉粥':'🍲','三明治':'🥪','红烧肉':'🥘','番茄炒蛋':'🍳','宫保鸡丁':'🥜','鱼香肉丝':'🐟','提拉米苏':'🍰','芒果班戟':'🥞','珍珠奶茶':'🧋','鲜榨果汁':'🥤','麻辣烫':'🌶️','烧烤':'🍢','盖饭':'🍱','蛋糕':'🎂','咖啡':'☕'};

Page({
  data: {
    userInfo: null,
    items: [],
    totalIntegral: 0,
    totalCount: 0,
    loading: true,
    empty: false
  },

  onShow() {
    if (!requireUser()) return;
    this.setData({ userInfo: app.globalData.userInfo });
    this.loadCart();
  },

  async loadCart() {
    this.setData({ loading: true });
    try {
      const res = await call('getCart', {}, { silent: true });
      const items = (res.items || []).map(item => {
        let emoji = '🍜';
        for (const k in DISH_EMOJI) {
          if (item.dish.name.includes(k)) { emoji = DISH_EMOJI[k]; break; }
        }
        return { ...item, emoji };
      });
      this.setData({
        items,
        totalIntegral: res.totalIntegral,
        totalCount: res.totalCount,
        empty: items.length === 0,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  async onMinus(e) {
    const { dishid, count } = e.currentTarget.dataset;
    if (count <= 1) {
      const ok = await confirm('移除这件商品？');
      if (!ok) return;
      try {
        await call('removeFromCart', { dishId: dishid }, { silent: true });
        this.loadCart();
      } catch (e) {}
      return;
    }
    try {
      await call('updateCartItem', { dishId: dishid, count: count - 1 }, { silent: true });
      this.loadCart();
    } catch (e) {}
  },

  async onPlus(e) {
    const { dishid, count, stock } = e.currentTarget.dataset;
    if (count >= stock) {
      wx.showToast({ title: '库存不够啦', icon: 'none' });
      return;
    }
    try {
      await call('updateCartItem', { dishId: dishid, count: count + 1 }, { silent: true });
      this.loadCart();
    } catch (e) {}
  },

  async onRemove(e) {
    const { dishid, name } = e.currentTarget.dataset;
    const ok = await confirm(`移除「${name}」？`);
    if (!ok) return;
    try {
      await call('removeFromCart', { dishId: dishid }, { silent: true });
      wx.showToast({ title: '已移除', icon: 'success' });
      this.loadCart();
    } catch (e) {}
  },

  async onClear() {
    if (this.data.items.length === 0) return;
    const ok = await confirm('清空购物车？');
    if (!ok) return;
    try {
      await call('clearCart', {}, { silent: true });
      wx.showToast({ title: '已清空', icon: 'success' });
      this.loadCart();
    } catch (e) {}
  },

  async onCheckout() {
    if (this.data.items.length === 0) {
      wx.showToast({ title: '购物车是空的', icon: 'none' });
      return;
    }
    const userIntegral = (app.globalData.userInfo && app.globalData.userInfo.integral) || 0;
    if (userIntegral < this.data.totalIntegral) {
      wx.showToast({ title: '积分不够啦，去做任务赚积分吧', icon: 'none', duration: 2000 });
      return;
    }
    const ok = await confirm(`确认兑换 ${this.data.totalCount} 件商品，消耗 ${this.data.totalIntegral} 积分？`);
    if (!ok) return;
    try {
      const items = this.data.items.map(item => ({ dishId: item.dishId, count: item.count }));
      const res = await call('checkoutCart', { items }, { loadingText: '兑换中...' });
      app.globalData.userInfo.integral = res.balanceAfter;
      app.setLogin(app.globalData.userInfo);
      await call('clearCart', {}, { silent: true });
      wx.showToast({ title: '兑换成功！🎉', icon: 'success' });
      this.loadCart();
    } catch (e) {}
  },

  goMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
  goEarn() { wx.switchTab({ url: '/pages/earn/earn' }); }
});
