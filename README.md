# Barbearia Alfa — Interactive App Preview

Landing page and interactive scheduling prototype for **Barbearia Alfa**, built with **React**, **TypeScript**, and **Vite**. Designed to present and validate the app experience before full mobile/backend development, featuring a live two-way simulator between the **Client** view and the **Barber Dashboard**.

---

## Preview

### Hero Section
![Barbearia Alfa Hero](docs/screenshots/hero-desktop.png)

### Interactive Simulator — Client & Barber Perspectives
| Client View (`Cliente`) | Barber Dashboard (`Barbeiro`) |
| :---: | :---: |
| ![Client View](docs/screenshots/simulator-client.png) | ![Barber Dashboard](docs/screenshots/simulator-barber.png) |

---

## Key Features

- **Real-Time Dual-Perspective Simulator (`Cliente` ↔ `Barbeiro`)**
  - Any booking, notice update, or schedule change made in one view immediately reflects in the other.
- **Client Flow (No Login Required in Demo)**
  - Displays the barber's active notice board, operating hours (`Seg a Sáb | 08:00h às 18:00h`), service catalog with average pricing, and 1-hour slot booking (`08:00` to `17:00`).
- **Barber Dashboard**
  - **Agenda:** Daily timeline with booked clients, revenue forecast, one-click completion, slot release, and manual walk-in/block dialogs.
  - **Avisos:** Live notice board editor with 1-click quick templates.
  - **Expediente:** Per-day open/closed toggle and custom reduced-hours controls.
  - **Clientes:** Searchable client list with visit counts and preferred services.
- **PWA-Ready Setup**
  - Configured with `public/manifest.json` (`"display": "standalone"`) and mobile meta tags for home-screen installation.
- **Accessible & Responsive**
  - Semantic HTML landmarks, native `<dialog>` modals, keyboard-navigable tabs, and layouts tailored for desktop and mobile.

---

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 6**
- **Modern CSS** (cascade layers, custom properties, container/grid responsiveness)

---

## Project Structure

```text
├── public/
│   ├── hero-bg.jpg          # Hero background photography
│   ├── logo-alfa.jpg        # Barbearia Alfa official emblem
│   └── manifest.json        # PWA standalone manifest
├── docs/
│   └── screenshots/         # README preview images
└── src/
    ├── components/
    │   ├── BarberAppView.tsx # Barber dashboard (Agenda, Avisos, Expediente, Clientes)
    │   ├── ClientAppView.tsx # Client home, booking flow, and confirmation
    │   └── Icons.tsx         # Accessible inline SVG icons
    ├── data/
    │   └── initialData.ts    # Default schedule, services, notices, and mock appointments
    ├── App.tsx               # Landing page layout and shared simulator state
    ├── index.css             # Layered design tokens and responsive styles
    └── types.ts              # Shared TypeScript interfaces
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Typecheck and build for production
npm run build
```
