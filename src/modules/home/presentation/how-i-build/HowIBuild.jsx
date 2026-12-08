import { HOW_I_BUILD_TEXT } from '../../../../core/constants/how-i-build/howIBuildText.js';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import Card from '../../../../shared/ui/Card.jsx';
import ToolIcon from './ToolIcons.jsx';
import './how-i-build.css';

// Chapter 06: the copy on the left, the tool grid on the right. Static tiles, no reveal state.
export default function HowIBuild() {
  return (
    <section id="how-i-build" className="build" aria-labelledby="how-i-build-heading" data-section="how-i-build">
      <div className="build-inner">
        <div className="build-copy">
          <ChapterHeader index={HOW_I_BUILD_TEXT.chapter.index} label={HOW_I_BUILD_TEXT.chapter.label} />
          <h2 id="how-i-build-heading" className="build-title">{HOW_I_BUILD_TEXT.headline}</h2>
          <p className="build-text">{HOW_I_BUILD_TEXT.paragraph}</p>
          <p className="build-note">{HOW_I_BUILD_TEXT.note}</p>
        </div>

        <ul className="build-grid" aria-label={HOW_I_BUILD_TEXT.aria.toolGrid}>
          {HOW_I_BUILD_TEXT.tools.map((tool) => (
            <Card key={tool.id} as="li" variant="outlined" className="build-tool" data-icon={tool.icon}>
              <span className="build-tool__icon" aria-hidden="true">
                <ToolIcon name={tool.icon} />
              </span>
              <span className="build-tool__name">{tool.name}</span>
              <span className="build-tool__kind">{tool.kind}</span>
            </Card>
          ))}
        </ul>
      </div>
    </section>
  );
}
