import { packageLinks } from '../core/constants/links.js';
import { assetPath } from '../shared/assetPath.js';
import pubStats from './pubStats.json' with { type: 'json' };

// Open-source Flutter packages published on pub.dev. Each record is a `kind: 'package'` project
// at /projects/<pub-name>. Live numbers (version, points, likes, downloads) come from
// src/data/pubStats.json, refreshed by scripts/fetch-pub-stats.mjs before every build.
// `leadGuide` (optional) puts one how-to right under the hero, for a package whose readers mostly want the steps.
// Copy here is original: it describes the package, it does not reproduce the README.

const stats = (pubName) => pubStats.packages[pubName];

// Decorative 3D art for the package card (no screenshots exist for a library): first image is the
// large centre piece, then left and right. Microsoft Fluent UI Emoji, MIT: public/assets/packages/art/LICENSE.txt.
const art = (...names) => Object.freeze(names.map((name) => assetPath(`/assets/packages/art/${name}.webp`)));

export const packages = [
  {
    id: 'smart_google_ads',
    kind: 'package',
    name: 'smart_google_ads',
    category: 'Monetisation · Flutter package',
    type: 'Open source · Dart',
    status: 'published',
    tone: 'lime',
    art: art('loudspeaker', 'chart_increasing', 'money_bag'),
    summary:
      'Lifecycle-safe Google Mobile Ads for Flutter: consent, age policy, Remote Config and ready-made ad widgets behind one bootstrap call.',
    description:
      'A Flutter package that puts the operational side of Google Mobile Ads in one place: UMP consent before the first request, age-restricted treatment and content-rating settings, ad unit IDs and frequency rules from Firebase Remote Config, and banner, interstitial and rewarded helpers that follow the widget lifecycle.',
    problem:
      'Google Mobile Ads is easy to add and hard to run well. Consent has to be collected before the first request, age and content-rating settings have to match the store listing, interstitials need frequency caps, and ad unit IDs differ per platform and per release. That logic was rewritten and re-debugged in every ad-supported app I shipped. smart_google_ads is that logic, extracted once and kept under test.',
    role: 'Author & maintainer',
    tech: 'Dart, Flutter, Google Mobile Ads SDK',
    toolsLabel: 'Scope',
    tools: 'SDK bootstrap · UMP consent · Remote Config · ad widgets',
    platforms: ['Android', 'iOS'],
    license: 'MIT',
    requires: 'Flutter · Android minSdk 24 · iOS 13+',
    links: packageLinks.smart_google_ads,
    detailHref: '/projects/smart_google_ads/',
    stats: stats('smart_google_ads'),
    features: [
      { title: 'One bootstrap', text: 'AdsBootstrap.init wires the SDK, consent, policy flags and Remote Config in a single call at app start.' },
      { title: 'Consent built in', text: 'An optional UMP consent flow runs before any ad request leaves the device, with a hook to reset it from settings.' },
      { title: 'Age and policy settings', text: 'Age-restricted treatment and the maximum content rating travel together as AdsPolicyOptions, matched to the store listing.' },
      { title: 'Remote Config aware', text: 'Ad unit IDs and frequency rules can be read from Firebase Remote Config keys, so a misbehaving unit is swapped without a release.' },
      { title: 'Interstitials with manners', text: 'Screen-visit counting and show-before-navigation helpers put interstitials at natural breaks instead of on every tap.' },
      { title: 'Banner widget', text: 'SmartBannerAdWidget loads, sizes and disposes with the widget tree, so no banner outlives its screen.' },
    ],
    quickStart: [
      { text: 'Add the package to your app.', code: 'flutter pub add smart_google_ads' },
      { text: 'Call the bootstrap once before runApp with your ad unit IDs and the consent and policy options you need.', code: 'AdsBootstrap.init' },
      { text: 'Place a banner where it belongs; it follows the screen lifecycle on its own.', code: 'SmartBannerAdWidget' },
      { text: 'Use the service for interstitials and rewarded ads at screen visits or before navigation.', code: 'AdsService.instance' },
    ],
    useCases: [
      'Free apps that rely on banner and interstitial revenue.',
      'Apps distributed in the EEA and UK that must collect consent before the first request.',
      'Family and education apps that have to get age and content-rating settings right.',
      'Teams that tune ad placement and unit IDs from Remote Config without shipping a build.',
    ],
    platformSupport: [
      { platform: 'Android', level: 'full', support: 'Supported', notes: 'minSdk 24 or later.' },
      { platform: 'iOS', level: 'full', support: 'Supported', notes: 'iOS 13 or later.' },
      { platform: 'Web and desktop', level: 'none', support: 'Not supported', notes: 'The Google Mobile Ads SDK is mobile-only.' },
    ],
    faq: [
      { question: 'Does it replace google_mobile_ads?', answer: 'No. It sits on top of the official SDK and adds the consent, policy and lifecycle layer around it.' },
      { question: 'Can I skip the consent flow?', answer: 'Yes. The UMP consent flow is optional; turn it on for the regions where consent is required.' },
      { question: 'Is Firebase Remote Config required?', answer: 'No. Remote Config is optional; without it the package uses the ad unit IDs passed at bootstrap.' },
      { question: 'What is the license?', answer: 'MIT, so it can ship inside commercial apps.' },
    ],
    related: ['smart_inapp_purchase', 'flutter_local_smart_notifications'],
  },
  {
    id: 'smart_inapp_purchase',
    art: art('unlocked', 'credit_card', 'gem_stone'),
    kind: 'package',
    name: 'smart_inapp_purchase',
    category: 'Billing · Flutter package',
    type: 'Open source · Dart',
    status: 'published',
    tone: 'pink',
    summary:
      'Subscriptions and one-time purchases for Flutter: product definitions, a verifier seam, a subscription view and a premium gate on top of in_app_purchase.',
    description:
      'A Flutter package that turns store billing into a module: declare products once, create a purchase service, render paywalls and entitlement-aware screens with the included widgets, and verify receipts through your own backend.',
    problem:
      'Store billing is a state machine with two vendors, restored purchases, pending transactions and receipts that must be verified somewhere you trust. Most apps hand-roll it once per project and ship the same bugs. smart_inapp_purchase is the module I kept rebuilding: declare products, create a service, gate premium screens, plug in verification.',
    role: 'Author & maintainer',
    tech: 'Dart, Flutter, in_app_purchase',
    toolsLabel: 'Scope',
    tools: 'Product config · purchase service · premium gate · verification seam',
    platforms: ['Android', 'iOS', 'macOS'],
    license: 'MIT',
    requires: 'Flutter 3.44+ · in_app_purchase',
    links: packageLinks.smart_inapp_purchase,
    detailHref: '/projects/smart_inapp_purchase/',
    stats: stats('smart_inapp_purchase'),
    features: [
      { title: 'Declarative products', text: 'SubscriptionConfig and ProductDefinition describe every SKU, its ProductType and tier in one place.' },
      { title: 'One service', text: 'SubscriptionModule.createService builds the purchase service with the store connection and status updates wired.' },
      { title: 'Widgets included', text: 'SubscriptionProvider, SubscriptionBuilder and SubscriptionView render paywalls and entitlement-aware UI without extra plumbing.' },
      { title: 'Premium gate', text: 'PremiumGate wraps a screen and shows either the paywall or the content, depending on entitlement.' },
      { title: 'Verification seam', text: 'PurchaseVerifier is an interface: validate receipts on a server you control before granting access.' },
      { title: 'State-management neutral', text: 'The core is plain Dart and widgets; an optional BLoC adapter is there for teams that use it.' },
    ],
    quickStart: [
      { text: 'Add the package to your app.', code: 'flutter pub add smart_inapp_purchase' },
      { text: 'Describe your products and tiers.', code: 'SubscriptionConfig' },
      { text: 'Create the service and provide it above the screens that need it.', code: 'SubscriptionModule.createService' },
      { text: 'Wrap premium screens and implement receipt verification against your backend.', code: 'PremiumGate · PurchaseVerifier' },
    ],
    useCases: [
      'Freemium apps with monthly and yearly tiers.',
      'Apps with a one-time unlock plus an optional subscription.',
      'Teams that must verify receipts server-side before unlocking content.',
      'Products shipping to Android, iOS and macOS from one codebase.',
    ],
    platformSupport: [
      { platform: 'Android', level: 'full', support: 'Supported', notes: 'Google Play Billing through in_app_purchase.' },
      { platform: 'iOS', level: 'full', support: 'Supported', notes: 'StoreKit through in_app_purchase.' },
      { platform: 'macOS', level: 'full', support: 'Supported', notes: 'StoreKit through in_app_purchase.' },
      { platform: 'Web', level: 'none', support: 'Not supported', notes: 'There is no store billing on the web.' },
    ],
    faq: [
      { question: 'Does it verify receipts for me?', answer: 'No. It gives you the PurchaseVerifier seam; verification belongs on a server you control.' },
      { question: 'Do I need BLoC?', answer: 'No. The core is plain Dart and widgets; the BLoC adapter is optional.' },
      { question: 'Which Flutter version does it need?', answer: 'Flutter 3.44 or later.' },
      { question: 'What is the license?', answer: 'MIT, so it can ship inside commercial apps.' },
    ],
    related: ['smart_google_ads', 'flutter_local_smart_notifications'],
  },
  {
    id: 'flutter_local_smart_notifications',
    kind: 'package',
    name: 'flutter_local_smart_notifications',
    category: 'Notifications · Flutter package',
    type: 'Open source · Dart',
    status: 'published',
    tone: 'sky',
    art: art('bell', 'spiral_calendar', 'alarm_clock'),
    summary:
      'Local notifications and reminders for Flutter with exact timing, wall-clock or instant scheduling, action routing and typed results.',
    description:
      'A Flutter package for on-device notifications: show now or schedule later, pick wall-clock or absolute timing, request exact alarms where allowed, route taps and action presses through one stream, and get a typed result from every call. Local only, no push server.',
    problem:
      'Scheduling a reminder sounds simple until Android exact-alarm permissions, time zones, daylight-saving shifts and tapped-notification routing enter the picture. This package wraps the local notification stack with typed results, reminder presets and a routing stream, so app code reads like intent rather than platform plumbing.',
    role: 'Author & maintainer',
    tech: 'Dart, Flutter',
    toolsLabel: 'Scope',
    tools: 'Scheduling · exact alarms · reminder presets · routing stream',
    platforms: ['Android', 'iOS'],
    license: 'MIT',
    requires: 'Flutter 3.50+ · Android compileSdk 37 with Java 17 desugaring',
    leadGuide: {
      slug: 'schedule-local-notifications-flutter',
      text: 'Android set-up, permission, one-time and daily schedules, and what to check when a notification does not show. Includes the plain flutter_local_notifications version.',
    },
    links: packageLinks.flutter_local_smart_notifications,
    detailHref: '/projects/flutter_local_smart_notifications/',
    stats: stats('flutter_local_smart_notifications'),
    features: [
      { title: 'Show and schedule', text: 'showNotification and scheduleNotification cover the immediate and the future case with one typed API.' },
      { title: 'Reminder presets', text: 'showReminder and scheduleReminder build on ReminderConfig, with action buttons through ReminderNotification.actions.' },
      { title: 'Exact when it matters', text: 'exactTiming asks for exact alarms where allowed and reports ExactAlarmPermissionFailure instead of silently drifting.' },
      { title: 'Wall clock or instant', text: 'Choose localWallClock for “8 am every day” or absoluteInstant for a fixed moment; daylight-saving changes are handled accordingly.' },
      { title: 'Routing stream', text: 'onRoutingEvent delivers taps and action presses, so navigation from a notification happens in one place.' },
      { title: 'Typed results', text: 'Every call returns a NotificationResult, so failures are values you can branch on; getPendingScheduled and the cancel helpers show and clear the queue.' },
    ],
    quickStart: [
      { text: 'Add the package to your app.', code: 'flutter pub add flutter_local_smart_notifications' },
      { text: 'Initialise once at app start and listen for taps and action presses.', code: 'onRoutingEvent' },
      { text: 'Show immediately or schedule with wall-clock or absolute timing.', code: 'showNotification · scheduleNotification' },
      { text: 'Check the result; when exact alarms are denied, prompt for the permission or fall back to inexact timing.', code: 'NotificationResult' },
    ],
    useCases: [
      'Habit, medication and routine reminders.',
      'Offline-first apps that cannot depend on push.',
      'Daily reminders that have to survive daylight-saving changes.',
      'Any screen that must route the user from a notification tap.',
    ],
    platformSupport: [
      { platform: 'Android', level: 'full', support: 'Supported', notes: 'compileSdk 37, Java 17 desugaring; exact alarms on request.' },
      { platform: 'iOS', level: 'full', support: 'Supported', notes: 'Local notifications with actions.' },
      { platform: 'Web', level: 'partial', support: 'Limited', notes: 'Listed as a pub.dev platform tag; reminders and exact timing target Android and iOS.' },
    ],
    faq: [
      { question: 'Does it send push notifications?', answer: 'No. It is local-only: everything is scheduled on the device, with no server involved.' },
      { question: 'What about exact alarms on Android 12 and later?', answer: 'Ask for exactTiming; when the permission is missing the result carries ExactAlarmPermissionFailure so you can prompt or fall back.' },
      { question: 'Which Flutter version does it need?', answer: 'Flutter 3.50 or later, with compileSdk 37 and Java 17 desugaring on Android.' },
      { question: 'What is the license?', answer: 'MIT, so it can ship inside commercial apps.' },
    ],
    related: ['smart_google_ads', 'smart_inapp_purchase'],
  },
];

export const packageStatsMeta = Object.freeze({ fetchedAt: pubStats.fetchedAt, source: pubStats.source });

export const findPackage = (slug) => packages.find(({ id }) => id === slug);
