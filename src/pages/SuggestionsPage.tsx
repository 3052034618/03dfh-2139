import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Filter, TrendingUp, AlertTriangle } from 'lucide-react';
import SuggestionCard from '../components/suggestions/SuggestionCard';
import useGameStore from '../store/useGameStore';
import type { SuggestionType } from '../types';

const SuggestionsPage = () => {
  const [filter, setFilter] = useState<SuggestionType | 'all'>('all');
  const { suggestions, schedules, scripts } = useGameStore();

  const filteredSuggestions =
    filter === 'all'
      ? suggestions
      : suggestions.filter((s) => s.type === filter);

  const filterOptions: { value: SuggestionType | 'all'; label: string; color: string }[] = [
    { value: 'all', label: '全部', color: 'text-neon-cyan' },
    { value: '降价拼车', label: '降价拼车', color: 'text-status-orange' },
    { value: '少人版', label: '少人版', color: 'text-neon-purple' },
    { value: '并车', label: '并车', color: 'text-status-blue' },
    { value: '推广散客', label: '推广散客', color: 'text-status-green' },
  ];

  const highPriorityCount = suggestions.filter((s) => s.confidence >= 80).length;
  const urgentCount = suggestions.filter(
    (s) => {
      const schedule = schedules.find((sch) => sch.id === s.scheduleId);
      return schedule && (schedule.status === '差一人' || schedule.status === '人数够但性别卡住');
    }
  ).length;

  return (
    <div className="h-full overflow-y-auto p-6 bg-grid">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <Lightbulb className="w-8 h-8 text-neon-cyan" />
          <h1 className="text-2xl font-display font-bold text-text-primary">
            补位建议中心
          </h1>
        </div>
        <p className="text-text-secondary">
          基于历史数据智能分析，为您提供最优组局策略
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
      >
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-neon-cyan/20 flex items-center justify-center">
            <Lightbulb className="w-6 h-6 text-neon-cyan" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-text-primary">
              {suggestions.length}
            </p>
            <p className="text-sm text-text-muted">优化建议</p>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-status-green/20 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-status-green" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-text-primary">
              {highPriorityCount}
            </p>
            <p className="text-sm text-text-muted">高置信度</p>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-status-orange/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-status-orange" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-text-primary">
              {urgentCount}
            </p>
            <p className="text-sm text-text-muted">紧急补位</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-2 mb-6 flex-wrap"
      >
        <Filter className="w-4 h-4 text-text-muted" />
        {filterOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setFilter(option.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              filter === option.value
                ? `${option.color} bg-current/10 border border-current/30`
                : 'text-text-muted hover:text-text-secondary hover:bg-card-hover'
            }`}
          >
            {option.label}
          </button>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredSuggestions.map((suggestion, index) => (
          <SuggestionCard
            key={suggestion.id}
            suggestion={suggestion}
            index={index}
          />
        ))}
      </div>

      {filteredSuggestions.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <Lightbulb className="w-16 h-16 mx-auto mb-4 text-text-muted opacity-30" />
          <p className="text-text-muted">暂无相关建议</p>
          <p className="text-sm text-text-muted mt-1">
            所有场次状态良好，无需特殊处理
          </p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 glass-card p-6"
      >
        <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-neon-cyan" />
          历史数据洞察
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-card-hover/30">
            <p className="text-sm text-text-muted mb-1">工作日晚场最优</p>
            <p className="text-xl font-bold text-text-primary">来电 · 6人本</p>
            <p className="text-xs text-status-green mt-1">开局率 88%</p>
          </div>
          <div className="p-4 rounded-lg bg-card-hover/30">
            <p className="text-sm text-text-muted mb-1">周末下午爆款</p>
            <p className="text-xl font-bold text-text-primary">搞钱 · 7-10人</p>
            <p className="text-xs text-status-green mt-1">翻台率 2.3场/天</p>
          </div>
          <div className="p-4 rounded-lg bg-card-hover/30">
            <p className="text-sm text-text-muted mb-1">最易拼场</p>
            <p className="text-xl font-bold text-text-primary">拆迁 · 8-10人</p>
            <p className="text-xs text-neon-cyan mt-1">散客占比 65%</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SuggestionsPage;
