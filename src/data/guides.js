import { packageLinks, pubDevUrl } from '../core/constants/links.js';

// Developer guides at /guides/<slug>: one how-to and one honest comparison per open-source package.
// Every code snippet uses only API names, parameters and setup steps that appear in the package's
// published README or example (each block links its source). `writtenFor` is the pub.dev version
// the page was checked against on `dateModified`; the page compares it with the live snapshot in
// src/data/pubStats.json and says so when a newer release exists. Prose is original: it summarises
// and links out, it does not reproduce README paragraphs.

const PUBLISHED = '2026-12-09';
const MODIFIED = '2026-12-09';

const GITHUB = 'https://github.com/Hx-313';
const ADS = 'smart_google_ads';
const IAP = 'smart_inapp_purchase';
const NOTIFY = 'flutter_local_smart_notifications';

const readme = (pubName, part) => ({ label: `${pubName} README · ${part}`, href: pubDevUrl(pubName) });
const example = (pubName) => ({ label: `${pubName} example app`, href: `${pubDevUrl(pubName)}/example` });

const NOTIFY_SETUP = { label: `${NOTIFY} setup guide`, href: `${packageLinks[NOTIFY].repo}/blob/master/doc/SETUP.md` };

export const guides = [
  // ── smart_google_ads ───────────────────────────────────────────────
  {
    slug: 'add-admob-ads-flutter',
    kind: 'guide',
    pubName: ADS,
    writtenFor: '0.4.1',
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    title: 'How to add AdMob ads to a Flutter app',
    seoTitle: 'How to add AdMob ads to a Flutter app, step by step',
    description:
      'Add AdMob banner, interstitial and rewarded ads to a Flutter app: app IDs, test ad units, release-build consent and interstitials capped by visit count.',
    answer:
      'AdMob in Flutter has two halves. The native half is the AdMob app ID in AndroidManifest.xml and Info.plist. The Dart half starts the Mobile Ads SDK, collects consent where the law requires it, then loads and shows each ad unit. smart_google_ads covers the Dart half with one AdsBootstrap.init call before runApp, a banner widget, and an AdsService that shows interstitials only every few screen visits.',
    sections: [
      {
        id: 'before-you-start',
        heading: 'What you need first',
        body: [
          'An AdMob account with one app registered per platform, and an ad unit for each format you plan to show. Keep the two kinds of ID apart: the app ID contains a tilde (~) and goes in the native project files; an ad-unit ID contains a slash (/) and goes in Dart.',
          'On Android the package needs minSdk 24 and compileSdk 36 or higher; on iOS the Podfile platform must be 13.0 or higher. Do not add the Google Mobile Ads Gradle dependency yourself: the package depends on google_mobile_ads, which supplies the native SDK.',
        ],
      },
      {
        id: 'install',
        heading: 'Step 1: Install the package',
        body: [
          'Firebase is only needed if you later switch on Remote Config. The default local mode works without it.',
        ],
        code: [
          {
            label: 'Terminal',
            language: 'bash',
            code: 'flutter pub add smart_google_ads',
            source: readme(ADS, 'Step 1'),
          },
        ],
      },
      {
        id: 'app-id',
        heading: 'Step 2: Add the AdMob app ID on both platforms',
        body: [
          'Android reads the app ID from a meta-data entry inside <application>; iOS reads it from the GADApplicationIdentifier key in Info.plist. No AppDelegate code is needed, because the bootstrap starts the SDK from Dart. While you develop, use the Android test app ID Google publishes (ca-app-pub-3940256099942544~3347511713) so a debug build never requests live ads.',
        ],
        code: [
          {
            label: 'android/app/src/main/AndroidManifest.xml',
            language: 'xml',
            code: `<uses-permission android:name="android.permission.INTERNET" />

<application>
    <!-- AdMob app ID: contains ~, not / -->
    <meta-data
        android:name="com.google.android.gms.ads.APPLICATION_ID"
        android:value="ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy" />
</application>`,
            source: readme(ADS, 'Step 3'),
          },
          {
            label: 'ios/Runner/Info.plist',
            language: 'xml',
            code: `<key>GADApplicationIdentifier</key>
<string>ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy</string>`,
            source: readme(ADS, 'Step 4'),
          },
        ],
      },
      {
        id: 'ad-units',
        heading: 'Step 3: Declare your ad units in Dart',
        body: [
          'Each format gets a PlatformAdIds entry with your production IDs for Android and iOS. The optional debugAndroid and debugIos fields are used only in debug builds, so Google’s sample units sit next to the real ones without an if statement. Every format is optional; leave out the ones you do not show.',
        ],
        code: [
          {
            label: 'lib/ad_units.dart',
            language: 'dart',
            code: `import 'package:smart_google_ads/smart_google_ads.dart';

const adUnitIds = AdsAdUnitIds(
  banner: PlatformAdIds(
    android: 'ca-app-pub-xxx/banner-android',
    ios: 'ca-app-pub-xxx/banner-ios',
    debugAndroid: 'ca-app-pub-3940256099942544/6300978111',
    debugIos: 'ca-app-pub-3940256099942544/2934735716',
  ),
  interstitial: PlatformAdIds(
    android: 'ca-app-pub-xxx/interstitial-android',
    ios: 'ca-app-pub-xxx/interstitial-ios',
    debugAndroid: 'ca-app-pub-3940256099942544/1033173712',
    debugIos: 'ca-app-pub-3940256099942544/4411468910',
  ),
);`,
            source: readme(ADS, 'Step 5'),
          },
        ],
      },
      {
        id: 'initialise',
        heading: 'Step 4: Start the SDK once, before runApp',
        body: [
          'AdsBootstrap.init starts the Mobile Ads SDK, preloads every format that has an ID and settles consent. If you leave consent out, the package skips Google’s UMP form in debug builds and enforces it in release builds; pass AdsConsentOptions to choose for yourself. interstitialAfter is the number of screen visits before an interstitial becomes eligible, and it defaults to three.',
          'Before release, create and publish the consent message under Privacy & messaging in AdMob. The package shows the message you configured there; it cannot create one for you.',
        ],
        code: [
          {
            label: 'lib/main.dart',
            language: 'dart',
            code: `import 'package:flutter/material.dart';
import 'package:smart_google_ads/smart_google_ads.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await AdsBootstrap.init(
    adUnitIds: adUnitIds,
    interstitialAfter: 3,
  );

  runApp(const MyApp());
}`,
            source: readme(ADS, 'Step 6B'),
          },
        ],
      },
      {
        id: 'banner',
        heading: 'Step 5: Show a banner that follows the screen',
        body: [
          'SmartBannerAdWidget loads an anchored adaptive banner, checks initialisation, premium status and the enabled flags, and is disposed with the widget tree. Give it to the bannerAd slot of SmartScaffold, a drop-in Scaffold that hides the banner while a drawer is open and keeps it above the bottom navigation bar.',
          'An anchored banner belongs at a fixed top or bottom position. For banners inside a scrolling feed, the README sends you to the inline adaptive banner API of google_mobile_ads instead.',
        ],
        code: [
          {
            label: 'Home screen',
            language: 'dart',
            code: `SmartScaffold(
  appBar: AppBar(title: const Text('Home')),
  bannerAd: const SmartBannerAdWidget(),
  body: const Center(child: Text('Content')),
)`,
            source: readme(ADS, 'Step 12'),
          },
        ],
      },
      {
        id: 'interstitials',
        heading: 'Step 6: Show interstitials at natural breaks',
        body: [
          'Call onScreenVisit when a screen opens. Once the visit count is reached and an interstitial has already loaded, it shows; otherwise nothing happens and loading continues in the background. To put an ad in front of a navigation, use showBeforeNavigation: it shows a ready ad first and always runs your callback, so a slow network never blocks the user.',
          'Rewarded ads go through showRewarded and pay out in onUserEarnedReward. Users the package treats as premium get the reward callback without seeing an ad.',
        ],
        code: [
          {
            label: 'Showing ads',
            language: 'dart',
            code: `final ads = AdsService.instance;

// Counts a visit; shows only on the Nth visit, and only if an ad is loaded.
ads.onScreenVisit();

// Shows a ready interstitial first, then always navigates.
ads.showBeforeNavigation(() => Navigator.of(context).push(nextRoute));

// Rewarded ad: grant the reward in the callback.
await ads.showRewarded(
  onUserEarnedReward: () async => grantReward(),
);`,
            source: readme(ADS, 'Step 10'),
          },
        ],
      },
      {
        id: 'privacy-options',
        heading: 'Step 7: Let users change their privacy choice',
        body: [
          'Where Google requires it, people must be able to revisit their consent later. Ask AdsBootstrap.isPrivacyOptionsRequired() on your settings screen and, when it returns true, show a button that calls AdsBootstrap.showPrivacyOptions(). The package refreshes its ad gate after the user saves a new choice.',
        ],
        code: [
          {
            label: 'Settings screen',
            language: 'dart',
            code: `FutureBuilder<bool>(
  future: AdsBootstrap.isPrivacyOptionsRequired(),
  builder: (context, snapshot) {
    if (snapshot.data != true) return const SizedBox.shrink();
    return TextButton(
      onPressed: () {
        AdsBootstrap.showPrivacyOptions();
      },
      child: const Text('Privacy options'),
    );
  },
);`,
            source: readme(ADS, 'Step 7'),
          },
        ],
      },
      {
        id: 'before-you-ship',
        heading: 'Before you ship',
        list: [
          'Replace Google’s test IDs with your production ad-unit IDs, and keep the app ID in both native files.',
          'Publish the UMP consent message in AdMob, then confirm a release build shows it.',
          'Set AdsPolicyOptions (content rating, age treatment) only when it matches your verified audience.',
          'Never show an interstitial on launch or on every tap; let the visit count do its job.',
          'Open dialogs and bottom sheets through SmartDialog or context.showSmartBottomSheet so the banner hides while they are up.',
          'Wrap file pickers, the camera and share sheets in AdsService.instance.runWithoutAppOpen so no app-open ad appears when the user returns.',
        ],
      },
    ],
    faq: [
      {
        question: 'Do I also need to add google_mobile_ads to pubspec.yaml?',
        answer:
          'No. smart_google_ads 0.4.1 depends on google_mobile_ads ^9.2.0, so it arrives with the package. Add it as a direct dependency only if your own code imports it, for example for an inline banner in a feed.',
      },
      {
        question: 'Why do no ads show in my release build?',
        answer:
          'Release builds wait for Google’s UMP consent before requesting ads. Publish the consent message in AdMob and check that UMP allows requests. Fill is never guaranteed either: connectivity and ad inventory decide whether an ad appears.',
      },
      {
        question: 'Does smart_google_ads require Firebase?',
        answer:
          'Not at runtime. Remote Config stays off unless you pass AdsRemoteConfigOptions, and then you initialise Firebase first. firebase_remote_config is still a dependency of the package, so it is part of your dependency tree either way.',
      },
      {
        question: 'Can I put the banner inside a ListView?',
        answer:
          'SmartBannerAdWidget is an anchored banner meant for a fixed top or bottom position. For a banner inside a scrolling feed, use the inline adaptive banner API from google_mobile_ads directly.',
      },
    ],
    sources: [
      { label: 'smart_google_ads on pub.dev (README)', href: pubDevUrl(ADS) },
      example(ADS),
      { label: 'Google Mobile Ads Flutter quick start', href: 'https://developers.google.com/admob/flutter/quick-start' },
      { label: 'Google UMP consent for Flutter', href: 'https://developers.google.com/admob/flutter/privacy' },
    ],
  },
  {
    slug: 'smart-google-ads-vs-google-mobile-ads',
    kind: 'comparison',
    pubName: ADS,
    writtenFor: '0.4.1',
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    official: { name: 'google_mobile_ads', publisher: 'google.dev', version: '9.2.0', href: pubDevUrl('google_mobile_ads') },
    title: 'smart_google_ads vs google_mobile_ads: which should you use?',
    seoTitle: 'smart_google_ads vs google_mobile_ads: which to use in Flutter',
    description:
      'Honest comparison of Google’s google_mobile_ads plugin and smart_google_ads, the layer built on it: formats, consent, frequency caps, mediation, which to use.',
    disclosure:
      'I wrote and maintain smart_google_ads. google_mobile_ads is Google’s official plugin and my package depends on it, so read this as the author’s view and check both READMEs before you decide.',
    answer:
      'Use google_mobile_ads on its own when you need its full surface: banners inside feeds, rewarded interstitials, Ad Manager formats, mediation, or new SDK features the day Google ships them. Use smart_google_ads when your app sticks to standard placements and you would rather not write consent gating, preloading, frequency caps and overlay handling yourself. One is built on the other, so you can also use both.',
    table: {
      rows: [
        { aspect: 'Maintained by', official: 'Google (verified publisher google.dev)', pkg: 'Hafiz Ali Abdullah (verified publisher solithx.com), one maintainer' },
        { aspect: 'Licence', official: 'Apache 2.0', pkg: 'MIT' },
        { aspect: 'Platforms', official: 'Android, iOS', pkg: 'Android, iOS' },
        { aspect: 'Relationship', official: 'The official plugin for the Google Mobile Ads SDK', pkg: 'A layer on top: 0.4.1 depends on google_mobile_ads ^9.2.0' },
        {
          aspect: 'Ad formats',
          official: 'Anchored and inline adaptive banners, interstitial, rewarded, rewarded interstitial, native, app open, plus Ad Manager formats such as fluid banners',
          pkg: 'Anchored adaptive banner, interstitial, rewarded, native template (opt-in), app open',
        },
        {
          aspect: 'Loading and showing',
          official: 'You load each ad with a callback, keep it in a field, attach full-screen callbacks, dispose it and load the next one',
          pkg: 'One AdsBootstrap.init preloads every enabled format; you call show methods or place widgets',
        },
        {
          aspect: 'Consent (UMP)',
          official: 'Available through ConsentInformation and ConsentForm; you decide when to ask and what waits for it',
          pkg: 'Requests consent, shows the form when required and blocks ad loading until allowed; on by default in release builds',
        },
        { aspect: 'Interstitial frequency', official: 'Not built in; you write the cap', pkg: 'Visit counter (interstitialAfter, default 3) and showBeforeNavigation' },
        { aspect: 'Remote switches', official: 'Not built in', pkg: 'Optional Firebase Remote Config keys turn formats off and change the visit count without a release' },
        { aspect: 'Dialogs, drawers, snack bars', official: 'Your responsibility', pkg: 'SmartDialog, SmartScaffold and SmartSnackBar hide or move the banner while overlays are open' },
        {
          aspect: 'Mediation',
          official: 'Supported through mediation adapters',
          pkg: 'Not configured by the package; the host app owns mediation. Google’s Android Next-Gen SDK, which it can use, has no mediation',
        },
        { aspect: 'Dependencies you take on', official: 'The plugin and Google’s SDK', pkg: 'The same, plus firebase_remote_config, material_ui and cupertino_ui' },
        { aspect: 'Maturity', official: 'Long-established; 9.2.0 checked on 9 Dec 2026', pkg: 'Pre-1.0 (0.4.1); 0.2.0 already changed the consent default' },
      ],
    },
    sections: [
      {
        id: 'official-strengths',
        heading: 'What google_mobile_ads does well',
        body: [
          'It is Google’s own plugin, so it exposes the SDK as Google ships it: every banner type including inline adaptive banners for feeds, rewarded interstitials, native and app-open ads, Ad Manager formats and mediation. The User Messaging Platform is part of it too, through ConsentInformation and ConsentForm.',
          'That breadth comes with work. The official example loads each format with a callback, keeps the ad in a field, attaches full-screen callbacks, disposes the ad when it closes and loads the next one, with its own retry counter. When consent is requested, and which requests wait for it, is up to you.',
        ],
      },
      {
        id: 'package-adds',
        heading: 'What smart_google_ads adds',
        body: [
          'smart_google_ads writes those patterns once. A single AdsBootstrap.init starts the SDK, runs the consent flow (by default only in release builds) and preloads every format that has an ID. Interstitials are counted against screen visits, the banner hides itself while dialogs, drawers and menus are open, and Firebase Remote Config can switch formats off without a release.',
          'The trade-off is scope and maturity. It covers the common formats and placements, not everything the SDK can do, and it is a pre-1.0 package with one maintainer. Read the changelog before you upgrade.',
        ],
      },
      {
        id: 'using-both',
        heading: 'Using both',
        body: [
          'Because the package depends on the official plugin, nothing stops you calling google_mobile_ads directly for a placement the package does not cover. Its own README recommends exactly that for banners in a scrolling feed: use the plugin’s inline adaptive banner there and keep the package for the rest.',
        ],
      },
    ],
    choose: {
      official: [
        'You show banners inside scrolling lists; inline adaptive banners are a google_mobile_ads API.',
        'You need rewarded interstitials, Ad Manager formats or mediation.',
        'Your policy is to depend only on vendor-maintained code, or you need SDK features as soon as Google releases them.',
        'You already have a tested ad layer, and rewriting it buys you little.',
      ],
      pkg: [
        'A new app with standard placements: a bottom banner, interstitials between screens, rewarded ads for unlocks.',
        'You ship where consent is required and want ads blocked until UMP allows them, by default in release builds.',
        'You want to cap interstitials and switch formats off remotely without a new release.',
        'Your banners share the screen with dialogs, drawers and bottom sheets.',
      ],
    },
    faq: [
      {
        question: 'Is smart_google_ads made by Google?',
        answer:
          'No. It is an independent MIT package by Hafiz Ali Abdullah, published under the solithx.com verified publisher. It uses Google’s official google_mobile_ads plugin underneath.',
      },
      {
        question: 'Will a wrapper lag behind Google’s SDK updates?',
        answer:
          'It can. A new SDK feature reaches you through smart_google_ads only after the package raises its google_mobile_ads constraint and exposes it. Calling the plugin directly avoids that wait.',
      },
      {
        question: 'Does either one handle App Tracking Transparency on iOS?',
        answer:
          'smart_google_ads does not request ATT. Its README leaves the ATT prompt and NSUserTrackingUsageDescription to your app’s own privacy flow.',
      },
    ],
    sources: [
      { label: 'google_mobile_ads on pub.dev', href: pubDevUrl('google_mobile_ads') },
      { label: 'google_mobile_ads example app', href: `${pubDevUrl('google_mobile_ads')}/example` },
      { label: 'Google AdMob mediation for Flutter', href: 'https://developers.google.com/admob/flutter/mediation' },
      { label: 'Inline adaptive banners for Flutter', href: 'https://developers.google.com/admob/flutter/banner/inline-adaptive' },
      { label: 'smart_google_ads on pub.dev (README)', href: pubDevUrl(ADS) },
    ],
  },

  // ── smart_inapp_purchase ───────────────────────────────────────────
  {
    slug: 'flutter-subscriptions-paywall',
    kind: 'guide',
    pubName: IAP,
    writtenFor: '0.2.0',
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    title: 'How to add subscriptions and a premium paywall in Flutter',
    seoTitle: 'How to add subscriptions and a paywall in Flutter',
    description:
      'Sell a monthly plan and a lifetime unlock in a Flutter app: define store products, provide a purchase service, draw your own paywall and lock premium screens.',
    answer:
      'Flutter’s in_app_purchase plugin connects your app to Google Play and the App Store, but it leaves you to track who owns what. smart_inapp_purchase adds that layer: list your products once in a SubscriptionConfig, wrap the app in SubscriptionProvider, render your own paywall from its state, and lock premium screens with PremiumGate. It does not ship a paywall design, a backend or receipt validation; those stay yours.',
    sections: [
      {
        id: 'before-you-start',
        heading: 'What you need first',
        body: [
          'Flutter 3.44 or later, and the store side set up: products created in Google Play Console and App Store Connect, with IDs you will copy exactly into Dart. A Google Play subscription needs an active base plan. On iOS, enable the In-App Purchase capability on the Runner target.',
          'Platform minimums follow the in_app_purchase plugin: Android API 24, iOS 13 and macOS 10.15. Web, Windows and Linux store purchases are not supported.',
        ],
      },
      {
        id: 'install',
        heading: 'Step 1: Install the package',
        code: [
          {
            label: 'Terminal',
            language: 'bash',
            code: 'flutter pub add smart_inapp_purchase',
            source: readme(IAP, 'Install'),
          },
        ],
      },
      {
        id: 'products',
        heading: 'Step 2: Describe your products',
        body: [
          'Each product gets a ProductDefinition with the store ID, a ProductType and, for anything durable, the entitlement it grants. Two products can grant the same entitlement, which is how a monthly plan and a lifetime purchase both mean “premium”.',
          'The config checks a few rules: durable types (nonConsumable, lifetime, nonRenewing, autoRenewing) need an entitlementId, consumables must not have one, and nonRenewing needs a positive duration. Give storageKeyPrefix a stable value that is unique to your app.',
        ],
        code: [
          {
            label: 'lib/purchases.dart',
            language: 'dart',
            code: `import 'package:smart_inapp_purchase/smart_inapp_purchase.dart';

final config = SubscriptionConfig(
  products: const [
    ProductDefinition(
      id: 'pro_monthly',
      type: ProductType.autoRenewing,
      entitlementId: 'premium',
      displayName: 'Monthly',
    ),
    ProductDefinition(
      id: 'pro_lifetime',
      type: ProductType.lifetime,
      entitlementId: 'premium',
      displayName: 'Lifetime',
    ),
  ],
  defaultEntitlementId: 'premium',
  storageKeyPrefix: 'com.example.myapp.purchases',
);`,
            source: readme(IAP, 'Quick start, step 1'),
          },
        ],
      },
      {
        id: 'provider',
        heading: 'Step 3: Provide the purchase service to the whole app',
        body: [
          'SubscriptionProvider creates the service, initialises it, listens to the store for as long as the app runs, and disposes it at the end. Because it keeps listening, a purchase that completes while no paywall is on screen is still processed. Callbacks such as onPurchaseSuccess are optional.',
        ],
        code: [
          {
            label: 'lib/main.dart',
            language: 'dart',
            code: `SubscriptionProvider(
  config: config,
  child: const MyApp(),
)`,
            source: readme(IAP, 'Hands-off setup'),
          },
        ],
      },
      {
        id: 'paywall',
        heading: 'Step 4: Draw your own paywall',
        body: [
          'SubscriptionView hands your widget the current state: products with store prices, whether the user has access, a busy flag and a status message, plus purchase and restore commands that are already guarded against double taps. LoadingPlans and PlanList below are your own widgets, so the paywall can be a full page, a dialog or a bottom sheet in your design system.',
          'Keep a restore button on the paywall, so people who reinstall or change devices can get their purchase back.',
        ],
        code: [
          {
            label: 'Paywall',
            language: 'dart',
            code: `SubscriptionView(
  builder: (context, state) {
    if (state.isLoading) return const LoadingPlans();
    return PlanList(
      products: state.products,
      hasAccess: state.hasAccess,
      busy: state.isBusy,
      message: state.statusMessage,
      onBuy: (id) => state.purchase(id),
      onRestore: state.restore,
    );
  },
)`,
            source: readme(IAP, 'Hands-off setup'),
          },
        ],
      },
      {
        id: 'premium-gate',
        heading: 'Step 5: Lock premium screens with PremiumGate',
        body: [
          'PremiumGate shows its child when the entitlement is active and the locked builder otherwise. entitlementId is optional and falls back to the defaultEntitlementId in your config.',
        ],
        code: [
          {
            label: 'Premium feature',
            language: 'dart',
            code: `PremiumGate(
  entitlementId: 'premium',
  child: const ProFeature(),
  locked: (context) => const UpgradeBanner(),
)`,
            source: readme(IAP, 'Hands-off setup'),
          },
        ],
      },
      {
        id: 'verify',
        heading: 'Step 6: Verify purchases on your server before you trust them',
        body: [
          'Out of the box the package verifies on the device. That is fine for prototypes and features that live only in the app, but the device owner can edit local preferences, and local state knows nothing about renewals or cancellations. For anything your backend protects, switch to VerificationMode.serverVerified and pass a PurchaseVerifier: your class whose verify method sends the transaction to your server, which checks it with Apple or Google.',
          'Map the server’s answer to VerificationResult.valid, invalid or unavailable. When a transaction cannot be verified, the package fails closed and grants nothing. SubscriptionProvider accepts the same verifier argument as the service below.',
        ],
        code: [
          {
            label: 'Server-verified service',
            language: 'dart',
            code: `final secureConfig = SubscriptionConfig(
  products: config.products,
  defaultEntitlementId: config.defaultEntitlementId,
  verificationMode: VerificationMode.serverVerified,
  storageKeyPrefix: config.storageKeyPrefix,
);

final secureService = SubscriptionModule.createService(
  config: secureConfig,
  verifier: AppPurchaseVerifier(yourBackend.verifyPurchase),
);
await secureService.initialize();`,
            source: readme(IAP, 'Add backend verification'),
          },
        ],
      },
      {
        id: 'testing',
        heading: 'Step 7: Test without spending money',
        list: [
          'Run the example app first. It uses a simulated store, so the whole lock, paywall, purchase and unlock flow works without store credentials.',
          'Android: add license testers or an internal test track in Play Console, and install from the tester link.',
          'iOS and macOS: attach a StoreKit Configuration file to the Xcode scheme for local tests, then use a Sandbox Apple Account or TestFlight.',
          'Try a successful purchase, a pending payment, a cancellation, a restore and an unavailable store.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does smart_inapp_purchase include a paywall screen?',
        answer:
          'No. It gives you purchase state and commands, not a design. The example app has full-screen, dialog, bottom-sheet and Cupertino paywall templates you can copy.',
      },
      {
        question: 'Does it validate receipts for me?',
        answer:
          'No. It defines the PurchaseVerifier interface and fails closed in server-verified mode. The endpoint and the checks with Apple or Google live on your backend.',
      },
      {
        question: 'How do consumables such as coins work?',
        answer:
          'Grant the item in onConsumablePurchased and return true; the package then acknowledges and consumes the purchase. Return false or throw to keep it pending for a retry, and use purchaseId as an idempotency key.',
      },
      {
        question: 'Can I use Riverpod or BLoC with it?',
        answer:
          'Yes. The core has no state-management dependency. An optional BLoC adapter lives in the repository but is not published on pub.dev.',
      },
    ],
    sources: [
      { label: 'smart_inapp_purchase on pub.dev (README)', href: pubDevUrl(IAP) },
      { label: 'smart_inapp_purchase example app', href: `${packageLinks[IAP].repo}/tree/main/example` },
      { label: 'in_app_purchase on pub.dev', href: pubDevUrl('in_app_purchase') },
    ],
  },
  {
    slug: 'smart-inapp-purchase-vs-in-app-purchase',
    kind: 'comparison',
    pubName: IAP,
    writtenFor: '0.2.0',
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    official: { name: 'in_app_purchase', publisher: 'flutter.dev', version: '3.3.1', href: pubDevUrl('in_app_purchase') },
    title: 'smart_inapp_purchase vs in_app_purchase: which should you use?',
    seoTitle: 'smart_inapp_purchase vs in_app_purchase for Flutter apps',
    description:
      'Honest comparison of the Flutter team’s in_app_purchase plugin and smart_inapp_purchase, the entitlement layer built on it: what each handles, which to pick.',
    disclosure:
      'I wrote and maintain smart_inapp_purchase. in_app_purchase is maintained by the Flutter team and my package is built on it, so this is the author’s view; check both READMEs before you decide.',
    answer:
      'in_app_purchase gives you a store-neutral connection to Google Play and the App Store: list products, buy, restore and complete purchases, with platform packages for deeper control. It leaves entitlements, retries of unfinished deliveries and premium gating to you. smart_inapp_purchase is that missing layer for apps that sell “premium”. Pick the plugin for full control or store-specific features; pick the package when you want the common subscription flow done.',
    table: {
      rows: [
        { aspect: 'Maintained by', official: 'The Flutter team (verified publisher flutter.dev)', pkg: 'Hafiz Ali Abdullah (verified publisher solithx.com), one maintainer' },
        { aspect: 'Licence', official: 'BSD-3-Clause', pkg: 'MIT' },
        { aspect: 'Platforms', official: 'Android (API 24+), iOS 13+, macOS 10.15+', pkg: 'The same minimums, inherited from the plugin' },
        { aspect: 'Relationship', official: 'The official plugin', pkg: 'Built on it: 0.2.0 depends on in_app_purchase ^3.3.1' },
        {
          aspect: 'Purchase updates',
          official: 'You subscribe to purchaseStream as early as possible and handle pending, error, purchased and restored updates',
          pkg: 'SubscriptionProvider listens for the app’s lifetime and exposes results as state and callbacks',
        },
        {
          aspect: 'Completing purchases',
          official: 'You call completePurchase after verifying and delivering; on Android an unacknowledged purchase is refunded after three days',
          pkg: 'Consumables are acknowledged only after your onConsumablePurchased callback returns true; durable products update the access snapshot after verification',
        },
        { aspect: 'Entitlements', official: 'Not modelled; you track who owns what', pkg: 'Durable access snapshots, hasAccess(entitlementId), expiry checks and restore' },
        {
          aspect: 'Receipt verification',
          official: 'Left to you; the README points to each store’s verification guidance',
          pkg: 'Local by default (prototypes only); a PurchaseVerifier seam for your server that fails closed',
        },
        { aspect: 'Paywall UI', official: 'None', pkg: 'None bundled; the example app has four templates to copy' },
        {
          aspect: 'Store-specific features',
          official: 'StoreKit 2 parameters such as win-back offers, Google Play subscription upgrades and downgrades, and platform wrappers',
          pkg: 'Not covered in the package README; use in_app_purchase directly for these',
        },
        { aspect: 'State management', official: 'None required', pkg: 'None required; an optional BLoC adapter lives in the repository, not on pub.dev' },
        { aspect: 'Maturity', official: 'Stable 3.x line; 3.3.1 checked on 9 Dec 2026', pkg: 'Pre-1.0 (0.2.0); the README warns public APIs may change before 1.0' },
      ],
    },
    sections: [
      {
        id: 'official-strengths',
        heading: 'What in_app_purchase does well',
        body: [
          'in_app_purchase is maintained by the Flutter team and puts one Dart API over Google Play Billing and StoreKit: check that the store is available, query products, buy consumables and non-consumables, restore, and complete purchases. When the generic API is not enough, the platform packages expose StoreKit 2 parameters, Google Play subscription changes and lower-level wrappers.',
          'What it leaves out on purpose is the app logic around a purchase. You listen to purchaseStream from the first frame, sort pending, failed, purchased and restored updates, verify each one, deliver the content and call completePurchase. On Android, a purchase that is not acknowledged within three days is refunded, so mistakes here cost real money.',
        ],
      },
      {
        id: 'package-adds',
        heading: 'What smart_inapp_purchase adds',
        body: [
          'smart_inapp_purchase turns that loop into state. You declare products and the entitlement each one grants; SubscriptionProvider keeps the service alive for the whole app; screens read access, products, busy flags and messages; PremiumGate locks a feature in one widget. Consumables stay pending until your callback confirms delivery, and a PurchaseVerifier lets your server decide what counts as a valid purchase.',
          'The cost: it covers the common flows only, it is pre-1.0, and one person maintains it. Store-specific features its README does not mention are not part of its API.',
        ],
      },
    ],
    choose: {
      official: [
        'You need Google Play subscription upgrades or downgrades, StoreKit 2 offers, or other store-specific behaviour.',
        'Your backend already owns entitlements, and the app only needs to start purchases and report them.',
        'You want the fewest dependencies, maintained by the Flutter team.',
      ],
      pkg: [
        'A freemium app where a monthly plan, a yearly plan or a lifetime unlock all mean “premium”.',
        'You want restores, pending payments and unfinished consumable deliveries handled with retries.',
        'You want premium screens locked by one widget and a paywall drawn from state in your own design.',
        'You plan to verify on a server and want that seam in place from day one.',
      ],
    },
    faq: [
      {
        question: 'Is smart_inapp_purchase a replacement for in_app_purchase?',
        answer:
          'No. It depends on in_app_purchase and its platform packages and adds entitlement handling on top. The store connection is still the Flutter team’s plugin.',
      },
      {
        question: 'Does either one validate receipts?',
        answer:
          'Neither ships a validation server. in_app_purchase leaves verification to you; smart_inapp_purchase gives you a PurchaseVerifier interface and refuses access when verification fails.',
      },
      {
        question: 'Can I use win-back offers or subscription upgrades with smart_inapp_purchase?',
        answer:
          'Its README does not document them. If those flows are central to your app, plan on in_app_purchase directly.',
      },
    ],
    sources: [
      { label: 'in_app_purchase on pub.dev', href: pubDevUrl('in_app_purchase') },
      { label: 'smart_inapp_purchase on pub.dev (README)', href: pubDevUrl(IAP) },
    ],
  },

  // ── flutter_local_smart_notifications ──────────────────────────────
  {
    slug: 'schedule-local-notifications-flutter',
    kind: 'guide',
    pubName: NOTIFY,
    writtenFor: '0.4.0',
    datePublished: PUBLISHED,
    dateModified: '2026-12-28',
    title: 'How to schedule local notifications in Flutter',
    // The search title leads with the words people type; `title` is the h1 and the card title on other pages.
    seoTitle: 'Flutter local notifications: schedule, repeat and fix them',
    description:
      'Schedule one-time and daily local notifications in Flutter: channels, permission, exact alarms on Android, time-zone-safe daily reminders and tap routing.',
    answer:
      'To schedule a local notification in Flutter, declare a channel, initialise once at start-up, ask for permission, then hand over a payload and a future time. Everything runs on the device, so no server is involved. You can call the flutter_local_notifications plugin directly with zonedSchedule and a time-zone-aware date, or use flutter_local_smart_notifications, which is built on it and takes a plain DateTime. I maintain the second one; this guide shows both.',
    sections: [
      {
        id: 'which-package',
        heading: 'Which package should you use?',
        body: [
          'flutter_local_notifications is the established plugin. It covers Android, iOS, macOS, Linux, Windows and web, and gives you the low-level controls. If you need desktop, web or rich Android styles, use it directly: there is a complete daily example further down.',
          'flutter_local_smart_notifications covers Android and iOS only. It takes care of the time-zone set-up, asks for permission in one call, and returns a typed result when something cannot be scheduled. Steps 1 to 10 use it. The full comparison is linked at the end of this page.',
        ],
      },
      {
        id: 'before-you-start',
        heading: 'What you need first',
        list: [
          'Flutter 3.50 or later.',
          'Android: compile SDK 37, Java 17 and core-library desugaring, which flutter_local_notifications 23.x requires.',
          'iOS: a project that builds with Swift Package Manager. One of the dependencies no longer supports CocoaPods-only projects.',
          'A real phone for the final check. Emulators do not show how a manufacturer’s battery saver treats your app.',
        ],
      },
      {
        id: 'install',
        heading: 'Step 1: Install the package',
        code: [
          {
            label: 'Terminal',
            language: 'bash',
            code: 'flutter pub add flutter_local_smart_notifications',
            source: readme(NOTIFY, 'Quick start, step 1'),
          },
        ],
      },
      {
        id: 'android-setup',
        heading: 'Step 2: Set up Android',
        body: [
          'Skipping this step is an easy way to end up with a schedule that never appears. The package does not edit your native files, so add the two receivers yourself: the first shows a scheduled notification, the second restores schedules after a restart. Both packages need the same entries.',
          'Add SCHEDULE_EXACT_ALARM only if you use exact timing (step 9). If your notifications have buttons, also declare the action receiver from the setup guide.',
        ],
        code: [
          {
            label: 'android/app/src/main/AndroidManifest.xml',
            language: 'xml',
            code: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <!-- Only if you use exactTiming: true -->
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

    <application>
        <!-- Keep your existing activity and metadata here. -->
        <receiver
            android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationReceiver"
            android:exported="false" />
        <receiver
            android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationBootReceiver"
            android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
                <action android:name="android.intent.action.QUICKBOOT_POWERON" />
                <action android:name="com.htc.intent.action.QUICKBOOT_POWERON" />
            </intent-filter>
        </receiver>
    </application>
</manifest>`,
            source: NOTIFY_SETUP,
          },
          {
            label: 'android/app/build.gradle.kts',
            language: 'kotlin',
            code: `android {
    compileSdk = 37

    defaultConfig {
        multiDexEnabled = true
    }

    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.4")
}`,
            source: NOTIFY_SETUP,
          },
        ],
      },
      {
        id: 'channels',
        heading: 'Step 3: Declare your channels',
        body: [
          'A channel is a category of notifications that Android users can switch on or off. List every channel you post to: a payload that names a missing one fails with ChannelNotRegisteredFailure. Choose the importance and sound with care, because Android fixes them when the channel is first created.',
        ],
        code: [
          {
            label: 'lib/notification_config.dart',
            language: 'dart',
            code: `import 'package:flutter_local_smart_notifications/flutter_local_smart_notifications.dart';

const notificationConfig = NotificationConfig(
  enabledProviders: {
    NotificationFeature.localInstant,
    NotificationFeature.localScheduled,
  },
  channels: [
    NotificationChannelConfig(
      id: 'reminders',
      name: 'Reminders',
      description: 'Time-sensitive reminders',
      importance: ChannelImportance.max,
    ),
  ],
  androidDefaultIcon: '@mipmap/ic_launcher',
);`,
            source: readme(NOTIFY, 'Quick start, step 3'),
          },
        ],
      },
      {
        id: 'initialise',
        heading: 'Step 4: Initialise once at start-up',
        body: [
          'Wait for NotificationService.initialize before you use the service anywhere else. It loads the time-zone data, finds the zone the phone is in and restores saved state. If it fails, the app can still start; you only lose notifications.',
        ],
        code: [
          {
            label: 'lib/main.dart',
            language: 'dart',
            code: `Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final result = await NotificationService.initialize(notificationConfig);
  if (result.isFailure) {
    debugPrint('Notifications are off: \${result.failureOrNull!.message}');
  }

  runApp(const MyApp());
}`,
            source: readme(NOTIFY, 'Quick start, step 3'),
          },
        ],
      },
      {
        id: 'permission',
        heading: 'Step 5: Ask for permission from a button',
        body: [
          'Android 13 and later, and iOS, show nothing until the user agrees. Ask when they turn reminders on, not on the splash screen. Pass a context and the package can offer to open system settings when notifications have been blocked.',
        ],
        code: [
          {
            label: 'Reminders toggle',
            language: 'dart',
            code: `final result = await NotificationService.instance.requestPermission(
  context: context,
);
final enabled = result.valueOrNull?.isGranted ?? false;`,
            source: readme(NOTIFY, 'Quick start, step 4'),
          },
        ],
      },
      {
        id: 'one-time',
        heading: 'Step 6: Schedule a one-time notification',
        body: [
          'The id identifies the notification: use it again to replace one, or keep ids different to show several. The time must be in the future, otherwise the call returns PastTimeFailure.',
        ],
        code: [
          {
            label: 'One-time reminder',
            language: 'dart',
            code: `final result = await NotificationService.instance.scheduleNotification(
  ScheduledNotification(
    payload: const NotificationPayload(
      id: 42,
      title: 'Invoice due',
      body: 'Invoice 1043 is due in one hour.',
      channelId: 'reminders',
      data: {'route': '/invoices/1043'},
    ),
    scheduledTime: DateTime.now().add(const Duration(hours: 1)),
  ),
);

if (result.isFailure) {
  debugPrint(result.failureOrNull!.message);
}`,
            source: readme(NOTIFY, 'Show one later'),
          },
        ],
      },
      {
        id: 'daily',
        heading: 'Step 7: Repeat it every day at 9:00',
        body: [
          'Work out the next 9:00 first: today if it is still ahead, otherwise tomorrow. Then set repeatInterval to daily. For every Monday, pass the next Monday and use weekly; monthly and yearly work the same way.',
          'semantics decides what 9:00 means after the user travels. localWallClock keeps it at 9:00 wherever they are, which suits habits and medication, and moves the schedule the next time the app opens. absoluteInstant, the default, keeps the same moment worldwide, which suits deadlines and meetings.',
        ],
        code: [
          {
            label: 'Daily reminder',
            language: 'dart',
            code: `final now = DateTime.now();
var nextNine = DateTime(now.year, now.month, now.day, 9);
if (!nextNine.isAfter(now)) {
  nextNine = DateTime(now.year, now.month, now.day + 1, 9);
}

await NotificationService.instance.scheduleNotification(
  ScheduledNotification(
    payload: const NotificationPayload(
      id: 7,
      title: 'Morning check-in',
      body: 'Log how you slept.',
      channelId: 'reminders',
      data: {'route': '/check-in'},
    ),
    scheduledTime: nextNine,
    repeatInterval: RepeatInterval.daily,
    semantics: NotificationScheduleSemantics.localWallClock,
  ),
);`,
            source: readme(NOTIFY, 'Repeat every day at 9:00'),
          },
        ],
      },
      {
        id: 'open-screen',
        heading: 'Step 8: Open the right screen on tap',
        body: [
          'Put a route in the payload data, then listen once after initialising. Taps that launched the app are kept until you start listening, so they are not lost. navigatorKey is the key you pass to MaterialApp.',
        ],
        code: [
          {
            label: 'Tap handling',
            language: 'dart',
            code: `NotificationService.instance.onRoutingEvent.listen((event) {
  navigatorKey.currentState?.pushNamed(event.target);
});`,
            source: readme(NOTIFY, 'Open a screen on tap'),
          },
        ],
      },
      {
        id: 'exact',
        heading: 'Step 9: Use exact timing only when the minute matters',
        body: [
          'By default Android may deliver a little late to save battery. Set exactTiming: true when late would be wrong, such as an alarm. On Android 14 and later, a new install of an app that targets Android 13 or higher does not get exact-alarm access until the user grants it, so request it first and handle a refusal.',
          'The package never switches to inexact timing on its own: without access it returns ExactAlarmPermissionFailure, and you decide what to do. Google Play also restricts exact alarms, so read its policy before you publish.',
        ],
        code: [
          {
            label: 'Exact schedule',
            language: 'dart',
            code: `await NotificationService.instance.requestPermission(
  context: context,
  includeExactAlarm: true,
);

final result = await NotificationService.instance.scheduleNotification(
  ScheduledNotification(
    payload: payload,
    scheduledTime: dueAt,
    exactTiming: true,
  ),
);

if (result.failureOrNull is ExactAlarmPermissionFailure) {
  // Tell the user, or schedule again with exactTiming: false.
}`,
            source: readme(NOTIFY, 'Deliver at the exact minute'),
          },
        ],
      },
      {
        id: 'manage',
        heading: 'Step 10: List and cancel what is scheduled',
        body: [
          'getPendingScheduled returns the ids still waiting, which is also the quickest way to check that a schedule was accepted. cancelAllScheduled clears pending notifications and leaves reminders alone; cancelAll clears everything, including notifications already on screen.',
        ],
        code: [
          {
            label: 'Pending and cancel',
            language: 'dart',
            code: `final pending = await NotificationService.instance.getPendingScheduled();
debugPrint('Pending: \${pending.valueOrNull}');

await NotificationService.instance.cancelScheduled(42);`,
            source: readme(NOTIFY, 'Cancel notifications'),
          },
        ],
      },
      {
        id: 'plugin-only',
        heading: 'The same daily reminder with flutter_local_notifications only',
        body: [
          'Here you set up the time zone yourself: load the database, ask the phone for its zone with flutter_timezone, and pass a TZDateTime. Without setLocalLocation, tz.local is not the user’s zone and 9:00 arrives at the wrong hour. matchDateTimeComponents is what makes it repeat: time for daily, dayOfWeekAndTime for weekly.',
          'Add flutter_local_notifications, timezone and flutter_timezone to your pubspec, keep the Android set-up from step 2, and on Android 13 and later request permission before you schedule.',
        ],
        code: [
          {
            label: 'Daily reminder, plugin only',
            language: 'dart',
            code: `import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_timezone/flutter_timezone.dart';
import 'package:timezone/data/latest_all.dart' as tz;
import 'package:timezone/timezone.dart' as tz;

final notifications = FlutterLocalNotificationsPlugin();

Future<void> setUpNotifications() async {
  tz.initializeTimeZones();
  final zone = await FlutterTimezone.getLocalTimezone();
  tz.setLocalLocation(tz.getLocation(zone.identifier));

  await notifications.initialize(
    settings: const InitializationSettings(
      android: AndroidInitializationSettings('@mipmap/ic_launcher'),
      iOS: DarwinInitializationSettings(),
    ),
  );

  await notifications
      .resolvePlatformSpecificImplementation<
        AndroidFlutterLocalNotificationsPlugin
      >()
      ?.requestNotificationsPermission();
}

Future<void> scheduleMorningCheckIn() async {
  final now = tz.TZDateTime.now(tz.local);
  var nextNine = tz.TZDateTime(tz.local, now.year, now.month, now.day, 9);
  if (!nextNine.isAfter(now)) {
    nextNine = tz.TZDateTime(tz.local, now.year, now.month, now.day + 1, 9);
  }

  await notifications.zonedSchedule(
    id: 7,
    title: 'Morning check-in',
    body: 'Log how you slept.',
    scheduledDate: nextNine,
    notificationDetails: const NotificationDetails(
      android: AndroidNotificationDetails(
        'reminders',
        'Reminders',
        channelDescription: 'Time-sensitive reminders',
      ),
    ),
    androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
    matchDateTimeComponents: DateTimeComponents.time,
  );
}`,
            source: { label: 'flutter_local_notifications README · Scheduling a notification', href: pubDevUrl('flutter_local_notifications') },
          },
        ],
      },
      {
        id: 'not-showing',
        heading: 'Scheduled notification not showing? Check these',
        body: ['Work down the list; each point has a different fix.'],
        list: [
          'Permission is off. A successful result only means the system accepted the request, so call checkPermission() and look at the status.',
          'A receiver is missing. Compare your AndroidManifest.xml with step 2.',
          'The time has passed. PastTimeFailure means the date you worked out is not in the future.',
          'It arrives, but late. That is Android saving battery. Use exact timing if the minute matters.',
          'It works in debug but not in release. The release build may have removed your notification icon as unused; list it in a keep.xml resource file.',
          'You changed the sound or importance and nothing happened. Android keeps the settings a channel was created with, so give the new version a new channel id.',
          'It fails only on some phones. Xiaomi, Huawei and others can stop apps in the background; dontkillmyapp.com lists the setting for each brand.',
          'Some are missing on iOS. The system keeps at most 64 pending notifications per app.',
        ],
      },
      {
        id: 'before-you-ship',
        heading: 'Before you ship',
        list: [
          'Test a fresh install with permission granted, denied and permanently denied.',
          'Test Android 12, 13, 14 and 15 or later (API 31, 33, 34 and 35+).',
          'Grant and refuse exact-alarm access, and try both an exact and an inexact schedule.',
          'Restart the phone and check that schedules come back.',
          'Change the time zone, open the app, and confirm wall-clock and absolute schedules behave as you expect.',
          'Tap a notification with the app open, in the background and closed.',
          'Run the release build, not only debug.',
        ],
      },
    ],
    faq: [
      {
        question: 'Do local notifications need Firebase or a server?',
        answer:
          'No. They are scheduled and shown by the phone, so they work offline. You need a push service such as Firebase Cloud Messaging only when a server decides when to notify. Since version 0.4.0, flutter_local_smart_notifications can show those messages too, through an adapter you add.',
      },
      {
        question: 'Do scheduled notifications survive a restart?',
        answer:
          'On Android, yes, once you declare the boot receiver from step 2: the system restores the schedules without opening your app. Dart code cannot run right after a restart, so the package checks its saved reminders the next time the app opens.',
      },
      {
        question: 'Will a notification appear when the app is closed?',
        answer:
          'Yes. Once scheduled, delivery belongs to the operating system, not to your Dart code. The exceptions are phones whose battery settings stop background apps, where the user may have to allow yours.',
      },
      {
        question: 'Why did my notification arrive late?',
        answer:
          'Without exactTiming, Android may deliver later to save battery. Some manufacturers also stop background work aggressively; the flutter_local_notifications README points to dontkillmyapp.com for device-specific settings.',
      },
      {
        question: 'Is there a limit on how many I can schedule?',
        answer:
          'iOS keeps 64 pending notifications. The package checks capacity before scheduling and returns PlatformLimitExceededFailure when the budget is used up. The flutter_local_notifications README also reports a limit of 500 alarms on Samsung phones.',
      },
    ],
    sources: [
      { label: 'flutter_local_smart_notifications on pub.dev (README)', href: pubDevUrl(NOTIFY) },
      { label: 'Native setup (doc/SETUP.md)', href: NOTIFY_SETUP.href },
      { label: 'flutter_local_notifications on pub.dev', href: pubDevUrl('flutter_local_notifications') },
      { label: 'flutter_timezone on pub.dev', href: pubDevUrl('flutter_timezone') },
      { label: 'Android 14: exact alarms are denied by default', href: 'https://developer.android.com/about/versions/14/changes/schedule-exact-alarms' },
    ],
  },
  {
    slug: 'flutter-local-smart-notifications-vs-flutter-local-notifications',
    kind: 'comparison',
    pubName: NOTIFY,
    writtenFor: '0.2.0',
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    official: { name: 'flutter_local_notifications', publisher: 'dexterx.dev', version: '23.0.4', href: pubDevUrl('flutter_local_notifications') },
    title: 'flutter_local_smart_notifications vs flutter_local_notifications: which should you use?',
    seoTitle: 'flutter_local_smart_notifications vs flutter_local_notifications',
    description:
      'An honest comparison of flutter_local_notifications, the Flutter Favorite plugin, and flutter_local_smart_notifications, a typed reminder layer built on it.',
    disclosure:
      'I wrote and maintain flutter_local_smart_notifications. flutter_local_notifications is maintained by dexterx.dev and is a Flutter Favorite; my package is built on it.',
    answer:
      'flutter_local_notifications is the broad, long-established option: six platforms, rich Android styles, foreground services, attachments and a low-level scheduling API you control fully. flutter_local_smart_notifications narrows that to reminders on Android and iOS and makes the hard parts explicit: DateTime scheduling with a chosen time-zone meaning, exact alarms that fail loudly, typed results and a routing stream. Choose the plugin for breadth; choose the package if your app is mostly reminders.',
    table: {
      rows: [
        { aspect: 'Maintained by', official: 'dexterx.dev (verified publisher); a Flutter Favorite', pkg: 'Hafiz Ali Abdullah (verified publisher solithx.com), one maintainer' },
        { aspect: 'Licence', official: 'BSD-3-Clause', pkg: 'MIT' },
        { aspect: 'Platforms', official: 'Android, iOS, macOS, Linux, Windows and web', pkg: 'Android and iOS' },
        { aspect: 'Relationship', official: 'The underlying plugin', pkg: 'Built on it: 0.2.0 depends on flutter_local_notifications ^23.0.3' },
        {
          aspect: 'Scheduling',
          official: 'zonedSchedule with a TZDateTime; you initialise the timezone database and look up the device zone yourself',
          pkg: 'scheduleNotification with a DateTime; time-zone data and the device zone are handled for you',
        },
        { aspect: 'Repeats', official: 'Daily or weekly by matching date-time components, plus interval-based periodic notifications', pkg: 'RepeatInterval: daily, weekly, monthly, yearly' },
        {
          aspect: 'Travel and clock changes',
          official: 'Follows the TZDateTime and zone you pass',
          pkg: 'Choose localWallClock or absoluteInstant per notification; wall-clock reminders re-sync after a zone change',
        },
        {
          aspect: 'Exact alarms (Android)',
          official: 'Chosen with androidScheduleMode; if the permission was revoked, the plugin logs an error and the notification is not scheduled',
          pkg: 'exactTiming: true returns ExactAlarmPermissionFailure when access is missing; never silently made inexact',
        },
        {
          aspect: 'Errors',
          official: 'Platform-specific: some cases throw (periodic notifications on Windows), some only log',
          pkg: 'Every call returns a NotificationResult; failures are typed values',
        },
        {
          aspect: 'Permissions',
          official: 'Per platform: requestNotificationsPermission on Android, requestPermissions on iOS and macOS',
          pkg: 'requestPermission(context:) with platform-neutral statuses and a re-check when the app resumes',
        },
        {
          aspect: 'Taps and actions',
          official: 'onDidReceiveNotificationResponse plus a background handler',
          pkg: 'onRoutingEvent stream; background taps are saved and delivered after the next initialisation',
        },
        {
          aspect: 'Extras',
          official: 'Big picture, inbox, messaging and media styles, progress, grouping, foreground services, full-screen intents, iOS attachments',
          pkg: 'Persistent reminders with actions, timeouts and limits, full-screen intent on request, reboot reconciliation',
        },
        { aspect: 'Native setup', official: 'Manifest permissions and receivers, Gradle desugaring', pkg: 'The same setup; the package does not edit native files' },
        { aspect: 'Maturity', official: 'Long-established; 23.0.4 checked on 9 Dec 2026', pkg: 'Pre-1.0 (0.2.0)' },
      ],
    },
    sections: [
      {
        id: 'official-strengths',
        heading: 'What flutter_local_notifications does well',
        body: [
          'flutter_local_notifications has been the standard local notification plugin for Flutter for years and carries the Flutter Favorite badge. It runs on Android, iOS, macOS, Linux, Windows and the web, and on Android it goes deep: big picture, inbox, messaging and media styles, progress and grouped notifications, full-screen intents, foreground services and channel management.',
          'Its scheduling API is precise and low level. zonedSchedule takes a TZDateTime, so you load the timezone database and find the device’s zone yourself, then pick an Android schedule mode. If exact-alarm permission has been revoked, the plugin logs an error and skips the notification, which is easy to miss in production.',
        ],
      },
      {
        id: 'package-adds',
        heading: 'What flutter_local_smart_notifications adds',
        body: [
          'flutter_local_smart_notifications narrows the surface to Android and iOS and to reminders. Scheduling takes a DateTime plus an explicit meaning, local wall clock or absolute instant; repeats go up to yearly; and every call returns a NotificationResult, so a refused exact alarm, a past time or a full iOS queue comes back as a value you can show.',
          'It also ships pieces most reminder apps end up writing: a permission flow with platform-neutral statuses and a re-check on resume, persistent reminders with action buttons and timeouts, and a routing stream that keeps background taps until the app next starts. The cost is a narrower feature set, more dependencies and a pre-1.0, single-maintainer package.',
        ],
      },
    ],
    choose: {
      official: [
        'You target macOS, Windows, Linux or the web as well as mobile.',
        'You need Android styles, progress notifications, grouping or a foreground service.',
        'You want direct control of every platform option, or fewer dependencies: the package adds permission_handler, device_info_plus, app_settings and more.',
        'Your scheduling already works on it.',
      ],
      pkg: [
        'Your app is mostly reminders: habits, medication, bills, check-ins.',
        'You want daily reminders that keep the same local time after travel or clock changes, without handling TZDateTime yourself.',
        'You want refused exact alarms, past times and platform limits back as values you can show the user.',
        'You need taps routed to a screen even when they happen while the app is closed.',
      ],
    },
    faq: [
      {
        question: 'Is flutter_local_smart_notifications a fork?',
        answer:
          'No. It depends on flutter_local_notifications and calls it underneath; that plugin still does the platform work.',
      },
      {
        question: 'Does either one send push notifications?',
        answer:
          'No. Both are local-only. Pair either with a push service when a server has to trigger delivery.',
      },
      {
        question: 'Can I use flutter_local_smart_notifications on desktop or the web?',
        answer:
          'Its README lists Android and iOS as the supported platforms. For desktop or web notifications, use flutter_local_notifications directly.',
      },
    ],
    sources: [
      { label: 'flutter_local_notifications on pub.dev', href: pubDevUrl('flutter_local_notifications') },
      { label: 'flutter_local_smart_notifications on pub.dev (README)', href: pubDevUrl(NOTIFY) },
      { label: 'flutter_local_smart_notifications source', href: `${GITHUB}/flutter_local_smart_notifications` },
    ],
  },
];

export const guidePath = (slug) => `/guides/${slug}/`;

export const guideSlugs = guides.map(({ slug }) => guidePath(slug));

export const findGuide = (slug) => guides.find((guide) => guide.slug === slug);

export const guidesForPackage = (pubName) => guides.filter((guide) => guide.pubName === pubName);
