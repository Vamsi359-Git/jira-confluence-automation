import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import OverviewPage from "./pages/OverviewPage.tsx";
import PeoplePage from "./pages/PeoplePage.tsx";
import TeamPage from "./pages/TeamPage.tsx";
import "./styles.css";

type NavigationItem = {
  label: string;
  path: string;
  icon: "overview" | "people" | "team";
};

const navigationItems: NavigationItem[] = [
  { label: "Overview", path: "/", icon: "overview" },
  { label: "Private people", path: "/people", icon: "people" },
  { label: "Team snapshot", path: "/team", icon: "team" },
];

function NavigationIcon({ name }: { name: NavigationItem["icon"] }) {
  const icons = {
    overview: (
      <>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="4" rx="1.5" />
        <rect x="13.5" y="10.5" width="7" height="10" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.8 20a6.2 6.2 0 0 1 12.4 0" />
        <path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M17.3 14.2a5.8 5.8 0 0 1 4 5.8" />
      </>
    ),
    team: (
      <>
        <circle cx="8" cy="8" r="3" />
        <circle cx="16.5" cy="8.5" r="2.5" />
        <path d="M2.5 20a5.5 5.5 0 0 1 11 0M14 15a5 5 0 0 1 7.5 4.3" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="navigation-icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {icons[name]}
    </svg>
  );
}

function NotFoundPage() {
  return (
    <section className="page-heading not-found">
      <p className="eyebrow">NOT FOUND</p>
      <h1>Page not found</h1>
      <p>Choose a dashboard page from the navigation.</p>
      <NavLink className="text-link" to="/">
        Return to overview
      </NavLink>
    </section>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const currentPage =
    navigationItems.find((item) => item.path === pathname)?.label ?? "Dashboard";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink aria-label="Delivery Insights home" className="brand" to="/">
          <span aria-hidden="true" className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">
            Delivery
            <strong>Insights</strong>
          </span>
        </NavLink>

        <p className="sidebar-label">WORKSPACE</p>
        <nav aria-label="Primary navigation" className="primary-navigation">
          {navigationItems.map((item) => (
            <NavLink
              className={({ isActive }) =>
                isActive ? "navigation-link active" : "navigation-link"
              }
              end={item.path === "/"}
              key={item.path}
              to={item.path}
            >
              <NavigationIcon name={item.icon} />
              <span>{item.label}</span>
              {item.path === "/people" && (
                <span className="private-tag">PRIVATE</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="preview-status">
            <span aria-hidden="true" className="status-dot" />
            Preview mode
          </div>
          <p>Authentication and live data are not connected in this preview.</p>
        </div>
      </aside>

      <div className="main-panel">
        <header className="topbar">
          <div aria-label="Breadcrumb" className="breadcrumb">
            <span>Workspace</span>
            <span aria-hidden="true" className="breadcrumb-separator">
              /
            </span>
            <strong>{currentPage}</strong>
          </div>
          <div className="topbar-status">
            <span aria-hidden="true" className="status-dot muted" />
            <span>Data not connected</span>
          </div>
        </header>

        <main className="page-content">
          <Routes>
            <Route element={<OverviewPage />} path="/" />
            <Route element={<PeoplePage />} path="/people" />
            <Route element={<TeamPage />} path="/team" />
            <Route element={<NotFoundPage />} path="*" />
          </Routes>
        </main>
      </div>
    </div>
  );
}
