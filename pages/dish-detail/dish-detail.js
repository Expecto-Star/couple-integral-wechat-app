const { call } = require('../../utils/api.js');
const { requireUser, confirm } = require('../../utils/util.js');
const app = getApp();

const DISH_EMOJI = {'豆浆油条':'🥛','皮蛋瘦肉粥':'🍲','三明治':'🥪','红烧肉':'🥘','番茄炒蛋':'🍳','宫保鸡丁':'🥜','鱼香肉丝':'🐟','提拉米苏':'🍰','芒果班戟':'🥞','珍珠奶茶':'🧋','鲜榨果汁':'🥤','麻辣烫':'🌶️','烧烤':'🍢','盖饭':'🍱','蛋糕':'🎂','咖啡':'☕'};

Page({
  data: { dish: null, emoji: '🍜', userIntegral: 0, isAdmin: false },

  async onLoad(q) { this.id = q.id; },

  async onShow() {
    if (!this.id) return;
    try {
      const all = await call('getDishes', {}, { silent: true });
      const found = (all || []).find(d => d._id === this.id);
      if (found) {
        let emoji = '🍜';
        for (const k in DISH_EMOJI) {
          if (found.name.includes(k)) { emoji = DISH_EMOJI[k]; break; }
        }
        const isAdmin = app.globalData.userInfo && app.globalData.userInfo.role === 'admin';
        this.setData({
          dish: found,
          emoji,
          userIntegral: (app.globalData.userInfo && app.globalData.userInfo.integral) || 0,
          isAdmin
        });
      }
    } catch (e) {}
  },

  async onRedeem() {
    if (!requireUser()) return;
    const dish = this.data.dish;
    if (!dish || dish.stock <= 0) { wx.showToast({ title: '已抢光', icon: 'none' }); return; }
    const ok = await confirm(`用 ${dish.integral} 积分兑换「${dish.name}」？`);
    if (!ok) return;
    try {
      const res = await call('orderDish', { dishId: dish._id }, { loadingText: '兑换中...' });
      app.globalData.userInfo.integral = res.balanceAfter;
      app.setLogin(app.globalData.userInfo);
      this.setData({ userIntegral: res.balanceAfter });
      wx.showToast({ title: '兑换成功！🎉', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 1000);
    } catch (e) {}
  },

  goMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
  goCart() { wx.navigateTo({ url: '/pages/cart/cart' }); }
});
