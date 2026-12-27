interface NavbarProps {
  title: string;
}

function Navbar({ title }: NavbarProps) {
  return (
    <header className="dashboard-navbar">
      <h1>{title}</h1>
    </header>
  );
}

export default Navbar;
