import { assetPath } from '../../../shared/assetPath.js';

function deepFreeze(value) {
  Object.keys(value).forEach((key) => {
    const nestedValue = value[key];
    if (nestedValue && typeof nestedValue === 'object' && !Object.isFrozen(nestedValue)) {
      deepFreeze(nestedValue);
    }
  });

  return Object.freeze(value);
}

export const SERVICES_TEXT = deepFreeze({
  label: 'Capabilities',
  chapter: { index: '03', label: 'Capabilities' },

  headline: {
    lead: 'Full products,',
    soft: 'not just apps.',
  },

  // The process window's title-bar path; the active tab id is appended.
  window: {
    path: 'solithx / capabilities',
  },

  aria: {
    tablist: 'Service categories',
    panelPrefix: 'services',
  },

  // Each note links to the contact form with its service selected. contactCategory on an item is
  // the project-type option the form selects (one of CONTACT_TEXT.projectCategories).
  note: {
    cta: 'Scope this →',
    ariaPrefix: 'Scope',
    previewHint: 'Hover to preview',
    compareHint: 'Before / After',
  },

  tabs: [
    {
      id: 'mobile-apps',
      label: 'Mobile apps',
      items: [
        {
          id: 'mobile-app-development',
          contactCategory: 'Mobile app',
          name: 'Flutter & Native Apps',
          description:
            'Production Android and iOS apps from one Flutter codebase — or native Android — built for daily real-world use',
          preview: {
            kind: 'app',
            image: assetPath('/assets/shots/habit-tracker/screen-2.webp'),
            label: 'Habit Tracker',
          },
        },
        {
          id: 'app-revamping',
          contactCategory: 'Mobile app',
          name: 'Codebase Rescue & Revamp',
          description:
            'Taking over stalled or messy Flutter apps, untangling architecture, and getting delayed releases back on track',
          preview: {
            kind: 'compare',
            before: assetPath('/assets/shots/speak-and-translate/before-revamp.webp'),
            after: assetPath('/assets/shots/speak-and-translate/chat.webp'),
            beforeLabel: 'Before',
            afterLabel: 'After',
            label: 'Speak & Translate revamp',
          },
        },
        {
          id: 'performance-optimization',
          contactCategory: 'Mobile app',
          name: 'Speed & Offline Performance',
          description:
            'Fixing UI jank, slow startups, memory leaks, and heavy offline workloads so users stay in the app',
          preview: {
            kind: 'app',
            image: assetPath('/assets/shots/nextep-vpn/screen-5.webp'),
            label: 'Nextep VPN',
          },
        },
        {
          id: 'app-deployment',
          contactCategory: 'Mobile app',
          name: 'Store Release & CI/CD',
          description:
            'Signing, compliance, TestFlight and Play Console rollouts, and automated pipelines without review headaches',
          preview: {
            kind: 'app',
            image: assetPath('/assets/shots/readmate/home.webp'),
            label: 'ReadMate',
          },
        },
        {
          id: 'bug-fixes-maintenance',
          contactCategory: 'Mobile app',
          name: 'White-Label Sprints & Support',
          description:
            'Plugging directly into software agencies for overflow sprints, or keeping shipped apps stable post-launch',
          preview: {
            kind: 'app',
            image: assetPath('/assets/shots/habit-tracker/screen-14.webp'),
            label: 'Habit Tracker · Finances',
          },
        },
      ],
    },
    {
      id: 'nodejs-backend',
      label: 'Node.js backend',
      items: [
        {
          id: 'backend-development',
          contactCategory: 'Business tool',
          name: 'Node.js APIs & Backends',
          description:
            'Production Node.js and Express services on PostgreSQL, MySQL, MongoDB, or Firebase built to hold business state reliably',
        },
        {
          id: 'api-integration',
          contactCategory: 'Connect existing tools',
          name: 'Payments, Auth & API Integrations',
          description:
            'Payments, webhooks, notifications, and third-party services wired cleanly with zero brittle workarounds',
        },
      ],
    },
    {
      id: 'connected-systems',
      label: 'Connected systems',
      items: [
        {
          id: 'saas-product-development',
          contactCategory: 'Business tool',
          name: 'End-to-End SaaS & Admin Panels',
          description:
            'Mobile apps, Node.js backends, and dashboards shipped as one system — no stitching multiple freelancers together',
        },
        {
          id: 'ordering-pos-systems',
          contactCategory: 'Website or store',
          name: 'Ordering & Multi-Branch POS',
          description:
            'Proven commerce architecture linking customer ordering apps, ePOS terminals, staff tools, and backend services',
        },
      ],
    },
  ],
});
