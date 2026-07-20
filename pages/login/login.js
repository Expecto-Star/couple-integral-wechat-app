// pages/login/login.js —— 邀请码账号体系登录页
const { registerAdmin, loginAdmin, regByInvite, loginUser } = require('../../utils/auth.js');
const app = getApp();

Page({
  data: {
    step: 'identity',    // 'identity' | 'admin' | 'user'
    // admin form
    adminTab: 'login',   // 'login' | 'register'
    adminUser: '',
    adminPwd: '',
    adminActCode: '',
    adminSubmitting: false,
    // admin result
    showInvite: false,
    inviteCode: '',
    // user form (boy/girl)
    userGender: '',      // 'boy' | 'girl'
    userTab: 'register', // 'register' | 'login'
    userInvite: '',
    userUser: '',
    userPwd: '',
    userSubmitting: false
  },

  // 身份选择
  pickAdmin() { this.setData({ step: 'admin', adminTab: 'login' }); },
  pickBoy() { this.setData({ step: 'user', userGender: 'boy', userTab: 'register' }); },
  pickGirl() { this.setData({ step: 'user', userGender: 'girl', userTab: 'register' }); },
  backToIdentity() {
    this.setData({ step: 'identity', showInvite: false, inviteCode: '' });
  },

  // Admin tab switch
  switchAdminTab(e) {
    this.setData({ adminTab: e.currentTarget.dataset.tab });
  },

  // Admin form inputs
  onAdminUser(e) { this.setData({ adminUser: e.detail.value }); },
  onAdminPwd(e) { this.setData({ adminPwd: e.detail.value }); },
  onAdminActCode(e) { this.setData({ adminActCode: e.detail.value.toUpperCase() }); },

  // Admin login
  async onAdminLogin() {
    const u = this.data.adminUser.trim();
    const p = this.data.adminPwd;
    if (!u) return wx.showToast({ title: '请输入账号', icon: 'none' });
    if (!p) return wx.showToast({ title: '请输入密码', icon: 'none' });
    this.setData({ adminSubmitting: true });
    try {
      const data = await loginAdmin(u, p);
      app.setLogin(data);
      this.setData({ showInvite: true, inviteCode: data.inviteCode || '' });
      wx.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 800);
    } catch (e) {} finally {
      this.setData({ adminSubmitting: false });
    }
  },

  // Admin register
  async onAdminReg() {
    const u = this.data.adminUser.trim();
    const p = this.data.adminPwd;
    const act = this.data.adminActCode.trim().toUpperCase();
    if (!u) return wx.showToast({ title: '请输入管理员账号', icon: 'none' });
    if (u.length < 2) return wx.showToast({ title: '账号至少 2 位', icon: 'none' });
    if (!p || p.length < 6) return wx.showToast({ title: '密码至少 6 位', icon: 'none' });
    if (!act) return wx.showToast({ title: '请输入激活码', icon: 'none' });
    this.setData({ adminSubmitting: true });
    try {
      const data = await registerAdmin(u, p, act);
      app.setLogin(data);
      this.setData({ showInvite: true, inviteCode: data.inviteCode || '' });
      wx.showToast({ title: '注册成功！🎉', icon: 'success' });
      setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 1000);
    } catch (e) {} finally {
      this.setData({ adminSubmitting: false });
    }
  },

  // User tab switch
  switchUserTab(e) {
    this.setData({ userTab: e.currentTarget.dataset.tab });
  },

  // User form inputs
  onUserInvite(e) { this.setData({ userInvite: e.detail.value.toUpperCase() }); },
  onUserUser(e) { this.setData({ userUser: e.detail.value }); },
  onUserPwd(e) { this.setData({ userPwd: e.detail.value }); },

  // User register (by invite)
  async onUserReg() {
    const invite = this.data.userInvite.trim().toUpperCase();
    const username = this.data.userUser.trim();
    const pwd = this.data.userPwd;
    const gender = this.data.userGender;
    if (!invite) return wx.showToast({ title: '请输入邀请码', icon: 'none' });
    if (invite.length !== 6) return wx.showToast({ title: '邀请码为 6 位', icon: 'none' });
    if (!username) return wx.showToast({ title: '请输入账号', icon: 'none' });
    if (username.length < 2) return wx.showToast({ title: '账号至少 2 位', icon: 'none' });
    if (!pwd || pwd.length < 6) return wx.showToast({ title: '密码至少 6 位', icon: 'none' });
    this.setData({ userSubmitting: true });
    try {
      await regByInvite(username, pwd, gender, invite);
      wx.showToast({ title: '注册成功！欢迎 💕', icon: 'success' });
      setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 800);
    } catch (e) {} finally {
      this.setData({ userSubmitting: false });
    }
  },

  // 隐藏入口：长按 💕 进入激活码管理
  onHeartLongPress() {
    wx.navigateTo({ url: '/pages/admin-gencode/admin-gencode' });
  },

  // User login
  async onUserLogin() {
    const username = this.data.userUser.trim();
    const pwd = this.data.userPwd;
    if (!username) return wx.showToast({ title: '请输入账号', icon: 'none' });
    if (!pwd) return wx.showToast({ title: '请输入密码', icon: 'none' });
    this.setData({ userSubmitting: true });
    try {
      const data = await loginUser(username, pwd);
      app.setLogin(data);
      wx.showToast({ title: '欢迎回来 💕', icon: 'success' });
      setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 600);
    } catch (e) {} finally {
      this.setData({ userSubmitting: false });
    }
  }
});
