import { getStatusBgClass } from '../../utils/timeUtils';
import type { ScheduleStatus } from '../../types';

interface StatusBadgeProps {
  status: ScheduleStatus;
  size?: 'sm' | 'md';
}

const StatusBadge = ({ status, size = 'md' }: StatusBadgeProps) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`status-badge ${getStatusBgClass(status)} ${sizeClasses} inline-flex items-center gap-1`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${getStatusBgClass(status).includes('green') ? 'bg-status-green' : ''} ${getStatusBgClass(status).includes('orange') ? 'bg-status-orange' : ''} ${getStatusBgClass(status).includes('red') ? 'bg-status-red' : ''} ${getStatusBgClass(status).includes('blue') ? 'bg-status-blue' : ''}`}
      />
      {status}
    </span>
  );
};

export default StatusBadge;
