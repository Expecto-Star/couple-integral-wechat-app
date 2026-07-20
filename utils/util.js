// utils/util.js —— 情侣积分兑换小程序工具函数
function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const p = n => (n < 10 ? '0' + n : n);
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}
function formatDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const p = n => (n < 10 ? '0' + n : n);
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function formatDayOnly(dateStr) {
  if (!dateStr) return '';
  return dateStr.slice(5).replace('-', '月') + '日';
}
function requireLogin() {
  const a = getApp();
  if (!a.globalData.isLogin) {
    wx.showToast({ title: '请先登录', icon: 'none' });
    setTimeout(() => wx.navigateTo({ url: '/pages/login/login' }), 600);
    return false;
  }
  return true;
}
function requireUser() {
  const a = getApp();
  if (!a.globalData.isLogin) {
    wx.showToast({ title: '请先登录', icon: 'none' });
    setTimeout(() => wx.navigateTo({ url: '/pages/login/login' }), 600);
    return false;
  }
  if (a.globalData.userInfo && a.globalData.userInfo.role === 'admin') {
    wx.showToast({ title: '管理员不能做任务/兑换，请切换到个人账号', icon: 'none' });
    return false;
  }
  return true;
}
function requireAdmin() {
  const a = getApp();
  if (!a.globalData.isLogin) {
    wx.showToast({ title: '请先登录', icon: 'none' });
    setTimeout(() => wx.navigateTo({ url: '/pages/login/login' }), 600);
    return false;
  }
  if (!a.globalData.userInfo || a.globalData.userInfo.role !== 'admin') {
    wx.showToast({ title: '仅管理员可操作', icon: 'none' });
    return false;
  }
  return true;
}
function confirm(c, t) {
  return new Promise(function (r) {
    wx.showModal({ title: t || '提示', content: c, success: function (x) { r(x.confirm); } });
  });
}
function daysBetween(a, b) {
  const ad = a instanceof Date ? a : new Date(a);
  const bd = b instanceof Date ? b : new Date(b);
  if (isNaN(ad) || isNaN(bd)) return 0;
  const MS = 24 * 60 * 60 * 1000;
  const ad0 = Date.UTC(ad.getFullYear(), ad.getMonth(), ad.getDate());
  const bd0 = Date.UTC(bd.getFullYear(), bd.getMonth(), bd.getDate());
  return Math.max(0, Math.floor((bd0 - ad0) / MS));
}

module.exports = { formatTime, formatDate, formatDayOnly, requireLogin, requireUser, requireAdmin, confirm, daysBetween };
