/**
 * Every word on the site lives here. Edit freely.
 *
 * Markup: wrap words in *asterisks* to give them a marker highlight.
 * Display text is written in normal case; the zine theme uppercases it with CSS,
 * so the clean theme can show it in calm sentence case.
 */

export interface IconItem {
  icon: string;
  caption: string;
}

export interface Testimonial {
  quote: string;
  name: string;
}

export interface Fact {
  label: string;
  value: string;
}

export const copy = {
  nav: {
    brand: 'Eye Pollution',
    issue: 'Issue 01',
    links: [
      { href: '#message', label: 'Rant' },
      { href: '#wall', label: 'Wall' },
      { href: '#petition', label: 'Petition' },
    ],
    sound: 'Sound',
  },

  hero: {
    kicker: 'Issue #01 · A zine against AI flyer slop',
    titleTop: 'Eye',
    titleBottom: 'Pollution',
    subtitle: 'Your flyer looks like garbage.',
    lead:
      'Every time you print a flyer like this, most of your audience *shakes their head*. Some of them have already seen the same flyer for a different event, made from *the same prompt*.',
    stickers: ['Looks lazy!', 'Disgustingly unoriginal', 'Nobody checked it'],
    facts: [
      { label: 'Date', value: 'February 30nd' },
      { label: 'Time', value: '4 – ?' },
      { label: 'Location', value: 'Every lamp post' },
      { label: 'Price', value: 'Your eyesight' },
    ],
    contentsTitle: 'In this issue',
    contents: [
      { href: '#message', label: 'The rant' },
      { href: '#wall', label: 'Wall of shame' },
      { href: '#petition', label: 'Sign the petition' },
    ],
    annotation: 'start here',
    cta: 'Read the rant',
    finePrint:
      'Stay tuned to our social media, you know where to find us. Glow levels may exceed recommended daily limits. Fonts were picked by a machine that has never seen a font. Not responsible for lost eyesight or astronauts in your peripheral vision.',
  },

  message: {
    kicker: 'Letter from the editor · page 02',
    title: 'My eyes hurt',
    paragraphs: [
      'Every time I step outside, it is there. On the café door. On the lamp post. On the glass wall of the gym. In every WhatsApp group I am stuck in. A flyer with *eleven fonts*, a lens flare from no known sun, and a guitar on fire for what turns out to be a garage sale.',
      'I do not hate the AI. I hate the *effort that went missing*. Somebody typed "make a poster for karaoke night, make it pop" and hit print. Nobody checked it. Nobody asked if the date needed a triple neon outline. It got one anyway.',
      'My eyes never get a break. Everything glows. Everything is a *GRAND OPENING*. Every date is in 2026 and written in four fonts at once. The fine print is so small that I now believe it is just texture.',
      'So I made a zine about it. The Wall of Shame has faithful re-creations. If it hurts to look at, good. *Now you know how I feel* walking to the bus stop.',
      'Scroll down. Visit the Wall of Shame. Then sign the petition, and I will show you what a calm page looks like.',
    ],
    more: 'Read the full rant',
    less: 'Show less',
    pullQuote: 'Nobody checked it. It got a triple neon outline anyway.',
    symptomsTitle: 'Common symptoms',
    symptoms: [
      '👁️ Eye twitching near community notice boards',
      '🔥 Seeing flames on things that are not on fire',
      '✨ Sparkles in your peripheral vision',
      '🚀 Unexplained astronauts',
      '📍 Knowing three fake addresses by heart',
    ],
    testimonialsTitle: 'Letters to the editor',
    testimonials: [
      { quote: 'I saw a kava bar flyer with an astronaut on it. I still do not know why.', name: 'Priya, now wears sunglasses indoors' },
      { quote: 'My optometrist asked if I had been staring at the sun. I said no, a yard sale flyer.', name: 'Dev, 31' },
      { quote: 'The flyer said FREE ADMISSION* and the asterisk led nowhere.', name: 'Ana, still looking' },
      { quote: 'I counted seven fonts on a lost cat poster. We never found the cat.', name: 'Marcus, cat owner' },
    ],
  },

  wall: {
    kicker: 'Evidence locker · page 03',
    title: 'Wall of',
    titleAccent: 'Shame',
    subtitle: 'Faithful re-creations of real sightings. Actual photos coming soon.',
    exhibitLabel: 'Exhibit',
    carouselLabel: 'Flyers on the wall',
    prev: 'Previous flyers',
    next: 'Next flyers',
  },

  petition: {
    kicker: 'Form 05 · Public petition',
    title: 'Sign the',
    titleAccent: 'Petition',
    subtitle: 'To end the flyer slop',
    pledge:
      'I, the undersigned pair of eyeballs, ask that flyers go back to one or two fonts, readable text, and zero unexplained astronauts. I am not asking for perfection. I am asking for somebody to look at it before it gets printed.',
    counterLabel: 'Eyes saved so far',
    counterLoading: '…',
    counterOffline: 'Counter offline',
    button: 'Sign to end the slop',
    finePrint: 'No sign-in. No popup. One click per browser.',
    status: {
      signing: 'Verifying your eyeballs…',
      retrying: 'Counting your pain…',
      ok: 'Signed. Your eyes are free.',
      already: 'This browser already signed. Your eyes are free anyway.',
      capped: 'Your device has signed a few times already, so we did not count this one. Your eyes are free anyway.',
      offline: 'We could not reach the counter, but your heart is in the right place.',
    },
    signedNote: '✓ You signed. Thank you for protecting the eyes of strangers.',
    thanks: {
      title: 'Thank you.',
      body: [
        'This is what a page looks like when someone cares about design: one typeface, room to breathe, and nothing shouting at you.',
        'Your browser will stay this way. Share the link with someone who still has eyes to save.',
      ],
    },
  },

  footer: {
    shout: "Ain't nobody reading all that garbage!",
    infoBar: ['📍 1198 Your Retina Ave', '📞 1-800-MY-EYES', '🎟️ Admission: your sanity'],
    privacy: 'We store a one-way hash of your device to count you once. Nothing else.',
    credit: 'Made by a human, on purpose. Inspired by every flyer on every lamp post.',
  },

  wipe: 'Cleaning up…',
} as const;

export type Copy = typeof copy;
