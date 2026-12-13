export type DayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';

export interface DaySchedule {
  key: DayKey;
  label: string;
  shortLabel: string;
  dateLabel: string;
  isOpen: boolean;
  startHour: number;
  endHour: number;
  note?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: 60;
  popular?: boolean;
}

export interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceId: string;
  dayKey: DayKey;
  hour: number;
  status: 'confirmado' | 'concluido';
  createdFromDemo?: boolean;
  isBlockedSlot?: boolean;
}

export interface NoticeItem {
  id: string;
  title: string;
  message: string;
  updatedAt: string;
  active: boolean;
}

export interface ClientRecord {
  id: string;
  name: string;
  phone: string;
  visits: number;
  favoriteService: string;
  lastVisit: string;
  isNewDemo?: boolean;
}

export type PerspectiveMode = 'cliente' | 'barbeiro';
