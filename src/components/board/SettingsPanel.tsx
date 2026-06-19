import { useState } from 'react';
import { Settings, Clock, Users, MapPin, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/useGameStore';

const SettingsPanel = () => {
  const [expanded, setExpanded] = useState(true);
  const { scripts, dms, rooms, dailySettings, updateDailySettings } = useGameStore();

  const featuredScripts = scripts.filter((s) =>
    dailySettings.featuredScripts.includes(s.id)
  );

  const availableRooms = rooms.filter((r) =>
    dailySettings.availableRooms.includes(r.id)
  );

  const onDutyDMs = dailySettings.dmSchedules.filter((d) => d.onDuty);

  return (
    <div className="glass-card overflow-hidden">
      <button
        className="w-full p-4 flex items-center justify-between hover:bg-card-hover/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <Settings className="w-5 h-5 text-neon-purple" />
          <span className="font-semibold text-text-primary">今日营业设置</span>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-text-muted" />
        ) : (
          <ChevronDown className="w-5 h-5 text-text-muted" />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-card-hover/30">
                <Clock className="w-5 h-5 text-neon-cyan" />
                <div>
                  <p className="text-xs text-text-muted">营业时间</p>
                  <p className="font-medium text-text-primary">
                    {dailySettings.businessStart} - {dailySettings.businessEnd}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-4 h-4 text-neon-purple" />
                  <span className="text-sm font-medium text-text-secondary">
                    主推剧本
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {featuredScripts.map((script) => (
                    <span
                      key={script.id}
                      className="px-3 py-1 rounded-full text-xs bg-neon-purple/20 text-neon-purple border border-neon-purple/30"
                    >
                      {script.name}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-status-green" />
                  <span className="text-sm font-medium text-text-secondary">
                    值班 DM ({onDutyDMs.length}人)
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {dms.map((dm) => {
                    const schedule = dailySettings.dmSchedules.find(
                      (d) => d.dmId === dm.id
                    );
                    const isOnDuty = schedule?.onDuty ?? false;
                    return (
                      <div
                        key={dm.id}
                        className={`p-2 rounded-lg text-sm transition-all ${
                          isOnDuty
                            ? 'bg-status-green/10 border border-status-green/30 text-status-green'
                            : 'bg-card-hover/30 text-text-muted'
                        }`}
                      >
                        <p className="font-medium">{dm.name}</p>
                        <p className="text-xs opacity-70">{dm.level}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-status-orange" />
                  <span className="text-sm font-medium text-text-secondary">
                    可用房间 ({availableRooms.length}间)
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {availableRooms.map((room) => (
                    <div
                      key={room.id}
                      className="p-2 rounded-lg bg-card-hover/30 text-sm"
                    >
                      <p className="font-medium text-text-primary">{room.name}</p>
                      <p className="text-xs text-text-muted">
                        {room.capacity}人 · {room.theme}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full btn-secondary text-sm">
                编辑营业设置
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SettingsPanel;
