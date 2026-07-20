// utils/auth.js
const { call } = require('./api');

// 管理员注册
async function registerAdmin(username, password, activationCode) {
  const data = await call('registerAdmin', { username, password, activationCode }, { loadingText: '注册中...' });
  getApp().setLogin(data);
  return data;
}

// 管理员登录
async function loginAdmin(username, password) {
  const data = await call('loginAdmin', { username, password }, { loadingText: '登录中...' });
  getApp().setLogin(data);
  return data;
}

// 通过邀请码注册男/女账号
async function regByInvite(username, password, gender, inviteCode) {
  const data = await call('regByInvite', { username, password, gender, inviteCode }, { loadingText: '注册中...' });
  getApp().setLogin(data);
  return data;
}

// 普通用户登录
async function loginUser(username, password) {
  const data = await call('loginUser', { username, password }, { loadingText: '登录中...' });
  getApp().setLogin(data);
  return data;
}

function logout() {
  getApp().logout();
}

module.exports = { registerAdmin, loginAdmin, regByInvite, loginUser, logout };
