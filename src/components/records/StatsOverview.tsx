import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import useGameStore from '../../store/useGameStore';

const StatsOverview = () => {
  const { records, stats, scripts } = useGameStore();

  const mechanismRecords = useMemo(() => {
    const mechanismScriptNames = scripts
      .filter((s) => s.isMechanism)
      .map((s) => s.name);
    return records.filter((r) => mechanismScriptNames.includes(r.scriptName));
  }, [records, scripts]);

  const weekdayNightStats = useMemo(() => {
    const nightRecords = mechanismRecords.filter(
      (r) => !r.isWeekend && (r.timeSlot.startsWith('18') || r.timeSlot.startsWith('19'))
    );
    const total = nightRecords.length;
    const started = nightRecords.filter((r) => r.actuallyStarted).length;
    return { total, started, rate: total > 0 ? (started / total) * 100 : 0 };
  }, [mechanismRecords]);

  const weekendAfternoonStats = useMemo(() => {
    const afternoonRecords = mechanismRecords.filter(
      (r) => r.isWeekend && (r.timeSlot.startsWith('13') || r.timeSlot.startsWith('14'))
    );
    const total = afternoonRecords.length;
    const started = afternoonRecords.filter((r) => r.actuallyStarted).length;
    return { total, started, rate: total > 0 ? (started / total) * 100 : 0 };
  }, [mechanismRecords]);

  const scriptPerformanceData = useMemo(() => {
    const scriptMap = new Map<string, { total: number; started: number; revenue: number }>();
    
    mechanismRecords.forEach((r) => {
      const current = scriptMap.get(r.scriptName) || { total: 0, started: 0, revenue: 0 };
      scriptMap.set(r.scriptName, {
        total: current.total + 1,
        started: current.started + (r.actuallyStarted ? 1 : 0),
        revenue: current.revenue + (r.revenue || 0),
      });
    });

    return Array.from(scriptMap.entries())
      .map(([name, data]) => ({
        name,
        开局率: parseFloat(((data.started / data.total) * 100).toFixed(1)),
        场次: data.total,
        收入: data.revenue,
      }))
      .sort((a, b) => b.开局率 - a.开局率);
  }, [mechanismRecords]);

  const timeSlotData = useMemo(() => {
    return stats.weekendStats.map((s) => ({
      时段: s.timeSlot,
      周末开局率: s.rate,
      工作日开局率: stats.weekdayStats.find((w) => w.timeSlot === s.timeSlot)?.rate || 0,
    }));
  }, [stats]);

  const COLORS = ['#9d4edd', '#00f5d4', '#00e676', '#ff9100', '#ff5252', '#448aff'];

  const pieData = scriptPerformanceData.slice(0, 5).map((s) => ({
    name: s.name,
    value: s.场次,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <p className="text-sm text-text-muted mb-1">总场次</p>
          <p className="text-3xl font-display font-bold text-text-primary">
            {stats.totalSchedules}
          </p>
          <p className="text-xs text-text-muted mt-1">累计记录</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-sm text-text-muted mb-1">开局率</p>
          <p className="text-3xl font-display font-bold text-status-green">
            {stats.occupancyRate.toFixed(1)}%
          </p>
          <p className="text-xs text-text-muted mt-1">
            成功开局 {stats.startedCount} 场
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-sm text-text-muted mb-1">工作日晚场</p>
          <p className="text-3xl font-display font-bold text-neon-cyan">
            {weekdayNightStats.rate.toFixed(1)}%
          </p>
          <p className="text-xs text-text-muted mt-1">
            欢乐机制本开局率
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-sm text-text-muted mb-1">周末下午场</p>
          <p className="text-3xl font-display font-bold text-neon-purple">
            {weekendAfternoonStats.rate.toFixed(1)}%
          </p>
          <p className="text-xs text-text-muted mt-1">
            欢乐机制本开局率
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h3 className="font-semibold text-text-primary mb-4">
            时段开局率对比
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeSlotData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d4a" />
                <XAxis dataKey="时段" stroke="#6b6b8a" fontSize={12} />
                <YAxis stroke="#6b6b8a" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a2e',
                    border: '1px solid #2d2d4a',
                    borderRadius: '8px',
                    color: '#f0f0f5',
                  }}
                />
                <Bar dataKey="周末开局率" fill="#9d4edd" radius={[4, 4, 0, 0]} />
                <Bar dataKey="工作日开局率" fill="#00f5d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="font-semibold text-text-primary mb-4">
            剧本场次分布
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a2e',
                    border: '1px solid #2d2d4a',
                    borderRadius: '8px',
                    color: '#f0f0f5',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {pieData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-xs text-text-secondary">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-semibold text-text-primary mb-4">
          欢乐机制本表现排名
        </h3>
        <div className="space-y-3">
          {scriptPerformanceData.map((script, index) => (
            <div
              key={script.name}
              className="flex items-center gap-4 p-3 rounded-lg bg-card-hover/30"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  index === 0
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : index === 1
                    ? 'bg-gray-400/20 text-gray-300'
                    : index === 2
                    ? 'bg-orange-600/20 text-orange-400'
                    : 'bg-card-hover text-text-muted'
                }`}
              >
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-text-primary">
                    {script.name}
                  </span>
                  <span className="text-sm text-status-green font-medium">
                    {script.开局率}% 开局率
                  </span>
                </div>
                <div className="progress-bar h-1.5">
                  <div
                    className="progress-fill bg-gradient-to-r from-neon-purple to-neon-cyan"
                    style={{ width: `${script.开局率}%` }}
                  />
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-text-primary">
                  {script.场次} 场
                </p>
                <p className="text-xs text-text-muted">¥{script.收入}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StatsOverview;
