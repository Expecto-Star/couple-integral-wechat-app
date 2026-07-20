// db/init.js
// 临时贴到 cloudfunctions/login/index.js 上传一次即可批量导入数据
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

const DATA = {
  users: [
    { username: 'admin', password: 'admin', integral: 0, isAdmin: true }
  ],
  categories: [
    { categoryId: 'C01', name: '早餐' },
    { categoryId: 'C02', name: '正餐' },
    { categoryId: 'C03', name: '甜品' },
    { categoryId: 'C04', name: '饮料' },
    { categoryId: 'C05', name: '夜宵' }
  ],
  tasks: [
    { taskId: 'T01', name: '做饭',   integral: 30 },
    { taskId: 'T02', name: '洗碗',   integral: 15 },
    { taskId: 'T03', name: '拖地',   integral: 20 },
    { taskId: 'T04', name: '倒垃圾', integral: 10 },
    { taskId: 'T05', name: '取快递', integral: 10 },
    { taskId: 'T06', name: '整理房间', integral: 25 },
    { taskId: 'T07', name: '叠衣服', integral: 12 },
    { taskId: 'T08', name: '擦窗户', integral: 20 }
  ],
  dishes: [
    // 早餐
    { dishId: 'D01', name: '豆浆油条套餐', integral: 15, stock: 10, imgPath: '', categoryId: 'C01' },
    { dishId: 'D02', name: '皮蛋瘦肉粥',   integral: 18, stock: 8,  imgPath: '', categoryId: 'C01' },
    { dishId: 'D03', name: '三明治',        integral: 20, stock: 6,  imgPath: '', categoryId: 'C01' },
    // 正餐
    { dishId: 'D04', name: '红烧肉盖饭',   integral: 35, stock: 10, imgPath: '', categoryId: 'C02' },
    { dishId: 'D05', name: '番茄炒蛋饭',   integral: 25, stock: 12, imgPath: '', categoryId: 'C02' },
    { dishId: 'D06', name: '宫保鸡丁',     integral: 32, stock: 8,  imgPath: '', categoryId: 'C02' },
    { dishId: 'D07', name: '鱼香肉丝',     integral: 30, stock: 8,  imgPath: '', categoryId: 'C02' },
    // 甜品
    { dishId: 'D08', name: '提拉米苏',     integral: 28, stock: 6,  imgPath: '', categoryId: 'C03' },
    { dishId: 'D09', name: '芒果班戟',     integral: 25, stock: 6,  imgPath: '', categoryId: 'C03' },
    // 饮料
    { dishId: 'D10', name: '珍珠奶茶',     integral: 22, stock: 15, imgPath: '', categoryId: 'C04' },
    { dishId: 'D11', name: '鲜榨果汁',     integral: 28, stock: 10, imgPath: '', categoryId: 'C04' },
    // 夜宵
    { dishId: 'D12', name: '麻辣烫',       integral: 35, stock: 10, imgPath: '', categoryId: 'C05' },
    { dishId: 'D13', name: '烧烤拼盘',     integral: 45, stock: 6,  imgPath: '', categoryId: 'C05' }
  ],
  records: []
};

exports.main = async () => {
  const result = {};
  for (const [col, list] of Object.entries(DATA)) {
    if (!list || list.length === 0) { result[col] = 0; continue; }
    let count = 0;
    for (const doc of list) {
      try {
        await db.collection(col).add({ data: { ...doc, createdAt: Date.now() } });
        count++;
      } catch (e) {
        console.error(`插入 ${col} 失败:`, e.message);
      }
    }
    result[col] = count;
  }
  return { code: 0, data: result, message: '初始化完成' };
};