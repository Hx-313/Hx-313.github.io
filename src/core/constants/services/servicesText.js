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

  tabs: [
    {
      id: 'mobile-apps',
      label: 'Mobile apps',
      items: [
        {
          id: 'mobile-app-development',
          name: 'Flutter + Native Apps',
          description: 'Customer-facing and internal mobile applications shaped around real workflows',
        },
        {
          id: 'app-revamping',
          name: 'App Revamping',
          description: 'Modernizing existing apps for clearer architecture, better performance, and smoother flows',
        },
        {
          id: 'performance-optimization',
          name: 'Performance Optimization',
          description: 'Speed and resource usage tuned for a smoother experience',
        },
        {
          id: 'app-deployment',
          name: 'App Delivery',
          description: 'Prepared, tested, and shipped to the App Store and Google Play',
        },
        {
          id: 'bug-fixes-maintenance',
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
          name: 'Node.js Backend',
          description: 'APIs and server-side systems built to hold business state reliably',
        },
        {
          id: 'api-integration',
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
          name: 'Connected Systems',
          description: 'Full products, not just apps — mobile, backend, dashboards, and integrations',
        },
        {
          id: 'ordering-pos-systems',
          name: 'Ordering & POS Systems',
          description: 'Commerce workflows connecting ordering, terminals, admin tools, and backend services',
        },
      ],
    },
  ],
});
