import React from 'react';
import { PORTFOLIO_DATA, PORTFOLIO_DOORS } from '../../data/portfolio';
import type { DoorPageId, PortfolioDoorItem } from '../../types/portfolio';

export type InnerPageRoute = 'home' | DoorPageId | 'contact';

interface SiteHeaderProps {
  activeRoute: InnerPageRoute;
  doors?: PortfolioDoorItem[];
  onNavigate: (route: InnerPageRoute) => void;
  onBackToIntro: () => void;
}

/**
 * Shared stitched-linen header across the Home page and inner pages.
 */
export const SiteHeader: React.FC<SiteHeaderProps> = ({
  activeRoute,
  doors = PORTFOLIO_DOORS,
  onNavigate,
  onBackToIntro,
}) => {
  return (
    <header className="home-header">
      <div className="home-header-inner">
        <button
          type="button"
          className="home-brand-btn"
          onClick={() => onNavigate('home')}
        >
          <svg
            className="home-brand-yarn"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="7.5"
              stroke="#B85A40"
              strokeWidth="1.6"
              fill="rgba(199, 139, 131, 0.16)"
            />
            <path
              d="M 6.5 9.5 C 10 7.5, 15 10.5, 18.5 8.5 M 5.5 13.5 C 9.5 15.5, 14 11.5, 18.5 14 M 8.5 17.5 C 11.5 14.5, 14.5 16.5, 19.5 18.5"
              stroke="#96412B"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
          <span>{PORTFOLIO_DATA.name}</span>
        </button>

        <nav className="home-nav" aria-label="Portfolio pages">
          <button
            type="button"
            className={`home-nav-link ${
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
              className={`home-nav-link ${
                activeRoute === door.id ? 'is-active' : ''
              }`}
              onClick={() => onNavigate(door.id)}
            >
              {door.title}
            </button>
          ))}
          <button
            type="button"
            className={`home-nav-link ${
              activeRoute === 'contact' ? 'is-active' : ''
            }`}
            onClick={() => onNavigate('contact')}
          >
            Contact
          </button>
        </nav>

        <button
          type="button"
          className="home-back-btn"
          onClick={onBackToIntro}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 10 3.5 L 5.5 8 L 10 12.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Opening Intro</span>
        </button>
      </div>
    </header>
  );
};
