import { Link } from 'react-router-dom';
import { UI_TEXT } from '../../../../core/constants/ui/uiText.js';
import { WORK_TEXT } from '../../../../core/constants/work/workText.js';
import { projects } from '../../../../data/projects.js';
import { packages } from '../../../../data/packages.js';
import Card from '../../../../shared/ui/Card.jsx';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import { PhoneFoldButton, usePhoneFold } from '../../../../shared/ui/PhoneFold.jsx';
import Tag from '../../../../shared/ui/Tag.jsx';
import { CrewPerch } from '../../../../shared/mascots/index.js';
import { phoneSrcSet } from '../../../../shared/phoneSrcSet.js';
import './work.css';

// Cards a phone shows before the button (the featured WOS card comes on top of these).
const PHONE_PROJECTS = 2;
const PHONE_PACKAGES = 1;

// Chapter 02: the featured WOS card, then the color-coded grid. All records come from src/data/projects.js.
export default function WorkSection() {
  const featured = projects.find((project) => project.featured);
  const grid = projects.filter((project) => !project.featured);
  const gridFold = usePhoneFold('work-grid', PHONE_PROJECTS);
  const packagesFold = usePhoneFold('work-packages', PHONE_PACKAGES);

  return (
    <section id="work" className="work" aria-labelledby="work-heading">
      <div className="work-inner">
        <div className="work-chapter">
          <ChapterHeader index={WORK_TEXT.chapter.index} label={WORK_TEXT.chapter.label} perch={<CrewPerch who="aero" expression="analyzing" className="work-crew" />} />
          <Link className="work-all" to={WORK_TEXT.all.href}>
            {WORK_TEXT.all.label} <span aria-hidden="true">→</span>
          </Link>
        </div>

        <h2 id="work-heading" className="ui-chapter-title">
          {WORK_TEXT.headline.lead} <span className="ui-chapter-title__soft">{WORK_TEXT.headline.soft}</span>
        </h2>

        {featured && (
          <Card variant="filled" tone={featured.tone} interactive className="work-featured">
            <div className="ui-card__media work-featured__media">
              <img
                src={featured.image}
                {...phoneSrcSet(featured.image, featured.imageWidth)}
                alt={featured.imageAlt}
                width={featured.imageWidth}
                height={featured.imageHeight}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="work-featured__body">
              <span className="work-featured__label">{WORK_TEXT.featured.label} · {featured.category}</span>
              <h3 className="work-featured__title">
                <Link className="ui-card__link" to={featured.detailHref}>{featured.name}</Link>
              </h3>
              <p className="ui-card__text work-featured__text">{featured.description}</p>
              <ul className="work-featured__platforms" aria-label={WORK_TEXT.aria.platforms}>
                {featured.platforms.map((platform) => (
                  <li key={platform}><Tag>{platform}</Tag></li>
                ))}
              </ul>
              <span className="ui-button ui-button--ink work-featured__cta" aria-hidden="true">
                {WORK_TEXT.featured.cta} <span className="ui-button__trailing">↗</span>
              </span>
            </div>
          </Card>
        )}

        <ul className="work-grid" aria-label={WORK_TEXT.aria.grid} {...gridFold.fold}>
          {grid.map((project) => (
            <li key={project.id}>
              <Card variant="filled" tone={project.tone} interactive className="work-card">
                <div className="ui-card__media">
                  <img
                    src={project.image}
                    {...phoneSrcSet(project.image, project.imageWidth)}
                    alt={project.imageAlt}
                    width={project.imageWidth}
                    height={project.imageHeight}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span className="ui-card__label">{project.category}</span>
                <h3 className="ui-card__title">
                  <Link className="ui-card__link" to={project.detailHref}>{project.name}</Link>
                </h3>
                <p className="ui-card__text">{project.description}</p>
                <span className="ui-card__action" aria-hidden="true">
                  {WORK_TEXT.card.cta} <span className="ui-card__arrow">↗</span>
                </span>
              </Card>
            </li>
          ))}
        </ul>
        {grid.length > PHONE_PROJECTS ? (
          <PhoneFoldButton {...gridFold.button} more={UI_TEXT.phoneFold.projects(grid.length - PHONE_PROJECTS)} />
        ) : null}

        <div className="work-oss">
          <div className="work-oss__heading">
            <h3 id="work-oss-heading" className="work-oss__title">{WORK_TEXT.openSource.heading}</h3>
            <p className="work-oss__text">{WORK_TEXT.openSource.text}</p>
          </div>
          <ul className="work-oss__grid" aria-labelledby="work-oss-heading" {...packagesFold.fold}>
            {packages.map((pkg) => (
              <li key={pkg.id}>
                <Card variant="outlined" interactive className="work-oss-card">
                  <span className="ui-card__label">{pkg.category}</span>
                  <h4 className="work-oss-card__title">
                    <Link className="ui-card__link" to={pkg.detailHref}>{pkg.name}</Link>
                  </h4>
                  <p className="ui-card__text">{pkg.summary}</p>
                  <ul className="work-oss-card__meta" aria-label={WORK_TEXT.aria.openSource}>
                    <li><Tag tone={pkg.tone}>v{pkg.stats.version}</Tag></li>
                    <li><Tag>{pkg.stats.grantedPoints}/{pkg.stats.maxPoints} {WORK_TEXT.openSource.points}</Tag></li>
                  </ul>
                  <span className="ui-card__action" aria-hidden="true">
                    {WORK_TEXT.openSource.cta} <span className="ui-card__arrow">↗</span>
                  </span>
                </Card>
              </li>
            ))}
          </ul>
          {packages.length > PHONE_PACKAGES ? (
            <PhoneFoldButton {...packagesFold.button} more={UI_TEXT.phoneFold.packages(packages.length - PHONE_PACKAGES)} />
          ) : null}
        </div>
      </div>
    </section>
  );
}
