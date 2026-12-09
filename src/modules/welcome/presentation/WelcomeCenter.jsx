import { useCallback, useEffect, useRef, useState } from 'react';
import { WELCOME_TEXT } from '../../../core/constants/welcome/welcomeText.js';
import { Aero, Dash } from '../../../shared/mascots/index.js';
import Button from '../../../shared/ui/Button.jsx';
import {
  INITIAL_WELCOME_STATE, WELCOME_CATEGORY_EVENT, WELCOME_OPEN_EVENT, WELCOME_STORAGE_KEY,
  backWelcomeStep, chooseWelcomeOption, goalOptions, kindOptions, restoreWelcomeState, stepNumber,
} from '../domain/welcomeFlow.js';
import './welcome.css';

const HIGHLIGHT_MS = 2400;
const TOTAL_STEPS = 3;

function stepView(state) {
  const { who, goal, kind, facts } = WELCOME_TEXT;
  if (state.step === 'goal') return { speaker: goal.speaker, expression: 'pointing', prompt: goal.prompts[state.who], options: goalOptions(state.who) };
  if (state.step === 'kind') return { speaker: kind.speaker, expression: 'thinking', prompt: kind.prompt, options: kindOptions() };
  if (state.step === 'facts') return { speaker: facts.speaker, expression: 'happy', prompt: facts.prompt, facts: facts.items, options: goalOptions(state.who).filter((o) => o.id !== 'facts') };
  return { speaker: who.speaker, expression: 'idle', prompt: who.prompt, options: who.options };
}

function guideTo(route) {
  const target = document.getElementById(route.target);
  if (!target) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  target.setAttribute('data-welcome-focus', '');
  window.setTimeout(() => target.removeAttribute('data-welcome-focus'), HIGHLIGHT_MS);
  if (route.category) window.dispatchEvent(new CustomEvent(WELCOME_CATEGORY_EVENT, { detail: { category: route.category } }));
}

export default function WelcomeCenter() {
  const dialogRef = useRef(null);
  const launcherRef = useRef(null);
  const pendingRoute = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [state, setState] = useState(INITIAL_WELCOME_STATE);
  const { dialog, launcher } = WELCOME_TEXT;

  useEffect(() => {
    setState(restoreWelcomeState(window.sessionStorage.getItem(WELCOME_STORAGE_KEY)));
  }, []);

  useEffect(() => {
    window.sessionStorage.setItem(WELCOME_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    setIsOpen(true);
  }, []);

  // The hero crew (and any other entry point) opens it through a window event.
  useEffect(() => {
    window.addEventListener(WELCOME_OPEN_EVENT, open);
    return () => window.removeEventListener(WELCOME_OPEN_EVENT, open);
  }, [open]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    const route = pendingRoute.current;
    pendingRoute.current = null;
    if (route) window.requestAnimationFrame(() => guideTo(route));
    else launcherRef.current?.focus();
  }, []);

  const choose = useCallback((id) => {
    const result = chooseWelcomeOption(state, id);
    setState(result.state);
    if (result.route) {
      pendingRoute.current = result.route;
      dialogRef.current?.close();
    }
  }, [state]);

  const view = stepView(state);
  const Speaker = view.speaker === 'dash' ? Dash : Aero;
  const speakerName = view.speaker === 'dash' ? dialog.dashLabel : dialog.aeroLabel;

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className="welcome-launcher"
        aria-label={launcher.aria}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={open}
      >
        <Dash size={32} animated={false} className="welcome-launcher__mascot" />
        <span className="welcome-launcher__label">{launcher.label}</span>
      </button>

      <dialog ref={dialogRef} className="welcome-dialog" aria-labelledby="welcome-title" aria-describedby="welcome-prompt" onClose={handleClose}>
        <div className="welcome-dialog__head">
          <h2 id="welcome-title" className="welcome-dialog__title">{dialog.title}</h2>
          <button type="button" className="welcome-dialog__close" aria-label={dialog.closeAria} onClick={() => dialogRef.current?.close()}>
            <span aria-hidden="true">{dialog.closeIcon}</span>
          </button>
        </div>

        <div className="welcome-dialog__speech">
          <Speaker size={72} expression={view.expression} animated={isOpen} className="welcome-dialog__mascot" />
          <div className="welcome-dialog__bubble">
            <span className="welcome-dialog__speaker">{speakerName}</span>
            <p id="welcome-prompt" aria-live="polite">{view.prompt}</p>
            {view.facts && (
              <ul className="welcome-dialog__facts">
                {view.facts.map((fact) => <li key={fact}>{fact}</li>)}
              </ul>
            )}
          </div>
        </div>

        <ul className="welcome-dialog__options">
          {view.options.map((option) => (
            <li key={option.id}>
              <Button variant="outline" className="welcome-dialog__option" onClick={() => choose(option.id)}>{option.label}</Button>
            </li>
          ))}
        </ul>

        <div className="welcome-dialog__foot">
          <span className="welcome-dialog__progress">{dialog.progress(stepNumber(state), TOTAL_STEPS)}</span>
          {state.step !== 'who' && (
            <span className="welcome-dialog__nav">
              <Button variant="outline" size="sm" onClick={() => setState(backWelcomeStep(state))}>{dialog.back}</Button>
              <Button variant="outline" size="sm" onClick={() => setState(INITIAL_WELCOME_STATE)}>{dialog.restart}</Button>
            </span>
          )}
        </div>
      </dialog>
    </>
  );
}
