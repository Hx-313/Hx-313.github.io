// Pruned to the professional credentials that back the Flutter-first positioning (owner, 2026-12-23).
// The school-era achievements and the Google Cloud lab were retired; their certificate images and
// thumbnails stay in public/assets/certifications/ in case they are ever wanted back.
const assets = Object.freeze({
  certiportJava: '/assets/certifications/Cert5816324103-1.webp',
  courseraGg: '/assets/certifications/Coursera GG2Y2MZOL6ZU-1.webp',
  courseraTu: '/assets/certifications/Coursera TUZAVQAMZ1G1-1.webp',
  navttc: '/assets/certifications/navttc-1.webp',
});

// The card shows a 480px thumbnail (public/assets/certifications/thumbs/); the link opens the full credential.
const thumbOf = (src) => src.replace('/assets/certifications/', '/assets/certifications/thumbs/')
  .replace(/[^/]+\.webp$/, (file) => file.toLowerCase().replace(/\.webp$/, '').replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '') + '.webp');
const preview = (src, alt) => Object.freeze({ type: 'image', src, thumb: thumbOf(src), alt });
const credential = (href) => Object.freeze({ type: 'image', href });
const record = (value) => Object.freeze({ ...value });

// Newest first. The list still labels records by kind, so an achievement can be woven back in
// (owner: woven in, no separate block) without changing the section.
export const CERTIFICATION_RECORDS = Object.freeze([
  record({
    category: 'professional',
    id: 'ibm-flutter-dart-mobile-apps',
    title: 'Flutter and Dart: Developing iOS, Android, and Mobile Apps',
    issuer: 'IBM and Coursera',
    date: 'Issued June 11, 2025',
    issuerMark: 'IBM',
    identifier: 'GG2Y2MZOL6ZU',
    preview: preview(assets.courseraGg, 'IBM and Coursera certificate for Flutter and Dart mobile app development'),
    document: credential(assets.courseraGg),
    status: 'verified',
    tone: 'sky',
  }),
  record({
    category: 'professional',
    id: 'ibm-introduction-mobile-app-development',
    title: 'Introduction to Mobile App Development',
    issuer: 'IBM and Coursera',
    date: 'Issued June 11, 2025',
    issuerMark: 'IBM',
    identifier: 'TUZAVQAMZ1G1',
    preview: preview(assets.courseraTu, 'IBM and Coursera certificate for introduction to mobile app development'),
    document: credential(assets.courseraTu),
    status: 'verified',
    tone: 'sky',
  }),
  record({
    id: 'certiport-java',
    category: 'professional',
    title: 'Java',
    issuer: 'Certiport',
    date: 'Issued March 14, 2025',
    issuerMark: 'CP',
    identifier: 'UoE5-s4Na',
    preview: preview(assets.certiportJava, 'Certiport Java certification awarded to Hafiz Ali Abdullah'),
    document: credential(assets.certiportJava),
    status: 'verified',
    tone: 'pink',
  }),
  record({
    id: 'navttc-android-java-database',
    category: 'professional',
    title: 'Android Java and Database',
    issuer: 'NAVTTC',
    date: 'Completed October 15, 2024',
    issuerMark: 'NAV',
    identifier: 'Prime Minister’s Youth Skills Development Program',
    preview: preview(assets.navttc, 'NAVTTC Android Java and Database certificate'),
    document: credential(assets.navttc),
    status: 'verified',
    tone: 'lime',
  }),
]);
