import type {
  Appointment,
  ClientRecord,
  DayKey,
  DaySchedule,
  NoticeItem,
  ServiceItem,
} from '../types';

export const DEFAULT_START_HOUR = 8;
export const DEFAULT_END_HOUR = 18;

export const INITIAL_SCHEDULE: DaySchedule[] = [
  {
    key: 'seg',
    label: 'Segunda-feira',
    shortLabel: 'Seg',
    dateLabel: 'Hoje',
    isOpen: true,
    startHour: DEFAULT_START_HOUR,
    endHour: DEFAULT_END_HOUR,
  },
  {
    key: 'ter',
    label: 'Terça-feira',
    shortLabel: 'Ter',
    dateLabel: 'Amanhã',
    isOpen: true,
    startHour: DEFAULT_START_HOUR,
    endHour: DEFAULT_END_HOUR,
  },
  {
    key: 'qua',
    label: 'Quarta-feira',
    shortLabel: 'Qua',
    dateLabel: 'Quarta',
    isOpen: true,
    startHour: DEFAULT_START_HOUR,
    endHour: DEFAULT_END_HOUR,
  },
  {
    key: 'qui',
    label: 'Quinta-feira',
    shortLabel: 'Qui',
    dateLabel: 'Quinta',
    isOpen: true,
    startHour: DEFAULT_START_HOUR,
    endHour: DEFAULT_END_HOUR,
  },
  {
    key: 'sex',
    label: 'Sexta-feira',
    shortLabel: 'Sex',
    dateLabel: 'Sexta',
    isOpen: true,
    startHour: DEFAULT_START_HOUR,
    endHour: DEFAULT_END_HOUR,
  },
  {
    key: 'sab',
    label: 'Sábado',
    shortLabel: 'Sáb',
    dateLabel: 'Sábado',
    isOpen: true,
    startHour: DEFAULT_START_HOUR,
    endHour: DEFAULT_END_HOUR,
  },
  {
    key: 'dom',
    label: 'Domingo',
    shortLabel: 'Dom',
    dateLabel: 'Domingo',
    isOpen: false,
    startHour: 8,
    endHour: 12,
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'corte-degrade',
    name: 'Corte Degradê / Navalhado',
    description: 'Acabamento preciso na navalha, pezinho alinhado e finalização.',
    price: 35,
    durationMinutes: 60,
    popular: true,
  },
  {
    id: 'corte-social',
    name: 'Corte Social / Clássico',
    description: 'Corte na tesoura ou máquina com acabamento tradicional limpo.',
    price: 30,
    durationMinutes: 60,
  },
  {
    id: 'barba-completa',
    name: 'Barba Completa (Toalha Quente)',
    description: 'Alinhamento, navalha, toalha quente e pós-barba hidratante.',
    price: 25,
    durationMinutes: 60,
  },
  {
    id: 'combo-alfa',
    name: 'Combo Alfa (Corte + Barba)',
    description: 'Corte completo de sua escolha combinado com barba na navalha.',
    price: 55,
    durationMinutes: 60,
    popular: true,
  },
  {
    id: 'combo-completo',
    name: 'Combo Completo (Corte + Barba + Sobrancelha)',
    description: 'Visual completo com design de sobrancelha na navalha.',
    price: 65,
    durationMinutes: 60,
  },
];

export const INITIAL_NOTICE: NoticeItem = {
  id: 'notice-1',
  title: 'Aviso da Semana',
  message:
    'Atendimento normal de Seg a Sáb, das 08h às 18h. Chegue com 5 minutinhos de antecedência!',
  updatedAt: 'Atualizado hoje',
  active: true,
};

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    clientName: 'Lucas Mendes',
    clientPhone: '(11) 99214-8801',
    serviceId: 'combo-alfa',
    dayKey: 'seg',
    hour: 9,
    status: 'confirmado',
  },
  {
    id: 'apt-2',
    clientName: 'Rafael Costa',
    clientPhone: '(11) 98412-3310',
    serviceId: 'corte-degrade',
    dayKey: 'seg',
    hour: 11,
    status: 'confirmado',
  },
  {
    id: 'apt-3',
    clientName: 'Pedro Henrique',
    clientPhone: '(11) 99765-2044',
    serviceId: 'corte-social',
    dayKey: 'seg',
    hour: 14,
    status: 'confirmado',
  },
  {
    id: 'apt-4',
    clientName: 'Bruno Alves',
    clientPhone: '(11) 99102-7731',
    serviceId: 'combo-completo',
    dayKey: 'seg',
    hour: 16,
    status: 'confirmado',
  },
  {
    id: 'apt-5',
    clientName: 'Matheus Silva',
    clientPhone: '(11) 99388-5419',
    serviceId: 'corte-degrade',
    dayKey: 'ter',
    hour: 10,
    status: 'confirmado',
  },
  {
    id: 'apt-6',
    clientName: 'Gabriel Rocha',
    clientPhone: '(11) 98750-1182',
    serviceId: 'barba-completa',
    dayKey: 'ter',
    hour: 15,
    status: 'confirmado',
  },
];

export const INITIAL_CLIENTS: ClientRecord[] = [
  {
    id: 'cli-1',
    name: 'Lucas Mendes',
    phone: '(11) 99214-8801',
    visits: 12,
    favoriteService: 'Combo Alfa (Corte + Barba)',
    lastVisit: 'Há 15 dias',
  },
  {
    id: 'cli-2',
    name: 'Rafael Costa',
    phone: '(11) 98412-3310',
    visits: 8,
    favoriteService: 'Corte Degradê / Navalhado',
    lastVisit: 'Há 21 dias',
  },
  {
    id: 'cli-3',
    name: 'Pedro Henrique',
    phone: '(11) 99765-2044',
    visits: 6,
    favoriteService: 'Corte Social / Clássico',
    lastVisit: 'Há 1 mês',
  },
  {
    id: 'cli-4',
    name: 'Bruno Alves',
    phone: '(11) 99102-7731',
    visits: 15,
    favoriteService: 'Combo Completo',
    lastVisit: 'Há 12 dias',
  },
  {
    id: 'cli-5',
    name: 'Matheus Silva',
    phone: '(11) 99388-5419',
    visits: 4,
    favoriteService: 'Corte Degradê / Navalhado',
    lastVisit: 'Há 3 semanas',
  },
];

/** Generate all 1h start hours for a day (from startHour up to endHour - 1). */
export function getAllHoursForDay(day: DaySchedule): number[] {
  if (!day.isOpen || day.endHour <= day.startHour) {
    return [];
  }
  const hours: number[] = [];
  for (let h = day.startHour; h < day.endHour; h += 1) {
    hours.push(h);
  }
  return hours;
}

/** Return 1h start hours not currently occupied by any appointment on that day. */
export function getAvailableHoursForDay(
  day: DaySchedule,
  appointments: Appointment[]
): number[] {
  const occupied = new Set(
    appointments.filter((apt) => apt.dayKey === day.key).map((apt) => apt.hour)
  );
  return getAllHoursForDay(day).filter((h) => !occupied.has(h));
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function getServiceById(serviceId: string): ServiceItem | undefined {
  return SERVICES.find((s) => s.id === serviceId);
}

export function isCustomDaySchedule(day: DaySchedule): boolean {
  if (day.key === 'dom') {
    return day.isOpen;
  }
  return (
    !day.isOpen ||
    day.startHour !== DEFAULT_START_HOUR ||
    day.endHour !== DEFAULT_END_HOUR
  );
}

export function findFirstOpenDay(schedule: DaySchedule[]): DayKey {
  const open = schedule.find((d) => d.isOpen);
  return open ? open.key : 'seg';
}
