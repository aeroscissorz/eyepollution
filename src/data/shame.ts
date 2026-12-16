/**
 * Wall of Shame manifest.
 *
 * Entries without `src` render as CSS-built placeholder flyers.
 * To use a real photo, drop the file in `public/shame/` and set
 * `src: '/shame/your-file.webp'`. Keep `title` as the alt text.
 */
export interface ShameEntry {
  src?: string;
  title: string;
  caption: string;
  /** Optional small line above the title on placeholder flyers. */
  kicker?: string;
  /** Optional sticker text on placeholder flyers. */
  badge?: string;
  /**
   * Optional generated flyer art (public/assets/illustrations/flyers/<art>.webp),
   * shown on the placeholder in the slop theme only. Lowercase letters, digits and dashes.
   */
  art?: string;
}

export const shame: ShameEntry[] = [
  { kicker: 'Skate Station presents', title: 'Adult Night', badge: '16+', caption: 'Spotted on a roller rink door. Six fonts, one shoe.', art: 'flyer-01' },
  { kicker: 'Cruising for the light', title: '250 Miles of Hope', badge: 'July 4', caption: 'A car show, a sunset, and a galaxy. All at once.', art: 'flyer-02' },
  { kicker: 'Tonight only!', title: 'Karaoke Night!', badge: '9PM', caption: 'The microphone is on fire. Nobody asked why.', art: 'flyer-03' },
  { kicker: 'What is', title: 'Kava?', badge: '1st shell free', caption: 'Includes one astronaut, for reasons unknown.', art: 'flyer-04' },
  { kicker: 'Every Friday', title: '$20 All You Can Drink', badge: 'Special!', caption: 'Four drinks pictured. Two have fruit growing out of them.', art: 'flyer-05' },
  { kicker: 'Fear market', title: 'Tropical Terror Swap Meet', badge: '10A-4P', caption: 'Font chosen by a skull. Layout chosen by a palm tree.', art: 'flyer-06' },
  { kicker: 'Rustic • Modern', title: 'Grand Opening!', badge: 'June 19-21', caption: 'Furniture store. The barn is glowing.', art: 'flyer-07' },
  { kicker: 'Bring your A-game', title: 'Spades Game Night', badge: 'Free food', caption: 'Every player has a slightly different number of fingers.', art: 'flyer-08' },
  { kicker: 'Mid summer', title: 'Night Market', badge: '10% off', caption: 'A metaphysical faire with nine competing ribbons.', art: 'flyer-09' },
  { kicker: 'America turns', title: '250th!', badge: 'Free!', caption: 'A gas station cleaning offer, now with fireworks.', art: 'flyer-10' },
  { kicker: 'New loyalty', title: 'Program!', badge: 'Starts now', caption: 'Twelve punch cards. Zero explanation.', art: 'flyer-11' },
  { kicker: 'Put this', title: 'On Your Hot Dog', badge: 'Bad decisions', caption: 'Pickle sauce, drip font, and a glowing bottle.', art: 'flyer-12' },
  { kicker: 'Margaritaville', title: 'Boos Cruise', badge: 'Oct 2026', caption: 'A ship, a witch, a skeleton, and a yacht rock band.', art: 'flyer-13' },
  { kicker: 'Now forming', title: 'Travel Ball Team', badge: '8U', caption: 'The mascot is a biscuit holding a bat.', art: 'flyer-14' },
  { kicker: 'Run for the blue', title: '10K Now Open!', badge: '$20', caption: 'The runners have the same face.', art: 'flyer-15' },
  { kicker: 'Lost', title: 'Cat!!', badge: 'Reward', caption: 'Seven fonts. We never found the cat.' },
];
