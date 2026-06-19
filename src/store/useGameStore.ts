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
} from '../types';
import {
  mockScripts,
  mockDMs,
  mockRooms,
  mockSchedules,
  mockDailySettings,
  mockSuggestions,
  mockRecords,
  mockStats,
} from '../data/mockData';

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
  addPlayerToSchedule: (scheduleId: string, player: { name: string; gender: '男' | '女' }) => void;
  removePlayerFromSchedule: (scheduleId: string, playerId: string) => void;
  updateDailySettings: (settings: Partial<DailySettings>) => void;
  addGameRecord: (record: Omit<GameRecord, 'id'>) => void;
  applySuggestion: (suggestionId: string) => void;
  recalculateStatus: (scheduleId: string) => void;
}

const useGameStore = create<GameState>((set, get) => ({
  scripts: mockScripts,
  dms: mockDMs,
  rooms: mockRooms,
  schedules: mockSchedules,
  dailySettings: mockDailySettings,
  suggestions: mockSuggestions,
  records: mockRecords,
  stats: mockStats,
  currentDate: new Date().toISOString().split('T')[0],
  selectedScheduleId: null,

  setCurrentDate: (date) => set({ currentDate: date }),

  setSelectedSchedule: (id) => set({ selectedScheduleId: id }),

  updateScheduleStatus: (scheduleId, status) =>
    set((state) => ({
      schedules: state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, status } : s
      ),
    })),

  addPlayerToSchedule: (scheduleId, player) => {
    const newPlayer = {
      id: `p-${Date.now()}`,
      name: player.name,
      gender: player.gender,
      source: '散客' as const,
      status: '已确认' as const,
    };
    set((state) => {
      const schedules = state.schedules.map((s) =>
        s.id === scheduleId ? { ...s, players: [...s.players, newPlayer] } : s
      );
      return { schedules };
    });
    get().recalculateStatus(scheduleId);
  },

  removePlayerFromSchedule: (scheduleId, playerId) => {
    set((state) => {
      const schedules = state.schedules.map((s) =>
        s.id === scheduleId
          ? { ...s, players: s.players.filter((p) => p.id !== playerId) }
          : s
      );
      return { schedules };
    });
    get().recalculateStatus(scheduleId);
  },

  updateDailySettings: (settings) =>
    set((state) => ({
      dailySettings: { ...state.dailySettings, ...settings },
    })),

  addGameRecord: (record) =>
    set((state) => ({
      records: [{ ...record, id: `rec-${Date.now()}` }, ...state.records],
    })),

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
    }
  },

  recalculateStatus: (scheduleId) => {
    const { schedules, scripts, dms, dailySettings } = get();
    const schedule = schedules.find((s) => s.id === scheduleId);
    if (!schedule) return;

    const script = scripts.find((s) => s.id === schedule.scriptId);
    if (!script) return;

    const playerCount = schedule.players.filter(
      (p) => p.status !== '已取消'
    ).length;
    const maleCount = schedule.players.filter(
      (p) => p.gender === '男' && p.status !== '已取消'
    ).length;
    const femaleCount = playerCount - maleCount;

    const dmSchedule = dailySettings.dmSchedules.find(
      (d) => d.dmId === schedule.dmId
    );
    const dmAvailable = dmSchedule?.onDuty ?? false;

    let newStatus: ScheduleStatus;

    if (!dmAvailable) {
      newStatus = 'DM不足';
    } else if (playerCount >= script.maxPlayers) {
      newStatus = '已成车';
    } else if (playerCount === script.minPlayers - 1) {
      newStatus = '差一人';
    } else if (
      playerCount >= script.minPlayers &&
      (maleCount === 0 || femaleCount === 0) &&
      script.type === '欢乐机制'
    ) {
      newStatus = '人数够但性别卡住';
    } else if (playerCount >= script.minPlayers) {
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
}));

export default useGameStore;
