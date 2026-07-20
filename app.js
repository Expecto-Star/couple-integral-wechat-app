// app.js —— 情侣积分兑换小程序（云开发版）
App({
  globalData: {
    userInfo: null,
    isLogin: false,
    cloudReady: false
  },

  onLaunch() {
    // 初始化云开发
    if (wx.cloud) {
      wx.cloud.init({ env: 'cloud1-d6gsd6dzt918867e2', traceUser: true });
      this.globalData.cloudReady = true;
    }

    const cached = wx.getStorageSync('userInfo');
    if (cached) {
      this.globalData.userInfo = cached;
      this.globalData.isLogin = true;
    } else {
      wx.reLaunch({ url: '/pages/login/login' });
    }
  },

  setLogin(userInfo) {
    this.globalData.userInfo = userInfo;
    this.globalData.isLogin = true;
    wx.setStorageSync('userInfo', userInfo);
  },

  logout() {
    this.globalData.userInfo = null;
    this.globalData.isLogin = false;
    wx.removeStorageSync('userInfo');
  },

  isAdmin() { const u = this.globalData.userInfo; return u && u.role === 'admin'; },
  isUser() { const u = this.globalData.userInfo; return u && u.role === 'user'; }
});
