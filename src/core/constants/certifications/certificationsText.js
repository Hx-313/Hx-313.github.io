export const CERTIFICATIONS_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '05', label: 'Certifications' }),

  headline: Object.freeze({
    lead: 'The work leaves',
    soft: 'a record.',
  }),

  description: 'The formal training behind the work: mobile development, Android, and the databases underneath.',

  // Row label by record category: achievements sit in the same list as certifications.
  kinds: Object.freeze({
    professional: 'Certification',
    personal: 'Achievement',
  }),

  status: Object.freeze({
    verified: 'Verified',
    documented: 'Documented',
  }),

  action: 'View credential',

  // Phone only: the list opens with the newest few and this button shows the rest.
  showAll: (count) => `Show all ${count}`,

  // Shown under the intro, counted from the records. The achievements clause drops out while the
  // list holds certifications only (owner pruned the school-era achievements, 2026-12-23).
  tally: (certifications, achievements) =>
    (achievements > 0
      ? `${certifications} certifications · ${achievements} achievements`
      : `${certifications} certifications`),

  aria: Object.freeze({
    section: 'Certifications and achievements',
    list: 'Certifications and achievements, newest first',
    credential: 'View credential:',
  }),
});
