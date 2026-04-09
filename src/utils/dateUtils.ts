import {format, isToday, isYesterday} from 'date-fns';
import {es} from 'date-fns/locale';
import i18n from '../i18n';

export function formatNoteDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (isToday(date)) return i18n.t('date.today');
  if (isYesterday(date)) return i18n.t('date.yesterday');
  if (Date.now() - timestamp < 7 * 24 * 60 * 60 * 1000) {
    return format(date, 'd MMM', {locale: es});
  }
  return format(date, 'dd/MM/yyyy');
}

export function formatFullDate(timestamp: number): string {
  return format(new Date(timestamp), "dd/MM/yyyy · HH:mm");
}
