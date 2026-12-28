import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

interface NavbarProps {
  title: string;
}

function Navbar({ title }: NavbarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="dashboard-navbar">
      <h1>{title}</h1>
      <button type="button" className="dashboard-logout-button" onClick={handleLogout}>
        Logout
      </button>
    </header>
  );
}

export default Navbar;
