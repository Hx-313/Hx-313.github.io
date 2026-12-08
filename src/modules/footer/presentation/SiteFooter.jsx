import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FOOTER_TEXT } from '../../../core/constants/navigation/footerText.js';
import './footer.css';

// v2 footer: the wordmark, one row of routes, the colophon.
export default function SiteFooter() {
  const scrollToTop = useCallback((event) => {
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  return (
    <footer className="site-footer" role="contentinfo" aria-label={FOOTER_TEXT.aria.footer}>
      <div className="site-footer__inner">
        <p className="site-footer__wordmark">{FOOTER_TEXT.wordmark}</p>

        <div className="site-footer__routes">
          <nav aria-label={FOOTER_TEXT.aria.sitemap}>
            <ul className="site-footer__list">
              {FOOTER_TEXT.navigation.map((item) => (
                <li key={item.href}>
                  {item.href.startsWith('/') ? (
                    <Link to={item.href} className="site-footer__link">{item.label}</Link>
                  ) : (
                    <a href={item.href} className="site-footer__link">{item.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <ul className="site-footer__list site-footer__list--socials" aria-label={FOOTER_TEXT.aria.socials}>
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

        <div className="site-footer__colophon">
          <span className="site-footer__author">
            <strong>{FOOTER_TEXT.colophon.author}</strong> — {FOOTER_TEXT.colophon.title}
          </span>
          <span>{FOOTER_TEXT.colophon.studio}</span>
          <span>{FOOTER_TEXT.colophon.timezone}</span>
          <span>{FOOTER_TEXT.colophon.copyright}</span>
          <a href="#top" onClick={scrollToTop} className="site-footer__top" aria-label={FOOTER_TEXT.aria.backToTop}>
            {FOOTER_TEXT.backToTop} <span className="site-footer__arrow" aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
