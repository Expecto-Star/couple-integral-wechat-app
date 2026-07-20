// pages/menu/menu.js
const { call } = require('../../utils/api.js');
const { requireUser, confirm } = require('../../utils/util.js');
const app = getApp();
const DISH_EMOJI = {'豆浆油条':'🥛','皮蛋瘦肉粥':'🍲','三明治':'🥪','红烧肉':'🥘','番茄炒蛋':'🍳','宫保鸡丁':'🥜','鱼香肉丝':'🐟','提拉米苏':'🍰','芒果班戟':'🥞','珍珠奶茶':'🧋','鲜榨果汁':'🥤','麻辣烫':'🌶️','烧烤':'🍢','盖饭':'🍱','蛋糕':'🎂','咖啡':'☕'};
const COLORS = ['linear-gradient(135deg,#FFE4D6,#FFD6E2)','linear-gradient(135deg,#D8F0FF,#E8F8EB)','linear-gradient(135deg,#FFF7CC,#FFE4D6)','linear-gradient(135deg,#FFD6E2,#FFE9D6)','linear-gradient(135deg,#E8F8EB,#D8F0FF)','linear-gradient(135deg,#FFE9D6,#FFF7CC)'];
Page({
  data: { userInfo: null, integral: 0, isAdmin: false, categories: [], activeCat: '', allDishes: [], filteredDishes: [], loading: true, confettiShow: false, confettiList: [] },
  onShow() {
    if (!app.globalData.isLogin) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => wx.switchTab({ url: '/pages/profile/profile' }), 600);
      return;
    }
    const u = app.globalData.userInfo;
    this.setData({
      userInfo: u,
      integral: (u && u.integral) || 0,
      isAdmin: u && u.role === 'admin'
    });
    this.loadAll();
  },
  async loadAll() {
    try {
      const [cats, dishes] = await Promise.all([
        call('getCategories', {}, { silent: true }),
        call('getDishes', {}, { silent: true })
      ]);
      const decorated = (dishes || []).map((d, i) => {
        let emoji = '🍜';
        for (const k in DISH_EMOJI) if (d.name.includes(k)) { emoji = DISH_EMOJI[k]; break; }
        return { ...d, emoji, color: COLORS[i % COLORS.length] };
      });
      this.setData({ categories: cats || [], allDishes: decorated, activeCat: '', loading: false }, () => this.applyFilter());
    } catch (e) { this.setData({ loading: false }); }
  },
  selectCategory(e) { this.setData({ activeCat: e.currentTarget.dataset.id || '' }, () => this.applyFilter()); },
  applyFilter() {
    const { activeCat, allDishes } = this.data;
    const list = activeCat ? allDishes.filter(d => d.categoryId === activeCat) : allDishes;
    this.setData({ filteredDishes: list });
  },
  async onDirectRedeem(e) {
    if (!requireUser()) return;
    const { dishid, stock } = e.currentTarget.dataset;
    if (parseInt(stock) <= 0) { wx.showToast({ title: '已抢光', icon: 'none' }); return; }
    const dish = this.data.allDishes.find(d => d._id === dishid);
    if (!dish) return;
    const ok = await confirm(`用 ${dish.integral} 积分兑换「${dish.name}」？`);
    if (!ok) return;
    try {
      const res = await call('orderDish', { dishId: dishid }, { loadingText: '兑换中...' });
      app.globalData.userInfo.integral = res.balanceAfter;
      app.setLogin(app.globalData.userInfo);
      wx.showToast({ title: '兑换成功！', icon: 'success' });
      this.showConfetti();
      this.loadAll();
    } catch (e) {}
  },
  onDishTap(e) {
    wx.navigateTo({ url: '/pages/dish-detail/dish-detail?id=' + e.currentTarget.dataset.id });
  },
  showConfetti() {
    const emojis = ['🎉','✨','💖','⭐','🌸','🎊','💕','🪙'];
    const list = [];
    for (let i = 0; i < 18; i++) list.push({ x: Math.floor(Math.random() * 600), delay: Math.floor(Math.random() * 300), emoji: emojis[Math.floor(Math.random() * emojis.length)] });
    this.setData({ confettiShow: true, confettiList: list });
    setTimeout(() => this.setData({ confettiShow: false }), 1800);
  }
});
