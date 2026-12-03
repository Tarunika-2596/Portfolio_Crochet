import React from 'react';
import { PORTFOLIO_DATA, PORTFOLIO_DOORS } from '../../data/portfolio';
import type { PortfolioDoorItem } from '../../types/portfolio';
import type { InnerPageRoute } from './SiteHeader';

interface SiteFooterProps {
  activeRoute: InnerPageRoute;
  doors?: PortfolioDoorItem[];
  onNavigate: (route: InnerPageRoute) => void;
  onBackToIntro: () => void;
}

/**
 * Shared stitched-linen footer displayed across the Home page and inner pages.
 */
export const SiteFooter: React.FC<SiteFooterProps> = ({
  activeRoute,
  doors = PORTFOLIO_DOORS,
  onNavigate,
  onBackToIntro,
}) => {
  return (
    <footer className="home-footer">
      <div className="home-footer-top">
        <div className="home-footer-brand-col">
          <p className="home-footer-quote">
            &ldquo;{PORTFOLIO_DATA.tagline}&rdquo;
          </p>
          <p className="home-footer-credit">
            Crafted by {PORTFOLIO_DATA.name}
          </p>
        </div>

        <div className="home-footer-links" aria-label="Footer navigation">
          <button
            type="button"
            className={`footer-link-btn ${
              activeRoute === 'home' ? 'is-active' : ''
            }`}
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          {doors.map((door) => (
            <button
              key={door.id}
              type="button"
              className={`footer-link-btn ${
                activeRoute === door.id ? 'is-active' : ''
              }`}
              onClick={() => onNavigate(door.id)}
            >
              {door.title}
            </button>
          ))}
          <button
            type="button"
            className={`footer-link-btn ${
              activeRoute === 'contact' ? 'is-active' : ''
            }`}
            onClick={() => onNavigate('contact')}
          >
            Contact
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={onBackToIntro}
          >
            Opening Intro
          </button>
        </div>
      </div>
    </footer>
  );
};
