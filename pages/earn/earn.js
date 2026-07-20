// pages/earn/earn.js
const { call } = require('../../utils/api.js');
const { requireUser, confirm, formatTime, GENDER_LABEL } = require('../../utils/util.js');
const app = getApp();

const TASK_ICONS = {'做饭':'🍳','洗碗':'🧽','拖地':'🧹','倒垃圾':'🗑️','打扫':'🧼','整理房间':'👔','取快递':'📦','买菜':'🥬','叠衣服':'👕','擦窗户':'🪟','洗衣服':'🧺'};
const COLORS = ['linear-gradient(135deg,#FFE4D6,#FFD6E2)','linear-gradient(135deg,#D8F0FF,#E8F8EB)','linear-gradient(135deg,#FFF7CC,#FFE4D6)','linear-gradient(135deg,#FFD6E2,#FFE9D6)','linear-gradient(135deg,#E8F8EB,#D8F0FF)','linear-gradient(135deg,#FFE9D6,#FFF7CC)'];
const STATUS_LABEL = { pending: '待审核', approved: '已通过', rejected: '已驳回' };
const PERFORMER_LABEL = { girl: '她 💗', boy: '他 💙' };

Page({
  data: {
    userInfo: null,
    integral: 0,
    tab: 'wall',
    tasks: [], loading: true, submitting: '',
    requests: [], pendingMine: 0,
    isAdmin: false
  },

  onShow() {
    const u = app.globalData.userInfo;
    if (!u) { this.setData({ userInfo: null }); return; }
    if (u.role === 'admin') {
      this.setData({ userInfo: u, isAdmin: true });
      return; // 管理员不能做任务
    }
    this.setData({ userInfo: u, integral: u.integral || 0, isAdmin: false });
    this.loadAll();
  },

  async loadAll() {
    await Promise.all([this.loadTasks(), this.loadMine()]);
  },

  async loadTasks() {
    this.setData({ loading: true });
    try {
      const [tasks, mine] = await Promise.all([
        call('getTasks', {}, { silent: true }),
        call('listTaskRequests', { status: 'pending' }, { silent: true })
      ]);
      const pendingIds = new Set((mine || []).map(r => r.taskId));
      const decorated = (tasks || []).map((t, i) => ({
        ...t,
        icon: TASK_ICONS[t.name] || '🎯',
        color: COLORS[i % COLORS.length],
        pending: pendingIds.has(t.taskId)
      }));
      this.setData({ tasks: decorated, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  },

  async loadMine() {
    try {
      const reqs = await call('listTaskRequests', {}, { silent: true });
      const requests = (reqs || []).map(r => ({
        ...r,
        statusLabel: STATUS_LABEL[r.status] || r.status,
        performerLabel: PERFORMER_LABEL[r.performer] || '👤',
        timeText: formatTime(r.createdAt)
      }));
      const pendingMine = requests.filter(r => r.status === 'pending').length;
      this.setData({ requests, pendingMine });
    } catch (e) {}
  },

  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.v });
    if (e.currentTarget.dataset.v === 'mine') this.loadMine();
    else this.loadTasks();
  },

  async onApply(e) {
    if (!requireUser()) return;
    const task = e.currentTarget.dataset.task;
    const who = e.currentTarget.dataset.who;
    if (task.pending) return wx.showToast({ title: '该任务已申请过', icon: 'none' });
    const ok = await confirm(PERFORMER_LABEL[who] + ' 完成任务「' + task.name + '」可获得 ' + task.integral + ' 积分？\n提交后需管理员审核通过才能到账。');
    if (!ok) return;
    this.setData({ submitting: task._id });
    try {
      await call('submitTaskRequest', { taskId: task._id, performer: who }, { loadingText: '提交中...' });
      wx.showToast({ title: '申请已提交，等待审核 ✨', icon: 'success' });
      this.showConfetti();
      this.loadAll();
    } catch (e) {} finally { this.setData({ submitting: '' }); }
  },

  goAdmin() { wx.navigateTo({ url: '/pages/admin/admin' }); },

  showConfetti() {
    const emojis = ['🎉','✨','💖','⭐','🌸','🎊','💕','🪙'];
    const list = [];
    for (let i = 0; i < 18; i++) list.push({ x: Math.floor(Math.random() * 600), delay: Math.floor(Math.random() * 300), emoji: emojis[Math.floor(Math.random() * emojis.length)] });
    this.setData({ confettiShow: true, confettiList: list });
    setTimeout(() => this.setData({ confettiShow: false }), 1800);
  },

  async load() { this.loadAll(); }
});
