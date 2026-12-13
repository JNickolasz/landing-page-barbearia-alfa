import { useEffect, useId, useMemo, useState } from 'react';
import {
  formatCurrency,
  formatHour,
  getAllHoursForDay,
  getAvailableHoursForDay,
  getServiceById,
  isCustomDaySchedule,
} from '../data/initialData';
import type {
  Appointment,
  DayKey,
  DaySchedule,
  NoticeItem,
  ServiceItem,
} from '../types';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  MegaphoneIcon,
  ScissorsIcon,
  StarIcon,
} from './Icons';

interface ClientAppViewProps {
  schedule: DaySchedule[];
  services: ServiceItem[];
  appointments: Appointment[];
  notice: NoticeItem;
  onBookAppointment: (input: {
    clientName: string;
    clientPhone: string;
    serviceId: string;
    dayKey: DayKey;
    hour: number;
  }) => Appointment;
  onSwitchToBarber: (dayKey: DayKey) => void;
}

type ClientStep = 'home' | 'booking' | 'success';

/** Format Brazilian phone digits progressively as (XX) XXXXX-XXXX or (XX) XXXX-XXXX. */
function formatPhoneBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function ClientAppView({
  schedule,
  services,
  appointments,
  notice,
  onBookAppointment,
  onSwitchToBarber,
}: ClientAppViewProps) {
  const nameInputId = useId();
  const phoneInputId = useId();

  const [step, setStep] = useState<ClientStep>('home');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id ?? 'corte-degrade'
  );
  const [selectedDayKey, setSelectedDayKey] = useState<DayKey>('seg');
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [clientName, setClientName] = useState('Carlos Eduardo');
  const [clientPhone, setClientPhone] = useState('(11) 99876-5432');
  const [lastBooked, setLastBooked] = useState<Appointment | null>(null);

  const selectedDay = useMemo(
    () => schedule.find((d) => d.key === selectedDayKey) ?? schedule[0],
    [schedule, selectedDayKey]
  );

  // Ensure selected day stays open if barber closes it while user is looking
  useEffect(() => {
    if (!selectedDay?.isOpen) {
      const firstOpen = schedule.find((d) => d.isOpen);
      if (firstOpen) {
        setSelectedDayKey(firstOpen.key);
      }
    }
  }, [schedule, selectedDay]);

  const allHoursForSelectedDay = useMemo(
    () => (selectedDay ? getAllHoursForDay(selectedDay) : []),
    [selectedDay]
  );

  const availableHoursForSelectedDay = useMemo(
    () => (selectedDay ? getAvailableHoursForDay(selectedDay, appointments) : []),
    [selectedDay, appointments]
  );

  // Keep selected hour valid when day or appointments change
  useEffect(() => {
    if (
      selectedHour === null ||
      !availableHoursForSelectedDay.includes(selectedHour)
    ) {
      setSelectedHour(availableHoursForSelectedDay[0] ?? null);
    }
  }, [availableHoursForSelectedDay, selectedHour]);

  const selectedService =
    getServiceById(selectedServiceId) ?? services[0];

  const customDays = useMemo(
    () => schedule.filter((d) => isCustomDaySchedule(d)),
    [schedule]
  );

  const demoBookings = useMemo(
    () => appointments.filter((apt) => apt.createdFromDemo && !apt.isBlockedSlot),
    [appointments]
  );

  function openBookingWithService(serviceId: string) {
    setSelectedServiceId(serviceId);
    const firstOpen = schedule.find((d) => d.isOpen);
    if (firstOpen && !selectedDay?.isOpen) {
      setSelectedDayKey(firstOpen.key);
    }
    setStep('booking');
  }

  function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDay || !selectedDay.isOpen || selectedHour === null) {
      return;
    }
    const cleanName = clientName.trim() || 'Cliente';
    const created = onBookAppointment({
      clientName: cleanName,
      clientPhone: clientPhone.trim() || '(11) 90000-0000',
      serviceId: selectedService.id,
      dayKey: selectedDay.key,
      hour: selectedHour,
    });
    setLastBooked(created);
    setStep('success');
  }

  if (step === 'booking') {
    const canSubmit =
      Boolean(selectedDay?.isOpen) &&
      selectedHour !== null &&
      clientName.trim().length > 0;

    return (
      <div className="phone-screen">
        <div className="app-topbar">
          <button
            type="button"
            className="app-back-btn"
            onClick={() => setStep('home')}
          >
            <ArrowLeftIcon width={16} height={16} />
            <span>Voltar</span>
          </button>
          <span className="app-topbar-title">Agendar Horário</span>
          <span className="app-topbar-spacer" aria-hidden="true" />
        </div>

        <form className="app-scroll-body booking-form" onSubmit={handleConfirmBooking}>
          <section className="app-block">
            <h3 className="app-section-label">1. Escolha o serviço</h3>
            <div className="booking-service-list">
              {services.map((service) => {
                const isSelected = service.id === selectedService.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    className={`booking-service-option ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedServiceId(service.id)}
                  >
                    <span className="booking-service-info">
                      <span className="booking-service-name">{service.name}</span>
                      <span className="booking-service-meta">1h • {formatCurrency(service.price)}</span>
                    </span>
                    <span className="booking-check-pill" aria-hidden="true">
                      {isSelected ? <CheckIcon width={14} height={14} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="app-block">
            <h3 className="app-section-label">2. Escolha o dia</h3>
            <div className="day-strip">
              {schedule.map((day) => {
                const isSelected = day.key === selectedDay?.key;
                const isReduced =
                  day.isOpen && (day.startHour !== 8 || day.endHour !== 18);
                return (
                  <button
                    key={day.key}
                    type="button"
                    disabled={!day.isOpen}
                    className={`day-chip ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDayKey(day.key)}
                  >
                    <span className="day-chip-short">{day.shortLabel}</span>
                    <span className="day-chip-sub">
                      {!day.isOpen ? 'Fechado' : isReduced ? 'Alt.' : day.dateLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="app-block">
            <div className="app-section-row">
              <h3 className="app-section-label">3. Horários (blocos de 1h)</h3>
              {selectedDay?.isOpen ? (
                <span className="app-mini-badge">
                  {availableHoursForSelectedDay.length} livre(s)
                </span>
              ) : null}
            </div>

            {!selectedDay?.isOpen || allHoursForSelectedDay.length === 0 ? (
              <p className="app-empty-note">
                A barbearia não abrirá neste dia. Selecione outro dia acima.
              </p>
            ) : (
              <div className="hour-grid">
                {allHoursForSelectedDay.map((hour) => {
                  const isAvailable = availableHoursForSelectedDay.includes(hour);
                  const isSelected = isAvailable && selectedHour === hour;
                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={!isAvailable}
                      aria-pressed={isSelected}
                      className={`hour-slot-btn ${isSelected ? 'is-selected' : ''} ${!isAvailable ? 'is-occupied' : ''}`}
                      onClick={() => setSelectedHour(hour)}
                    >
                      <span className="hour-slot-time">{formatHour(hour)}</span>
                      <span className="hour-slot-status">
                        {isSelected ? 'Escolhido' : isAvailable ? 'Livre' : 'Ocupado'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="app-block">
            <h3 className="app-section-label">4. Seus dados</h3>
            <div className="app-field">
              <label htmlFor={nameInputId}>Seu nome</label>
              <input
                id={nameInputId}
                type="text"
                required
                autoComplete="name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ex: Carlos Eduardo"
              />
            </div>
            <div className="app-field">
              <label htmlFor={phoneInputId}>WhatsApp (opcional)</label>
              <input
                id={phoneInputId}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={15}
                value={clientPhone}
                onChange={(e) => setClientPhone(formatPhoneBR(e.target.value))}
                placeholder="(11) 99999-9999"
              />
            </div>
          </section>

          <div className="booking-summary-card">
            <div>
              <p className="booking-summary-line">
                {selectedService.name} •{' '}
                {selectedDay ? selectedDay.shortLabel : ''} às{' '}
                {selectedHour !== null ? formatHour(selectedHour) : '--:--'}
              </p>
              <p className="booking-summary-price">
                Total: {formatCurrency(selectedService.price)}
              </p>
            </div>
            <button
              type="submit"
              disabled={!canSubmit}
              className="app-primary-btn"
            >
              <CheckIcon width={17} height={17} />
              <span>Confirmar Agendamento</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (step === 'success' && lastBooked) {
    const bookedDay = schedule.find((d) => d.key === lastBooked.dayKey);
    const bookedService = getServiceById(lastBooked.serviceId);

    return (
      <div className="phone-screen">
        <div className="app-topbar">
          <button
            type="button"
            className="app-back-btn"
            onClick={() => setStep('home')}
          >
            <ArrowLeftIcon width={16} height={16} />
            <span>Início</span>
          </button>
          <span className="app-topbar-title">Confirmação</span>
          <span className="app-topbar-spacer" aria-hidden="true" />
        </div>

        <div className="app-scroll-body success-view">
          <div className="success-badge-ring" aria-hidden="true">
            <CheckIcon width={28} height={28} />
          </div>
          <h3 className="success-title">Horário Confirmado!</h3>
          <p className="success-subtitle">
            Tudo certo, <strong>{lastBooked.clientName}</strong>. Seu horário já está
            reservado na agenda da Barbearia Alfa.
          </p>

          <dl className="receipt-card">
            <div className="receipt-row">
              <dt>Serviço</dt>
              <dd>{bookedService?.name ?? 'Atendimento'}</dd>
            </div>
            <div className="receipt-row">
              <dt>Dia</dt>
              <dd>{bookedDay?.label ?? lastBooked.dayKey}</dd>
            </div>
            <div className="receipt-row">
              <dt>Horário</dt>
              <dd>
                {formatHour(lastBooked.hour)} às {formatHour(lastBooked.hour + 1)} (1h)
              </dd>
            </div>
            <div className="receipt-row">
              <dt>Valor</dt>
              <dd className="receipt-price">
                {formatCurrency(bookedService?.price ?? 0)}
              </dd>
            </div>
          </dl>

          <div className="sync-callout">
            <p>
              <strong>Teste em tempo real:</strong> Esse agendamento já apareceu no
              Dashboard do barbeiro.
            </p>
            <button
              type="button"
              className="app-primary-btn"
              onClick={() => onSwitchToBarber(lastBooked.dayKey)}
            >
              <span>Ver na Visão do Barbeiro</span>
              <ArrowRightIcon width={16} height={16} />
            </button>
          </div>

          <button
            type="button"
            className="app-secondary-btn"
            onClick={() => setStep('booking')}
          >
            Fazer outro agendamento
          </button>
        </div>
      </div>
    );
  }

  // Default: 'home'
  return (
    <div className="phone-screen">
      <header className="client-app-header">
        <div className="client-brand-row">
          <img
            src="/logo-alfa.jpg"
            alt="Barbearia Alfa"
            className="client-brand-logo"
          />
          <div>
            <h3 className="client-brand-name">Barbearia Alfa</h3>
            <div className="client-stars" aria-label="Avaliação 5 estrelas">
              <StarIcon width={12} height={12} />
              <StarIcon width={12} height={12} />
              <StarIcon width={12} height={12} />
              <StarIcon width={12} height={12} />
              <StarIcon width={12} height={12} />
              <span>Atendimento exclusivo</span>
            </div>
          </div>
        </div>
        <div className="client-hours-pill">
          <ClockIcon width={14} height={14} />
          <span>Seg a Sáb • 08:00h às 18:00h</span>
        </div>
      </header>

      <div className="app-scroll-body">
        {notice.active ? (
          <section className="notice-banner" aria-label="Quadro de avisos">
            <div className="notice-banner-head">
              <MegaphoneIcon width={16} height={16} />
              <strong>{notice.title}</strong>
              <span className="notice-time">{notice.updatedAt}</span>
            </div>
            <p className="notice-message">{notice.message}</p>
          </section>
        ) : null}

        <section className="schedule-overview-card">
          <div className="schedule-overview-head">
            <CalendarIcon width={16} height={16} />
            <span>Dias e horários de funcionamento</span>
          </div>
          <p className="schedule-overview-default">
            Padrão: <strong>Segunda a Sábado</strong> das{' '}
            <strong>08:00h às 18:00h</strong> (blocos de 1h).
          </p>
          {customDays.length > 0 ? (
            <ul className="schedule-exceptions-list" role="list">
              {customDays.map((day) => (
                <li key={day.key} className="schedule-exception-item">
                  <strong>{day.shortLabel}:</strong>{' '}
                  {day.isOpen
                    ? `Horário especial (${formatHour(day.startHour)} às ${formatHour(day.endHour)})`
                    : 'Fechado nesta semana'}
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {demoBookings.length > 0 ? (
          <section className="app-block">
            <h4 className="app-section-label">Seus horários marcados</h4>
            <ul className="demo-bookings-list" role="list">
              {demoBookings.map((apt) => {
                const day = schedule.find((d) => d.key === apt.dayKey);
                const svc = getServiceById(apt.serviceId);
                return (
                  <li key={apt.id} className="demo-booking-pill">
                    <div>
                      <strong>{svc?.name ?? 'Corte'}</strong>
                      <span>
                        {day?.shortLabel} às {formatHour(apt.hour)} • {apt.clientName}
                      </span>
                    </div>
                    <span className="status-tag status-confirmed">Confirmado</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section className="app-block">
          <div className="app-section-row">
            <h4 className="app-section-label">Serviços e valores</h4>
            <span className="app-mini-badge">Valores médios</span>
          </div>

          <ul className="services-list" role="list">
            {services.map((service) => (
              <li key={service.id} className="service-card">
                <div className="service-card-main">
                  <div className="service-card-title-row">
                    <h5>{service.name}</h5>
                    {service.popular ? (
                      <span className="popular-tag">Mais pedido</span>
                    ) : null}
                  </div>
                  <p className="service-card-desc">{service.description}</p>
                  <div className="service-card-meta">
                    <span className="service-price">
                      {formatCurrency(service.price)}
                    </span>
                    <span className="service-duration">
                      <ClockIcon width={12} height={12} /> 1h
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="service-book-btn"
                  onClick={() => openBookingWithService(service.id)}
                >
                  Agendar
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="app-bottom-cta">
        <button
          type="button"
          className="app-primary-btn"
          onClick={() => openBookingWithService(services[0]?.id ?? 'corte-degrade')}
        >
          <ScissorsIcon width={17} height={17} />
          <span>Agendar Horário</span>
        </button>
      </div>
    </div>
  );
}
