import { useEffect, useState } from 'react';

const FIRST_LINE_MS = 1500;
const REST_MS = 3200;

// Index value that shows the opening line of each speaker at once, without cycling.
export const CREW_CHAT_STATIC = -2;

/** How long a line stays up: a quick jab clears fast, a full sentence gets time to be read. */
export const holdFor = (text) => Math.min(4200, 1500 + text.length * 55);

/**
 * Steps through the crew's conversation, one line at a time, then rests and repeats.
 * Returns the index of the line being spoken: -1 before the first line and during the rest,
 * CREW_CHAT_STATIC when the visitor prefers reduced motion.
 * The timer only runs while the stage is on screen and the tab is visible.
 */
export function useCrewChat(stageRef, lines) {
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || lines.length === 0) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIndex(CREW_CHAT_STATIC);
      return undefined;
    }

    let timer = 0;
    let onScreen = false;
    let current = -1;
    let started = false;

    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    const start = () => {
      if (timer || !onScreen || document.hidden) return;
      const silence = started ? REST_MS : FIRST_LINE_MS;
      timer = window.setTimeout(() => {
        timer = 0;
        started = true;
        // One extra step past the last line is the rest, when nobody speaks.
        current = current + 1 >= lines.length ? -1 : current + 1;
        setIndex(current);
        start();
      }, current === -1 ? silence : holdFor(lines[current].text));
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start(); else stop();
    }, { threshold: 0.2 });
    const onVisibility = () => (document.hidden ? stop() : start());

    observer.observe(stage);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stageRef, lines]);

  return index;
}

/** The text a speaker's bubble holds (its latest line so far) and whether it is showing now. */
export function crewBubble(lines, index, who) {
  if (index === CREW_CHAT_STATIC) {
    const first = lines.find((line) => line.who === who);
    return { text: first?.text ?? '', visible: Boolean(first) };
  }
  for (let i = Math.min(index, lines.length - 1); i >= 0; i -= 1) {
    if (lines[i].who === who) return { text: lines[i].text, visible: i === index };
  }
  return { text: '', visible: false };
}

/** The face a mascot wears right now: its own `mood` while speaking, the line's `listener` face otherwise. */
export function crewMood(lines, index, who, fallback) {
  const line = index >= 0 ? lines[index] : undefined;
  if (!line) return fallback;
  return (line.who === who ? line.mood : line.listener) ?? fallback;
}
