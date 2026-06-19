import { useState } from 'react';
import { Copy, Check, Zap, GitMerge, Clock, Megaphone } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Suggestion } from '../../types';
import useGameStore from '../../store/useGameStore';

interface SuggestionCardProps {
  suggestion: Suggestion;
  index: number;
}

const getSuggestionIcon = (type: string) => {
  switch (type) {
    case '降价拼车':
      return Zap;
    case '少人版':
      return Clock;
    case '并车':
      return GitMerge;
    case '推广散客':
      return Megaphone;
    default:
      return Zap;
  }
};

const getSuggestionGradient = (type: string) => {
  switch (type) {
    case '降价拼车':
      return 'from-status-orange/30 to-neon-pink/30';
    case '少人版':
      return 'from-neon-purple/30 to-neon-cyan/30';
    case '并车':
      return 'from-status-blue/30 to-neon-purple/30';
    case '推广散客':
      return 'from-status-green/30 to-neon-cyan/30';
    default:
      return 'from-neon-purple/30 to-neon-cyan/30';
  }
};

const getSuggestionBorder = (type: string) => {
  switch (type) {
    case '降价拼车':
      return 'border-status-orange/40';
    case '少人版':
      return 'border-neon-purple/40';
    case '并车':
      return 'border-status-blue/40';
    case '推广散客':
      return 'border-status-green/40';
    default:
      return 'border-neon-purple/40';
  }
};

const SuggestionCard = ({ suggestion, index }: SuggestionCardProps) => {
  const [activeCopy, setActiveCopy] = useState<number | null>(null);
  const [applied, setApplied] = useState(false);
  const { applySuggestion, scripts, schedules } = useGameStore();

  const Icon = getSuggestionIcon(suggestion.type);
  const schedule = schedules.find((s) => s.id === suggestion.scheduleId);
  const script = scripts.find((s) => s.id === schedule?.scriptId);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setActiveCopy(idx);
    setTimeout(() => setActiveCopy(null), 2000);
  };

  const handleApply = () => {
    applySuggestion(suggestion.id);
    setApplied(true);
  };

  const confidenceColor =
    suggestion.confidence >= 80
      ? 'text-status-green'
      : suggestion.confidence >= 60
      ? 'text-status-orange'
      : 'text-status-red';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`glass-card p-5 border ${getSuggestionBorder(suggestion.type)} relative overflow-hidden hover:shadow-glow-purple transition-all duration-300 ${applied ? 'opacity-60' : ''}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${getSuggestionGradient(
          suggestion.type
        )} opacity-30`}
      />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${getSuggestionGradient(
                suggestion.type
              )} border ${getSuggestionBorder(suggestion.type)}`}
            >
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-text-primary text-lg">
                {suggestion.title}
              </h3>
              <span className="text-sm text-text-muted">
                {suggestion.type}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-display font-bold ${confidenceColor}`}>
              {suggestion.confidence}%
            </p>
            <p className="text-xs text-text-muted">置信度</p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-board-bg/50 mb-4">
          <p className="text-sm text-text-secondary leading-relaxed">
            {suggestion.description}
          </p>
          {suggestion.expectedImprovement && (
            <p className="text-xs text-status-green mt-2 font-medium">
              预期效果: {suggestion.expectedImprovement}
            </p>
          )}
        </div>

        <div className="mb-4">
          <p className="text-sm font-medium text-text-secondary mb-2 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-neon-cyan" />
            推荐群发短信
          </p>
          <div className="space-y-2">
            {suggestion.copyTexts.map((text, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-card-hover/50 border border-border-color relative group"
              >
                <p className="text-sm text-text-primary pr-10">{text}</p>
                <button
                  onClick={() => handleCopy(text, idx)}
                  className="absolute top-2 right-2 p-1.5 rounded-md bg-neon-purple/20 text-neon-purple hover:bg-neon-purple/30 transition-colors"
                >
                  {activeCopy === idx ? (
                    <Check className="w-4 h-4 text-status-green" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-text-muted">
            关联场次: {script?.name || '未知'} · {schedule?.startTime}
          </div>
          <button
            onClick={handleApply}
            disabled={applied}
            className={`btn-primary text-sm ${applied ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {applied ? '已执行' : suggestion.actionLabel}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default SuggestionCard;
