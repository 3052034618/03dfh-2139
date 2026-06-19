import { motion } from 'framer-motion';
import Timeline from '../components/board/Timeline';
import SettingsPanel from '../components/board/SettingsPanel';
import useGameStore from '../store/useGameStore';
import { formatDate } from '../utils/timeUtils';

const BoardPage = () => {
  const { currentDate, schedules, stats } = useGameStore();

  const todaySchedules = schedules.filter((s) => s.date === currentDate);
  const confirmedCount = todaySchedules.filter(
    (s) => s.status === '已成车'
  ).length;
  const attentionCount = todaySchedules.filter(
    (s) => s.status === '差一人' || s.status === '人数够但性别卡住' || s.status === 'DM不足'
  ).length;

  const totalPlayers = todaySchedules.reduce(
    (sum, s) => sum + s.players.filter((p) => p.status !== '已取消').length,
    0
  );

  const statCards = [
    {
      label: '今日场次',
      value: todaySchedules.length,
      icon: '📅',
      color: 'from-neon-cyan to-neon-purple',
    },
    {
      label: '已成车',
      value: confirmedCount,
      icon: '✅',
      color: 'from-status-green to-neon-cyan',
    },
    {
      label: '需关注',
      value: attentionCount,
      icon: '⚠️',
      color: 'from-status-orange to-status-red',
    },
    {
      label: '玩家总数',
      value: totalPlayers,
      icon: '👥',
      color: 'from-neon-purple to-neon-pink',
    },
  ];

  return (
    <div className="h-full overflow-y-auto p-6 bg-grid">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-display font-bold text-text-primary mb-1">
          组局看板
        </h1>
        <p className="text-text-secondary">{formatDate(currentDate)}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
      >
        {statCards.map((card, index) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="glass-card p-4 relative overflow-hidden group hover:scale-105 transition-transform duration-300"
          >
            <div
              className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-10 group-hover:opacity-20 transition-opacity`}
            />
            <div className="relative">
              <div className="text-2xl mb-2">{card.icon}</div>
              <p className="text-3xl font-display font-bold text-text-primary">
                {card.value}
              </p>
              <p className="text-sm text-text-muted mt-1">{card.label}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Timeline />
        </div>
        <div className="space-y-6">
          <SettingsPanel />

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-4"
          >
            <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
              <span className="text-lg">📊</span>
              本周数据
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">翻台率</span>
                <span className="font-medium text-neon-cyan">
                  {stats.avgTurnaround.toFixed(1)} 场/天
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">开局率</span>
                <span className="font-medium text-status-green">
                  {stats.occupancyRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">总场次</span>
                <span className="font-medium text-text-primary">
                  {stats.totalSchedules}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-4"
          >
            <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
              <span className="text-lg">🏆</span>
              热门剧本 TOP3
            </h3>
            <div className="space-y-2">
              {stats.topScripts.slice(0, 3).map((script, index) => (
                <div
                  key={script.name}
                  className="flex items-center justify-between p-2 rounded-lg bg-card-hover/30"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : index === 1
                          ? 'bg-gray-400/20 text-gray-300'
                          : 'bg-orange-600/20 text-orange-400'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="text-sm text-text-primary">{script.name}</span>
                  </div>
                  <span className="text-xs text-status-green">
                    {script.rate.toFixed(1)}% 开局率
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BoardPage;
