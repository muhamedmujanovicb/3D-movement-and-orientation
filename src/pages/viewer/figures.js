//what the viewer can show: how to build each figure and where the camera should stand
import {axeBrute} from '../../assets/scripts/figures/axeBrute.js';
import {bear} from '../../assets/scripts/figures/bear.js';
import {extendedArmor} from '../../assets/scripts/figures/extendedArmor.js';
import {ghoul} from '../../assets/scripts/figures/ghoul.js';
import {ghoulBrute} from '../../assets/scripts/figures/ghoulBrute.js';
import {moonKnight} from '../../assets/scripts/figures/moonKnight.js';
import {knight} from '../../assets/scripts/figures/nightmareKnight.js';
import {nightmareLord} from '../../assets/scripts/figures/nightmareLord.js';
import {paladinArmor} from '../../assets/scripts/figures/paladinArmor.js';
import {transform, withTransform} from '../../assets/scripts/figures/plates.js';
import {powerArmor} from '../../assets/scripts/figures/powerArmor.js';
import {hammerProp, pistolProp} from '../../assets/scripts/figures/props.js';
import {redBlade} from '../../assets/scripts/figures/redBlade.js';
import {supportGunner} from '../../assets/scripts/figures/supportGunner.js';
import {supportKnight} from '../../assets/scripts/figures/supportKnight.js';
import {terminatorArmor} from '../../assets/scripts/figures/terminatorArmor.js';
import {werewolf} from '../../assets/scripts/figures/werewolf.js';

//height, middle and width frame the whole figure. face is [x, y, z, distance] for the close-up.
//seed keeps every scratch and tuft of fur in the same place each time
export const FIGURES = [
  {id: 'extended-armor', name: 'Extended Armor', build: () => extendedArmor(), height: 9.8, middle: 4.7, width: 10, face: [0, 7.6, 0.6, 6.5], turn: 0.3, note: 'Second armor, after wave 2. Polished royal blue with overlapping plates, a V of light and the white cape.'},
  {id: 'paladin-armor', name: 'Paladin Armor', build: () => paladinArmor(), height: 10.4, middle: 4.9, width: 10.5, face: [0, 7.8, 0.6, 6.8], turn: -0.3, note: 'Third armor, after wave 4. Dark chipped plate, a crescent on the brow, and a second sword on his back.'},
  {id: 'power-armor', name: 'Power Armor', build: () => powerArmor(), height: 9.8, middle: 4.7, width: 11, face: [0, 7.7, 0.6, 7], turn: 0.25, note: 'Fourth armor, after wave 6. Wide rounded casings with worn steel rims and a turbine pack.'},
  {id: 'terminator-armor', name: 'Heavy Terminator Armor', build: () => terminatorArmor(), height: 10.4, middle: 4.9, width: 12, face: [0, 7.7, 0.6, 7.5], turn: 0.32, note: 'Last armor, after wave 8. A heavy gun for his right hand, a flamethrower for his left, and eight rockets on his back.'},
  {id: 'support-knight', name: 'Support Knight', build: () => supportKnight(), height: 10, middle: 4.8, width: 10, face: [0, 7.7, 0.6, 6.5], turn: -0.35, note: 'Fights on the ground beside the castle. White engraved plate and a longsword.'},
  {id: 'support-gunner', name: 'Support Gunner', build: () => supportGunner(), height: 9.8, middle: 4.7, width: 10, face: [0, 7.6, 0.6, 6.5], turn: 0.25, note: 'Stands on the castle wall and shoots climbers and flyers with his plasma rifle.'},
  {id: 'moon-knight', name: 'Regular Armor', build: () => moonKnight(), height: 9.6, middle: 4.6, width: 8.6, face: [0, 7.6, 0.6, 6.5], turn: 0.42, note: 'The armor he starts in. Rounded helm with a slit of blue light, layered shoulders and a crescent on his chest.'},
  {id: 'werewolf', name: 'Nightmare Werewolf', build: () => werewolf(), height: 15.6, middle: 7.4, width: 15, face: [0, 11.2, 4.4, 11], turn: -0.5, note: 'Boss of every 5th wave. Hunched and huge, with a mouth and claws that burn from inside.'},
  {id: 'nightmare-lord', name: 'Nightmare Lord', build: () => nightmareLord(), height: 16.4, middle: 7.9, width: 21, face: [0, 9.6, 0.4, 8.5], turn: -0.12, note: 'The main villain, wave 10. Black scale, feathered wings, and a sword as long as he is tall.'},
  {id: 'pistol', name: 'Plasma pistol', build: () => withTransform(transform(0, 4.2, -1.8, 0, 0, 0, 4), pistolProp), height: 5.5, middle: 4.8, width: 8, face: [0, 5.2, 6, 9], turn: -1.05, note: 'Moon Knight’s sidearm.'},
  {id: 'hammer', name: 'Lightning hammer', build: () => withTransform(transform(0, 3.6), hammerProp), height: 12.6, middle: 6.1, width: 8, face: [0, 9.3, 0.5, 8], turn: -0.6, note: 'Drops onto the castle in a lightning strike.'},
  {id: 'ghoul', name: 'Ghoul', build: () => ghoul(), height: 11.4, middle: 5.4, width: 12.5, face: [0, 6.2, 3.6, 8.5], turn: -0.5, note: 'Hunched and pale, with a burning mane and a wide grin.'},
  {id: 'brute', name: 'Ghoul Brute', build: () => ghoulBrute(), height: 16.8, middle: 8, width: 14.5, face: [0.1, 11, 1.6, 12], turn: -0.25, note: 'Living shadow with two mismatched eyes and two mouths. It stands on roots, not feet.'},
  {id: 'bear', name: 'Bear', build: () => bear(), height: 13, middle: 6.5, width: 12, face: [0, 10.6, 2, 9], turn: -0.35, note: 'Rearing up with its jaws open, its mouth torn wider by red cracks.'},
  {id: 'knight', name: 'Knight', build: () => knight(), height: 12.2, middle: 5.6, width: 8.5, face: [0, 8.4, 0.8, 8.5], turn: -0.4, note: 'A pale beaked helm and great horns, leaning on two swords.'},
  {id: 'knight-red', name: 'Knight, red blade', build: () => redBlade(), height: 12.4, middle: 5.9, width: 11, face: [0, 8.3, 0.5, 8], turn: -0.3, note: 'The second knight: spiked helm, torn cloak and a blood-red sword.'},
  {id: 'axe-brute', name: 'Axe Brute', build: () => axeBrute(), height: 13.4, middle: 6.4, width: 10.5, face: [-0.1, 9.4, 0.7, 8.5], turn: -0.15, note: 'A wall of steel with a crescent axe on its shoulder.'}
].map((figure, i) => ({...figure, seed: 1000 + i * 77}));

//several figures side by side: [figure, x, z, size]
export const LINE_UPS = [
  {
    id: 'suits',
    button: 'All armors',
    name: 'Armor line-up',
    note: 'Regular, Extended, Paladin, Power and Heavy Terminator, with the two support knights at the ends.',
    view: {height: 12, width: 68, middle: 4.6, x: -1.5, raise: 0.07},
    places: [
      ['moon-knight', -21, 0, 1],
      ['extended-armor', -12.5, 0, 1],
      ['paladin-armor', -3.5, 0, 1],
      ['power-armor', 6, 0, 1],
      ['terminator-armor', 16.5, 0, 1],
      ['support-knight', -30, -1, 1],
      ['support-gunner', 26.5, -1, 1]
    ]
  },
  {
    id: 'monsters',
    button: 'All monsters',
    name: 'All monsters',
    note: 'Side by side, with the two bosses at their larger size.',
    view: {height: 24, width: 72, middle: 8, x: 0, raise: 0.16},
    places: [
      ['werewolf', -25, -15, 1.4],
      ['nightmare-lord', 0, -16, 1.25],
      ['brute', 25, -14, 0.82],
      ['axe-brute', -31, 1, 1],
      ['knight', -11, -1, 1],
      ['knight-red', 12, -1, 1],
      ['ghoul', -17, 13, 0.65],
      ['moon-knight', 0, 12, 1],
      ['bear', 17, 12, 0.85]
    ]
  }
];

export const GROUPS = [
  {name: 'Moon Knight', ids: ['moon-knight', 'extended-armor', 'paladin-armor', 'power-armor', 'terminator-armor', 'suits']},
  {name: 'Allies', ids: ['support-knight', 'support-gunner']},
  {name: 'Monsters', ids: ['ghoul', 'brute', 'bear', 'knight', 'knight-red', 'axe-brute', 'werewolf', 'nightmare-lord', 'monsters']},
  {name: 'Weapons', ids: ['pistol', 'hammer']}
];
