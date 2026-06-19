import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, ListTodo, BarChart3, Calendar } from 'lucide-react';
import RecordForm from '../components/records/RecordForm';
import StatsOverview from '../components/records/StatsOverview';
import useGameStore from '../store/useGameStore';
import { formatDate } from '../utils/timeUtils';

type TabType = 'record' | 'stats';

const RecordsPage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('stats');
  const [selectedSchedule, setSelectedSchedule] = useState<string | null>(null);
  const { schedules, records, scripts } = useGameStore();

  const todaySchedules = schedules.filter(
    (s) => s.status !== '已结束'
  );

  const recentRecords = records.slice(0, 10);

  const tabs = [
    { id: 'stats' as const, label: '数据复盘', icon: BarChart3 },
    { id: 'record' as const, label: '今日记录', icon: ListTodo },
  ];

  return (
    <div className="h-full overflow-y-auto p-6 bg-grid">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <FileText className="w-8 h-8 text-neon-purple" />
          <h1 className="text-2xl font-display font-bold text-text-primary">
            开局记录
          </h1>
        </div>
        <p className="text-text-secondary">
          记录每场开局情况，用数据优化运营决策
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2 mb-6"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all duration-300 ${
                isActive
                  ? 'bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-purple'
                  : 'bg-card-bg text-text-secondary hover:text-text-primary hover:bg-card-hover border border-border-color'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </motion.div>

      {activeTab === 'stats' && <StatsOverview />}

      {activeTab === 'record' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-1 space-y-4">
            <div className="glass-card p-4">
              <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-neon-cyan" />
                待记录场次
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {todaySchedules.map((schedule) => {
                  const script = scripts.find(
                    (s) => s.id === schedule.scriptId
                  );
                  const isSelected = selectedSchedule === schedule.id;
                  return (
                    <button
                      key={schedule.id}
                      onClick={() => setSelectedSchedule(schedule.id)}
                      className={`w-full p-3 rounded-lg text-left transition-all ${
                        isSelected
                          ? 'bg-neon-purple/20 border border-neon-purple/40'
                          : 'bg-card-hover/30 hover:bg-card-hover/50 border border-transparent'
                      }`}
                    >
                      <p className="font-medium text-text-primary">
                        {script?.name}
                      </p>
                      <p className="text-sm text-text-muted">
                        {schedule.startTime} - {schedule.endTime} · {schedule.players.length}人
                      </p>
                    </button>
                  );
                })}
                {todaySchedules.length === 0 && (
                  <p className="text-center text-text-muted py-4 text-sm">
                    暂无待记录场次
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedSchedule ? (
              <RecordForm
                scheduleId={selectedSchedule}
                onClose={() => setSelectedSchedule(null)}
              />
            ) : (
              <div className="glass-card p-8 text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-text-muted opacity-30" />
                <p className="text-text-muted mb-1">选择左侧场次开始记录</p>
                <p className="text-sm text-text-muted">
                  点击场次卡片填写开局结果
                </p>
              </div>
            )}

            <div className="glass-card p-4 mt-6">
              <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-status-green" />
                最近记录
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {recentRecords.map((record) => (
                  <div
                    key={record.id}
                    className="p-3 rounded-lg bg-card-hover/30 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-text-primary text-sm">
                        {record.scriptName}
                        {record.changedScript && (
                          <span className="ml-2 text-xs text-status-orange">
                            (换本: {record.actualScriptName})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-text-muted">
                        {formatDate(record.date)} · {record.timeSlot}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          record.actuallyStarted
                            ? 'bg-status-green/20 text-status-green'
                            : 'bg-status-red/20 text-status-red'
                        }`}
                      >
                        {record.actuallyStarted ? '已开局' : '未开局'}
                      </span>
                      {record.actuallyStarted && (
                        <p className="text-xs text-text-muted mt-1">
                          {record.playerCount}人 · 迟到{record.lateCount}人
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default RecordsPage;
