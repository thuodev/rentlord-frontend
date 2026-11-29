import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar__inner">
          <Link to="/dashboard" className="topbar__brand" onClick={closeMenu}>
            Rentlord
          </Link>

          <button
            type="button"
            className="topbar__toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="topbar-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="topbar__bars" aria-hidden="true"></span>
          </button>

          <div
            id="topbar-menu"
            className={`topbar__menu ${menuOpen ? "topbar__menu--open" : ""}`}
          >
            <nav className="topbar__links">
              <NavLink to="/dashboard" onClick={closeMenu}>
                Dashboard
              </NavLink>
              <NavLink to="/properties" onClick={closeMenu}>
                Properties
              </NavLink>
              <NavLink to="/payments" onClick={closeMenu}>
                Payments
              </NavLink>
            </nav>

            <button
              type="button"
              className="topbar__logout"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <Outlet />
    </>
  );
}

export default Layout;
