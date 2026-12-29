import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-brand">
        <span className="dashboard-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" focusable="false">
            <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 19h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <span>TaskFlow</span>
      </div>
      <nav aria-label="Dashboard navigation">
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `dashboard-nav-link${isActive ? " is-active" : ""}`
          }
        >
          <svg className="dashboard-nav-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
            <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          Dashboard
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
