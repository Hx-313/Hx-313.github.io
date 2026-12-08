import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HEADER_TEXT } from '../../../../core/constants/navigation/headerText.js';
import ThemeToggle from '../../../../shared/theme/ThemeToggle.jsx';
import Pill from '../../../../shared/ui/Pill.jsx';
import CopyEmail from '../../../../shared/ui/CopyEmail.jsx';
import './header.css';

const NAV_ITEMS = HEADER_TEXT.navItems;
const SPIED_ITEMS = NAV_ITEMS.filter((item) => item.section !== 'top');

/** Which pill a pathname lights up, or null on the home page (the scroll-spy decides there). */
function routeItemId(pathname) {
  if (pathname === '/') return null;
  const match = NAV_ITEMS.find((item) => item.routes.some((route) => pathname === route || pathname.startsWith(`${route}/`)));
  return match ? match.id : 'none';
}

export default function SiteHeader({ theme, setTheme }) {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('top');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Scroll-spy on the home page: the last watched section inside the upper band wins.
  useEffect(() => {
    if (location.pathname !== '/' || !('IntersectionObserver' in window)) return undefined;

    const targets = SPIED_ITEMS
      .map((item) => ({ id: item.id, element: document.getElementById(item.section) }))
      .filter((entry) => entry.element);
    const visible = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const match = targets.find((target) => target.element === entry.target);
          if (!match) return;
          if (entry.isIntersecting) visible.add(match.id);
          else visible.delete(match.id);
        });
        const current = [...targets].reverse().find((target) => visible.has(target.id));
        setActiveSection(current ? current.id : 'top');
      },
      { rootMargin: '-15% 0px -55% 0px', threshold: 0 }
    );

    targets.forEach((target) => observer.observe(target.element));
    return () => observer.disconnect();
  }, [location.pathname]);

  // The menu closes on navigation, Escape and taps outside the header.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isMenuOpen]);

  // Re-clicking a link for the page you are on scrolls instead of pushing the same route.
  const handleNavClick = useCallback(
    (event, href) => {
      const [path, hash] = href.split('#');
      const samePage = (path || '/') === location.pathname;
      if (!samePage) return;
      event.preventDefault();
      setIsMenuOpen(false);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior = reduce ? 'auto' : 'smooth';
      const target = hash ? document.getElementById(hash) : null;
      if (target) {
        target.scrollIntoView({ behavior, block: 'start' });
        window.history.replaceState(null, '', href);
      } else {
        window.scrollTo({ top: 0, left: 0, behavior });
        if (location.hash) window.history.replaceState(null, '', path || '/');
      }
    },
    [location.pathname, location.hash]
  );

  const routeActive = routeItemId(location.pathname);
  const activeId = routeActive === null ? activeSection : routeActive;

  const renderLink = (item, className) => {
    const isActive = activeId === item.id;
    return (
      <Link
        to={item.href}
        className={`${className} ${isActive ? 'is-active' : ''}`.trim()}
        aria-current={isActive ? 'page' : undefined}
        onClick={(event) => handleNavClick(event, item.href)}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <header className="site-header" ref={menuRef} aria-label={HEADER_TEXT.aria.header}>
      <div className="site-header__bar">
        <Link to="/" className="site-brand" aria-label={HEADER_TEXT.aria.brand} onClick={(event) => handleNavClick(event, '/')}>
          <span className="site-brand__badge" aria-hidden="true">{HEADER_TEXT.brand.badge}</span>
          <span className="site-brand__wordmark">{HEADER_TEXT.brand.wordmark}</span>
        </Link>

        <Pill as="nav" className="site-nav" aria-label={HEADER_TEXT.aria.mainNav}>
          {NAV_ITEMS.map((item) => (
            <span key={item.id} className="site-nav__item">
              {renderLink(item, 'site-nav__link')}
            </span>
          ))}
        </Pill>

        <div className="site-header__tools">
          <ThemeToggle theme={theme} onChange={setTheme} />
          <Pill className="site-email" aria-label={HEADER_TEXT.aria.email}>
            <span className="site-email__address">{HEADER_TEXT.email.address}</span>
            <CopyEmail address={HEADER_TEXT.email.address} mailto={HEADER_TEXT.email.mailto} variant="ink" className="site-email__copy" />
          </Pill>
          <button
            type="button"
            className="ui-button ui-button--outline ui-button--sm site-menu-toggle"
            aria-label={isMenuOpen ? HEADER_TEXT.aria.closeMenu : HEADER_TEXT.aria.openMenu}
            aria-expanded={isMenuOpen}
            aria-controls="site-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span className="ui-button__label">{isMenuOpen ? HEADER_TEXT.menu.close : HEADER_TEXT.menu.open}</span>
          </button>
        </div>
      </div>

      <div id="site-menu" className="site-menu" hidden={!isMenuOpen} aria-label={HEADER_TEXT.aria.menuPanel}>
        <nav className="site-menu__nav" aria-label={HEADER_TEXT.aria.menuNav}>
          <ul className="site-menu__list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>{renderLink(item, 'site-menu__link')}</li>
            ))}
          </ul>
        </nav>
        <div className="site-menu__row">
          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
        <div className="site-menu__row site-menu__email">
          <a className="site-menu__address" href={HEADER_TEXT.email.mailto}>{HEADER_TEXT.email.address}</a>
          <CopyEmail address={HEADER_TEXT.email.address} mailto={HEADER_TEXT.email.mailto} />
        </div>
        <Link to={HEADER_TEXT.cta.href} className="ui-button ui-button--glossy ui-button--md site-menu__cta">
          <span className="ui-button__label">{HEADER_TEXT.cta.label}</span>
          <span className="ui-button__trailing" aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
