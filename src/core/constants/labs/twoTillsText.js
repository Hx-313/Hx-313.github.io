import { siteLinks } from '../links.js';

const REPO = `${siteLinks.github}/Hx-313.github.io`;
const seconds = (ms) => `${(ms / 1000).toFixed(1)} s`;
const count = (n) => n.toLocaleString('en-US');

// /labs/two-tills: a practice shop, broken on purpose. Every number comes from src/data/twoTillsLab.json
// (written by lab/two-tills/run.mjs), so text that quotes a result is a function of that file.
export const TWO_TILLS_TEXT = Object.freeze({
  path: '/labs/two-tills/',
  seo: Object.freeze({
    title: 'Two Tills: an Offline POS Reliability Lab | Solithx',
    description: 'A small point-of-sale system broken in twelve ways and fixed: lost answers, double orders, crashes and offline tills, with measured results and code.',
    crumbHome: 'Home',
    crumbProjects: 'Projects',
    crumb: 'Two tills lab',
  }),
  back: Object.freeze({ label: 'Back to projects', href: '/projects/' }),
  chapter: Object.freeze({ index: 'Lab', label: 'Engineering lab' }),
  headline: Object.freeze({ lead: 'Two tills,', soft: 'one last burger.' }),
  intro: 'Two tills sell the same last burger. The internet drops during lunch. The server dies halfway through an order. This lab is a tiny shop built to be broken in those ways, then fixed, with every result counted.',
  notice: 'A practice project with made-up data. It contains no code, data or screens from WOS or any client.',
  factsAria: 'Results at a glance',
  facts: ({ failures, orders }) => {
    const wrong = (version) => failures.filter((item) => item[version] !== item.should).length;
    return [
      { id: 'tried', value: String(failures.length), label: 'failures caused on purpose' },
      { id: 'first', value: String(wrong('first')), label: 'broke the simple first version' },
      { id: 'final', value: String(wrong('final')), label: 'broke the final version' },
      { id: 'speed', value: `${orders[0].p50} ms`, label: 'to save an order from one till' },
    ];
  },
  toc: 'On this page',

  design: Object.freeze({
    id: 'how-it-fits',
    title: 'How it fits together',
    short: 'Design',
    lead: 'Follow one order from the till to the kitchen. Each step only trusts what the step before it has saved.',
    caption: 'One order, from the till to the kitchen. The network in the middle is the part that fails most.',
    steps: Object.freeze([
      { id: 'till', name: 'Till', tone: 'lime', text: 'Gives the sale its own number and saves it on the till before sending anything.', link: 'order number, item, quantity' },
      { id: 'network', name: 'Network', tone: 'pink', text: 'Can lose a message, repeat it, slow it down or disappear.', link: 'the same order, maybe twice' },
      { id: 'shop', name: 'Shop', tone: 'sky', text: 'Checks the device, looks up its own price and recognises numbers it has seen.', link: 'one save, all or nothing' },
      { id: 'database', name: 'Database', tone: 'peach', text: 'Stores the stock, the order and the kitchen ticket together.', link: '“what came after ticket 41?”' },
      { id: 'kitchen', name: 'Kitchen screen', tone: 'mint', text: 'Asks for everything after the last ticket it showed, so a missed answer is asked for again.' },
    ]),
  }),

  failures: Object.freeze({
    id: 'what-breaks',
    title: 'Twelve ways to break it',
    short: 'Failures',
    lead: 'Each failure is caused for real, against a simple first version and the final one. The numbers are counted in the database afterwards.',
    counts: 'Counted',
    should: 'Should be',
    first: 'First version',
    final: 'Final version',
    right: 'right',
    wrong: 'wrong',
    items: Object.freeze({
      'last-one': { title: 'Two tills sell the last burger at once', text: 'Both check the stock, both see one left.', counted: 'burgers sold' },
      'lost-answer': { title: 'The answer gets lost', text: 'The shop saves the order, the till never hears back and sends it again.', counted: 'orders saved' },
      'slow-answer': { title: 'The answer comes too late', text: 'The till gives up waiting and tries again, twice.', counted: 'orders saved' },
      'five-copies': { title: 'One order arrives five times', text: 'Five copies of the same message land at the same moment.', counted: 'orders saved' },
      'offline-lunch': { title: 'No internet during lunch', text: 'A till sells twenty times with no connection, then reconnects. Even the first version copes.', counted: 'orders that reach the shop' },
      'till-crash': { title: 'The till dies before sending', text: 'Three sales are made, then the till’s program is killed and started again.', counted: 'orders that reach the shop' },
      'shop-crash': { title: 'The shop dies halfway', text: 'The server is killed after taking the stock and before saving the order.', counted: 'burgers missing from the count' },
      'both-offline': { title: 'Both tills sell the last one offline', text: 'Nobody can prevent this one, because neither till can ask. The sale that can’t be filled must reach a person.', counted: 'sales flagged for staff' },
      'kitchen-offline': { title: 'The kitchen screen misses a message', text: 'Five tickets are sent, and the screen drops off before they land.', counted: 'tickets shown after reconnecting' },
      'wrong-clock': { title: 'A till’s clock is an hour slow', text: 'Tickets sorted by the till’s time jump the queue.', counted: 'tickets in the wrong place' },
      'changed-price': { title: 'A till sends its own price', text: 'A 900 burger arrives marked as 1.', counted: 'orders at the wrong price' },
      stranger: { title: 'An unknown device sends an order', text: 'Something on the same network pretends to be a till.', counted: 'orders accepted from it' },
    }),
  }),

  decisions: Object.freeze({
    id: 'decisions',
    title: 'Six decisions, and what each one costs',
    short: 'Decisions',
    lead: 'Every fix gives something up. Open one to see what was turned down and why.',
    why: 'Why',
    instead: 'Instead of',
    cost: 'The cost',
    items: ({ orders }) => {
      const ten = (sync) => count(orders.find((row) => row.sync === sync && row.tills === 10).perSecond);
      return [
        { id: 'own-number', title: 'The till numbers its own orders', why: 'Sending the same number again is harmless, because the shop recognises it and repeats its first answer.', instead: 'Letting the shop hand out numbers. If that answer is lost, the retry looks like a new sale.', cost: 'The shop has to remember every number for as long as a till might resend it.' },
        { id: 'save-first', title: 'Save on the till, then send', why: 'A sale survives a lost connection or a crashed till, and the queue at the counter keeps moving.', instead: 'Sending straight away and showing an error when it fails.', cost: 'An offline till can sell something that is already gone. Staff then have to put it right with the customer.' },
        { id: 'together', title: 'Stock, order and ticket are saved together', why: 'A crash leaves all three or none, so the stock always matches the orders.', instead: 'Three saves in a row, which is simpler and usually works.', cost: 'Orders are saved one at a time, which limits how many fit into a second.' },
        { id: 'kitchen-asks', title: 'The kitchen screen asks for what it missed', why: 'It names the last ticket it showed. If an answer is lost, asking again returns the same tickets.', instead: 'Sending each ticket once and hoping the screen was listening.', cost: 'A new ticket waits until the screen’s next question.' },
        { id: 'wait-for-disk', title: 'Wait for the disk on every order', why: 'Once a till hears “accepted”, the order should survive a power cut.', instead: `The faster setting, which saved ${ten('NORMAL')} orders a second here instead of ${ten('FULL')} but can lose the last few in a power cut.`, cost: 'About half the speed. A single shop never gets near either number.' },
        { id: 'one-file', title: 'One database file, no database server', why: 'One shop on one machine needs nothing more, and there is less to set up and break.', instead: 'PostgreSQL, which is the better choice once several branches write at the same time.', cost: 'It doesn’t grow past one machine without moving.' },
      ];
    },
  }),

  speed: Object.freeze({
    id: 'speed',
    title: 'How fast it is, and where it stops',
    short: 'Speed',
    lead: ({ orders }) => {
      const [one, ten, fifty] = orders.filter(({ sync }) => sync === 'FULL');
      return `Ten tills save ${count(ten.perSecond)} orders a second. Fifty save ${count(fifty.perSecond)}, and each one waits about ${Math.round(fifty.p50 / one.p50)} times longer than a till on its own. Orders are saved one at a time, so past ten tills only the queue grows.`;
    },
    caption: 'Orders saved by the final version, waiting for the disk each time. Middle result of three runs.',
    tills: 'Tills at once',
    perSecond: 'Orders a second',
    typical: 'Typical wait',
    slowest: 'Slowest 5% wait over',
    unit: 'ms',
    tillsAt: (n) => (n === 1 ? '1 till' : `${n} tills`),
    report: Object.freeze({
      title: 'One index, one slow report',
      text: ({ report }) => `“What did this till sell today?” asked of ${count(report.rows)} past orders. Without an index the database reads every order. With one it goes straight to the right ones.`,
      before: 'Before',
      after: 'After',
      ms: (value) => (value < 1 ? `${value.toFixed(2)} ms` : `${Math.round(value)} ms`),
      cost: ({ report }) => `Building the index took ${seconds(report.buildMs)}, and every new order now has one more thing to update.`,
    }),
    machine: ({ machine, ranOn }) => `Measured on ${ranOn} on one laptop (${machine.cpu.replace(/ with .*/, '')}, ${machine.memoryGb} GB, Node ${machine.node}). The test and the shop shared that laptop, so use these numbers to compare choices, not as a promise.`,
  }),

  threats: Object.freeze({
    id: 'misuse',
    title: 'Who could misuse it',
    short: 'Security',
    lead: 'A walk through each way in, what stops it, and what this lab leaves open.',
    tested: 'Tested',
    open: 'Open',
    items: Object.freeze([
      { id: 'pretend', threat: 'A stranger’s device pretends to be a till', answer: 'Every device has its own secret. Without one, nothing is read or saved.', tested: true },
      { id: 'price', threat: 'A changed till sends a lower price', answer: 'The shop uses its own price list and ignores any price it is sent.', tested: true },
      { id: 'again', threat: 'An old order is sent again', answer: 'The shop recognises the number and repeats its first answer.', tested: true },
      { id: 'reuse', threat: 'An order number is reused for a different order', answer: 'It is refused, and the first order stays as it was.', tested: true },
      { id: 'kitchen', threat: 'The kitchen screen’s secret is used to place orders', answer: 'The kitchen can only read tickets, and tills can only send orders.', tested: true },
      { id: 'rubbish', threat: 'Broken or oversized messages', answer: 'Anything over 2 KB or with missing or impossible values is refused.', tested: true },
      { id: 'flood', threat: 'A device sends thousands of orders a second', answer: 'Nothing yet. A real shop needs a limit per device.', tested: false },
      { id: 'who', threat: '“I never made that sale”', answer: 'Each order names the till, but not the person. A real shop needs staff sign-in.', tested: false },
      { id: 'listen', threat: 'Someone listens on the network or copies a till’s disk', answer: 'Nothing yet. A real shop needs HTTPS and an encrypted disk.', tested: false },
    ]),
  }),

  incident: Object.freeze({
    id: 'incident',
    title: 'A practice incident',
    short: 'Incident',
    lead: ({ incident }) => `The goal: ${incident.target.share * 100}% of orders confirmed within ${incident.target.withinMs / 1000} seconds. Two tills kept selling while an end-of-day report was started at the worst moment.`,
    scripted: 'It was run on purpose, and the response followed a script with a fixed five-second pause to read the log. The times show how the system behaves, not how fast a person is.',
    timelineAria: 'Incident timeline',
    at: (ms) => `+${seconds(ms)}`,
    events: Object.freeze({
      'report-started': () => 'The report starts and locks the database. New orders can’t be saved.',
      alert: ({ waiting }) => `The alert fires. ${waiting} orders are waiting on the tills.`,
      'report-stopped': ({ waiting }) => `The log says “database is locked”. The report is stopped with ${waiting} orders waiting.`,
      'caught-up': () => 'The tills have sent everything they were holding.',
      healthy: () => 'Back within the goal.',
    }),
    impactTitle: 'What it cost',
    impact: ({ incident }) => `${incident.late} of ${incident.sold} orders were confirmed late, the slowest after ${seconds(incident.longestWaitMs)}. ${incident.lost === 0 ? 'None were lost, because every sale was already saved on its till.' : `${incident.lost} were lost.`}`,
    causeTitle: 'Why it happened',
    cause: 'The report only reads, but it opened the database in a way that blocks everyone else from saving, and it stayed open while it worked.',
    fixTitle: 'What changed',
    fix: ({ afterFix }) => `The report now opens the database read-only. The same test was run again with it: ${afterFix.late} of ${afterFix.sold} orders were late.`,
  }),

  limits: Object.freeze({
    id: 'limits',
    title: 'What this doesn’t prove',
    short: 'Limits',
    items: Object.freeze([
      'It is one shop on one computer. Several branches sharing stock is a harder problem.',
      'The card payment is a short pause, not a real card machine.',
      'Programs were killed, but nobody cut the power or filled the disk.',
      'No real customer has used it. A live shop finds failures nobody thinks to test.',
    ]),
  }),

  run: Object.freeze({
    id: 'run-it',
    title: 'Run it yourself',
    short: 'Code',
    text: 'It needs Node 24 or newer and nothing else. It takes a little over a minute and prints every number on this page.',
    commandLabel: 'Terminal',
    command: `git clone ${REPO}.git\ncd Hx-313.github.io\nnode lab/two-tills/run.mjs`,
    copy: Object.freeze({ copy: 'Copy', copied: 'Copied ✓', copyAria: 'Copy the commands', copiedAria: 'Commands copied' }),
    code: Object.freeze({ label: 'Read the code', href: `${REPO}/tree/main/lab/two-tills`, aria: 'opens in a new tab' }),
  }),

  cta: Object.freeze({
    heading: 'What happens in your shop when the internet drops?',
    text: 'If you are not sure, that is a good place to start. Tell me what your busiest hour looks like and what has gone wrong in it before.',
    start: 'Tell me about your shop',
    request: Object.freeze({ category: 'Business tool', service: 'A system that keeps working offline' }),
    routeIds: Object.freeze(['wos', 'systems', 'rescue']),
  }),

  // How other pages point here.
  teaser: Object.freeze({
    label: 'Engineering lab',
    title: 'Two tills, one last burger',
    text: 'A practice point-of-sale system, broken in twelve ways and fixed, with the design, the decisions, the speed tests and a practice incident.',
    cta: 'See what broke',
  }),
});
