import React, { useEffect, useState } from 'react';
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
 * Shared stitched-linen header across the Home page and inner pages,
 * with a collapsible stitched menu drawer on smaller screens.
 */
export const SiteHeader: React.FC<SiteHeaderProps> = ({
  activeRoute,
  doors = PORTFOLIO_DOORS,
  onNavigate,
  onBackToIntro,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [activeRoute]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleMobileNavigate = (route: InnerPageRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="home-header">
      <div className="home-header-inner">
        <button
          type="button"
          className="home-brand-btn"
          onClick={() => handleMobileNavigate('home')}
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
            className={`home-nav-link ${activeRoute === 'home' ? 'is-active' : ''
              }`}
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          {doors.map((door) => (
            <button
              key={door.id}
              type="button"
              className={`home-nav-link ${activeRoute === door.id ? 'is-active' : ''
                }`}
              onClick={() => onNavigate(door.id)}
            >
              {door.title}
            </button>
          ))}
          <button
            type="button"
            className={`home-nav-link ${activeRoute === 'contact' ? 'is-active' : ''
              }`}
            onClick={() => onNavigate('contact')}
          >
            Contact
          </button>
        </nav>

        <div className="home-header-actions">
          <button
            type="button"
            className="home-back-btn home-intro-desktop-btn"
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

          <button
            type="button"
            className="home-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path
                  d="M 6 6 L 18 18 M 18 6 L 6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M 4 7 H 20 M 4 12 H 20 M 4 17 H 20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          className="home-mobile-drawer"
          aria-label="Mobile portfolio pages"
        >
          <button
            type="button"
            className={`home-mobile-link ${activeRoute === 'home' ? 'is-active' : ''
              }`}
            onClick={() => handleMobileNavigate('home')}
          >
            Home
          </button>
          {doors.map((door) => (
            <button
              key={door.id}
              type="button"
              className={`home-mobile-link ${activeRoute === door.id ? 'is-active' : ''
                }`}
              onClick={() => handleMobileNavigate(door.id)}
            >
              {door.title}
            </button>
          ))}
          <button
            type="button"
            className={`home-mobile-link ${activeRoute === 'contact' ? 'is-active' : ''
              }`}
            onClick={() => handleMobileNavigate('contact')}
          >
            Contact
          </button>
          <button
            type="button"
            className="home-mobile-link home-mobile-intro"
            onClick={() => {
              setMenuOpen(false);
              onBackToIntro();
            }}
          >
            &larr; Opening Intro
          </button>
        </nav>
      )}
    </header>
  );
};
