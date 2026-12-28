import { Outlet } from 'react-router-dom';
import AmbientBackground from '../shared/background/AmbientBackground.jsx';
import SiteHeader from '../modules/home/presentation/header/SiteHeader.jsx';
import SiteFooter from '../modules/footer/presentation/SiteFooter.jsx';
import ScrollToTop from './ScrollToTop.jsx';
import ConsentNotice from '../modules/consent/presentation/ConsentNotice.jsx';
import PhoneCta from '../shared/ui/PhoneCta.jsx';
import { UI_TEXT } from '../core/constants/ui/uiText.js';

export default function Layout() {
  return (
    <div className="home-page">
      <a className="ui-skip-link" href="#top">{UI_TEXT.skipLink}</a>
      <AmbientBackground />
      <ScrollToTop />
      <SiteHeader />
      <ConsentNotice />
      <main id="top">
        <Outlet />
      </main>
      <SiteFooter />
      <PhoneCta />
    </div>
  );
}
