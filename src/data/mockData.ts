import type { Script, DM, Room, GameSchedule, GameRecord, DailySettings, Suggestion, StatsData } from '../types';

export const mockScripts: Script[] = [
  {
    id: 's1',
    name: '搞钱',
    type: '欢乐机制',
    minPlayers: 7,
    maxPlayers: 10,
    duration: 240,
    isMechanism: true,
    difficulty: 2,
  },
  {
    id: 's2',
    name: '来电',
    type: '欢乐机制',
    minPlayers: 6,
    maxPlayers: 6,
    duration: 210,
    isMechanism: true,
    difficulty: 1,
  },
  {
    id: 's3',
    name: '市井狂人',
    type: '欢乐机制',
    minPlayers: 7,
    maxPlayers: 7,
    duration: 270,
    isMechanism: true,
    difficulty: 2,
  },
  {
    id: 's4',
    name: '拆迁',
    type: '欢乐机制',
    minPlayers: 8,
    maxPlayers: 10,
    duration: 240,
    isMechanism: true,
    difficulty: 2,
  },
  {
    id: 's5',
    name: '青楼',
    type: '欢乐机制',
    minPlayers: 7,
    maxPlayers: 7,
    duration: 270,
    isMechanism: true,
    difficulty: 2,
  },
  {
    id: 's6',
    name: '年轮',
    type: '硬核推理',
    minPlayers: 5,
    maxPlayers: 5,
    duration: 240,
    isMechanism: false,
    difficulty: 4,
  },
  {
    id: 's7',
    name: '古木吟',
    type: '情感沉浸',
    minPlayers: 6,
    maxPlayers: 6,
    duration: 270,
    isMechanism: false,
    difficulty: 2,
  },
];

export const mockDMs: DM[] = [
  { id: 'dm1', name: '老K', level: '资深', specialties: ['欢乐机制', '硬核推理'] },
  { id: 'dm2', name: '小鹿', level: '资深', specialties: ['情感沉浸', '欢乐机制'] },
  { id: 'dm3', name: '阿泽', level: '中级', specialties: ['欢乐机制', '恐怖惊悚'] },
  { id: 'dm4', name: '七七', level: '中级', specialties: ['情感沉浸', '欢乐机制'] },
  { id: 'dm5', name: '小宇', level: '新手', specialties: ['欢乐机制'] },
];

export const mockRooms: Room[] = [
  { id: 'r1', name: '霓虹厅', capacity: 10, theme: '现代欢乐' },
  { id: 'r2', name: '古风阁', capacity: 8, theme: '古风仙侠' },
  { id: 'r3', name: '暗室', capacity: 7, theme: '悬疑推理' },
  { id: 'r4', name: '幻境', capacity: 8, theme: '情感沉浸' },
  { id: 'r5', name: '机制房', capacity: 12, theme: '机制阵营' },
];

const today = new Date().toISOString().split('T')[0];

export const mockDailySettings: DailySettings = {
  date: today,
  businessStart: '13:00',
  businessEnd: '23:00',
  featuredScripts: ['s1', 's2', 's4', 's5'],
  availableRooms: ['r1', 'r2', 'r3', 'r5'],
  dmSchedules: [
    { dmId: 'dm1', date: today, onDuty: true, timeSlots: ['13:00-17:00', '18:00-22:00'] },
    { dmId: 'dm2', date: today, onDuty: true, timeSlots: ['14:00-18:00', '19:00-23:00'] },
    { dmId: 'dm3', date: today, onDuty: true, timeSlots: ['13:00-17:00'] },
    { dmId: 'dm4', date: today, onDuty: false, timeSlots: [] },
    { dmId: 'dm5', date: today, onDuty: true, timeSlots: ['18:00-23:00'] },
  ],
};

export const mockSchedules: GameSchedule[] = [
  {
    id: 'gs1',
    date: today,
    startTime: '13:00',
    endTime: '17:00',
    scriptId: 's1',
    roomId: 'r1',
    dmId: 'dm1',
    status: '已成车',
    players: [
      { id: 'p1', name: '张先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p2', name: '李女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p3', name: '王先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p4', name: '赵女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p5', name: '刘先生', gender: '男', source: '散客', status: '已确认' },
      { id: 'p6', name: '陈女士', gender: '女', source: '散客', status: '已确认' },
      { id: 'p7', name: '周先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p8', name: '吴女士', gender: '女', source: '预约', status: '已确认' },
    ],
    waitlistCount: 0,
    pricePerPerson: 128,
  },
  {
    id: 'gs2',
    date: today,
    startTime: '14:00',
    endTime: '17:30',
    scriptId: 's2',
    roomId: 'r3',
    dmId: 'dm3',
    status: '差一人',
    players: [
      { id: 'p9', name: '郑先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p10', name: '孙女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p11', name: '朱先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p12', name: '马女士', gender: '女', source: '散客', status: '已确认' },
      { id: 'p13', name: '胡先生', gender: '男', source: '预约', status: '待确认' },
    ],
    waitlistCount: 2,
    pricePerPerson: 108,
  },
  {
    id: 'gs3',
    date: today,
    startTime: '18:00',
    endTime: '22:00',
    scriptId: 's4',
    roomId: 'r5',
    dmId: 'dm1',
    status: '人数够但性别卡住',
    players: [
      { id: 'p14', name: '林先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p15', name: '黄先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p16', name: '徐先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p17', name: '邱先生', gender: '男', source: '散客', status: '已确认' },
      { id: 'p18', name: '高先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p19', name: '何先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p20', name: '罗先生', gender: '男', source: '散客', status: '待确认' },
      { id: 'p21', name: '梁先生', gender: '男', source: '预约', status: '已确认' },
    ],
    waitlistCount: 1,
    pricePerPerson: 138,
  },
  {
    id: 'gs4',
    date: today,
    startTime: '19:00',
    endTime: '23:00',
    scriptId: 's5',
    roomId: 'r2',
    dmId: 'dm2',
    status: '可开',
    players: [
      { id: 'p22', name: '宋女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p23', name: '唐女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p24', name: '许先生', gender: '男', source: '散客', status: '已确认' },
      { id: 'p25', name: '韩女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p26', name: '冯先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p27', name: '邓女士', gender: '女', source: '散客', status: '已确认' },
      { id: 'p28', name: '曹先生', gender: '男', source: '预约', status: '待确认' },
    ],
    waitlistCount: 3,
    pricePerPerson: 118,
  },
  {
    id: 'gs5',
    date: today,
    startTime: '18:30',
    endTime: '22:30',
    scriptId: 's3',
    roomId: 'r4',
    dmId: 'dm5',
    status: 'DM不足',
    players: [
      { id: 'p29', name: '彭先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p30', name: '曾女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p31', name: '萧先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p32', name: '蔡女士', gender: '女', source: '散客', status: '已确认' },
      { id: 'p33', name: '田先生', gender: '男', source: '预约', status: '已确认' },
      { id: 'p34', name: '董女士', gender: '女', source: '预约', status: '已确认' },
      { id: 'p35', name: '袁先生', gender: '男', source: '散客', status: '已确认' },
    ],
    waitlistCount: 0,
    pricePerPerson: 128,
  },
];

export const mockSuggestions: Suggestion[] = [
  {
    id: 'sg1',
    scheduleId: 'gs2',
    type: '降价拼车',
    title: '降价15%快速拼车',
    description: '下午场《来电》差1人，历史同期空位率约20%。建议降价至88元/人发布拼车信息，预计30分钟内可拼满。',
    confidence: 85,
    copyTexts: [
      '【紧急拼车】今天下午2点《来电》欢乐本还差1位！原价108，现价88元秒拼！来的宝子速戳~',
      '【捡漏】下午场《来电》6人本差1位，限时优惠20元！欢乐机制天花板，笑到肚子疼~',
    ],
    expectedImprovement: '拼车成功率提升60%',
    actionLabel: '立即发布',
  },
  {
    id: 'sg2',
    scheduleId: 'gs3',
    type: '少人版',
    title: '建议改为少人版开',
    description: '晚场《拆迁》8男0女性别严重失衡，顾客体验会受影响。该本支持7人少人版，建议调整阵容或改为7人开。',
    confidence: 72,
    copyTexts: [
      '【重要通知】今晚《拆迁》调整为7人机制版，已有7位帅哥就位！女生朋友也可以来反串哦，欢乐不打折~',
      '【临时调整】晚场拆迁因性别比例临时调整为7人版，欢迎来拼！欢乐机制本反串更有趣~',
    ],
    expectedImprovement: '开局成功率提升40%',
    actionLabel: '改为少人版',
  },
  {
    id: 'sg3',
    scheduleId: 'gs5',
    type: '并车',
    title: '建议与GS4并车',
    description: '《市井狂人》DM不足，而同时间段《青楼》还有空位。建议将两车玩家合并为一场，由资深DM小鹿带本。',
    confidence: 68,
    copyTexts: [
      '【并车通知】因DM临时调整，今晚《市井狂人》玩家将并入《青楼》场次，由资深DM小鹿带本。同是欢乐机制本，体验保证！差价退还~',
    ],
    expectedImprovement: '避免20%损失',
    actionLabel: '确认并车',
  },
  {
    id: 'sg4',
    scheduleId: 'gs4',
    type: '推广散客',
    title: '散客推广建议',
    description: '《青楼》7等1，候补有3人。建议在散客群发一波，优先通知候补玩家转正，提高确认率。',
    confidence: 90,
    copyTexts: [
      '【热门场】今晚7点《青楼》古风欢乐机制本最后1个名额！已有6人就位，候补3人排队中，手慢无~',
      '【拼车快报】晚场《青楼》差1位发车，欢乐天花板，机制超有意思，想玩的速速报名！',
    ],
    expectedImprovement: '开局率提升至95%',
    actionLabel: '群发通知',
  },
];

const generatePastRecords = (): GameRecord[] => {
  const records: GameRecord[] = [];
  const scripts = ['搞钱', '来电', '市井狂人', '拆迁', '青楼'];
  const weekdaySlots = ['18:00-22:00', '19:00-23:00'];
  const weekendSlots = ['13:00-17:00', '14:00-18:00', '18:00-22:00', '19:00-23:00'];

  for (let i = 0; i < 60; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i - 1);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const slots = isWeekend ? weekendSlots : weekdaySlots;

    const numSchedules = isWeekend ? 3 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2);

    for (let j = 0; j < numSchedules; j++) {
      const script = scripts[Math.floor(Math.random() * scripts.length)];
      const slot = slots[j % slots.length];
      const actuallyStarted = Math.random() > (isWeekend ? 0.15 : 0.25);
      const playerCount = 5 + Math.floor(Math.random() * 5);
      const lateCount = Math.floor(Math.random() * 4);
      const changedScript = Math.random() > 0.85;

      records.push({
        id: `rec-${i}-${j}`,
        scheduleId: `sch-${i}-${j}`,
        date: dateStr,
        scriptName: script,
        actuallyStarted,
        playerCount,
        lateCount,
        changedScript,
        actualScriptName: changedScript ? scripts[Math.floor(Math.random() * scripts.length)] : undefined,
        revenue: actuallyStarted ? playerCount * (100 + Math.floor(Math.random() * 50)) : 0,
        timeSlot: slot,
        isWeekend,
      });
    }
  }

  return records;
};

export const mockRecords: GameRecord[] = generatePastRecords();

export const mockStats: StatsData = {
  totalSchedules: 156,
  startedCount: 128,
  occupancyRate: 82.1,
  avgTurnaround: 1.8,
  weekendStats: [
    { timeSlot: '13:00-17:00', total: 45, started: 38, rate: 84.4 },
    { timeSlot: '14:00-18:00', total: 32, started: 28, rate: 87.5 },
    { timeSlot: '18:00-22:00', total: 48, started: 42, rate: 87.5 },
    { timeSlot: '19:00-23:00', total: 35, started: 30, rate: 85.7 },
  ],
  weekdayStats: [
    { timeSlot: '18:00-22:00', total: 28, started: 18, rate: 64.3 },
    { timeSlot: '19:00-23:00', total: 24, started: 16, rate: 66.7 },
  ],
  topScripts: [
    { name: '搞钱', count: 42, rate: 90.5 },
    { name: '来电', count: 38, rate: 84.2 },
    { name: '拆迁', count: 35, rate: 77.1 },
    { name: '青楼', count: 28, rate: 82.1 },
    { name: '市井狂人', count: 22, rate: 72.7 },
  ],
};
