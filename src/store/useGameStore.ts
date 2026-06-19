import { create } from 'zustand';
import type {
  Script,
  DM,
  Room,
  GameSchedule,
  GameRecord,
  DailySettings,
  Suggestion,
  StatsData,
  ScheduleStatus,
  Player,
  PlayerSource,
  PlayerStatus,
  DMSchedule,
  TimeSlotStats,
} from '../types';
import {
  mockScripts,
  mockDMs,
  mockRooms,
  mockSchedules,
  mockDailySettings,
  mockRecords,
} from '../data/mockData';
import { generateSuggestions } from '../utils/suggestionEngine';
import { calculateStats } from '../utils/statsCalculator';
import { isWeekend } from '../utils/timeUtils';

const STORAGE_KEY = 'murdermystery-board-state';

interface PersistedState {
  schedules: GameSchedule[];
  dailySettings: DailySettings;
  records: GameRecord[];
  currentDate: string;
}

const loadPersistedState = (): Partial<PersistedState> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn('Failed to load persisted state:', e);
  }
  return {};
};

const savePersistedState = (state: PersistedState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to persist state:', e);
  }
};

const persisted = loadPersistedState();
const today = new Date().toISOString().split('T')[0];

interface GameState {
  scripts: Script[];
  dms: DM[];
  rooms: Room[];
  schedules: GameSchedule[];
  dailySettings: DailySettings;
  suggestions: Suggestion[];
  records: GameRecord[];
  stats: StatsData;
  currentDate: string;
  selectedScheduleId: string | null;

  setCurrentDate: (date: string) => void;
  setSelectedSchedule: (id: string | null) => void;
  updateScheduleStatus: (scheduleId: string, status: ScheduleStatus) => void;

  addPlayerToSchedule: (
    scheduleId: string,
    player: Omit<Player, 'id'>
  ) => void;
  updatePlayerInSchedule: (
    scheduleId: string,
    playerId: string,
    updates: Partial<Player>
  ) => void;
  removePlayerFromSchedule: (scheduleId: string, playerId: string) => void;
  movePlayerToWaitlist: (scheduleId: string, playerId: string) => void;
  changePlayerSource: (
    scheduleId: string,
    playerId: string,
    source: PlayerSource
  ) => void;
  changePlayerStatus: (
    scheduleId: string,
    playerId: string,
    status: PlayerStatus
  ) => void;

  updateDailySettings: (settings: Partial<DailySettings>) => void;
  setBusinessHours: (start: string, end: string) => void;
  toggleDMDuty: (dmId: string, onDuty: boolean) => void;
  setDMScheduleSlots: (dmId: string, timeSlots: string[]) => void;
  setAvailableRooms: (roomIds: string[]) => void;
  toggleAvailableRoom: (roomId: string, available: boolean) => void;
  setFeaturedScripts: (scriptIds: string[]) => void;
  toggleFeaturedScript: (scriptId: string, featured: boolean) => void;

  addGameRecord: (record: Omit<GameRecord, 'id'>) => void;

  applySuggestion: (suggestionId: string) => void;
  regenerateSuggestions: () => void;

  recalculateStatus: (scheduleId: string) => void;
  recalculateAllStatuses: () => void;
  recalculateStats: () => void;

  addNewSchedule: (
    schedule: Omit<GameSchedule, 'id' | 'status' | 'players' | 'waitlistCount'>
  ) => void;
  updateSchedulePrice: (scheduleId: string, price: number) => void;
  updateScheduleDM: (scheduleId: string, dmId: string) => void;
  updateScheduleRoom: (scheduleId: string, roomId: string) => void;
  updateScheduleScript: (scheduleId: string, scriptId: string) => void;
}

const useGameStore = create<GameState>((set, get) => ({
  scripts: mockScripts,
  dms: mockDMs,
  rooms: mockRooms,
  schedules: persisted.schedules || mockSchedules,
  dailySettings: persisted.dailySettings || mockDailySettings,
  suggestions: [],
  records: persisted.records || mockRecords,
  stats: {} as StatsData,
  currentDate: persisted.currentDate || today,
  selectedScheduleId: null,

  setCurrentDate: (date) => {
    set({ currentDate: date });
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: date,
    });
  },

  setSelectedSchedule: (id) => set({ selectedScheduleId: id }),

  updateScheduleStatus: (scheduleId, status) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, status } : s
      ),
    }));
  },

  addPlayerToSchedule: (scheduleId, player) => {
    const newPlayer: Player = {
      ...player,
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    set((state) => {
      const schedules = state.schedules.map((s) =>
        s.id === scheduleId
          ? { ...s, players: [...s.players, newPlayer] }
          : s
      );
      return { schedules };
    });
    get().recalculateStatus(scheduleId);
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  updatePlayerInSchedule: (scheduleId, playerId, updates) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId
          ? {
              ...s,
              players: s.players.map((p) =>
                p.id === playerId ? { ...p, ...updates } : p
              ),
            }
          : s
      ),
    }));
    get().recalculateStatus(scheduleId);
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  removePlayerFromSchedule: (scheduleId, playerId) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId
          ? { ...s, players: s.players.filter((p) => p.id !== playerId) }
          : s
      ),
    }));
    get().recalculateStatus(scheduleId);
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  movePlayerToWaitlist: (scheduleId, playerId) => {
    set((state) => {
      const schedules = state.schedules.map((s) => {
        if (s.id !== scheduleId) return s;
        const player = s.players.find((p) => p.id === playerId);
        if (!player) return s;
        return {
          ...s,
          players: s.players.filter((p) => p.id !== playerId),
          waitlistCount: s.waitlistCount + 1,
        };
      });
      return { schedules };
    });
    get().recalculateStatus(scheduleId);
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  changePlayerSource: (scheduleId, playerId, source) => {
    get().updatePlayerInSchedule(scheduleId, playerId, { source });
  },

  changePlayerStatus: (scheduleId, playerId, status) => {
    get().updatePlayerInSchedule(scheduleId, playerId, { status });
  },

  updateDailySettings: (settings) => {
    set((state) => ({
      dailySettings: { ...state.dailySettings, ...settings },
    }));
    get().recalculateAllStatuses();
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  setBusinessHours: (start, end) => {
    get().updateDailySettings({ businessStart: start, businessEnd: end });
  },

  toggleDMDuty: (dmId, onDuty) => {
    set((state) => ({
      dailySettings: {
        ...state.dailySettings,
        dmSchedules: state.dailySettings.dmSchedules.map((d) =>
          d.dmId === dmId ? { ...d, onDuty, timeSlots: onDuty ? d.timeSlots : [] } : d
        ),
      },
    }));
    get().recalculateAllStatuses();
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  setDMScheduleSlots: (dmId, timeSlots) => {
    set((state) => ({
      dailySettings: {
        ...state.dailySettings,
        dmSchedules: state.dailySettings.dmSchedules.map((d) =>
          d.dmId === dmId ? { ...d, timeSlots } : d
        ),
      },
    }));
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  setAvailableRooms: (roomIds) => {
    get().updateDailySettings({ availableRooms: roomIds });
  },

  toggleAvailableRoom: (roomId, available) => {
    const { availableRooms } = get().dailySettings;
    const newRooms = available
      ? [...new Set([...availableRooms, roomId])]
      : availableRooms.filter((r) => r !== roomId);
    get().updateDailySettings({ availableRooms: newRooms });
  },

  setFeaturedScripts: (scriptIds) => {
    get().updateDailySettings({ featuredScripts: scriptIds });
  },

  toggleFeaturedScript: (scriptId, featured) => {
    const { featuredScripts } = get().dailySettings;
    const newScripts = featured
      ? [...new Set([...featuredScripts, scriptId])]
      : featuredScripts.filter((s) => s !== scriptId);
    get().updateDailySettings({ featuredScripts: newScripts });
  },

  addGameRecord: (record) => {
    const newRecord: GameRecord = {
      ...record,
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    set((state) => ({
      records: [newRecord, ...state.records],
    }));
    get().recalculateStats();
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  applySuggestion: (suggestionId) => {
    const { suggestions } = get();
    const suggestion = suggestions.find((s) => s.id === suggestionId);
    if (!suggestion) return;

    if (suggestion.type === '降价拼车') {
      set((state) => ({
        schedules: state.schedules.map((s) =>
          s.id === suggestion.scheduleId
            ? { ...s, pricePerPerson: Math.floor(s.pricePerPerson * 0.85) }
            : s
        ),
      }));
    } else if (suggestion.type === '少人版') {
      set((state) => ({
        schedules: state.schedules.map((s) =>
          s.id === suggestion.scheduleId
            ? {
                ...s,
                players: s.players.slice(0, 7),
                status: '已成车' as ScheduleStatus,
              }
            : s
        ),
      }));
    } else if (suggestion.type === '并车') {
      // 实际并车逻辑可以更复杂，这里先标记建议已处理
    }
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  regenerateSuggestions: () => {
    const newSuggestions = generateSuggestions(
      get().schedules,
      get().scripts,
      get().records,
      get().dms,
      get().rooms
    );
    set({ suggestions: newSuggestions });
  },

  recalculateStatus: (scheduleId) => {
    const { schedules, scripts, dailySettings } = get();
    const schedule = schedules.find((s) => s.id === scheduleId);
    if (!schedule) return;

    const script = scripts.find((s) => s.id === schedule.scriptId);
    if (!script) return;

    const confirmedPlayers = schedule.players.filter(
      (p) => p.status !== '已取消'
    );
    const playerCount = confirmedPlayers.length;
    const maleCount = confirmedPlayers.filter((p) => p.gender === '男').length;
    const femaleCount = playerCount - maleCount;

    const dmSchedule = dailySettings.dmSchedules.find(
      (d) => d.dmId === schedule.dmId
    );
    const dmAvailable = dmSchedule?.onDuty ?? false;

    // 检查DM时段是否覆盖
    const [startH, startM] = schedule.startTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    let dmTimeAvailable = true;
    if (dmAvailable && dmSchedule?.timeSlots.length > 0) {
      dmTimeAvailable = dmSchedule.timeSlots.some((slot) => {
        const [slotStart, slotEnd] = slot.split('-');
        const [slotStartH, slotStartM] = slotStart.split(':').map(Number);
        const [slotEndH, slotEndM] = slotEnd.split(':').map(Number);
        const slotStartMin = slotStartH * 60 + slotStartM;
        const slotEndMin = slotEndH * 60 + slotEndM;
        return startMinutes >= slotStartMin && startMinutes <= slotEndMin - 60;
      });
    }

    let newStatus: ScheduleStatus;

    if (!dmAvailable || !dmTimeAvailable) {
      newStatus = 'DM不足';
    } else if (playerCount >= script.maxPlayers) {
      newStatus = '已成车';
    } else if (playerCount === script.minPlayers - 1) {
      newStatus = '差一人';
    } else if (
      playerCount >= script.minPlayers &&
      playerCount < script.maxPlayers &&
      (maleCount === 0 || femaleCount === 0) &&
      script.type === '欢乐机制'
    ) {
      newStatus = '人数够但性别卡住';
    } else if (playerCount >= script.minPlayers) {
      newStatus = '可开';
    } else if (playerCount > 0) {
      newStatus = '可开';
    } else {
      newStatus = '可开';
    }

    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, status: newStatus } : s
      ),
    }));
  },

  recalculateAllStatuses: () => {
    const { schedules } = get();
    schedules.forEach((s) => get().recalculateStatus(s.id));
  },

  recalculateStats: () => {
    const newStats = calculateStats(
      get().records,
      get().scripts,
      get().currentDate
    );
    set({ stats: newStats });
  },

  addNewSchedule: (schedule) => {
    const newSchedule: GameSchedule = {
      ...schedule,
      id: `gs-${Date.now()}`,
      status: '可开',
      players: [],
      waitlistCount: 0,
    };
    set((state) => ({
      schedules: [...state.schedules, newSchedule],
    }));
    get().recalculateStatus(newSchedule.id);
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  updateSchedulePrice: (scheduleId, price) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, pricePerPerson: price } : s
      ),
    }));
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  updateScheduleDM: (scheduleId, dmId) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, dmId } : s
      ),
    }));
    get().recalculateStatus(scheduleId);
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  updateScheduleRoom: (scheduleId, roomId) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, roomId } : s
      ),
    }));
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },

  updateScheduleScript: (scheduleId, scriptId) => {
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, scriptId } : s
      ),
    }));
    get().recalculateStatus(scheduleId);
    get().regenerateSuggestions();
    savePersistedState({
      schedules: get().schedules,
      dailySettings: get().dailySettings,
      records: get().records,
      currentDate: get().currentDate,
    });
  },
}));

// 初始化时计算stats和suggestions
const initializeStore = () => {
  const state = useGameStore.getState();
  state.recalculateAllStatuses();
  state.recalculateStats();
  state.regenerateSuggestions();
};

// 延迟初始化确保store完全创建
setTimeout(initializeStore, 0);

export default useGameStore;
