import { Link } from 'react-router-dom';
import SEO from '../../shared/seo/SEO.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import Card from '../../shared/ui/Card.jsx';
import Button from '../../shared/ui/Button.jsx';
import { breadcrumbSchema, faqSchema, hireServiceSchema } from '../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import { HIRE_TEXT } from '../../core/constants/hire/hireText.js';
import './hire-page.css';

const { chapter, title, answer, ctas, aria, builds, steps, faq, closing } = HIRE_TEXT;

const hireSchemas = [
  breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: SEO_TEXT.hireCrumb, url: '/hire/' },
  ]),
  hireServiceSchema(builds.items),
  faqSchema(faq.items),
];

function Ctas() {
  return (
    <div className="hire-ctas">
      <Button variant="glossy" href={ctas.primary.href}>{ctas.primary.label}</Button>
      <Button variant="outline" href={ctas.secondary.href} external aria-label={`${ctas.secondary.label} (${aria.opensNewTab})`}>
        {ctas.secondary.label}
      </Button>
      <Button variant="outline" href={ctas.upwork.href} external aria-label={`${ctas.upwork.label} (${aria.opensNewTab})`}>
        {ctas.upwork.label}
      </Button>
    </div>
  );
}

export default function HirePage() {
  return (
    <>
      <SEO title={SEO_TEXT.hireTitle} description={SEO_TEXT.hireDescription} schemas={hireSchemas} />
      <div className="ui-page hire">
        <section className="hire-intro" aria-labelledby="hire-heading">
          <ChapterHeader index={chapter.index} label={chapter.label} />
          <h1 id="hire-heading" className="ui-chapter-title">
            {title.lead} <span className="ui-chapter-title__soft">{title.soft}</span>
          </h1>
          <p className="hire-answer">{answer}</p>
          <Ctas />
        </section>

        <section className="hire-block" aria-label={aria.builds}>
          <h2 className="hire-heading">{builds.heading}</h2>
          <ul className="hire-builds">
            {builds.items.map((item) => (
              <Card as="li" key={item.id} variant="filled" tone={item.tone} className="hire-build">
                <h3 className="hire-build__name">{item.name}</h3>
                <p className="hire-build__text">{item.text}</p>
                <Link className="hire-build__proof" to={item.proof.href}>{item.proof.label}</Link>
              </Card>
            ))}
          </ul>
        </section>

        <section className="hire-block" aria-label={aria.steps}>
          <h2 className="hire-heading">{steps.heading}</h2>
          <ol className="hire-steps">
            {steps.items.map((step, index) => (
              <li key={step.id} className="hire-step">
                <span className="hire-step__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="hire-step__name">{step.name}</h3>
                <p className="hire-step__text">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="hire-block" aria-label={aria.faq}>
          <h2 className="hire-heading">{faq.heading}</h2>
          <div className="hire-faq">
            {faq.items.map((item) => (
              <Card key={item.question} variant="outlined" className="hire-faq__item">
                <h3 className="hire-faq__question">{item.question}</h3>
                <p className="hire-faq__answer">{item.answer}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="hire-block hire-closing" aria-labelledby="hire-closing-heading">
          <h2 id="hire-closing-heading" className="hire-heading">{closing.heading}</h2>
          <p className="hire-closing__text">{closing.text}</p>
          <Ctas />
        </section>
      </div>
    </>
  );
}
