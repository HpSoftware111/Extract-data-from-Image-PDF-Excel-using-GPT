import { Period } from '../..//types';
import { startOfMonth, startOfWeek, subDays, subMonths } from 'date-fns';

export const getDueDate = (period: Period) => {
  const today = new Date()
  switch (period) {
    case 'today':
      return today
    case 'yesterday':
      return subDays(today, 1)
    case 'week':
      return startOfWeek(today)
    case 'month':
      return startOfMonth(today)
    case '6month':
      return subMonths(today, 6)
    default:
      return ''
  }
}

const extractDateOnly = (dateTimeString: string) => {
  const date = new Date(dateTimeString);
  return date.toLocaleDateString(); 
};

export const convertToLocalTime = (utcDateString: string) => {
  const date = new Date(utcDateString + " UTC");
  const locatDate = date.toLocaleString();

  return extractDateOnly(locatDate);
};
