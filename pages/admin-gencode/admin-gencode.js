// pages/admin-gencode/admin-gencode.js —— 激活码生成（仅卖家使用）
const SELLER_PASSWORD = 'Gchtcr250224'; // 改成只有你知道的密码

Page({
  data: {
    authed: false,
    pwdInput: '',
    count: 5,
    codes: [],
    generating: false
  },

  onPwdInput(e) { this.setData({ pwdInput: e.detail.value }); },
  onCountInput(e) { this.setData({ count: parseInt(e.detail.value) || 1 }); },

  checkPassword() {
    if (this.data.pwdInput === SELLER_PASSWORD) {
      this.setData({ authed: true, pwdInput: '' });
    } else {
      wx.showToast({ title: '密码错误', icon: 'none' });
    }
  },

  async generate() {
    const count = this.data.count;
    if (count < 1 || count > 50) return wx.showToast({ title: '数量 1~50', icon: 'none' });
    this.setData({ generating: true });
    try {
      const db = wx.cloud.database();
      const codes = [];
      for (let i = 0; i < count; i++) {
        const code = 'VIP-' + randStr(4) + '-' + randStr(4);
        codes.push(code);
      }
      // 批量写入
      const now = Date.now();
      for (const code of codes) {
        await db.collection('activation_codes').add({
          data: { code, used: false, usedBy: '', createdAt: now }
        });
      }
      this.setData({ codes });
      wx.showToast({ title: `已生成 ${count} 个激活码`, icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '生成失败，请重试', icon: 'none' });
    } finally {
      this.setData({ generating: false });
    }
  },

  copyAll() {
    const text = this.data.codes.join('\n');
    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: '已复制到剪贴板', icon: 'success' })
    });
  }
});

function randStr(len) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 去掉容易混淆的 0/O/1/I
  let s = '';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
