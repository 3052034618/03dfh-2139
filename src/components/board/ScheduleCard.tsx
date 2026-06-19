import { useState } from 'react';
import { Clock, Users, UserPlus, UserMinus, MapPin, Crown, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StatusBadge from './StatusBadge';
import useGameStore from '../../store/useGameStore';
import type { GameSchedule } from '../../types';

interface ScheduleCardProps {
  schedule: GameSchedule;
  index: number;
}

const ScheduleCard = ({ schedule, index }: ScheduleCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const { scripts, rooms, dms } = useGameStore();

  const script = scripts.find((s) => s.id === schedule.scriptId);
  const room = rooms.find((r) => r.id === schedule.roomId);
  const dm = dms.find((d) => d.id === schedule.dmId);

  const confirmedPlayers = schedule.players.filter(
    (p) => p.status !== '已取消'
  );
  const maleCount = confirmedPlayers.filter((p) => p.gender === '男').length;
  const femaleCount = confirmedPlayers.filter((p) => p.gender === '女').length;

  const progress = script
    ? (confirmedPlayers.length / script.maxPlayers) * 100
    : 0;

  const getProgressColor = () => {
    if (progress >= 100) return 'bg-status-green';
    if (progress >= 80) return 'bg-status-orange';
    return 'bg-neon-purple';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="glass-card p-4 hover:shadow-glow-purple transition-all duration-300 cursor-pointer group"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-neon-cyan" />
            <span className="font-display font-bold text-lg text-text-primary">
              {schedule.startTime} - {schedule.endTime}
            </span>
          </div>
          <h3 className="font-semibold text-text-primary mb-1">
            {script?.name || '未知剧本'}
          </h3>
          <p className="text-xs text-text-muted">
            {script?.type} · {script?.duration}分钟
          </p>
        </div>
        <StatusBadge status={schedule.status} />
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary flex items-center gap-1">
          <Users className="w-4 h-4" />
          玩家人数
        </span>
        <span className="font-medium text-text-primary">
          {confirmedPlayers.length} / {script?.maxPlayers || '?'}人
        </span>
        </div>
        <div className="progress-bar">
          <div
            className={`progress-fill ${getProgressColor()}`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>男 {maleCount} 人</span>
          <span>女 {femaleCount} 人</span>
          {schedule.waitlistCount > 0 && (
            <span className="text-neon-cyan">候补 {schedule.waitlistCount} 人</span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-text-secondary">
        <div className="flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          <span>{room?.name || '未知房间'}</span>
        </div>
        <div className="flex items-center gap-1">
          <Crown className="w-4 h-4 text-neon-purple" />
          <span>DM {dm?.name || '未分配'}</span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-3 border-t border-border-color">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-text-secondary">玩家列表</span>
                <div className="flex gap-1">
                  <button
                    className="p-1 rounded hover:bg-card-hover text-status-green"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <UserPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {confirmedPlayers.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between py-1 px-2 rounded hover:bg-card-hover/50"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                          player.gender === '男'
                            ? 'bg-status-blue/20 text-status-blue'
                            : 'bg-neon-pink/20 text-neon-pink'
                        }`}
                      >
                        {player.gender}
                      </div>
                      <span className="text-sm text-text-primary">
                        {player.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          player.source === '预约'
                            ? 'bg-neon-purple/20 text-neon-purple'
                            : player.source === '散客'
                            ? 'bg-neon-cyan/20 text-neon-cyan'
                            : 'bg-status-orange/20 text-status-orange'
                        }`}
                      >
                        {player.source}
                      </span>
                      <button
                        className="p-1 rounded hover:bg-status-red/20 text-text-muted hover:text-status-red"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <UserMinus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-border-color/50 flex items-center justify-between">
                <span className="text-xs text-text-muted">
                  价格: ¥{schedule.pricePerPerson}/人
                </span>
                <span className="text-xs text-neon-cyan">
                  预计收入: ¥{confirmedPlayers.length * schedule.pricePerPerson}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-center mt-2">
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-text-muted" />
        ) : (
          <ChevronDown className="w-4 h-4 text-text-muted group-hover:text-text-secondary transition-colors" />
        )}
      </div>
    </motion.div>
  );
};

export default ScheduleCard;
