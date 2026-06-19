export const formatTime = (time: string): string => {
  return time;
};

export const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const minutesToTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

export const calculateDuration = (start: string, end: string): number => {
  return timeToMinutes(end) - timeToMinutes(start);
};

export const isTimeOverlap = (
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean => {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);
  return s1 < e2 && s2 < e1;
};

export const getCurrentTime = (): string => {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekDays[date.getDay()]}`;
};

export const isWeekend = (dateStr: string): boolean => {
  const date = new Date(dateStr);
  const day = date.getDay();
  return day === 0 || day === 6;
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case '可开':
    case '已成车':
      return 'status-green';
    case '差一人':
      return 'status-orange';
    case '人数够但性别卡住':
    case 'DM不足':
      return 'status-red';
    case '已结束':
      return 'text-muted';
    default:
      return 'status-blue';
  }
};

export const getStatusBgClass = (status: string): string => {
  switch (status) {
    case '可开':
    case '已成车':
      return 'bg-status-green/20 border-status-green/40 text-status-green';
    case '差一人':
      return 'bg-status-orange/20 border-status-orange/40 text-status-orange';
    case '人数够但性别卡住':
    case 'DM不足':
      return 'bg-status-red/20 border-status-red/40 text-status-red';
    default:
      return 'bg-status-blue/20 border-status-blue/40 text-status-blue';
  }
};
