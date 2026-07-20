const { call } = require('../../utils/api.js');
const { requireLogin, formatTime } = require('../../utils/util.js');
const EMOJI = {'做饭':'🍳','洗碗':'🧽','拖地':'🧹','倒垃圾':'🗑️','打扫':'🧼','整理房间':'👔','取快递':'📦','买菜':'🥬','叠衣服':'👕','擦窗户':'🪟'};
Page({
  data: { records: [], loading: true },
  onShow() {
    if (!requireLogin()) return;
    this.load();
  },
  async load() {
    try {
      const records = await call('getRecords', { limit: 100 }, { silent: true });
      const list = (records || []).map(r => {
        let emoji = '📌';
        if (r.taskName) for (const k in EMOJI) if (r.taskName.includes(k)) { emoji = EMOJI[k]; break; }
        else if (r.dishName) emoji = '🍱';
        else if (r.type === 'admin') emoji = '⚙️';
        return { ...r, emoji, timeText: formatTime(r.createdAt) };
      });
      this.setData({ records: list, loading: false });
    } catch (e) { this.setData({ loading: false }); }
  }
});