/* ==========================================================================
   admin.js — 后台管理系统原型交互
   纯原生 JS，无依赖；所有数据为演示 Mock，可直接 file:// 打开
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var toast = function (msg, type) { window.UI.toast(msg, type); };

  /* ------------------------------------------------------------------
     演示数据
     ------------------------------------------------------------------ */

  var ROLE_NAMES = {
    super: '超级管理员',
    act: '活动管理员',
    park: '园区管理员',
    audit: '审核员',
    staff: '核销员'
  };

  var ROLE_USERS = {
    super: { name: '陈静', initial: '陈' },
    act: { name: '罗嘉明', initial: '罗' },
    park: { name: '李伟', initial: '李' },
    audit: { name: '周敏', initial: '周' },
    staff: { name: '吴涛', initial: '吴' }
  };

  var VIEW_META = {
    dash: '运营工作台',
    parks: '公园管理',
    park: '营地工作台',
    acts: '活动管理',
    act: '活动工作台',
    home: '首页装修',
    users: '用户管理',
    logs: '操作日志'
  };

  /* 可用的演示图片（配图库），file:// 下仅使用本地 SVG */
  var PARK_IMAGES = ['park-cover-1.svg', 'park-cover-2.svg', 'park-cover-3.svg', 'park-map-1.svg'];
  var ACT_IMAGES = ['activity-cover.svg', 'park-cover-1.svg', 'park-cover-2.svg', 'park-cover-3.svg'];
  var PARK_TAGS = ['水乡', '亲子', '湿地', '观鸟', '骑行', '梯田', '日落', '星空', '可带宠物', '可烧烤', '可过夜'];
  var ACT_TAGS = ['亲子', '自然', '手作', '夜游', '农事', '含器材', '含工具', '含热饮', '周末', '雨天照常'];

  /* 新建活动 / 公园时的声明初始文本；之后各自独立维护 */
  var DEFAULT_DECLARE = {
    disclaimer:
      '1. 请按预约的日期与时段入场，逾期未到场视为已使用，不予退款。\n' +
      '2. 场地内请勿使用明火、燃放烟花；离场前请清理个人垃圾。\n' +
      '3. 未成年人须由监护人全程陪同，监护人对其安全负责。\n' +
      '4. 如遇台风、暴雨等不可抗力闭园，将全额退款并短信通知。\n' +
      '5. 因个人原因造成设施损坏的，需按价赔偿。',
    health:
      '1. 本人确认无心脏病、高血压、癫痫、严重哮喘等不适宜户外活动的疾病。\n' +
      '2. 本人及同行人当前未处于发热、呕吐、腹泻等急性病症期。\n' +
      '3. 孕妇、术后恢复期人员及 65 岁以上长者参与前请咨询医生，并全程有人陪同。\n' +
      '4. 如有食物过敏、蚊虫过敏或需携带处方药，请在备注中说明。\n' +
      '5. 本人已知悉活动强度并自愿参加，如隐瞒健康状况，后果由本人承担。'
  };

  function buildParks() {
    return [
    {
      id: 'p2', name: '黄杨河湿地公园', code: 'PARK-002', cover: 'park-cover-2.svg',
      map: 'park-map-2.svg', mapW: 1120, mapH: 240, spanKm: 1.1,
      addr: '斗门区井岸镇黄杨河东堤', hours: '07:00 – 19:00', mode: '分时场',
      status: 'online', seatCount: 40,
      desc: '沿黄杨河绵延 1.1 公里的带状湿地营地，5 个营区共 40 个营位，安静少光污染。',
      intro: '营地沿河堤自西向东展开 1.1 公里，西侧芦苇荡为观鸟核心区，东侧浅滩为骑行与亲水区。' +
        '全线分入口草坪、芦苇观鸟、亲水栈道、林荫安静、浅滩骑行 5 个营区共 40 个营位，' +
        '设观鸟栈道 800 米、东西两处出入口与两处公共卫生间。因带状跨度大，后台地图编辑器支持缩放与拖动。',
      tags: ['湿地', '观鸟', '骑行', '带状营地'],
      gallery: ['park-cover-2.svg', 'park-cover-1.svg'],
      notice: '观鸟区禁止无人机；涨潮时段部分栈道临时关闭，请留意现场提示。',
      phone: '0756-5533 902', updated: '2026-03-14 10:22',
      admins: ['u2'],
      verifiers: ['13800006621'],
      declare: {
        disclaimer: { on: true, text:
          '1. 请按预约的日期与时段入场，逾期未到场视为已使用，不予退款。\n' +
          '2. 沿河栈道湿滑，请勿翻越护栏或下水；涨潮时段部分路段临时关闭。\n' +
          '3. 观鸟区禁止无人机与外放音响，请勿投喂或追逐鸟类。\n' +
          '4. 如遇台风、暴雨等不可抗力闭园，将全额退款并短信通知。'
        },
        health: { on: true, text:
          '1. 本人确认无心脑血管疾病、癫痫、严重哮喘等不适宜户外步行的疾病。\n' +
          '2. 带状营地全程步行约 1.1 公里，请确认同行人具备相应体力。\n' +
          '3. 孕妇、术后恢复期人员及 65 岁以上长者参与前请咨询医生，并全程有人陪同。\n' +
          '4. 如有蚊虫过敏或需携带处方药，请在备注中说明。'
        }
      }
    },
    {
      id: 'p1', name: '斗门水乡公园', code: 'PARK-001', cover: 'park-cover-1.svg',
      map: 'park-map-1.svg', mapW: 1200, mapH: 800, spanKm: 0.42,
      addr: '斗门区斗门镇水乡大道 18 号', hours: '08:00 – 20:00', mode: '整日场',
      status: 'online', seatCount: 12,
      desc: '河涌环绕的水乡营地，草坪开阔，适合家庭野餐与轻量露营。',
      intro: '公园三面环水，保留原有河涌与老樟树。营地草坪约 6000 ㎡，设 12 个营位与公共洗手台；' +
        '东侧为亲子活动区，西侧为安静露营区。园区内可租借天幕与折叠桌椅，停车场可停 40 辆小车。',
      tags: ['水乡', '亲子', '可带宠物'],
      gallery: ['park-cover-1.svg', 'park-cover-3.svg'],
      notice: '请自备防蚊用品；22:00 后请勿使用外放音响；宠物须牵引并自行清理。',
      phone: '0756-5568 210', updated: '2026-03-15 16:40',
      admins: ['u2'],
      verifiers: ['13800006621', '13800000004'],
      declare: {
        disclaimer: { on: true, text:
          '1. 请按预约的日期与时段入场，逾期未到场视为已使用，不予退款。\n' +
          '2. 园区三面环水，儿童须由监护人全程看护，禁止下水与攀爬河岸。\n' +
          '3. 22:00 后请勿使用外放音响；宠物须牵引并自行清理。\n' +
          '4. 台风、暴雨等不可抗力闭园时全额退款，已使用时段除外。'
        },
        health: { on: true, text:
          '1. 本人确认无心脏病、高血压、癫痫等不适宜户外活动的疾病。\n' +
          '2. 本人及同行人当前未处于发热、呕吐、腹泻等急性病症期。\n' +
          '3. 孕妇、术后恢复期人员参与前请咨询医生，并全程有人陪同。\n' +
          '4. 如有食物过敏或需携带处方药，请在备注中说明。'
        }
      }
    },
    {
      id: 'p3', name: '霞山梯田营地', code: 'PARK-003', cover: 'park-cover-3.svg',
      map: 'park-map-3.svg', mapW: 1200, mapH: 800, spanKm: 0.36,
      addr: '斗门区白蕉镇霞山村梯田路', hours: '09:00 – 21:00', mode: '整日场',
      status: 'offline', seatCount: 9,
      desc: '梯田层叠的半山营地，视野开阔，是看日落与星空的热门机位。',
      intro: '营地依山而建，9 个营位随梯田分层布置，最上层为共享观景平台。' +
        '园区提供柴火灶与星空讲解活动，夜间光污染低，适合观星与小型夜谈会。',
      tags: ['梯田', '日落', '星空'],
      gallery: ['park-cover-3.svg'],
      notice: '山路较窄，20:00 后禁止车辆上山；用火须在指定柴火灶内，离场前确认熄灭。',
      phone: '0756-5598 771', updated: '2026-03-10 09:15',
      admins: [],
      verifiers: ['13900001234'],
      declare: {
        disclaimer: { on: true, text:
          '1. 请按预约的日期与时段入场，逾期未到场视为已使用，不予退款。\n' +
          '2. 山路较窄，20:00 后禁止车辆上山；夜间请携带照明并结伴同行。\n' +
          '3. 用火须在指定柴火灶内，离场前确认熄灭，禁止在草地生火。\n' +
          '4. 恶劣天气闭园将全额退款并短信通知。'
        },
        health: { on: true, text:
          '1. 本人确认无心脑血管疾病、癫痫、严重哮喘等不适宜登山活动的疾病。\n' +
          '2. 营地依山而建，台阶较多，请确认同行人具备相应体力。\n' +
          '3. 孕妇、术后恢复期人员及 65 岁以上长者参与前请咨询医生。\n' +
          '4. 如有夜间视力障碍或需服用药物，请在备注中说明。'
        }
      }
    }
    ];
  }

  var PARKS = buildParks();

  function parkById(id) {
    for (var i = 0; i < PARKS.length; i++) if (PARKS[i].id === id) return PARKS[i];
    return PARKS[0];
  }

  function actById(id) {
    return ACTIVITIES.filter(function (a) { return a.id === id; })[0] || { title: '已下架活动', tiers: [] };
  }

  function actTier(actId, tierName) {
    var a = actById(actId);
    return (a.tiers || []).filter(function (t) { return tierName.indexOf(t.name) === 0; })[0] || null;
  }

  function actStats() {
    var tiers = 0, sold = 0;
    ACTIVITIES.forEach(function (a) {
      a.tiers.forEach(function (t) { tiers += 1; sold += t.sold; });
    });
    var actOrders = state.orders.filter(function (o) { return o.type === 'activity'; });
    var pending = actOrders.filter(function (o) { return o.status === 'unused'; })
      .reduce(function (n, o) { return n + o.qty; }, 0);
    var revenue = actOrders.filter(function (o) { return o.status === 'unused' || o.status === 'used'; })
      .reduce(function (n, o) { return n + o.amount; }, 0);
    var live = ACTIVITIES.filter(function (a) { return a.state === '进行中'; }).length;
    return { tiers: tiers, sold: sold, pending: pending, revenue: revenue, live: live };
  }

  function rectSeat(code, name, cap, price, state, x, y, w, h) {
    return { code: code, name: name, type: 'rect', cap: cap, price: price, state: state,
      x: x, y: y, w: w, h: h };
  }

  function buildSeats() {
    var map = {};

    map.p1 = [
      rectSeat('A01', '湿地营位', 4, 168, 'ok', 70, 110, 150, 96),
      rectSeat('A02', '湿地营位', 4, 168, 'ok', 240, 110, 150, 96),
      rectSeat('A03', '水岸营位', 6, 198, 'ok', 410, 110, 150, 96),
      rectSeat('A04', '水岸营位', 6, 198, 'maint', 580, 110, 150, 96),
      rectSeat('A05', '林间营位', 4, 158, 'ok', 750, 110, 150, 96),
      rectSeat('A06', '林间营位', 4, 158, 'locked', 920, 110, 150, 96),
      rectSeat('B01', '观鸟营位', 2, 128, 'ok', 70, 300, 130, 88),
      rectSeat('B02', '观鸟营位', 2, 128, 'ok', 220, 300, 130, 88),
      rectSeat('B03', '观鸟营位', 2, 128, 'ok', 370, 300, 130, 88),
      rectSeat('C01', '草地营位', 8, 228, 'ok', 690, 310, 176, 104),
      rectSeat('C02', '草地营位', 8, 228, 'ok', 890, 310, 176, 104),
      { code: 'C03', name: '家庭营位', type: 'poly', cap: 6, price: 188, state: 'ok',
        points: '540,520 640,486 726,534 690,626 566,612' }
    ];

    /* 黄杨河湿地公园：1.1 公里带状营地，5 个营区 × 8 个营位 = 40 个营位。
       坐标与小程序底图 park-map-2.svg（1120 × 240）完全一致。 */
    var p2 = [];
    var zones = [
      { code: 'A', x: 20, price: 138, name: '草坪营位' },
      { code: 'B', x: 238, price: 158, name: '观鸟营位' },
      { code: 'C', x: 456, price: 168, name: '栈道营位' },
      { code: 'D', x: 674, price: 148, name: '林荫营位' },
      { code: 'E', x: 892, price: 158, name: '浅滩营位' }
    ];
    zones.forEach(function (z) {
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 4; c++) {
          var n = r * 4 + c + 1;
          var code = z.code + (n < 10 ? '0' + n : n);
          var state = 'ok';
          if (r === 0 && n === 3) state = 'maint';
          if (r === 1 && n === 5 && z.code === 'C') state = 'locked';
          p2.push(rectSeat(code, z.name, r === 0 ? 4 : 6, z.price, state,
            z.x + 6 + c * 48, r === 0 ? 52 : 110, 44, 30));
        }
      }
    });
    map.p2 = p2;

    var p3 = [];
    for (var i = 0; i < 9; i++) {
      var col = i % 3;
      var row = Math.floor(i / 3);
      p3.push(rectSeat('T' + (i + 1 < 10 ? '0' + (i + 1) : i + 1), '梯田营位', i % 3 === 0 ? 8 : 4,
        198 + row * 30, i === 4 ? 'maint' : 'ok', 120 + col * 330, 130 + row * 210, 240, 140));
    }
    map.p3 = p3;

    return map;
  }

  var SEATS = buildSeats();

  /* 营位价格是系统唯一的价格来源：基础价 + 周末 / 节假日加价 */
  var WEEKEND_DELTA = 20;
  var HOLIDAY_DELTA = 40;

  Object.keys(SEATS).forEach(function (pid) {
    SEATS[pid].forEach(function (s) {
      if (typeof s.weekend !== 'number') s.weekend = WEEKEND_DELTA;
      if (typeof s.holiday !== 'number') s.holiday = HOLIDAY_DELTA;
    });
  });

  function seatPriceOn(seat, dayType) {
    var delta = dayType === 'holiday' ? seat.holiday : (dayType === 'weekend' ? seat.weekend : 0);
    return seat.price + (delta || 0);
  }

  function seatName(parkId, code) {
    var list = SEATS[parkId] || [];
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i].name;
    return '营位';
  }

  var SLOT_LABEL = { day: '整日场', am: '上午场', pm: '下午场' };

  var ORDER_STATUS = {
    unpaid: { label: '待支付', cls: 'badge--wheat' },
    unused: { label: '待使用', cls: 'badge--cyan' },
    used: { label: '已核销', cls: 'badge--leaf' },
    cancelled: { label: '已取消', cls: 'badge--neutral' },
    refunded: { label: '已退款', cls: 'badge--rust' },
    expired: { label: '已过期', cls: 'badge--neutral' }
  };

  function buildOrders() {
    return [
      { no: 'PB20260318001', guest: '张颖', phone: '138****6621', parkId: 'p1', seat: 'A03', date: '2026-03-18', slot: 'day', amount: 198, status: 'unused', created: '03-16 09:42',
        sign: { docs: ['免责声明', '身体状况声明'], method: 'hand', at: '03-16 09:43' } },
      { no: 'PB20260318002', guest: '黄一鸣', phone: '139****3310', parkId: 'p2', seat: 'W02', date: '2026-03-18', slot: 'am', amount: 148, status: 'unused', created: '03-16 09:18' },
      { no: 'PB20260317001', guest: '林清', phone: '137****8842', parkId: 'p1', seat: 'C01', date: '2026-03-17', slot: 'day', amount: 228, status: 'used', created: '03-15 20:02' },
      { no: 'PB20260317002', guest: '苏文轩', phone: '135****2093', parkId: 'p3', seat: 'T01', date: '2026-03-17', slot: 'day', amount: 198, status: 'unused', created: '03-15 18:36' },
      { no: 'PB20260316001', guest: '郑楠', phone: '136****7712', parkId: 'p1', seat: 'B02', date: '2026-03-16', slot: 'day', amount: 128, status: 'used', created: '03-14 11:20' },
      { no: 'PB20260316002', guest: '何雨', phone: '133****5520', parkId: 'p2', seat: 'W07', date: '2026-03-16', slot: 'pm', amount: 168, status: 'unused', created: '03-14 09:05' },
      { no: 'PB20260316003', guest: '吴桐', phone: '188****1104', parkId: 'p1', seat: 'A05', date: '2026-03-16', slot: 'day', amount: 158, status: 'unpaid', created: '03-16 08:12' },
      { no: 'PB20260315001', guest: '罗嘉', phone: '150****6628', parkId: 'p2', seat: 'W01', date: '2026-03-15', slot: 'am', amount: 128, status: 'used', created: '03-13 15:48' },
      { no: 'PB20260315002', guest: '梁思', phone: '132****9931', parkId: 'p1', seat: 'A01', date: '2026-03-15', slot: 'day', amount: 168, status: 'used', created: '03-13 10:12' },
      { no: 'PB20260314001', guest: '许安', phone: '186****2245', parkId: 'p3', seat: 'T05', date: '2026-03-14', slot: 'day', amount: 288, status: 'refunded', created: '03-12 19:30' },
      { no: 'PB20260314002', guest: '邓佳', phone: '131****7736', parkId: 'p1', seat: 'B03', date: '2026-03-14', slot: 'day', amount: 128, status: 'cancelled', created: '03-12 08:22' },
      { no: 'PB20260313001', guest: '范晓', phone: '159****4417', parkId: 'p2', seat: 'W09', date: '2026-03-13', slot: 'pm', amount: 168, status: 'refunded', created: '03-11 14:06' },
      { no: 'PB20260313002', guest: '王朗', phone: '137****3388', parkId: 'p1', seat: 'C02', date: '2026-03-13', slot: 'day', amount: 228, status: 'expired', created: '03-11 09:40' },
      { no: 'PB20260316004', guest: '严凯', phone: '138****9122', parkId: 'p3', seat: 'T02', date: '2026-03-19', slot: 'day', amount: 198, status: 'unpaid', created: '03-16 10:02' }
    ].map(function (o) { o.type = 'camp'; return o; });
  }

  /* 活动预约订单（与露营订单同模型，用 type 区分）*/
  function buildActOrders() {
    return [
      { no: 'AC20260318003', guest: '周恬', phone: '137****4419', actId: 'a0', parkId: 'p1', tierText: '亲子套票（1 大 1 小） ×1', qty: 1, date: '2026-03-22', time: '09:00–16:00', amount: 158, status: 'unused', created: '03-17 10:12', verified: '',
      sign: { docs: ['免责声明', '身体状况声明'], method: 'hand', at: '03-17 10:13' } },
    { no: 'AC20260317003', guest: '陈凯', phone: '136****8820', actId: 'a0', parkId: 'p1', tierText: '单人体验票 ×2', qty: 2, date: '2026-03-21', time: '09:00–16:00', amount: 176, status: 'used', created: '03-15 16:40', verified: '03-21 09:12' },
    { no: 'AC20260316003', guest: '叶琳', phone: '159****2277', actId: 'a0', parkId: 'p1', tierText: '一亩田季卡 ×1', qty: 1, date: '2026-03-28', time: '09:00–16:00', amount: 1980, status: 'used', created: '03-14 09:05', verified: '03-28 08:50' },
    { no: 'AC20260318001', guest: '张颖', phone: '138****6621', actId: 'a1', parkId: 'p1', tierText: '成人票 ×1', qty: 1, date: '2026-03-23', time: '09:00–11:30', amount: 68, status: 'unused', created: '03-16 09:42', verified: '',
        sign: { docs: ['免责声明'], method: 'check', at: '03-16 09:42' } },
      { no: 'AC20260318002', guest: '黄一鸣', phone: '139****3310', actId: 'a2', parkId: 'p2', tierText: '单人票 ×2', qty: 2, date: '2026-03-24', time: '06:30–08:30', amount: 90, status: 'unused', created: '03-16 09:18', verified: '' },
      { no: 'AC20260317001', guest: '林清', phone: '137****8842', actId: 'a1', parkId: 'p1', tierText: '成人票 ×2', qty: 2, date: '2026-03-22', time: '09:00–11:30', amount: 136, status: 'used', created: '03-15 20:02', verified: '03-22 09:06' },
      { no: 'AC20260317002', guest: '苏文轩', phone: '135****2093', actId: 'a3', parkId: 'p1', tierText: '市集通票 ×1', qty: 1, date: '2026-03-21', time: '14:00–17:00', amount: 30, status: 'used', created: '03-15 18:36', verified: '03-21 14:12' },
      { no: 'AC20260316001', guest: '郑楠', phone: '136****7712', actId: 'a1', parkId: 'p1', tierText: '儿童票 ×2', qty: 2, date: '2026-03-21', time: '09:00–11:30', amount: 76, status: 'used', created: '03-14 11:20', verified: '03-21 09:03' },
      { no: 'AC20260316002', guest: '何雨', phone: '133****5520', actId: 'a4', parkId: 'p3', tierText: '双人票 ×1', qty: 1, date: '2026-03-25', time: '19:00–21:30', amount: 158, status: 'unpaid', created: '03-16 08:12', verified: '' },
      { no: 'AC20260315001', guest: '罗嘉', phone: '150****6628', actId: 'a2', parkId: 'p2', tierText: '单人票 ×1', qty: 1, date: '2026-03-23', time: '06:30–08:30', amount: 45, status: 'used', created: '03-13 15:48', verified: '03-23 07:34' },
      { no: 'AC20260314001', guest: '许安', phone: '186****2245', actId: 'a1', parkId: 'p1', tierText: '亲子套票 ×2', qty: 2, date: '2026-03-20', time: '09:00–11:30', amount: 196, status: 'refunded', created: '03-12 19:30', verified: '' },
      { no: 'AC20260313001', guest: '范晓', phone: '159****4417', actId: 'a3', parkId: 'p1', tierText: '亲子套票 ×2', qty: 2, date: '2026-03-22', time: '14:00–17:00', amount: 100, status: 'cancelled', created: '03-11 14:06', verified: '' }
    ].map(function (o) { o.type = 'activity'; return o; });
  }

  function buildRefunds() {
    return [
      { id: 'RF-20260316-001', orderNo: 'PB20260316002', guest: '何雨', type: 'camp', parkId: 'p2', seat: 'W07 · 浅滩营位', date: '2026-03-16', amount: 168, reason: '临时有事，提前 2 天取消', state: 'pending', created: '03-16 08:40' },
      { id: 'RF-20260314-002', orderNo: 'PB20260314001', guest: '许安', type: 'camp', parkId: 'p3', seat: 'T05 · 梯田营位', date: '2026-03-14', amount: 288, reason: '天气原因（暴雨预警）', state: 'done', created: '03-13 21:10' },
      { id: 'RF-20260313-003', orderNo: 'PB20260313001', guest: '范晓', type: 'camp', parkId: 'p2', seat: 'W09 · 浅滩营位', date: '2026-03-13', amount: 168, reason: '行程变更', state: 'done', created: '03-12 10:25' },
      { id: 'RF-20260312-004', orderNo: 'PB20260312001', guest: '崔乐', type: 'camp', parkId: 'p1', seat: 'A02 · 湿地营位', date: '2026-03-12', amount: 168, reason: '已在现场使用后申请', state: 'rejected', created: '03-12 22:02' },
      { id: 'RF-20260316-005', orderNo: 'AC20260314001', guest: '许安', type: 'activity', actId: 'a1', parkId: 'p1', seat: '亲子套票 ×2', date: '2026-03-20', amount: 196, reason: '孩子发烧，提前 3 天取消', state: 'pending', created: '03-16 09:05' },
      { id: 'RF-20260315-006', orderNo: 'AC20260313001', guest: '范晓', type: 'activity', actId: 'a3', parkId: 'p1', seat: '亲子套票 ×2', date: '2026-03-22', amount: 100, reason: '行程冲突', state: 'done', created: '03-15 11:32' },
      { id: 'RF-20260314-007', orderNo: 'AC20260316002', guest: '何雨', type: 'activity', actId: 'a4', parkId: 'p3', seat: '双人票 ×1', date: '2026-03-25', amount: 158, reason: '已过免费取消时限', state: 'rejected', created: '03-14 20:18' },
      { id: 'RF-20260317-008', orderNo: 'AC20260318003', guest: '周恬', type: 'activity', actId: 'a0', parkId: 'p1', seat: '亲子套票（1 大 1 小） ×1', date: '2026-03-22', amount: 158, reason: '孩子临时发烧，提前 5 天取消', state: 'pending', created: '03-17 11:20' },
      { id: 'RF-20260316-009', orderNo: 'AC20260316003', guest: '叶琳', type: 'activity', actId: 'a0', parkId: 'p1', seat: '一亩田季卡 ×1', date: '2026-03-28', amount: 1980, reason: '已核销后申请，不在退款范围', state: 'rejected', created: '03-16 18:02' }
    ];
  }

  function buildVerifyLogs() {
    return [
      { at: '2026-03-16 09:41', no: 'PB20260316001', parkId: 'p1', seat: 'B02', staff: '吴涛', ok: true, note: '核销成功，已放行' },
      { at: '2026-03-16 09:38', no: 'PB20260316002', parkId: 'p1', seat: 'B02', staff: '吴涛', ok: false, note: '跨园区：订单属于黄杨河湿地公园' },
      { at: '2026-03-16 09:12', no: 'PB20260315002', parkId: 'p1', seat: 'A01', staff: '吴涛', ok: false, note: '重复核销：该码已于 03-15 10:20 核销' },
      { at: '2026-03-15 10:20', no: 'PB20260315002', parkId: 'p1', seat: 'A01', staff: '吴涛', ok: true, note: '核销成功，已放行' },
      { at: '2026-03-15 09:05', no: 'PB20260315001', parkId: 'p2', seat: 'W01', staff: '罗嘉明', ok: true, note: '核销成功，已放行' },
      { at: '2026-03-14 09:30', no: 'PB20260314002', parkId: 'p1', seat: 'B03', staff: '吴涛', ok: false, note: '订单已取消，不可核销' },
      { at: '2026-03-13 08:58', no: 'PB20260313002', parkId: 'p1', seat: 'C02', staff: '吴涛', ok: false, note: '订单已过期（使用日期 03-13 已结束）' }
    ];
  }

  function buildLogs() {
    return [
      { at: '2026-03-16 09:52', who: '陈静', role: '超级管理员', act: '地图审批', what: '通过 <b>斗门水乡公园</b> 地图 V2', ip: '10.12.8.31' },
      { at: '2026-03-16 09:41', who: '吴涛', role: '核销员', act: '订单', what: '核销订单 <b>PB20260316001</b>', ip: '172.20.4.66' },
      { at: '2026-03-16 09:20', who: '李伟', role: '园区管理员', act: '地图审批', what: '提交 <b>斗门水乡公园</b> 地图 V3 待审批', ip: '10.12.8.44' },
      { at: '2026-03-16 08:44', who: '李伟', role: '园区管理员', act: '价格调整', what: '设置 <b>斗门水乡公园</b> 3 月周末价 ¥168', ip: '10.12.8.44' },
      { at: '2026-03-15 18:02', who: '陈静', role: '超级管理员', act: '退款', what: '退款 <b>PB20260314001</b> ¥288.00', ip: '10.12.8.31' },
      { at: '2026-03-15 15:30', who: '陈静', role: '超级管理员', act: '账号', what: '新增核销员 <b>何丽</b>（霞山梯田营地）', ip: '10.12.8.31' },
      { at: '2026-03-15 11:12', who: '周敏', role: '审核员', act: '地图审批', what: '驳回 <b>霞山梯田营地</b> 地图 V2：营位重叠', ip: '10.12.8.77' },
      { at: '2026-03-14 20:15', who: '李伟', role: '园区管理员', act: '价格调整', what: '锁定 <b>斗门水乡公园</b> 3 月 18 日排期', ip: '10.12.8.44' },
      { at: '2026-03-14 09:03', who: '罗嘉明', role: '核销员', act: '订单', what: '核销订单 <b>PB20260313001</b>', ip: '172.20.4.72' },
      { at: '2026-03-13 16:48', who: '陈静', role: '超级管理员', act: '账号', what: '停用核销员 <b>何丽</b>', ip: '10.12.8.31' }
    ];
  }

  /* 原型的“当前日期”：活动状态由它 + 上下架状态 + 日期场次推导 */
  var TODAY = '2026-03-22';

  /* 活动状态 = 是否上架 + 日期与场次，不再单独存字段 */
  function actStatus(a) {
    if (!a) return '未开始';
    if (a.offline) return '已下架';
    var dates = (a.dates || []).slice().sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    if (!dates.length) return '未开始';
    var open = dates.filter(function (d) { return d.state === '开放'; });
    if (!open.length) return '已结束';
    var started = open.some(function (d) { return d.date <= TODAY; });
    var remains = open.some(function (d) { return d.date >= TODAY; });
    if (!started) return '未开始';
    return remains ? '进行中' : '已结束';
  }

  function actStatusCls(st) {
    return st === '进行中' ? 'badge--leaf'
      : st === '未开始' ? 'badge--wheat'
      : st === '已下架' ? 'badge--neutral' : 'badge--rust';
  }

  function buildActivities() {
    return [
      {
        id: 'a0', title: '我有一亩田', cat: '平台主打', flagship: true, place: '斗门水乡公园 · 示范稻田',
        range: '2026-03-20 – 04-26', time: '09:00–16:00', limit: 8,
        cover: 'activity-cover.svg', views: 18620,
        desc: '平台主打主题活动：认领属于自己的一亩田，从插秧、管水到收割全程参与，一年四季都有得玩。',
        intro: '「我有一亩田」是本平台的自有主题活动。参与者按季认领一块真实稻田，由本地农人带着完成插秧、' +
          '管水、除草与收割四个环节；每次到场都能带走当季收成（新米、蔬菜或稻草手作）。' +
          '单次体验票适合首次尝试，亲子套票含一大一小与农事工具包，季卡可全程参与并署名认领牌。' +
          '活动在斗门水乡公园的示范稻田举行，风雨照常（改为棚内农事课堂）。',
        tags: ['平台主打', '亲子', '农事', '含工具', '含午餐'],
        gallery: ['activity-cover.svg', 'park-cover-1.svg', 'park-cover-3.svg'],
        sessionStock: 80,
        admins: ['u2'],
        verifiers: ['13800006621', '13900001234'],
        declare: {
          disclaimer: { on: true, text:
            '1. 请按预约日期到场，逾期未到场视为已使用，不予退款。\n' +
            '2. 下田须换穿提供的雨靴，听从农人指引，不得独自进入未开放田块。\n' +
            '3. 未成年人须由监护人全程陪同，监护人对其安全负责。\n' +
            '4. 如遇台风、暴雨闭园，将全额退款或改期并短信通知。'
          },
          health: { on: true, text:
            '1. 本人确认无心脏病、高血压、癫痫、严重哮喘等不宜下田劳作的疾病。\n' +
            '2. 本人及同行人当前未处于发热、呕吐、腹泻等急性病症期。\n' +
            '3. 孕妇、术后恢复期人员及 65 岁以上长者参与前请咨询医生。\n' +
            '4. 如有皮肤过敏、蚊虫过敏或需携带处方药，请在备注中说明。'
          }
        },
        dates: [
          { date: '2026-03-21', time: '09:00–16:00', state: '开放' },
          { date: '2026-03-22', time: '09:00–16:00', state: '开放' },
          { date: '2026-03-28', time: '09:00–16:00', state: '开放' },
          { date: '2026-03-29', time: '09:00–16:00', state: '开放' },
          { date: '2026-04-04', time: '09:00–16:00', state: '开放' },
          { date: '2026-04-05', time: '09:00–16:00', state: '停售' }
        ],
        tiers: [
          { name: '单人体验票', price: 88, stock: 40, sold: 26, state: '在售' },
          { name: '亲子套票（1 大 1 小）', price: 158, stock: 30, sold: 21, state: '在售' },
          { name: '一亩田季卡', price: 1980, stock: 10, sold: 4, state: '在售' }
        ]
      },
      {
        id: 'a1', title: '春耕插秧体验', cat: '亲子', place: '斗门水乡公园 · 示范稻田',        range: '2026-03-20 – 03-29', time: '09:00–11:30', limit: 6,
        cover: 'activity-cover.svg', views: 2841,
        desc: '跟着农人下田插秧，含秧苗、工具与农事讲解，适合 4 岁以上亲子家庭。',
        intro: '在水乡公园的稻田里，跟着当地农人学习插秧：分发秧苗、下水插秧、认识田埂与水渠，' +
          '并观察水田里的小生物。活动结束可品尝一碗新米糖水，每个名额含秧苗、手套、雨靴租借与保险。' +
          '请穿着便于下水的衣物，园区提供冲洗区。',
        tags: ['亲子', '农事', '含工具'],
        gallery: ['activity-cover.svg', 'park-cover-1.svg'],
        sessionStock: 40,
        admins: ['u5'],
        verifiers: ['13800006621'],
        declare: {
          disclaimer: { on: true, text:
            '1. 请按预约日期与场次到场，逾期未到场视为已使用，不予退款。\n' +
            '2. 水田内请穿园区提供的雨靴，禁止奔跑、推搡与独自离队。\n' +
            '3. 4 岁以下儿童不建议参加；儿童须由成人一对一陪同。\n' +
            '4. 雨天改为棚内农事课堂，不另行收费；暴雨闭园则全额退款。'
          },
          health: { on: true, text:
            '1. 本人确认无心脏病、高血压、癫痫、严重哮喘等不宜下水劳作的疾病。\n' +
            '2. 本人及同行儿童当前未处于发热、呕吐、腹泻等急性病症期。\n' +
            '3. 有开放性伤口或皮肤感染者请勿下水。\n' +
            '4. 如有过敏史或需携带药物，请在备注中说明。'
          }
        },
        dates: [
          { date: '2026-03-20', time: '09:00–11:30', state: '开放' },
          { date: '2026-03-21', time: '09:00–11:30', state: '开放' },
          { date: '2026-03-22', time: '09:00–11:30', state: '停售' },
          { date: '2026-03-28', time: '09:00–11:30', state: '开放' },
          { date: '2026-03-29', time: '09:00–11:30', state: '开放' }
        ],
        tiers: [
          { name: '成人票', price: 68, stock: 30, sold: 18, state: '在售' },
          { name: '儿童票', price: 38, stock: 20, sold: 14, state: '在售' },
          { name: '亲子套票', price: 98, stock: 15, sold: 9, state: '在售' }
        ]
      },
      {
        id: 'a2', title: '湿地观鸟晨课', cat: '自然', place: '黄杨河湿地公园 · 芦苇观鸟区',
        range: '2026-03-20 – 03-29', time: '06:30–08:30', limit: 4,
        cover: 'park-cover-2.svg', views: 1726,
        desc: '清晨跟着鸟导在芦苇荡观鸟，提供望远镜与鸟类图鉴。',
        intro: '由本地鸟导带队，沿黄杨河湿地栈道观察白鹭、黑翅长脚鹬等水鸟，讲解候鸟迁徙与湿地保护。' +
          '名额含双筒望远镜、图鉴借用与热豆浆一份。建议穿深色衣物、保持安静，不建议 6 岁以下儿童参加。',
        tags: ['自然', '含器材'],
        gallery: ['park-cover-2.svg'],
        sessionStock: 24,
        admins: ['u5', 'u3'],
        verifiers: ['13900001234'],
        declare: {
          disclaimer: { on: true, text:
            '1. 请按预约场次到场（06:30 集合），迟到不单独延长行程。\n' +
            '2. 全程保持安静，不追逐、不投喂鸟类，禁止使用无人机。\n' +
            '3. 望远镜与图鉴为借用物资，损坏需按价赔偿。\n' +
            '4. 出发前遇雷雨或大风预警将取消并全额退款。'
          },
          health: { on: true, text:
            '1. 本人确认无严重心肺疾病，可完成约 2 小时的缓步行走。\n' +
            '2. 本人当前未处于感冒发热等急性病症期。\n' +
            '3. 不建议 6 岁以下儿童参加；长者参与请评估体力。\n' +
            '4. 如有夜间视力障碍或需携带药物，请在备注中说明。'
          }
        },
        dates: [
          { date: '2026-03-20', time: '06:30–08:30', state: '开放' },
          { date: '2026-03-21', time: '06:30–08:30', state: '开放' },
          { date: '2026-03-22', time: '06:30–08:30', state: '停售' },
          { date: '2026-03-28', time: '06:30–08:30', state: '开放' }
        ],
        tiers: [
          { name: '单人票', price: 45, stock: 24, sold: 9, state: '在售' },
          { name: '双人票', price: 80, stock: 12, sold: 5, state: '在售' }
        ]
      },
      {
        id: 'a3', title: '稻田手作市集', cat: '手作', place: '斗门水乡公园 · 稻田市集区',
        range: '2026-03-21 – 03-29', time: '14:00–17:00', limit: 6,
        free: true,
        cover: 'activity-cover.svg', views: 966,
        desc: '稻田边的周末市集，免费入场，扎染、草编与米食手作一次玩够。',
        intro: '市集设在稻田边的林荫步道，20 个摊位分成扎染、草编、米食三个区域，免费入场，可加购材料包任选体验。' +
          '现场设休息区与儿童游乐角，雨天照常（棚内举行）。',
        tags: ['手作', '周末', '免费入场', '雨天照常'],
        gallery: ['activity-cover.svg', 'park-cover-3.svg'],
        sessionStock: 60,
        admins: ['u2'],
        verifiers: [],
        declare: {
          disclaimer: { on: true, text:
            '1. 免费入场仍需按预约日期到场，逾期二维码失效。\n' +
            '2. 使用剪刀、刻刀等手作工具时请听从摊位老师指导，儿童须由成人陪同。\n' +
            '3. 材料包一人一份，成品请自行妥善保管。\n' +
            '4. 市集雨天改在棚内照常举行，不单独退款。'
          },
          health: { on: false, text:
            '1. 本人及同行人当前未处于发热、呕吐、腹泻等急性病症期。\n' +
            '2. 如有过敏史，请在参与手作前告知摊位老师。'
          }
        },
        dates: [
          { date: '2026-03-21', time: '14:00–17:00', state: '开放' },
          { date: '2026-03-22', time: '14:00–17:00', state: '开放' },
          { date: '2026-03-29', time: '14:00–17:00', state: '开放' }
        ],
        tiers: [
          { name: '免费入场票', price: 0, stock: 80, sold: 20, state: '在售' },
          { name: '手作材料包', price: 50, stock: 30, sold: 11, state: '在售' }
        ]
      },
      {
        id: 'a4', title: '星空露营夜谈', cat: '夜游', place: '霞山梯田营地 · 观景梯台',
        range: '2026-03-24 – 03-26', time: '19:00–21:30', limit: 4,
        cover: 'park-cover-3.svg', views: 5120,
        desc: '梯田营地的夜间观察与故事会，含热饮与星图。',
        intro: '从梯田观景平台出发，先用指星笔认识当季星座，再围坐分享本地村落故事，提供热饮与星图卡。' +
          '名额含营地夜间入场与保险；夜间山路无路灯，建议携带手电并穿防滑鞋。',
        tags: ['夜游', '含热饮'],
        gallery: ['park-cover-3.svg'],
        sessionStock: 16,
        admins: [],
        verifiers: ['13900001234'],
        declare: {
          disclaimer: { on: true, text:
            '1. 请于 19:00 前到达梯田观景平台集合，迟到不单独延长行程。\n' +
            '2. 夜间山路无路灯，请携带手电、穿防滑鞋，全程跟随领队。\n' +
            '3. 观星时请勿使用强光手电直射他人或镜头。\n' +
            '4. 遇阴雨或大风取消活动，全额退款或改期。'
          },
          health: { on: true, text:
            '1. 本人确认无心脏病、癫痫、严重哮喘等不宜夜间登山活动的疾病。\n' +
            '2. 本人当前未处于感冒发热等急性病症期。\n' +
            '3. 孕妇、术后恢复期人员及 65 岁以上长者不建议参加。\n' +
            '4. 如有夜间视力障碍或需服药，请在备注中说明。'
          }
        },
        dates: [
          { date: '2026-03-24', time: '19:00–21:30', state: '开放' },
          { date: '2026-03-25', time: '19:00–21:30', state: '停售' },
          { date: '2026-03-26', time: '19:00–21:30', state: '开放' }
        ],
        tiers: [
          { name: '单人票', price: 88, stock: 16, sold: 13, state: '在售' },
          { name: '双人票', price: 158, stock: 8, sold: 6, state: '停售' }
        ]
      }
    ];
  }

  /* ---------- 活动内容 / 排期的派生展示 ---------- */
  function actSortedDates(a) {
    return (a.dates || []).slice().sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; });
  }

  function fmtDateRange(list) {
    if (!list.length) return '未排期';
    var f = list[0], l = list[list.length - 1];
    if (f === l) return f;
    return f + ' – ' + (f.slice(0, 4) === l.slice(0, 4) ? l.slice(5) : l);
  }

  function actRange(a) {
    return fmtDateRange(actSortedDates(a).map(function (d) { return d.date; }));
  }

  function actTime(a) {
    var seen = {}, out = [];
    actSortedDates(a).forEach(function (d) {
      if (d.time && !seen[d.time]) { seen[d.time] = 1; out.push(d.time); }
    });
    return out.length ? out.join('、') : '待定';
  }

  function actOpenDates(a) {
    return actSortedDates(a).filter(function (d) { return d.state === '开放'; });
  }

  function actTierRange(a) {
    var on = (a.tiers || []).filter(function (t) { return t.state === '在售'; });
    if (!on.length) return '暂无在售票种';
    var prices = on.map(function (t) { return t.price; });
    var min = Math.min.apply(null, prices), max = Math.max.apply(null, prices);
    return min === max ? '¥' + min : '¥' + min + ' 起';
  }


  var ACTIVITIES = buildActivities();

  /* 后台用户池：系统管理员在「用户管理」把用户分配到活动 / 公园 */
  var ADMIN_USERS = [
    { id: 'u1', name: '陈静', phone: '13800000001', role: '超级管理员' },
    { id: 'u2', name: '李伟', phone: '13800000002', role: '园区管理员' },
    { id: 'u3', name: '周敏', phone: '13800000003', role: '审核员' },
    { id: 'u4', name: '吴涛', phone: '13800000004', role: '核销员' },
    { id: 'u5', name: '罗嘉明', phone: '13800000005', role: '活动管理员' },
    { id: 'u6', name: '林小满', phone: '13800006621', role: '核销员' },
    { id: 'u7', name: '何丽', phone: '13900001234', role: '核销员' }
  ];

  var ADMIN_USERS_SEED = clone(ADMIN_USERS);

  function userById(id) {
    return ADMIN_USERS.filter(function (u) { return u.id === id; })[0] || null;
  }

  function phoneOwner(phone) {
    return ADMIN_USERS.filter(function (u) { return u.phone === phone; })[0] || null;
  }

  /* 管理员 / 核销员都存在实体上：activity.admins / activity.verifiers */
  function allEntities() {
    return ACTIVITIES.map(function (a) { return { kind: 'act', id: a.id, title: a.title, obj: a }; })
      .concat(PARKS.map(function (p) { return { kind: 'park', id: p.id, title: p.name, obj: p }; }));
  }

  function entitiesOfUser(userId) {
    return {
      acts: ACTIVITIES.filter(function (a) { return (a.admins || []).indexOf(userId) > -1; }),
      parks: PARKS.filter(function (p) { return (p.admins || []).indexOf(userId) > -1; })
    };
  }

  function ensureEntityFields() {
    allEntities().forEach(function (e) {
      if (!e.obj.admins) e.obj.admins = [];
      if (!e.obj.verifiers) e.obj.verifiers = [];
      if (!e.obj.rules) {
        e.obj.rules = {
          payMinutes: RULES_DEFAULT.payMinutes,
          cancelHours: RULES_DEFAULT.cancelHours,
          signMode: RULES_DEFAULT.signMode,
          required: RULES_DEFAULT.required
        };
      }
      if (!e.obj.declare) {
        e.obj.declare = {
          disclaimer: { on: true, text: DEFAULT_DECLARE.disclaimer },
          health: { on: true, text: DEFAULT_DECLARE.health }
        };
      }
    });
  }

  /* 核销员统一成 { phone, name }，兼容早期的纯手机号数组 */
  function normVerifiers(list) {
    return (list || []).map(function (v) {
      if (v && typeof v === 'object') {
        var owner = phoneOwner(v.phone);
        return { phone: String(v.phone || ''), name: (owner ? owner.name : v.name) || '' };
      }
      var u = phoneOwner(String(v));
      return { phone: String(v), name: u ? u.name : '' };
    }).filter(function (v) { return v.phone; });
  }

  function buildVersions() {
    return {
    p1: [
      { v: 'V3', state: 'pending', by: '李伟', at: '2026-03-16 09:20', summary: '新增 C03 家庭营位，调整 A06 为锁定区',
        map: 'park-map-1.svg',
        diff: [
          { type: '新增', cls: 'diff--add', text: 'C03 家庭营位（多边形）' },
          { type: '新增', cls: 'diff--add', text: 'B04 观鸟营位（矩形）' },
          { type: '修改', cls: 'diff--mod', text: 'A06 由可预约改为锁定（施工中）' },
          { type: '删除', cls: 'diff--del', text: '旧版 A07（与步道重叠）' }
        ] },
      { v: 'V2', state: 'active', by: '李伟', at: '2026-02-20 14:05', summary: '重绘步道，补齐卫生间与出入口标注',
        map: 'park-map-1.svg', diff: [] },
      { v: 'V1', state: 'archived', by: '陈静', at: '2026-01-05 10:30', summary: '初版地图，12 个营位',
        map: 'park-map-1.svg', diff: [] }
    ],
    p2: [
      { v: 'V3', state: 'pending', by: '罗嘉明', at: '2026-03-15 17:40',
        summary: '底图改为 1.1 公里带状图，重划 A–E 五个营区共 40 个营位',
        map: 'park-map-2.svg',
        diff: [
          { type: '新增', cls: 'diff--add', text: '入口草坪区 A01–A08、芦苇观鸟区 B01–B08' },
          { type: '新增', cls: 'diff--add', text: '亲水栈道区 C01–C08、林荫安静区 D01–D08、浅滩骑行区 E01–E08' },
          { type: '修改', cls: 'diff--mod', text: '底图由 1200 × 800 改为 1120 × 240 带状，支持缩放平移编辑' },
          { type: '修改', cls: 'diff--mod', text: '东 / 西出入口与两处卫生间随带状路径重新定位' }
        ] },
      { v: 'V2', state: 'active', by: '李伟', at: '2026-02-20 14:05', summary: '补齐观鸟栈道与两处卫生间标注',
        map: 'park-map-2.svg', diff: [] },
      { v: 'V1', state: 'archived', by: '陈静', at: '2026-02-02 09:12', summary: '初版地图，16 个营位',
        map: 'park-map-2.svg', diff: [] }
    ],
    p3: [
      { v: 'V1', state: 'active', by: '陈静', at: '2026-02-14 11:00', summary: '初版地图，9 个梯田营位',
        map: 'park-map-3.svg', diff: [] }
    ]
    };
  }

  var VERSIONS = buildVersions();

  var VER_STATE = {
    pending: { label: '待审批', cls: 'badge--wheat' },
    active: { label: '已生效', cls: 'badge--leaf' },
    archived: { label: '已归档', cls: 'badge--neutral' },
    rejected: { label: '已驳回', cls: 'badge--rust' }
  };

  /* 运行期状态 */
  var state = {
    view: 'dash',
    role: 'super',
    orders: buildOrders().concat(buildActOrders()),
    refunds: buildRefunds(),
    verifyLogs: buildVerifyLogs(),
    logs: buildLogs(),
    parkId: 'p1',
    parkTab: 'content',
    orderStatus: 'all',
    refundStatus: 'pending',
    actCat: 'all',
    aeTab: 'content',
    verPark: 'p2',
    verIndex: 0,
    selectedSeat: null,
    editorPark: 'p2',
    priceSeat: null,
    tool: 'select',
    schMonth: 2,      // 0-based，演示固定 2026 年
    schYear: 2026,
    schDay: 16,
    stock: {},
    pendingRefund: null,
    pendingVersion: null,
    assignUser: null
  };

  /* ------------------------------------------------------------------
     工具
     ------------------------------------------------------------------ */

  function money(n) {
    return '¥' + Number(n).toLocaleString('zh-CN');
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function icon(id, cls) {
    return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  function emptyRow(cols, title, desc) {
    return '<tr><td colspan="' + cols + '">' +
      '<div class="state" style="padding:var(--sp-8) 0">' +
        '<span class="state__icon">' + icon('i-search', 'icon--lg') + '</span>' +
        '<div class="state__title">' + title + '</div>' +
        '<p class="state__desc">' + desc + '</p>' +
      '</div></td></tr>';
  }

  function badge(text, cls) {
    return '<span class="badge ' + cls + '">' + text + '</span>';
  }

  function orderBadge(status) {
    var s = ORDER_STATUS[status] || ORDER_STATUS.unused;
    return badge(s.label, s.cls);
  }

  /* 子页面归属哪个导航项：活动页归活动管理，营地页归公园管理 */
  function navViewOf(view) {
    if (view === 'act') return 'acts';
    if (view === 'park') return state.role === 'staff' ? 'park' : 'parks';
    return view;
  }

  /* ------------------------------------------------------------------
     视图切换
     ------------------------------------------------------------------ */

  function go(view) {
    if (!VIEW_META[view]) return;
    state.view = view;
    $$('.ad-view').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-view') === view);
    });
    var navView = navViewOf(view);
    $$('.ad-nav__item').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-view') === navView);
    });
    $('#crumb-cur').textContent = VIEW_META[view];
    document.title = VIEW_META[view] + ' · 斗留位后台原型';
    window.scrollTo({ top: 0, behavior: window.UI.reduceMotion ? 'auto' : 'smooth' });

    if (view === 'dash') renderDashboard();
    if (view === 'parks') renderParks();
    if (view === 'park') renderParkWorkspace();
    if (view === 'acts') renderActs();
    if (view === 'act') renderActWorkspace();
    if (view === 'home') renderHomeDecor();
    if (view === 'users') renderUsers();
    if (view === 'logs') renderLogs();

    playEnter(view);
  }

  /* 视图入场编排：重播 CSS 动画并让 KPI 数字滚动 */
  function playEnter(view) {
    var el = $('.ad-view[data-view="' + view + '"]');
    if (!el) return;
    el.classList.remove('is-entering');
    void el.offsetWidth;
    el.classList.add('is-entering');
    window.UI.countUp(el);
  }

  /* ------------------------------------------------------------------
     角色切换（用于演示权限差异）
     ------------------------------------------------------------------ */

  function applyRole(role) {
    state.role = role;
    var user = ROLE_USERS[role];
    var roleName = ROLE_NAMES[role];

    $('#side-role').textContent = roleName;
    $('#top-role').textContent = roleName;
    $('#top-name').textContent = user.name;
    $$('.ad-avatar .avatar').forEach(function (el) { el.textContent = user.initial; });
    $$('.ad-user .avatar').forEach(function (el) { el.textContent = user.initial; });

    var currentAllowed = false;
    var navView = navViewOf(state.view);
    $$('.ad-nav__item').forEach(function (el) {
      var roles = (el.getAttribute('data-roles') || '').split(',');
      var allowed = roles.indexOf(role) > -1;
      el.hidden = !allowed;
      el.style.display = allowed ? '' : 'none';
      if (allowed && el.getAttribute('data-view') === navView) currentAllowed = true;
    });

    if (!currentAllowed) go('dash');
    else if (state.view === 'park') renderParkWorkspace();

    if (role === 'staff') {
      toast('核销员仅可访问工作台与露营核销', 'info');
    } else if (role === 'act') {
      toast('活动管理员只看到活动管理：可维护活动并添加核销员', 'info');
    } else if (role === 'audit') {
      toast('审核员可审批地图版本，但不能编辑地图', 'info');
    } else {
      toast('已切换为' + roleName, 'ok');
    }
    updateBadges();
  }

  function updateBadges() {
    var pendingVer = 0;
    Object.keys(VERSIONS).forEach(function (k) {
      VERSIONS[k].forEach(function (v) { if (v.state === 'pending') pendingVer++; });
    });
    var bv = $('#nav-badge-ver');
    if (bv) {
      bv.textContent = pendingVer;
      bv.style.display = pendingVer ? '' : 'none';
    }
  }

  /* ------------------------------------------------------------------
     图表（纯 SVG，轻量）
     ------------------------------------------------------------------ */

  function chartFrame(w, h, max, labels, gridCount) {
    var padL = 34, padR = 8, padT = 10, padB = 24;
    var innerW = w - padL - padR;
    var innerH = h - padT - padB;
    var out = '';
    for (var i = 0; i <= gridCount; i++) {
      var y = padT + (innerH / gridCount) * i;
      out += '<line class="grid-line" x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '"/>';
      var val = Math.round(max - (max / gridCount) * i);
      out += '<text x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end">' + val + '</text>';
    }
    labels.forEach(function (label, idx) {
      var x = padL + (innerW / labels.length) * (idx + 0.5);
      out += '<text x="' + x.toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle">' + label + '</text>';
    });
    return { padL: padL, padR: padR, padT: padT, padB: padB, innerW: innerW, innerH: innerH, svg: out };
  }

  /* ------------------------------------------------------------------
     01 运营工作台：跨实体的横向概览，点进去即进入实体自己的页面
     ------------------------------------------------------------------ */

  function actOverview(a) {
    var orders = actOrdersOf(a.id);
    var sold = (a.tiers || []).reduce(function (n, t) { return n + (Number(t.sold) || 0); }, 0);
    var stock = (a.tiers || []).reduce(function (n, t) { return n + (Number(t.stock) || 0); }, 0);
    var pending = orders.filter(function (o) { return o.status === 'unused'; })
      .reduce(function (n, o) { return n + o.qty; }, 0);
    var revenue = orders.filter(function (o) { return o.status === 'unused' || o.status === 'used'; })
      .reduce(function (n, o) { return n + o.amount; }, 0);
    return { orders: orders, sold: sold, stock: stock, pending: pending, revenue: revenue };
  }

  function renderDashboard() {
    var camps = PARKS.map(function (p) { return { p: p, st: parkSeatStats(p.id) }; });
    var acts = ACTIVITIES.map(function (a) {
      var o = actOverview(a);
      o.a = a;
      return o;
    });

    var liveActs = acts.filter(function (x) { return x.a.state !== '已下架'; });
    var liveParks = camps.filter(function (x) { return x.p.status === 'online'; });
    var campPending = camps.reduce(function (n, x) { return n + x.st.pending; }, 0);
    var actPending = acts.reduce(function (n, x) { return n + x.pending; }, 0);

    var pendingVers = [];
    Object.keys(VERSIONS).forEach(function (pid) {
      VERSIONS[pid].forEach(function (v) {
        if (v.state === 'pending') pendingVers.push({ pid: pid, v: v });
      });
    });
    var pendingRefunds = state.refunds.filter(function (r) { return r.state === 'pending'; });

    /* KPI */
    $('#dash-kpi-acts').innerHTML = liveActs.length + '<small>个</small>';
    $('#dash-kpi-acts-foot').textContent = '共 ' + acts.length + ' 个活动 · ' +
      acts.filter(function (x) { return x.a.state === '未开始'; }).length + ' 个未开始';
    $('#dash-kpi-parks').innerHTML = liveParks.length + '<small>个</small>';
    $('#dash-kpi-parks-foot').textContent = '共 ' + camps.length + ' 个营地 · ' +
      camps.reduce(function (n, x) { return n + x.st.total; }, 0) + ' 个营位';
    $('#dash-kpi-pending').innerHTML = (campPending + actPending) + '<small>单</small>';
    $('#dash-kpi-pending-foot').textContent = '营地 ' + campPending + ' 单 · 活动 ' + actPending + ' 单';
    $('#dash-kpi-todo').innerHTML = (pendingVers.length + pendingRefunds.length) + '<small>项</small>';
    $('#dash-kpi-todo-foot').textContent = '退款 ' + pendingRefunds.length + ' 笔 · 地图审批 ' + pendingVers.length + ' 个';

    /* 营地概览 */
    $('#dash-parks').innerHTML = camps.length ? camps.map(function (x) {
      var p = x.p;
      return '<tr>' +
        '<td><div class="cell-main__name">' + esc(p.name) + '</div>' +
          '<div class="cell-main__meta">' + p.code + ' · ' + p.mode + '</div></td>' +
        '<td class="is-num">' + x.st.total + '</td>' +
        '<td class="is-num">' + x.st.orders + '</td>' +
        '<td class="is-num">' + x.st.pending + '</td>' +
        '<td class="is-num">' + money(x.st.revenue) + '</td>' +
        '<td>' + (p.status === 'online' ? badge('营业中', 'badge--leaf') : badge('已下架', 'badge--neutral')) + '</td>' +
        '<td><button class="link-btn" type="button" data-park-jump="' + p.id + '" data-park-tab="orders">进入管理</button></td>' +
      '</tr>';
    }).join('') : emptyRow(7, '还没有营地', '到「公园管理」新增第一个营地。');

    /* 活动概览 */
    $('#dash-acts').innerHTML = acts.length ? acts.map(function (x) {
      var a = x.a;
      var st = actStatus(a);
      var stateCls = actStatusCls(st);
      return '<tr>' +
        '<td><div class="cell-main__name">' + esc(a.title) + '</div>' +
          '<div class="cell-main__meta">' + esc(a.cat) + '</div></td>' +
        '<td>' + badge(st, stateCls) + '</td>' +
        '<td class="is-num">' + x.sold + ' / ' + x.stock + '</td>' +
        '<td class="is-num">' + x.pending + '</td>' +
        '<td class="is-num">' + money(x.revenue) + '</td>' +
        '<td><button class="link-btn" type="button" data-act-jump="' + a.id + '" data-act-tab="orders">进入管理</button></td>' +
      '</tr>';
    }).join('') : emptyRow(6, '还没有活动', '到「活动管理」新建第一个主题活动。');

    /* 待处理事项 */
    var todos = [];
    pendingVers.forEach(function (item) {
      todos.push({
        icon: 'i-layers', cls: 'todo__icon--warn',
        title: parkById(item.pid).name + ' 地图 ' + item.v.v + ' 待审批',
        meta: item.v.by + ' · ' + item.v.at + ' · ' + item.v.summary,
        label: '去审批', kind: 'park', id: item.pid, tab: 'map'
      });
    });
    pendingRefunds.forEach(function (r) {
      var isAct = r.type === 'activity';
      todos.push({
        icon: 'i-wallet', cls: 'todo__icon--danger',
        title: (isAct ? actById(r.actId).title : parkById(r.parkId).name) + ' · 退款待处理',
        meta: r.orderNo + ' · ' + money(r.amount) + ' · ' + r.guest + ' · ' + r.reason,
        label: '去处理', kind: isAct ? 'act' : 'park',
        id: isAct ? r.actId : r.parkId, tab: 'refunds'
      });
    });

    $('#dash-todo-count').textContent = todos.length + ' 项';
    $('#dash-todo').innerHTML = todos.length ? todos.map(function (t) {
      var attr = t.kind === 'act'
        ? 'data-act-jump="' + t.id + '" data-act-tab="' + t.tab + '"'
        : 'data-park-jump="' + t.id + '" data-park-tab="' + t.tab + '"';
      return '<div class="todo">' +
        '<span class="todo__icon ' + t.cls + '">' + icon(t.icon, 'icon--sm') + '</span>' +
        '<div class="todo__body">' +
          '<div class="todo__title">' + esc(t.title) + '</div>' +
          '<div class="todo__meta">' + esc(t.meta) + '</div>' +
        '</div>' +
        '<button class="link-btn" type="button" ' + attr + '>' + t.label + '</button>' +
      '</div>';
    }).join('') : '<div class="state" style="padding:var(--sp-6) 0">' +
        '<div class="state__title">没有待处理事项</div>' +
        '<p class="state__desc">地图审批与退款申请都已处理完毕。</p></div>';

    /* 营收排行：活动 + 营地 */
    var rank = camps.map(function (x) {
      return { name: '营地 · ' + x.p.name, value: x.st.revenue };
    }).concat(acts.map(function (x) {
      return { name: '活动 · ' + x.a.title, value: x.revenue };
    })).filter(function (r) { return r.value > 0; })
      .sort(function (x, y) { return y.value - x.value; })
      .slice(0, 6);

    if (rank.length) {
      var rankMax = rank[0].value || 1;
      $('#dash-rank').innerHTML = rank.map(function (r, i) {
        return '<div class="rank">' +
          '<span class="rank__no' + (i < 3 ? ' rank__no--top' : '') + '">' + (i + 1) + '</span>' +
          '<div><div class="rank__name">' + esc(r.name) + '</div>' +
          '<div class="rank__bar"><span class="rank__fill" style="width:' +
            Math.max(4, Math.round(r.value / rankMax * 100)) + '%"></span></div></div>' +
          '<span class="rank__val">' + money(r.value) + '</span>' +
        '</div>';
      }).join('');
    } else {
      $('#dash-rank').innerHTML = '<div class="state" style="padding:var(--sp-6) 0">' +
        '<div class="state__title">暂无营收数据</div>' +
        '<p class="state__desc">产生第一笔有效订单后即可对比各实体的营收。</p></div>';
    }
  }

  /* ------------------------------------------------------------------
     02 公园管理
     ------------------------------------------------------------------ */

  /* 图文内容完整度：一句话简介 / 详细介绍 / 配图相册 / 亮点标签 */
  function parkContent(p) {
    var checks = [
      !!(p.desc && p.desc.trim()),
      !!(p.intro && p.intro.trim()),
      (p.gallery || []).length >= 2,
      (p.tags || []).length > 0
    ];
    var done = checks.filter(Boolean).length;
    return { done: done, total: checks.length, ok: done === checks.length };
  }

  /* 公园列表与活动列表同一套卡片样式：只负责选择营地 */
  function renderParks() {
    var kw = ($('#park-search').value || '').trim().toLowerCase();
    var status = $('#park-status').value;
    var list = PARKS.filter(function (p) {
      var hitKw = !kw || (p.name + ' ' + p.code + ' ' + p.addr).toLowerCase().indexOf(kw) > -1;
      var hitStatus = status === 'all' || p.status === status;
      return hitKw && hitStatus;
    });

    $('#park-count').textContent = list.length;
    $('#park-total').textContent = PARKS.length;

    if (!list.length) {
      $('#park-cards').innerHTML = '<div class="act-cards__empty">没有匹配的营地，试试调整关键词或状态筛选。</div>';
      return;
    }

    list.sort(function (x, y) {
      if (x.status !== y.status) return x.status === 'online' ? -1 : 1;
      return 0;
    });

    $('#park-cards').innerHTML = list.map(function (p) {
      var online = p.status === 'online';
      var c = parkContent(p);
      var vs = VERSIONS[p.id] || [];
      var cur = vs[0];
      var vsState = cur ? (VER_STATE[cur.state] || VER_STATE.pending) : null;
      var st = parkSeatStats(p.id);
      return '<article class="act-card2" data-park-open="' + p.id + '">' +
        '<div class="act-card2__cover">' +
          '<img src="../assets/img/' + p.cover + '" alt="' + esc(p.name) + ' 封面"/>' +
          '<span class="act-card2__cat">' + esc(p.mode) + '</span>' +
          '<span class="act-card2__state">' +
            badge(online ? '营业中' : '已下架', online ? 'badge--leaf' : 'badge--neutral') +
          '</span>' +
        '</div>' +
        '<div class="act-card2__body">' +
          '<div class="act-card2__head">' +
            '<h3 class="act-card2__title">' + esc(p.name) + '</h3>' +
            badge(c.ok ? '图文完整' : '待完善', c.ok ? 'badge--leaf' : 'badge--wheat') +
          '</div>' +
          '<p class="act-card2__desc">' + (p.desc ? esc(p.desc) : '<span class="u-faint">尚未填写一句话简介</span>') + '</p>' +
          '<div class="act-card2__tags">' +
            (p.tags || []).map(function (t) { return '<span class="chip chip--xs">' + esc(t) + '</span>'; }).join('') +
          '</div>' +
          '<dl class="act-card2__meta">' +
            '<div><dt>编号</dt><dd>' + p.code + ' · ' + esc(p.addr) + '</dd></div>' +
            '<div><dt>营业</dt><dd>' + p.hours + ' · ' + p.seatCount + ' 个营位</dd></div>' +
            '<div><dt>地图</dt><dd>' + (cur
              ? cur.v + ' · ' + vsState.label + ' · 共 ' + vs.length + ' 个版本'
              : '<span class="u-faint">尚未上传地图</span>') + '</dd></div>' +
            '<div><dt>订单</dt><dd>' + st.orders + ' 单 · 待核销 ' + st.pending + ' · 核销员 ' + (p.verifiers || []).length + ' 人</dd></div>' +
          '</dl>' +
          '<div class="act-card2__foot">' +
            '<span class="act-card2__score">图文完整度 ' + c.done + '/' + c.total + '</span>' +
            '<div class="row-actions">' +
              '<button class="btn btn--primary btn--sm" type="button" data-park-open="' + p.id + '">进入管理</button>' +
              '<button class="link-btn ' + (online ? 'link-btn--muted' : '') + '" type="button" data-park-toggle="' + p.id + '">' +
                (online ? '下架' : '上架') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* 列表里的地图 / 排期摘要 */
  function mapCell(p) {
    var vs = VERSIONS[p.id] || [];
    var cur = vs[0];
    if (!cur) return '<span class="u-faint">暂无地图</span>';
    var s = VER_STATE[cur.state] || VER_STATE.pending;
    return badge(cur.v, s.cls) +
      '<div class="cell-main__meta">' + s.label + ' · ' + (SEATS[p.id] || []).length + ' 个营位</div>';
  }

  /* ------------------------------------------------------------------
     03 营地工作台（每个营地独立页面）
     ------------------------------------------------------------------ */

  var PARK_TABS = ['content', 'team', 'map', 'editor', 'seats', 'schedule', 'orders', 'verify', 'refunds', 'report'];

  var PARK_TAB_ROLES = {
    content: ['super', 'park'],
    team: ['super', 'park'],
    map: ['super', 'park', 'audit'],
    editor: ['super', 'park'],
    seats: ['super', 'park'],
    schedule: ['super', 'park'],
    orders: ['super', 'park', 'audit'],
    verify: ['super', 'park', 'staff'],
    refunds: ['super', 'park'],
    report: ['super', 'park', 'audit']
  };

  function parkTabsForRole() {
    return PARK_TABS.filter(function (t) { return PARK_TAB_ROLES[t].indexOf(state.role) > -1; });
  }

  function campOrdersOf(pid) {
    return state.orders.filter(function (o) {
      return o.type !== 'activity' && o.parkId === pid;
    });
  }

  function parkSeatStats(pid) {
    var seats = SEATS[pid] || [];
    var orders = campOrdersOf(pid);
    var open = seats.filter(function (s) { return s.state === 'ok'; }).length;
    var pending = orders.filter(function (o) { return o.status === 'unused'; }).length;
    var verified = orders.filter(function (o) { return o.status === 'used'; }).length;
    var revenue = orders.filter(function (o) { return o.status === 'unused' || o.status === 'used'; })
      .reduce(function (n, o) { return n + o.amount; }, 0);
    return { total: seats.length, open: open, orders: orders.length, pending: pending, verified: verified, revenue: revenue };
  }

  /* 所有公园选择器跟随当前营地，并隐藏在页头之外 */
  function applyParkScope() {
    var pid = state.parkId;
    ['#ver-park', '#ed-park', '#seat-park', '#sch-park', '#order-park', '#verify-park'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      if (el.querySelector('option[value="' + pid + '"]')) el.value = pid;
      el.hidden = true;
      el.setAttribute('aria-hidden', 'true');
      el.tabIndex = -1;
    });
    state.editorPark = pid;
    state.verPark = pid;
  }

  function openParkWorkspace(id, tab) {
    var p = id ? FIND_PARK(id) : null;
    if (!p) p = parkById(state.parkId) || PARKS[0];
    if (!p) return;
    state.parkId = p.id;
    state.parkTab = tab || state.parkTab || 'content';
    go('park');
  }

  function renderParkWorkspace() {
    var p = parkById(state.parkId) || PARKS[0];
    if (!p) return;
    state.parkId = p.id;

    var st = parkSeatStats(p.id);
    var vers = (VERSIONS[p.id] || []).length;

    $('#pk-cover').src = '../assets/img/' + p.cover;
    $('#pk-title').textContent = p.name;
    $('#pk-sub').textContent = p.code + ' · ' + p.addr + ' · ' + p.hours + ' · ' + p.mode +
      (p.status === 'online' ? '' : ' · 已下架');

    $('#pk-switch').innerHTML = PARKS.map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === p.id ? ' selected' : '') + '>' + esc(x.name) + '</option>';
    }).join('');

    var statusBtn = $('#pk-toggle-status');
    if (statusBtn) {
      var online = p.status === 'online';
      statusBtn.className = 'btn btn--sm ' + (online ? 'btn--danger-solid' : 'btn--primary');
      statusBtn.innerHTML = (online ? icon('i-warning', 'icon--sm') : icon('i-check', 'icon--sm')) +
        (online ? '下架营地' : '上架营地');
    }
    var contentToggle = $('#pk-toggle-status-from-content');
    if (contentToggle) {
      contentToggle.textContent = p.status === 'online' ? '下架营地' : '上架营地';
    }
    $('#pk-kpi-seats').textContent = st.total + ' 个';
    $('#pk-kpi-open').textContent = st.open + ' 个';
    $('#pk-kpi-pending').textContent = st.pending + ' 单';
    $('#pk-kpi-revenue').textContent = money(st.revenue);

    $('#pk-count-map').textContent = vers;
    $('#pk-count-seats').textContent = st.total;
    $('#pk-count-orders').textContent = st.orders;
    $('#pk-count-verify').textContent = st.verified;
    $('#pk-count-verifiers').textContent = normVerifiers(p.verifiers).length;
    $('#pk-count-refunds').textContent = state.refunds.filter(function (r) {
      return r.type === 'camp' && r.parkId === p.id && r.state === 'pending';
    }).length;
    if ($('#pk-foot-note')) {
      $('#pk-foot-note').textContent = p.code + ' · ' + st.total + ' 个营位 · ' + st.orders + ' 笔露营订单 · ' + vers + ' 个地图版本';
    }

    var allowed = parkTabsForRole();
    if (allowed.indexOf(state.parkTab) < 0) state.parkTab = allowed[0] || 'map';
    $$('#pk-tabs [data-pktab]').forEach(function (b) {
      var t = b.getAttribute('data-pktab');
      b.hidden = allowed.indexOf(t) < 0;
    });

    applyParkScope();
    switchParkTab(state.parkTab);
  }

  /* 切换页签后把页签条对齐到固定顶栏下方，避免上半屏内容被裁切 */
  function alignTabStrip(sel) {
    var strip = document.querySelector(sel);
    if (!strip) return;
    var bar = document.querySelector('.ad-topbar');
    var offset = (bar ? bar.getBoundingClientRect().height : 0) + 10;
    var top = strip.getBoundingClientRect().top;
    if (top < offset - 2 || top > window.innerHeight * 0.5) {
      window.scrollTo(0, Math.max(0, window.scrollY + top - offset));
    }
  }

  function switchParkTab(tab) {
    if (PARK_TABS.indexOf(tab) < 0) tab = 'map';
    state.parkTab = tab;
    $$('#pk-tabs [data-pktab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-pktab') === tab);
    });
    $$('.pk-pane').forEach(function (pane) {
      pane.classList.toggle('is-active', pane.id === 'pk-pane-' + tab);
    });
    renderParkPane(tab);
    alignTabStrip('#pk-tabs');
  }

  function renderParkPane(tab) {
    if (tab === 'content') renderParkContent();
    if (tab === 'team') renderParkTeam();
    if (tab === 'map') renderVersions();
    else if (tab === 'editor') renderEditor();
    else if (tab === 'seats') renderSeats();
    else if (tab === 'schedule') renderSchedule();
    else if (tab === 'orders') renderOrders();
    else if (tab === 'verify') renderVerifyLogs();
    else if (tab === 'refunds') renderEntityRefunds('camp');
    else if (tab === 'report') renderEntityReport('camp');
  }

  /* ------------------------------------------------------------------
     03.1 地图版本与审批
     ------------------------------------------------------------------ */

  function renderVersions() {
    var parkId = $('#ver-park').value;
    state.verPark = parkId;
    var list = VERSIONS[parkId] || [];
    if (state.verIndex >= list.length) state.verIndex = 0;
    if ($('#ver-park-label')) $('#ver-park-label').textContent = PARK_LABEL(parkId);

    var park = parkById(parkId);
    var active = list.filter(function (v) { return v.state === 'active'; })[0];
    var pending = list.filter(function (v) { return v.state === 'pending'; });
    var seats = (SEATS[parkId] || []).length;
    var dims = (park.mapW || 1200) + ' × ' + (park.mapH || 800);

    if ($('#ver-summary')) {
      $('#ver-summary').innerHTML =
        '<div class="ver-summary__item">' +
          '<span class="ver-summary__label">当前生效</span>' +
          '<b class="ver-summary__value">' + (active ? active.v : '—') + '</b>' +
          '<span class="ver-summary__meta">' + (active ? active.at.slice(0, 10) + ' 发布' : '尚未发布过地图') + '</span>' +
        '</div>' +
        '<div class="ver-summary__item">' +
          '<span class="ver-summary__label">待审批</span>' +
          '<b class="ver-summary__value' + (pending.length ? ' is-warn' : '') + '">' + pending.length + ' 个</b>' +
          '<span class="ver-summary__meta">' + (pending.length ? pending.map(function (v) { return v.v; }).join('、') + ' 等待审核' : '没有待处理的草稿') + '</span>' +
        '</div>' +
        '<div class="ver-summary__item">' +
          '<span class="ver-summary__label">底图规格</span>' +
          '<b class="ver-summary__value">' + dims + '</b>' +
          '<span class="ver-summary__meta">' + (park.mapH && park.mapH < 400 ? '长条带状营地' : '标准平面图') + ' · 缩放自适应</span>' +
        '</div>' +
        '<div class="ver-summary__item">' +
          '<span class="ver-summary__label">营位</span>' +
          '<b class="ver-summary__value">' + seats + ' 个</b>' +
          '<span class="ver-summary__meta">共 ' + list.length + ' 个历史版本</span>' +
        '</div>';
    }

    $('#ver-list').innerHTML = list.length ? list.map(function (v, i) {
      var st = VER_STATE[v.state];
      return '<button class="ver-item ver-item--' + v.state + (i === state.verIndex ? ' is-active' : '') + '" type="button" data-ver="' + i + '">' +
        '<span class="ver-item__rail" aria-hidden="true"></span>' +
        '<span class="ver-item__no">' + v.v + '</span>' +
        '<div class="ver-item__body">' +
          '<div class="ver-item__title">' + st.label +
            (v.state === 'active' ? '<span class="ver-item__tag">当前对外</span>' : '') +

          '</div>' +
          '<div class="ver-item__meta">' + v.by + ' · ' + v.at + '</div>' +
        '</div>' +
        icon('i-chevron-right', 'icon--sm') +
      '</button>';
    }).join('') : '<div class="state"><div class="state__title">该营地还没有地图版本</div>' +
        '<p class="state__desc">在「地图编辑」中绘制营位后提交审批，即可生成第一个版本。</p></div>';

    renderVersionDetail();
    updateBadges();
  }

  function PARK_LABEL(id) {
    return parkById(id).name;
  }

  function renderVersionDetail() {
    var list = VERSIONS[state.verPark] || [];
    var v = list[state.verIndex];
    if (!v) {
      $('#ver-detail').innerHTML = '<div class="state"><div class="state__title">该公园暂无地图版本</div></div>';
      return;
    }
    var s = VER_STATE[v.state];
    $('#ver-detail-sub').textContent = v.v + ' · ' + s.label;

    var diffHtml = v.diff.length
      ? '<div class="diff-list">' + v.diff.map(function (d) {
          return '<div class="diff ' + d.cls + '"><span class="diff__type">' + d.type + '</span><span>' + d.text + '</span></div>';
        }).join('') + '</div>'
      : '<p class="u-xs u-muted u-mt-3">该版本无可展示的差异项。</p>';

    var actions = '';
    if (v.state === 'pending') {
      actions = '<div class="u-row u-mt-5" style="gap:var(--sp-2)">' +
        '<button class="btn btn--primary btn--sm" type="button" id="ver-approve">' + icon('i-check', 'icon--sm') + '通过并发布</button>' +
        '<button class="btn btn--secondary btn--sm" type="button" id="ver-reject">驳回</button>' +
        '</div>' +
        '<p class="u-micro u-faint u-mt-3">审批通过后立即对小程序前台生效，旧版本自动归档。</p>';
    } else if (v.state === 'active') {
      actions = '<div class="u-row u-mt-5"><span class="badge badge--leaf">当前生效版本</span></div>';
    }

    var park = parkById(state.verPark);
    var mapW = park.mapW || 1200;
    var mapH = park.mapH || 800;
    var dims = mapW + ' × ' + mapH;
    var wide = mapW / mapH > 2.2;

    $('#ver-detail').innerHTML =
      '<div class="ver-preview' + (wide ? ' ver-preview--wide' : '') + '" tabindex="0" role="img" aria-label="' +
        PARK_LABEL(state.verPark) + ' 地图 ' + v.v + ' 预览，' + dims + ' 像素">' +
        '<img src="../assets/img/' + v.map + '" alt=""/>' +
        '<span class="ver-preview__tag">' + v.v + ' · ' + v.at.slice(0, 10) + '</span>' +
        '<span class="ver-preview__dims">' + dims + ' px · 自适应缩放</span>' +
      '</div>' +
      (wide ? '<p class="ver-preview__note">' + icon('i-check', 'icon--xs') +
        '底图为 ' + dims + ' 像素的带状长图，已按原始比例完整显示全区；如需放大逐点查看，请打开地图编辑器。</p>' : '') +
      '<div class="kv kv--list u-mt-4">' +
        '<div class="kv__row"><span class="kv__k">提交人</span><span class="kv__v">' + v.by + '</span></div>' +
        '<div class="kv__row"><span class="kv__k">提交时间</span><span class="kv__v">' + v.at + '</span></div>' +
        '<div class="kv__row"><span class="kv__k">底图</span><span class="kv__v">' + dims + ' px</span></div>' +
        '<div class="kv__row"><span class="kv__k">营位数</span><span class="kv__v">' + (SEATS[state.verPark] || []).length + ' 个</span></div>' +
        '<div class="kv__row"><span class="kv__k">变更摘要</span><span class="kv__v" style="max-width:60%">' + v.summary + '</span></div>' +
        '<div class="kv__row"><span class="kv__k">状态</span><span class="kv__v">' + badge(s.label, s.cls) + '</span></div>' +
      '</div>' +
      '<div class="detail-section u-mt-5"><div class="detail-section__title">变更明细</div>' + diffHtml + '</div>' +
      actions;

    if (v.state === 'pending') {
      $('#ver-approve').addEventListener('click', function () { approveVersion(); });
      $('#ver-reject').addEventListener('click', function () {
        state.pendingVersion = { list: list, index: state.verIndex };
        $('#mr-reason').value = '';
        $('#mr-error').classList.add('u-hide');
        openLayer('modal-reject');
      });
    }
  }

  function approveVersion() {
    var list = VERSIONS[state.verPark] || [];
    var v = list[state.verIndex];
    if (!v || v.state !== 'pending') return;
    v.state = 'active';
    list.forEach(function (other) {
      if (other !== v && other.state === 'active') other.state = 'archived';
    });
    state.logs.unshift({
      at: '2026-03-16 10:05', who: ROLE_USERS[state.role].name, role: ROLE_NAMES[state.role],
      act: '地图审批', what: '通过 <b>' + PARK_LABEL(state.verPark) + '</b> 地图 ' + v.v, ip: '10.12.8.31'
    });
    renderVersions();
    toast('地图 ' + v.v + ' 已通过并发布');
  }

  /* ------------------------------------------------------------------
     04 地图编辑器
     ------------------------------------------------------------------ */

  /* 底图视图状态：缩放 / 平移 / 当前编辑的公园 */
  var ED = { zoom: 1, tx: 0, ty: 0, park: '', ready: false, dragged: false };

  function edDims() {
    var park = parkById(state.editorPark);
    return { w: park.mapW || 1200, h: park.mapH || 800 };
  }

  function edSeats() {
    if (!SEATS[state.editorPark]) SEATS[state.editorPark] = [];
    return SEATS[state.editorPark];
  }

  function edFitZoom() {
    var box = $('#editor-canvas');
    var d = edDims();
    var vw = box.clientWidth || d.w;
    var vh = box.clientHeight || d.h;
    return Math.min(vw / d.w, vh / d.h);
  }

  function edApply(animate) {
    var pane = $('#editor-pane');
    if (!pane) return;
    var d = edDims();
    pane.style.width = d.w + 'px';
    pane.style.height = d.h + 'px';
    pane.style.transform = 'translate(' + ED.tx + 'px,' + ED.ty + 'px) scale(' + ED.zoom + ')';
    pane.classList.toggle('is-animating', !!animate);
    clearTimeout(ED.timer);
    if (animate) {
      ED.timer = setTimeout(function () { pane.classList.remove('is-animating'); }, 400);
    }
    $('#ed-zoom-val').textContent = '×' + ED.zoom.toFixed(2);
  }

  function edClamp() {
    var box = $('#editor-canvas');
    var d = edDims();
    var cw = d.w * ED.zoom;
    var ch = d.h * ED.zoom;
    ED.tx = cw <= box.clientWidth ? Math.round((box.clientWidth - cw) / 2)
      : Math.min(0, Math.max(box.clientWidth - cw, ED.tx));
    ED.ty = ch <= box.clientHeight ? Math.round((box.clientHeight - ch) / 2)
      : Math.min(0, Math.max(box.clientHeight - ch, ED.ty));
  }

  function edSetZoom(next, cx, cy, animate) {
    var box = $('#editor-canvas');
    var fit = edFitZoom();
    next = Math.max(fit, Math.min(fit * 6, next));
    if (cx == null) cx = box.clientWidth / 2;
    if (cy == null) cy = box.clientHeight / 2;
    var k = next / ED.zoom;
    ED.tx = cx - (cx - ED.tx) * k;
    ED.ty = cy - (cy - ED.ty) * k;
    ED.zoom = next;
    edClamp();
    edApply(animate);
  }

  function edReset(animate) {
    ED.zoom = edFitZoom();
    ED.tx = 0;
    ED.ty = 0;
    edClamp();
    edApply(animate);
  }

  /* 屏幕坐标 → 底图坐标 */
  function edPoint(e) {
    var rect = $('#editor-canvas').getBoundingClientRect();
    return {
      x: (e.clientX - rect.left - ED.tx) / ED.zoom,
      y: (e.clientY - rect.top - ED.ty) / ED.zoom
    };
  }

  /* points 兼容 "x,y x,y" 与 "x,y,x,y" 两种写法 */
  function polyCenter(points) {
    var nums = (Array.isArray(points) ? points.join(',') : String(points)).split(/[^0-9.\-]+/);
    var sx = 0, sy = 0, n = 0;
    for (var i = 0; i + 1 < nums.length; i += 2) {
      var px = Number(nums[i]), py = Number(nums[i + 1]);
      if (isNaN(px) || isNaN(py)) continue;
      sx += px; sy += py; n++;
    }
    return n ? { x: sx / n, y: sy / n } : { x: 0, y: 0 };
  }

  function renderEditor() {
    var park = parkById(state.editorPark);
    var shapes = $('#editor-shapes');
    var seats = edSeats();
    var d = edDims();
    var html = '';

    shapes.setAttribute('viewBox', '0 0 ' + d.w + ' ' + d.h);

    var img = $('#editor-img');
    var file = park.map || 'park-map-1.svg';
    if (img.getAttribute('src').indexOf(file) === -1) {
      img.setAttribute('src', '../assets/img/' + file);
      img.setAttribute('alt', park.name + '底图');
    }

    var fs = 14;
    for (var si = 0; si < seats.length; si++) {
      if (seats[si].type !== 'poly') {
        fs = Math.max(11, Math.min(22, Math.round(Math.min(seats[si].w, seats[si].h) * 0.24)));
        break;
      }
    }

    seats.forEach(function (s) {
      var cls = 'eshape' + (s.type === 'poly' ? ' eshape--poly' : '') +
        (state.selectedSeat === s.code ? ' is-selected' : '');
      var center;
      if (s.type === 'poly') {
        html += '<polygon class="' + cls + '" data-seat="' + s.code + '" points="' + s.points + '"/>';
        center = polyCenter(s.points);
      } else {
        html += '<rect class="' + cls + '" data-seat="' + s.code + '" x="' + s.x + '" y="' + s.y +
          '" width="' + s.w + '" height="' + s.h + '" rx="6"/>';
        center = { x: s.x + s.w / 2, y: s.y + s.h / 2 };
      }
      html += '<text x="' + center.x + '" y="' + center.y + '" text-anchor="middle" dominant-baseline="middle"' +
        ' font-size="' + fs + '" style="pointer-events:none;font-family:var(--font-num);font-weight:600;' +
        'fill:var(--forest-900)">' + s.code + '</text>';
    });

    shapes.innerHTML = html;

    $('#ed-seat-count').textContent = seats.length;
    $('#ed-hint-text').textContent = '底图 ' + d.w + ' × ' + d.h + ' px，跨度 ' + (park.spanKm || '—') +
      ' 公里；拖动平移、滚轮或按钮缩放，营位坐标以底图像素存储。';

    if (ED.park !== state.editorPark) {
      ED.park = state.editorPark;
      edReset(false);
    } else {
      edApply(false);
    }

    renderProp();
  }

  function selectedSeatObj() {
    var seats = edSeats();
    for (var i = 0; i < seats.length; i++) if (seats[i].code === state.selectedSeat) return seats[i];
    return null;
  }

  function renderProp() {
    var seat = selectedSeatObj();
    var body = $('#prop-body');
    var badgeEl = $('#prop-badge');

    if (!seat) {
      badgeEl.textContent = '未选中';
      badgeEl.className = 'badge';
      body.innerHTML = '<div class="prop__empty">在画布中点选营位，或使用「矩形营位」工具新增。<br/>右侧属性会实时同步。</div>';
      return;
    }

    badgeEl.textContent = seat.code;
    badgeEl.className = 'badge badge--leaf';

    body.innerHTML = '<div class="prop__body">' +
      '<div class="field"><label class="field__label" for="pp-code">营位编号</label>' +
        '<input class="input" id="pp-code" type="text" value="' + seat.code + '"/></div>' +
      '<div class="field"><label class="field__label" for="pp-name">营位名称</label>' +
        '<input class="input" id="pp-name" type="text" value="' + seat.name + '"/></div>' +
      '<div class="field"><label class="field__label" for="pp-state">状态</label>' +
        '<select class="select" id="pp-state">' +
          '<option value="ok"' + (seat.state === 'ok' ? ' selected' : '') + '>可预约</option>' +
          '<option value="maint"' + (seat.state === 'maint' ? ' selected' : '') + '>维护中</option>' +
          '<option value="locked"' + (seat.state === 'locked' ? ' selected' : '') + '>已锁定</option>' +
        '</select></div>' +
      '<div class="prop__divider"></div>' +
      '<div class="prop__row"><span class="prop__label">图形类型</span><span class="prop__val">' +
        (seat.type === 'poly' ? '多边形' : '矩形') + '</span></div>' +
      '<div class="prop__row"><span class="prop__label">坐标</span><span class="prop__val">' +
        (seat.type === 'poly' ? '5 个顶点' : seat.x + ', ' + seat.y) + '</span></div>' +
      '<div class="prop__row"><span class="prop__label">容纳人数</span><span class="prop__val">' + seat.cap + ' 人</span></div>' +
      '<div class="form-hint" style="margin-top:var(--sp-1)">' +
        icon('i-warning', 'icon--sm') + '修改编号会影响已售订单的展示，请谨慎操作。</div>' +
    '</div>';

    $('#pp-code').addEventListener('change', function () {
      var val = this.value.trim().toUpperCase();
      if (!val) { this.value = seat.code; return; }
      if (val !== seat.code && edSeats().some(function (s) { return s.code === val; })) {
        toast('营位编号 ' + val + ' 已存在', 'error');
        this.value = seat.code;
        return;
      }
      var old = seat.code;
      seat.code = val;
      if (state.selectedSeat === old) state.selectedSeat = val;
      renderEditor();
      toast('营位编号已更新为 ' + val);
    });

    $('#pp-name').addEventListener('change', function () {
      seat.name = this.value.trim() || seat.name;
      toast('营位名称已保存');
    });

    $('#pp-state').addEventListener('change', function () {
      seat.state = this.value;
      toast('营位状态已更新');
    });
  }

  function editorClick(e) {
    if (ED.dragged) return;
    var seatEl = e.target.closest('[data-seat]');

    if (state.tool === 'select') {
      if (seatEl) {
        state.selectedSeat = seatEl.getAttribute('data-seat');
        renderEditor();
      } else {
        state.selectedSeat = null;
        renderEditor();
      }
      return;
    }

    if (state.tool === 'road' || state.tool === 'gate' || state.tool === 'wc') {
      toast('设施标注将在后端 GIS 接口中落地，原型仅演示交互位置', 'info');
      return;
    }

    var p = edPoint(e);
    var d = edDims();
    var seats = edSeats();
    var used = {};
    seats.forEach(function (s) { used[s.code] = true; });
    var nextNum = seats.length + 1;
    var code = 'D' + pad(nextNum);
    while (used[code]) { nextNum += 1; code = 'D' + pad(nextNum); }

    if (state.tool === 'rect') {
      var seat = rectSeat(code, '新增营位', 4, 158, 'ok',
        Math.max(4, Math.min(d.w - 60, Math.round(p.x - 22))),
        Math.max(4, Math.min(d.h - 34, Math.round(p.y - 15))), 44, 30);
      seats.push(seat);
      state.selectedSeat = code;
      state.tool = 'select';
      syncTools();
      renderEditor();
      toast('已在画布中新增营位 ' + code + '，请补充编号与名称');
    } else if (state.tool === 'poly') {
      var cx = Math.max(60, Math.min(d.w - 60, Math.round(p.x)));
      var cy = Math.max(50, Math.min(d.h - 50, Math.round(p.y)));
      var poly = {
        code: code, name: '新增营位', type: 'poly', cap: 6, price: 188, state: 'ok',
        points: [cx - 50, cy - 22, cx + 14, cy - 34, cx + 56, cy - 8, cx + 38, cy + 30, cx - 44, cy + 26].join(',')
      };
      seats.push(poly);
      state.selectedSeat = code;
      state.tool = 'select';
      syncTools();
      renderEditor();
      toast('已新增多边形营位 ' + code);
    }
  }

  /* 底图缩放 / 平移交互 */
  (function () {
    var box = $('#editor-canvas');
    if (!box) return;
    var drag = null;

    box.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: ED.tx, ty: ED.ty, moved: false };
    });

    box.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 5) {
        drag.moved = true;
        box.classList.add('is-panning');
        try { box.setPointerCapture(drag.id); } catch (err) {}
      }
      if (!drag.moved) return;
      ED.tx = drag.tx + dx;
      ED.ty = drag.ty + dy;
      edClamp();
      edApply(false);
    });

    function endDrag(e) {
      if (!drag) return;
      var moved = drag.moved;
      try { box.releasePointerCapture(drag.id); } catch (err) {}
      drag = null;
      box.classList.remove('is-panning');
      if (moved) {
        ED.dragged = true;
        setTimeout(function () { ED.dragged = false; }, 80);
      }
    }
    box.addEventListener('pointerup', endDrag);
    box.addEventListener('pointercancel', endDrag);

    box.addEventListener('wheel', function (e) {
      if (e.deltaY > 0 && ED.zoom <= edFitZoom() + 0.001) return;
      e.preventDefault();
      var rect = box.getBoundingClientRect();
      edSetZoom(ED.zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2),
        e.clientX - rect.left, e.clientY - rect.top, false);
    }, { passive: false });

    function zoomBy(k) { edSetZoom(ED.zoom * k, null, null, true); }
    $('#ed-zoom-in').addEventListener('click', function () { zoomBy(1.35); });
    $('#ed-zoom-out').addEventListener('click', function () { zoomBy(1 / 1.35); });
    $('#ed-zoom-fit').addEventListener('click', function () {
      edReset(true);
      toast('已回到全览视图');
    });

    var parkSel = $('#ed-park');
    if (parkSel) {
      parkSel.value = state.editorPark;
      parkSel.addEventListener('change', function () {
        state.editorPark = this.value;
        state.selectedSeat = null;
        renderEditor();
        toast('已切换到「' + parkById(this.value).name + '」底图');
      });
    }

    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        if (!box.clientWidth) return;
        if (!ED.ready) {
          ED.ready = true;
          edReset(false);
        } else {
          edClamp();
          edApply(false);
        }
      }).observe(box);
    }
    window.addEventListener('resize', function () {
      if (!box.clientWidth) return;
      edClamp();
      edApply(false);
    });
  })();

  function syncTools() {
    $$('.tool[data-tool]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-tool') === state.tool);
    });
  }

  function deleteSelected() {
    var seat = selectedSeatObj();
    if (!seat) {
      toast('请先选中一个营位', 'warn');
      return;
    }
    var sold = state.orders.some(function (o) {
      return o.parkId === state.editorPark && o.seat === seat.code;
    });
    if (sold) {
      toast('营位 ' + seat.code + ' 存在历史订单，已改为「已锁定」而非删除', 'warn');
      seat.state = 'locked';
      renderEditor();
      return;
    }
    SEATS[state.editorPark] = SEATS[state.editorPark].filter(function (s) { return s.code !== seat.code; });
    state.selectedSeat = null;
    renderEditor();
    toast('已删除营位 ' + seat.code);
  }

  /* ------------------------------------------------------------------
     05 营位与价格
     ------------------------------------------------------------------ */

  function renderSeats() {
    var parkId = $('#seat-park').value;
    var kw = ($('#seat-search').value || '').trim().toLowerCase();
    var stateFilter = $('#seat-state').value;
    var list = (SEATS[parkId] || []).filter(function (s) {
      var hitKw = !kw || s.code.toLowerCase().indexOf(kw) > -1 || s.name.toLowerCase().indexOf(kw) > -1;
      var hitState = stateFilter === 'all' || s.state === stateFilter;
      return hitKw && hitState;
    });

    $('#seat-count').textContent = list.length;

    if (!list.length) {
      $('#seat-rows').innerHTML = emptyRow(8, '没有匹配的营位', '调整筛选条件，或到地图编辑器中新增营位。');
      return;
    }

    $('#seat-rows').innerHTML = list.map(function (s) {
      var map = {
        ok: badge('可预约', 'badge--leaf'),
        maint: badge('维护中', 'badge--wheat'),
        locked: badge('已锁定', 'badge--neutral')
      };
      return '<tr>' +
        '<td class="u-mono" style="font-weight:600;color:var(--text-strong)">' + s.code + '</td>' +
        '<td>' + s.name + '</td>' +
        '<td>' + (s.type === 'poly' ? '多边形' : '矩形') + '</td>' +
        '<td class="is-num">' + s.cap + '</td>' +
        '<td class="is-num">' + money(s.price) + '</td>' +
        '<td class="is-num u-muted">+' + s.weekend + ' / +' + s.holiday + '</td>' +
        '<td>' + map[s.state] + '</td>' +
        '<td><div class="row-actions">' +
          '<button class="link-btn" type="button" data-seat-price="' + s.code + '">改价</button>' +
          '<button class="link-btn" type="button" data-seat-edit="' + s.code + '">地图定位</button>' +
          '<button class="link-btn link-btn--muted" type="button" data-seat-maint="' + s.code + '">' +
            (s.state === 'maint' ? '恢复预约' : '设为维护') + '</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     06 露营订单
     ------------------------------------------------------------------ */

  function orderCounts() {
    var list = state.orders.filter(function (o) { return o.type !== 'activity'; });
    var counts = { all: list.length };
    Object.keys(ORDER_STATUS).forEach(function (k) { counts[k] = 0; });
    list.forEach(function (o) { counts[o.status]++; });
    return counts;
  }

  function filteredOrders() {
    var kw = ($('#order-search').value || '').trim().toLowerCase();
    var parkId = $('#order-park').value;
    var date = $('#order-date').value;

    return state.orders.filter(function (o) {
      if (o.type === 'activity') return false;
      var hitStatus = state.orderStatus === 'all' || o.status === state.orderStatus;
      var hitPark = parkId === 'all' || o.parkId === parkId;
      var hitDate = !date || o.date === date;
      var hitKw = !kw || o.no.toLowerCase().indexOf(kw) > -1 || o.guest.indexOf(kw) > -1 || o.phone.indexOf(kw) > -1;
      return hitStatus && hitPark && hitDate && hitKw;
    });
  }

  function renderOrders() {
    if (state.orderDemo === 'loading') { renderOrderLoading(); return; }
    if (state.orderDemo === 'error') { renderOrderError(); return; }

    var counts = orderCounts();
    $$('#order-tabs [data-count]').forEach(function (el) {
      el.textContent = counts[el.getAttribute('data-count')] || 0;
    });
    $$('#order-tabs .tabstrip__item').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-status') === state.orderStatus);
    });

    var list = filteredOrders();
    var campTotal = state.orders.filter(function (o) { return o.type !== 'activity'; }).length;
    $('#order-count').textContent = list.length;
    $('#order-total').textContent = campTotal;

    if (!list.length) {
      $('#order-rows').innerHTML = emptyRow(7, '没有符合条件的订单', '清空筛选条件，或换一个状态标签查看。');
      return;
    }

    $('#order-rows').innerHTML = list.map(function (o) {
      var p = parkById(o.parkId);
      var colBiz = p.name + '<div class="cell-main__meta">' + o.seat + ' · ' + seatName(o.parkId, o.seat) + '</div>';
      var colWhen = '<span class="u-mono">' + o.date + '</span><div class="cell-main__meta">' + SLOT_LABEL[o.slot] + '</div>';
      return '<tr data-order-row="' + o.no + '" style="cursor:pointer">' +
        '<td class="u-mono" style="font-size:var(--fs-micro)">' + o.no + '</td>' +
        '<td>' + o.guest + '<div class="cell-main__meta">' + o.phone + '</div></td>' +
        '<td>' + colBiz + '</td>' +
        '<td>' + colWhen + '</td>' +
        '<td class="is-num">' + money(o.amount) + '</td>' +
        '<td>' + orderBadge(o.status) + '</td>' +
        '<td><div class="row-actions">' +
          '<button class="link-btn" type="button" data-order-open="' + o.no + '">详情</button>' +
          (o.status === 'unused' ? '<button class="link-btn link-btn--danger" type="button" data-order-refund="' +
            o.no + '">退款</button>' : '') +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  /* 后台列表的加载 / 失败态演示：客户确认“网络异常与筛选无结果要分开表达”这条规则 */
  function renderOrderLoading() {
    var rows = '';
    for (var i = 0; i < 6; i++) {
      rows += '<tr class="skel-row">' +
        '<td><span class="skel skel--w70"></span></td>' +
        '<td><span class="skel skel--w50"></span></td>' +
        '<td><span class="skel"></span></td>' +
        '<td><span class="skel skel--w60"></span></td>' +
        '<td><span class="skel skel--w40"></span></td>' +
        '<td><span class="skel skel--w40"></span></td>' +
        '<td><span class="skel skel--w30"></span></td>' +
      '</tr>';
    }
    $('#order-rows').innerHTML = rows;
    $('#order-count').textContent = '—';
  }

  function renderOrderError() {
    $('#order-rows').innerHTML = '<tr><td colspan="7">' +
      '<div class="list-error" role="alert">' +
        '<div class="list-error__title">订单列表加载失败</div>' +
        '<p class="list-error__desc">请检查网络后重试；若持续失败，请持「请求号」联系技术支持。</p>' +
        '<button class="btn btn--secondary btn--sm" type="button" data-order-retry>重新加载</button>' +
      '</div></td></tr>';
    $('#order-count').textContent = '—';
  }

  function simulateOrderLoad(mode) {
    state.orderDemo = 'loading';
    renderOrders();
    window.setTimeout(function () {
      state.orderDemo = mode === 'error' ? 'error' : 'ready';
      renderOrders();
      playEnter('orders');
    }, 650);
  }

  function openOrder(no) {
    var o = state.orders.filter(function (x) { return x.no === no; })[0];
    if (!o) return;
    var p = parkById(o.parkId);
    var isAct = o.type === 'activity';
    var act = isAct ? actById(o.actId) : null;

    $('#od-sub').textContent = o.no + ' · ' + ORDER_STATUS[o.status].label;

    var steps = [
      { title: '创建订单', meta: o.created + ' · 小程序下单', done: true },
      { title: o.status === 'unpaid' ? '等待支付' : '支付成功', meta: o.status === 'unpaid' ? '订单将在 15 分钟后关闭' : '微信支付 · ' + money(o.amount), done: o.status !== 'unpaid' },
      { title: '到场核销', meta: o.status === 'used' ? '已核销' : (isAct ? '参与日期 ' + o.date : '使用日期 ' + o.date), done: o.status === 'used' }
    ];
    if (o.status === 'cancelled') steps.push({ title: '订单已取消', meta: '用户主动取消，未产生退款', done: true });
    if (o.status === 'refunded') steps.push({ title: '已退款', meta: '整单退款 ' + money(o.amount), done: true });
    if (o.status === 'expired') steps.push({ title: '订单已过期', meta: '使用日期结束仍未核销', done: true });

    $('#od-body').innerHTML =
      '<div class="detail-head">' +
        '<div><div class="detail-head__no">' + o.no + '</div>' +
        '<div class="detail-head__time">下单时间 ' + o.created + '</div></div>' +
        orderBadge(o.status) +
      '</div>' +
      '<div class="detail-section u-mt-5"><div class="detail-section__title">' + (isAct ? '活动预约信息' : '预约信息') + '</div>' +
        '<div class="kv kv--list">' +
          (isAct
            ? '<div class="kv__row"><span class="kv__k">业务类型</span><span class="kv__v">' + badge('活动', 'badge--wheat') + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">活动</span><span class="kv__v">' + act.title + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">举办公园</span><span class="kv__v">' + p.name + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">票种与数量</span><span class="kv__v">' + o.tierText + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">参与日期</span><span class="kv__v">' + o.date + ' · ' + o.time + '</span></div>'
            : '<div class="kv__row"><span class="kv__k">公园</span><span class="kv__v">' + p.name + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">营位</span><span class="kv__v">' + o.seat + ' · ' + seatName(o.parkId, o.seat) + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">使用日期</span><span class="kv__v">' + o.date + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">时段</span><span class="kv__v">' + SLOT_LABEL[o.slot] + '</span></div>') +
          '<div class="kv__row"><span class="kv__k">订单金额</span><span class="kv__v kv__v--strong">' + money(o.amount) + '</span></div>' +
        '</div></div>' +
      '<div class="detail-section"><div class="detail-section__title">游客信息</div>' +
        '<div class="kv kv--list">' +
          '<div class="kv__row"><span class="kv__k">姓名</span><span class="kv__v">' + o.guest + '</span></div>' +
          '<div class="kv__row"><span class="kv__k">手机号</span><span class="kv__v">' + o.phone + '</span></div>' +
          '<div class="kv__row"><span class="kv__k">核销码</span><span class="kv__v u-mono">' + o.no.slice(-6) + '</span></div>' +
        '</div></div>' +
      '<div class="detail-section"><div class="detail-section__title">声明签署</div>' +
        (o.sign
          ? '<div class="kv kv--list">' +
              '<div class="kv__row"><span class="kv__k">已签声明</span><span class="kv__v">' + o.sign.docs.join('、') + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">签署方式</span><span class="kv__v">' + (o.sign.method === 'hand' ? '手写签名' : '勾选确认') + '</span></div>' +
              '<div class="kv__row"><span class="kv__k">签署时间</span><span class="kv__v">' + o.sign.at + '</span></div>' +
            '</div>' +
            (o.sign.method === 'hand'
              ? '<img class="od-sign" src="../assets/img/sign-sample.svg" alt="签署笔迹"/>'
              : '')
          : '<p class="u-micro u-faint">该订单下单时未启用声明签署。</p>') +
      '</div>' +
      '<div class="detail-section"><div class="detail-section__title">状态流转</div>' +
        '<div class="timeline">' + steps.map(function (s) {
          return '<div class="timeline__item' + (s.done ? ' is-current' : '') + '">' +
            '<span class="timeline__dot">' + icon(s.done ? 'i-check' : 'i-clock') + '</span>' +
            '<div class="timeline__body"><div class="timeline__title">' + s.title + '</div>' +
            '<div class="timeline__meta">' + s.meta + '</div></div></div>';
        }).join('') + '</div></div>';

    $('#od-foot').innerHTML = '<button class="btn btn--ghost btn--sm" type="button" data-close-layer>关闭</button>' +
      '<button class="btn btn--secondary btn--sm" type="button" data-copy="' + o.no + '">复制订单号</button>' +
      (o.status === 'unused'
        ? '<button class="btn btn--danger btn--sm" type="button" data-order-refund="' + o.no + '">发起退款</button>'
        : '');
    openLayer('drawer-order');
  }

  /* ------------------------------------------------------------------
     07 露营核销
     ------------------------------------------------------------------ */

  function renderVerifyLogs() {
    var kw = ($('#verify-search').value || '').trim().toLowerCase();
    var parkId = $('#verify-park').value;
    var result = $('#verify-result').value;

    var list = state.verifyLogs.filter(function (r) {
      var hitKw = !kw || r.no.toLowerCase().indexOf(kw) > -1 || r.staff.indexOf(kw) > -1;
      var hitPark = parkId === 'all' || r.parkId === parkId;
      var hitResult = result === 'all' || (result === 'ok' ? r.ok : !r.ok);
      return hitKw && hitPark && hitResult;
    });

    $('#verify-count').textContent = list.length;

    if (!list.length) {
      $('#verify-rows').innerHTML = emptyRow(6, '没有核销记录', '换一个公园或结果筛选试试。');
      return;
    }

    $('#verify-rows').innerHTML = list.map(function (r) {
      return '<tr>' +
        '<td class="u-mono" style="font-size:var(--fs-micro)">' + r.at + '</td>' +
        '<td class="u-mono" style="font-size:var(--fs-micro)">' + r.no + '</td>' +
        '<td>' + parkById(r.parkId).name + '<div class="cell-main__meta">' + r.seat + '</div></td>' +
        '<td>' + r.staff + '</td>' +
        '<td>' + (r.ok ? badge('核销成功', 'badge--leaf') : badge('核销失败', 'badge--rust')) + '</td>' +
        '<td class="u-muted">' + r.note + '</td>' +
      '</tr>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     08 退款管理
     ------------------------------------------------------------------ */

  /* 实体名称：活动用活动名，营地用营地名 */
  function entityName(r) {
    return r.type === 'activity'
      ? '活动 · ' + actById(r.actId).title
      : '营地 · ' + parkById(r.parkId).name;
  }

  function entityRefundsOf(kind, id) {
    if (!id) return [];
    return state.refunds.filter(function (r) {
      return kind === 'act' ? (r.type === 'activity' && r.actId === id) : (r.type === 'camp' && r.parkId === id);
    });
  }

  /* 退款与经营数据都挂在实体页内：只读写当前活动 / 营地 */
  function renderEntityRefunds(kind) {
    var id = kind === 'act' ? (aeEdit && aeEdit.draft ? aeEdit.draft.id : '') : state.parkId;
    var box = $(kind === 'act' ? '#ae-refunds' : '#pk-refunds');
    var countEl = $(kind === 'act' ? '#ae-count-refunds' : '#pk-count-refunds');
    if (!box) return;

    var list = entityRefundsOf(kind, id);
    var counts = { pending: 0, done: 0, rejected: 0 };
    list.forEach(function (r) { counts[r.state] = (counts[r.state] || 0) + 1; });
    if (countEl) countEl.textContent = counts.pending;

    var stateMap = {
      pending: badge('待处理', 'badge--wheat'),
      done: badge('已退款', 'badge--leaf'),
      rejected: badge('已驳回', 'badge--neutral')
    };
    var tabs = [
      { key: 'pending', label: '待处理' },
      { key: 'done', label: '已退款' },
      { key: 'rejected', label: '已驳回' }
    ];

    var rows = list.filter(function (r) { return r.state === state.refundStatus; });

    box.innerHTML =
      '<div class="ad-page-head">' +
        '<div>' +
          '<h1 class="ad-page-head__title">退款管理</h1>' +
          '<p class="ad-page-head__desc">只显示本' + (kind === 'act' ? '活动' : '营地') + '的退款申请：按整单退款，不支持部分退；已核销、已过期订单不在退款范围。</p>' +
        '</div>' +
        '<div class="ad-page-head__acts">' +
          '<button class="btn btn--secondary btn--sm" type="button" data-toast="已导出本' + (kind === 'act' ? '活动' : '营地') + '的退款明细（演示，不生成文件）">' +
            icon('i-download', 'icon--sm') + '导出明细' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="ad-note">' +
        icon('i-info') +
        '<span class="ad-note__label">评审要点</span>' +
        '<p class="ad-note__text">退款规则待客户确认：建议<strong>使用前 24 小时可全额退，24 小时内退 50%，开始后不可退</strong>。当前原型按「全额退」演示流程。</p>' +
      '</div>' +
      '<div class="panel panel--flush">' +
        '<div class="tabstrip" role="tablist" aria-label="退款状态筛选">' +
          tabs.map(function (t) {
            return '<button class="tabstrip__item' + (t.key === state.refundStatus ? ' is-active' : '') + '" type="button" role="tab" data-rstatus="' + t.key + '">' +
              t.label + '<span class="tabstrip__count">' + (counts[t.key] || 0) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="table-wrap">' +
          '<table class="table">' +
            '<thead><tr>' +
              '<th scope="col">申请时间</th>' +
              '<th scope="col">订单号</th>' +
              '<th scope="col">游客</th>' +
              '<th scope="col">' + (kind === 'act' ? '票种' : '营位') + '</th>' +
              '<th scope="col">使用日期</th>' +
              '<th scope="col" class="is-num">退款金额</th>' +
              '<th scope="col">原因</th>' +
              '<th scope="col">操作</th>' +
            '</tr></thead>' +
            '<tbody>' +
              (rows.length ? rows.map(function (r) {
                return '<tr>' +
                  '<td class="u-mono" style="font-size:var(--fs-micro)">' + r.created + '</td>' +
                  '<td class="u-mono" style="font-size:var(--fs-micro)">' + r.orderNo + '</td>' +
                  '<td>' + r.guest + '</td>' +
                  '<td>' + r.seat + '</td>' +
                  '<td class="u-mono">' + r.date + '</td>' +
                  '<td class="is-num">' + money(r.amount) + '</td>' +
                  '<td class="u-muted">' + r.reason + '</td>' +
                  '<td>' + (r.state === 'pending'
                    ? '<div class="row-actions"><button class="link-btn" type="button" data-refund-do="' + r.id + '">处理</button></div>'
                    : stateMap[r.state]) + '</td>' +
                '</tr>';
              }).join('') : emptyRow(8, '暂无该状态的退款申请', '切换上方标签查看其他状态。')) +
            '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="panel__foot"><span>退款按整单处理，金额不可修改</span><span>共 <b>' + list.length + '</b> 条</span></div>' +
      '</div>';
  }

  function openRefund(id) {
    var r = state.refunds.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    state.pendingRefund = r;
    $('#mrf-sub').textContent = r.orderNo + ' · 整单退款 ' + money(r.amount);
    $('#mrf-info').innerHTML =
      '<div class="kv__row"><span class="kv__k">申请时间</span><span class="kv__v">' + r.created + '</span></div>' +
      '<div class="kv__row"><span class="kv__k">游客</span><span class="kv__v">' + r.guest + '</span></div>' +
      '<div class="kv__row"><span class="kv__k">' + (r.type === 'activity' ? '活动 · 票种' : '营地 · 营位') + '</span><span class="kv__v">' + entityName(r).replace(/^(活动|营地) · /, '') + ' · ' + r.seat + '</span></div>' +
      '<div class="kv__row"><span class="kv__k">使用日期</span><span class="kv__v">' + r.date + '</span></div>' +
      '<div class="kv__row"><span class="kv__k">退款金额</span><span class="kv__v kv__v--strong">' + money(r.amount) + '</span></div>' +
      '<div class="kv__row"><span class="kv__k">申请原因</span><span class="kv__v" style="max-width:60%">' + r.reason + '</span></div>';
    $('#mrf-note').value = '';
    openLayer('modal-refund');
  }

  function confirmRefund() {
    var r = state.pendingRefund;
    if (!r) return;
    r.state = 'done';
    var order = state.orders.filter(function (o) { return o.no === r.orderNo; })[0];
    if (order) order.status = 'refunded';
    state.logs.unshift({
      at: '2026-03-16 10:12', who: ROLE_USERS[state.role].name, role: ROLE_NAMES[state.role],
      act: '退款', what: '退款 <b>' + r.orderNo + '</b> ' + money(r.amount), ip: '10.12.8.31'
    });
    state.pendingRefund = null;
    closeLayers();
    renderEntityRefunds('camp');
    renderEntityRefunds('act');
    if (state.view === 'park') renderParkPane(state.parkTab);
    if (state.view === 'act') renderAeOrders();
    toast('退款已提交，预计 1–3 个工作日到账');
  }

  /* ------------------------------------------------------------------
     09 排期与库存
     ------------------------------------------------------------------ */

  function parkDayPriceRange(parkId, dayType) {
    var seats = (SEATS[parkId] || []).filter(function (s) { return s.state !== 'locked'; });
    if (!seats.length) seats = SEATS[parkId] || [];
    var min = Infinity;
    var max = -Infinity;
    seats.forEach(function (s) {
      var p = seatPriceOn(s, dayType);
      if (p < min) min = p;
      if (p > max) max = p;
    });
    return { min: min === Infinity ? 0 : min, max: max === -Infinity ? 0 : max };
  }

  function renderSchedule() {
    var park = parkById($('#sch-park').value);
    var y = state.schYear;
    var m = state.schMonth;

    $('#sch-month').textContent = y + '年' + (m + 1) + '月';

    var rangeNormal = parkDayPriceRange(park.id, 'normal');
    var rangeWeekend = parkDayPriceRange(park.id, 'weekend');

    var first = new Date(y, m, 1);
    var startOffset = (first.getDay() + 6) % 7;
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var prevMonthDays = new Date(y, m, 0).getDate();

    var cells = '';
    var i;
    for (i = startOffset - 1; i >= 0; i--) {
      cells += '<div class="cal__day is-muted"><span class="cal__num">' + (prevMonthDays - i) + '</span></div>';
    }

    for (var d = 1; d <= daysInMonth; d++) {
      var date = new Date(y, m, d);
      var wd = (date.getDay() + 6) % 7;
      var weekend = wd >= 5;
      var range = weekend ? rangeWeekend : rangeNormal;
      var full = [6, 7, 13, 14, 20, 21].indexOf(d) > -1;
      var locked = d === 18;

      cells += '<button class="cal__day' + (d === state.schDay ? ' is-sel' : '') + '" type="button" data-day="' + d + '">' +
        '<span class="cal__num">' + d + '</span>' +
        '<span class="cal__price">' + money(range.min) + ' 起</span>' +
        (locked ? '<span class="cal__tag">已锁定</span>' : '') +
        (!locked && full ? '<span class="cal__tag cal__tag--full">已约满</span>' : '') +
      '</button>';
    }

    var total = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    for (i = startOffset + daysInMonth; i < total; i++) {
      cells += '<div class="cal__day is-muted"><span class="cal__num">' + (i - startOffset - daysInMonth + 1) + '</span></div>';
    }

    $('#sch-grid').innerHTML = cells;

    var wdNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    var label = new Date(y, m, state.schDay);
    var selWeekend = (label.getDay() + 6) % 7 >= 5;
    var selRange = selWeekend ? rangeWeekend : rangeNormal;
    $('#sch-day-label').textContent = (m + 1) + ' 月 ' + state.schDay + ' 日 · ' + wdNames[(label.getDay() + 6) % 7];
    $('#sch-price-range').textContent = money(selRange.min) + ' – ' + money(selRange.max);
    $('#sch-price-source').textContent = selWeekend ? '营位基础价 + 周末加价' : '营位基础价';
    $('#sch-stock').value = state.stock[state.schDay] == null ? (selWeekend ? 10 : 12) : state.stock[state.schDay];
  }

  /* ------------------------------------------------------------------
     10 经营数据
     ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------
     10 经营数据：按活动 / 按营地各自独立
     ------------------------------------------------------------------ */

  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h || 7;
  }

  function seeded(seed) {
    var x = seed % 233280;
    return function () {
      x = (x * 9301 + 49297) % 233280;
      return x / 233280;
    };
  }

  function entityStats(kind, id) {
    var orders = kind === 'act' ? actOrdersOf(id) : campOrdersOf(id);
    var refunds = entityRefundsOf(kind, id);
    var revenue = orders.filter(function (o) { return o.status === 'unused' || o.status === 'used'; })
      .reduce(function (n, o) { return n + o.amount; }, 0);
    var used = orders.filter(function (o) { return o.status === 'used'; }).length;
    var unused = orders.filter(function (o) { return o.status === 'unused'; }).length;
    var refundDone = refunds.filter(function (r) { return r.state === 'done'; }).length;
    var refundPending = refunds.filter(function (r) { return r.state === 'pending'; }).length;
    var refundAmount = refunds.filter(function (r) { return r.state !== 'rejected'; })
      .reduce(function (n, r) { return n + r.amount; }, 0);
    var sold = kind === 'act'
      ? (findAct(id).tiers || []).reduce(function (n, t) { return n + (Number(t.sold) || 0); }, 0)
      : orders.length;
    return {
      orders: orders, refunds: refunds, revenue: revenue, used: used, unused: unused,
      refundAmount: refundAmount, sold: sold,
      refundDone: refundDone,
      refundPending: refundPending,
      checkRate: used + unused ? Math.round(used / (used + unused) * 1000) / 10 : 0,
      refundRate: orders.length ? Math.round((refundDone + refundPending) / orders.length * 1000) / 10 : 0,
      avg: orders.length ? Math.round(revenue / orders.length) : 0
    };
  }

  function entityRevenueChart(entityKey, revenue) {
    var w = 640, h = 220;
    var rnd = seeded(hashSeed(entityKey));
    var base = Math.max(120, revenue / 30);
    var points = [];
    var i;
    for (i = 0; i < 30; i++) {
      points.push(Math.round(base * (0.45 + rnd() * 1.25)));
    }
    var maxVal = Math.max.apply(null, points) || 1;
    var max = Math.ceil(maxVal / 500) * 500 || 500;
    var f = chartFrame(w, h, max, ['1', '5', '10', '15', '20', '25', '30'], 4);
    var stepX = f.innerW / (points.length - 1);
    var line = '';
    var area = 'M' + f.padL + ' ' + (f.padT + f.innerH);

    points.forEach(function (v, idx) {
      var x = f.padL + stepX * idx;
      var y = f.padT + f.innerH - (v / max) * f.innerH;
      line += (idx === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
      area += 'L' + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    });
    area += 'L' + (f.padL + f.innerW) + ' ' + (f.padT + f.innerH) + 'Z';

    var gid = 'entArea-' + entityKey.replace(/[^a-z0-9]/gi, '');
    var peakIdx = points.indexOf(Math.max.apply(null, points));

    return '<svg class="chart__svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="近 30 日营收趋势">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="var(--leaf-400)" stop-opacity="0.34"/>' +
        '<stop offset="100%" stop-color="var(--leaf-400)" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      f.svg +
      '<path class="area" fill="url(#' + gid + ')" d="' + area + '"/>' +
      '<path class="line" pathLength="2200" d="' + line + '"/>' +
      '<circle class="dot" cx="' + (f.padL + stepX * peakIdx).toFixed(1) + '" cy="' +
        (f.padT + f.innerH - (points[peakIdx] / max) * f.innerH).toFixed(1) + '" r="4"/>' +
      '</svg>';
  }

  function entityDonut(data, centerValue) {
    var size = 220, cx = 110, cy = 110, r = 74, sw = 26;
    var circ = 2 * Math.PI * r;
    var total = data.reduce(function (n, d) { return n + d.value; }, 0) || 1;
    var offset = 0;
    var arcs = '';

    data.forEach(function (d) {
      var len = (d.value / total) * circ;
      arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + d.color +
        '" stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) +
        '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')">' +
        '<title>' + d.label + ' ' + Math.round(d.value / total * 100) + '%</title></circle>';
      offset += len;
    });

    var legend = data.map(function (d) {
      return '<div class="kv__row" style="display:flex;justify-content:space-between;padding:4px 0;font-size:var(--fs-caption)">' +
        '<span class="chart__key"><i class="chart__swatch" style="background:' + d.color + '"></i>' + d.label + '</span>' +
        '<b style="font-family:var(--font-num)">' + Math.round(d.value / total * 100) + '%</b></div>';
    }).join('');

    return '<div class="u-row" style="gap:var(--sp-5);align-items:center;flex-wrap:wrap">' +
      '<svg class="chart__svg" viewBox="0 0 ' + size + ' ' + size + '" style="width:180px;flex:none" role="img" aria-label="构成占比">' +
        arcs +
        '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" style="font-size:11px;fill:var(--text-muted)">合计</text>' +
        '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" style="font-family:var(--font-num);font-size:18px;fill:var(--text-strong)">' + centerValue + '</text>' +
      '</svg>' +
      '<div style="flex:1;min-width:160px">' + legend + '</div>' +
      '</div>';
  }

  /* 卖得最好的几项：营地看营位，活动看票种 */
  function entityTopList(kind, id) {
    if (kind === 'act') {
      var act = findAct(id);
      return (act.tiers || []).slice().sort(function (x, y) { return y.sold - x.sold; })
        .slice(0, 5)
        .map(function (t) { return { name: t.name, value: Number(t.sold) || 0 }; });
    }
    var seats = SEATS[id] || [];
    return seats.map(function (s) {
      var rnd = seeded(hashSeed(id + s.code));
      return { name: s.code + ' ' + s.name, value: Math.round(18 + rnd() * 62) };
    }).sort(function (x, y) { return y.value - x.value; }).slice(0, 5);
  }

  function entityReportHtml(kind, id) {
    var st = entityStats(kind, id);
    var label = kind === 'act' ? findAct(id).title : parkById(id).name;
    var topLabel = kind === 'act' ? '票种销量 Top 5' : '营位销量 Top 5';
    var topUnit = kind === 'act' ? '张' : '单';

    var donutData;
    if (kind === 'act') {
      var act = findAct(id);
      var palette = ['var(--leaf-500)', 'var(--wheat-500)', 'var(--cyan-500)', 'var(--rust-500)', 'var(--ink-300)'];
      donutData = (act.tiers || []).map(function (t, i) {
        return { label: t.name, value: Math.max(1, (Number(t.sold) || 0) * (Number(t.price) || 0)), color: palette[i % palette.length] };
      });
    } else {
      var orders = st.orders;
      var slots = { day: 0, am: 0, pm: 0 };
      orders.forEach(function (o) { slots[o.slot] = (slots[o.slot] || 0) + 1; });
      donutData = [
        { label: '整日场', value: slots.day || 1, color: 'var(--leaf-500)' },
        { label: '上午场', value: slots.am || 1, color: 'var(--wheat-500)' },
        { label: '下午场', value: slots.pm || 1, color: 'var(--cyan-500)' }
      ];
    }

    var revenueChartHtml = entityRevenueChart(kind + ':' + id, st.revenue);
    var top = entityTopList(kind, id);
    var topHtml = top.length ? top.map(function (item, i) {
      var max = top[0].value || 1;
      return '<div class="rank">' +
        '<span class="rank__no' + (i < 3 ? ' rank__no--top' : '') + '">' + (i + 1) + '</span>' +
        '<div><div class="rank__name">' + esc(item.name) + '</div>' +
          '<div class="rank__bar"><div class="rank__fill" style="width:' + Math.round(item.value / max * 100) + '%"></div></div></div>' +
        '<span class="rank__val">' + item.value + '</span>' +
      '</div>';
    }).join('') : '<div class="state"><p class="state__desc">暂无可统计的销量数据。</p></div>';

    return '<div class="ad-page-head">' +
        '<div>' +
          '<h1 class="ad-page-head__title">经营数据</h1>' +
          '<p class="ad-page-head__desc">只统计<strong>' + esc(label) + '</strong>的订单与退款：' +
            (kind === 'act' ? '按票种与参与日期' : '按营位与时段') + '查看销量与营收，用于评估定价与排期。</p>' +
        '</div>' +
        '<div class="ad-page-head__acts">' +
          '<input class="input" type="date" value="2026-03-01" aria-label="开始日期" style="width:150px;height:36px;font-size:var(--fs-caption)"/>' +
          '<span class="u-muted u-xs">至</span>' +
          '<input class="input" type="date" value="2026-03-31" aria-label="结束日期" style="width:150px;height:36px;font-size:var(--fs-caption)"/>' +
          '<button class="btn btn--secondary btn--sm" type="button" data-toast="已导出本' + (kind === 'act' ? '活动' : '营地') + '的经营报表（演示，不生成文件）">' +
            icon('i-download', 'icon--sm') + '导出报表' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="stat-grid">' +
        '<div class="stat"><div class="stat__label">订单总量</div>' +
          '<div class="stat__value">' + st.orders.length + '<small>单</small></div>' +
          '<div class="stat__foot"><span>' + (kind === 'act' ? '已售 ' + st.sold + ' 张票' : '共 ' + st.sold + ' 笔露营订单') + '</span></div></div>' +
        '<div class="stat"><div class="stat__label">营收合计</div>' +
          '<div class="stat__value">' + money(st.revenue) + '</div>' +
          '<div class="stat__foot"><span>客单价 ' + money(st.avg) + '</span></div></div>' +
        '<div class="stat"><div class="stat__label">核销率</div>' +
          '<div class="stat__value">' + st.checkRate + '<small>%</small></div>' +
          '<div class="stat__foot"><span>已核销 ' + st.used + ' 单 · 待核销 ' + st.unused + ' 单</span></div></div>' +
        '<div class="stat"><div class="stat__label">退款率</div>' +
          '<div class="stat__value">' + st.refundRate + '<small>%</small></div>' +
          '<div class="stat__foot"><span>已退 ' + st.refundDone + ' 单 · 处理中 ' + st.refundPending + ' 单 · ' + money(st.refundAmount) + '</span></div></div>' +
      '</div>' +
      '<div class="split split--even">' +
        '<div class="panel"><div class="panel__head">' +
            '<span class="panel__title">营收趋势</span><span class="panel__sub">3 月 1 日 – 3 月 31 日</span></div>' +
          '<div class="panel__body"><div class="chart">' + revenueChartHtml + '</div>' +
            '<div class="chart__legend"><span class="chart__key"><i class="chart__swatch chart__swatch--line"></i>日营收（元）</span></div>' +
          '</div></div>' +
        '<div class="panel"><div class="panel__head">' +
            '<span class="panel__title">' + topLabel + '</span><span class="panel__sub">近 30 日 · 单位 ' + topUnit + '</span></div>' +
          '<div class="panel__body"><div class="rank-list">' + topHtml + '</div></div></div>' +
      '</div>' +
      '<div class="split split--even">' +
        '<div class="panel"><div class="panel__head">' +
            '<span class="panel__title">' + (kind === 'act' ? '票种收入占比' : '时段分布') + '</span><span class="panel__sub">' + (kind === 'act' ? '按营收' : '按订单') + '</span></div>' +
          '<div class="panel__body">' + entityDonut(donutData, kind === 'act' ? st.sold + ' 张' : st.orders.length + ' 单') + '</div></div>' +
        '<div class="panel"><div class="panel__head">' +
            '<span class="panel__title">关键指标</span><span class="panel__sub">当前筛选区间</span></div>' +
          '<div class="panel__body"><div class="kv kv--list">' +
            '<div class="kv__row"><span class="kv__key">客单价</span><span class="kv__val">' + money(st.avg) + '</span></div>' +
            '<div class="kv__row"><span class="kv__key">已核销</span><span class="kv__val">' + st.used + ' 单</span></div>' +
            '<div class="kv__row"><span class="kv__key">待核销</span><span class="kv__val">' + st.unused + ' 单</span></div>' +
            '<div class="kv__row"><span class="kv__key">退款单量</span><span class="kv__val">已退 ' + st.refundDone + ' · 处理中 ' + st.refundPending + ' · 驳回 ' + (st.refunds.length - st.refundDone - st.refundPending) + '</span></div>' +
            '<div class="kv__row"><span class="kv__key">退款金额</span><span class="kv__val">' + money(st.refundAmount) + '</span></div>' +
          '</div></div></div>' +
      '</div>';
  }

  function renderEntityReport(kind) {
    var id = kind === 'act' ? (aeEdit && aeEdit.draft ? aeEdit.draft.id : '') : state.parkId;
    var box = $(kind === 'act' ? '#ae-report' : '#pk-report');
    if (!box) return;
    if (!id) {
      box.innerHTML = '<div class="state" style="padding:var(--sp-10) 0">' +
        '<span class="state__icon">' + icon('i-chart', 'icon--lg') + '</span>' +
        '<div class="state__title">保存活动后查看经营数据</div>' +
        '<p class="state__desc">新建活动还没有订单与退款，保存并开放预约后即可统计。</p></div>';
      return;
    }
    box.innerHTML = entityReportHtml(kind, id);
  }

  /* ------------------------------------------------------------------
     11 活动管理
     ------------------------------------------------------------------ */

  function filterActs(kw, cat) {
    return ACTIVITIES.filter(function (a) {
      if (cat && cat !== 'all' && a.cat !== cat) return false;
      if (!kw) return true;
      var hay = (a.title + ' ' + (a.desc || '') + ' ' + (a.tags || []).join(' ') + ' ' +
        a.tiers.map(function (t) { return t.name; }).join(' ')).toLowerCase();
      return hay.indexOf(kw) > -1;
    });
  }

  /* 单个活动的订单与核销记录：活动页内只看自己 */
  function actOrdersOf(actId) {
    if (!actId) return [];
    return state.orders.filter(function (o) {
      return o.type === 'activity' && o.actId === actId;
    });
  }

  /* 活动列表只负责选择：所有管理动作都进入该活动自己的页面 */
  function renderActs() {
    var kw = ($('#act-search').value || '').trim().toLowerCase();
    var st = actStats();

    $('#act-stat-live').innerHTML = st.live + '<small>个</small>';
    $('#act-stat-total').textContent = ACTIVITIES.length;
    $('#act-stat-tickets').innerHTML = st.sold + '<small>张</small>';
    $('#act-stat-pending').innerHTML = st.pending + '<small>张</small>';
    $('#act-stat-revenue').textContent = money(st.revenue);

    var cat = $('#act-cat') ? $('#act-cat').value : 'all';
    $('#act-cards').innerHTML = actCardsHtml(kw, cat);
    $('#act-count').textContent = filterActs(kw, cat).length;
    $('#act-total').textContent = ACTIVITIES.length;
  }

  /* ------------------------------------------------------------------
     12 用户管理：只有系统管理员可把用户分配到活动 / 营地
     ------------------------------------------------------------------ */

  function roleBadge(role) {
    return role === '超级管理员' ? 'badge--rust'
      : role === '活动管理员' ? 'badge--wheat'
      : role === '园区管理员' ? 'badge--leaf'
      : role === '审核员' ? 'badge--cyan'
      : 'badge--neutral';
  }

  function renderUsers() {
    var kw = ($('#user-search').value || '').trim().toLowerCase();
    var list = ADMIN_USERS.filter(function (u) {
      if (!kw) return true;
      return (u.name + ' ' + u.phone + ' ' + u.role).toLowerCase().indexOf(kw) > -1;
    });
    $('#user-count').textContent = list.length;

    $('#user-rows').innerHTML = list.length ? list.map(function (u) {
      var own = entitiesOfUser(u.id);
      var actNames = own.acts.map(function (a) { return a.title; });
      var parkNames = own.parks.map(function (p) { return p.name; });
      var isSuper = u.role === '超级管理员';
      return '<tr>' +
        '<td><div class="cell-main"><span class="avatar avatar--sm avatar--tech">' + esc(u.name.charAt(0)) + '</span>' +
          '<div><div class="cell-main__name">' + esc(u.name) + '</div>' +
          '<div class="cell-main__meta">' + (isSuper ? '全平台权限' : 'ID ' + u.id.toUpperCase()) + '</div></div></div></td>' +
        '<td class="u-mono">' + u.phone + '</td>' +
        '<td>' + badge(u.role, roleBadge(u.role)) + '</td>' +
        '<td>' + (actNames.length
          ? actNames.map(function (n) { return '<span class="chip chip--xs">' + esc(n) + '</span>'; }).join(' ')
          : '<span class="u-faint">—</span>') + '</td>' +
        '<td>' + (parkNames.length
          ? parkNames.map(function (n) { return '<span class="chip chip--xs">' + esc(n) + '</span>'; }).join(' ')
          : '<span class="u-faint">—</span>') + '</td>' +
        '<td><div class="row-actions">' +
          (isSuper
            ? '<span class="u-faint">—</span>'
            : '<button class="link-btn" type="button" data-user-assign="' + u.id + '">分配</button>') +
        '</div></td>' +
      '</tr>';
    }).join('') : emptyRow(6, '没有匹配的用户', '试试调整关键词，或新增一个后台用户。');
  }

  function openUserAssign(id) {
    var u = userById(id);
    if (!u) return;
    state.assignUser = id;
    $('#ua-title').textContent = '分配 · ' + u.name;
    $('#ua-sub').textContent = u.phone + ' · ' + u.role + ' · 勾选后保存立即生效';
    $('#ua-note').textContent = '当前负责 ' + entitiesOfUser(id).acts.length + ' 个活动 · ' + entitiesOfUser(id).parks.length + ' 个营地';

    $('#ua-acts').innerHTML = ACTIVITIES.map(function (a) {
      var on = (a.admins || []).indexOf(id) > -1;
      return '<label class="assign-item' + (on ? ' is-on' : '') + '">' +
        '<input type="checkbox" data-ua-act="' + a.id + '"' + (on ? ' checked' : '') + '/>' +
        '<span><b>' + esc(a.title) + '</b><small>' + esc(a.cat) + ' · ' + actRange(a) + '</small></span>' +
      '</label>';
    }).join('');

    $('#ua-parks').innerHTML = PARKS.map(function (p) {
      var on = (p.admins || []).indexOf(id) > -1;
      return '<label class="assign-item' + (on ? ' is-on' : '') + '">' +
        '<input type="checkbox" data-ua-park="' + p.id + '"' + (on ? ' checked' : '') + '/>' +
        '<span><b>' + esc(p.name) + '</b><small>' + p.code + ' · ' + (p.status === 'online' ? '营业中' : '已下架') + '</small></span>' +
      '</label>';
    }).join('');

    openLayer('drawer-user-assign');
  }

  function saveUserAssign() {
    var id = state.assignUser;
    if (!id) return;

    $$('#ua-acts [data-ua-act]').forEach(function (box) {
      var a = ACTIVITIES.filter(function (x) { return x.id === box.getAttribute('data-ua-act'); })[0];
      if (!a) return;
      a.admins = a.admins || [];
      var at = a.admins.indexOf(id);
      if (box.checked && at < 0) a.admins.push(id);
      if (!box.checked && at > -1) a.admins.splice(at, 1);
    });
    $$('#ua-parks [data-ua-park]').forEach(function (box) {
      var pid = box.getAttribute('data-ua-park');
      var p = PARKS.filter(function (x) { return x.id === pid; })[0];
      if (!p) return;
      p.admins = p.admins || [];
      var at = p.admins.indexOf(id);
      if (box.checked && at < 0) p.admins.push(id);
      if (!box.checked && at > -1) p.admins.splice(at, 1);
    });

    closeLayers();
    renderUsers();
    renderParks();
    renderActs();
    var u = userById(id);
    var own = entitiesOfUser(id);
    toast('已更新「' + (u ? u.name : id) + '」的分配：' + own.acts.length + ' 个活动 · ' + own.parks.length + ' 个营地');
  }

  function toggleTier(actId, tierName) {
    var a = ACTIVITIES.filter(function (x) { return x.id === actId; })[0];
    if (!a) return;
    var t = a.tiers.filter(function (x) { return x.name === tierName; })[0];
    if (!t) return;
    t.state = t.state === '在售' ? '停售' : '在售';
    renderActs();
    toast('「' + a.title + ' · ' + t.name + '」已' + (t.state === '在售' ? '恢复售卖' : '停售'));
  }

  /* ------------------------------------------------------------------
     11.1 活动内容卡片（封面 / 描述 / 介绍 / 配图）
     ------------------------------------------------------------------ */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function stamp() {
    var d = new Date();
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }

  function actContent(a) {
    var checks = [
      !!(a.desc && a.desc.trim()),
      !!(a.intro && a.intro.trim()),
      (a.gallery || []).length >= 2,
      (a.tags || []).length > 0,
      (a.tiers || []).length > 0,
      (a.dates || []).length > 0
    ];
    var done = checks.filter(Boolean).length;
    return { done: done, total: checks.length, ok: done === checks.length };
  }

  function findAct(id) {
    return ACTIVITIES.filter(function (a) { return a.id === id; })[0] || null;
  }

  function actCardsHtml(kw, cat) {
    var list = filterActs(kw, cat);

    list.sort(function (x, y) {
      if (!!y.flagship !== !!x.flagship) return y.flagship ? 1 : -1;
      return 0;
    });

    if (!list.length) {
      return '<div class="act-cards__empty">没有匹配的活动内容，试试调整关键词或公园筛选。</div>';
    }

    return list.map(function (a) {
      var c = actContent(a);
      var left = a.tiers.reduce(function (n, t) {
        return n + (t.state === '在售' ? Math.max(0, t.stock - t.sold) : 0);
      }, 0);
      var openDays = actOpenDates(a).length;
      var orders = actOrdersOf(a.id).length;
      var soldAll = a.tiers.reduce(function (n, t) { return n + (Number(t.sold) || 0); }, 0);
      return '<article class="act-card2" data-act-open="' + a.id + '">' +
        '<div class="act-card2__cover">' +
          '<img src="../assets/img/' + a.cover + '" alt="' + esc(a.title) + ' 封面"/>' +
          (a.flagship ? '<span class="act-card2__flag">重点展示</span>' : '') +
          '<span class="act-card2__cat">' + esc(a.cat) + '</span>' +
          '<span class="act-card2__state">' +
            badge(actStatus(a), actStatusCls(actStatus(a))) +
          '</span>' +
        '</div>' +
        '<div class="act-card2__body">' +
          '<div class="act-card2__head">' +
            '<h3 class="act-card2__title">' + esc(a.title) + '</h3>' +
            badge(c.ok ? '内容完整' : '待完善', c.ok ? 'badge--leaf' : 'badge--wheat') +
          '</div>' +
          '<p class="act-card2__desc">' + (a.desc ? esc(a.desc) : '<span class="u-faint">尚未填写一句话描述</span>') + '</p>' +
          '<div class="act-card2__tags">' +
            (a.tags || []).map(function (t) { return '<span class="chip chip--xs">' + esc(t) + '</span>'; }).join('') +
          '</div>' +
          '<dl class="act-card2__meta">' +
            '<div><dt>日期</dt><dd>' + actRange(a) + ' · ' + actTime(a) + '</dd></div>' +
            '<div><dt>票种</dt><dd>' + a.tiers.length + ' 个 · 余 ' + left + ' 张 · ' + actTierRange(a) + '</dd></div>' +
            '<div><dt>上架</dt><dd>' + openDays + ' 个开放日期 · 配图 ' + (a.gallery || []).length + ' 张</dd></div>' +
            '<div><dt>订单</dt><dd>' + orders + ' 单 · 已售 ' + soldAll + ' 张</dd></div>' +
          '</dl>' +
          '<div class="act-card2__foot">' +
            '<span class="act-card2__score">内容完整度 ' + c.done + '/' + c.total + '</span>' +
            '<button class="btn btn--primary btn--sm" type="button" data-act-open="' + a.id + '">进入管理</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     11.2 公园图文内容编辑
     ------------------------------------------------------------------ */

  var peEdit = null;

  function splitHours(h) {
    var parts = String(h || '').split(/[–—]/);
    return { open: (parts[0] || '08:00').trim(), close: (parts[1] || '20:00').trim() };
  }

  function imgPickItem(file, attr, on) {
    return '<button class="img-pick__item' + (on ? ' is-on' : '') + '" type="button" ' + attr + '="' + file + '"' +
      ' aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<img src="../assets/img/' + file + '" alt="示例配图"/>' +
      '<span class="img-pick__tick"><svg class="icon icon--sm"><use href="#i-check"/></svg></span>' +
    '</button>';
  }

  function uploadTile() {
    return '<button class="img-pick__item img-pick__item--add" type="button" ' +
      'data-toast="原型内置 3 张示例图，上线后支持本地上传（≤2MB，JPG/PNG）">' +
      '<svg class="icon icon--sm"><use href="#i-plus"/></svg><span>上传</span>' +
    '</button>';
  }

  function renderPePickers() {
    $('#pe-cover-pick').innerHTML = PARK_IMAGES.map(function (f) {
      return imgPickItem(f, 'data-pe-cover', peEdit.cover === f);
    }).join('') + uploadTile();

    $('#pe-gallery-pick').innerHTML = PARK_IMAGES.map(function (f) {
      return imgPickItem(f, 'data-pe-gallery', peEdit.gallery.indexOf(f) > -1);
    }).join('') + uploadTile();

    $('#pe-gallery-count').textContent = peEdit.gallery.length + '/6';
  }

  function renderPeTags() {
    $('#pe-tags').innerHTML = PARK_TAGS.map(function (t) {
      var on = peEdit.tags.indexOf(t) > -1;
      return '<button class="chip chip--pick' + (on ? ' is-on' : '') + '" type="button" data-pe-tag="' + t + '"' +
        ' aria-pressed="' + (on ? 'true' : 'false') + '">' + t + '</button>';
    }).join('');
  }

  function syncPePreview() {
    var name = ($('#pe-name').value || '').trim();
    var desc = ($('#pe-desc').value || '').trim();
    var addr = ($('#pe-addr').value || '').trim();
    var open = $('#pe-open').value || '08:00';
    var close = $('#pe-close').value || '20:00';

    $('#pe-prev-name').textContent = name || '未命名公园';
    $('#pe-prev-img').src = '../assets/img/' + peEdit.cover;
    $('#pe-prev-meta').textContent = (addr ? addr + ' · ' : '') + open + '–' + close;
    $('#pe-prev-desc').textContent = desc || '一句话简介会显示在公园列表与详情页顶部';
    $('#pe-prev-tags').innerHTML = peEdit.tags.map(function (t) {
      return '<span class="chip chip--xs">' + esc(t) + '</span>';
    }).join('');
    $('#pe-prev-gallery').innerHTML = peEdit.gallery.map(function (f) {
      return '<img src="../assets/img/' + f + '" alt="相册配图"/>';
    }).join('');
    $('#pe-desc-count').textContent = ($('#pe-desc').value || '').length;
    $('#pe-intro-count').textContent = ($('#pe-intro').value || '').length;
  }

  /* 营地内容与配图：内嵌在详情页，独立保存 */
  var peEdit = null;

  function loadPeEdit(p) {
    peEdit = {
      id: p.id, cover: p.cover, gallery: (p.gallery || []).slice(), tags: (p.tags || []).slice(),
      rules: entityRules(p),
      declare: clone(p.declare || {
        disclaimer: { on: true, text: DEFAULT_DECLARE.disclaimer },
        health: { on: true, text: DEFAULT_DECLARE.health }
      }),
      admins: (p.admins || []).slice(),
      verifiers: normVerifiers(p.verifiers)
    };
  }

  function renderParkContent() {
    var p = FIND_PARK(state.parkId);
    if (!p) return;
    if (!peEdit || peEdit.id !== p.id) loadPeEdit(p);
    /* 每次进入都用最新数据，避免与其它分区保存的内容冲突 */
    peEdit.cover = p.cover;
    peEdit.gallery = (p.gallery || []).slice();
    peEdit.tags = (p.tags || []).slice();

    $('#pe-name').value = p.name;
    $('#pe-code').value = p.code;
    $('#pe-addr').value = p.addr;
    var h = splitHours(p.hours);
    $('#pe-open').value = h.open;
    $('#pe-close').value = h.close;
    $('#pe-phone').value = p.phone || '';
    if ($('#pe-status-pill')) {
      var peOnline = p.status === 'online';
      $('#pe-status-pill').className = 'badge ' + (peOnline ? 'badge--leaf' : 'badge--neutral');
      $('#pe-status-pill').textContent = peOnline ? '营业中' : '已下架';
    }
    $('#pe-mode').value = p.mode.indexOf('分时') > -1 ? '分时场' : '整日场';
    $('#pe-desc').value = p.desc || '';
    $('#pe-intro').value = p.intro || '';
    $('#pe-notice').value = p.notice || '';
    $('#pe-updated').textContent = '最后更新：' + (p.updated || '—');

    renderPePickers();
    renderPeTags();
    syncPePreview();
  }

  function renderParkTeam() {
    var p = FIND_PARK(state.parkId);
    if (!p) return;
    if (!peEdit || peEdit.id !== p.id) loadPeEdit(p);
    peEdit.rules = entityRules(p);
    peEdit.declare = clone(p.declare || peEdit.declare);
    peEdit.admins = (p.admins || []).slice();
    peEdit.verifiers = normVerifiers(p.verifiers);

    $('#pe-pay').value = peEdit.rules.payMinutes;
    $('#pe-cancel').value = peEdit.rules.cancelHours;
    $('#pe-required').checked = peEdit.rules.required;
    $$('#pe-sign-mode [data-pesign]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-pesign') === peEdit.rules.signMode);
    });

    $('#pe-disclaimer-on').checked = !!peEdit.declare.disclaimer.on;
    $('#pe-disclaimer-text').value = peEdit.declare.disclaimer.text || '';
    $('#pe-disclaimer-text').disabled = !peEdit.declare.disclaimer.on;
    $('#pe-health-on').checked = !!peEdit.declare.health.on;
    $('#pe-health-text').value = peEdit.declare.health.text || '';
    $('#pe-health-text').disabled = !peEdit.declare.health.on;
    docCount('#pe-disclaimer-text', '#pe-disclaimer-count');
    docCount('#pe-health-text', '#pe-health-count');

    $('#pe-admin-chips').innerHTML = adminChips(peEdit.admins);
    $('#pe-verifier-chips').innerHTML = verifierChips(peEdit.verifiers, 'data-pe-ver-rm');
    $('#pe-admin-count').textContent = peEdit.admins.length + ' 人';
    $('#pe-verifier-count').textContent = peEdit.verifiers.length + ' 人';
    if ($('#pe-team-count')) $('#pe-team-count').textContent = (peEdit.admins.length + peEdit.verifiers.length) + ' 人';
    if ($('#pe-verifier-hint')) $('#pe-verifier-hint').textContent = '已存在的用户会自动显示姓名，无需重复填写。';
    if ($('#pe-verifier-name')) $('#pe-verifier-name').readOnly = false;
  }

  function FIND_PARK(id) {
    return PARKS.filter(function (p) { return p.id === id; })[0] || null;
  }

  /* 内容与配图：只保存这一块 */
  function saveParkContent() {
    var p = FIND_PARK(state.parkId);
    if (!p || !peEdit) return;

    var name = ($('#pe-name').value || '').trim();
    var desc = ($('#pe-desc').value || '').trim();

    if (!name) { toast('请填写公园名称', 'error'); $('#pe-name').focus(); return; }
    if (!desc) { toast('请填写一句话简介，小程序列表需要展示', 'error'); $('#pe-desc').focus(); return; }
    if (!peEdit.gallery.length) { toast('请至少选择 1 张相册配图', 'error'); return; }

    p.name = name;
    p.code = ($('#pe-code').value || '').trim() || p.code;
    p.addr = ($('#pe-addr').value || '').trim();
    p.hours = ($('#pe-open').value || '08:00') + ' – ' + ($('#pe-close').value || '20:00');
    p.phone = ($('#pe-phone').value || '').trim();
    p.mode = $('#pe-mode').value;
    p.cover = peEdit.cover;
    p.gallery = peEdit.gallery.slice();
    p.tags = peEdit.tags.slice();
    p.desc = desc;
    p.intro = ($('#pe-intro').value || '').trim();
    p.notice = ($('#pe-notice').value || '').trim();
    p.updated = stamp();

    state.logs.unshift({
      at: p.updated, who: '陈静', role: '超级管理员', act: '内容维护',
      what: '更新 <b>' + p.name + '</b> 图文内容', ip: '10.12.8.31'
    });

    renderParks();
    renderLogs();
    renderParkWorkspace();
    toast('「' + p.name + '」内容与配图已保存并同步到小程序');
  }

  /* 预约规则与声明：只保存这一块（核销员即时生效） */
  function saveParkTeam() {
    var p = FIND_PARK(state.parkId);
    if (!p || !peEdit) return;

    var rules = {
      payMinutes: Math.min(30, Math.max(5, Number($('#pe-pay').value) || RULES_DEFAULT.payMinutes)),
      cancelHours: Math.min(72, Math.max(0, Number($('#pe-cancel').value) || 0)),
      signMode: (peEdit.rules && peEdit.rules.signMode === 'check') ? 'check' : 'hand',
      required: $('#pe-required').checked
    };
    var disclaimer = {
      on: $('#pe-disclaimer-on').checked,
      text: ($('#pe-disclaimer-text').value || '').trim()
    };
    var health = {
      on: $('#pe-health-on').checked,
      text: ($('#pe-health-text').value || '').trim()
    };

    if (disclaimer.on && !disclaimer.text) { toast('免责声明已启用，但内容为空', 'error'); $('#pe-disclaimer-text').focus(); return; }
    if (health.on && !health.text) { toast('身体状况声明已启用，但内容为空', 'error'); $('#pe-health-text').focus(); return; }

    p.rules = rules;
    p.declare = { disclaimer: disclaimer, health: health };
    p.verifiers = normVerifiers(peEdit.verifiers);
    p.admins = (peEdit.admins || []).slice();
    p.updated = stamp();

    var stored = publishBookingConfig();

    state.logs.unshift({
      at: p.updated, who: '陈静', role: '超级管理员', act: '内容维护',
      what: '更新 <b>' + p.name + '</b> 预约规则与声明', ip: '10.12.8.31'
    });

    renderParks();
    renderLogs();
    renderParkWorkspace();
    toast('「' + p.name + '」预约规则与声明已保存' + (stored ? '' : '（本地存储不可用）'));
  }

  /* ---------------------------------------------------------------
     二次确认：下架会影响小程序前台可见性与新预约
     --------------------------------------------------------------- */
  var pendingConfirm = null;

  function askTakeDown(opts) {
    pendingConfirm = opts.onConfirm;
    $('#mc-title').textContent = opts.title || '确认下架';
    $('#mc-sub').textContent = opts.sub || '该操作会立即影响小程序前台的可见状态';
    $('#mc-name').textContent = opts.name;
    $('#mc-desc').textContent = opts.desc;
    $('#mc-list').innerHTML = (opts.bullets || []).map(function (b) {
      return '<li>' + b + '</li>';
    }).join('');
    $('#mc-confirm').textContent = opts.confirmText || '确认下架';
    openLayer('modal-confirm');
  }

  /* 营地上下架：下架前二次确认，上架直接执行 */
  function toggleParkStatus(id) {
    var p = FIND_PARK(id || state.parkId);
    if (!p) return;

    if (p.status === 'online') {
      askTakeDown({
        name: p.name + '（' + p.code + '）',
        desc: '下架后小程序将立即不再展示该营地，用户无法新建预约。',
        bullets: [
          '已售出的订单仍可正常核销与退款，不受影响',
          '营地详情页、图文内容与地图配置全部保留，可随时重新上架',
          '需要重新上架时，在营地详情页页头点「上架营地」即可'
        ],
        onConfirm: function () {
          p.status = 'offline';
          p.updated = stamp();
          state.logs.unshift({
            at: p.updated, who: '陈静', role: '超级管理员', act: '内容维护',
            what: '下架营地 <b>' + p.name + '</b>', ip: '10.12.8.31'
          });
          renderParks();
          renderLogs();
          if (state.view === 'park') renderParkWorkspace();
          toast('「' + p.name + '」已下架，已售订单不受影响');
        }
      });
      return;
    }

    p.status = 'online';
    p.updated = stamp();
    state.logs.unshift({
      at: p.updated, who: '陈静', role: '超级管理员', act: '内容维护',
      what: '上架营地 <b>' + p.name + '</b>', ip: '10.12.8.31'
    });
    renderParks();
    renderLogs();
    if (state.view === 'park') renderParkWorkspace();
    toast('「' + p.name + '」已上架，小程序可正常预约');
  }

  /* ------------------------------------------------------------------
     11.3 活动编辑器：内容 / 票种 / 日期
     ------------------------------------------------------------------ */

  var aeEdit = null;

  function blankAct() {
    return {
      id: '', title: '', cat: '亲子', place: '', limit: 4, sessionStock: 20,
      cover: ACT_IMAGES[0], gallery: [], tags: [], desc: '', intro: '', views: 0,
      admins: [], verifiers: [],
      declare: {
        disclaimer: { on: true, text: DEFAULT_DECLARE.disclaimer },
        health: { on: true, text: DEFAULT_DECLARE.health }
      },
      dates: [{ date: '2026-03-28', time: '09:00–11:30', state: '开放' }],
      tiers: [{ name: '单人票', price: 68, stock: 20, sold: 0, state: '在售' }]
    };
  }

  /* 每个活动一个独立页面：进入 / 切换都在同一页面内完成 */
  function openActWorkspace(id, tab) {
    var src = id ? findAct(id) : null;
    var draft = src ? JSON.parse(JSON.stringify(src)) : blankAct();
    aeEdit = { mode: src ? 'edit' : 'create', id: src ? src.id : '', draft: draft };
    go('act');
    switchAeTab(tab || 'content');
  }

  function renderActWorkspace() {
    if (!aeEdit) {
      var first = ACTIVITIES[0];
      if (!first) return;
      aeEdit = { mode: 'edit', id: first.id, draft: JSON.parse(JSON.stringify(first)) };
    }

    var draft = aeEdit.draft;
    var src = aeEdit.id ? findAct(aeEdit.id) : null;

    $('#ae-title').textContent = src ? src.title : (draft.title || '新建活动');
    $('#ae-sub').textContent = src
      ? src.id.toUpperCase() + ' · ' + src.cat + ' · ' + actStatus(src)
      : '新建活动：填写内容后，至少配置 1 个票种与 1 个日期才能保存';
    $('#ae-cover-thumb').src = '../assets/img/' + draft.cover;

    var switchOpts = ACTIVITIES.map(function (a) {
      return '<option value="' + a.id + '"' + (src && a.id === src.id ? ' selected' : '') + '>' +
        esc(a.title) + '</option>';
    }).join('');
    if (aeEdit.mode === 'create') switchOpts = '<option value="">新建活动（未保存）</option>' + switchOpts;
    $('#ae-switch').innerHTML = switchOpts;

    $('#ae-name').value = draft.title;
    if ($('#ae-place')) $('#ae-place').value = draft.place || '';
    $('#ae-cat').value = draft.cat;
    var st = actStatus(src || draft);
    if ($('#ae-state-pill')) {
      $('#ae-state-pill').className = 'badge ' + actStatusCls(st);
      $('#ae-state-pill').textContent = st;
    }
    if ($('#ae-limit')) $('#ae-limit').value = draft.limit;
    if ($('#ae-stock')) $('#ae-stock').value = draft.sessionStock;
    $('#ae-desc').value = draft.desc;
    $('#ae-intro').value = draft.intro;
    var stateBtn = $('#ae-toggle-status');
    if (stateBtn) {
      var off = !!(src && src.offline);
      stateBtn.className = 'btn btn--sm ' + (off ? 'btn--primary' : 'btn--danger-solid');
      stateBtn.innerHTML = (off ? icon('i-check', 'icon--sm') : icon('i-warning', 'icon--sm')) +
        (off ? '上架活动' : '下架活动');
    }
    if ($('#ae-content-state')) {
      $('#ae-content-state').textContent = aeEdit.mode === 'create'
        ? '新建活动：保存后即可继续配置票种与日期'
        : '最后更新：' + (src && src.updated ? src.updated : '—');
    }

    renderAePickers();
    renderAeTags();
    renderAeTiers();
    renderAeDates();
    renderAeTeam();
    renderAeOrders();
    renderEntityRefunds('act');
    renderEntityReport('act');
    syncAePreview();
    switchAeTab(state.aeTab || 'content');
  }

  function switchAeTab(tab) {
    if (aeEdit) {
      if (state.aeTab === 'tiers') readAeTiers();
      if (state.aeTab === 'dates') readAeDates();
    }
    state.aeTab = tab;
    $$('#ae-tabs .tabstrip__item').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-aetab') === tab);
    });
    $$('.ae-pane').forEach(function (pane) {
      pane.classList.toggle('is-active', pane.id === 'ae-pane-' + tab);
    });

    if (tab === 'refunds') renderEntityRefunds('act');
    if (tab === 'report') renderEntityReport('act');
    alignTabStrip('#ae-tabs');

    /* 订单、核销、退款与报表是宽内容，隐藏右侧预览铺满 */
    var wide = tab === 'orders' || tab === 'verify' || tab === 'refunds' || tab === 'report';
    if ($('#ae-layout')) $('#ae-layout').classList.toggle('is-wide', wide);
    if ($('#ae-preview')) $('#ae-preview').hidden = wide;
  }

  /* 活动页内的订单、核销与顶部指标 */
  function renderAeOrders() {
    var id = aeEdit && aeEdit.draft ? aeEdit.draft.id : '';
    var draft = aeEdit && aeEdit.draft ? aeEdit.draft : { tiers: [] };
    var orders = actOrdersOf(id);
    var verified = orders.filter(function (o) { return !!o.verified; });

    if ($('#ae-order-count')) $('#ae-order-count').textContent = orders.length;
    if ($('#ae-verify-count')) $('#ae-verify-count').textContent = verified.length;
    if ($('#ae-count-verifiers')) $('#ae-count-verifiers').textContent = normVerifiers(draft.verifiers).length;
    if ($('#ae-count-refunds')) {
      $('#ae-count-refunds').textContent = state.refunds.filter(function (r) {
        return r.type === 'activity' && r.actId === id && r.state === 'pending';
      }).length;
    }

    $('#ae-order-rows').innerHTML = orders.length ? orders.map(function (o) {
      return '<tr data-act-order="' + o.no + '" style="cursor:pointer">' +
        '<td class="u-mono" style="font-size:var(--fs-micro)">' + o.no + '</td>' +
        '<td>' + o.guest + '<div class="cell-main__meta">' + o.phone + '</div></td>' +
        '<td>' + o.tierText + '</td>' +
        '<td><span class="u-mono">' + o.date + '</span><div class="cell-main__meta">' + o.time + '</div></td>' +
        '<td class="is-num">' + o.qty + '</td>' +
        '<td class="is-num">' + money(o.amount) + '</td>' +
        '<td>' + orderBadge(o.status) + '</td>' +
        '<td><div class="row-actions"><button class="link-btn" type="button" data-order-open="' + o.no + '">详情</button></div></td>' +
      '</tr>';
    }).join('') : emptyRow(8, '该活动还没有预约订单', '小程序下单后会实时出现在这里。');

    var verifiers = ['王强', '李静', '何丽'];
    $('#ae-verify-rows').innerHTML = verified.length ? verified.map(function (o, idx) {
      return '<tr>' +
        '<td class="u-mono" style="font-size:var(--fs-micro)">' + o.verified + '</td>' +
        '<td class="u-mono" style="font-size:var(--fs-micro)">' + o.no + '</td>' +
        '<td>' + o.tierText + '</td>' +
        '<td class="is-num">' + o.qty + '</td>' +
        '<td>' + verifiers[idx % verifiers.length] + '</td>' +
      '</tr>';
    }).join('') : emptyRow(5, '暂无核销记录', '活动开始后，现场扫码即可出现在这里。');

    var sold = draft.tiers.reduce(function (n, t) { return n + (Number(t.sold) || 0); }, 0);
    var left = draft.tiers.reduce(function (n, t) {
      return n + (t.state === '在售' ? Math.max(0, (Number(t.stock) || 0) - (Number(t.sold) || 0)) : 0);
    }, 0);
    var pending = orders.filter(function (o) { return o.status === 'unused'; })
      .reduce(function (n, o) { return n + o.qty; }, 0);
    var revenue = orders.filter(function (o) { return o.status === 'unused' || o.status === 'used'; })
      .reduce(function (n, o) { return n + o.amount; }, 0);

    if ($('#ae-kpi-sold')) $('#ae-kpi-sold').textContent = sold + ' 张';
    if ($('#ae-kpi-left')) $('#ae-kpi-left').textContent = left + ' 张';
    if ($('#ae-kpi-pending')) $('#ae-kpi-pending').textContent = pending + ' 张';
    if ($('#ae-kpi-revenue')) $('#ae-kpi-revenue').textContent = money(revenue);
  }

  function renderAePickers() {
    var d = aeEdit.draft;
    $('#ae-cover-pick').innerHTML = ACT_IMAGES.map(function (f) {
      return imgPickItem(f, 'data-ae-cover', d.cover === f);
    }).join('') + uploadTile();
    $('#ae-gallery-pick').innerHTML = ACT_IMAGES.map(function (f) {
      return imgPickItem(f, 'data-ae-gallery', d.gallery.indexOf(f) > -1);
    }).join('') + uploadTile();
    $('#ae-gallery-count').textContent = d.gallery.length + '/6';
  }

  function renderAeTags() {
    var d = aeEdit.draft;
    $('#ae-tags').innerHTML = ACT_TAGS.map(function (t) {
      var on = d.tags.indexOf(t) > -1;
      return '<button class="chip chip--pick' + (on ? ' is-on' : '') + '" type="button" data-ae-tag="' + t + '"' +
        ' aria-pressed="' + (on ? 'true' : 'false') + '">' + t + '</button>';
    }).join('');
  }

  function readAeTiers() {
    if ($('#ae-limit')) aeEdit.draft.limit = Math.min(20, Math.max(1, parseInt($('#ae-limit').value, 10) || 1));
    if ($('#ae-stock')) aeEdit.draft.sessionStock = Math.max(1, parseInt($('#ae-stock').value, 10) || 1);
    var rows = $$('#ae-tier-rows tr[data-ae-tier-row]');
    if (!rows.length) return;
    aeEdit.draft.tiers = rows.map(function (tr) {
      var num = function (sel, dflt) {
        var v = parseFloat(tr.querySelector(sel).value);
        return isNaN(v) ? dflt : Math.round(v);
      };
      return {
        name: tr.querySelector('[data-ae-tn]').value.trim(),
        price: num('[data-ae-tp]', 0),
        stock: num('[data-ae-ts]', 0),
        sold: Number(tr.getAttribute('data-sold')) || 0,
        state: tr.querySelector('[data-ae-tst]').value
      };
    });
  }

  function renderAeTiers() {
    var d = aeEdit.draft;
    $('#ae-tier-rows').innerHTML = d.tiers.length ? d.tiers.map(function (t, i) {
      return '<tr data-ae-tier-row="' + i + '" data-sold="' + t.sold + '">' +
        '<td><input class="input input--sm" type="text" data-ae-tn value="' + esc(t.name) + '"' +
          ' aria-label="票种 ' + (i + 1) + ' 名称"/></td>' +
        '<td class="is-num"><input class="input input--sm is-num" type="number" min="0" step="1" data-ae-tp' +
          ' value="' + t.price + '" aria-label="票种 ' + (i + 1) + ' 单价"/></td>' +
        '<td class="is-num"><input class="input input--sm is-num" type="number" min="1" step="1" data-ae-ts' +
          ' value="' + t.stock + '" aria-label="票种 ' + (i + 1) + ' 库存"/></td>' +
        '<td class="is-num u-muted">' + t.sold + '</td>' +
        '<td><select class="select select--sm" data-ae-tst aria-label="票种 ' + (i + 1) + ' 状态">' +
          '<option' + (t.state === '在售' ? ' selected' : '') + '>在售</option>' +
          '<option' + (t.state !== '在售' ? ' selected' : '') + '>停售</option>' +
        '</select></td>' +
        '<td><button class="link-btn link-btn--danger" type="button" data-ae-tier-del="' + i + '">删除</button></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="6" class="u-muted">还没有票种，请先新增 1 个票种。</td></tr>';
  }

  function readAeDates() {
    var rows = $$('#ae-date-rows tr[data-ae-date-row]');
    if (!rows.length) return;
    aeEdit.draft.dates = rows.map(function (tr) {
      return {
        date: tr.querySelector('[data-ae-dd]').value,
        time: tr.querySelector('[data-ae-dt]').value.trim(),
        state: tr.querySelector('[data-ae-ds]').value
      };
    });
  }

  function renderAeDates() {
    var d = aeEdit.draft;
    $('#ae-date-rows').innerHTML = d.dates.length ? d.dates.map(function (x, i) {
      return '<tr data-ae-date-row="' + i + '">' +
        '<td><input class="input input--sm" type="date" data-ae-dd value="' + esc(x.date) + '"' +
          ' aria-label="第 ' + (i + 1) + ' 个日期"/></td>' +
        '<td><input class="input input--sm" type="text" data-ae-dt value="' + esc(x.time) + '"' +
          ' placeholder="09:00–11:30" aria-label="第 ' + (i + 1) + ' 个场次时间"/></td>' +
        '<td><select class="select select--sm" data-ae-ds aria-label="第 ' + (i + 1) + ' 个日期状态">' +
          '<option' + (x.state === '开放' ? ' selected' : '') + '>开放</option>' +
          '<option' + (x.state !== '开放' ? ' selected' : '') + '>停售</option>' +
        '</select></td>' +
        '<td><button class="link-btn link-btn--danger" type="button" data-ae-date-del="' + i + '">删除</button></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="4" class="u-muted">还没有日期，请至少新增 1 个日期。</td></tr>';
  }

  function syncAePreview() {
    var d = aeEdit.draft;
    var name = ($('#ae-name').value || '').trim();
    var desc = ($('#ae-desc').value || '').trim();
    var open = d.dates.filter(function (x) { return x.state === '开放'; });
    var stock = d.tiers.reduce(function (n, t) { return n + (Number(t.stock) || 0); }, 0);
    var sold = d.tiers.reduce(function (n, t) { return n + (Number(t.sold) || 0); }, 0);

    $('#ae-prev-name').textContent = name || '未命名活动';
    $('#ae-prev-img').src = '../assets/img/' + d.cover;
    $('#ae-prev-meta').textContent = $('#ae-cat').value + ' · ' + actTierRange({ tiers: d.tiers });
    $('#ae-prev-desc').textContent = desc || '一句话描述会显示在活动列表卡片上';
    $('#ae-prev-tags').innerHTML = d.tags.map(function (t) {
      return '<span class="chip chip--xs">' + esc(t) + '</span>';
    }).join('');
    $('#ae-prev-tickets').innerHTML = d.tiers.length ? d.tiers.map(function (t) {
      return '<span class="mp-prev__ticket' + (t.state === '在售' ? '' : ' is-off') + '">' +
        esc(t.name || '未命名') + ' ¥' + (Number(t.price) || 0) + '</span>';
    }).join('') : '<span class="u-faint">尚未配置票种</span>';
    $('#ae-prev-dates').textContent = open.length
      ? '可选 ' + open.length + ' 个日期 · ' + (open[0].time || '场次待定')
      : '暂无可选日期';

    $('#ae-desc-count').textContent = ($('#ae-desc').value || '').length;
    $('#ae-intro-count').textContent = ($('#ae-intro').value || '').length;
    $('#ae-tier-sum').textContent = d.tiers.length + ' 个票种 · 库存 ' + stock + ' 张 · 已售 ' + sold + ' 张';
    $('#ae-date-sum').textContent = d.dates.length + ' 个日期 · 开放 ' + open.length + ' 个';
    if ($('#ae-tier-saved')) {
      $('#ae-tier-saved').textContent = '改动需点击保存后才会同步到小程序';
    }
    if ($('#ae-date-saved')) {
      $('#ae-date-saved').textContent = '改动需点击保存后才会同步到小程序';
    }
  }

  /* ------------------------------------------------------------------
     每个分区独立保存：内容 / 票种 / 日期 / 规则与声明
     ------------------------------------------------------------------ */

  function aeContentValid() {
    var d = aeEdit.draft;
    var title = ($('#ae-name').value || '').trim();
    var desc = ($('#ae-desc').value || '').trim();
    if (!title) {
      switchAeTab('content');
      toast('请填写活动名称', 'error');
      $('#ae-name').focus();
      return false;
    }
    if (!desc) {
      switchAeTab('content');
      toast('请填写一句话描述', 'error');
      $('#ae-desc').focus();
      return false;
    }
    return true;
  }

  /* 新建活动时，任何分区保存都会先落库一次，得到 id */
  function aeEnsureRecord() {
    if (aeEdit.mode !== 'create') {
      var cur = findAct(aeEdit.id);
      if (!cur) return null;
      return cur;
    }
    if (!aeContentValid()) return null;

    var nextNum = 1;
    ACTIVITIES.forEach(function (a) {
      var n = parseInt(String(a.id).replace(/[^0-9]/g, ''), 10) || 0;
      if (n >= nextNum) nextNum = n + 1;
    });
    var draft = aeEdit.draft;
    draft.id = 'a' + nextNum;
    draft.views = 0;
    draft.title = ($('#ae-name').value || '').trim();
    draft.desc = ($('#ae-desc').value || '').trim();
    draft.intro = ($('#ae-intro').value || '').trim();
    draft.cat = $('#ae-cat').value;
    ACTIVITIES.push(draft);
    aeEdit = { mode: 'edit', id: draft.id, draft: JSON.parse(JSON.stringify(draft)) };
    renderActs();
    return findAct(draft.id);
  }

  function aeCommit(fields, logText) {
    var target = aeEnsureRecord();
    if (!target) return null;
    Object.keys(fields).forEach(function (k) { target[k] = fields[k]; });
    target.updated = stamp();

    state.logs.unshift({
      at: target.updated, who: '陈静', role: '超级管理员', act: '活动维护',
      what: logText.replace('%s', target.title), ip: '10.12.8.31'
    });

    aeEdit = { mode: 'edit', id: target.id, draft: JSON.parse(JSON.stringify(target)) };
    renderActs();
    renderLogs();
    renderActWorkspace();
    return target;
  }

  function saveActContent() {
    if (!aeEdit) return;
    if (!aeContentValid()) return;

    var fields = {
      title: ($('#ae-name').value || '').trim(),
      desc: ($('#ae-desc').value || '').trim(),
      intro: ($('#ae-intro').value || '').trim(),
      cat: $('#ae-cat').value,
      place: ($('#ae-place').value || '').trim(),
      cover: aeEdit.draft.cover,
      gallery: (aeEdit.draft.gallery || []).slice(),
      tags: (aeEdit.draft.tags || []).slice()
    };

    var t = aeCommit(fields, '更新活动 <b>%s</b> 内容与配图');
    if (!t) return;
    switchAeTab('content');
    toast('「' + t.title + '」内容与配图已保存');
  }

  function saveActTiers() {
    if (!aeEdit) return;
    readAeTiers();
    var d = aeEdit.draft;

    if (!d.tiers.length) { switchAeTab('tiers'); toast('请至少新增 1 个票种', 'error'); return; }

    var names = {};
    for (var i = 0; i < d.tiers.length; i++) {
      var tier = d.tiers[i];
      if (!tier.name) { switchAeTab('tiers'); toast('第 ' + (i + 1) + ' 个票种缺少名称', 'error'); return; }
      if (names[tier.name]) { switchAeTab('tiers'); toast('票种名称「' + tier.name + '」重复', 'error'); return; }
      names[tier.name] = 1;
      if (tier.stock < 1) { switchAeTab('tiers'); toast('「' + tier.name + '」库存需 ≥ 1', 'error'); return; }
      if (tier.stock < tier.sold) {
        switchAeTab('tiers');
        toast('「' + tier.name + '」库存不得小于已售 ' + tier.sold + ' 张', 'error');
        return;
      }
    }

    var limit = Math.min(20, Math.max(1, parseInt($('#ae-limit').value, 10) || 1));
    var sessionStock = Math.max(1, parseInt($('#ae-stock').value, 10) || 1);
    var tierTotal = d.tiers.reduce(function (n, x) { return n + (Number(x.stock) || 0); }, 0);

    if (tierTotal > sessionStock) {
      switchAeTab('tiers');
      toast('各票种库存合计 ' + tierTotal + ' 张，已超过每场库存上限 ' + sessionStock + ' 张', 'error');
      return;
    }

    var t = aeCommit({ tiers: d.tiers, limit: limit, sessionStock: sessionStock },
      '更新活动 <b>%s</b> 票种、库存与销售规则');
    if (!t) return;
    switchAeTab('tiers');
    toast('「' + t.title + '」票种与销售规则已保存（' + d.tiers.length + ' 个票种，每单限购 ' + limit + ' 张）');
  }

  function saveActDates() {
    if (!aeEdit) return;
    readAeDates();
    var d = aeEdit.draft;

    if (!d.dates.length) { switchAeTab('dates'); toast('请至少新增 1 个日期', 'error'); return; }

    var days = {};
    for (var j = 0; j < d.dates.length; j++) {
      var x = d.dates[j];
      if (!x.date) { switchAeTab('dates'); toast('第 ' + (j + 1) + ' 个日期未填写', 'error'); return; }
      if (days[x.date]) { switchAeTab('dates'); toast('日期 ' + x.date + ' 重复', 'error'); return; }
      days[x.date] = 1;
    }

    var t = aeCommit({
      dates: d.dates,
      range: actRange(d),
      time: actTime(d)
    }, '更新活动 <b>%s</b> 日期与场次');
    if (!t) return;
    switchAeTab('dates');
    toast('「' + t.title + '」日期与场次已保存（' + d.dates.length + ' 个日期）');
  }

  function saveActTeam() {
    if (!aeEdit) return;
    var d = aeEdit.draft;

    var rules = {
      payMinutes: Math.min(30, Math.max(5, Number($('#ae-pay').value) || RULES_DEFAULT.payMinutes)),
      cancelHours: Math.min(72, Math.max(0, Number($('#ae-cancel').value) || 0)),
      signMode: (d.rules && d.rules.signMode === 'check') ? 'check' : 'hand',
      required: $('#ae-required').checked
    };
    var disclaimer = {
      on: $('#ae-disclaimer-on').checked,
      text: ($('#ae-disclaimer-text').value || '').trim()
    };
    var health = {
      on: $('#ae-health-on').checked,
      text: ($('#ae-health-text').value || '').trim()
    };

    if (disclaimer.on && !disclaimer.text) { switchAeTab('team'); toast('免责声明已启用，但内容为空', 'error'); $('#ae-disclaimer-text').focus(); return; }
    if (health.on && !health.text) { switchAeTab('team'); toast('身体状况声明已启用，但内容为空', 'error'); $('#ae-health-text').focus(); return; }

    var verifiers = normVerifiers(d.verifiers);
    var t = aeCommit({
      rules: rules,
      declare: { disclaimer: disclaimer, health: health },
      verifiers: verifiers,
      admins: (d.admins || []).slice()
    }, '更新活动 <b>%s</b> 预约规则与声明');
    if (!t) return;

    publishBookingConfig();
    switchAeTab('team');
    toast('「' + t.title + '」预约规则与声明已保存，' + verifiers.length + ' 位核销员同步');
  }

  /* 活动上下架：下架前二次确认，上架直接执行 */
  function toggleActStatus() {
    if (!aeEdit) return;
    var target = aeEdit.id ? findAct(aeEdit.id) : null;
    if (!target) { toast('请先保存活动后再上下架', 'warn'); return; }

    if (!target.offline) {
      askTakeDown({
        name: target.title + '（' + target.id.toUpperCase() + '）',
        desc: '下架后小程序将立即不再展示该活动，用户无法新建预约与购票。',
        bullets: [
          '已售出的门票仍可正常核销与退款，不受影响',
          '活动内容、票种、日期与核销员配置全部保留，可随时重新上架',
          '需要重新上架时，在活动详情页页头点「上架活动」即可'
        ],
        onConfirm: function () {
          target.offline = true;
          target.updated = stamp();
          state.logs.unshift({
            at: target.updated, who: '陈静', role: '超级管理员', act: '活动维护',
            what: '下架活动 <b>' + target.title + '</b>', ip: '10.12.8.31'
          });
          aeEdit = { mode: 'edit', id: target.id, draft: JSON.parse(JSON.stringify(target)) };
          renderActs();
          renderLogs();
          renderActWorkspace();
          toast('「' + target.title + '」已下架，已售订单不受影响');
        }
      });
      return;
    }

    target.offline = false;
    target.updated = stamp();
    state.logs.unshift({
      at: target.updated, who: '陈静', role: '超级管理员', act: '活动维护',
      what: '上架活动 <b>' + target.title + '</b>', ip: '10.12.8.31'
    });
    aeEdit = { mode: 'edit', id: target.id, draft: JSON.parse(JSON.stringify(target)) };
    renderActs();
    renderLogs();
    renderActWorkspace();
    toast('「' + target.title + '」已重新上架');
  }

  /* ------------------------------------------------------------------
     13 操作日志
     ------------------------------------------------------------------ */

  function renderLogs() {
    var kw = ($('#log-search').value || '').trim();
    var act = $('#log-action').value;

    var list = state.logs.filter(function (l) {
      var plain = l.who + l.what.replace(/<[^>]+>/g, '');
      var hitKw = !kw || plain.indexOf(kw) > -1;
      var hitAct = act === 'all' || l.act === act;
      return hitKw && hitAct;
    });

    $('#log-count').textContent = list.length;

    if (!list.length) {
      $('#log-list').innerHTML = '<div class="state" style="padding:var(--sp-10) 0">' +
        '<span class="state__icon">' + icon('i-list', 'icon--lg') + '</span>' +
        '<div class="state__title">没有匹配的日志</div>' +
        '<p class="state__desc">调整关键词或动作类型后重试。</p></div>';
      return;
    }

    $('#log-list').innerHTML = list.map(function (l) {
      return '<div class="log-row">' +
        '<span class="log-row__time">' + l.at + '</span>' +
        '<span class="log-row__who">' + l.who + '<small>' + l.role + '</small></span>' +
        '<span class="log-row__what">' + badge(l.act, 'badge--neutral') + ' ' + l.what + '</span>' +
        '<span class="log-row__ip">' + l.ip + '</span>' +
      '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     浮层控制
     ------------------------------------------------------------------ */

  function openLayer(id) {
    var target = document.getElementById(id);
    if (!target) return;
    $('#ad-overlay').classList.add('is-open');
    window.UI.openOverlay(target);
  }

  function closeLayers() {
    $('#ad-overlay').classList.remove('is-open');
    window.UI.closeOverlays();
  }

  /* ------------------------------------------------------------------
     小程序配置：首页装修 / 预约声明
     ------------------------------------------------------------------ */

  var HOME_KEY = 'park.home.v1';
  var BOOKING_KEY = 'park.booking.v1';

  var HOME_DEFAULT = {
    label: '斗留位 · 本季推荐',
    title: '把周末，种进田野里。',
    desc: '认领一亩真实稻田，插秧、管水、收割全程参与；也可先买体验票试试。',
    cta: '预约我有一亩田',
    bg: 'hero-field.svg',
    scrim: 46,
    palette: 'leaf',
    modules: { entries: true, parks: true, acts: true }
  };

  var HOME_BGS = [
    { file: 'hero-field.svg', name: '黄昏稻田' },
    { file: 'hero-river.svg', name: '月下河湾' },
    { file: 'hero-night.svg', name: '星空营地' }
  ];

  var PALETTES = [
    { id: 'leaf', name: '稻田绿', hint: '默认 · 品牌主色', dots: ['--leaf-700', '--leaf-500', '--leaf-200'] },
    { id: 'wheat', name: '麦穗金', hint: '丰收 · 活动季', dots: ['--wheat-700', '--wheat-500', '--wheat-300'] },
    { id: 'cyan', name: '科技青', hint: '数据 · 数字化', dots: ['--cyan-700', '--cyan-500', '--cyan-300'] },
    { id: 'forest', name: '墨林绿', hint: '夜间 · 静奢', dots: ['--forest-700', '--forest-500', '--leaf-300'] }
  ];

  /* 变量值指向既有令牌，切换配色不新增颜色 */
  var PALETTE_VARS = {
    leaf: { '--leaf-600': 'var(--leaf-600)', '--leaf-700': 'var(--leaf-700)', '--leaf-300': 'var(--leaf-300)', '--leaf-100': 'var(--leaf-100)', '--leaf-50': 'var(--leaf-50)' },
    wheat: { '--leaf-600': 'var(--wheat-700)', '--leaf-700': 'var(--wheat-700)', '--leaf-300': 'var(--wheat-400)', '--leaf-100': 'var(--wheat-100)', '--leaf-50': 'var(--wheat-50)' },
    cyan: { '--leaf-600': 'var(--cyan-700)', '--leaf-700': 'var(--cyan-700)', '--leaf-300': 'var(--cyan-300)', '--leaf-100': 'var(--cyan-100)', '--leaf-50': 'var(--cyan-50)' },
    forest: { '--leaf-600': 'var(--forest-600)', '--leaf-700': 'var(--forest-700)', '--leaf-300': 'var(--leaf-300)', '--leaf-100': 'var(--mist-100)', '--leaf-50': 'var(--mist-50)' }
  };

  /* 每个活动 / 公园各自持有预约规则；这里是新建实体的初始值 */
  var RULES_DEFAULT = {
    payMinutes: 10,
    cancelHours: 24,
    signMode: 'hand',
    required: true
  };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function readStore(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) { return false; }
  }

  function loadHomeCfg() {
    var saved = readStore(HOME_KEY) || {};
    var cfg = clone(HOME_DEFAULT);
    ['label', 'title', 'desc', 'cta', 'bg', 'palette'].forEach(function (k) {
      if (typeof saved[k] === 'string' && saved[k].trim()) cfg[k] = saved[k];
    });
    if (saved.scrim != null && !isNaN(Number(saved.scrim))) cfg.scrim = Number(saved.scrim);
    if (saved.modules) {
      Object.keys(cfg.modules).forEach(function (k) {
        if (typeof saved.modules[k] === 'boolean') cfg.modules[k] = saved.modules[k];
      });
    }
    return cfg;
  }

  var homeCfg = loadHomeCfg();

  /* ------------------------------------------------------------------
     按实体发布：每个活动 / 公园自己的预约规则、声明与核销员
     ------------------------------------------------------------------ */
  function entityRules(obj) {
    var r = obj.rules || {};
    return {
      payMinutes: Number(r.payMinutes) || RULES_DEFAULT.payMinutes,
      cancelHours: isNaN(Number(r.cancelHours)) ? RULES_DEFAULT.cancelHours : Number(r.cancelHours),
      signMode: r.signMode === 'check' ? 'check' : 'hand',
      required: typeof r.required === 'boolean' ? r.required : RULES_DEFAULT.required
    };
  }

  function publishBookingConfig() {
    var payload = { version: 2, entities: { parks: {}, acts: {} } };

    function pack(obj) {
      return {
        rules: entityRules(obj),
        disclaimer: obj.declare.disclaimer,
        health: obj.declare.health,
        verifiers: normVerifiers(obj.verifiers),
        admins: (obj.admins || []).slice()
      };
    }

    PARKS.forEach(function (p) { payload.entities.parks[p.id] = pack(p); });
    ACTIVITIES.forEach(function (a) { payload.entities.acts[a.id] = pack(a); });
    return writeStore(BOOKING_KEY, payload);
  }

  function applySavedEntities() {
    var saved = readStore(BOOKING_KEY);
    if (!saved || !saved.entities) return;

    function apply(obj, d) {
      if (!d) return;
      if (d.rules) obj.rules = clone(d.rules);
      if (d.disclaimer && d.health) {
        obj.declare = { disclaimer: clone(d.disclaimer), health: clone(d.health) };
      }
      if (Array.isArray(d.verifiers)) obj.verifiers = normVerifiers(d.verifiers);
      if (Array.isArray(d.admins)) obj.admins = d.admins.slice();
    }

    PARKS.forEach(function (p) { apply(p, saved.entities.parks && saved.entities.parks[p.id]); });
    ACTIVITIES.forEach(function (a) { apply(a, saved.entities.acts && saved.entities.acts[a.id]); });
  }

  function adminChips(list) {
    if (!list || !list.length) {
      return '<span class="team-empty">尚未分配负责人 · 到「系统 → 用户管理」分配</span>';
    }
    return list.map(function (id) {
      var u = userById(id);
      return '<span class="team-chip">' + (u ? esc(u.name) : id) +
        '<small>' + (u ? u.phone + ' · ' + u.role : '') + '</small></span>';
    }).join('');
  }

  function verifierChips(list, attr) {
    var vs = normVerifiers(list);
    if (!vs.length) return '<span class="team-empty">未添加核销员</span>';
    return vs.map(function (v) {
      var owner = phoneOwner(v.phone);
      var name = owner ? owner.name : v.name;
      return '<span class="team-chip">' + (name ? esc(name) : '未命名核销员') +
        '<small>' + v.phone + (name && owner ? '' : ' · 新增') + '</small>' +
        '<button type="button" ' + attr + '="' + v.phone + '" aria-label="移除核销员 ' + v.phone + '">×</button>' +
      '</span>';
    }).join('');
  }

  function docCount(el, label) {
    if ($(label)) $(label).textContent = ($(el).value || '').length + '/400';
  }

  function renderAeTeam() {
    var d = aeEdit.draft;
    d.rules = entityRules(d);
    d.declare = d.declare || clone({
      disclaimer: { on: true, text: DEFAULT_DECLARE.disclaimer },
      health: { on: true, text: DEFAULT_DECLARE.health }
    });
    d.admins = d.admins || [];
    d.verifiers = normVerifiers(d.verifiers);

    $('#ae-pay').value = d.rules.payMinutes;
    $('#ae-cancel').value = d.rules.cancelHours;
    $('#ae-required').checked = d.rules.required;
    $$('#ae-sign-mode [data-aesign]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-aesign') === d.rules.signMode);
    });

    $('#ae-disclaimer-on').checked = !!d.declare.disclaimer.on;
    $('#ae-disclaimer-text').value = d.declare.disclaimer.text || '';
    $('#ae-disclaimer-text').disabled = !d.declare.disclaimer.on;
    $('#ae-health-on').checked = !!d.declare.health.on;
    $('#ae-health-text').value = d.declare.health.text || '';
    $('#ae-health-text').disabled = !d.declare.health.on;
    docCount('#ae-disclaimer-text', '#ae-disclaimer-count');
    docCount('#ae-health-text', '#ae-health-count');

    var aeAdmins = d.admins || [];
    var aeVers = normVerifiers(d.verifiers);
    $('#ae-admin-chips').innerHTML = adminChips(aeAdmins);
    $('#ae-verifier-chips').innerHTML = verifierChips(d.verifiers, 'data-ae-ver-rm');
    $('#ae-admin-count').textContent = aeAdmins.length + ' 人';
    $('#ae-verifier-count').textContent = aeVers.length + ' 人';
    if ($('#ae-team-count')) $('#ae-team-count').textContent = (aeAdmins.length + aeVers.length) + ' 人';
    if ($('#ae-verifier-hint')) $('#ae-verifier-hint').textContent = '已存在的用户会自动显示姓名，无需重复填写。';
    if ($('#ae-verifier-name')) $('#ae-verifier-name').readOnly = false;
  }

  function renderPeTeam() {
    var d = peEdit;
    d.rules = entityRules(d);
    d.declare = d.declare || clone({
      disclaimer: { on: true, text: DEFAULT_DECLARE.disclaimer },
      health: { on: true, text: DEFAULT_DECLARE.health }
    });
    d.admins = d.admins || [];
    d.verifiers = normVerifiers(d.verifiers);

    $('#pe-pay').value = d.rules.payMinutes;
    $('#pe-cancel').value = d.rules.cancelHours;
    $('#pe-required').checked = d.rules.required;
    $$('#pe-sign-mode [data-pesign]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-pesign') === d.rules.signMode);
    });

    $('#pe-disclaimer-on').checked = !!d.declare.disclaimer.on;
    $('#pe-disclaimer-text').value = d.declare.disclaimer.text || '';
    $('#pe-disclaimer-text').disabled = !d.declare.disclaimer.on;
    $('#pe-health-on').checked = !!d.declare.health.on;
    $('#pe-health-text').value = d.declare.health.text || '';
    $('#pe-health-text').disabled = !d.declare.health.on;
    docCount('#pe-disclaimer-text', '#pe-disclaimer-count');
    docCount('#pe-health-text', '#pe-health-count');

    var peAdmins = d.admins || [];
    var peVers = normVerifiers(d.verifiers);
    $('#pe-admin-chips').innerHTML = adminChips(peAdmins);
    $('#pe-verifier-chips').innerHTML = verifierChips(d.verifiers, 'data-pe-ver-rm');
    $('#pe-admin-count').textContent = peAdmins.length + ' 人';
    $('#pe-verifier-count').textContent = peVers.length + ' 人';
    if ($('#pe-team-count')) $('#pe-team-count').textContent = (peAdmins.length + peVers.length) + ' 人';
    if ($('#pe-verifier-hint')) $('#pe-verifier-hint').textContent = '已存在的用户会自动显示姓名，无需重复填写。';
    if ($('#pe-verifier-name')) $('#pe-verifier-name').readOnly = false;
  }

  /* 页签角标跟随核销员数量 */
  function syncVerifierBadge(kind) {
    var holder = kind === 'act' ? (aeEdit && aeEdit.draft) : peEdit;
    var n = normVerifiers(holder && holder.verifiers).length;
    var el = $(kind === 'act' ? '#ae-count-verifiers' : '#pk-count-verifiers');
    if (el) el.textContent = n;

    var admins = ((holder && holder.admins) || []).length;
    var total = $(kind === 'act' ? '#ae-team-count' : '#pe-team-count');
    if (total) total.textContent = (n + admins) + ' 人';
  }

  function addVerifier(kind, phoneSel, nameSel) {
    var holder = kind === 'act' ? (aeEdit && aeEdit.draft) : peEdit;
    if (!holder) return;
    holder.verifiers = normVerifiers(holder.verifiers);

    var phone = String($(phoneSel).value || '').replace(/\D/g, '');
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      toast('请输入正确的 11 位手机号', 'warn');
      $(phoneSel).focus();
      return;
    }
    if (holder.verifiers.some(function (v) { return v.phone === phone; })) {
      toast('该手机号已在核销员列表中', 'warn');
      return;
    }

    var owner = phoneOwner(phone);
    var name = owner ? owner.name : String($(nameSel).value || '').trim();
    if (!name) {
      toast('该手机号不是系统用户，请填写姓名', 'warn');
      $(nameSel).focus();
      return;
    }

    holder.verifiers.push({ phone: phone, name: name });
    $(phoneSel).value = '';
    $(nameSel).value = '';
    $(nameSel).readOnly = false;
    if (kind === 'act') renderAeTeam(); else renderPeTeam();
    syncVerifierBadge(kind);
    toast('已添加核销员「' + name + '」' + (owner ? '（现有用户）' : '（新增核销员）'));
  }

  function removeVerifier(kind, phone) {
    var holder = kind === 'act' ? (aeEdit && aeEdit.draft) : peEdit;
    if (!holder) return;
    holder.verifiers = normVerifiers(holder.verifiers).filter(function (v) { return v.phone !== phone; });
    if (kind === 'act') renderAeTeam(); else renderPeTeam();
    syncVerifierBadge(kind);
    toast('已移除核销员 ' + phone);
  }


  function stampNow() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function renderHomeDecor() {
    $('#hc-title').value = homeCfg.title;
    $('#hc-label').value = homeCfg.label;
    $('#hc-desc').value = homeCfg.desc;
    $('#hc-cta').value = homeCfg.cta;
    $('#hc-scrim').value = homeCfg.scrim;
    $('#hc-scrim-val').textContent = homeCfg.scrim + '%';
    $('#hc-mod-entries').checked = homeCfg.modules.entries;
    $('#hc-mod-parks').checked = homeCfg.modules.parks;
    $('#hc-mod-acts').checked = homeCfg.modules.acts;
    paintCounts();
    renderBgPick();
    renderPalette();
    syncHomePreview();
  }

  function paintCounts() {
    $('#hc-title-count').textContent = $('#hc-title').value.length;
    $('#hc-desc-count').textContent = $('#hc-desc').value.length;
  }

  function renderBgPick() {
    $('#hc-bg-pick').innerHTML = HOME_BGS.map(function (b) {
      var on = homeCfg.bg === b.file;
      return '<button class="img-pick__item' + (on ? ' is-on' : '') + '" type="button" data-hc-bg="' + b.file + '"' +
        ' aria-pressed="' + on + '" aria-label="' + b.name + '">' +
        '<img src="../assets/img/' + b.file + '" alt="' + b.name + '"/>' +
        '<span class="img-pick__tick"><svg class="icon icon--sm"><use href="#i-check"/></svg></span>' +
      '</button>';
    }).join('');
  }

  function renderPalette() {
    $('#hc-palette').innerHTML = PALETTES.map(function (p) {
      var on = homeCfg.palette === p.id;
      return '<button class="palette-opt' + (on ? ' is-on' : '') + '" type="button" role="radio"' +
        ' aria-checked="' + on + '" data-hc-pal="' + p.id + '">' +
        '<span class="palette-opt__dots">' +
          p.dots.map(function (v) { return '<i style="background:var(' + v + ')"></i>'; }).join('') +
        '</span>' +
        '<span><span class="palette-opt__name">' + p.name + '</span>' +
        '<span class="palette-opt__hint">' + p.hint + '</span></span>' +
      '</button>';
    }).join('');
  }

  function syncHomePreview() {
    var prev = $('#hc-prev');
    var bg = HOME_BGS.filter(function (b) { return b.file === homeCfg.bg; })[0] || HOME_BGS[0];

    $('#hc-prev-bg').src = '../assets/img/' + bg.file;
    $('#hc-prev-scrim').style.opacity = String(homeCfg.scrim / 100);
    $('#hc-prev-label').textContent = homeCfg.label || HOME_DEFAULT.label;
    $('#hc-prev-title').textContent = homeCfg.title || '未填写主标题';
    $('#hc-prev-desc').textContent = homeCfg.desc || '';
    $('#hc-prev-cta').textContent = homeCfg.cta || '立即预约';
    $('#hc-prev-entries').hidden = !homeCfg.modules.entries;
    $('#hc-prev-parks').hidden = !homeCfg.modules.parks;
    $('#hc-prev-acts').hidden = !homeCfg.modules.acts;

    var vars = PALETTE_VARS[homeCfg.palette] || PALETTE_VARS.leaf;
    Object.keys(vars).forEach(function (k) { prev.style.setProperty(k, vars[k]); });
  }

  function saveHomeDecor() {
    var title = ($('#hc-title').value || '').trim();
    if (!title) {
      toast('请填写小程序首页主标题', 'warn');
      $('#hc-title').focus();
      return;
    }
    if (!homeCfg.modules.entries && !homeCfg.modules.parks && !homeCfg.modules.acts) {
      toast('首页至少保留一个内容模块', 'warn');
      return;
    }
    homeCfg.title = title;
    homeCfg.label = ($('#hc-label').value || '').trim() || HOME_DEFAULT.label;
    homeCfg.desc = ($('#hc-desc').value || '').trim();
    homeCfg.cta = ($('#hc-cta').value || '').trim() || HOME_DEFAULT.cta;
    homeCfg.scrim = Number($('#hc-scrim').value) || 0;

    var stored = writeStore(HOME_KEY, homeCfg);
    var at = stampNow();
    $('#hc-saved').textContent = '已发布 · ' + at + (stored ? '' : '（仅本次会话）');
    toast(stored ? '首页配置已发布，小程序首页同步生效' : '浏览器禁止本地存储，配置仅在本次会话生效', stored ? 'ok' : 'warn');
  }

  /* ------------------------------------------------------------------
     事件绑定
     ------------------------------------------------------------------ */

  document.addEventListener('click', function (e) {
    var t = e.target;

    var navBtn = t.closest('.ad-nav__item');
    if (navBtn) { go(navBtn.getAttribute('data-view')); return; }

    var jump = t.closest('[data-view-jump]');
    if (jump) { go(jump.getAttribute('data-view-jump')); return; }

    if (t.closest('[data-close-layer]') || t === $('#ad-overlay')) { closeLayers(); return; }

    var drawerBtn = t.closest('[data-drawer]');
    if (drawerBtn) { openLayer(drawerBtn.getAttribute('data-drawer')); return; }

    var modalBtn = t.closest('[data-modal]');
    if (modalBtn) { openLayer(modalBtn.getAttribute('data-modal')); return; }

    var parkToggle = t.closest('[data-park-toggle]');
    if (parkToggle) { toggleParkStatus(parkToggle.getAttribute('data-park-toggle')); return; }

    var parkOpen = t.closest('[data-park-open]');
    if (parkOpen) { openParkWorkspace(parkOpen.getAttribute('data-park-open'), 'content'); return; }

    var parkMap = t.closest('[data-park-map]');
    if (parkMap) { openParkWorkspace(parkMap.getAttribute('data-park-map'), 'editor'); return; }

    var pkTab = t.closest('[data-pktab]');
    if (pkTab) { switchParkTab(pkTab.getAttribute('data-pktab')); return; }

    var parkJump = t.closest('[data-park-jump]');
    if (parkJump) {
      openParkWorkspace(parkJump.getAttribute('data-park-jump'), parkJump.getAttribute('data-park-tab') || 'content');
      return;
    }

    var parkTabJump = t.closest('[data-park-tab-jump]');
    if (parkTabJump) { switchParkTab(parkTabJump.getAttribute('data-park-tab-jump')); return; }

    var parkEdit = t.closest('[data-park-edit]');
    if (parkEdit) { openParkWorkspace(parkEdit.getAttribute('data-park-edit'), 'content'); return; }

    var actOpen = t.closest('[data-act-open]');
    if (actOpen) {
      openActWorkspace(actOpen.getAttribute('data-act-open'), actOpen.getAttribute('data-act-tab'));
      return;
    }

    var actJump = t.closest('[data-act-jump]');
    if (actJump) {
      openActWorkspace(actJump.getAttribute('data-act-jump'), actJump.getAttribute('data-act-tab') || 'content');
      return;
    }

    /* 用户管理：打开分配抽屉 */
    var userAssign = t.closest('[data-user-assign]');
    if (userAssign) { openUserAssign(userAssign.getAttribute('data-user-assign')); return; }

    var aeVerRm = t.closest('[data-ae-ver-rm]');
    if (aeVerRm) { removeVerifier('act', aeVerRm.getAttribute('data-ae-ver-rm')); return; }

    var peVerRm = t.closest('[data-pe-ver-rm]');
    if (peVerRm) { removeVerifier('park', peVerRm.getAttribute('data-pe-ver-rm')); return; }

    var aeTab = t.closest('[data-aetab]');
    if (aeTab) {
      readAeTiers();
      readAeDates();
      switchAeTab(aeTab.getAttribute('data-aetab'));
      syncAePreview();
      return;
    }

    if (t.closest('[data-order-reload]')) {
      simulateOrderLoad('ready');
      return;
    }

    if (t.closest('[data-order-fail]')) {
      simulateOrderLoad('error');
      return;
    }

    if (t.closest('[data-order-retry]')) {
      simulateOrderLoad('ready');
      toast('已重新拉取订单列表', 'ok');
      return;
    }

    var aeTierDel = t.closest('[data-ae-tier-del]');
    if (aeTierDel) {
      var tIdx = Number(aeTierDel.getAttribute('data-ae-tier-del'));
      var goneTier = aeEdit.draft.tiers[tIdx];
      if (!goneTier) return;
      window.UI.confirmAction({
        title: '删除票种',
        message: '确认删除票种「' + goneTier.name +
          '」？删除后需点「保存」才生效，已售出的票据不受影响。',
        confirmText: '删除票种',
        onConfirm: function () {
          readAeTiers();
          var list = aeEdit.draft.tiers;
          var i = list.indexOf(goneTier);
          if (i < 0) {
            for (var k = 0; k < list.length; k++) {
              if (list[k].name === goneTier.name) { i = k; break; }
            }
          }
          if (i > -1) list.splice(i, 1);
          renderAeTiers();
          syncAePreview();
          toast('票种「' + goneTier.name + '」已从草稿移除，保存后生效', 'info');
        }
      });
      return;
    }

    var aeDateDel = t.closest('[data-ae-date-del]');
    if (aeDateDel) {
      var dIdx = Number(aeDateDel.getAttribute('data-ae-date-del'));
      window.UI.confirmAction({
        title: '删除开放日期',
        message: '确认删除该开放日期？删除后该日期不可预约，已预约订单不受影响。',
        confirmText: '删除日期',
        onConfirm: function () {
          readAeDates();
          aeEdit.draft.dates.splice(dIdx, 1);
          renderAeDates();
          syncAePreview();
        }
      });
      return;
    }

    var peCover = t.closest('[data-pe-cover]');
    if (peCover) {
      peEdit.cover = peCover.getAttribute('data-pe-cover');
      renderPePickers();
      syncPePreview();
      return;
    }

    var peGal = t.closest('[data-pe-gallery]');
    if (peGal) {
      var pgFile = peGal.getAttribute('data-pe-gallery');
      var pgIdx = peEdit.gallery.indexOf(pgFile);
      if (pgIdx > -1) {
        peEdit.gallery.splice(pgIdx, 1);
      } else if (peEdit.gallery.length >= 6) {
        toast('相册最多 6 张配图，请先移除一张', 'error');
        return;
      } else {
        peEdit.gallery.push(pgFile);
      }
      renderPePickers();
      syncPePreview();
      return;
    }

    var peTag = t.closest('[data-pe-tag]');
    if (peTag) {
      var pgTag = peTag.getAttribute('data-pe-tag');
      var pgAt = peEdit.tags.indexOf(pgTag);
      if (pgAt > -1) peEdit.tags.splice(pgAt, 1);
      else if (peEdit.tags.length >= 5) { toast('标签最多选 5 个', 'error'); return; }
      else peEdit.tags.push(pgTag);
      renderPeTags();
      syncPePreview();
      return;
    }

    var aeCover = t.closest('[data-ae-cover]');
    if (aeCover) {
      aeEdit.draft.cover = aeCover.getAttribute('data-ae-cover');
      renderAePickers();
      syncAePreview();
      return;
    }

    var aeGal = t.closest('[data-ae-gallery]');
    if (aeGal) {
      var agFile = aeGal.getAttribute('data-ae-gallery');
      var agIdx = aeEdit.draft.gallery.indexOf(agFile);
      if (agIdx > -1) {
        aeEdit.draft.gallery.splice(agIdx, 1);
      } else if (aeEdit.draft.gallery.length >= 6) {
        toast('相册最多 6 张配图，请先移除一张', 'error');
        return;
      } else {
        aeEdit.draft.gallery.push(agFile);
      }
      renderAePickers();
      syncAePreview();
      return;
    }

    var aeTag = t.closest('[data-ae-tag]');
    if (aeTag) {
      var agTag = aeTag.getAttribute('data-ae-tag');
      var agAt = aeEdit.draft.tags.indexOf(agTag);
      if (agAt > -1) aeEdit.draft.tags.splice(agAt, 1);
      else if (aeEdit.draft.tags.length >= 5) { toast('标签最多选 5 个', 'error'); return; }
      else aeEdit.draft.tags.push(agTag);
      renderAeTags();
      syncAePreview();
      return;
    }

    var verBtn = t.closest('[data-ver]');
    if (verBtn) {
      state.verIndex = Number(verBtn.getAttribute('data-ver'));
      renderVersions();
      return;
    }

    var seatPriceBtn = t.closest('[data-seat-price]');
    if (seatPriceBtn) {
      var pcode = seatPriceBtn.getAttribute('data-seat-price');
      var pseat = (SEATS[$('#seat-park').value] || []).filter(function (s) { return s.code === pcode; })[0];
      if (pseat) {
        state.priceSeat = pcode;
        $('#msp-sub').textContent = PARK_LABEL($('#seat-park').value) + ' · ' + pcode + ' ' + pseat.name;
        $('#msp-base').value = pseat.price;
        $('#msp-weekend').value = pseat.weekend;
        $('#msp-holiday').value = pseat.holiday;
        openLayer('modal-seat-price');
      }
      return;
    }

    var seatEdit = t.closest('[data-seat-edit]');
    if (seatEdit) {
      var code = seatEdit.getAttribute('data-seat-edit');
      state.selectedSeat = code;
      switchParkTab('editor');
      toast('已在地图编辑器中选中营位 ' + code);
      return;
    }

    var seatMaint = t.closest('[data-seat-maint]');
    if (seatMaint) {
      var scode = seatMaint.getAttribute('data-seat-maint');
      var seats = SEATS[$('#seat-park').value];
      var seat = seats.filter(function (s) { return s.code === scode; })[0];
      if (seat) {
        seat.state = seat.state === 'maint' ? 'ok' : 'maint';
        renderSeats();
        toast('营位 ' + scode + (seat.state === 'maint' ? ' 已设为维护中' : ' 已恢复可预约'));
      }
      return;
    }

    var tierBtn = t.closest('[data-act-tier]');
    if (tierBtn) {
      toggleTier(tierBtn.getAttribute('data-act-tier'), tierBtn.getAttribute('data-tier'));
      return;
    }

    var actOrder = t.closest('[data-act-order]');
    if (actOrder && !t.closest('button')) { openOrder(actOrder.getAttribute('data-act-order')); return; }

    var orderOpen = t.closest('[data-order-open]');
    if (orderOpen) { openOrder(orderOpen.getAttribute('data-order-open')); return; }

    var orderRow = t.closest('[data-order-row]');
    if (orderRow && !t.closest('button')) { openOrder(orderRow.getAttribute('data-order-row')); return; }

    var orderRefund = t.closest('[data-order-refund]');
    if (orderRefund) {
      var no = orderRefund.getAttribute('data-order-refund');
      state.refundStatus = 'pending';
      closeLayers();
      go('refunds');
      toast('已跳转到退款管理，订单 ' + no + ' 可在此发起退款', 'info');
      return;
    }

    var copyBtn = t.closest('[data-copy]');
    if (copyBtn) { toast('已复制订单号'); return; }

    var refundDo = t.closest('[data-refund-do]');
    if (refundDo) { openRefund(refundDo.getAttribute('data-refund-do')); return; }

    var day = t.closest('[data-day]');
    if (day) {
      state.schDay = Number(day.getAttribute('data-day'));
      renderSchedule();
      return;
    }

    var tool = t.closest('.tool[data-tool]');
    if (tool) {
      state.tool = tool.getAttribute('data-tool');
      syncTools();
      return;
    }
  });

  /* 顶栏与侧栏的筛选、搜索 */
  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'park-search' || id === 'park-status') renderParks();
    if (id === 'seat-search' || id === 'seat-state' || id === 'seat-park') renderSeats();
    if (id === 'order-search') renderOrders();
    if (id === 'act-search') renderActs();
    if (id === 'verify-search') renderVerifyLogs();
    if (id === 'log-search') renderLogs();
  });

  document.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'park-status') renderParks();
    if (id === 'seat-park' || id === 'seat-state') renderSeats();
    if (id === 'order-park' || id === 'order-date') renderOrders();
    if (id === 'act-cat') { state.actCat = e.target.value; renderActs(); }
    if (id === 'verify-park' || id === 'verify-result') renderVerifyLogs();
    if (id === 'log-action') renderLogs();
    if (id === 'ver-park') { state.verIndex = 0; renderVersions(); }
    if (id === 'sch-park') renderSchedule();
    if (id === 'role-select') applyRole(e.target.value);
  });

  /* 营地页内切换另一个营地 */
  if ($('#pk-switch')) {
    $('#pk-switch').addEventListener('change', function () {
      var id = this.value;
      if (!id) return;
      openParkWorkspace(id, state.parkTab);
      toast('已切换到「' + parkById(id).name + '」');
    });
  }

  if ($('#pk-toggle-status')) {
    $('#pk-toggle-status').addEventListener('click', function () { toggleParkStatus(); });
  }
  if ($('#pk-toggle-status-from-content')) {
    $('#pk-toggle-status-from-content').addEventListener('click', function () { toggleParkStatus(); });
  }
  if ($('#pe-save-team')) $('#pe-save-team').addEventListener('click', saveParkTeam);

  /* 活动页内切换另一个活动 */
  if ($('#ae-switch')) {
    $('#ae-switch').addEventListener('change', function () {
      var id = this.value;
      if (!id) return;
      openActWorkspace(id, state.aeTab || 'content');
      toast('已切换到「' + actById(id).title + '」');
    });
  }

  if ($('#act-clear')) {
    $('#act-clear').addEventListener('click', function () {
      $('#act-search').value = '';
      if ($('#act-cat')) $('#act-cat').value = 'all';
      state.actCat = 'all';
      renderActs();
      toast('活动筛选已清除');
    });
  }

  if ($('#act-create')) {
    $('#act-create').addEventListener('click', function () { openActWorkspace(null, 'content'); });
  }

  if ($('#pe-save')) $('#pe-save').addEventListener('click', saveParkContent);

  if ($('#ae-save-content')) $('#ae-save-content').addEventListener('click', saveActContent);
  if ($('#ae-save-tiers')) $('#ae-save-tiers').addEventListener('click', saveActTiers);
  if ($('#ae-save-dates')) $('#ae-save-dates').addEventListener('click', saveActDates);
  if ($('#ae-save-team')) $('#ae-save-team').addEventListener('click', saveActTeam);
  if ($('#ae-toggle-status')) $('#ae-toggle-status').addEventListener('click', toggleActStatus);

  if ($('#mc-confirm')) {
    $('#mc-confirm').addEventListener('click', function () {
      var fn = pendingConfirm;
      pendingConfirm = null;
      closeLayers();
      if (typeof fn === 'function') fn();
    });
  }
  if ($('#ae-export')) {
    $('#ae-export').addEventListener('click', function () {
      var a = aeEdit && aeEdit.id ? findAct(aeEdit.id) : null;
      if (!a) { toast('请先保存活动后再导出票务数据', 'warn'); return; }
      var sold = a.tiers.reduce(function (n, t) { return n + (Number(t.sold) || 0); }, 0);
      toast('已导出「' + a.title + '」的票务明细：' + a.tiers.length + ' 个票种 · 已售 ' + sold + ' 张（演示，不生成文件）');
    });
  }

  if ($('#ae-add-tier')) {
    $('#ae-add-tier').addEventListener('click', function () {
      readAeTiers();
      aeEdit.draft.tiers.push({ name: '新票种', price: 68, stock: 20, sold: 0, state: '在售' });
      renderAeTiers();
      syncAePreview();
      var rows = $$('#ae-tier-rows tr[data-ae-tier-row]');
      var last = rows[rows.length - 1];
      if (last) {
        var inp = last.querySelector('[data-ae-tn]');
        inp.focus();
        inp.select();
      }
    });
  }

  if ($('#ae-add-date')) {
    $('#ae-add-date').addEventListener('click', function () {
      readAeDates();
      var lastDate = aeEdit.draft.dates.length
        ? aeEdit.draft.dates[aeEdit.draft.dates.length - 1]
        : null;
      aeEdit.draft.dates.push({
        date: lastDate ? lastDate.date : '',
        time: lastDate ? lastDate.time : '09:00–11:30',
        state: '开放'
      });
      renderAeDates();
      syncAePreview();
      var drows = $$('#ae-date-rows tr[data-ae-date-row]');
      if (drows.length) drows[drows.length - 1].querySelector('[data-ae-dd]').focus();
    });
  }

  if ($('#ae-tier-rows')) {
    $('#ae-tier-rows').addEventListener('input', function () {
      readAeTiers();
      syncAePreview();
    });
    $('#ae-tier-rows').addEventListener('change', function () {
      readAeTiers();
      syncAePreview();
    });
  }

  if ($('#ae-date-rows')) {
    $('#ae-date-rows').addEventListener('input', function () {
      readAeDates();
      syncAePreview();
    });
    $('#ae-date-rows').addEventListener('change', function () {
      readAeDates();
      syncAePreview();
    });
  }

  ['ae-name', 'ae-cat', 'ae-place', 'ae-desc', 'ae-intro'].forEach(function (id) {
    var el = $('#' + id);
    if (el) el.addEventListener('input', syncAePreview);
  });
  if ($('#ae-cat')) $('#ae-cat').addEventListener('change', syncAePreview);

  ['pe-name', 'pe-addr', 'pe-open', 'pe-close', 'pe-desc', 'pe-intro'].forEach(function (id) {
    var el = $('#' + id);
    if (el) el.addEventListener('input', syncPePreview);
  });
  ['pe-open', 'pe-close'].forEach(function (id) {
    var el = $('#' + id);
    if (el) el.addEventListener('change', syncPePreview);
  });

  /* 订单状态标签 */
  $$('#order-tabs .tabstrip__item').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.orderStatus = btn.getAttribute('data-status');
      renderOrders();
    });
  });

  /* 退款状态标签（活动 / 营地页各一套，走事件委托） */
  document.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-rstatus]');
    if (!tab) return;
    state.refundStatus = tab.getAttribute('data-rstatus');
    if (tab.closest('#ae-refunds')) renderEntityRefunds('act');
    else if (tab.closest('#pk-refunds')) renderEntityRefunds('camp');
  });


  /* 订单筛选清空 */
  $('#order-clear').addEventListener('click', function () {
    $('#order-search').value = '';
    $('#order-park').value = 'all';
    $('#order-date').value = '';
    state.orderStatus = 'all';
    renderOrders();
    toast('已清除筛选条件');
  });

  /* 新增公园 */
  $('#btn-add-park').addEventListener('click', function () { openLayer('drawer-park'); });

  $('#np-save').addEventListener('click', function () {
    var name = $('#np-name').value.trim();
    var addr = $('#np-addr').value.trim();
    if (!name || !addr) {
      toast('请填写公园名称与地址', 'error');
      return;
    }
    var code = $('#np-code').value.trim() || 'PARK-00' + (PARKS.length + 1);
    var newId = 'p' + (PARKS.length + 1);
    PARKS.push({
      id: newId,
      name: name,
      code: code,
      cover: 'park-cover-1.svg',
      addr: addr,
      hours: ($('#np-open').value || '08:00') + ' – ' + ($('#np-close').value || '20:00'),
      mode: $('#np-mode').value.indexOf('分时') > -1 ? '分时场' : '整日场',
      status: 'offline',
      seatCount: 0,
      desc: $('#np-desc').value.trim(),
      intro: '',
      tags: [],
      gallery: ['park-cover-1.svg'],
      notice: '',
      phone: '',
      updated: stamp()
    });
    SEATS['p' + (PARKS.length)] = SEATS['p' + (PARKS.length)] || [];
    closeLayers();
    renderParks();
    toast('公园已创建，当前为「下架」状态');
    $('#np-name').value = '';
    $('#np-code').value = '';
    $('#np-addr').value = '';
    $('#np-desc').value = '';
  });

  /* 新增后台用户（创建后可到用户列表分配） */
  $('#tu-save').addEventListener('click', function () {
    var name = $('#tu-name').value.trim();
    var phone = $('#tu-phone').value.trim();
    if (!name) { toast('请填写姓名', 'warn'); $('#tu-name').focus(); return; }
    if (!/^1[3-9]\d{9}$/.test(phone)) { toast('请输入正确的 11 位手机号', 'warn'); $('#tu-phone').focus(); return; }
    if (ADMIN_USERS.some(function (u) { return u.phone === phone; })) {
      toast('该手机号已是后台用户', 'warn');
      return;
    }
    var id = 'u' + (ADMIN_USERS.length + 1);
    ADMIN_USERS.push({ id: id, name: name, phone: phone, role: $('#tu-role').value });
    closeLayers();
    renderUsers();
    toast('已创建用户「' + name + '」，可在列表中分配到活动或营地');
  });

  $('#btn-add-user').addEventListener('click', function () {
    $('#tu-name').value = '';
    $('#tu-phone').value = '';
    openLayer('modal-team-user');
    $('#tu-name').focus();
  });

  $('#ua-save').addEventListener('click', saveUserAssign);

  $('#ua-acts').addEventListener('change', function (e) {
    var box = e.target.closest('[data-ua-act]');
    if (box) box.closest('.assign-item').classList.toggle('is-on', box.checked);
  });
  $('#ua-parks').addEventListener('change', function (e) {
    var box = e.target.closest('[data-ua-park]');
    if (box) box.closest('.assign-item').classList.toggle('is-on', box.checked);
  });

  $('#user-search').addEventListener('input', renderUsers);

  /* 地图审批：通过 / 驳回 */
  $('#mr-confirm').addEventListener('click', function () {
    var reason = $('#mr-reason').value.trim();
    var err = $('#mr-error');
    if (!reason) {
      err.classList.remove('u-hide');
      $('#mr-reason').focus();
      return;
    }
    err.classList.add('u-hide');
    var pv = state.pendingVersion;
    if (pv) {
      var v = pv.list[pv.index];
      v.state = 'rejected';
      state.logs.unshift({
        at: '2026-03-16 10:08', who: ROLE_USERS[state.role].name, role: ROLE_NAMES[state.role],
        act: '地图审批', what: '驳回 <b>' + PARK_LABEL(state.verPark) + '</b> 地图 ' + v.v + '：' + reason,
        ip: '10.12.8.31'
      });
    }
    state.pendingVersion = null;
    closeLayers();
    renderVersions();
    toast('已驳回，原因将推送给提交人', 'warn');
  });

  /* 退款确认 */
  $('#mrf-confirm').addEventListener('click', confirmRefund);

  /* 营位改价 */
  $('#msp-confirm').addEventListener('click', function () {
    if (!state.priceSeat) { closeLayers(); return; }
    var parkId = $('#seat-park').value;
    var seat = (SEATS[parkId] || []).filter(function (s) { return s.code === state.priceSeat; })[0];
    if (!seat) { closeLayers(); return; }
    var base = Number($('#msp-base').value);
    var wk = Number($('#msp-weekend').value);
    var hd = Number($('#msp-holiday').value);
    if (!(base > 0) || !isFinite(wk) || !isFinite(hd) || wk < 0 || hd < 0) {
      toast('价格需为正数，加价不能为负', 'warn');
      return;
    }
    seat.price = base;
    seat.weekend = wk;
    seat.holiday = hd;
    state.priceSeat = null;
    closeLayers();
    renderSeats();
    renderSchedule();
    toast('营位 ' + seat.code + ' 价格已更新，仅对新订单生效');
  });

  /* 批量库存 */
  $('#mb-confirm').addEventListener('click', function () {
    var from = Number(($('#mb-from').value || '').slice(-2)) || 16;
    var to = Number(($('#mb-to').value || '').slice(-2)) || 31;
    var weekDay = Number($('#mb-week-day').value) || 12;
    var weekend = Number($('#mb-weekend').value) || 10;
    var n = 0;
    for (var d = from; d <= to; d++) {
      var wd = (new Date(state.schYear, state.schMonth, d).getDay() + 6) % 7;
      state.stock[d] = wd >= 5 ? weekend : weekDay;
      n++;
    }
    closeLayers();
    renderSchedule();
    toast('已将 ' + n + ' 天的库存更新为平日 ' + weekDay + ' / 周末 ' + weekend + ' 个营位');
  });

  /* 日历翻页 */
  $('#sch-prev').addEventListener('click', function () {
    state.schMonth--;
    if (state.schMonth < 0) { state.schMonth = 11; state.schYear--; }
    renderSchedule();
  });

  $('#sch-next').addEventListener('click', function () {
    state.schMonth++;
    if (state.schMonth > 11) { state.schMonth = 0; state.schYear++; }
    renderSchedule();
  });

  $('#sch-save').addEventListener('click', function () {
    var v = Number($('#sch-stock').value);
    if (!isFinite(v) || v < 0) { toast('库存需为 0 或正整数', 'warn'); return; }
    state.stock[state.schDay] = v;
    toast('当日库存已保存为 ' + v + ' 个营位，仅对新订单生效');
  });

  /* 编辑器 */
  $('#editor-canvas').addEventListener('click', editorClick);
  $('#btn-del-shape').addEventListener('click', deleteSelected);

  $$('[data-layer]').forEach(function (input) {
    input.addEventListener('change', function () {
      var layer = input.getAttribute('data-layer');
      var shapes = $('#editor-shapes');
      if (layer === 'seats') {
        shapes.style.display = input.checked ? '' : 'none';
      } else {
        toast('道路 / 出入口 / 卫生间图层为底图内置，原型不单独渲染', 'info');
        input.checked = true;
      }
    });
  });

  $('#btn-submit-map').addEventListener('click', function () {
    var today = new Date();
    var stamp = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate()) +
      ' ' + pad(today.getHours()) + ':' + pad(today.getMinutes());
    var pid = state.editorPark;
    var park = parkById(pid);
    var count = edSeats().length;
    VERSIONS[pid] = VERSIONS[pid] || [];
    VERSIONS[pid].unshift({
      v: 'V' + (VERSIONS[pid].length + 1),
      state: 'pending',
      by: ROLE_USERS[state.role].name,
      at: stamp,
      summary: '编辑器提交：' + park.name + ' 共 ' + count + ' 个营位，调整营位位置与状态',
      map: park.map || 'park-map-1.svg',
      diff: [{ type: '新增', cls: 'diff--add', text: '本次草稿共 ' + count + ' 个营位' }]
    });
    state.verPark = pid;
    state.verIndex = 0;
    state.parkId = pid;
    state.parkTab = 'content';
    go('park');
    toast('已提交审批，等待审核员处理');
  });

  /* 全局搜索 / 重置 */
  $('#global-search').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var kw = this.value.trim();
    if (!kw) return;
    var hit = state.orders.filter(function (o) {
      return o.no === kw || o.phone === kw || o.guest === kw;
    })[0];
    if (hit && hit.type === 'activity') {
      openActWorkspace(hit.actId, 'orders');
    } else if (hit) {
      state.orderStatus = 'all';
      openParkWorkspace(hit.parkId, 'orders');
    } else {
      state.orderStatus = 'all';
      go('parks');
      toast('未找到订单「' + kw + '」，请先在列表中选择营地');
      return;
    }
    toast('已定位订单「' + kw + '」');
  });

  /* ---------- 首页装修 ---------- */
  ['hc-title', 'hc-label', 'hc-desc', 'hc-cta'].forEach(function (id) {
    $('#' + id).addEventListener('input', function () {
      homeCfg.title = $('#hc-title').value;
      homeCfg.label = $('#hc-label').value;
      homeCfg.desc = $('#hc-desc').value;
      homeCfg.cta = $('#hc-cta').value;
      paintCounts();
      syncHomePreview();
    });
  });

  $('#hc-scrim').addEventListener('input', function () {
    homeCfg.scrim = Number(this.value) || 0;
    $('#hc-scrim-val').textContent = homeCfg.scrim + '%';
    syncHomePreview();
  });

  ['entries', 'parks', 'acts'].forEach(function (k) {
    var el = $('#hc-mod-' + k);
    el.addEventListener('change', function () {
      homeCfg.modules[k] = el.checked;
      syncHomePreview();
    });
  });

  $('#hc-bg-pick').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-hc-bg]');
    if (!btn) return;
    homeCfg.bg = btn.getAttribute('data-hc-bg');
    renderBgPick();
    syncHomePreview();
  });

  $('#hc-palette').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-hc-pal]');
    if (!btn) return;
    homeCfg.palette = btn.getAttribute('data-hc-pal');
    renderPalette();
    syncHomePreview();
  });

  $('#hc-save').addEventListener('click', saveHomeDecor);
  $('#hc-save2').addEventListener('click', saveHomeDecor);
  $('#hc-reset').addEventListener('click', function () {
    homeCfg = clone(HOME_DEFAULT);
    renderHomeDecor();
    toast('已恢复默认配置，点击「保存并发布」后生效', 'info');
  });

  /* ---------- 活动 / 公园：预约规则、声明与核销员 ---------- */
  function bindDeclare(kind) {
    var px = kind === 'act' ? 'ae' : 'pe';
    var pad = function (id) { return $('#' + px + '-' + id); };
    var holder = function () { return kind === 'act' ? (aeEdit && aeEdit.draft) : peEdit; };

    pad('disclaimer-on').addEventListener('change', function () {
      var h = holder();
      if (!h) return;
      h.declare.disclaimer.on = this.checked;
      pad('disclaimer-text').disabled = !this.checked;
    });
    pad('disclaimer-text').addEventListener('input', function () {
      var h = holder();
      if (!h) return;
      h.declare.disclaimer.text = this.value;
      docCount('#' + px + '-disclaimer-text', '#' + px + '-disclaimer-count');
    });

    pad('health-on').addEventListener('change', function () {
      var h = holder();
      if (!h) return;
      h.declare.health.on = this.checked;
      pad('health-text').disabled = !this.checked;
    });
    pad('health-text').addEventListener('input', function () {
      var h = holder();
      if (!h) return;
      h.declare.health.text = this.value;
      docCount('#' + px + '-health-text', '#' + px + '-health-count');
    });

    pad('verifier-add').addEventListener('click', function () {
      addVerifier(kind, '#' + px + '-verifier-phone', '#' + px + '-verifier-name');
    });
    pad('verifier-phone').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      addVerifier(kind, '#' + px + '-verifier-phone', '#' + px + '-verifier-name');
    });
    pad('verifier-name').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      addVerifier(kind, '#' + px + '-verifier-phone', '#' + px + '-verifier-name');
    });

    /* 手机号能对上系统用户时，自动带出姓名并锁定姓名输入 */
    var fill = function () {
      var phone = String(pad('verifier-phone').value || '').replace(/\D/g, '');
      var owner = phone.length === 11 ? phoneOwner(phone) : null;
      var nameEl = pad('verifier-name');
      var hint = pad('verifier-hint');
      if (owner) {
        nameEl.value = owner.name;
        nameEl.readOnly = true;
        nameEl.setAttribute('aria-readonly', 'true');
        if (hint) hint.textContent = '现有用户：' + owner.name + '（' + owner.role + '），姓名自动带出。';
      } else {
        nameEl.readOnly = false;
        nameEl.removeAttribute('aria-readonly');
        if (phone.length === 11 && !phoneOwner(phone)) {
          if (hint) hint.textContent = '未找到该手机号，请填写姓名后添加为新核销员。';
        } else if (hint) {
          hint.textContent = '已存在的用户会自动显示姓名，无需重复填写。';
        }
      }
    };
    pad('verifier-phone').addEventListener('input', fill);
    pad('verifier-phone').addEventListener('blur', fill);

    /* 预约规则：签署方式切换 */
    var seg = pad('sign-mode');
    if (seg) {
      seg.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-aesign],[data-pesign]');
        if (!btn) return;
        var h = holder();
        if (!h) return;
        h.rules.signMode = btn.getAttribute('data-aesign') || btn.getAttribute('data-pesign');
        $$('[data-aesign],[data-pesign]', seg).forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
      });
    }
    ['pay', 'cancel'].forEach(function (k) {
      pad(k).addEventListener('change', function () {
        var h = holder();
        if (!h) return;
        var v = Number(this.value);
        if (k === 'pay') h.rules.payMinutes = Math.min(30, Math.max(5, v || RULES_DEFAULT.payMinutes));
        else h.rules.cancelHours = Math.min(72, Math.max(0, isNaN(v) ? RULES_DEFAULT.cancelHours : v));
      });
    });
    pad('required').addEventListener('change', function () {
      var h = holder();
      if (!h) return;
      h.rules.required = this.checked;
    });
  }

  if ($('#ae-disclaimer-on')) bindDeclare('act');
  if ($('#pe-disclaimer-on')) bindDeclare('park');

  $('#reset-demo').addEventListener('click', function () {
    state.orders = buildOrders().concat(buildActOrders());
    state.refunds = buildRefunds();
    state.verifyLogs = buildVerifyLogs();
    state.logs = buildLogs();
    state.stock = {};
    state.orderStatus = 'all';
    state.actCat = 'all';
    state.refundStatus = 'pending';
    state.verIndex = 0;
    state.selectedSeat = null;
    state.tool = 'select';
    state.assignUser = null;
    ADMIN_USERS = clone(ADMIN_USERS_SEED);
    state.schMonth = 2;
    state.schYear = 2026;
    state.schDay = 16;
    SEATS = buildSeats();
    VERSIONS = buildVersions();
    ED.park = '';
    ED.ready = false;
    state.editorPark = 'p1';
    state.parkId = 'p1';
    state.parkTab = 'map';
    ACTIVITIES = buildActivities();
    PARKS = buildParks();
    homeCfg = clone(HOME_DEFAULT);
    try {
      window.localStorage.removeItem(HOME_KEY);
      window.localStorage.removeItem(BOOKING_KEY);
    } catch (e) { /* 本地存储不可用时忽略 */ }
    state.aeTab = 'content';
    $('#order-search').value = '';
    $('#order-park').value = 'all';
    $('#order-date').value = '';
    $('#act-search').value = '';
    if ($('#act-cat')) $('#act-cat').value = 'all';
    $('#ver-park').value = 'p2';
    $('#seat-park').value = 'p2';
    if ($('#ed-park')) $('#ed-park').value = 'p2';
    $('#seat-search').value = '';
    $('#seat-state').value = 'all';
    $('#park-search').value = '';
    $('#park-status').value = 'all';
    $('#user-search').value = '';
    $('#log-search').value = '';
    $('#log-action').value = 'all';
    $('#verify-search').value = '';
    $('#verify-park').value = 'all';
    $('#verify-result').value = 'all';
    $('#role-select').value = 'super';
    applyRole('super');
    go('dash');
    toast('演示数据已重置');
  });

  /* Esc 由 common.js 统一处理：只关最上层，保证二次确认弹出时不会连带关掉编辑抽屉 */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (e.defaultPrevented) return;
    if (document.querySelector('.confirm-layer.is-open')) return;
    if (document.querySelector('.drawer.is-open') || document.querySelector('#ad-overlay.is-open')) closeLayers();
  });

  /* ------------------------------------------------------------------
     初始化
     ------------------------------------------------------------------ */

  ensureEntityFields();
  applySavedEntities();

  applyRole('super');
  go('dash');
  updateBadges();
})();
