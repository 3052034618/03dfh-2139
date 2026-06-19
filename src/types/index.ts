export type ScriptType = '欢乐机制' | '硬核推理' | '情感沉浸' | '恐怖惊悚';

export type DMLevel = '资深' | '中级' | '新手';

export type Gender = '男' | '女';

export type PlayerSource = '预约' | '散客' | '候补';

export type PlayerStatus = '已确认' | '待确认' | '已取消';

export type ScheduleStatus = '可开' | '差一人' | '人数够但性别卡住' | 'DM不足' | '已成车' | '已结束';

export type SuggestionType = '降价拼车' | '少人版' | '并车' | '推广散客';

export interface Script {
  id: string;
  name: string;
  type: ScriptType;
  minPlayers: number;
  maxPlayers: number;
  duration: number;
  isMechanism: boolean;
  difficulty?: number;
}

export interface DM {
  id: string;
  name: string;
  level: DMLevel;
  specialties: string[];
  avatar?: string;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  theme: string;
}

export interface Player {
  id: string;
  name: string;
  gender: Gender;
  source: PlayerSource;
  status: PlayerStatus;
  phone?: string;
}

export interface GameSchedule {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  scriptId: string;
  roomId: string;
  dmId: string;
  status: ScheduleStatus;
  players: Player[];
  waitlistCount: number;
  pricePerPerson: number;
  notes?: string;
}

export interface Suggestion {
  id: string;
  scheduleId: string;
  type: SuggestionType;
  title: string;
  description: string;
  confidence: number;
  copyTexts: string[];
  expectedImprovement?: string;
  actionLabel: string;
}

export interface GameRecord {
  id: string;
  scheduleId: string;
  date: string;
  scriptName: string;
  actuallyStarted: boolean;
  playerCount: number;
  lateCount: number;
  changedScript: boolean;
  actualScriptName?: string;
  revenue?: number;
  notes?: string;
  timeSlot: string;
  isWeekend: boolean;
}

export interface DailySettings {
  date: string;
  businessStart: string;
  businessEnd: string;
  featuredScripts: string[];
  availableRooms: string[];
  dmSchedules: DMSchedule[];
}

export interface DMSchedule {
  dmId: string;
  date: string;
  onDuty: boolean;
  timeSlots: string[];
}

export interface StatsData {
  totalSchedules: number;
  startedCount: number;
  occupancyRate: number;
  avgTurnaround: number;
  weekendStats: TimeSlotStats[];
  weekdayStats: TimeSlotStats[];
  topScripts: { name: string; count: number; rate: number }[];
}

export interface TimeSlotStats {
  timeSlot: string;
  total: number;
  started: number;
  rate: number;
}
