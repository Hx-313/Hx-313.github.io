import { WELCOME_TEXT } from '../../../core/constants/welcome/welcomeText.js';
import { CONTACT_TEXT } from '../../../core/constants/contact/contactText.js';

// Pure decision tree for the Welcome Center. Steps: who → goal → (kind | facts) → route.
export const WELCOME_STORAGE_KEY = 'hx-welcome';
export const WELCOME_CATEGORY_EVENT = 'hx:welcome-category';
export const WELCOME_OPEN_EVENT = 'hx:welcome-open';
export const INITIAL_WELCOME_STATE = Object.freeze({ step: 'who', who: null });

const VISITORS = WELCOME_TEXT.who.options.map((option) => option.id);
const STEPS = ['who', 'goal', 'kind', 'facts'];

export function restoreWelcomeState(raw) {
  try {
    const value = JSON.parse(raw);
    if (STEPS.includes(value?.step) && (value.step === 'who' || VISITORS.includes(value.who))) {
      return { step: value.step, who: value.who ?? null };
    }
  } catch { /* fall through */ }
  return INITIAL_WELCOME_STATE;
}

export function stepNumber(state) {
  return state.step === 'who' ? 1 : state.step === 'goal' ? 2 : 3;
}

export function goalOptions(who) {
  return (WELCOME_TEXT.goal.order[who] ?? WELCOME_TEXT.goal.order.exploring)
    .map((id) => ({ id, label: WELCOME_TEXT.goal.options[id] }));
}

export function kindOptions() {
  return CONTACT_TEXT.projectCategories.map((label) => ({ id: label, label }));
}

// Returns the next state plus an optional route ({ target, note, category }).
export function chooseWelcomeOption(state, id) {
  if (state.step === 'who' && VISITORS.includes(id)) return { state: { step: 'goal', who: id } };
  if (state.step === 'goal' || state.step === 'facts') {
    if (id === 'facts') return { state: { ...state, step: 'facts' } };
    if (id === 'project') return { state: { ...state, step: 'kind' } };
    const route = WELCOME_TEXT.routes[id];
    if (route) return { state, route: { ...route } };
  }
  if (state.step === 'kind' && CONTACT_TEXT.projectCategories.includes(id)) {
    return { state, route: { ...WELCOME_TEXT.routes.project, category: id } };
  }
  return { state };
}

export function backWelcomeStep(state) {
  if (state.step === 'goal') return INITIAL_WELCOME_STATE;
  if (state.step === 'kind' || state.step === 'facts') return { ...state, step: 'goal' };
  return state;
}
