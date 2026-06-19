import { useMemo } from 'react';
import { Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import ScheduleCard from './ScheduleCard';
import useGameStore from '../../store/useGameStore';
import { timeToMinutes, getCurrentTime } from '../../utils/timeUtils';

const Timeline = () => {
  const { schedules, dailySettings } = useGameStore();

  const sortedSchedules = useMemo(() => {
    return [...schedules].sort(
      (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
    );
  }, [schedules]);

  const currentTime = getCurrentTime();
  const currentMinutes = timeToMinutes(currentTime);
  const startMinutes = timeToMinutes(dailySettings.businessStart);
  const endMinutes = timeToMinutes(dailySettings.businessEnd);
  const totalMinutes = endMinutes - startMinutes;

  const currentPosition =
    currentMinutes >= startMinutes && currentMinutes <= endMinutes
      ? ((currentMinutes - startMinutes) / totalMinutes) * 100
      : null;

  const timeMarkers = useMemo(() => {
    const markers = [];
    const start = parseInt(dailySettings.businessStart.split(':')[0]);
    const end = parseInt(dailySettings.businessEnd.split(':')[0]);
    for (let hour = start; hour <= end; hour += 2) {
      markers.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    return markers;
  }, [dailySettings]);

  return (
    <div className="relative">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="w-6 h-6 text-neon-cyan" />
        <h2 className="text-xl font-display font-bold text-text-primary">
          今日场次时间轴
        </h2>
        <span className="text-sm text-text-muted">
          {dailySettings.businessStart} - {dailySettings.businessEnd}
        </span>
      </div>

      <div className="relative pl-8">
        <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-neon-purple via-neon-cyan to-neon-purple/20" />

        {currentPosition !== null && (
          <motion.div
            className="absolute left-3 -translate-x-1/2 z-20"
            style={{ top: `${currentPosition}%` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="relative">
              <div className="w-3 h-3 rounded-full bg-status-red animate-pulse shadow-glow-red" />
              <div className="absolute left-4 -top-1 text-xs text-status-red font-medium whitespace-nowrap">
                现在 {currentTime}
              </div>
            </div>
          </motion.div>
        )}

        <div className="space-y-6">
          {sortedSchedules.map((schedule, index) => (
            <div key={schedule.id} className="relative">
              <div
                className={`timeline-dot top-5 ${
                  schedule.status === '已成车' || schedule.status === '可开'
                    ? 'bg-status-green'
                    : schedule.status === '差一人'
                    ? 'bg-status-orange'
                    : 'bg-status-red'
                }`}
              />
              <ScheduleCard schedule={schedule} index={index} />
            </div>
          ))}
        </div>

        {sortedSchedules.length === 0 && (
          <div className="text-center py-12 text-text-muted">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>今日暂无场次安排</p>
            <p className="text-sm mt-1">请先设置营业信息和剧本</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-between text-xs text-text-muted">
        {timeMarkers.map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
