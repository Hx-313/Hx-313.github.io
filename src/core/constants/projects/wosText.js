export const WOS_TEXT = Object.freeze({
  nav: Object.freeze({
    aria: 'Project navigation',
    backLabel: 'Back to projects',
    backHref: '/projects/',
  }),
  hero: Object.freeze({
    kicker: 'Case Study',
    client: 'Webticians',
    title: 'WOS',
    subtitle: 'Restaurant Operating System',
    description:
      'A full-stack ordering and operations platform connecting customer ordering, admin management, ePOS terminals, and kitchen display — deployed across 30+ restaurants in three countries.',
    stats: Object.freeze([
      { value: '30+', label: 'Restaurants' },
      { value: '4', label: 'Surfaces' },
      { value: '0%', label: 'Commission' },
      { value: '3', label: 'Countries' },
    ]),
    live: Object.freeze({ label: 'See it live', href: 'https://onlineorder.pk', aria: 'opens in a new tab' }),
    image: Object.freeze({
      src: '/assets/wos/hero.webp',
      alt: 'WOS restaurant operating system shown across admin laptop, tablets, phone, and payment terminal',
      width: 1672,
      height: 941,
    }),
  }),
  problem: Object.freeze({
    heading: 'The Problem',
    lead: 'Restaurants were losing 15–30% of every order to third-party platforms — and getting nothing back.',
    points: Object.freeze([
      'No direct relationship with customers — platforms owned all ordering data',
      'Commission-heavy model eroded margins on every delivery order',
      'No branded online presence; restaurants appeared only inside aggregator apps',
      'Orders managed through paper or generic POS with no kitchen coordination',
    ]),
  }),
  role: Object.freeze({
    heading: 'My Role',
    title: 'Flutter & Backend Developer (co-developer)',
    client: 'Webticians, Pakistan',
    aria: 'Responsibilities on this project',
    // Who built what, confirmed by the owner on 2026-12-29. Don't widen a "co-developed" row.
    credit: Object.freeze({
      caption: 'What I built, part by part',
      part: 'Part of WOS',
      mine: 'My work',
      labels: Object.freeze({ sole: 'Built on my own', shared: 'Co-developed' }),
      rows: Object.freeze([
        { id: 'epos', part: 'ePOS', work: 'sole' },
        { id: 'kds', part: 'Kitchen display (KDS)', work: 'sole' },
        { id: 'admin', part: 'Admin panel', work: 'shared' },
        { id: 'terminal', part: 'Order terminal', work: 'shared' },
        { id: 'customer', part: 'Customer ordering', work: 'shared' },
      ]),
    }),
    scope: Object.freeze([
      'Co-developed the platform: customer ordering, administration, ePOS, order terminal and kitchen display (KDS)',
      'Built the ePOS end to end: the Flutter app plus its complete Node.js and MySQL backend for orders, payments and receipts',
      'Designed the MySQL schema and REST APIs that connect the ePOS to the admin panel, customer ordering and the KDS',
      'Built major areas of the Flutter web admin panel: partners, outlets, products, locations and delivery pricing',
      'Built the KDS on my own, with its station workflows (head, line, counter), and co-developed the order-terminal app',
    ]),
  }),
  architecture: Object.freeze({
    heading: 'System Architecture',
    description: 'Four interconnected surfaces. One shared backend.',
    backend: Object.freeze({ label: 'One shared backend', text: 'Node.js and MySQL. Every surface talks to it, and new orders are pushed to the kitchen over WebSocket.' }),
    layers: Object.freeze([
      {
        id: 'customer',
        label: 'Customer Ordering',
        description:
          'Branded website and Android/iOS apps. Customers browse menus, place orders, and pay directly — no aggregator in the loop.',
      },
      {
        id: 'admin',
        label: 'Admin Dashboard',
        description:
          'Restaurant owners configure menus, view analytics, manage branches, and control staff access from a web dashboard.',
      },
      {
        id: 'epos',
        label: 'ePOS Terminal',
        description:
          'Counter-facing point-of-sale on tablet. Walk-in orders, table management, and payment processing in one screen.',
      },
      {
        id: 'kitchen',
        label: 'Kitchen Display',
        description:
          'Orders land instantly on the kitchen screen with ticket status, priority flags, and preparation timers.',
      },
    ]),
  }),
  surfaces: Object.freeze({
    heading: 'Product Surfaces',
    aria: 'WOS product surface screenshots',
    live: 'Live',
    liveAria: 'view live',
    items: Object.freeze([
      {
        id: 'admin',
        label: 'Admin Panel',
        caption: 'Restaurant management dashboard — menus, orders, analytics',
        image: '/assets/wos/epos-dark-mode-menu.webp',
        href: 'https://onlineorder.pk/wos/admin',
      },
      {
        id: 'epos',
        label: 'ePOS Terminal',
        caption: 'Counter-facing point-of-sale on desktop',
        image: '/assets/wos/epos-desktop.webp',
        href: 'https://onlineorder.pk/epos',
      },
      {
        id: 'terminal',
        label: 'Order Terminal',
        caption: 'Tablet-based order receipt and kitchen dispatch',
        image: '/assets/wos/terminal-1.webp',
        href: null,
      },
      {
        id: 'customer',
        label: 'Customer Web',
        caption: 'Branded ordering site — West Coast Coffee, Islamabad',
        image: '/assets/wos/customer-web.webp',
        href: 'https://westcoastcoffee.pk/',
      },
    ]),
  }),
  engineering: Object.freeze({
    heading: 'Engineering Decisions',
    decisions: Object.freeze([
      {
        id: 'web-pos',
        title: 'Web-first POS',
        body: 'Running the ePOS in the browser eliminated hardware lock-in and the deployment friction of native terminal software. A tablet with Chrome is all a restaurant needs.',
      },
      {
        id: 'realtime',
        title: 'Real-time order pipeline',
        body: 'WebSocket-based push from customer order to kitchen display. Orders appear on the kitchen screen in under a second — no polling, no manual refresh.',
      },
      {
        id: 'multitenant',
        title: 'Multi-tenant architecture',
        body: 'One deployment serves all restaurants. Each tenant gets isolated data, their own ordering domain, and independent menu and staff management.',
      },
      {
        id: 'commission',
        title: '0% commission model',
        body: 'WOS charges a flat monthly fee, not a cut per order. A restaurant doing PKR 125K/month in direct sales keeps the entire margin — vs. losing 15–30% to a platform.',
      },
    ]),
  }),
  outcomes: Object.freeze({
    heading: 'Verified Outcomes',
    intro: 'Active WOS clients. Sales figures are as published on onlineorder.pk.',
    scale: Object.freeze([
      { value: '30+', label: 'Restaurants live' },
      { value: '12+', label: 'Cities in Pakistan' },
      { value: 'PK · UK · USA', label: 'Countries served' },
    ]),
    clients: Object.freeze([
      {
        id: 'kpfc',
        name: 'Kentucky Pizza & Fried Chicken',
        location: 'Wah Cantt · 2 branches',
        stats: Object.freeze([
          { value: 'PKR 879K', label: 'direct sales in 2 months' },
          { value: 'PKR 300K+', label: 'commission kept' },
          { value: '+30%', label: 'order growth' },
        ]),
      },
      {
        id: 'westcoast',
        name: 'The West Coast Coffee',
        location: 'PECHS Block 4, Karachi',
        stats: Object.freeze([
          { value: 'Own site', label: 'branded ordering website' },
          { value: 'Delivery', label: 'orders straight to the café' },
        ]),
      },
      {
        id: 'crisp',
        name: 'Crisp n Spice',
        location: 'Pakistan',
        stats: Object.freeze([
          { value: 'PKR 75K', label: 'monthly direct sales' },
          { value: '24/7', label: 'ordering availability' },
        ]),
      },
    ]),
  }),
  liveProduct: Object.freeze({
    heading: 'Live Product',
    description: 'WOS is in active production. These surfaces are available to explore.',
    aria: 'Live WOS product links',
    links: Object.freeze([
      { id: 'platform', label: 'Live ordering platform', href: 'https://onlineorder.pk' },
      { id: 'admin', label: 'Admin dashboard', href: 'https://onlineorder.pk/wos/admin' },
      { id: 'epos', label: 'ePOS terminal', href: 'https://onlineorder.pk/epos' },
      { id: 'westcoast', label: 'West Coast Coffee (client site)', href: 'https://westcoastcoffee.pk/' },
      { id: 'webticians', label: 'Webticians', href: 'https://webticians.com' },
    ]),
  }),
  cta: Object.freeze({
    heading: 'You built the business. Who is helping you run it?',
    body: 'I build the software behind the counter: customer apps, staff terminals and the backend that keeps them in step through a dinner rush. Tell me what your hardest hour looks like.',
  }),
});
