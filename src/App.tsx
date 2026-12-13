import { useRef, useState } from 'react';
import { BarberAppView } from './components/BarberAppView';
import { ClientAppView } from './components/ClientAppView';
import {
  ClockIcon,
  MegaphoneIcon,
  ScissorsIcon,
  ShieldCheckIcon,
  SlidersIcon,
  StarIcon,
  UserIcon,
} from './components/Icons';
import {
  getServiceById,
  INITIAL_APPOINTMENTS,
  INITIAL_CLIENTS,
  INITIAL_NOTICE,
  INITIAL_SCHEDULE,
  SERVICES,
} from './data/initialData';
import type {
  Appointment,
  ClientRecord,
  DayKey,
  DaySchedule,
  NoticeItem,
  PerspectiveMode,
} from './types';

const BENEFITS = [
  {
    id: 'sem-whatsapp',
    icon: ClockIcon,
    title: 'Menos tempo respondendo WhatsApp',
    description:
      'O cliente abre o app, vê os cortes, valores e horários realmente livres de 1 em 1 hora e já confirma sozinho — sem precisar interromper seu atendimento.',
  },
  {
    id: 'sem-custos',
    icon: ShieldCheckIcon,
    title: 'Sem custos complementares',
    description:
      'Projeto exclusivo da Barbearia Alfa, sem mensalidades caras de plataformas terceiras e sem comissão cobrada por cada corte agendado.',
  },
  {
    id: 'expediente-flexivel',
    icon: SlidersIcon,
    title: 'Controle rápido de imprevistos',
    description:
      'O padrão fica salvo (Seg a Sáb, 08h às 18h), mas em poucos toques você fecha um dia específico ou reduz o expediente em feriados e compromissos.',
  },
  {
    id: 'quadro-avisos',
    icon: MegaphoneIcon,
    title: 'Quadro de avisos direto no painel',
    description:
      'Precisa avisar que vai atender até mais cedo no sábado ou divulgar um combo? Escreva uma vez no seu painel e todos os clientes veem na hora.',
  },
];

export default function App() {
  const [perspective, setPerspective] = useState<PerspectiveMode>('cliente');
  const [schedule, setSchedule] = useState<DaySchedule[]>(INITIAL_SCHEDULE);
  const [appointments, setAppointments] =
    useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [notice, setNotice] = useState<NoticeItem>(INITIAL_NOTICE);
  const [clients, setClients] = useState<ClientRecord[]>(INITIAL_CLIENTS);
  const [barberActiveDayKey, setBarberActiveDayKey] = useState<DayKey>('seg');

  const clienteTabRef = useRef<HTMLButtonElement>(null);
  const barbeiroTabRef = useRef<HTMLButtonElement>(null);

  const newDemoBookingsCount = appointments.filter(
    (a) => a.createdFromDemo && !a.isBlockedSlot
  ).length;

  function handleBookAppointment(input: {
    clientName: string;
    clientPhone: string;
    serviceId: string;
    dayKey: DayKey;
    hour: number;
  }): Appointment {
    const newApt: Appointment = {
      id: `apt-demo-${Date.now()}`,
      clientName: input.clientName,
      clientPhone: input.clientPhone,
      serviceId: input.serviceId,
      dayKey: input.dayKey,
      hour: input.hour,
      status: 'confirmado',
      createdFromDemo: true,
    };

    setAppointments((prev) => [...prev, newApt]);

    const svc = getServiceById(input.serviceId);
    setClients((prev) => {
      const existingIndex = prev.findIndex(
        (c) => c.name.toLowerCase() === input.clientName.toLowerCase()
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        const current = updated[existingIndex];
        updated[existingIndex] = {
          ...current,
          visits: current.visits + 1,
          favoriteService: svc?.name ?? current.favoriteService,
          lastVisit: 'Agendado agora',
          isNewDemo: true,
        };
        return updated;
      }
      const newClient: ClientRecord = {
        id: `cli-demo-${Date.now()}`,
        name: input.clientName,
        phone: input.clientPhone,
        visits: 1,
        favoriteService: svc?.name ?? 'Corte Degradê / Navalhado',
        lastVisit: 'Agendado agora',
        isNewDemo: true,
      };
      return [newClient, ...prev];
    });

    return newApt;
  }

  function handleSwitchToBarber(dayKey: DayKey) {
    setBarberActiveDayKey(dayKey);
    setPerspective('barbeiro');
  }

  function handleUpdateNotice(next: Partial<NoticeItem>) {
    setNotice((prev) => ({ ...prev, ...next }));
  }

  function handleUpdateDaySchedule(
    dayKey: DayKey,
    patch: Partial<DaySchedule>
  ) {
    setSchedule((prev) =>
      prev.map((day) => (day.key === dayKey ? { ...day, ...patch } : day))
    );
  }

  function handleResetSchedule() {
    setSchedule(INITIAL_SCHEDULE);
  }

  function handleToggleAppointmentDone(appointmentId: string) {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId
          ? {
              ...apt,
              status: apt.status === 'concluido' ? 'confirmado' : 'concluido',
            }
          : apt
      )
    );
  }

  function handleCancelAppointment(appointmentId: string) {
    setAppointments((prev) => prev.filter((apt) => apt.id !== appointmentId));
  }

  function handleCreateManualSlot(input: {
    clientName: string;
    serviceId: string;
    dayKey: DayKey;
    hour: number;
    isBlockedSlot?: boolean;
  }) {
    const newApt: Appointment = {
      id: `apt-barber-${Date.now()}`,
      clientName: input.clientName,
      clientPhone: '(11) 99999-0000',
      serviceId: input.serviceId,
      dayKey: input.dayKey,
      hour: input.hour,
      status: 'confirmado',
      isBlockedSlot: input.isBlockedSlot,
    };
    setAppointments((prev) => [...prev, newApt]);
  }

  function scrollToSimulator(targetPerspective?: PerspectiveMode) {
    if (targetPerspective) {
      setPerspective(targetPerspective);
    }
    const el = document.getElementById('simulacao');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handlePerspectiveKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next: PerspectiveMode =
        perspective === 'cliente' ? 'barbeiro' : 'cliente';
      setPerspective(next);
      if (next === 'cliente') {
        clienteTabRef.current?.focus();
      } else {
        barbeiroTabRef.current?.focus();
      }
    }
  }

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Ir para o conteúdo principal
      </a>

      {/* HEADER */}
      <header className="site-header">
        <div className="container header-inner">
          <a href="#topo" className="brand-lockup">
            <img
              src="/logo-alfa.jpg"
              alt="Logo Barbearia Alfa"
              className="brand-logo"
            />
            <span className="brand-text">
              <strong>BARBEARIA ALFA</strong>
              <small>Projeto do Aplicativo</small>
            </span>
          </a>

          <nav className="header-nav" aria-label="Navegação principal">
            <a href="#beneficios">Benefícios</a>
            <button
            type="button"
            className="header-cta"
            onClick={() => scrollToSimulator()}
          >
            Simulação
          </button>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {/* HERO */}
        <section id="topo" className="hero-section">
          <div className="hero-bg-media" aria-hidden="true" />

          <div className="container hero-centered">
            <div className="hero-crest-row">
              <span className="hero-crest-line" aria-hidden="true" />
              <div className="hero-crest">
                <img
                  src="/logo-alfa.jpg"
                  alt="Emblema oficial da Barbearia Alfa"
                  className="hero-crest-img"
                />
              </div>
              <span className="hero-crest-line hero-crest-line-end" aria-hidden="true" />
            </div>

            <div className="hero-eyebrow">
              <span className="hero-eyebrow-stars" aria-hidden="true">
                <StarIcon width={12} height={12} />
                <StarIcon width={12} height={12} />
                <StarIcon width={12} height={12} />
                <StarIcon width={12} height={12} />
                <StarIcon width={12} height={12} />
              </span>
              <span>Aplicativo Exclusivo • Barbearia Alfa</span>
            </div>

            <h1 className="hero-title">
              Uma nova experiência para uma{' '}
              <span className="gold-accent">tradição de respeito</span>
            </h1>

            <p className="hero-subtitle">
              A identidade clássica da Barbearia Alfa agora com agendamento
              inteligente: seus clientes marcam em segundos e você controla toda
              a agenda do dia na palma da mão.
            </p>

            <ul className="hero-highlights-bar" role="list">
              <li className="hero-highlight-item">
                <span className="hero-highlight-icon" aria-hidden="true">
                  <ClockIcon width={16} height={16} />
                </span>
                <div>
                  <strong>Agendamento 24h</strong>
                  <span>Blocos de 1h</span>
                </div>
              </li>
              <li className="hero-highlight-item">
                <span className="hero-highlight-icon" aria-hidden="true">
                  <ScissorsIcon width={16} height={16} />
                </span>
                <div>
                  <strong>Seg a Sáb • 08h às 18h</strong>
                  <span>Expediente flexível</span>
                </div>
              </li>
              <li className="hero-highlight-item">
                <span className="hero-highlight-icon" aria-hidden="true">
                  <ShieldCheckIcon width={16} height={16} />
                </span>
                <div>
                  <strong>Zero taxas</strong>
                  <span>Sem custos complementares</span>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* INFORMAÇÕES COMPLEMENTARES */}
        <section id="beneficios" className="benefits-section">
          <div className="container">
            <div className="section-heading">
              <span className="section-kicker">Informações Complementares</span>
              <h2>Pensado para facilitar o seu dia na cadeira</h2>
              <p>
                Simples para o cliente marcar e prático para você gerenciar tudo
                sem complicação.
              </p>
            </div>

            <ul className="benefits-grid" role="list">
              {BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id} className="benefit-card">
                    <div className="benefit-icon-box" aria-hidden="true">
                      <Icon width={26} height={26} />
                    </div>
                    <div className="benefit-card-body">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* SIMULAÇÃO INTERATIVA */}
        <section id="simulacao" className="simulator-section">
          <div className="container">
            <div className="section-heading">
              <span className="section-kicker">Prévia Interativa</span>
              <h2>Teste o fluxo completo na prática</h2>
              <p>
                Alterne entre as duas visões abaixo. Tudo o que você fizer em uma
                tela reflete na hora na outra.
              </p>
            </div>

            <div className="simulator-shell">
              {/* Top switcher matching user's wireframe */}
              <div className="simulator-switcher-bar">
                <div
                  className="perspective-tablist"
                  role="tablist"
                  aria-label="Alternar perspectiva da simulação"
                  onKeyDown={handlePerspectiveKeyDown}
                >
                  <button
                    ref={clienteTabRef}
                    type="button"
                    role="tab"
                    id="tab-cliente"
                    aria-selected={perspective === 'cliente'}
                    tabIndex={perspective === 'cliente' ? 0 : -1}
                    className="perspective-tab"
                    onClick={() => setPerspective('cliente')}
                  >
                    <UserIcon width={18} height={18} />
                    <span>Cliente</span>
                  </button>

                  <button
                    ref={barbeiroTabRef}
                    type="button"
                    role="tab"
                    id="tab-barbeiro"
                    aria-selected={perspective === 'barbeiro'}
                    tabIndex={perspective === 'barbeiro' ? 0 : -1}
                    className="perspective-tab"
                    onClick={() => setPerspective('barbeiro')}
                  >
                    <ScissorsIcon width={18} height={18} />
                    <span>Barbeiro</span>
                    {newDemoBookingsCount > 0 ? (
                      <span className="tab-count-badge">
                        +{newDemoBookingsCount}
                      </span>
                    ) : null}
                  </button>
                </div>
              </div>

              {/* Inner stage: Phone frame */}
              <div className="simulator-stage">
                <div className="phone-stage-col">
                  <div
                    className="phone-mockup"
                    role="region"
                    aria-label={
                      perspective === 'cliente'
                        ? 'Simulação da tela do cliente'
                        : 'Simulação do painel do barbeiro'
                    }
                  >
                    <div className="phone-notch" aria-hidden="true">
                      <span className="phone-speaker" />
                      <span className="phone-camera" />
                    </div>

                    <div className="phone-viewport">
                      <div
                        role="tabpanel"
                        aria-labelledby="tab-cliente"
                        hidden={perspective !== 'cliente'}
                        className="phone-tabpanel"
                      >
                        {perspective === 'cliente' ? (
                          <ClientAppView
                            schedule={schedule}
                            services={SERVICES}
                            appointments={appointments}
                            notice={notice}
                            onBookAppointment={handleBookAppointment}
                            onSwitchToBarber={handleSwitchToBarber}
                          />
                        ) : null}
                      </div>

                      <div
                        role="tabpanel"
                        aria-labelledby="tab-barbeiro"
                        hidden={perspective !== 'barbeiro'}
                        className="phone-tabpanel"
                      >
                        {perspective === 'barbeiro' ? (
                          <BarberAppView
                            schedule={schedule}
                            services={SERVICES}
                            appointments={appointments}
                            notice={notice}
                            clients={clients}
                            activeDayKey={barberActiveDayKey}
                            onChangeActiveDayKey={setBarberActiveDayKey}
                            onUpdateNotice={handleUpdateNotice}
                            onUpdateDaySchedule={handleUpdateDaySchedule}
                            onResetSchedule={handleResetSchedule}
                            onToggleAppointmentDone={
                              handleToggleAppointmentDone
                            }
                            onCancelAppointment={handleCancelAppointment}
                            onCreateManualSlot={handleCreateManualSlot}
                          />
                        ) : null}
                      </div>
                    </div>

                    <div className="phone-home-bar" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <img
              src="/logo-alfa.jpg"
              alt="Barbearia Alfa"
              className="footer-logo"
            />
            <div>
              <strong>BARBEARIA ALFA</strong>
              <p>Seg a Sáb | 08:00h às 18:00h</p>
            </div>
          </div>

          <p className="footer-note">
            Protótipo interativo de apresentação — valores e agendamentos
            ilustrativos para validação do projeto.
          </p>
        </div>
      </footer>
    </div>
  );
}
