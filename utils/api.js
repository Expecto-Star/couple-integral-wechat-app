// utils/api.js —— 情侣积分兑换小程序（云开发版）
let _db = null;
function db() { if (!_db) _db = wx.cloud.database(); return _db; }
function coll(name) { return db().collection(name); }
const CURRENT_USER_KEY = 'userInfo';

function nowMs() { return Date.now(); }
function ok(data) { return { code: 0, data }; }
function err(code, msg) { return { code, message: msg }; }
function newId(prefix) { return prefix + '_' + Date.now() + '_' + Math.floor(Math.random() * 9999); }

// 压缩图片：先缩尺寸再压质量，确保 base64 < 200KB
// maxSide: 最大边长（像素），头像用 400，背景用 1200
async function compressImage(filePath, maxSide = 800) {
  // 第一步：缩小图片尺寸（保证长边不超过 maxSide）
  let src = filePath;
  try {
    const info = await new Promise((resolve, reject) => {
      wx.getImageInfo({ src: filePath, success: resolve, fail: reject });
    });
    const scale = maxSide / Math.max(info.width, info.height);
    if (scale < 1) {
      const res = await wx.compressImage({
        src: filePath,
        compressedWidth: Math.round(info.width * scale),
        compressHeight: Math.round(info.height * scale),
        quality: 80
      });
      if (res.tempFilePath) src = res.tempFilePath;
    }
  } catch (e) { /* 获取尺寸失败就用原图继续 */ }

  // 第二步：逐步降低质量直到满足大小限制
  for (const quality of [60, 40, 25, 15, 8]) {
    try {
      const res = await wx.compressImage({ src, quality });
      const fs = wx.getFileSystemManager();
      const data = fs.readFileSync(res.tempFilePath, 'base64');
      if (data.length < 190000) return `data:image/jpeg;base64,${data}`;
    } catch (e) {}
  }

  // 兜底
  const fs = wx.getFileSystemManager();
  const raw = fs.readFileSync(filePath, 'base64');
  if (raw.length < 200000) return `data:image/jpeg;base64,${raw}`;
  throw new Error('图片太大，请换一张小一点的试试');
}

async function getAdminId() {
  const u = currentUser();
  if (!u) return null;
  if (u.role === 'admin') return u._id;
  if (u.adminId) return u.adminId;
  // 兜底：从云数据库查
  try { const r = await coll('users').doc(u._id).get(); if (r.data && r.data.adminId) { u.adminId = r.data.adminId; saveCurrentUser(u); return r.data.adminId; } } catch(e){}
  return null;
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function currentUser() {
  return wx.getStorageSync(CURRENT_USER_KEY) || null;
}
function saveCurrentUser(u) {
  wx.setStorageSync(CURRENT_USER_KEY, u);
}

function requireLogin() {
  if (!currentUser()) return err(401, '请先登录');
  return null;
}
function requireAdmin() {
  const u = currentUser();
  if (!u) return err(401, '请先登录');
  if (u.role !== 'admin') return err(403, '仅管理员可操作');
  return null;
}
function requireUserRole() {
  const u = currentUser();
  if (!u) return err(401, '请先登录');
  if (u.role === 'admin') return err(403, '管理员不能做任务/兑换，请切换到个人账号');
  return null;
}

function buildUserPublic(u) {
  return {
    _id: u._id, username: u.username, role: u.role || 'user',
    gender: u.gender || null, integral: u.integral || 0, avatar: u.avatar || '',
    adminId: u.adminId || null, partnerId: u.partnerId || null,
    partnerName: u.partnerName || null, isAdmin: u.role === 'admin'
  };
}

// ========== 种子数据 ==========
const SEED_CATEGORIES = [
  { categoryId: 'C01', name: '早餐' }, { categoryId: 'C02', name: '正餐' },
  { categoryId: 'C03', name: '甜品' }, { categoryId: 'C04', name: '饮料' }, { categoryId: 'C05', name: '夜宵' }
];
const SEED_TASKS = [
  { taskId: 'T01', name: '做饭', integral: 30 }, { taskId: 'T02', name: '洗碗', integral: 15 },
  { taskId: 'T03', name: '拖地', integral: 20 }, { taskId: 'T04', name: '倒垃圾', integral: 10 },
  { taskId: 'T05', name: '取快递', integral: 10 }, { taskId: 'T06', name: '整理房间', integral: 25 },
  { taskId: 'T07', name: '叠衣服', integral: 12 }, { taskId: 'T08', name: '擦窗户', integral: 20 }
];
const SEED_DISHES = [
  { dishId: 'D01', name: '豆浆油条套餐', integral: 15, stock: 10, imgPath: '', categoryId: 'C01' },
  { dishId: 'D02', name: '皮蛋瘦肉粥', integral: 18, stock: 8, imgPath: '', categoryId: 'C01' },
  { dishId: 'D03', name: '三明治', integral: 20, stock: 6, imgPath: '', categoryId: 'C01' },
  { dishId: 'D04', name: '红烧肉盖饭', integral: 35, stock: 10, imgPath: '', categoryId: 'C02' },
  { dishId: 'D05', name: '番茄炒蛋饭', integral: 25, stock: 12, imgPath: '', categoryId: 'C02' },
  { dishId: 'D06', name: '宫保鸡丁', integral: 32, stock: 8, imgPath: '', categoryId: 'C02' },
  { dishId: 'D07', name: '鱼香肉丝', integral: 30, stock: 8, imgPath: '', categoryId: 'C02' },
  { dishId: 'D08', name: '提拉米苏', integral: 28, stock: 6, imgPath: '', categoryId: 'C03' },
  { dishId: 'D09', name: '芒果班戟', integral: 25, stock: 6, imgPath: '', categoryId: 'C03' },
  { dishId: 'D10', name: '珍珠奶茶', integral: 22, stock: 15, imgPath: '', categoryId: 'C04' },
  { dishId: 'D11', name: '鲜榨果汁', integral: 28, stock: 10, imgPath: '', categoryId: 'C04' },
  { dishId: 'D12', name: '麻辣烫', integral: 35, stock: 10, imgPath: '', categoryId: 'C05' },
  { dishId: 'D13', name: '烧烤拼盘', integral: 45, stock: 6, imgPath: '', categoryId: 'C05' }
];

async function ensureSeed(adminId) {
  if (!adminId) return;
  try {
    const r = await coll('categories').where({ adminId }).count();
    if (r.total === 0) {
      for (const c of SEED_CATEGORIES) await coll('categories').add({ data: { ...c, adminId } });
      for (const t of SEED_TASKS) await coll('tasks').add({ data: { ...t, adminId } });
      for (const d of SEED_DISHES) await coll('dishes').add({ data: { ...d, adminId } });
      await coll('config').add({ data: { key: 'anniversary', adminId, date: '2025-02-27', setBy: 'system', updatedAt: nowMs() } });
      await coll('config').add({ data: { key: 'home_bg', adminId, imgData: '', updatedAt: nowMs() } });
      await coll('config').add({ data: { key: 'avatars', adminId, boy: '/images/avatar-default.png', girl: '/images/avatar-default.png', updatedAt: nowMs() } });
    }
  } catch (e) {}
}

// ========== mockHandlers（云数据库版）==========
const mockHandlers = {

  // ===== 管理员 =====
  async registerAdmin(e) {
    const username = (e.username || '').trim();
    if (!username || username.length < 2) return err(400, '账号至少 2 位');
    if (!e.password || e.password.length < 6) return err(400, '密码至少 6 位');
    // 激活码校验
    const activationCode = (e.activationCode || '').trim().toUpperCase();
    if (!activationCode) return err(400, '请输入激活码');
    const acr = await coll('activation_codes').where({ code: activationCode }).get();
    if (acr.data.length === 0) return err(400, '激活码无效');
    const ac = acr.data[0];
    if (ac.used) return err(400, '该激活码已被使用');
    await coll('activation_codes').doc(ac._id).update({ data: { used: true, usedBy: username, usedAt: nowMs() } });
    // 原有注册逻辑
    const r = await coll('admins').where({ username }).get();
    if (r.data.length > 0) return err(400, '管理员账号已存在');
    const code = generateInviteCode();
    const admin = { username, password: e.password, inviteCode: code, boyUserId: null, girlUserId: null, createdAt: nowMs() };
    const res = await coll('admins').add({ data: admin });
    await ensureSeed(res._id);
    const data = { _id: res._id, username, role: 'admin', inviteCode: code, avatar: '' };
    saveCurrentUser(data);
    return ok(data);
  },

  async loginAdmin(e) {
    const r = await coll('admins').where({ username: (e.username || '').trim() }).get();
    if (r.data.length === 0) return err(401, '管理员账号不存在');
    const a = r.data[0];
    if (a.password !== e.password) return err(401, '密码错误');
    await ensureSeed(a._id);
    const data = { _id: a._id, username: a.username, role: 'admin', inviteCode: a.inviteCode, boyUserId: a.boyUserId, girlUserId: a.girlUserId, avatar: a.avatar || '' };
    saveCurrentUser(data);
    return ok(data);
  },

  // ===== 用户注册/登录 =====
  async regByInvite(e) {
    const username = (e.username || '').trim();
    if (!username || username.length < 2) return err(400, '账号至少 2 位');
    if (!e.password || e.password.length < 6) return err(400, '密码至少 6 位');
    const gender = e.gender;
    if (gender !== 'boy' && gender !== 'girl') return err(400, '请选择性别');
    const inviteCode = (e.inviteCode || '').trim().toUpperCase();
    if (!inviteCode) return err(400, '请输入邀请码');

    const ar = await coll('admins').where({ inviteCode }).get();
    if (ar.data.length === 0) return err(400, '邀请码无效');
    const admin = ar.data[0];

    if (gender === 'boy' && admin.boyUserId) return err(400, '该邀请码已有男生绑定');
    if (gender === 'girl' && admin.girlUserId) return err(400, '该邀请码已有女生绑定');

    const ur = await coll('users').where({ username }).get();
    if (ur.data.length > 0) return err(400, '账号已存在');

    const newUser = { username, password: e.password, role: 'user', gender, integral: 0, avatar: '', adminId: admin._id, partnerId: null, partnerName: null, createdAt: nowMs() };
    const res = await coll('users').add({ data: newUser });

    const updField = gender === 'boy' ? 'boyUserId' : 'girlUserId';
    const otherField = gender === 'boy' ? 'girlUserId' : 'boyUserId';
    try {
      await coll('admins').doc(admin._id).update({ data: { [updField]: res._id } });
    } catch(e) {
      return err(500, '绑定管理员失败，请检查云数据库 admins 集合权限是否为"所有用户可读写"');
    }
    // 等云数据库写入生效后尝试互绑（最多重试5次）
    for (let i = 0; i < 5; i++) {
      await new Promise(r => setTimeout(r, 600));
      const adm = (await coll('admins').doc(admin._id).get()).data;
      if (adm[otherField]) {
        const otherId = adm[otherField];
        const otherR = await coll('users').doc(otherId).get();
        if (otherR.data) {
          await coll('users').doc(res._id).update({ data: { partnerId: otherId, partnerName: otherR.data.username } });
          await coll('users').doc(otherId).update({ data: { partnerId: res._id, partnerName: username } });
          newUser.partnerId = otherId;
          newUser.partnerName = otherR.data.username;
        }
        break;
      }
    }

    const data = buildUserPublic({ _id: res._id, ...newUser });
    saveCurrentUser(data);
    return ok(data);
  },

  async loginUser(e) {
    const r = await coll('users').where({ username: (e.username || '').trim() }).get();
    if (r.data.length === 0) return err(401, '账号不存在');
    const u = r.data[0];
    await ensureSeed(u.adminId);
    if (u.password !== e.password) return err(401, '密码错误');
    if (u.partnerId) {
      const pr = await coll('users').doc(u.partnerId).get();
      if (pr.data) u.partnerName = pr.data.username;
    }
    const data = buildUserPublic(u);
    saveCurrentUser(data);
    return ok(data);
  },

  // ===== 用户信息 =====
  async getUserInfo() {
    const u = currentUser();
    if (!u) return err(401, '未登录');
    if (u.role === 'admin') {
      const r = await coll('admins').doc(u._id).get();
      return ok({ ...r.data, role: 'admin', isAdmin: true });
    }
    const r = await coll('users').doc(u._id).get();
    if (r.data.partnerId) {
      const pr = await coll('users').doc(r.data.partnerId).get();
      if (pr.data) r.data.partnerName = pr.data.username;
    }
    return ok(buildUserPublic(r.data));
  },

  async getPairStatus() {
    const u = currentUser();
    if (!u) return err(401, '未登录');
    if (u.role === 'admin') {
      const r = await coll('admins').doc(u._id).get();
      const admin = r.data;
      if (!admin) return err(404, '管理员不存在');
      let boyName = null, girlName = null;
      try {
        if (admin.boyUserId) { const br = await coll('users').doc(admin.boyUserId).get(); if (br.data) boyName = br.data.username; }
        if (admin.girlUserId) { const gr = await coll('users').doc(admin.girlUserId).get(); if (gr.data) girlName = gr.data.username; }
      } catch (e) {}
      return ok({ isComplete: !!(admin.boyUserId && admin.girlUserId), hasBoy: !!admin.boyUserId, hasGirl: !!admin.girlUserId, boyName, girlName, inviteCode: admin.inviteCode });
    }
    const r = await coll('users').doc(u._id).get();
    const me = r.data;
    let partnerName = me.partnerName || null;
    if (me.partnerId) {
      try { const pr = await coll('users').doc(me.partnerId).get(); if (pr.data) partnerName = pr.data.username; } catch (e) {}
    }
    return ok({ isComplete: !!me.partnerId, partnerName, myGender: me.gender });
  },

  async regenerateInviteCode() {
    const gate = requireAdmin(); if (gate) return gate;
    const code = generateInviteCode();
    await coll('admins').doc(currentUser()._id).update({ data: { inviteCode: code } });
    const u = currentUser(); u.inviteCode = code; saveCurrentUser(u);
    return ok({ inviteCode: code });
  },

  // ===== 密码 / 头像 =====
  async changePassword(e) {
    const u = currentUser();
    if (!u) return err(401, '未登录');
    if (!e.newPassword || e.newPassword.length < 6) return err(400, '新密码至少 6 位');
    if (u.role === 'admin') {
      const r = await coll('admins').doc(u._id).get();
      if (r.data.password !== e.oldPassword) return err(401, '原密码错误');
      await coll('admins').doc(u._id).update({ data: { password: e.newPassword } });
    } else {
      const r = await coll('users').doc(u._id).get();
      if (r.data.password !== e.oldPassword) return err(401, '原密码错误');
      await coll('users').doc(u._id).update({ data: { password: e.newPassword } });
    }
    return ok({ ok: true });
  },

  async updateAvatar(e) {
    const u = currentUser();
    if (!u) return err(401, '未登录');
    if (u.role === 'admin') {
      await coll('admins').doc(u._id).update({ data: { avatar: e.avatar || '' } });
    } else {
      await coll('users').doc(u._id).update({ data: { avatar: e.avatar || '' } });
    }
    u.avatar = e.avatar || ''; saveCurrentUser(u);
    return ok({ ok: true, avatar: u.avatar });
  },

  // ===== 纪念日 / 背景 / 情侣头像（config 集合）=====
  async _getConfig(key, fallback) {
    const aid = await getAdminId();
    if (!aid) return fallback || null;
    // 只查当前管理员的
    let r = await coll('config').where({ key, adminId: aid }).get();
    if (r.data.length > 0) return r.data[0];
    // 没有就创建默认值（确保后续读写都是同一个文档）
    if (fallback) {
      await coll('config').add({ data: { key, adminId: aid, ...fallback } });
      return fallback;
    }
    return null;
  },
  async getAnniversary() {
    const r = await mockHandlers._getConfig('anniversary', { date: '2025-02-27', setBy: 'system', updatedAt: nowMs() });
    return ok(r);
  },
  async setAnniversary(e) {
    const gate = requireAdmin(); if (gate) return gate;
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return err(400, '日期格式应为 YYYY-MM-DD');
    const aid = await getAdminId();
    const r = await coll('config').where({ key: 'anniversary', adminId: aid }).get();
    const doc = { date: e.date, setBy: currentUser().username, updatedAt: nowMs() };
    if (r.data.length > 0) await coll('config').doc(r.data[0]._id).update({ data: doc });
    else await coll('config').add({ data: { key: 'anniversary', adminId: aid, ...doc } });
    return ok(doc);
  },

  async getHomeBg() {
    const r = await mockHandlers._getConfig('home_bg', { imgData: '', updatedAt: nowMs() });
    return ok(r);
  },
  async setHomeBg(e) {
    const gate = requireAdmin(); if (gate) return gate;
    if (!e || !e.imgData) return err(400, '请先选择图片');
    const doc = { imgData: e.imgData, updatedAt: nowMs() };
    const aid = await getAdminId();
    const r = await coll('config').where({ key: 'home_bg', adminId: aid }).get();
    if (r.data.length > 0) await coll('config').doc(r.data[0]._id).update({ data: doc });
    else await coll('config').add({ data: { key: 'home_bg', adminId: aid, ...doc } });
    return ok(doc);
  },
  async clearHomeBg() {
    const gate = requireAdmin(); if (gate) return gate;
    const aid = await getAdminId();
    const r = await coll('config').where({ key: 'home_bg', adminId: aid }).get();
    if (r.data.length > 0) await coll('config').doc(r.data[0]._id).update({ data: { imgData: '', updatedAt: nowMs() } });
    return ok({ ok: true });
  },

  async getAvatars() {
    const r = await mockHandlers._getConfig('avatars', { boy: '/images/avatar-default.png', girl: '/images/avatar-default.png' });
    return ok(r);
  },
  async setAvatar(e) {
    const gate = requireAdmin(); if (gate) return gate;
    if (!e || (e.slot !== 'boy' && e.slot !== 'girl')) return err(400, 'slot 必须为 boy 或 girl');
    if (!e.imgData) return err(400, '请选择图片');
    const aid = await getAdminId();
    const r = await coll('config').where({ key: 'avatars', adminId: aid }).get();
    const img = e.imgData;
    if (r.data.length > 0) {
      await coll('config').doc(r.data[0]._id).update({ data: { [e.slot]: img, updatedAt: nowMs() } });
      const fresh = await coll('config').doc(r.data[0]._id).get();
      return ok({ boy: fresh.data.boy, girl: fresh.data.girl });
    } else {
      const cur = { key: 'avatars', adminId: aid, boy: '/images/avatar-default.png', girl: '/images/avatar-default.png', [e.slot]: img, updatedAt: nowMs() };
      await coll('config').add({ data: cur });
      return ok({ boy: cur.boy, girl: cur.girl });
    }
  },
  async resetAvatar(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const defs = { boy: '/images/avatar-default.png', girl: '/images/avatar-default.png' };
    const aid = await getAdminId();
    const r = await coll('config').where({ key: 'avatars', adminId: aid }).get();
    if (r.data.length > 0) {
      if (e && e.slot) {
        await coll('config').doc(r.data[0]._id).update({ data: { [e.slot]: defs[e.slot], updatedAt: nowMs() } });
        const fresh = await coll('config').doc(r.data[0]._id).get();
        return ok({ boy: fresh.data.boy, girl: fresh.data.girl });
      }
      await coll('config').doc(r.data[0]._id).update({ data: { boy: defs.boy, girl: defs.girl, updatedAt: nowMs() } });
    }
    return ok({ ...defs, updatedAt: nowMs() });
  },

  // ===== 菜系 / 任务 / 菜品（管理员管理）=====
  async getCategories() {
    const aid = await getAdminId();
    const cats = await coll('categories').where({ adminId: aid }).get();
    const dishes = await coll('dishes').where({ adminId: aid }).get();
    const counts = {}; dishes.data.forEach(d => { counts[d.categoryId] = (counts[d.categoryId] || 0) + 1; });
    return ok(cats.data.map(c => ({ ...c, dishCount: counts[c.categoryId] || 0 })));
  },
  async upsertCategory(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const aid = await getAdminId();
    const r = await coll('categories').where({ categoryId: e.categoryId, adminId: aid }).get();
    if (r.data.length > 0) await coll('categories').doc(r.data[0]._id).update({ data: { name: e.name } });
    else await coll('categories').add({ data: { categoryId: e.categoryId, name: e.name, adminId: aid } });
    return ok({ ok: true });
  },
  async deleteCategory(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const r = await coll('categories').doc(e.id).get();
    if (r.data) {
      const dishes = await coll('dishes').where({ categoryId: r.data.categoryId, adminId: await getAdminId() }).get();
      for (const d of dishes.data) await coll('dishes').doc(d._id).remove();
    }
    await coll('categories').doc(e.id).remove();
    return ok({ ok: true });
  },

  async getTasks() {
    const aid = await getAdminId();
    const r = await coll('tasks').where({ adminId: aid }).get();
    return ok(r.data);
  },
  async upsertTask(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const aid = await getAdminId();
    const imgPath = e.imgPath || '';
    const r = await coll('tasks').where({ taskId: e.taskId, adminId: aid }).get();
    const data = { name: e.name, integral: e.integral, imgPath };
    if (r.data.length > 0) await coll('tasks').doc(r.data[0]._id).update({ data });
    else await coll('tasks').add({ data: { taskId: e.taskId, ...data, adminId: aid } });
    return ok({ ok: true });
  },
  async deleteTask(e) {
    const gate = requireAdmin(); if (gate) return gate;
    await coll('tasks').doc(e.id).remove();
    return ok({ ok: true });
  },

  async getDishes(e = {}) {
    const aid = await getAdminId();
    const cond = { adminId: aid };
    if (e.categoryId) cond.categoryId = e.categoryId;
    const dishes = await coll('dishes').where(cond).limit(200).get();
    const cats = await coll('categories').where({ adminId: aid }).get();
    const map = {}; cats.data.forEach(c => { map[c.categoryId] = c.name; });
    return ok(dishes.data.map(d => ({ ...d, categoryName: map[d.categoryId] || '其他' })));
  },
  async upsertDish(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const aid = await getAdminId();
    const imgPath = e.imgPath || '';
    const data = { dishId: e.dishId, name: e.name, integral: e.integral, stock: e.stock, imgPath, categoryId: e.categoryId };
    if (e._id) {
      await coll('dishes').doc(e._id).update({ data });
    } else {
      const r = await coll('dishes').where({ dishId: e.dishId, adminId: aid }).get();
      if (r.data.length > 0) await coll('dishes').doc(r.data[0]._id).update({ data });
      else await coll('dishes').add({ data: { ...data, adminId: aid } });
    }
    return ok({ ok: true });
  },
  async deleteDish(e) {
    const gate = requireAdmin(); if (gate) return gate;
    await coll('dishes').doc(e.id).remove();
    return ok({ ok: true });
  },

  // ===== 任务申请 =====
  async submitTaskRequest(e) {
    const u = currentUser();
    if (!u) return err(401, '请先登录');
    if (u.role === 'admin') return err(403, '管理员不能做任务');
    const tr = await coll('tasks').where({ _id: e.taskId }).get();
    if (tr.data.length === 0) return err(404, '任务不存在');
    const task = tr.data[0];
    const rr = await coll('task_requests').where({ userId: u._id, taskId: e.taskId, status: 'pending' }).get();
    if (rr.data.length > 0) return err(400, '该任务已有待审核申请');
    const rec = { taskId: e.taskId, taskName: task.name, integral: task.integral, userId: u._id, username: u.username, performer: u.gender, status: 'pending', note: e.note || '', createdAt: nowMs() };
    const res = await coll('task_requests').add({ data: rec });
    return ok({ _id: res._id, ...rec });
  },

  async listTaskRequests(e = {}) {
    const gate = requireLogin(); if (gate) return gate;
    const u = currentUser();
    const cond = {};
    if (u.role !== 'admin' && !e.all) {
      cond.userId = u._id;
    } else if (u.role === 'admin') {
      // 管理员只看自己配对的用户
      const adm = await coll('admins').doc(u._id).get();
      const ids = [adm.data.boyUserId, adm.data.girlUserId].filter(Boolean);
      if (ids.length) cond.userId = db().command.in(ids); else return ok([]);
    }
    if (e.status) cond.status = e.status;
    const r = await coll('task_requests').where(cond).get();
    return ok(r.data.sort((a, b) => b.createdAt - a.createdAt));
  },

  async approveTaskRequest(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const u = currentUser();
    const r = await coll('task_requests').doc(e.id).get();
    if (!r.data) return err(404, '申请不存在');
    if (r.data.status !== 'pending') return err(400, '该申请已处理');
    const req = r.data;
    const ur = await coll('users').doc(req.userId).get();
    if (!ur.data || ur.data.adminId !== u._id) return err(404, '申请人不存在或不属于你的房间');
    const newIntegral = (ur.data.integral || 0) + req.integral;
    await coll('users').doc(req.userId).update({ data: { integral: newIntegral } });
    await coll('task_requests').doc(e.id).update({ data: { status: 'approved', processedAt: nowMs(), processedBy: u.username, processNote: e.note || '' } });
    await coll('records').add({ data: { userId: req.userId, username: req.username, type: 'task', content: `${req.username} 完成任务「${req.taskName}」，+${req.integral} 积分`, delta: req.integral, balanceAfter: newIntegral, taskId: req.taskId, taskName: req.taskName, approvedBy: u.username, createdAt: nowMs() } });
    return ok({ ok: true, balanceAfter: newIntegral });
  },

  async rejectTaskRequest(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const u = currentUser();
    const r = await coll('task_requests').doc(e.id).get();
    if (!r.data || r.data.status !== 'pending') return err(400, '申请不存在或已处理');
    const ur = await coll('users').doc(r.data.userId).get();
    if (!ur.data || ur.data.adminId !== u._id) return err(404, '申请人不存在或不属于你的房间');
    await coll('task_requests').doc(e.id).update({ data: { status: 'rejected', processedAt: nowMs(), processedBy: u.username, processNote: e.note || '' } });
    return ok({ ok: true });
  },

  // ===== 购物车（云数据库）=====
  async getCart() {
    const u = currentUser(); if (!u) return err(401, '请先登录');
    const cart = await coll('cart').where({ userId: u._id }).get();
    const dishes = await coll('dishes').get();
    const dishMap = {}; dishes.data.forEach(d => { dishMap[d._id] = d; });
    const items = cart.data.filter(item => dishMap[item.dishId]).map(item => ({
      ...item, dish: dishMap[item.dishId], subtotal: dishMap[item.dishId].integral * item.count
    }));
    return ok({ items, totalIntegral: items.reduce((s, i) => s + i.subtotal, 0), totalCount: items.reduce((s, i) => s + i.count, 0) });
  },
  async addToCart(e) {
    const u = currentUser(); if (!u) return err(401, '请先登录');
    try {
      const dr = await coll('dishes').doc(e.dishId).get();
      if (!dr.data) return err(404, '菜品不存在');
      if (parseInt(e.count) > dr.data.stock) return err(400, '超出库存啦');
      await coll('cart').add({ data: { userId: u._id, dishId: e.dishId, count: parseInt(e.count) || 1, addedAt: nowMs() } });
      return ok({ ok: true });
    } catch(ex) { return err(500, '加入购物车失败'); }
  },
  async updateCartItem(e) {
    const u = currentUser(); if (!u) return err(401, '请先登录');
    const cr = await coll('cart').where({ userId: u._id, dishId: e.dishId }).get();
    if (cr.data.length === 0) return err(404, '购物车中没有该商品');
    const count = parseInt(e.count) || 0;
    if (count <= 0) await coll('cart').doc(cr.data[0]._id).remove();
    else {
      const dr = await coll('dishes').doc(e.dishId).get();
      if (dr.data && count > dr.data.stock) return err(400, '超出库存啦');
      await coll('cart').doc(cr.data[0]._id).update({ data: { count } });
    }
    return ok({ ok: true });
  },
  async removeFromCart(e) {
    const u = currentUser(); if (!u) return err(401, '请先登录');
    const cr = await coll('cart').where({ userId: u._id, dishId: e.dishId }).get();
    if (cr.data.length > 0) await coll('cart').doc(cr.data[0]._id).remove();
    return ok({ ok: true });
  },
  async clearCart() {
    const u = currentUser(); if (!u) return err(401, '请先登录');
    const cr = await coll('cart').where({ userId: u._id }).get();
    for (const item of cr.data) await coll('cart').doc(item._id).remove();
    return ok({ ok: true });
  },

  // ===== 兑换 =====
  async orderDish(e) {
    const u = currentUser();
    if (!u) return err(401, '请先登录');
    if (u.role === 'admin') return err(403, '管理员不能兑换');
    const dr = await coll('dishes').doc(e.dishId).get();
    if (!dr.data) return err(404, '菜品不存在');
    const dish = dr.data;
    if (dish.stock <= 0) return err(400, '已售罄');
    const ur = await coll('users').doc(u._id).get();
    if ((ur.data.integral || 0) < dish.integral) return err(400, '积分不足');
    const newIntegral = ur.data.integral - dish.integral;
    await coll('users').doc(u._id).update({ data: { integral: newIntegral } });
    await coll('dishes').doc(e.dishId).update({ data: { stock: dish.stock - 1 } });
    await coll('records').add({ data: { userId: u._id, username: u.username, type: 'order', content: `${u.username} 兑换「${dish.name}」，扣除 ${dish.integral} 积分`, delta: -dish.integral, balanceAfter: newIntegral, dishId: dish.dishId, dishName: dish.name, cost: dish.integral, createdAt: nowMs() } });
    u.integral = newIntegral; saveCurrentUser(u);
    return ok({ ok: true, balanceAfter: newIntegral, newStock: dish.stock - 1 });
  },
  async checkoutCart(e) {
    const u = currentUser();
    if (!u) return err(401, '请先登录');
    if (u.role === 'admin') return err(403, '管理员不能兑换');
    if (!e.items || e.items.length === 0) return err(400, '购物车为空');
    let total = 0; const detail = [];
    for (const it of e.items) {
      const dr = await coll('dishes').doc(it.dishId).get();
      if (!dr.data) return err(400, '菜品不存在');
      if (dr.data.stock < it.count) return err(400, `「${dr.data.name}」库存不足`);
      total += it.count * dr.data.integral;
      detail.push({ dish: dr.data, count: it.count });
    }
    const ur = await coll('users').doc(u._id).get();
    if ((ur.data.integral || 0) < total) return err(400, '积分不足');
    const newIntegral = ur.data.integral - total;
    await coll('users').doc(u._id).update({ data: { integral: newIntegral } });
    for (const { dish, count } of detail) {
      await coll('dishes').doc(dish._id).update({ data: { stock: dish.stock - count } });
    }
    await coll('records').add({ data: { userId: u._id, username: u.username, type: 'order', content: `${u.username} 兑换 ${detail.length} 种商品，共扣除 ${total} 积分`, delta: -total, balanceAfter: newIntegral, totalCost: total, summary: detail.map(x => `${x.dish.name}×${x.count}`).join('，'), createdAt: nowMs() } });
    // 清空购物车
    const cr = await coll('cart').where({ userId: u._id }).get();
    for (const item of cr.data) await coll('cart').doc(item._id).remove();
    u.integral = newIntegral; saveCurrentUser(u);
    return ok({ ok: true, balanceAfter: newIntegral, totalCost: total });
  },

  // ===== 积分记录 =====
  async getRecords(e = {}) {
    const u = currentUser(); if (!u) return err(401, '请先登录');
    const cond = { userId: u._id }; if (e.type) cond.type = e.type;
    const r = await coll('records').where(cond).limit(e.limit || 100).get();
    return ok(r.data.sort((a, b) => b.createdAt - a.createdAt));
  },
  async getAllRecords(e = {}) {
    const gate = requireAdmin(); if (gate) return gate;
    const u = currentUser();
    const adm = await coll('admins').doc(u._id).get();
    const ids = [adm.data.boyUserId, adm.data.girlUserId].filter(Boolean);
    if (!ids.length) return ok([]);
    const cond = { userId: db().command.in(ids) };
    if (e.type) cond.type = e.type;
    const r = await coll('records').where(cond).limit(e.limit || 200).get();
    return ok(r.data.sort((a, b) => b.createdAt - a.createdAt));
  },

  // ===== 用户管理 =====
  async listUsers() {
    const gate = requireAdmin(); if (gate) return gate;
    const u = currentUser();
    const r = await coll('users').where({ adminId: u._id }).get();
    return ok(r.data.map(u => ({ ...u, adminName: u.username || '' })));
  },
  async updateIntegral(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const ur = await coll('users').doc(e.userId).get();
    if (!ur.data || ur.data.adminId !== currentUser()._id) return err(404, '用户不存在');
    const old = ur.data.integral || 0;
    const nu = Math.max(0, parseInt(e.integral) || 0);
    await coll('users').doc(e.userId).update({ data: { integral: nu } });
    await coll('records').add({ data: { userId: e.userId, username: ur.data.username, type: 'admin', content: `${currentUser().username} 调整积分：${old} → ${nu}`, delta: nu - old, balanceAfter: nu, operator: currentUser().username, createdAt: nowMs() } });
    return ok({ ok: true, newIntegral: nu });
  },
  async resetPassword(e) {
    const gate = requireAdmin(); if (gate) return gate;
    if (!e.newPassword || e.newPassword.length < 6) return err(400, '密码至少 6 位');
    const ur = await coll('users').doc(e.userId).get();
    if (!ur.data || ur.data.adminId !== currentUser()._id) return err(404, '用户不存在');
    await coll('users').doc(e.userId).update({ data: { password: e.newPassword } });
    return ok({ ok: true });
  },
  async deleteUser(e) {
    const gate = requireAdmin(); if (gate) return gate;
    const ur = await coll('users').doc(e.userId).get();
    if (!ur.data) return err(404, '用户不存在');
    const target = ur.data;
    if (target.adminId) {
      const ar = await coll('admins').doc(target.adminId).get();
      if (ar.data) {
        const upd = {};
        if (ar.data.boyUserId === target._id) upd.boyUserId = null;
        if (ar.data.girlUserId === target._id) upd.girlUserId = null;
        if (Object.keys(upd).length > 0) await coll('admins').doc(target.adminId).update({ data: upd });
      }
    }
    if (target.partnerId) {
      try { await coll('users').doc(target.partnerId).update({ data: { partnerId: null, partnerName: null } }); } catch (e) {}
    }
    await coll('users').doc(e.userId).remove();
    return ok({ ok: true });
  },

  // ===== 注销账号 =====
  async deleteAccount() {
    const u = currentUser(); if (!u) return err(401, '未登录');
    if (u.role === 'admin') {
      const aid = u._id;
      try { const users = await coll('users').where({ adminId: aid }).get(); for (const user of users.data) { try { const cr = await coll('cart').where({ userId: user._id }).get(); for (const ci of cr.data) await coll('cart').doc(ci._id).remove(); } catch(e){} try { await coll('users').doc(user._id).remove(); } catch(e){} } } catch(e){}
      try { await coll('admins').doc(aid).remove(); } catch(e){}
    } else {
      const ur = await coll('users').doc(u._id).get();
      const target = ur.data;
      if (target.adminId) {
        try {
          const ar = await coll('admins').doc(target.adminId).get();
          if (ar.data) {
            const upd = {};
            if (ar.data.boyUserId === u._id) upd.boyUserId = null;
            if (ar.data.girlUserId === u._id) upd.girlUserId = null;
            if (Object.keys(upd).length > 0) await coll('admins').doc(target.adminId).update({ data: upd });
          }
        } catch(e){}
      }
      if (target.partnerId) {
        try { await coll('users').doc(target.partnerId).update({ data: { partnerId: null, partnerName: null } }); } catch (e) {}
      }
      try { const cr = await coll('cart').where({ userId: u._id }).get(); for (const item of cr.data) await coll('cart').doc(item._id).remove(); } catch(e){}
      try { await coll('users').doc(u._id).remove(); } catch(e){}
    }
    wx.removeStorageSync('userInfo');
    return ok({ ok: true });
  },

  // ===== 留言板 =====
  async getMessages() {
    const aid = await getAdminId(); if (!aid) return ok([]);
    const r = await coll('messages').where({ adminId: aid }).limit(50).get();
    return ok(r.data.sort((a, b) => b.createdAt - a.createdAt));
  },
  async postMessage(e) {
    const u = currentUser(); if (!u) return err(401, '请先登录');
    const content = (e.content || '').trim();
    if (!content) return err(400, '请输入留言');
    if (content.length > 200) return err(400, '留言不能超过 200 字');
    const msg = { userId: u._id, username: u.username, role: u.role || 'user', gender: u.gender || null, content, adminId: await getAdminId(), createdAt: nowMs() };
    const res = await coll('messages').add({ data: msg });
    return ok({ _id: res._id, ...msg });
  }
};

// ========== 统一调用入口 ==========
let _loading = 0;
function call(name, data = {}, options = {}) {
  if (options.loading !== false) { _loading++; if (_loading === 1) wx.showLoading({ title: options.loadingText || '加载中...', mask: true }); }
  const handler = mockHandlers[name];
  if (!handler) {
    _loading = Math.max(0, _loading - 1); if (_loading === 0) wx.hideLoading();
    return Promise.reject({ message: `mock: 函数 ${name} 未实现` });
  }
  const done = () => { _loading = Math.max(0, _loading - 1); if (_loading === 0) wx.hideLoading(); };
  return handler(data || {}).then(result => {
    done();
    if (result.code === 0) return result.data;
    if (options.silent !== true) wx.showToast({ title: result.message, icon: 'none' });
    return Promise.reject(result);
  }).catch(e => {
    done();
    console.error('[api]', name, e);
    const msg = (e && (e.message || e.errMsg)) || '未知错误';
    if (options.silent !== true) wx.showToast({ title: msg, icon: 'none', duration: 4000 });
    return Promise.reject(e);
  });
}

function diagnose() {
  return Promise.resolve({
    cloudReady: typeof wx.cloud !== 'undefined',
    envId: wx.cloud && wx.cloud.envId,
    functions: Object.keys(mockHandlers).reduce((a, k) => { a[k] = true; return a; }, {}),
    errors: ['✅ 云开发模式：数据自动跨设备同步']
  });
}

function isMockMode() { return false; }

module.exports = { call, diagnose, isMockMode, compressImage };
