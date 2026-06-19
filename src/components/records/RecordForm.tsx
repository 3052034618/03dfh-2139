import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Clock, Users, BookOpen, AlertCircle } from 'lucide-react';
import useGameStore from '../../store/useGameStore';
import type { GameRecord } from '../../types';

interface RecordFormProps {
  scheduleId: string;
  onClose?: () => void;
}

const RecordForm = ({ scheduleId, onClose }: RecordFormProps) => {
  const { schedules, scripts, addGameRecord } = useGameStore();
  const schedule = schedules.find((s) => s.id === scheduleId);
  const script = scripts.find((s) => s.id === schedule?.scriptId);

  const [formData, setFormData] = useState({
    actuallyStarted: true,
    playerCount: schedule?.players.filter((p) => p.status !== '已取消').length || 0,
    lateCount: 0,
    changedScript: false,
    actualScriptId: schedule?.scriptId || '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedule) return;

    const record: Omit<GameRecord, 'id'> = {
      scheduleId: schedule.id,
      date: schedule.date,
      scriptName: script?.name || '',
      actuallyStarted: formData.actuallyStarted,
      playerCount: formData.playerCount,
      lateCount: formData.lateCount,
      changedScript: formData.changedScript,
      actualScriptName: formData.changedScript
        ? scripts.find((s) => s.id === formData.actualScriptId)?.name
        : undefined,
      notes: formData.notes || undefined,
      revenue: formData.actuallyStarted
        ? formData.playerCount * (schedule.pricePerPerson || 100)
        : 0,
      timeSlot: `${schedule.startTime}-${schedule.endTime}`,
      isWeekend: false,
    };

    addGameRecord(record);
    onClose?.();
  };

  if (!schedule) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6"
    >
      <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-neon-cyan" />
        记录开局结果 - {script?.name}
      </h3>
      <p className="text-sm text-text-muted mb-4">
        {schedule.startTime} - {schedule.endTime}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 rounded-lg bg-card-hover/30">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.actuallyStarted}
              onChange={(e) =>
                setFormData({ ...formData, actuallyStarted: e.target.checked })
              }
              className="w-5 h-5 rounded border-border-color bg-card-bg text-neon-purple focus:ring-neon-purple/50"
            />
            <div>
              <p className="font-medium text-text-primary">实际开局</p>
              <p className="text-xs text-text-muted">勾选表示本场次正常开局</p>
            </div>
          </label>
        </div>

        {formData.actuallyStarted && (
          <>
            <div>
              <label className="text-sm text-text-secondary mb-2 block flex items-center gap-2">
                <Users className="w-4 h-4" />
                实际到店人数
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      playerCount: Math.max(0, formData.playerCount - 1),
                    })
                  }
                  className="w-10 h-10 rounded-lg bg-card-hover text-text-primary hover:bg-card-hover/80 transition-colors"
                >
                  -
                </button>
                <span className="w-16 text-center text-2xl font-display font-bold text-text-primary">
                  {formData.playerCount}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      playerCount: formData.playerCount + 1,
                    })
                  }
                  className="w-10 h-10 rounded-lg bg-card-hover text-text-primary hover:bg-card-hover/80 transition-colors"
                >
                  +
                </button>
                <span className="text-sm text-text-muted">人</span>
              </div>
            </div>

            <div>
              <label className="text-sm text-text-secondary mb-2 block flex items-center gap-2">
                <Clock className="w-4 h-4" />
                迟到人数
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      lateCount: Math.max(0, formData.lateCount - 1),
                    })
                  }
                  className="w-10 h-10 rounded-lg bg-card-hover text-text-primary hover:bg-card-hover/80 transition-colors"
                >
                  -
                </button>
                <span className="w-16 text-center text-2xl font-display font-bold text-status-orange">
                  {formData.lateCount}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      lateCount: formData.lateCount + 1,
                    })
                  }
                  className="w-10 h-10 rounded-lg bg-card-hover text-text-primary hover:bg-card-hover/80 transition-colors"
                >
                  +
                </button>
                <span className="text-sm text-text-muted">人</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-card-hover/30">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.changedScript}
                  onChange={(e) =>
                    setFormData({ ...formData, changedScript: e.target.checked })
                  }
                  className="w-5 h-5 mt-0.5 rounded border-border-color bg-card-bg text-neon-purple focus:ring-neon-purple/50"
                />
                <div>
                  <p className="font-medium text-text-primary">临时换本</p>
                  <p className="text-xs text-text-muted">玩家临时更换了其他剧本</p>
                </div>
              </label>

              {formData.changedScript && (
                <div className="mt-3">
                  <label className="text-sm text-text-secondary mb-1 block">
                    实际剧本
                  </label>
                  <select
                    value={formData.actualScriptId}
                    onChange={(e) =>
                      setFormData({ ...formData, actualScriptId: e.target.value })
                    }
                    className="input-field"
                  >
                    {scripts.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.type})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </>
        )}

        {!formData.actuallyStarted && (
          <div className="p-4 rounded-lg bg-status-red/10 border border-status-red/30">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-status-red flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-status-red">未开局提示</p>
                <p className="text-xs text-text-muted mt-1">
                  未开局的场次会计入空位率统计，请确认是否准确
                </p>
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="text-sm text-text-secondary mb-2 block">
            备注
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="记录本场次的特殊情况..."
            className="input-field h-20 resize-none"
          />
        </div>

        <div className="flex gap-3">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              取消
            </button>
          )}
          <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />
            保存记录
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default RecordForm;
