import { StatusColor } from './types';

export const calculateDuration = (entryDate: string): { days: number; hours: number; totalHours: number } => {
  const start = new Date(entryDate).getTime();
  const now = Date.now();
  const diffMs = now - start;

  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;

  return { days, hours, totalHours };
};

export const getStatusColor = (totalHours: number): StatusColor => {
  const HOURS_48 = 48;
  const HOURS_96 = 96;

  if (totalHours < HOURS_48) return StatusColor.GREEN;
  if (totalHours >= HOURS_48 && totalHours <= HOURS_96) return StatusColor.YELLOW;
  return StatusColor.RED;
};

export const formatDurationString = (days: number, hours: number): string => {
  if (days === 0 && hours === 0) return 'Recém chegado';
  const dayStr = days > 0 ? `${days}d` : '';
  const hourStr = hours > 0 ? `${hours}h` : '';
  return `${dayStr} ${hourStr}`.trim();
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};