import { Calendar, Clock, Users, Lightbulb, FileText, Settings } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { formatDate } from '../../utils/timeUtils';
import useGameStore from '../../store/useGameStore';

const Sidebar = () => {
  const location = useLocation();
  const { currentDate, schedules, dailySettings } = useGameStore();

  const navItems = [
    { path: '/', label: '组局看板', icon: Calendar },
    { path: '/suggestions', label: '补位建议', icon: Lightbulb },
    { path: '/records', label: '开局记录', icon: FileText },
  ];

  const activeSchedules = schedules.filter(
    (s) => s.status !== '已结束'
  ).length;
  const needAttention = schedules.filter(
    (s) => s.status === '差一人' || s.status === '人数够但性别卡住' || s.status === 'DM不足'
  ).length;

  return (
    <div className="h-full w-64 bg-card-bg/50 border-r border-border-color flex flex-col">
      <div className="p-6 border-b border-border-color">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-text-primary">
              组局看板
            </h1>
            <p className="text-xs text-text-muted">欢乐机制本优化版</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-border-color">
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <Calendar className="w-4 h-4 text-neon-cyan" />
          <span>{formatDate(currentDate)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-secondary mt-1">
          <Clock className="w-4 h-4 text-neon-purple" />
          <span>营业中 · {dailySettings.businessStart} - {dailySettings.businessEnd}</span>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-border-color">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-2 rounded-lg bg-card-hover/50">
            <p className="text-2xl font-display font-bold text-neon-cyan">
              {activeSchedules}
            </p>
            <p className="text-xs text-text-muted">今日场次</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-card-hover/50">
            <p className="text-2xl font-display font-bold text-status-orange">
              {needAttention}
            </p>
            <p className="text-xs text-text-muted">需关注</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-neon-cyan' : ''}`} />
              <span className="font-medium">{item.label}</span>
              {item.path === '/suggestions' && needAttention > 0 && (
                <span className="ml-auto w-5 h-5 rounded-full bg-status-red text-white text-xs flex items-center justify-center">
                  {needAttention}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border-color">
        <button className="nav-item w-full">
          <Settings className="w-5 h-5" />
          <span className="font-medium">系统设置</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
