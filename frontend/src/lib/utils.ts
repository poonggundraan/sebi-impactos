import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'badge-success',
    completed: 'badge-success',
    done: 'badge-success',
    in_progress: 'badge-info',
    review: 'badge-info',
    pending: 'badge-warning',
    todo: 'badge-warning',
    draft: 'badge-warning',
    overdue: 'badge-danger',
    failed: 'badge-danger',
    archived: 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 px-2.5 py-0.5 text-xs font-medium rounded-full',
    generating: 'badge-info',
    ready: 'badge-success',
  };
  return colors[status?.toLowerCase()] || 'badge-info';
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    critical: 'badge-danger',
    high: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 px-2.5 py-0.5 text-xs font-medium rounded-full',
    medium: 'badge-warning',
    low: 'badge-success',
  };
  return colors[priority?.toLowerCase()] || 'badge-info';
}

export function truncate(str: string, length: number): string {
  if (!str) return '';
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}
