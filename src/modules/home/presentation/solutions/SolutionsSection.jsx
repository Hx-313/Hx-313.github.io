import { SOLUTIONS_TEXT } from '../../../../core/constants/solutions/solutionsText.js';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import './solutions.css';

// Chapter 04: a numbered list of the domains the same stack serves.
export default function SolutionsSection() {
  return (
    <section id="solutions" className="domains" aria-labelledby="solutions-heading" data-section="solutions">
      <div className="domains-inner">
        <ChapterHeader index={SOLUTIONS_TEXT.chapter.index} label={SOLUTIONS_TEXT.chapter.label} />

        <div className="domains-header">
          <h2 id="solutions-heading" className="ui-chapter-title domains-title">
            {SOLUTIONS_TEXT.headline.lead}{' '}
            <span className="ui-chapter-title__soft">{SOLUTIONS_TEXT.headline.soft}</span>
          </h2>
          <p className="domains-intro">{SOLUTIONS_TEXT.intro}</p>
        </div>

        <ol className="domains-list" aria-label={SOLUTIONS_TEXT.aria.list}>
          {SOLUTIONS_TEXT.items.map((domain) => (
            <li key={domain.number} className="domains-row">
              <span className="domains-row__number" aria-hidden="true">{domain.number}</span>
              <h3 className="domains-row__title">{domain.title}</h3>
              <p className="domains-row__text">{domain.description}</p>
              <span className="domains-row__tags">{domain.tags}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
