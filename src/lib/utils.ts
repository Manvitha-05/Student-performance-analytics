import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function getGradeFromPercentage(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
}

export function getGradeColor(grade: string): string {
  const colors: Record<string, string> = {
    'A+': 'text-emerald-500',
    'A': 'text-green-500',
    'B+': 'text-lime-500',
    'B': 'text-yellow-500',
    'C': 'text-orange-500',
    'D': 'text-red-400',
    'F': 'text-red-600',
  };
  return colors[grade] || 'text-gray-500';
}

export function getAttendanceColor(percentage: number): string {
  if (percentage >= 90) return 'text-emerald-500';
  if (percentage >= 75) return 'text-green-500';
  if (percentage >= 60) return 'text-yellow-500';
  return 'text-red-500';
}

export function getPerformanceLevel(percentage: number): 'excellent' | 'good' | 'average' | 'poor' {
  if (percentage >= 80) return 'excellent';
  if (percentage >= 60) return 'good';
  if (percentage >= 40) return 'average';
  return 'poor';
}
