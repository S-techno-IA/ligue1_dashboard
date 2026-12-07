import { Link } from "react-router-dom";
import "./Header.css";

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/teams" className="site-header__brand">
          LIGUE 1 CONFORAMA
        </Link>

        <nav className="site-header__nav" aria-label="Navigation principale">
          <Link to="/teams" className="site-header__link">
            Équipes
          </Link>
        </nav>
      </div>
    </header>
  );
}
