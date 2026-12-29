import { Link } from 'react-router-dom';
import { TWO_TILLS_TEXT } from '../../core/constants/labs/twoTillsText.js';
import { breadcrumbSchema, labArticleSchema } from '../../core/constants/seo/schemas.js';
import { UI_TEXT } from '../../core/constants/ui/uiText.js';
import results from '../../data/twoTillsLab.json';
import SEO from '../../shared/seo/SEO.jsx';
import Button from '../../shared/ui/Button.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import CopyButton from '../../shared/ui/CopyButton.jsx';
import { PhoneFoldButton, usePhoneFold } from '../../shared/ui/PhoneFold.jsx';
import Tag from '../../shared/ui/Tag.jsx';
import { ProjectCtaPanel } from '../projects/ProjectCta.jsx';
import './two-tills.css';

const T = TWO_TILLS_TEXT;
const PHONE_FAILURES = 3;
const PHONE_THREATS = 3;
const orderRows = results.orders.filter(({ sync }) => sync === 'FULL');
const fastest = Math.max(...orderRows.map(({ perSecond }) => perSecond));
const incidentStart = results.incident.events[0].at;

const schemas = [
  breadcrumbSchema([
    { name: T.seo.crumbHome, url: '/' },
    { name: T.seo.crumbProjects, url: T.back.href },
    { name: T.seo.crumb, url: T.path },
  ]),
  labArticleSchema({ title: `${T.headline.lead} ${T.headline.soft}`, description: T.seo.description, path: T.path, date: results.ranOn, code: T.run.code.href }),
];

function Section({ id, title, lead, children }) {
  return (
    <section id={id} className="lab-section" aria-labelledby={`${id}-title`}>
      <div className="lab-section__head">
        <h2 id={`${id}-title`} className="lab-section__title">{title}</h2>
        {lead ? <p className="lab-section__lead">{lead}</p> : null}
      </div>
      {children}
    </section>
  );
}

// The path of one order, as a numbered list drawn as a diagram: across on wide screens, down on phones.
function Diagram() {
  return (
    <figure className="lab-flow">
      <ol className="lab-flow__steps">
        {T.design.steps.map(({ id, name, tone, text, link }) => (
          <li key={id} className="lab-flow__step">
            <Card as="div" variant="filled" tone={tone} className="lab-flow__card">
              <h3 className="lab-flow__name">{name}</h3>
              <p className="lab-flow__text">{text}</p>
            </Card>
            {link ? <p className="lab-flow__link"><span className="lab-flow__arrow" aria-hidden="true" />{link}</p> : null}
          </li>
        ))}
      </ol>
      <figcaption className="lab-note">{T.design.caption}</figcaption>
    </figure>
  );
}

function Outcome({ label, value, should }) {
  const right = value === should;
  return (
    <div className="lab-outcome">
      <dt>{label}</dt>
      <dd>{value} <Tag tone={right ? 'lime' : 'pink'}>{right ? T.failures.right : T.failures.wrong}</Tag></dd>
    </div>
  );
}

function Failures() {
  const { fold, button } = usePhoneFold('lab-failures', PHONE_FAILURES);
  return (
    <>
      <ol className="lab-failures" {...fold}>
        {results.failures.map(({ id, should, first, final }) => {
          const { title, text, counted } = T.failures.items[id];
          return (
            <Card as="li" key={id} variant="outlined" className="lab-failure">
              <h3 className="lab-failure__title">{title}</h3>
              <p className="lab-failure__text">{text}</p>
              <dl className="lab-failure__counts">
                <div className="lab-outcome">
                  <dt>{T.failures.counts}</dt>
                  <dd className="lab-outcome__what">{counted}</dd>
                </div>
                <div className="lab-outcome">
                  <dt>{T.failures.should}</dt>
                  <dd>{should}</dd>
                </div>
                <Outcome label={T.failures.first} value={first} should={should} />
                <Outcome label={T.failures.final} value={final} should={should} />
              </dl>
            </Card>
          );
        })}
      </ol>
      <PhoneFoldButton {...button} more={UI_TEXT.phoneFold.failures(results.failures.length - PHONE_FAILURES)} />
    </>
  );
}

function Threats() {
  const { fold, button } = usePhoneFold('lab-threats', PHONE_THREATS);
  const { items, tested: testedLabel, open } = T.threats;
  return (
    <>
      <ul className="lab-threats" {...fold}>
        {items.map(({ id, threat, answer, tested }) => (
          <Card as="li" key={id} variant="outlined" className="lab-threat">
            <Tag tone={tested ? 'lime' : 'yellow'}>{tested ? testedLabel : open}</Tag>
            <h3 className="lab-threat__title">{threat}</h3>
            <p>{answer}</p>
          </Card>
        ))}
      </ul>
      <PhoneFoldButton {...button} more={UI_TEXT.phoneFold.threats(items.length - PHONE_THREATS)} />
    </>
  );
}

function Speed() {
  const { speed } = T;
  const { report } = results;
  return (
    <>
      <table className="lab-speed">
        <caption className="lab-note">{speed.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{speed.tills}</th>
            <th scope="col">{speed.perSecond}</th>
            <th scope="col">{speed.typical}</th>
            <th scope="col">{speed.slowest}</th>
          </tr>
        </thead>
        <tbody>
          {orderRows.map(({ tills, perSecond, p50, p95 }) => (
            <tr key={tills}>
              <th scope="row">{speed.tillsAt(tills)}</th>
              <td>
                {perSecond}
                <span className="lab-speed__bar" style={{ '--share': perSecond / fastest }} aria-hidden="true" />
              </td>
              <td>{Math.round(p50)} {speed.unit}</td>
              <td>{Math.round(p95)} {speed.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Card as="div" variant="outlined" className="lab-index">
        <h3 className="lab-index__title">{speed.report.title}</h3>
        <p>{speed.report.text(results)}</p>
        <dl className="lab-index__pair">
          {[['before', report.before], ['after', report.after]].map(([key, { ms, plan }]) => (
            <div key={key}>
              <dt>{speed.report[key]}</dt>
              <dd>
                <strong className="lab-index__ms">{speed.report.ms(ms)}</strong>
                <code className="lab-index__plan">{plan}</code>
              </dd>
            </div>
          ))}
        </dl>
        <p className="lab-note">{speed.report.cost(results)}</p>
      </Card>
      <p className="lab-note">{speed.machine(results)}</p>
    </>
  );
}

function Incident() {
  const { incident } = T;
  const parts = [
    ['impact', incident.impactTitle, incident.impact(results)],
    ['cause', incident.causeTitle, incident.cause],
    ['fix', incident.fixTitle, incident.fix(results)],
  ];
  return (
    <>
      <ol className="lab-timeline" aria-label={incident.timelineAria}>
        {results.incident.events.map((event) => (
          <li key={event.id} className={`lab-timeline__item lab-timeline__item--${event.id}`}>
            <span className="lab-timeline__time">{incident.at(event.at - incidentStart)}</span>
            <p>{incident.events[event.id](event)}</p>
          </li>
        ))}
      </ol>
      <div className="lab-after">
        {parts.map(([id, title, text]) => (
          <Card as="div" key={id} variant="outlined" className="lab-after__card">
            <h3 className="lab-after__title">{title}</h3>
            <p>{text}</p>
          </Card>
        ))}
      </div>
      <p className="lab-note">{incident.scripted}</p>
    </>
  );
}

// /labs/two-tills: a practice point-of-sale system, broken on purpose. Copy from TWO_TILLS_TEXT, every
// number from src/data/twoTillsLab.json, which lab/two-tills/run.mjs writes.
export default function TwoTillsPage() {
  const { design, failures, decisions, speed, threats, incident, limits, run, cta } = T;
  const sections = [design, failures, decisions, speed, threats, incident, limits, run];

  return (
    <article className="ui-page lab" aria-labelledby="lab-title">
      <SEO title={T.seo.title} description={T.seo.description} schemas={schemas} ogType="article" />
      <div className="lab__inner">
        <Link to={T.back.href} className="lab__back"><span aria-hidden="true">←</span> {T.back.label}</Link>

        <header className="lab__header">
          <ChapterHeader index={T.chapter.index} label={T.chapter.label} />
          <h1 id="lab-title" className="ui-chapter-title">
            {T.headline.lead} <span className="ui-chapter-title__soft">{T.headline.soft}</span>
          </h1>
          <p className="lab__intro">{T.intro}</p>
          <p className="lab-note">{T.notice}</p>
        </header>

        <dl className="lab-facts" aria-label={T.factsAria}>
          {T.facts(results).map(({ id, value, label }) => (
            <div key={id}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        <nav className="lab-toc" aria-label={T.toc}>
          <ol>
            {sections.map(({ id, short }) => <li key={id}><a href={`#${id}`}>{short}</a></li>)}
          </ol>
        </nav>

        <Section id={design.id} title={design.title} lead={design.lead}><Diagram /></Section>
        <Section id={failures.id} title={failures.title} lead={failures.lead}><Failures /></Section>

        <Section id={decisions.id} title={decisions.title} lead={decisions.lead}>
          <ol className="lab-decisions">
            {decisions.items(results).map(({ id, title, why, instead, cost }) => (
              <li key={id}>
                <details className="lab-decision">
                  <summary><h3>{title}</h3></summary>
                  <dl>
                    <div><dt>{decisions.why}</dt><dd>{why}</dd></div>
                    <div><dt>{decisions.instead}</dt><dd>{instead}</dd></div>
                    <div><dt>{decisions.cost}</dt><dd>{cost}</dd></div>
                  </dl>
                </details>
              </li>
            ))}
          </ol>
        </Section>

        <Section id={speed.id} title={speed.title} lead={speed.lead(results)}><Speed /></Section>

        <Section id={threats.id} title={threats.title} lead={threats.lead}><Threats /></Section>

        <Section id={incident.id} title={incident.title} lead={incident.lead(results)}><Incident /></Section>

        <Section id={limits.id} title={limits.title}>
          <ul className="lab-limits">
            {limits.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Section>

        <Section id={run.id} title={run.title} lead={run.text}>
          <div className="lab-run">
            <div className="lab-run__bar">
              <span>{run.commandLabel}</span>
              <CopyButton text={run.command} labels={run.copy} />
            </div>
            <pre tabIndex={0} role="region" aria-label={run.commandLabel}><code>{run.command}</code></pre>
          </div>
          <Button href={run.code.href} external variant="outline" trailing="↗" aria-label={`${run.code.label} (${run.code.aria})`}>
            {run.code.label}
          </Button>
        </Section>

        <ProjectCtaPanel heading={cta.heading} text={cta.text} request={cta.request} startLabel={cta.start} routeIds={cta.routeIds} />
      </div>
    </article>
  );
}
