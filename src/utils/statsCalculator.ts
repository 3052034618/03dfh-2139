import type { GameRecord, Script, StatsData, TimeSlotStats } from '../types';

export const calculateStats = (
  records: GameRecord[],
  scripts: Script[],
  currentDate: string
): StatsData => {
  // 只看最近60天的数据
  const dateCutoff = new Date();
  dateCutoff.setDate(dateCutoff.getDate() - 60);
  const cutoffStr = dateCutoff.toISOString().split('T')[0];

  const recentRecords = records.filter((r) => r.date >= cutoffStr);

  const totalSchedules = recentRecords.length;
  const startedCount = recentRecords.filter((r) => r.actuallyStarted).length;
  const occupancyRate =
    totalSchedules > 0 ? (startedCount / totalSchedules) * 100 : 0;

  // 计算翻台率（按天统计平均每天开局数）
  const dateMap = new Map<string, number>();
  recentRecords.forEach((r) => {
    if (r.actuallyStarted) {
      dateMap.set(r.date, (dateMap.get(r.date) || 0) + 1);
    }
  });
  const daysWithData = dateMap.size || 1;
  const totalTurnarounds = Array.from(dateMap.values()).reduce(
    (a, b) => a + b,
    0
  );
  const avgTurnaround = daysWithData > 0 ? totalTurnarounds / daysWithData : 0;

  // 按统计时段
  const weekendSlots = ['13:00-17:00', '14:00-18:00', '18:00-22:00', '19:00-23:00'];
  const weekdaySlots = ['18:00-22:00', '19:00-23:00'];

  const calcSlotStats = (
    slots: string[],
    isWeekendFilter: boolean
  ): TimeSlotStats[] => {
    return slots.map((slot) => {
      const slotRecords = recentRecords.filter(
        (r) => r.timeSlot === slot && r.isWeekend === isWeekendFilter
      );
      const total = slotRecords.length;
      const started = slotRecords.filter((r) => r.actuallyStarted).length;
      return {
        timeSlot: slot,
        total,
        started,
        rate: total > 0 ? (started / total) * 100 : 0,
      };
    });
  };

  const weekendStats = calcSlotStats(weekendSlots, true);
  const weekdayStats = calcSlotStats(weekdaySlots, false);

  // 剧本排名（欢乐机制本优先）
  const mechanismScriptNames = scripts
    .filter((s) => s.isMechanism)
    .map((s) => s.name);

  const scriptMap = new Map<
    string,
    { name: string; count: number; started: number; revenue: number }
  >();

  recentRecords.forEach((r) => {
    const scriptName = r.actualScriptName || r.scriptName;
    // 只统计欢乐机制本
    if (!mechanismScriptNames.includes(scriptName)) return;

    const current = scriptMap.get(scriptName) || {
      name: scriptName,
      count: 0,
      started: 0,
      revenue: 0,
    };
    scriptMap.set(scriptName, {
      name: scriptName,
      count: current.count + 1,
      started: current.started + (r.actuallyStarted ? 1 : 0),
      revenue: current.revenue + (r.revenue || 0),
    });
  });

  const topScripts = Array.from(scriptMap.values())
    .map((s) => ({
      name: s.name,
      count: s.count,
      rate: s.count > 0 ? (s.started / s.count) * 100 : 0,
      revenue: s.revenue,
    }))
    .sort((a, b) => b.rate - a.rate || b.count - a.count)
    .slice(0, 8);

  return {
    totalSchedules,
    startedCount,
    occupancyRate,
    avgTurnaround,
    weekendStats,
    weekdayStats,
    topScripts,
  };
};
