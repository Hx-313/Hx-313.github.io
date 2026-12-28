import { HOW_I_BUILD_TEXT } from '../../../../core/constants/how-i-build/howIBuildText.js';
import { UI_TEXT } from '../../../../core/constants/ui/uiText.js';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import Card from '../../../../shared/ui/Card.jsx';
import { PhoneFoldButton, usePhoneFold } from '../../../../shared/ui/PhoneFold.jsx';
import ToolIcon from './ToolIcons.jsx';
import './how-i-build.css';

const TOOLS_BY_ID = Object.fromEntries(HOW_I_BUILD_TEXT.tools.map((tool) => [tool.id, tool]));

// Chapter 06: the headline promises "every layer gets a tool", so the tools are shown as the stack
// itself: four numbered layers, top (what people touch) to bottom (the workbench). Static, no reveal state.
// On phones the four layers show first and the button opens their tools (how-i-build.css).
export default function HowIBuild() {
  const { fold, button } = usePhoneFold('build-layers');

  return (
    <section id="how-i-build" className="build" aria-labelledby="how-i-build-heading" data-section="how-i-build">
      <div className="build-inner" {...fold}>
        <div className="build-copy">
          <ChapterHeader index={HOW_I_BUILD_TEXT.chapter.index} label={HOW_I_BUILD_TEXT.chapter.label} />
          <h2 id="how-i-build-heading" className="build-title">{HOW_I_BUILD_TEXT.headline}</h2>
          <div className="build-aside">
            <p className="build-text">{HOW_I_BUILD_TEXT.paragraph}</p>
            <p className="build-note">{HOW_I_BUILD_TEXT.note}</p>
          </div>
        </div>

        <ol className="build-stack" aria-label={HOW_I_BUILD_TEXT.aria.stack}>
          {HOW_I_BUILD_TEXT.layers.map((layer) => (
            <Card key={layer.id} as="li" variant="outlined" className="build-layer">
              <div className={`build-layer__head build-layer__head--${layer.tone}`}>
                <span className="build-layer__index">{layer.index}</span>
                <h3 className="build-layer__name">{layer.name}</h3>
                <p className="build-layer__role">{layer.role}</p>
              </div>
              <ul className="build-layer__tools" aria-label={HOW_I_BUILD_TEXT.aria.layerTools(layer.name)}>
                {layer.tools.map((id) => {
                  const tool = TOOLS_BY_ID[id];
                  return (
                    <li key={tool.id} className="build-tool" data-icon={tool.icon}>
                      <span className="build-tool__icon" aria-hidden="true">
                        <ToolIcon name={tool.icon} />
                      </span>
                      <span className="build-tool__name">{tool.name}</span>
                      <span className="build-tool__kind">{tool.kind}</span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </ol>
        <PhoneFoldButton {...button} more={UI_TEXT.phoneFold.tools(HOW_I_BUILD_TEXT.tools.length)} />
      </div>
    </section>
  );
}
