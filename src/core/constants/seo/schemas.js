const SITE_URL = 'https://solithx.com';

// The host serves each pre-rendered page at its directory URL (/about/) and redirects /about there,
// so canonicals, schema URLs and the sitemap all use the trailing slash. A #fragment is kept.
export function pageUrl(path = '/') {
  const [pathname, hash] = path.split('#');
  const clean = !pathname || pathname === '/' ? '/' : pathname.endsWith('/') ? pathname : `${pathname}/`;
  return `${SITE_URL}${clean}${hash ? `#${hash}` : ''}`;
}
const AUTHOR_NAME = 'Hafiz Ali Abdullah';

// One entity for the person and one for the practice, shared by every page and by index.html,
// so answer engines tie the name, the brand, the skills and the base together.
export const PERSON_ID = `${SITE_URL}/#person`;
export const BUSINESS_ID = `${SITE_URL}/#business`;
const RAWALPINDI_ADDRESS = Object.freeze({
  '@type': 'PostalAddress',
  addressLocality: 'Rawalpindi',
  addressRegion: 'Punjab',
  addressCountry: 'PK',
});
const HOME_LOCATION = Object.freeze({ '@type': 'Place', name: 'Rawalpindi, Pakistan', address: RAWALPINDI_ADDRESS });
const PERSON_SAME_AS = Object.freeze([
  'https://www.linkedin.com/in/hafiz-ali-abdullah-660429207',
  'https://github.com/Hx-313',
  'https://www.upwork.com/freelancers/~0179945c6161e50e59',
  'https://www.instagram.com/ithx313/',
]);
// Global reach is the goal (owner, 2026-12-11): Rawalpindi is the base address, not a limit.
const AREA_SERVED = 'Worldwide';

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, url }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: pageUrl(url),
    })),
  };
}

export const profilePageSchema = Object.freeze({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  name: `${AUTHOR_NAME} — Flutter Developer`,
  url: SITE_URL,
  mainEntity: {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: AUTHOR_NAME,
    alternateName: 'HX313',
    jobTitle: 'Flutter Developer · Mobile Application Developer',
    url: SITE_URL,
    homeLocation: HOME_LOCATION,
    worksFor: { '@id': BUSINESS_ID },
    sameAs: PERSON_SAME_AS,
  },
});

export const personSchema = Object.freeze({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': PERSON_ID,
  name: AUTHOR_NAME,
  url: SITE_URL,
  jobTitle: 'Flutter Developer · Mobile Application Developer',
  homeLocation: HOME_LOCATION,
  worksFor: { '@id': BUSINESS_ID },
  sameAs: PERSON_SAME_AS,
});


export function softwareAppSchema(project) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: project.name,
    description: project.description,
    applicationCategory: 'MobileApplication',
    operatingSystem: project.platforms.join(', '),
    url: pageUrl(`/projects/${project.id}`),
    author: {
      '@type': 'Person',
      name: AUTHOR_NAME,
      url: SITE_URL,
    },
  };

  if (project.storeLinks?.googlePlay) {
    schema.downloadUrl = project.storeLinks.googlePlay;
    schema.installUrl = project.storeLinks.googlePlay;
  }

  return schema;
}

export const wosEntitySchemas = Object.freeze([
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'WOS — Restaurant Operating System',
    description:
      'Full-stack restaurant operating system connecting customer ordering, administration, ePOS terminals, and payment processing. Co-developed by Hafiz Ali Abdullah for Webticians; he built the ePOS end to end.',
    url: 'https://onlineorder.pk',
    sameAs: [pageUrl('/projects/wos'), 'https://onlineorder.pk/wos/admin'],
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Android, iOS',
    author: {
      '@type': 'Person',
      name: AUTHOR_NAME,
      url: SITE_URL,
      sameAs: [
        'https://www.linkedin.com/in/hafiz-ali-abdullah-660429207',
        'https://github.com/Hx-313',
        'https://www.upwork.com/freelancers/~0179945c6161e50e59',
      ],
    },
    creator: {
      '@type': 'Person',
      name: AUTHOR_NAME,
      url: SITE_URL,
    },
    provider: {
      '@type': 'Organization',
      name: 'Webticians',
      url: 'https://webticians.com',
    },
    mainEntityOfPage: pageUrl('/projects/wos'),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Webticians',
    url: 'https://webticians.com',
    description: 'Technology company. Client for WOS — a restaurant operating system developed by Hafiz Ali Abdullah.',
    subjectOf: {
      '@type': 'SoftwareApplication',
      name: 'WOS',
      url: 'https://onlineorder.pk',
      author: {
        '@type': 'Person',
        name: AUTHOR_NAME,
        url: SITE_URL,
      },
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: pageUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: pageUrl('/projects') },
      { '@type': 'ListItem', position: 3, name: 'WOS', item: pageUrl('/projects/wos') },
    ],
  },
]);

export function projectsItemListSchema(projectList) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Projects by ${AUTHOR_NAME}`,
    url: pageUrl('/projects'),
    itemListElement: projectList.map(({ name, id, detailHref }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      url: pageUrl(detailHref ?? `/projects#${id}`),
    })),
  };
}

// Open-source package page: the code entity, with the live pub.dev version and license.
export function softwareSourceCodeSchema(pkg) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: pkg.name,
    description: pkg.summary,
    url: pageUrl(pkg.detailHref),
    codeRepository: pkg.links.repo,
    programmingLanguage: 'Dart',
    runtimePlatform: 'Flutter',
    operatingSystem: pkg.platforms.join(', '),
    license: `https://opensource.org/licenses/${pkg.license}`,
    version: pkg.stats.version,
    datePublished: pkg.stats.published,
    downloadUrl: pkg.links.pub,
    sameAs: [pkg.links.pub, pkg.links.repo],
    author: {
      '@type': 'Person',
      name: AUTHOR_NAME,
      url: SITE_URL,
    },
  };
}

// /hire: the offer as a Service, provided by the site's Person, one entry per kind of build.
export function hireServiceSchema(builds) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Mobile app and backend development',
    serviceType: 'Mobile application development',
    url: pageUrl('/hire'),
    areaServed: AREA_SERVED,
    availableLanguage: 'English',
    provider: {
      '@type': 'ProfessionalService',
      '@id': BUSINESS_ID,
      name: 'Solithx',
      url: SITE_URL,
      address: RAWALPINDI_ADDRESS,
      founder: { '@type': 'Person', '@id': PERSON_ID, name: AUTHOR_NAME, jobTitle: 'Flutter Developer · Mobile Application Developer' },
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'What I build',
      itemListElement: builds.map(({ name, text }) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name, description: text },
      })),
    },
  };
}

export function faqSchema(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

// /guides/<slug>: a how-to is a TechArticle, a comparison an Article. Both name the author, the
// dates and the package they are about (plus the official plugin for comparisons).
export function guideArticleSchema(guide, pkg) {
  const packageEntity = {
    '@type': 'SoftwareSourceCode',
    name: pkg.name,
    url: pageUrl(pkg.detailHref),
    codeRepository: pkg.links.repo,
    programmingLanguage: 'Dart',
  };
  const about = guide.official
    ? [packageEntity, { '@type': 'SoftwareSourceCode', name: guide.official.name, url: guide.official.href, programmingLanguage: 'Dart' }]
    : packageEntity;

  return {
    '@context': 'https://schema.org',
    '@type': guide.kind === 'comparison' ? 'Article' : 'TechArticle',
    headline: guide.title,
    description: guide.description,
    url: pageUrl(`/guides/${guide.slug}`),
    mainEntityOfPage: pageUrl(`/guides/${guide.slug}`),
    inLanguage: 'en',
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    author: {
      '@type': 'Person',
      name: AUTHOR_NAME,
      url: SITE_URL,
    },
    about,
  };
}

// /labs/<name>: a practice project with its own code, written up as a TechArticle.
export function labArticleSchema({ title, description, path, date, code }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description,
    url: pageUrl(path),
    mainEntityOfPage: pageUrl(path),
    inLanguage: 'en',
    dateModified: date,
    author: { '@type': 'Person', '@id': PERSON_ID, name: AUTHOR_NAME, url: SITE_URL },
    about: { '@type': 'SoftwareSourceCode', name: title, codeRepository: code, programmingLanguage: 'JavaScript' },
  };
}

// /guides hub: every guide in page order.
export function guidesItemListSchema(name, guideList) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: pageUrl('/guides'),
    itemListElement: guideList.map(({ title, slug }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: title,
      url: pageUrl(`/guides/${slug}`),
    })),
  };
}
