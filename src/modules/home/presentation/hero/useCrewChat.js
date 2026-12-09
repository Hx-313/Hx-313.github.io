import { useEffect, useState } from 'react';

const FIRST_LINE_MS = 1500;
const LINE_MS = 3600;

// Index value that shows the opening line of each speaker at once, without cycling.
export const CREW_CHAT_STATIC = -2;

/**
 * Steps through the crew's conversation, one line at a time, then rests for one beat and repeats.
 * Returns the index of the line being spoken: -1 before the first line and during the rest,
 * CREW_CHAT_STATIC when the visitor prefers reduced motion.
 * The timer only runs while the stage is on screen and the tab is visible.
 */
export function useCrewChat(stageRef, lineCount) {
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || lineCount === 0) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIndex(CREW_CHAT_STATIC);
      return undefined;
    }

    let timer = 0;
    let onScreen = false;
    let delay = FIRST_LINE_MS;

    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    const start = () => {
      if (timer || !onScreen || document.hidden) return;
      timer = window.setTimeout(() => {
        timer = 0;
        delay = LINE_MS;
        // One extra step past the last line is the rest, when nobody speaks.
        setIndex((current) => (current + 1 >= lineCount ? -1 : current + 1));
        start();
      }, delay);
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
  }, [stageRef, lineCount]);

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
