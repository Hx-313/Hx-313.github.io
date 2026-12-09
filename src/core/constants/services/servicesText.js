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
    path: 'hx313 / capabilities',
  },

  aria: {
    tablist: 'Service categories',
    panelPrefix: 'services',
  },

  // Each note links to the contact form with its service selected. contactCategory on an item is
  // the project-type option the form selects (one of CONTACT_TEXT.projectCategories).
  note: {
    cta: 'Ask about this →',
    ariaPrefix: 'Ask about',
  },

  tabs: [
    {
      id: 'mobile-apps',
      label: 'Mobile apps',
      items: [
        {
          id: 'mobile-app-development',
          contactCategory: 'Mobile app',
          name: 'Flutter + Native Apps',
          description: 'Customer-facing and internal mobile applications shaped around real workflows',
        },
        {
          id: 'app-revamping',
          contactCategory: 'Mobile app',
          name: 'App Revamping',
          description: 'Modernizing existing apps for clearer architecture, better performance, and smoother flows',
        },
        {
          id: 'performance-optimization',
          contactCategory: 'Mobile app',
          name: 'Performance Optimization',
          description: 'Speed and resource usage tuned for a smoother experience',
        },
        {
          id: 'app-deployment',
          contactCategory: 'Mobile app',
          name: 'App Delivery',
          description: 'Prepared, tested, and shipped to the App Store and Google Play',
        },
        {
          id: 'bug-fixes-maintenance',
          contactCategory: 'Mobile app',
          name: 'Stabilization',
          description: 'Ongoing support, troubleshooting, and the unglamorous work that keeps software dependable',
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
          name: 'Node.js Backend',
          description: 'APIs and server-side systems built to hold business state reliably',
        },
        {
          id: 'api-integration',
          contactCategory: 'Connect existing tools',
          name: 'API Integration',
          description: 'REST APIs and third-party services integrated cleanly',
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
          name: 'Connected Systems',
          description: 'Full products, not just apps — mobile, backend, dashboards, and integrations',
        },
        {
          id: 'ordering-pos-systems',
          contactCategory: 'Website or store',
          name: 'Ordering & POS Systems',
          description: 'Commerce workflows connecting ordering, terminals, admin tools, and backend services',
        },
      ],
    },
  ],
});
