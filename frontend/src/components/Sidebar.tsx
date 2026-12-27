import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-brand">TaskFlow</div>
      <nav aria-label="Dashboard navigation">
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `dashboard-nav-link${isActive ? " is-active" : ""}`
          }
        >
          Dashboard
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
