import { useEffect, useId, useMemo, useRef, useState } from 'react';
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
  ClientRecord,
  DayKey,
  DaySchedule,
  NoticeItem,
  ServiceItem,
} from '../types';
import {
  CalendarIcon,
  CheckIcon,
  MegaphoneIcon,
  PlusIcon,
  RotateCcwIcon,
  SlidersIcon,
  TrashIcon,
  UsersIcon,
  XIcon,
} from './Icons';

interface BarberAppViewProps {
  schedule: DaySchedule[];
  services: ServiceItem[];
  appointments: Appointment[];
  notice: NoticeItem;
  clients: ClientRecord[];
  activeDayKey: DayKey;
  onChangeActiveDayKey: (dayKey: DayKey) => void;
  onUpdateNotice: (next: Partial<NoticeItem>) => void;
  onUpdateDaySchedule: (dayKey: DayKey, patch: Partial<DaySchedule>) => void;
  onResetSchedule: () => void;
  onToggleAppointmentDone: (appointmentId: string) => void;
  onCancelAppointment: (appointmentId: string) => void;
  onCreateManualSlot: (input: {
    clientName: string;
    serviceId: string;
    dayKey: DayKey;
    hour: number;
    isBlockedSlot?: boolean;
  }) => void;
}

type BarberTab = 'agenda' | 'avisos' | 'expediente' | 'clientes';

const BARBER_TABS: { id: BarberTab; label: string }[] = [
  { id: 'agenda', label: 'Agenda' },
  { id: 'avisos', label: 'Avisos' },
  { id: 'expediente', label: 'Expediente' },
  { id: 'clientes', label: 'Clientes' },
];

const START_HOUR_OPTIONS = [6, 7, 8, 9, 10, 11, 12, 13, 14];
const END_HOUR_OPTIONS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

export function BarberAppView({
  schedule,
  services,
  appointments,
  notice,
  clients,
  activeDayKey,
  onChangeActiveDayKey,
  onUpdateNotice,
  onUpdateDaySchedule,
  onResetSchedule,
  onToggleAppointmentDone,
  onCancelAppointment,
  onCreateManualSlot,
}: BarberAppViewProps) {
  const noticeTitleId = useId();
  const noticeBodyId = useId();
  const searchClientsId = useId();
  const cancelDialogTitleId = useId();
  const manualDialogTitleId = useId();
  const manualNameId = useId();
  const manualServiceId = useId();

  const [activeTab, setActiveTab] = useState<BarberTab>('agenda');
  const [noticeTitleDraft, setNoticeTitleDraft] = useState(notice.title);
  const [noticeMsgDraft, setNoticeMsgDraft] = useState(notice.message);
  const [noticeFeedback, setNoticeFeedback] = useState('');
  const [clientQuery, setClientQuery] = useState('');

  // Native <dialog> state for cancelling/releasing an appointment
  const cancelDialogRef = useRef<HTMLDialogElement>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  // Native <dialog> state for quick manual slot / block
  const manualDialogRef = useRef<HTMLDialogElement>(null);
  const [manualHour, setManualHour] = useState<number | null>(null);
  const [manualClientName, setManualClientName] = useState('');
  const [manualService, setManualService] = useState(
    services[0]?.id ?? 'corte-degrade'
  );
  const [manualIsBlock, setManualIsBlock] = useState(false);

  const tabButtonRefs = useRef<Record<BarberTab, HTMLButtonElement | null>>({
    agenda: null,
    avisos: null,
    expediente: null,
    clientes: null,
  });

  useEffect(() => {
    setNoticeTitleDraft(notice.title);
    setNoticeMsgDraft(notice.message);
  }, [notice.title, notice.message]);

  useEffect(() => {
    const dialog = cancelDialogRef.current;
    if (!dialog) return;
    if (cancelTarget && !dialog.open) {
      dialog.showModal();
    } else if (!cancelTarget && dialog.open) {
      dialog.close();
    }
  }, [cancelTarget]);

  useEffect(() => {
    const dialog = manualDialogRef.current;
    if (!dialog) return;
    if (manualHour !== null && !dialog.open) {
      dialog.showModal();
    } else if (manualHour === null && dialog.open) {
      dialog.close();
    }
  }, [manualHour]);

  const activeDay = useMemo(
    () => schedule.find((d) => d.key === activeDayKey) ?? schedule[0],
    [schedule, activeDayKey]
  );

  const dayHours = useMemo(
    () => (activeDay ? getAllHoursForDay(activeDay) : []),
    [activeDay]
  );

  const dayAppointments = useMemo(
    () =>
      appointments
        .filter((apt) => apt.dayKey === activeDayKey)
        .sort((a, b) => a.hour - b.hour),
    [appointments, activeDayKey]
  );

  const availableHoursCount = useMemo(
    () =>
      activeDay ? getAvailableHoursForDay(activeDay, appointments).length : 0,
    [activeDay, appointments]
  );

  const estimatedRevenue = useMemo(
    () =>
      dayAppointments.reduce((sum, apt) => {
        if (apt.isBlockedSlot) return sum;
        const svc = getServiceById(apt.serviceId);
        return sum + (svc?.price ?? 0);
      }, 0),
    [dayAppointments]
  );

  const bookedCount = useMemo(
    () => dayAppointments.filter((a) => !a.isBlockedSlot).length,
    [dayAppointments]
  );

  const filteredClients = useMemo(() => {
    const q = clientQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.favoriteService.toLowerCase().includes(q) ||
        c.phone.includes(q)
    );
  }, [clients, clientQuery]);

  function handleTabKeyDown(e: React.KeyboardEvent, index: number) {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % BARBER_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + BARBER_TABS.length) % BARBER_TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = BARBER_TABS.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      const targetTab = BARBER_TABS[nextIndex].id;
      setActiveTab(targetTab);
      tabButtonRefs.current[targetTab]?.focus();
    }
  }

  function handleSaveNotice(e: React.FormEvent) {
    e.preventDefault();
    onUpdateNotice({
      title: noticeTitleDraft.trim() || 'Aviso da Barbearia',
      message:
        noticeMsgDraft.trim() ||
        'Consulte nossos horários atualizados antes de agendar.',
      updatedAt: 'Atualizado agora',
      active: true,
    });
    setNoticeFeedback('Aviso publicado no painel dos clientes!');
    window.setTimeout(() => setNoticeFeedback(''), 3000);
  }

  function applyQuickNotice(title: string, message: string) {
    setNoticeTitleDraft(title);
    setNoticeMsgDraft(message);
    onUpdateNotice({
      title,
      message,
      updatedAt: 'Atualizado agora',
      active: true,
    });
    setNoticeFeedback('Modelo publicado na hora para os clientes!');
    window.setTimeout(() => setNoticeFeedback(''), 3000);
  }

  function openManualSlotModal(hour: number) {
    setManualClientName('');
    setManualService(services[0]?.id ?? 'corte-degrade');
    setManualIsBlock(false);
    setManualHour(hour);
  }

  function handleConfirmManualSlot(e: React.FormEvent) {
    e.preventDefault();
    if (manualHour === null) return;
    onCreateManualSlot({
      clientName: manualIsBlock
        ? 'Horário bloqueado'
        : manualClientName.trim() || 'Encaixe presencial',
      serviceId: manualService,
      dayKey: activeDayKey,
      hour: manualHour,
      isBlockedSlot: manualIsBlock,
    });
    setManualHour(null);
  }

  function renderTabIcon(tab: BarberTab) {
    switch (tab) {
      case 'agenda':
        return <CalendarIcon width={15} height={15} />;
      case 'avisos':
        return <MegaphoneIcon width={15} height={15} />;
      case 'expediente':
        return <SlidersIcon width={15} height={15} />;
      case 'clientes':
        return <UsersIcon width={15} height={15} />;
    }
  }

  return (
    <div className="phone-screen">
      <header className="barber-app-header">
        <div className="barber-header-top">
          <div>
            <span className="barber-role-badge">Painel do Barbeiro</span>
            <h3 className="barber-header-title">Barbearia Alfa</h3>
          </div>
          <span className="barber-live-pill">Sincronizado</span>
        </div>

        <div
          className="barber-tablist"
          role="tablist"
          aria-label="Seções do painel do barbeiro"
        >
          {BARBER_TABS.map((tab, index) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`barber-tab-${tab.id}`}
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                className="barber-tab-btn"
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                {renderTabIcon(tab.id)}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="app-scroll-body">
        {/* TAB 1: AGENDA */}
        <div
          role="tabpanel"
          aria-labelledby="barber-tab-agenda"
          hidden={activeTab !== 'agenda'}
        >
          {activeTab === 'agenda' ? (
            <div className="barber-panel-content">
              <div className="day-strip">
                {schedule.map((day) => {
                  const isSelected = day.key === activeDayKey;
                  const countForDay = appointments.filter(
                    (a) => a.dayKey === day.key && !a.isBlockedSlot
                  ).length;
                  return (
                    <button
                      key={day.key}
                      type="button"
                      className={`day-chip ${isSelected ? 'is-selected' : ''} ${!day.isOpen ? 'is-closed-day' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => onChangeActiveDayKey(day.key)}
                    >
                      <span className="day-chip-short">{day.shortLabel}</span>
                      <span className="day-chip-sub">
                        {!day.isOpen ? 'Fechado' : `${countForDay} agend.`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="barber-kpi-grid">
                <div className="barber-kpi-card">
                  <span className="barber-kpi-label">Agendados</span>
                  <strong className="barber-kpi-value">{bookedCount}</strong>
                </div>
                <div className="barber-kpi-card">
                  <span className="barber-kpi-label">Livres (1h)</span>
                  <strong className="barber-kpi-value">
                    {availableHoursCount}
                  </strong>
                </div>
                <div className="barber-kpi-card">
                  <span className="barber-kpi-label">Previsão</span>
                  <strong className="barber-kpi-value barber-kpi-gold">
                    {formatCurrency(estimatedRevenue)}
                  </strong>
                </div>
              </div>

              {!activeDay.isOpen ? (
                <div className="barber-closed-box">
                  <p>
                    <strong>{activeDay.label}</strong> está marcada como{' '}
                    <strong>Fechada</strong>. Os clientes não conseguem agendar neste
                    dia.
                  </p>
                  <button
                    type="button"
                    className="app-secondary-btn"
                    onClick={() =>
                      onUpdateDaySchedule(activeDay.key, { isOpen: true })
                    }
                  >
                    Abrir agenda deste dia
                  </button>
                </div>
              ) : (
                <div className="agenda-timeline-wrap">
                  <div className="app-section-row">
                    <h4 className="app-section-label">
                      Agenda • {activeDay.label} ({formatHour(activeDay.startHour)} às{' '}
                      {formatHour(activeDay.endHour)})
                    </h4>
                  </div>

                  <ul className="agenda-list" role="list">
                    {dayHours.map((hour) => {
                      const apt = dayAppointments.find((a) => a.hour === hour);

                      if (!apt) {
                        return (
                          <li key={hour} className="agenda-slot agenda-slot-free">
                            <span className="agenda-hour">{formatHour(hour)}</span>
                            <span className="agenda-free-label">Horário livre</span>
                            <button
                              type="button"
                              className="agenda-add-btn"
                              onClick={() => openManualSlotModal(hour)}
                            >
                              <PlusIcon width={13} height={13} />
                              <span>Encaixar</span>
                            </button>
                          </li>
                        );
                      }

                      const svc = getServiceById(apt.serviceId);
                      const isDone = apt.status === 'concluido';

                      return (
                        <li
                          key={hour}
                          className={`agenda-slot agenda-slot-booked ${apt.createdFromDemo ? 'is-new-demo' : ''} ${isDone ? 'is-done' : ''}`}
                        >
                          <div className="agenda-booked-head">
                            <div className="agenda-booked-main">
                              <span className="agenda-hour">{formatHour(hour)}</span>
                              <div>
                                <div className="agenda-client-row">
                                  <strong>{apt.clientName}</strong>
                                  {apt.createdFromDemo ? (
                                    <span className="new-demo-badge">
                                      Novo • App
                                    </span>
                                  ) : null}
                                  {apt.isBlockedSlot ? (
                                    <span className="blocked-badge">Bloqueio</span>
                                  ) : null}
                                </div>
                                <p className="agenda-service-sub">
                                  {apt.isBlockedSlot
                                    ? 'Horário reservado manualmente pelo barbeiro'
                                    : `${svc?.name ?? 'Atendimento'} • ${formatCurrency(svc?.price ?? 0)}`}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="agenda-actions-row">
                            {!apt.isBlockedSlot ? (
                              <button
                                type="button"
                                className={`agenda-action-btn ${isDone ? 'is-active-done' : ''}`}
                                aria-pressed={isDone}
                                onClick={() => onToggleAppointmentDone(apt.id)}
                              >
                                <CheckIcon width={13} height={13} />
                                <span>{isDone ? 'Concluído' : 'Concluir'}</span>
                              </button>
                            ) : null}
                            <button
                              type="button"
                              className="agenda-action-btn agenda-action-danger"
                              aria-label={`Liberar horário das ${formatHour(hour)} (${apt.clientName})`}
                              onClick={() => setCancelTarget(apt)}
                            >
                              <TrashIcon width={13} height={13} />
                              <span>Liberar</span>
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* TAB 2: QUADRO DE AVISOS */}
        <div
          role="tabpanel"
          aria-labelledby="barber-tab-avisos"
          hidden={activeTab !== 'avisos'}
        >
          {activeTab === 'avisos' ? (
            <div className="barber-panel-content">
              <div className="notice-toggle-card">
                <div>
                  <strong>Exibir quadro de avisos</strong>
                  <p>Mostra o recado no topo do painel dos clientes.</p>
                </div>
                <button
                  type="button"
                  className={`toggle-pill-btn ${notice.active ? 'is-on' : ''}`}
                  aria-pressed={notice.active}
                  onClick={() => onUpdateNotice({ active: !notice.active })}
                >
                  {notice.active ? 'Visível' : 'Oculto'}
                </button>
              </div>

              <form className="barber-form-card" onSubmit={handleSaveNotice}>
                <div className="app-field">
                  <label htmlFor={noticeTitleId}>Título do aviso</label>
                  <input
                    id={noticeTitleId}
                    type="text"
                    value={noticeTitleDraft}
                    onChange={(e) => setNoticeTitleDraft(e.target.value)}
                    placeholder="Ex: Horário especial de feriado"
                  />
                </div>
                <div className="app-field">
                  <label htmlFor={noticeBodyId}>Mensagem para os clientes</label>
                  <textarea
                    id={noticeBodyId}
                    rows={3}
                    value={noticeMsgDraft}
                    onChange={(e) => setNoticeMsgDraft(e.target.value)}
                    placeholder="Escreva o recado que aparecerá no app..."
                  />
                </div>

                <button type="submit" className="app-primary-btn">
                  <MegaphoneIcon width={16} height={16} />
                  <span>Publicar no Painel dos Clientes</span>
                </button>

                <p className="live-feedback" aria-live="polite">
                  {noticeFeedback}
                </p>
              </form>

              <div className="app-block">
                <h4 className="app-section-label">Modelos rápidos (1 clique)</h4>
                <div className="quick-templates">
                  <button
                    type="button"
                    className="template-chip"
                    onClick={() =>
                      applyQuickNotice(
                        'Sábado com horário reduzido',
                        'Neste sábado atenderemos somente até às 14:00h. Garanta seu horário antes!'
                      )
                    }
                  >
                    Sábado até 14h
                  </button>
                  <button
                    type="button"
                    className="template-chip"
                    onClick={() =>
                      applyQuickNotice(
                        'Aviso de Feriado',
                        'Não abriremos nesta quarta-feira por conta do feriado. Voltamos quinta às 08h!'
                      )
                    }
                  >
                    Fechado no feriado
                  </button>
                  <button
                    type="button"
                    className="template-chip"
                    onClick={() =>
                      applyQuickNotice(
                        'Combo Alfa da Semana',
                        'Corte + Barba por R$ 55 com toalha quente inclusa. Reserve seu horário pelo app!'
                      )
                    }
                  >
                    Destaque Combo Alfa
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* TAB 3: EXPEDIENTE */}
        <div
          role="tabpanel"
          aria-labelledby="barber-tab-expediente"
          hidden={activeTab !== 'expediente'}
        >
          {activeTab === 'expediente' ? (
            <div className="barber-panel-content">
              <div className="expediente-header-card">
                <div>
                  <strong>Padrão: Seg a Sáb • 08:00h às 18:00h</strong>
                  <p>
                    Feche um dia específico ou reduza o expediente. O cliente vê na
                    hora.
                  </p>
                </div>
                <button
                  type="button"
                  className="reset-inline-btn"
                  onClick={onResetSchedule}
                >
                  <RotateCcwIcon width={14} height={14} />
                  <span>Restaurar</span>
                </button>
              </div>

              <ul className="expediente-list" role="list">
                {schedule.map((day) => {
                  const modified = isCustomDaySchedule(day);
                  const startId = `start-${day.key}`;
                  const endId = `end-${day.key}`;

                  return (
                    <li
                      key={day.key}
                      className={`expediente-item ${modified ? 'is-modified' : ''}`}
                    >
                      <div className="expediente-item-top">
                        <div>
                          <strong>{day.label}</strong>
                          {modified ? (
                            <span className="modified-tag">
                              {day.isOpen ? 'Horário alterado' : 'Fechado'}
                            </span>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          className={`toggle-pill-btn ${day.isOpen ? 'is-on' : ''}`}
                          aria-pressed={day.isOpen}
                          aria-label={`${day.label}: ${day.isOpen ? 'Aberto' : 'Fechado'}`}
                          onClick={() =>
                            onUpdateDaySchedule(day.key, { isOpen: !day.isOpen })
                          }
                        >
                          {day.isOpen ? 'Aberto' : 'Fechado'}
                        </button>
                      </div>

                      {day.isOpen ? (
                        <div className="expediente-hours-row">
                          <div className="expediente-select-group">
                            <label htmlFor={startId}>Abre</label>
                            <select
                              id={startId}
                              value={day.startHour}
                              onChange={(e) => {
                                const nextStart = Number(e.target.value);
                                const nextEnd =
                                  nextStart >= day.endHour
                                    ? nextStart + 1
                                    : day.endHour;
                                onUpdateDaySchedule(day.key, {
                                  startHour: nextStart,
                                  endHour: nextEnd,
                                });
                              }}
                            >
                              {START_HOUR_OPTIONS.map((h) => (
                                <option key={h} value={h}>
                                  {formatHour(h)}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="expediente-select-group">
                            <label htmlFor={endId}>Fecha</label>
                            <select
                              id={endId}
                              value={day.endHour}
                              onChange={(e) => {
                                const nextEnd = Number(e.target.value);
                                onUpdateDaySchedule(day.key, {
                                  endHour: Math.max(nextEnd, day.startHour + 1),
                                });
                              }}
                            >
                              {END_HOUR_OPTIONS.filter(
                                (h) => h > day.startHour
                              ).map((h) => (
                                <option key={h} value={h}>
                                  {formatHour(h)}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>

        {/* TAB 4: CLIENTES */}
        <div
          role="tabpanel"
          aria-labelledby="barber-tab-clientes"
          hidden={activeTab !== 'clientes'}
        >
          {activeTab === 'clientes' ? (
            <div className="barber-panel-content">
              <div className="barber-kpi-grid barber-kpi-grid-2">
                <div className="barber-kpi-card">
                  <span className="barber-kpi-label">Base de clientes</span>
                  <strong className="barber-kpi-value">{clients.length}</strong>
                </div>
                <div className="barber-kpi-card">
                  <span className="barber-kpi-label">Corte destaque</span>
                  <strong className="barber-kpi-value barber-kpi-small">
                    Degradê / Combo
                  </strong>
                </div>
              </div>

              <div className="app-field">
                <label htmlFor={searchClientsId}>Buscar cliente</label>
                <input
                  id={searchClientsId}
                  type="search"
                  value={clientQuery}
                  onChange={(e) => setClientQuery(e.target.value)}
                  placeholder="Nome, corte ou telefone..."
                />
              </div>

              <ul className="clients-list" role="list">
                {filteredClients.map((client) => (
                  <li key={client.id} className="client-record-card">
                    <div className="client-record-top">
                      <div>
                        <strong>{client.name}</strong>
                        {client.isNewDemo ? (
                          <span className="new-demo-badge">Novo</span>
                        ) : null}
                      </div>
                      <span className="visits-pill">
                        {client.visits}{' '}
                        {client.visits === 1 ? 'visita' : 'visitas'}
                      </span>
                    </div>
                    <p className="client-record-meta">
                      Preferência: {client.favoriteService}
                    </p>
                    <p className="client-record-sub">
                      {client.phone} • {client.lastVisit}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      {/* Native <dialog> 1: Cancel / release appointment confirmation */}
      <dialog
        ref={cancelDialogRef}
        className="native-modal"
        aria-labelledby={cancelDialogTitleId}
        onCancel={(e) => {
          e.preventDefault();
          setCancelTarget(null);
        }}
      >
        <div className="native-modal-card">
          <div className="native-modal-head">
            <h1 id={cancelDialogTitleId}>Liberar este horário?</h1>
            <button
              type="button"
              className="modal-close-icon-btn"
              aria-label="Fechar diálogo"
              onClick={() => setCancelTarget(null)}
            >
              <XIcon width={18} height={18} />
            </button>
          </div>
          {cancelTarget ? (
            <p className="native-modal-desc">
              O horário das <strong>{formatHour(cancelTarget.hour)}</strong> (
              {cancelTarget.clientName}) voltará a ficar disponível na tela dos
              clientes.
            </p>
          ) : null}
          <div className="native-modal-actions">
            <button
              type="button"
              className="app-secondary-btn"
              autoFocus
              onClick={() => setCancelTarget(null)}
            >
              Manter
            </button>
            <button
              type="button"
              className="app-danger-btn"
              onClick={() => {
                if (cancelTarget) {
                  onCancelAppointment(cancelTarget.id);
                }
                setCancelTarget(null);
              }}
            >
              Liberar horário
            </button>
          </div>
        </div>
      </dialog>

      {/* Native <dialog> 2: Quick manual slot or block */}
      <dialog
        ref={manualDialogRef}
        className="native-modal"
        aria-labelledby={manualDialogTitleId}
        onCancel={(e) => {
          e.preventDefault();
          setManualHour(null);
        }}
      >
        <form className="native-modal-card" onSubmit={handleConfirmManualSlot}>
          <div className="native-modal-head">
            <h1 id={manualDialogTitleId}>
              Horário das {manualHour !== null ? formatHour(manualHour) : ''}
            </h1>
            <button
              type="button"
              className="modal-close-icon-btn"
              aria-label="Fechar diálogo"
              onClick={() => setManualHour(null)}
            >
              <XIcon width={18} height={18} />
            </button>
          </div>

          <div className="native-modal-body">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={manualIsBlock}
                onChange={(e) => setManualIsBlock(e.target.checked)}
              />
              <span>Apenas bloquear horário (sem cliente)</span>
            </label>

            {!manualIsBlock ? (
              <>
                <div className="app-field">
                  <label htmlFor={manualNameId}>Nome do cliente</label>
                  <input
                    id={manualNameId}
                    type="text"
                    autoFocus
                    value={manualClientName}
                    onChange={(e) => setManualClientName(e.target.value)}
                    placeholder="Ex: João (encaixe)"
                  />
                </div>
                <div className="app-field">
                  <label htmlFor={manualServiceId}>Serviço</label>
                  <select
                    id={manualServiceId}
                    value={manualService}
                    onChange={(e) => setManualService(e.target.value)}
                  >
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} ({formatCurrency(svc.price)})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : null}
          </div>

          <div className="native-modal-actions">
            <button
              type="button"
              className="app-secondary-btn"
              onClick={() => setManualHour(null)}
            >
              Cancelar
            </button>
            <button type="submit" className="app-primary-btn">
              {manualIsBlock ? 'Bloquear' : 'Salvar encaixe'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
