import { Link } from "react-router";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">⚽ LIGUE 1 STATS</span>
          <p className="footer-tagline">
            Classements des équipes et meilleurs buteurs en direct.
          </p>
        </div>

        <nav className="footer-links" aria-label="Navigation pied de page">
          <Link to="/teams" className="footer-link">
            Équipes
          </Link>
        </nav>

        <div className="footer-socials" aria-label="Réseaux sociaux">
          <a
            href="https://x.com"
            target="_blank"
            rel="noreferrer"
            className="footer-social-link"
            aria-label="X (Twitter)"
          >
            X / Twitter
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="footer-social-link"
            aria-label="Instagram"
          >
            Instagram
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noreferrer"
            className="footer-social-link"
            aria-label="YouTube"
          >
            YouTube
          </a>
          <a
            href="https://github.com/S-techno-IA/ligue1_dashboard.git"
            target="_blank"
            rel="noreferrer"
            className="footer-social-link"
            aria-label="GitHub"
          >
            GitHub
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Premier League Dashboard — Projet
          Full-Stack
        </span>
      </div>
    </footer>
  );
}
