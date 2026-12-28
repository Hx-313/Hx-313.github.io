import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FOOTER_TEXT } from '../../../core/constants/navigation/footerText.js';
import BrandLogo from '../../../shared/ui/BrandLogo.jsx';
import './footer.css';

// Footer v2.1 on the deep-green brand band: brand block, link columns,
// Connect, and the lower bar. Copy and links come from FOOTER_TEXT.
function FooterLink({ href, children }) {
  return href.startsWith('/') ? (
    <Link to={href} className="site-footer__link">{children}</Link>
  ) : (
    <a href={href} className="site-footer__link">{children}</a>
  );
}

export default function SiteFooter() {
  const scrollToTop = useCallback((event) => {
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  return (
    <footer className="site-footer" role="contentinfo" aria-label={FOOTER_TEXT.aria.footer}>
      <div className="site-footer__inner">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link to="/" className="site-footer__home" aria-label={FOOTER_TEXT.aria.home}>
              <BrandLogo size="lg" decorative />
            </Link>
            <p className="site-footer__pitch">{FOOTER_TEXT.pitch}</p>
            <Link to={FOOTER_TEXT.cta.href} className="ui-button ui-button--glossy ui-button--md site-footer__cta">
              <span className="ui-button__label">{FOOTER_TEXT.cta.label}</span>
            </Link>
          </div>

          <nav className="site-footer__columns" aria-label={FOOTER_TEXT.aria.sitemap}>
            {FOOTER_TEXT.columns.map((column) => (
              <div key={column.id} className="site-footer__column">
                <h2 className="site-footer__heading">{column.heading}</h2>
                <ul className="site-footer__list">
                  {column.links.map((item) => (
                    <li key={item.href}>
                      <FooterLink href={item.href}>{item.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="site-footer__column site-footer__column--connect">
              <h2 className="site-footer__heading">{FOOTER_TEXT.connect.heading}</h2>
              <ul className="site-footer__list" aria-label={FOOTER_TEXT.aria.socials}>
                <li>
                  <a href={FOOTER_TEXT.connect.email.href} className="site-footer__link site-footer__link--email">
                    {FOOTER_TEXT.connect.email.label}
                  </a>
                </li>
                {FOOTER_TEXT.socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="site-footer__link"
                      aria-label={`${social.name}: ${social.handle} (${FOOTER_TEXT.aria.opensNewTab})`}
                    >
                      {social.name} <span className="site-footer__arrow" aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="site-footer__bar">
          <p className="site-footer__legal">{FOOTER_TEXT.colophon.copyright}</p>
          <Link to={FOOTER_TEXT.colophon.privacy.href} className="site-footer__link site-footer__link--privacy">{FOOTER_TEXT.colophon.privacy.label}</Link>
          <p className="site-footer__meta">
            <span>{FOOTER_TEXT.colophon.studio}</span>
            <span>{FOOTER_TEXT.colophon.timezone}</span>
          </p>
          <a href="#top" onClick={scrollToTop} className="site-footer__top" aria-label={FOOTER_TEXT.aria.backToTop}>
            {FOOTER_TEXT.backToTop} <span className="site-footer__arrow" aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
