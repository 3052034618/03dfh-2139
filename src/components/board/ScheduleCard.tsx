import { useState } from 'react';
import {
  Clock,
  Users,
  UserPlus,
  UserMinus,
  MapPin,
  Crown,
  ChevronDown,
  ChevronUp,
  ArrowRightLeft,
  Clock8,
  Edit2,
  Check,
  X,
  AlertTriangle,
  TrendingDown,
  DollarSign,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StatusBadge from './StatusBadge';
import useGameStore from '../../store/useGameStore';
import type { GameSchedule, PlayerSource, PlayerStatus, Gender } from '../../types';

interface ScheduleCardProps {
  schedule: GameSchedule;
  index: number;
}

const sourceOptions: PlayerSource[] = ['预约', '散客', '候补'];
const statusOptions: PlayerStatus[] = ['已确认', '待确认', '已取消'];

const ScheduleCard = ({ schedule, index }: ScheduleCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [newPlayer, setNewPlayer] = useState({
    name: '',
    gender: '男' as Gender,
    source: '散客' as PlayerSource,
    status: '已确认' as PlayerStatus,
  });
  const [editingPrice, setEditingPrice] = useState(false);
  const [priceValue, setPriceValue] = useState(schedule.pricePerPerson.toString());

  const {
    scripts,
    rooms,
    dms,
    addPlayerToSchedule,
    removePlayerFromSchedule,
    movePlayerToWaitlist,
    changePlayerSource,
    changePlayerStatus,
    updatePlayerInSchedule,
    updateSchedulePrice,
  } = useGameStore();

  const script = scripts.find((s) => s.id === schedule.scriptId);
  const room = rooms.find((r) => r.id === schedule.roomId);
  const dm = dms.find((d) => d.id === schedule.dmId);

  const confirmedPlayers = schedule.players.filter(
    (p) => p.status !== '已取消'
  );
  const pendingPlayers = schedule.players.filter((p) => p.status === '待确认');
  const cancelledPlayers = schedule.players.filter((p) => p.status === '已取消');

  const maleCount = confirmedPlayers.filter((p) => p.gender === '男').length;
  const femaleCount = confirmedPlayers.filter((p) => p.gender === '女').length;

  const progress = script
    ? (confirmedPlayers.length / script.maxPlayers) * 100
    : 0;
  const minProgress = script
    ? (confirmedPlayers.length / script.minPlayers) * 100
    : 0;

  const getProgressColor = () => {
    if (progress >= 100) return 'bg-gradient-to-r from-status-green to-neon-cyan';
    if (minProgress >= 100) return 'bg-gradient-to-r from-neon-cyan to-neon-purple';
    if (confirmedPlayers.length === script?.minPlayers - 1)
      return 'bg-gradient-to-r from-status-orange to-status-red';
    return 'bg-gradient-to-r from-neon-purple to-status-orange';
  };

  const handleAddPlayer = () => {
    if (!newPlayer.name.trim()) return;
    addPlayerToSchedule(schedule.id, {
      name: newPlayer.name.trim(),
      gender: newPlayer.gender,
      source: newPlayer.source,
      status: newPlayer.status,
    });
    setNewPlayer({
      name: '',
      gender: '男',
      source: '散客',
      status: '已确认',
    });
    setShowAddPlayer(false);
  };

  const handleSavePrice = () => {
    const price = parseInt(priceValue);
    if (price > 0) {
      updateSchedulePrice(schedule.id, price);
    } else {
      setPriceValue(schedule.pricePerPerson.toString());
    }
    setEditingPrice(false);
  };

  const sourceColor = (source: PlayerSource) => {
    switch (source) {
      case '预约':
        return 'bg-neon-purple/20 text-neon-purple border-neon-purple/30';
      case '散客':
        return 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30';
      case '候补':
        return 'bg-status-orange/20 text-status-orange border-status-orange/30';
    }
  };

  const statusColor = (status: PlayerStatus) => {
    switch (status) {
      case '已确认':
        return 'text-status-green';
      case '待确认':
        return 'text-status-orange';
      case '已取消':
        return 'text-text-muted line-through';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className={`glass-card p-4 transition-all duration-300 hover:shadow-glow-purple ${
        schedule.status === 'DM不足' || schedule.status === '人数够但性别卡住'
          ? 'border-status-red/30 ring-1 ring-status-red/10'
          : schedule.status === '差一人'
          ? 'border-status-orange/30 ring-1 ring-status-orange/10'
          : ''
      }`}
    >
      {/* 头部 */}
      <div
        className="flex items-start justify-between mb-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Clock className="w-4 h-4 text-neon-cyan" />
            <span className="font-display font-bold text-lg text-text-primary">
              {schedule.startTime} - {schedule.endTime}
            </span>
            {schedule.status === '人数够但性别卡住' && (
              <span className="flex items-center gap-1 text-xs text-status-red">
                <AlertTriangle className="w-3 h-3" />
                性别失衡
              </span>
            )}
            {schedule.status === '差一人' && (
              <span className="flex items-center gap-1 text-xs text-status-orange animate-pulse">
                <TrendingDown className="w-3 h-3" />
                只差1人！
              </span>
            )}
          </div>
          <h3 className="font-semibold text-text-primary mb-1 text-base">
            {script?.name || '未知剧本'}
          </h3>
          <p className="text-xs text-text-muted">
            {script?.type} · {script?.duration}分钟 · {script?.minPlayers}-
            {script?.maxPlayers}人
          </p>
        </div>
        <StatusBadge status={schedule.status} />
      </div>

      {/* 人数进度 */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary flex items-center gap-1">
            <Users className="w-4 h-4" />
            玩家人数
          </span>
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-primary">
              {confirmedPlayers.length}/{script?.maxPlayers || '?'}人
            </span>
            <span className="text-xs text-text-muted">
              (最低{script?.minPlayers}人)
            </span>
          </div>
        </div>
        <div className="progress-bar relative">
          <div
            className={`progress-fill ${getProgressColor()}`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
          {/* 最低人数线 */}
          {script && (
            <div
              className="absolute top-0 h-full w-0.5 bg-status-orange/60"
              style={{
                left: `${(1 / script.maxPlayers) * script.minPlayers * 100}%`,
              }}
              title={`最低${script.minPlayers}人线`}
            />
          )}
        </div>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="text-status-blue">
              ♂ {maleCount}
            </span>
            <span className="text-neon-pink">♀ {femaleCount}</span>
          </div>
          <div className="flex items-center gap-3">
            {pendingPlayers.length > 0 && (
              <span className="text-status-orange">
                待确认 {pendingPlayers.length}
              </span>
            )}
            {cancelledPlayers.length > 0 && (
              <span className="text-text-muted">
                已取消 {cancelledPlayers.length}
              </span>
            )}
            {schedule.waitlistCount > 0 && (
              <span className="text-neon-cyan">
                候补 {schedule.waitlistCount}人
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 基本信息 */}
      <div className="flex items-center justify-between text-sm text-text-secondary mb-2 pb-2 border-b border-border-color/50">
        <div className="flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          <span>{room?.name || '未知房间'}</span>
          <span className="text-xs text-text-muted">({room?.capacity}人)</span>
        </div>
        <div className="flex items-center gap-1">
          <Crown className="w-4 h-4 text-neon-purple" />
          <span>DM {dm?.name || '未分配'}</span>
          <span className="text-xs text-text-muted">({dm?.level})</span>
        </div>
      </div>

      {/* 价格信息 */}
      <div className="flex items-center justify-between text-sm mb-3">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-status-green" />
          {editingPrice ? (
            <div className="flex items-center gap-1">
              <span className="text-text-muted">¥</span>
              <input
                type="number"
                value={priceValue}
                onChange={(e) => setPriceValue(e.target.value)}
                className="w-16 px-2 py-0.5 bg-card-bg border border-border-color rounded text-text-primary text-sm"
                onClick={(e) => e.stopPropagation()}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleSavePrice();
                }}
                className="p-1 hover:bg-status-green/20 text-status-green rounded"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPriceValue(schedule.pricePerPerson.toString());
                  setEditingPrice(false);
                }}
                className="p-1 hover:bg-status-red/20 text-status-red rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <span className="font-semibold text-status-green">
                ¥{schedule.pricePerPerson}
              </span>
              <span className="text-text-muted">/人</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingPrice(true);
                }}
                className="p-1 hover:bg-card-hover text-text-muted hover:text-neon-cyan rounded opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
        <div className="text-right">
          <span className="text-xs text-text-muted">预计收入：</span>
          <span className="font-semibold text-neon-cyan">
            ¥{confirmedPlayers.length * schedule.pricePerPerson}
          </span>
        </div>
      </div>

      {/* 展开内容 */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-3 mt-1 border-t border-border-color space-y-3">
              {/* 玩家操作 */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-secondary font-medium">
                  玩家列表（{confirmedPlayers.length + pendingPlayers.length + cancelledPlayers.length}）
                </span>
                <button
                  onClick={() => setShowAddPlayer(!showAddPlayer)}
                  className={`btn-primary !py-1.5 !px-3 text-xs flex items-center gap-1 ${
                    showAddPlayer ? 'btn-danger' : ''
                  }`}
                >
                  {showAddPlayer ? (
                    <>
                      <X className="w-3 h-3" />
                      取消
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3 h-3" />
                      加玩家
                    </>
                  )}
                </button>
              </div>

              {/* 添加玩家表单 */}
              <AnimatePresence>
                {showAddPlayer && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3 rounded-lg bg-card-hover/50 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="玩家姓名"
                          value={newPlayer.name}
                          onChange={(e) =>
                            setNewPlayer({ ...newPlayer, name: e.target.value })
                          }
                          className="input-field !py-1.5 text-sm"
                        />
                        <select
                          value={newPlayer.gender}
                          onChange={(e) =>
                            setNewPlayer({
                              ...newPlayer,
                              gender: e.target.value as Gender,
                            })
                          }
                          className="input-field !py-1.5 text-sm"
                        >
                          <option value="男">男</option>
                          <option value="女">女</option>
                        </select>
                        <select
                          value={newPlayer.source}
                          onChange={(e) =>
                            setNewPlayer({
                              ...newPlayer,
                              source: e.target.value as PlayerSource,
                            })
                          }
                          className="input-field !py-1.5 text-sm"
                        >
                          <option value="预约">预约</option>
                          <option value="散客">散客</option>
                          <option value="候补">候补</option>
                        </select>
                        <select
                          value={newPlayer.status}
                          onChange={(e) =>
                            setNewPlayer({
                              ...newPlayer,
                              status: e.target.value as PlayerStatus,
                            })
                          }
                          className="input-field !py-1.5 text-sm"
                        >
                          <option value="已确认">已确认</option>
                          <option value="待确认">待确认</option>
                        </select>
                      </div>
                      <button
                        onClick={handleAddPlayer}
                        disabled={!newPlayer.name.trim()}
                        className="w-full btn-success !py-1.5 text-sm disabled:opacity-50"
                      >
                        确认添加
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 玩家列表 */}
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {[...confirmedPlayers, ...pendingPlayers, ...cancelledPlayers].map(
                  (player) => (
                    <div
                      key={player.id}
                      className={`p-2 rounded-lg transition-all hover:bg-card-hover/50 ${
                        player.status === '已取消'
                          ? 'opacity-50'
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                              player.gender === '男'
                                ? 'bg-status-blue/20 text-status-blue'
                                : 'bg-neon-pink/20 text-neon-pink'
                            }`}
                          >
                            {player.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-medium truncate ${statusColor(
                                player.status
                              )}`}
                            >
                              {player.name}
                            </p>
                            <p className="text-xs text-text-muted">
                              {player.gender}生
                            </p>
                          </div>
                        </div>

                        {editingPlayerId === player.id ? (
                          // 编辑模式
                          <div className="flex items-center gap-1 ml-2">
                            <select
                              value={player.source}
                              onChange={(e) =>
                                changePlayerSource(
                                  schedule.id,
                                  player.id,
                                  e.target.value as PlayerSource
                                )
                              }
                              className="text-xs px-1.5 py-0.5 bg-card-bg border border-border-color rounded"
                            >
                              {sourceOptions.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <select
                              value={player.status}
                              onChange={(e) =>
                                changePlayerStatus(
                                  schedule.id,
                                  player.id,
                                  e.target.value as PlayerStatus
                                )
                              }
                              className="text-xs px-1.5 py-0.5 bg-card-bg border border-border-color rounded"
                            >
                              {statusOptions.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => setEditingPlayerId(null)}
                              className="p-1 hover:bg-status-green/20 text-status-green rounded"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          // 显示模式
                          <div className="flex items-center gap-1 ml-2">
                            <span
                              className={`text-xs px-2 py-0.5 rounded border ${sourceColor(
                                player.source
                              )}`}
                            >
                              {player.source}
                            </span>
                            <span
                              className={`text-xs px-1.5 ${statusColor(
                                player.status
                              )}`}
                            >
                              {player.status}
                            </span>
                            <div className="flex items-center">
                              <button
                                onClick={() => setEditingPlayerId(player.id)}
                                className="p-1 hover:bg-neon-cyan/10 text-text-muted hover:text-neon-cyan rounded transition-colors"
                                title="编辑"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() =>
                                  movePlayerToWaitlist(schedule.id, player.id)
                                }
                                className="p-1 hover:bg-status-orange/10 text-text-muted hover:text-status-orange rounded transition-colors"
                                title="转候补"
                              >
                                <Clock8 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() =>
                                  removePlayerFromSchedule(
                                    schedule.id,
                                    player.id
                                  )
                                }
                                className="p-1 hover:bg-status-red/10 text-text-muted hover:text-status-red rounded transition-colors"
                                title="移除"
                              >
                                <UserMinus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>

              {schedule.players.length === 0 && (
                <div className="text-center py-6 text-text-muted">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">暂无玩家报名</p>
                  <p className="text-xs">点击上方「加玩家」按钮添加</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 展开指示 */}
      <div
        className="flex justify-center mt-2 pt-1 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-text-muted hover:text-text-secondary transition-colors" />
        ) : (
          <ChevronDown className="w-4 h-4 text-text-muted hover:text-text-secondary transition-colors" />
        )}
      </div>
    </motion.div>
  );
};

export default ScheduleCard;
