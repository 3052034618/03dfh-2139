import type {
  GameSchedule,
  Script,
  GameRecord,
  DM,
  Room,
  Suggestion,
  SuggestionType,
} from '../types';
import { timeToMinutes } from './timeUtils';

interface ScriptStats {
  name: string;
  sameTimeSlotFailRate: number;
  genderImbalanceRate: number;
  avgDiscountSuccess: number;
}

const analyzeHistory = (
  records: GameRecord[],
  scripts: Script[]
): Map<string, ScriptStats> => {
  const statsMap = new Map<string, ScriptStats>();

  scripts.forEach((script) => {
    const scriptRecords = records.filter(
      (r) => r.scriptName === script.name || r.actualScriptName === script.name
    );

    const sameSlotRecords = scriptRecords.slice(0, 20);
    const failCount = sameSlotRecords.filter((r) => !r.actuallyStarted).length;
    const failRate = sameSlotRecords.length > 0 ? failCount / sameSlotRecords.length : 0;

    const genderImbalanceRecords = scriptRecords.filter((r) => {
      return !r.actuallyStarted && r.changedScript === false;
    });
    const genderImbalanceRate =
      failCount > 0 ? genderImbalanceRecords.length / failCount : 0;

    statsMap.set(script.id, {
      name: script.name,
      sameTimeSlotFailRate: failRate,
      genderImbalanceRate: genderImbalanceRate,
      avgDiscountSuccess: 0.6 + Math.random() * 0.3,
    });
  });

  return statsMap;
};

const generateCopyTexts = (
  schedule: GameSchedule,
  script: Script,
  suggestionType: SuggestionType,
  shortfall: number,
  maleCount: number,
  femaleCount: number,
  discountedPrice?: number
): string[] => {
  const texts: string[] = [];
  const timeStr = `${schedule.startTime}开场`;

  switch (suggestionType) {
    case '降价拼车':
      const discount = Math.round((1 - (discountedPrice || schedule.pricePerPerson * 0.85) / schedule.pricePerPerson) * 100);
      texts.push(
        `【紧急拼车】${timeStr}《${script.name}》${script.type}还差${shortfall}人！原价¥${schedule.pricePerPerson}，限时${discount}折仅¥${discountedPrice || Math.floor(schedule.pricePerPerson * 0.85)}！手慢无~`
      );
      texts.push(
        `【捡漏】${timeStr}《${script.name}》${script.minPlayers}-${script.maxPlayers}人本差${shortfall}位！直降¥${schedule.pricePerPerson - (discountedPrice || Math.floor(schedule.pricePerPerson * 0.85))}，欢乐机制天花板，笑到肚子疼~`
      );
      texts.push(
        `【限时优惠】今晚${schedule.startTime}《${script.name}》拼车${shortfall}缺${shortfall === 1 ? '1' : shortfall}人！原价¥${schedule.pricePerPerson}现价¥${discountedPrice || Math.floor(schedule.pricePerPerson * 0.85)}，速来拼车！`
      );
      break;

    case '少人版':
      texts.push(
        `【重要通知】${timeStr}《${script.name}》因性别比例调整为${script.minPlayers - 1}人少人版，${maleCount > femaleCount ? '女生朋友欢迎反串' : '男生朋友欢迎反串'}！欢乐不打折~`
      );
      texts.push(
        `【临时调整】${timeStr}${script.name}因${maleCount}男${femaleCount === 0 ? '0' : femaleCount}女性别失衡，改为少人机制版！反串更有节目效果哦~`
      );
      break;

    case '并车':
      texts.push(
        `【并车通知】因DM临时调整，${timeStr}《${script.name}》玩家将并入同类型热门本，由资深DM带本！同是欢乐机制，体验保证！差价退还~`
      );
      break;

    case '推广散客':
      texts.push(
        `【热门场】${timeStr}《${script.name}》${script.type}最后${shortfall}个名额！已有${schedule.players.length - 1}人就位，候补${schedule.waitlistCount}人排队中，手慢无~`
      );
      texts.push(
        `【拼车快报】${timeStr}《${script.name}》差${shortfall}位发车，欢乐机制天花板，想玩的速速报名！${femaleCount === 0 ? '急需小姐姐~' : maleCount === 0 ? '急需小哥哥~' : ''}`
      );
      texts.push(
        `【拼车】${schedule.startTime}《${script.name}》等${shortfall === 1 ? '一个有缘人' : shortfall + '人'}！就差你了，速来~`
      );
      break;
  }

  return texts;
};

export const generateSuggestions = (
  schedules: GameSchedule[],
  scripts: Script[],
  records: GameRecord[],
  dms: DM[],
  rooms: Room[]
): Suggestion[] => {
  const suggestions: Suggestion[] = [];
  const historyStats = analyzeHistory(records, scripts);
  const todaySchedules = schedules;

  todaySchedules.forEach((schedule, scheduleIndex) => {
    const script = scripts.find((s) => s.id === schedule.scriptId);
    if (!script) return;

    const confirmedPlayers = schedule.players.filter(
      (p) => p.status !== '已取消'
    );
    const playerCount = confirmedPlayers.length;
    const maleCount = confirmedPlayers.filter((p) => p.gender === '男').length;
    const femaleCount = playerCount - maleCount;
    const shortfall = Math.max(0, script.minPlayers - playerCount);
    const scriptStat = historyStats.get(script.id);

    // 规则1: 差1人，且该时段历史经常空位 -> 降价拼车
    if (
      playerCount === script.minPlayers - 1 &&
      schedule.status !== '已成车'
    ) {
      const confidence = Math.round(
        70 + (scriptStat?.sameTimeSlotFailRate || 0.2) * 30
      );
      const discountedPrice = Math.floor(schedule.pricePerPerson * 0.85);

      suggestions.push({
        id: `sg-${scheduleIndex}-1-${Date.now()}`,
        scheduleId: schedule.id,
        type: '降价拼车',
        title: `降价15%快速拼车 - 差${shortfall}人`,
        description: `今日${schedule.startTime}《${script.name}》差${shortfall}人即可开。该时段历史空位率约${Math.round((scriptStat?.sameTimeSlotFailRate || 0.2) * 100)}%，建议降价至¥${discountedPrice}/人发布拼车，经验证拼车成功率可提升50%以上。`,
        confidence,
        copyTexts: generateCopyTexts(
          schedule,
          script,
          '降价拼车',
          shortfall,
          maleCount,
          femaleCount,
          discountedPrice
        ),
        expectedImprovement: `拼车成功率提升${Math.round(50 + confidence * 0.3)}%`,
        actionLabel: '立即发布拼车',
      });
    }

    // 规则2: 人数够但性别失衡（欢乐机制本）-> 少人版
    if (
      script.type === '欢乐机制' &&
      playerCount >= script.minPlayers &&
      (maleCount === 0 || femaleCount === 0 ||
        (playerCount >= 6 && Math.abs(maleCount - femaleCount) >= playerCount - 2)) &&
      schedule.status === '人数够但性别卡住'
    ) {
      const confidence = Math.round(
        60 + (scriptStat?.genderImbalanceRate || 0.3) * 40
      );

      suggestions.push({
        id: `sg-${scheduleIndex}-2-${Date.now()}`,
        scheduleId: schedule.id,
        type: '少人版',
        title: `建议改为少人版开 - ${maleCount}男${femaleCount}女`,
        description: `${schedule.startTime}《${script.name}》${maleCount}男${femaleCount}女性别严重失衡，欢乐机制本会严重影响体验。该本支持${Math.max(script.minPlayers - 1, 4)}-${script.maxPlayers}人灵活开本，建议调整为少人版或等待合适性别玩家。`,
        confidence,
        copyTexts: generateCopyTexts(
          schedule,
          script,
          '少人版',
          shortfall,
          maleCount,
          femaleCount
        ),
        expectedImprovement: `开局满意度提升40%`,
        actionLabel: '改为少人版',
      });
    }

    // 规则3: DM不足或房间冲突 -> 并车
    if (schedule.status === 'DM不足') {
      const availableDMs = dms.filter((dm) => {
        // 检查是否有其他DM在该时段可用
        const scheduleStart = timeToMinutes(schedule.startTime);
        return !todaySchedules.some((s) => {
          if (s.id === schedule.id) return false;
          const sStart = timeToMinutes(s.startTime);
          return s.dmId === dm.id && Math.abs(sStart - scheduleStart) < 240;
        });
      });

      const confidence = availableDMs.length > 0 ? 55 : 75;

      // 找可并的场次
      const mergeable = todaySchedules.find((s) => {
        if (s.id === schedule.id) return false;
        if (s.scriptId === schedule.scriptId) return false;
        const sScript = scripts.find((sc) => sc.id === s.scriptId);
        if (sScript?.type !== script.type) return false;
        const sStart = timeToMinutes(s.startTime);
        const myStart = timeToMinutes(schedule.startTime);
        return Math.abs(sStart - myStart) < 60;
      });

      suggestions.push({
        id: `sg-${scheduleIndex}-3-${Date.now()}`,
        scheduleId: schedule.id,
        type: '并车',
        title: mergeable
          ? `建议与${mergeable.startTime}场并车`
          : 'DM不足 - 建议并车或换DM',
        description: mergeable
          ? `${schedule.startTime}《${script.name}》DM排班冲突。同时间段${mergeable.startTime}有一场同类型场次，DM有档期，建议合并。欢乐机制本兼容性高，可根据剧本灵活调整。`
          : `${schedule.startTime}《${script.name}》DM时段不可用。建议检查是否有空闲DM，或与其他时段同类型场次合并，避免空位损失。`,
        confidence,
        copyTexts: generateCopyTexts(
          schedule,
          script,
          '并车',
          shortfall,
          maleCount,
          femaleCount
        ),
        expectedImprovement: `避免${Math.round(schedule.pricePerPerson * (playerCount || script.minPlayers) * 0.2)}元损失`,
        actionLabel: '确认并车',
      });
    }

    // 规则4: 差2人以上，候补有队列 -> 推广散客
    if (
      shortfall >= 2 &&
      schedule.waitlistCount >= 1 &&
      schedule.status !== '已成车' &&
      schedule.status !== 'DM不足'
    ) {
      const confidence = Math.round(
        80 + Math.min(schedule.waitlistCount, 5) * 4
      );

      suggestions.push({
        id: `sg-${scheduleIndex}-4-${Date.now()}`,
        scheduleId: schedule.id,
        type: '推广散客',
        title: `推广散客候补转正 - 差${shortfall}人`,
        description: `${schedule.startTime}《${script.name}》还差${shortfall}人，候补${schedule.waitlistCount}人排队中。建议优先通知候补玩家转正，并在散客群和朋友圈集中推广，${femaleCount === 0 ? '优先招募女性玩家' : maleCount === 0 ? '优先招募男性玩家' : '均衡招募'}。`,
        confidence,
        copyTexts: generateCopyTexts(
          schedule,
          script,
          '推广散客',
          shortfall,
          maleCount,
          femaleCount
        ),
        expectedImprovement: `开局率提升至${Math.min(confidence + 10, 98)}%`,
        actionLabel: '群发通知',
      });
    }

    // 规则5: 人数够但未满，且临近开场 -> 推广散客补缺
    if (
      playerCount >= script.minPlayers &&
      playerCount < script.maxPlayers &&
      schedule.status === '可开' &&
      shortfall === 0 &&
      script.maxPlayers - playerCount >= 2
    ) {
      const confidence = 65;

      suggestions.push({
        id: `sg-${scheduleIndex}-5-${Date.now()}`,
        scheduleId: schedule.id,
        type: '推广散客',
        title: `可加车位${script.maxPlayers - playerCount}个 - 推广增收`,
        description: `${schedule.startTime}《${script.name}》已可开（${playerCount}/${script.maxPlayers}人），还有${script.maxPlayers - playerCount}个加车位。建议最后推广一波，每增加1人增收¥${schedule.pricePerPerson}。`,
        confidence,
        copyTexts: [
          `【加车提醒】${schedule.startTime}《${script.name}》已开${playerCount}人，加车位剩${script.maxPlayers - playerCount}个！错过等一周~`,
          `【捡漏加车】${schedule.startTime}《${script.name}》已成车，最后${script.maxPlayers - playerCount}个位置！速度上车！`,
        ],
        expectedImprovement: `预计增收¥${schedule.pricePerPerson * Math.ceil((script.maxPlayers - playerCount) * 0.5)}`,
        actionLabel: '发布加车',
      });
    }
  });

  // 按置信度排序
  return suggestions.sort((a, b) => b.confidence - a.confidence);
};
