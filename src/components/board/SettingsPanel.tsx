import { useState } from 'react';
import {
  Settings,
  Clock,
  Users,
  MapPin,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Save,
  X,
  Edit,
  Plus,
  Minus,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../../store/useGameStore';

const SettingsPanel = () => {
  const [expanded, setExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    businessStart: '',
    businessEnd: '',
    featuredScripts: [] as string[],
    availableRooms: [] as string[],
  });

  const {
    scripts,
    dms,
    rooms,
    dailySettings,
    toggleDMDuty,
    setBusinessHours,
    toggleAvailableRoom,
    toggleFeaturedScript,
    setDMScheduleSlots,
  } = useGameStore();

  const featuredScripts = scripts.filter((s) =>
    dailySettings.featuredScripts.includes(s.id)
  );

  const availableRooms = rooms.filter((r) =>
    dailySettings.availableRooms.includes(r.id)
  );

  const onDutyDMs = dailySettings.dmSchedules.filter((d) => d.onDuty);

  const startEditing = () => {
    setFormData({
      businessStart: dailySettings.businessStart,
      businessEnd: dailySettings.businessEnd,
      featuredScripts: [...dailySettings.featuredScripts],
      availableRooms: [...dailySettings.availableRooms],
    });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const saveEditing = () => {
    setBusinessHours(formData.businessStart, formData.businessEnd);
    // 剧本和房间通过toggle实时保存了，营业时间这里保存
    setIsEditing(false);
  };

  const toggleScriptSelection = (scriptId: string) => {
    const isFeatured = formData.featuredScripts.includes(scriptId);
    if (isFeatured) {
      setFormData({
        ...formData,
        featuredScripts: formData.featuredScripts.filter(
          (id) => id !== scriptId
        ),
      });
    } else {
      setFormData({
        ...formData,
        featuredScripts: [...formData.featuredScripts, scriptId],
      });
    }
    toggleFeaturedScript(scriptId, !isFeatured);
  };

  const toggleRoomSelection = (roomId: string) => {
    const isAvailable = formData.availableRooms.includes(roomId);
    if (isAvailable) {
      setFormData({
        ...formData,
        availableRooms: formData.availableRooms.filter((id) => id !== roomId),
      });
    } else {
      setFormData({
        ...formData,
        availableRooms: [...formData.availableRooms, roomId],
      });
    }
    toggleAvailableRoom(roomId, !isAvailable);
  };

  const handleToggleDMDuty = (dmId: string, onDuty: boolean) => {
    toggleDMDuty(dmId, onDuty);
  };

  const timeSlotOptions = [
    '13:00-17:00',
    '14:00-18:00',
    '15:00-19:00',
    '18:00-22:00',
    '19:00-23:00',
  ];

  const toggleDMSlot = (dmId: string, slot: string) => {
    const schedule = dailySettings.dmSchedules.find((d) => d.dmId === dmId);
    if (!schedule) return;

    const hasSlot = schedule.timeSlots.includes(slot);
    const newSlots = hasSlot
      ? schedule.timeSlots.filter((s) => s !== slot)
      : [...schedule.timeSlots, slot];

    setDMScheduleSlots(dmId, newSlots);
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-4 flex items-center justify-between hover:bg-card-hover/30 transition-colors">
        <button
          className="flex items-center justify-between w-full"
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-neon-purple" />
            <div className="text-left">
              <span className="font-semibold text-text-primary block">
                今日营业设置
              </span>
              <span className="text-xs text-text-muted">
                {dailySettings.businessStart} - {dailySettings.businessEnd} ·{' '}
                {onDutyDMs.length} DM值班 · {availableRooms.length} 房间可用
              </span>
            </div>
          </div>
        </button>
        <div className="flex items-center gap-1">
          {!isEditing ? (
            <button
              onClick={startEditing}
              className="p-2 rounded-lg hover:bg-neon-cyan/10 text-neon-cyan transition-colors"
              title="编辑设置"
            >
              <Edit className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                onClick={saveEditing}
                className="p-2 rounded-lg hover:bg-status-green/10 text-status-green transition-colors"
                title="保存"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                onClick={cancelEditing}
                className="p-2 rounded-lg hover:bg-status-red/10 text-status-red transition-colors"
                title="取消"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
          <div className="p-1">
            {expanded ? (
              <ChevronUp className="w-5 h-5 text-text-muted" />
            ) : (
              <ChevronDown className="w-5 h-5 text-text-muted" />
            )}
          </div>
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
            <div className="px-4 pb-4 space-y-4">
              {/* 营业时间 */}
              <div className="p-3 rounded-lg bg-card-hover/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-neon-cyan" />
                    <span className="text-sm font-medium text-text-secondary">
                      营业时间
                    </span>
                  </div>
                </div>
                {isEditing ? (
                  <div className="flex items-center gap-3">
                    <input
                      type="time"
                      value={formData.businessStart}
                      onChange={(e) =>
                        setFormData({ ...formData, businessStart: e.target.value })
                      }
                      className="input-field !py-1.5 flex-1"
                    />
                    <span className="text-text-muted">至</span>
                    <input
                      type="time"
                      value={formData.businessEnd}
                      onChange={(e) =>
                        setFormData({ ...formData, businessEnd: e.target.value })
                      }
                      className="input-field !py-1.5 flex-1"
                    />
                  </div>
                ) : (
                  <p className="text-lg font-display font-bold text-text-primary">
                    {dailySettings.businessStart} - {dailySettings.businessEnd}
                  </p>
                )}
              </div>

              {/* DM排班 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-status-green" />
                    <span className="text-sm font-medium text-text-secondary">
                      DM 排班
                    </span>
                  </div>
                  <span className="text-xs text-status-green">
                    值班 {onDutyDMs.length}/{dms.length} 人
                  </span>
                </div>
                <div className="space-y-2">
                  {dms.map((dm) => {
                    const schedule = dailySettings.dmSchedules.find(
                      (d) => d.dmId === dm.id
                    );
                    const isOnDuty = schedule?.onDuty ?? false;

                    return (
                      <div
                        key={dm.id}
                        className={`p-2.5 rounded-lg transition-all ${
                          isOnDuty
                            ? 'bg-status-green/10 border border-status-green/30'
                            : 'bg-card-hover/30 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                isOnDuty
                                  ? 'bg-status-green/20 text-status-green'
                                  : 'bg-text-muted/20 text-text-muted'
                              }`}
                            >
                              {dm.name.charAt(0)}
                            </div>
                            <div>
                              <p
                                className={`font-medium text-sm ${
                                  isOnDuty ? 'text-text-primary' : 'text-text-muted'
                                }`}
                              >
                                {dm.name}
                              </p>
                              <p className="text-xs text-text-muted">
                                {dm.level} · {dm.specialties.slice(0, 2).join('/')}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleToggleDMDuty(dm.id, !isOnDuty)}
                            className={`relative w-11 h-6 rounded-full transition-colors ${
                              isOnDuty ? 'bg-status-green' : 'bg-text-muted/30'
                            }`}
                          >
                            <div
                              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                                isOnDuty ? 'translate-x-5' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                        </div>

                        {isOnDuty && (isEditing || schedule?.timeSlots.length > 0) && (
                          <div className="mt-2 pt-2 border-t border-border-color/50">
                            <p className="text-xs text-text-muted mb-1.5">
                              值班时段（点击切换）：
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {timeSlotOptions.map((slot) => {
                                const isSelected =
                                  schedule?.timeSlots.includes(slot) ?? false;
                                return (
                                  <button
                                    key={slot}
                                    onClick={() => toggleDMSlot(dm.id, slot)}
                                    className={`px-2 py-0.5 rounded text-xs transition-all ${
                                      isSelected
                                        ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30'
                                        : 'bg-card-bg text-text-muted border border-transparent hover:border-border-color'
                                    }`}
                                  >
                                    {isSelected && (
                                      <CheckCircle2 className="w-3 h-3 inline mr-0.5 -mt-0.5" />
                                    )}
                                    {slot}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 可用房间 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-status-orange" />
                    <span className="text-sm font-medium text-text-secondary">
                      可用房间
                    </span>
                  </div>
                  <span className="text-xs text-text-muted">
                    {formData.availableRooms.length || availableRooms.length}/
                    {rooms.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {rooms.map((room) => {
                    const isAvailable = isEditing
                      ? formData.availableRooms.includes(room.id)
                      : dailySettings.availableRooms.includes(room.id);
                    return (
                      <button
                        key={room.id}
                        onClick={() =>
                          isEditing
                            ? toggleRoomSelection(room.id)
                            : null
                        }
                        className={`p-2.5 rounded-lg text-left transition-all flex items-center justify-between ${
                          isAvailable
                            ? 'bg-status-orange/10 border border-status-orange/30'
                            : 'bg-card-hover/30 border border-transparent opacity-50'
                        } ${isEditing ? 'cursor-pointer hover:border-status-orange/50' : ''}`}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              isAvailable
                                ? 'bg-status-orange/20 text-status-orange'
                                : 'bg-text-muted/20 text-text-muted'
                            }`}
                          >
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div>
                            <p
                              className={`font-medium text-sm ${
                                isAvailable ? 'text-text-primary' : 'text-text-muted'
                              }`}
                            >
                              {room.name}
                            </p>
                            <p className="text-xs text-text-muted">
                              {room.capacity}人 · {room.theme}
                            </p>
                          </div>
                        </div>
                        {isEditing && (
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              isAvailable
                                ? 'bg-status-orange border-status-orange'
                                : 'border-text-muted/50'
                            }`}
                          >
                            {isAvailable && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 主推剧本 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-neon-purple" />
                    <span className="text-sm font-medium text-text-secondary">
                      主推剧本
                    </span>
                  </div>
                  <span className="text-xs text-text-muted">
                    {formData.featuredScripts.length || featuredScripts.length} 本
                  </span>
                </div>
                <div className="space-y-2">
                  {scripts.map((script) => {
                    const isFeatured = isEditing
                      ? formData.featuredScripts.includes(script.id)
                      : dailySettings.featuredScripts.includes(script.id);
                    return (
                      <button
                        key={script.id}
                        onClick={() =>
                          isEditing
                            ? toggleScriptSelection(script.id)
                            : null
                        }
                        className={`w-full p-2.5 rounded-lg text-left transition-all flex items-center justify-between ${
                          isFeatured
                            ? 'bg-neon-purple/10 border border-neon-purple/30'
                            : 'bg-card-hover/30 border border-transparent opacity-70'
                        } ${isEditing ? 'cursor-pointer hover:border-neon-purple/50' : ''}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p
                              className={`font-medium text-sm ${
                                isFeatured
                                  ? 'text-text-primary'
                                  : 'text-text-muted'
                              }`}
                            >
                              {script.name}
                            </p>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded ${
                                script.isMechanism
                                  ? 'bg-neon-cyan/20 text-neon-cyan'
                                  : 'bg-text-muted/20 text-text-muted'
                              }`}
                            >
                              {script.type}
                            </span>
                          </div>
                          <p className="text-xs text-text-muted mt-0.5">
                            {script.minPlayers}-{script.maxPlayers}人 ·{' '}
                            {Math.floor(script.duration / 60)}小时
                            {script.duration % 60 > 0
                              ? `${script.duration % 60}分`
                              : ''}
                          </p>
                        </div>
                        {isEditing && (
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              isFeatured
                                ? 'bg-neon-purple border-neon-purple'
                                : 'border-text-muted/50'
                            }`}
                          >
                            {isFeatured && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={saveEditing}
                    className="flex-1 btn-success flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    保存设置
                  </button>
                  <button
                    onClick={cancelEditing}
                    className="flex-1 btn-secondary flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    取消
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SettingsPanel;
