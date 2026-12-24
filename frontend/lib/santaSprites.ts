// Hand-authored 2D directional Santa sprites.
//
// There are six independently drawn pieces of artwork — front view, back view,
// left profile, right profile, climb (underside) view and descent (top-down)
// view. No direction is produced by flipping, mirroring or rotating another
// one: every orientation is its own drawing with its own silhouette, so Santa
// genuinely looks like he is facing, climbing or descending in that direction.

import type { SantaDirection } from '@/types/santa';

const PAL = {
  coat: '#d92b2b',
  coatDark: '#a31a1a',
  coatShade: '#7d1010',
  trim: '#fafafa',
  skin: '#f6c9a2',
  skinShade: '#e0a97e',
  beard: '#ffffff',
  beardShade: '#e8e6e0',
  hat: '#d92b2b',
  gold: '#f0b429',
  goldDark: '#b98a14',
  sack: '#8a5a2b',
  sackShade: '#6d4520',
  belt: '#2b2119',
  nose: '#e8987c',
  dark: '#26150f',
  reindeer: '#8a5a2b',
  antler: '#6d4520',
  speed: 'rgba(255, 214, 110, 0.85)',
} as const;

const open = (size: number) =>
  `<svg class="santa-sprite" viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">`;

/* ------------------------------------------------------------------ */
/* FRONT — Santa faces the camera (idle at a stop, or flying south).   */
/* Big friendly face, waving arm, sleigh seen head-on with both        */
/* runners peeking out at the bottom.                                 */
/* ------------------------------------------------------------------ */
function frontSvg(): string {
  return `${open(64)}
    <!-- speed wisps behind the sleigh -->
    <path d="M6 49h8" stroke="${PAL.speed}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    <path d="M4 54h10" stroke="${PAL.speed}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    <!-- sleigh head-on: curved red hull with twin runners -->
    <path d="M9 41 Q32 47 55 41 L55 50 Q32 56 9 50 Z" fill="${PAL.coat}"/>
    <path d="M9 41 Q32 47 55 41 L55 44 Q32 50 9 44 Z" fill="${PAL.coatDark}"/>
    <circle cx="9" cy="43" r="3" fill="none" stroke="${PAL.gold}" stroke-width="2"/>
    <circle cx="55" cy="43" r="3" fill="none" stroke="${PAL.gold}" stroke-width="2"/>
    <path d="M12 56 Q14 53 18 54 M52 56 Q50 53 46 54" stroke="${PAL.gold}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <g stroke="${PAL.goldDark}" stroke-width="2" stroke-linecap="round">
      <path d="M14 51v5M50 51v5"/>
    </g>
    <!-- boots peeking over the edge -->
    <ellipse cx="25" cy="43.5" rx="3.2" ry="2" fill="${PAL.dark}"/>
    <ellipse cx="39" cy="43.5" rx="3.2" ry="2" fill="${PAL.dark}"/>
    <!-- coat -->
    <path d="M21 27 Q32 23 43 27 L43 41 Q32 45 21 41 Z" fill="${PAL.coat}"/>
    <!-- waving arm raised on his right (our left), other on the rail -->
    <path d="M22 30 Q15 28 13 21" stroke="${PAL.coat}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M13 21l1.5-3" stroke="${PAL.trim}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="13" cy="19" r="2.6" fill="#f2dede" stroke="${PAL.trim}"/>
    <path d="M28 36h8" stroke="${PAL.belt}" stroke-width="3.4"/>
    <rect x="30.2" y="34.6" width="3.6" height="4.4" rx="0.8" fill="${PAL.gold}"/>
    <path d="M20 36.5 Q32 41 44 36.5 L44 39.5 Q32 44 20 39.5 Z" fill="${PAL.trim}"/>
    <!-- beard + face -->
    <path d="M23 18 Q23 10.5 32 10.5 Q41 10.5 41 18 L41 26 Q41 33 32 33 Q23 33 23 26 Z" fill="${PAL.beard}"/>
    <circle cx="32" cy="17" r="7" fill="${PAL.skin}"/>
    <path d="M25.5 23 Q32 26.5 38.5 23 L38.5 27 Q32 31 25.5 27 Z" fill="${PAL.beardShade}"/>
    <path d="M27.5 22.5 q2.2 1.8 4.5 0 M36.5 22.5 q-2.2 1.8 -4.5 0" stroke="${PAL.beard}" stroke-width="2.4" fill="none"/>
    <circle cx="32" cy="21.4" r="1.7" fill="${PAL.nose}"/>
    <circle cx="28.6" cy="17.4" r="1.15" fill="${PAL.dark}"/>
    <circle cx="35.4" cy="17.4" r="1.15" fill="${PAL.dark}"/>
    <path d="M30 19 q2 -1.4 4 0" stroke="${PAL.skinShade}" stroke-width="0.9" fill="none" opacity="0.5"/>
    <!-- rosy cheeks -->
    <circle cx="26.8" cy="20" r="1.5" fill="${PAL.nose}" opacity="0.45"/>
    <circle cx="37.2" cy="20" r="1.5" fill="${PAL.nose}" opacity="0.45"/>
    <!-- hat: band straight, pompom bouncing off to the side -->
    <path d="M24 12 Q26 5.5 32 5.5 Q40 5.5 40.5 12.5 L39.5 14.5 Q32 11.5 24.6 14 Z" fill="${PAL.hat}"/>
    <path d="M24 11.4 Q32 8.4 40.4 12 L40.4 15.4 Q32 11.6 24 15.2 Z" fill="${PAL.trim}"/>
    <circle cx="41.6" cy="7" r="2.9" fill="${PAL.trim}"/>
    <circle cx="41.6" cy="7" r="2.9" fill="none" stroke="${PAL.beardShade}" stroke-width="0.8"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* BACK — We see Santa from behind (flying north, heading away).       */
/* Back of hat and hood, white hair tufts, gift sack riding behind him */
/* and the rear of the sleigh with its scrollwork.                     */
/* ------------------------------------------------------------------ */
function backSvg(): string {
  return `${open(64)}
    <path d="M6 49h8" stroke="${PAL.speed}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    <path d="M4 54h10" stroke="${PAL.speed}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    <!-- gift sack riding behind him -->
    <path d="M41 36 Q40 25 45 23.5 Q47 21.5 48.5 23.5 Q53 25.5 52 36 Q52 43 46.5 43 Q41 43 41 36 Z" fill="${PAL.sack}"/>
    <path d="M46.5 43 Q46 33.5 46.5 24.5" stroke="${PAL.sackShade}" stroke-width="1.6" fill="none" opacity="0.7"/>
    <path d="M44 23.2 Q46.5 20.4 49 23.2 Q47.8 25.4 44 23.2 Z" fill="${PAL.sackShade}"/>
    <!-- tied rope -->
    <path d="M45.2 23.8 q1.3 1.6 2.6 0" stroke="${PAL.gold}" stroke-width="1.2" fill="none"/>
    <!-- sleigh rear view -->
    <path d="M10 40 Q18 34 22 34 L42 34 Q46 34 54 40 L53 50 Q32 55 11 50 Z" fill="${PAL.coat}"/>
    <path d="M18 36 L20 49 M46 36 L44 49" stroke="${PAL.coatDark}" stroke-width="1.4" opacity="0.8"/>
    <path d="M15.5 35 Q18 31 20.5 35 M43.5 35 Q46 31 48.5 35" stroke="${PAL.gold}" stroke-width="2" fill="none"/>
    <path d="M10 40 Q18 34 22 34 L42 34 Q46 34 54 40 L53.2 43 Q32 48.5 10.8 43 Z" fill="${PAL.coatDark}" opacity="0.55"/>
    <path d="M14 51 q3-3 6 0 M50 51 q-3-3-6 0" stroke="${PAL.gold}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <g stroke="${PAL.goldDark}" stroke-width="2" stroke-linecap="round">
      <path d="M16 51v5M48 51v5"/>
    </g>
    <!-- coat seen from the back -->
    <path d="M22 28.5 Q32 25 42 28.5 L42 40 Q32 44 22 40 Z" fill="${PAL.coat}"/>
    <path d="M31.5 29 L31.5 39" stroke="${PAL.coatDark}" stroke-width="1.2" opacity="0.7"/>
    <path d="M22 34 Q32 38.5 42 34 L42 37 Q32 41.5 22 37 Z" fill="${PAL.belt}"/>
    <rect x="30.2" y="33.6" width="3.6" height="4.2" rx="0.8" fill="${PAL.gold}"/>
    <path d="M21.5 29 Q32 34 42.5 29 L42.5 32 Q32 37 21.5 32 Z" fill="${PAL.trim}"/>
    <!-- white hair tufts sticking out under the hat -->
    <circle cx="25.6" cy="21.3" r="2.5" fill="${PAL.beard}"/>
    <circle cx="38.4" cy="21.3" r="2.5" fill="${PAL.beard}"/>
    <!-- back of head: hat covers it, white rim below -->
    <circle cx="32" cy="17" r="8.2" fill="${PAL.hat}"/>
    <path d="M24 17.5 A8.2 8.2 0 0 1 40 17.5 Z" fill="${PAL.hat}" opacity="0"/>
    <path d="M24.2 19 Q32 15 39.8 19 L39.8 21.6 Q32 25 24.2 21.6 Z" fill="${PAL.trim}"/>
    <!-- hat fold and pompom hanging down the back -->
    <path d="M30 9 Q35.5 8.5 38 12 Q35.5 13 30 12.6 Z" fill="${PAL.coatDark}" opacity="0.6"/>
    <circle cx="32" cy="8.2" r="3" fill="${PAL.trim}"/>
    <circle cx="32" cy="8.2" r="3" fill="none" stroke="${PAL.beardShade}" stroke-width="0.8"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* RIGHT — full side profile facing right, reins out to a reindeer.    */
/* Left is drawn separately (authored mirrored scene with its own      */
/* sack pose and flourishes), never a scaleX trick.                    */
/* ------------------------------------------------------------------ */
function rightSvg(): string {
  return `${open(64)}
    <!-- trailing sparkles -->
    <circle cx="5" cy="18" r="1.1" fill="${PAL.speed}"/>
    <circle cx="3" cy="30" r="0.9" fill="${PAL.speed}"/>
    <path d="M2 44h6" stroke="${PAL.speed}" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
    <!-- reindeer up front -->
    <g>
      <path d="M52.5 16.5 l-1.8-4.2 M53.5 16.5 l1.2-4.4 M50.9 12.6 l-1.6-2.2 M54.6 12.4 l1.4-2" stroke="${PAL.antler}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <ellipse cx="52" cy="23.5" rx="6.4" ry="3.9" fill="${PAL.reindeer}"/>
      <path d="M58 21 L61.6 16.8 L62.6 18.4 L60 23 Z" fill="${PAL.reindeer}"/>
      <circle cx="63" cy="17.6" r="1.7" fill="${PAL.reindeer}"/>
      <circle cx="63.6" cy="18.4" r="0.75" fill="#ff5252"/>
      <path d="M52 27.5l-1 5M54.5 27.5l0.4 5" stroke="${PAL.antler}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M47.8 25 L46 30.8" stroke="${PAL.antler}" stroke-width="1.4" stroke-linecap="round"/>
    </g>
    <!-- rein lightning down toward his hand -->
    <path d="M52 25.5 Q46 30 42.5 30.6" stroke="${PAL.dark}" stroke-width="1.3" fill="none"/>
    <path d="M52 27 Q47 32.5 41.8 33.4" stroke="${PAL.dark}" stroke-width="1.3" fill="none"/>
    <!-- sleigh side: curled nose on the RIGHT -->
    <path d="M8 30 L38 30 Q46 30 49.5 24.5 Q54 26.5 53 33 Q51.5 42 42 44 L12 44 Q7 44 7.4 37 Z" fill="${PAL.coat}"/>
    <path d="M8 30 L38 30 Q46 30 49.5 24.5 Q53 27 52.2 32.4 L50.4 32.6 Q48.6 33.4 45.5 33.5 L10 33.5 Q8.6 32 8 30 Z" fill="${PAL.coatDark}" opacity="0.5"/>
    <path d="M49.5 24.5 Q54 26.5 53 33" stroke="${PAL.gold}" stroke-width="2" fill="none"/>
    <path d="M7.4 37 Q7.2 39.5 9 40.5" stroke="${PAL.gold}" stroke-width="1.8" fill="none"/>
    <path d="M7 44 Q7 46.6 9.6 47 L52 47 Q54.4 46.6 53 44 L52.4 42.4 Q50.6 46.4 47.6 46.8 Z" fill="${PAL.coatDark}"/>
    <path d="M9 44v7 M47 44v7 M53 44v6.6" stroke="${PAL.goldDark}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M5 52.5 q2.6-3.4 5.6-0.6 M47 53.5 q3-3.4 6 0" stroke="${PAL.gold}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <!-- sack wedged behind Santa at the rear -->

    <path d="M9.5 28.5 Q8.5 20.5 13.5 18.6 Q16 16.8 17.2 19 Q22 21 20.5 29 Q20 35 15 34.8 Q9.6 35 9.5 28.5 Z" fill="${PAL.sack}"/>
    <path d="M15 34.8 Q14.6 24.5 15.4 19.4" stroke="${PAL.sackShade}" stroke-width="1.5" fill="none" opacity="0.7"/>
    <path d="M13 18.7 Q15.3 15.9 17.8 18.6 Q16 21 13 18.7 Z" fill="${PAL.sackShade}"/>
    <path d="M14.2 19.2 q1.3 1.7 2.6 0.3" stroke="${PAL.gold}" stroke-width="1.2" fill="none"/>
    <!-- training present on the seat -->
    <rect x="26" y="24.5" width="6" height="5.4" rx="1" fill="#2e8b57"/>
    <path d="M29 24.5v5.4" stroke="${PAL.trim}" stroke-width="1.1"/>
    <!-- Santa in profile, facing right -->
    <path d="M22 34.5 Q22 25.5 30 25.5 Q36 25.5 36.5 33 L36 35 Z" fill="${PAL.coat}"/>
    <path d="M25 28.6 Q29 27.4 33 30" stroke="${PAL.coatDark}" stroke-width="1.2" fill="none" opacity="0.6"/>
    <!-- belt on the side profile -->
    <path d="M23 33.2 L36 32.8" stroke="${PAL.belt}" stroke-width="2.6"/>
    <!-- forward arm holding the reins -->
    <path d="M28 29.5 Q35 28.5 40.5 31.5" stroke="${PAL.coat}" stroke-width="4.6" stroke-linecap="round" fill="none"/>
    <circle cx="41" cy="32" r="2" fill="${PAL.trim}"/>
    <!-- head in right profile -->
    <circle cx="29.5" cy="20.5" r="6" fill="${PAL.skin}"/>
    <!-- beard flowing back-left -->
    <path d="M23.5 21.5 Q22.5 27.5 27 29.5 L34.5 29 Q34 25.5 32.5 24 Q28.5 25 25.5 24.6 Z" fill="${PAL.beard}"/>
    <path d="M24 24.5 Q27 26 31.5 25" stroke="${PAL.beardShade}" stroke-width="1.2" fill="none"/>
    <circle cx="34.4" cy="21.4" r="1.5" fill="${PAL.nose}"/>
    <circle cx="31.2" cy="18.8" r="1.05" fill="${PAL.dark}"/>
    <!-- hat sweeping back-left, pompom bobbing behind -->
    <path d="M24.3 18 Q19 14 13.2 15.6 L24 21.5 Z" fill="${PAL.hat}"/>
    <path d="M23 17.6 Q20.5 15.4 16 16" stroke="${PAL.trim}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="11" cy="16.9" r="2.9" fill="${PAL.trim}"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* LEFT — full side profile facing left, its own drawing (sack rides   */
/* on the visible side here, reindeer leads on the left, different     */
/* sparkles): not a mirrored copy of "right".                          */
/* ------------------------------------------------------------------ */
function leftSvg(): string {
  return `${open(64)}
    <circle cx="59" cy="16" r="1.1" fill="${PAL.speed}"/>
    <circle cx="61" cy="30" r="0.9" fill="${PAL.speed}"/>
    <path d="M56 44h6" stroke="${PAL.speed}" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
    <!-- reindeer up front (left) -->
    <g>
      <path d="M11.5 16.5 l1.8-4.2 M10.5 16.5 l-1.2-4.4 M13.1 12.6 l1.6-2.2 M9.4 12.4 l-1.4-2" stroke="${PAL.antler}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <ellipse cx="12" cy="23.5" rx="6.4" ry="3.9" fill="${PAL.reindeer}"/>
      <path d="M6 21 L2.4 16.8 L1.4 18.4 L4 23 Z" fill="${PAL.reindeer}"/>
      <circle cx="1" cy="17.6" r="1.7" fill="${PAL.reindeer}"/>
      <circle cx="0.4" cy="18.4" r="0.75" fill="#ff5252"/>
      <path d="M12 27.5l1 5M9.5 27.5l-0.4 5" stroke="${PAL.antler}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M16.2 25 L18 30.8" stroke="${PAL.antler}" stroke-width="1.4" stroke-linecap="round"/>
    </g>
    <path d="M12 25.5 Q18 30 21.5 30.6" stroke="${PAL.dark}" stroke-width="1.3" fill="none"/>
    <path d="M12 27 Q17 32.5 22.2 33.4" stroke="${PAL.dark}" stroke-width="1.3" fill="none"/>
    <!-- sleigh side: curled nose on the LEFT -->
    <path d="M56 30 L26 30 Q18 30 14.5 24.5 Q10 26.5 11 33 Q12.5 42 22 44 L52 44 Q57 44 56.6 37 Z" fill="${PAL.coat}"/>
    <path d="M56 30 L26 30 Q18 30 14.5 24.5 Q11 27 11.8 32.4 L13.6 32.6 Q15.4 33.4 18.5 33.5 L54 33.5 Q55.4 32 56 30 Z" fill="${PAL.coatDark}" opacity="0.5"/>
    <path d="M14.5 24.5 Q10 26.5 11 33" stroke="${PAL.gold}" stroke-width="2" fill="none"/>
    <path d="M56.6 37 Q56.8 39.5 55 40.5" stroke="${PAL.gold}" stroke-width="1.8" fill="none"/>
    <path d="M57 44 Q57 46.6 54.4 47 L12 47 Q9.6 46.6 11 44 L11.6 42.4 Q13.4 46.4 16.4 46.8 Z" fill="${PAL.coatDark}"/>
    <path d="M55 44v7 M17 44v7 M11 44v6.6" stroke="${PAL.goldDark}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M59 52.5 q-2.6-3.4 -5.6-0.6 M17 53.5 q-3-3.4 -6 0" stroke="${PAL.gold}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <!-- sack wedged at the rear (right side) -->
    <path d="M54.5 28.5 Q55.5 20.5 50.5 18.6 Q48 16.8 46.8 19 Q42 21 43.5 29 Q44 35 49 34.8 Q54.4 35 54.5 28.5 Z" fill="${PAL.sack}"/>
    <path d="M49 34.8 Q49.4 24.5 48.6 19.4" stroke="${PAL.sackShade}" stroke-width="1.5" fill="none" opacity="0.7"/>
    <path d="M51 18.7 Q48.7 15.9 46.2 18.6 Q48 21 51 18.7 Z" fill="${PAL.sackShade}"/>
    <path d="M49.8 19.2 q-1.3 1.7 -2.6 0.3" stroke="${PAL.gold}" stroke-width="1.2" fill="none"/>
    <rect x="32" y="24.5" width="6" height="5.4" rx="1" fill="#2e8b57"/>
    <path d="M35 24.5v5.4" stroke="${PAL.trim}" stroke-width="1.1"/>
    <!-- Santa in left profile -->
    <path d="M42 34.5 Q42 25.5 34 25.5 Q28 25.5 27.5 33 L28 35 Z" fill="${PAL.coat}"/>
    <path d="M39 28.6 Q35 27.4 31 30" stroke="${PAL.coatDark}" stroke-width="1.2" fill="none" opacity="0.6"/>
    <path d="M41 33.2 L28 32.8" stroke="${PAL.belt}" stroke-width="2.6"/>
    <path d="M36 29.5 Q29 28.5 23.5 31.5" stroke="${PAL.coat}" stroke-width="4.6" stroke-linecap="round" fill="none"/>
    <circle cx="23" cy="32" r="2" fill="${PAL.trim}"/>
    <circle cx="34.5" cy="20.5" r="6" fill="${PAL.skin}"/>
    <path d="M40.5 21.5 Q41.5 27.5 37 29.5 L29.5 29 Q30 25.5 31.5 24 Q35.5 25 38.5 24.6 Z" fill="${PAL.beard}"/>
    <path d="M40 24.5 Q37 26 32.5 25" stroke="${PAL.beardShade}" stroke-width="1.2" fill="none"/>
    <circle cx="29.6" cy="21.4" r="1.5" fill="${PAL.nose}"/>
    <circle cx="32.8" cy="18.8" r="1.05" fill="${PAL.dark}"/>
    <path d="M39.7 18 Q45 14 50.8 15.6 L40 21.5 Z" fill="${PAL.hat}"/>
    <path d="M41 17.6 Q43.5 15.4 48 16" stroke="${PAL.trim}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="53" cy="16.9" r="2.9" fill="${PAL.trim}"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* UP — climbing (taking off, heading up-screen / ascending).          */
/* Seen from behind and below: dark underside of the hull, both        */
/* runners underneath, Santa's back rising above the edge and steam    */
/* trailing downward.                                                  */
/* ------------------------------------------------------------------ */
function upSvg(): string {
  return `${open(64)}
    <!-- exhaust / speed streaks trailing DOWN below the runners -->
    <g stroke="${PAL.speed}" stroke-width="2.2" stroke-linecap="round" opacity="0.8">
      <path d="M20 52v7" stroke-dasharray="2.5 3.5"/>
      <path d="M32 54v9" stroke-dasharray="2.5 4"/>
      <path d="M44 52v7" stroke-dasharray="2.5 3.5"/>
    </g>
    <!-- runners see from underneath -->
    <path d="M14 46 Q17 44.8 20 45.8 L44 45.8 Q47 44.8 50 46" stroke="${PAL.gold}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M19.5 46v-3 M44.5 46v-3" stroke="${PAL.goldDark}" stroke-width="2"/>
    <!-- dark underside of the hull -->
    <path d="M17 30 Q32 26.5 47 30 L45.5 44 Q32 47.5 18.5 44 Z" fill="${PAL.coatShade}"/>
    <path d="M17 30 Q32 26.5 47 30 L46.6 33 Q32 29.5 17.4 33 Z" fill="#5c0c0c"/>
    <!-- struts -->
    <path d="M22 42l0-2 M42 42l0-2" stroke="#3d0909" stroke-width="1.6"/>
    <!-- sack edge poking out at the rear -->
    <path d="M20 29.4 Q18 22 23 20.4 Q26.5 18.4 27.8 21 Q32.5 23.5 31 29.5 L29 31 Q24 29.2 20 29.4 Z" fill="${PAL.sack}"/>
    <path d="M25.5 29.5 Q25 23 25.6 20.8" stroke="${PAL.sackShade}" stroke-width="1.3" fill="none" opacity="0.7"/>
    <!-- Santa's back on top of the hull -->
    <path d="M28 22.5 Q32 20.4 36 22.5 L36 26.8 Q32 24.8 28 26.8 Z" fill="${PAL.coat}"/>
    <path d="M27.6 23.4 Q32 21.2 36.4 23.4 L36.4 26 Q32 27.6 27.6 26 Z" fill="${PAL.trim}"/>
    <!-- back of head: hat with white rim, pompom on top -->
    <circle cx="32" cy="16.6" r="6.6" fill="${PAL.hat}"/>
    <path d="M25.6 18.2 Q32 15 38.4 18.2 L38.4 20.4 Q32 23 25.6 20.4 Z" fill="${PAL.trim}"/>
    <circle cx="32" cy="9.6" r="3.1" fill="${PAL.trim}"/>
    <circle cx="32" cy="9.6" r="3.1" fill="none" stroke="${PAL.beardShade}" stroke-width="0.9"/>
    <!-- sparkle above -->
    <path d="M44 8 l1.4 2.6 L48 12 l-2.6 1.3 L44 16 l-1.3-2.7 L40 12 l2.7-1.4 Z" fill="${PAL.gold}" opacity="0.9"/>
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* DOWN — descending (final approach, heading down-screen / diving).   */
/* Seen from above and in front: hat top with pompom, eyes glancing    */
/* down, gift tops peeking from the interior, streaks trailing above.  */
/* ------------------------------------------------------------------ */
function downSvg(): string {
  return `${open(64)}
    <!-- streaks trailing UP above him -->
    <g stroke="${PAL.speed}" stroke-width="2.2" stroke-linecap="round" opacity="0.85">
      <path d="M18 14v-5" stroke-dasharray="2.5 3.5"/>
      <path d="M30 10v-5.5" stroke-dasharray="2.5 4"/>
      <path d="M44 14v-5" stroke-dasharray="2.5 3.5"/>
    </g>
    <!-- hat top seen from above: big red disc + pompom -->
    <ellipse cx="32" cy="21" rx="12.5" ry="9" fill="${PAL.hat}"/>
    <ellipse cx="36" cy="19" rx="8" ry="5.4" fill="${PAL.coatDark}" opacity="0.45"/>
    <circle cx="32" cy="20.4" r="3.4" fill="${PAL.trim}"/>
    <circle cx="32" cy="20.4" r="3.4" fill="none" stroke="${PAL.beardShade}" stroke-width="0.9"/>
    <!-- brim of the white band -->
    <path d="M19.8 21.8 Q25 29 32 29.4 Q39 29 44.2 21.8 L44.2 25.2 Q39 32 32 32.4 Q25 32 19.8 25.2 Z" fill="${PAL.trim}"/>
    <!-- face peeking down: eyes glance downward, rosy cheeks -->
    <ellipse cx="32" cy="28.4" rx="9" ry="5.2" fill="${PAL.skin}"/>
    <circle cx="28.6" cy="29.8" r="1.2" fill="${PAL.dark}"/>
    <circle cx="35.4" cy="29.8" r="1.2" fill="${PAL.dark}"/>
    <circle cx="26.9" cy="31.2" r="1.4" fill="${PAL.nose}" opacity="0.5"/>
    <circle cx="37.1" cy="31.2" r="1.4" fill="${PAL.nose}" opacity="0.5"/>
    <path d="M29.4 26.8 l3.4 0" stroke="${PAL.skinShade}" stroke-width="0.9" opacity="0.4"/>
    <!-- white beard spilling below -->
    <path d="M24 31 Q32 36 40 31 L40 38 Q32 44 24 38 Z" fill="${PAL.beard}"/>
    <path d="M27 36 l4-0.4 M36 35 l-3.6-0.3" stroke="${PAL.beardShade}" stroke-width="1.3" stroke-linecap="round"/>
    <!-- open interior with gift tops -->
    <path d="M15 40 Q32 45.5 49 40 L49 49 Q32 54.5 15 49 Z" fill="#3d0909"/>
    <path d="M15 40 Q32 45.5 49 40 L49 43 Q32 48.5 15 43 Z" fill="${PAL.coat}"/>
    <!-- presents visible inside -->
    <rect x="22" y="44.4" width="6.4" height="5" rx="1" fill="#2e8b57"/>
    <path d="M22 46.9h6.4" stroke="${PAL.trim}" stroke-width="1.1"/>
    <rect x="36.4" y="44.8" width="5.2" height="4.6" rx="1" fill="#8a5a8b"/>
    <path d="M36.4 47.1h5.2" stroke="${PAL.trim}" stroke-width="1"/>
    <circle cx="31" cy="44.6" r="1.8" fill="${PAL.gold}"/>
    <!-- runners splayed outward below -->
    <path d="M12 55 Q17 53 23 54.6 L41 54.6 Q47 53 52 55" stroke="${PAL.gold}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M12 55 q-2-1.6-3-0.2 M52 55 q2-1.6 3-0.2" stroke="${PAL.gold}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <g stroke="${PAL.goldDark}" stroke-width="1.8" stroke-linecap="round">
      <path d="M24 53.6v-1.8 M40 53.6v-1.8"/>
    </g>
  </svg>`;
}

const DRAWERS: Record<SantaDirection, () => string> = {
  front: frontSvg,
  back: backSvg,
  right: rightSvg,
  left: leftSvg,
  up: upSvg,
  down: downSvg,
};

const SPRITE_CACHE = new Map<SantaDirection, string>();

/** Raw SVG markup for one direction of Santa. Each render is unique art. */
export function santaSpriteMarkup(direction: SantaDirection): string {
  let svg = SPRITE_CACHE.get(direction);
  if (!svg) {
    svg = DRAWERS[direction]();
    SPRITE_CACHE.set(direction, svg);
  }
  return svg;
}

/** Wrap the sprite with a motion class so it feels alive while flying. */
export function santaMarkerHtml(direction: SantaDirection, size = 56): string {
  const fx =
    direction === 'up' ? 'santa-bob-up' :
    direction === 'down' ? 'santa-bob-down' :
    direction === 'front' ? 'santa-bob-idle' :
    'santa-bob-fly';
  const svg = santaSpriteMarkup(direction).replace(
    'viewBox="0 0 64 64"',
    `viewBox="0 0 64 64" width="${size}" height="${size}"`
  );
  return `<div class="santa-2d-marker ${fx}">${svg}</div>`;
}
