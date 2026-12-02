import React from 'react';
import type { SceneKey } from '../data/storyData';

export interface LayerMotion {
  translateXPct?: number;
  translateYPct?: number;
  rotateZDeg?: number;
  scale?: number;
  extraStandDeg?: number;
}

export interface PopUpLayerSpec {
  id: string;
  label: string;
  depth: 'back' | 'mid' | 'front' | 'hero';
  /** Anchor distance from the bottom edge of the diorama stage (%) */
  bottomPct: number;
  /** Horizontal left offset (%) */
  leftPct: number;
  /** Width of this die-cut plane (%) */
  widthPct: number;
  /** Height of this die-cut plane (%) */
  heightPct: number;
  /** Upright standing angle relative to page plane (positive degrees up from flat) */
  standAngleDeg: number;
  /** Staggered spring delay in ms after spread opens */
  delayMs: number;
  /** Whether clicking springs this paper cutout */
  interactive?: boolean;
  /** Matching speaker key for subtle audio-reactive spotlight */
  speakerKey?: string;
  /** Physical 3D folded cream cardstock V-strut behind the cutout */
  strut?: 'wide' | 'single' | 'none';
  /** Optional dynamic offset driven by the spread's interactive pull-tab (0..100) */
  getMotion?: (mechValue: number) => LayerMotion;
  /** Render the front artwork of this standing die-cut plane */
  renderArt: (mechValue: number) => React.ReactNode;
}

export interface PullTabSpec {
  label: string;
  defaultValue: number;
  minLabel: string;
  maxLabel: string;
}

export interface PopUpSceneSpec {
  key: SceneKey;
  ariaLabel: string;
  pullTab?: PullTabSpec;
  /** Flat painted ground sheet blended smoothly onto the open book page */
  renderGround: (mechValue: number) => React.ReactNode;
  /** Standing 3D pop-up paper planes (back to front) */
  layers: PopUpLayerSpec[];
}

/** Shared authentic heavy cotton cardstock die-cut border SVG filter */
function CardstockDieCut({ id }: { id: string }) {
  return (
    <defs>
      <filter id={id} x="-14%" y="-14%" width="128%" height="128%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="edge" />
        <feFlood floodColor="#C7B290" floodOpacity="0.95" result="edgeColor" />
        <feComposite in="edgeColor" in2="edge" operator="in" result="edgeShape" />
        <feMorphology in="SourceAlpha" operator="dilate" radius="2.3" result="paper" />
        <feFlood floodColor="#FFFDF7" floodOpacity="1" result="paperColor" />
        <feComposite in="paperColor" in2="paper" operator="in" result="paperShape" />
        <feMerge>
          <feMergeNode in="edgeShape" />
          <feMergeNode in="paperShape" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/**
 * Sweet, warm, painterly golden Kolobok cutout.
 * Preserves all the lovable charm of the classic fairytale bun with soft dimensional
 * baked-crust gradients, buttery top sheen, subtle flour dusting, cozy rosy cheeks,
 * sparkling eyes, and delicate curling bakery steam or musical notes.
 */
function SweetKolobokCutout({
  uid,
  mood = 'happy',
  steamPct = 0,
  notes = false,
  rollDeg = 0,
}: {
  uid: string;
  mood?: 'happy' | 'singing' | 'proud';
  steamPct?: number;
  notes?: boolean;
  rollDeg?: number;
}) {
  const filt = `diecut-kolo-${uid}`;
  return (
    <svg viewBox="0 0 150 150" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id={filt} />
      <defs>
        <radialGradient id={`crust-${uid}`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FDE29B" />
          <stop offset="38%" stopColor="#F0AE45" />
          <stop offset="78%" stopColor="#D78424" />
          <stop offset="100%" stopColor="#B66416" />
        </radialGradient>
        <radialGradient id={`cheek-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E46538" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#E46538" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g filter={`url(#${filt})`}>
        {/* Warm curling bakery steam above Kolobok on Cover/Stove */}
        {steamPct > 0 ? (
          <g opacity={0.45 + (steamPct / 100) * 0.5} transform={`translate(0, ${-(steamPct / 100) * 6})`}>
            <path d="M 54 34 Q 46 21 56 10" fill="none" stroke="#FFFDF7" strokeWidth="4.6" strokeLinecap="round" />
            <path d="M 75 28 Q 84 15 74 4" fill="none" stroke="#FFFDF7" strokeWidth="4.6" strokeLinecap="round" />
            <path d="M 97 35 Q 105 22 95 11" fill="none" stroke="#FFFDF7" strokeWidth="4.6" strokeLinecap="round" />
            <path d="M 54 34 Q 46 21 56 10" fill="none" stroke="#8C6B4F" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 75 28 Q 84 15 74 4" fill="none" stroke="#8C6B4F" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 97 35 Q 105 22 95 11" fill="none" stroke="#8C6B4F" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ) : null}

        {/* Rolling/tilting golden loaf */}
        <g transform={`translate(75, 86) rotate(${rollDeg}) translate(-75, -86)`}>
          {/* Main plump golden bun with warm chestnut storybook contour */}
          <circle cx="75" cy="86" r="47" fill={`url(#crust-${uid})`} stroke="#432C1D" strokeWidth="2.3" />
          {/* Soft warm toasted crescent underside */}
          <path
            d="M 41 112 A 47 47 0 0 0 116 69 A 43 43 0 0 1 41 112 Z"
            fill="#BA6415"
            opacity="0.34"
          />
          {/* Buttery sunlit crust sheen & subtle bakery score mark */}
          <ellipse cx="60" cy="59" rx="18" ry="9" transform="rotate(-24 60 59)" fill="#FFF3C9" opacity="0.68" />
          <path d="M 78 46 Q 94 50 104 62" fill="none" stroke="#B66316" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          {/* Delicate specks of flour along top crust */}
          {[
            [52, 54],
            [63, 47],
            [72, 49],
            [86, 52],
            [96, 62],
          ].map(([fx, fy], idx) => (
            <circle key={idx} cx={fx} cy={fy} r={idx % 2 === 0 ? 1.6 : 1.1} fill="#FFFDF6" opacity="0.72" />
          ))}

          {/* Soft watercolor rosy cheeks */}
          <ellipse cx="52" cy="94" rx="13" ry="9" fill={`url(#cheek-${uid})`} />
          <ellipse cx="98" cy="94" rx="13" ry="9" fill={`url(#cheek-${uid})`} />

          {/* Gentle curved brows */}
          <path d="M 55 71 Q 62 66 68 71" fill="none" stroke="#432C1D" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M 82 71 Q 88 66 95 71" fill="none" stroke="#432C1D" strokeWidth="1.7" strokeLinecap="round" />

          {/* Warm sparkling storybook eyes */}
          <circle cx="62" cy="81" r="5" fill="#2F1E14" />
          <circle cx="88" cy="81" r="5" fill="#2F1E14" />
          <circle cx="60.4" cy="79.2" r="1.8" fill="#FFFDF7" />
          <circle cx="86.4" cy="79.2" r="1.8" fill="#FFFDF7" />
          <circle cx="63.6" cy="82.6" r="0.9" fill="#FFFDF7" opacity="0.7" />
          <circle cx="89.6" cy="82.6" r="0.9" fill="#FFFDF7" opacity="0.7" />

          {/* Cute tiny warm button nose */}
          <ellipse cx="75" cy="88" rx="3.4" ry="2.4" fill="#C96923" opacity="0.82" />

          {/* Expressive sweet mouth */}
          {mood === 'singing' ? (
            <ellipse cx="75" cy="102" rx="7.2" ry="8.5" fill="#B93815" stroke="#432C1D" strokeWidth="2" />
          ) : mood === 'proud' ? (
            <path
              d="M 61 97 Q 75 112 89 96"
              fill="#FFFDF8"
              stroke="#432C1D"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 62 98 Q 75 110 88 98"
              fill="none"
              stroke="#432C1D"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* Cheerful painted musical notes when singing */}
        {notes ? (
          <g transform="translate(110, 22)">
            <path d="M 6 26 V 7 L 24 3 V 20" fill="none" stroke="#B93815" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="3" cy="26" r="4.2" fill="#E8A33D" stroke="#432C1D" strokeWidth="1.6" />
            <circle cx="21" cy="20" r="4.2" fill="#E8A33D" stroke="#432C1D" strokeWidth="1.6" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}

/** Sunlit painted sky & meadow backdrop arch for Cover spread */
function CoverSunlitMeadowArch() {
  return (
    <svg viewBox="0 0 420 185" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-cover-sky" />
      <defs>
        <linearGradient id="sky-morning" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8D9EE" />
          <stop offset="68%" stopColor="#DCEBF4" />
          <stop offset="100%" stopColor="#F9EFD4" />
        </linearGradient>
        <linearGradient id="hill-sunny" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94B568" />
          <stop offset="100%" stopColor="#638241" />
        </linearGradient>
        <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF5CC" />
          <stop offset="55%" stopColor="#F3B84D" />
          <stop offset="100%" stopColor="#E1922D" />
        </radialGradient>
      </defs>
      <g filter="url(#diecut-cover-sky)">
        {/* Arched morning sky vault */}
        <path
          d="M 14 180 L 14 78 Q 210 8 406 78 L 406 180 Z"
          fill="url(#sky-morning)"
          stroke="#432C1D"
          strokeWidth="1.7"
        />
        {/* Warm morning sun with soft halo */}
        <circle cx="114" cy="72" r="34" fill="#FBE5A2" opacity="0.4" />
        <circle cx="114" cy="72" r="22" fill="url(#sun-glow)" stroke="#8B5A1F" strokeWidth="1.4" />
        {/* Fluffy storybook clouds */}
        <path
          d="M 244 74 Q 256 56 276 65 Q 294 52 312 68 Q 326 72 318 86 L 240 86 Q 232 78 244 74 Z"
          fill="#FFFDF8"
          stroke="#8FA3B0"
          strokeWidth="1.3"
        />
        <path
          d="M 164 56 Q 174 45 188 52 Q 200 44 210 56 Q 216 62 208 66 L 160 66 Q 154 61 164 56 Z"
          fill="#FFFDF8"
          opacity="0.88"
        />
        {/* Rolling sunlit hills */}
        <path
          d="M 14 180 L 14 140 Q 112 104 212 130 Q 312 102 406 138 L 406 180 Z"
          fill="url(#hill-sunny)"
          stroke="#432C1D"
          strokeWidth="1.5"
        />
        {/* Layered cozy pines */}
        {[58, 92, 324, 360].map((x, i) => {
          const top = i % 2 === 0 ? 96 : 108;
          return (
            <path
              key={x}
              d={`M ${x} ${top} L ${x - 16} ${top + 32} L ${x - 8} ${top + 30} L ${x - 21} 174 L ${x + 21} 174 L ${x + 8} ${top + 30} L ${x + 16} ${top + 32} Z`}
              fill={i % 2 === 0 ? '#4B6B39' : '#658648'}
              stroke="#344B27"
              strokeWidth="1.3"
            />
          );
        })}
      </g>
    </svg>
  );
}

/** Cozy carved Russian window frame with interactive folk-red curtains, wooden sill & embroidered napkin */
function CozyWindowFrameCutout({ openPct }: { openPct: number }) {
  const pull = (openPct / 100) * 22;
  return (
    <svg viewBox="0 0 340 225" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-cozy-win" />
      <defs>
        <linearGradient id="win-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E6AE63" />
          <stop offset="60%" stopColor="#C88438" />
          <stop offset="100%" stopColor="#9B5E22" />
        </linearGradient>
        <linearGradient id="curtain-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D65226" />
          <stop offset="100%" stopColor="#A62D13" />
        </linearGradient>
      </defs>
      <g filter="url(#diecut-cozy-win)">
        {/* Carved decorative wooden header pediment */}
        <path
          d="M 52 38 Q 170 4 288 38 L 296 52 L 44 52 Z"
          fill="url(#win-wood)"
          stroke="#432C1D"
          strokeWidth="1.8"
        />
        {/* Decorative folk sun medallion */}
        <circle cx="170" cy="30" r="11" fill="#F6C85F" stroke="#432C1D" strokeWidth="1.3" />
        <circle cx="170" cy="30" r="4.5" fill="#B93815" />

        {/* Painted side shutters swinging outward slightly with openPct */}
        <g transform={`translate(${-pull * 0.45}, 0)`}>
          <rect x="22" y="54" width="38" height="128" rx="4" fill="#638754" stroke="#432C1D" strokeWidth="1.7" />
          <rect x="29" y="64" width="24" height="48" rx="2" fill="#7CA069" stroke="#432C1D" strokeWidth="1.1" />
          <rect x="29" y="122" width="24" height="48" rx="2" fill="#7CA069" stroke="#432C1D" strokeWidth="1.1" />
          <circle cx="41" cy="88" r="5" fill="#F2BE54" stroke="#432C1D" strokeWidth="1" />
          <circle cx="41" cy="146" r="5" fill="#D65226" stroke="#432C1D" strokeWidth="1" />
        </g>
        <g transform={`translate(${pull * 0.45}, 0)`}>
          <rect x="280" y="54" width="38" height="128" rx="4" fill="#638754" stroke="#432C1D" strokeWidth="1.7" />
          <rect x="287" y="64" width="24" height="48" rx="2" fill="#7CA069" stroke="#432C1D" strokeWidth="1.1" />
          <rect x="287" y="122" width="24" height="48" rx="2" fill="#7CA069" stroke="#432C1D" strokeWidth="1.1" />
          <circle cx="299" cy="88" r="5" fill="#F2BE54" stroke="#432C1D" strokeWidth="1" />
          <circle cx="299" cy="146" r="5" fill="#D65226" stroke="#432C1D" strokeWidth="1" />
        </g>

        {/* Main open window wooden frame (hollow center reveals the sunlit meadow layer behind!) */}
        <path
          d="M 58 50 L 282 50 L 282 184 L 58 184 Z M 76 66 L 76 172 L 264 172 L 264 66 Z"
          fill="url(#win-wood)"
          fillRule="evenodd"
          stroke="#432C1D"
          strokeWidth="1.8"
        />
        {/* Delicate wooden window mullions */}
        <line x1="170" y1="66" x2="170" y2="172" stroke="#7A491D" strokeWidth="4" />
        <line x1="76" y1="112" x2="264" y2="112" stroke="#7A491D" strokeWidth="3.5" />

        {/* Cozy folk-red embroidered curtains parting smoothly with pull-tab */}
        <path
          d={`M 76 66 L ${138 - pull} 66 Q ${118 - pull * 0.65} 118 ${84 - pull * 0.15} 154 L 76 168 Z`}
          fill="url(#curtain-red)"
          stroke="#432C1D"
          strokeWidth="1.6"
        />
        <path
          d={`M 78 118 L ${112 - pull * 0.5} 118`}
          stroke="#FCE29C"
          strokeWidth="2.4"
          strokeDasharray="4 3"
        />
        <path
          d={`M 264 66 L ${202 + pull} 66 Q ${222 + pull * 0.65} 118 ${256 + pull * 0.15} 154 L 264 168 Z`}
          fill="url(#curtain-red)"
          stroke="#432C1D"
          strokeWidth="1.6"
        />
        <path
          d={`M 262 118 L ${228 + pull * 0.5} 118`}
          stroke="#FCE29C"
          strokeWidth="2.4"
          strokeDasharray="4 3"
        />

        {/* Sturdy sunlit wooden windowsill */}
        <rect x="38" y="178" width="264" height="24" rx="5" fill="#D58E38" stroke="#432C1D" strokeWidth="1.9" />
        <rect x="52" y="202" width="236" height="14" rx="3" fill="#E8A94E" stroke="#432C1D" strokeWidth="1.6" />

        {/* Embroidered cream linen folk napkin draped across sill under Kolobok */}
        <path
          d="M 118 178 L 222 178 L 234 198 L 106 198 Z"
          fill="#FFFDF7"
          stroke="#432C1D"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <line x1="118" y1="190" x2="222" y2="190" stroke="#B93815" strokeWidth="2.2" strokeDasharray="5 3" />
      </g>
    </svg>
  );
}

/** Warm cozy Russian log izba interior wall arch */
function CozyIzbaWallArch() {
  return (
    <svg viewBox="0 0 420 185" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-cozy-wall" />
      <defs>
        <linearGradient id="izba-warm-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2DFBE" />
          <stop offset="100%" stopColor="#DEC094" />
        </linearGradient>
      </defs>
      <g filter="url(#diecut-cozy-wall)">
        <path
          d="M 14 182 L 14 54 Q 210 14 406 54 L 406 182 Z"
          fill="url(#izba-warm-wood)"
          stroke="#432C1D"
          strokeWidth="1.7"
        />
        {[62, 86, 110, 134, 158].map((y) => (
          <line key={y} x1="18" y1={y} x2="402" y2={y} stroke="#B89364" strokeWidth="1.6" opacity="0.65" />
        ))}
        {/* Shelf with earthenware milk jug & embroidered towel */}
        <rect x="148" y="78" width="136" height="8" rx="3" fill="#A66D36" stroke="#432C1D" strokeWidth="1.4" />
        <path d="M 174 78 C 168 68, 170 56, 178 52 L 188 52 C 196 56, 198 68, 192 78 Z" fill="#C96935" stroke="#432C1D" strokeWidth="1.4" />
        <path d="M 206 78 C 202 70, 204 62, 210 60 L 222 60 C 228 62, 230 70, 226 78 Z" fill="#E3B252" stroke="#432C1D" strokeWidth="1.4" />
        <path d="M 244 80 L 272 80 L 272 134 L 258 125 L 244 134 Z" fill="#FFFDF7" stroke="#432C1D" strokeWidth="1.3" />
        <line x1="247" y1="114" x2="269" y2="114" stroke="#B93815" strokeWidth="2.6" strokeDasharray="3 2" />
      </g>
    </svg>
  );
}

/** Cozy whitewashed Russian stove (русская печь) with warm glowing embers & sky-blue folk ceramic band */
function CozyRussianStoveCutout({ fireLevel }: { fireLevel: number }) {
  const glow = 0.55 + (fireLevel / 100) * 0.45;
  const flameScale = 0.8 + (fireLevel / 100) * 0.42;
  return (
    <svg viewBox="0 0 210 210" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-cozy-stove" />
      <defs>
        <linearGradient id="stove-cream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="72%" stopColor="#F5EBDA" />
          <stop offset="100%" stopColor="#E3D2B6" />
        </linearGradient>
        <radialGradient id="cozy-fire-glow" cx="50%" cy="65%" r="58%">
          <stop offset="0%" stopColor="#FFE182" stopOpacity={glow} />
          <stop offset="55%" stopColor="#DF5B1C" stopOpacity={glow * 0.9} />
          <stop offset="100%" stopColor="#3B2114" />
        </radialGradient>
      </defs>
      <g filter="url(#diecut-cozy-stove)">
        {/* Chimney & main stove silhouette */}
        <path
          d="M 22 198 L 22 72 L 64 72 L 64 16 L 144 16 L 144 72 L 188 72 L 188 198 Z"
          fill="url(#stove-cream)"
          stroke="#432C1D"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Decorative sky-blue Russian folk ceramic frieze */}
        <rect x="30" y="80" width="150" height="14" rx="2" fill="#CFE3F0" stroke="#432C1D" strokeWidth="1.4" />
        {[46, 76, 105, 134, 164].map((x) => (
          <circle key={x} cx={x} cy="87" r="3" fill="#B93815" />
        ))}
        {/* Warm arched hearth opening */}
        <path
          d="M 56 162 L 56 124 A 49 38 0 0 1 154 124 L 154 162 Z"
          fill="url(#cozy-fire-glow)"
          stroke="#432C1D"
          strokeWidth="1.9"
        />
        {/* Dancing cozy hearth flames driven by pull-tab */}
        <g transform={`translate(105, 158) scale(${flameScale}) translate(-105, -158)`}>
          <path d="M 76 160 Q 88 126 102 140 Q 112 116 124 140 Q 132 130 135 160 Z" fill="#D94E18" />
          <path d="M 88 160 Q 98 134 106 144 Q 114 128 122 160 Z" fill="#F4B242" />
          <path d="M 97 160 Q 105 144 113 160 Z" fill="#FFF3C4" />
        </g>
        {/* Warm wooden stove ledge */}
        <rect x="42" y="160" width="126" height="12" rx="4" fill="#D98C2B" stroke="#432C1D" strokeWidth="1.7" />
        {/* Birch logs tucked under the stove */}
        <path d="M 60 198 L 60 182 A 45 12 0 0 1 150 182 L 150 198 Z" fill="#4A3425" stroke="#432C1D" strokeWidth="1.4" />
        {[76, 94, 112, 130].map((lx) => (
          <circle key={lx} cx={lx} cy="191" r="6.5" fill="#E3C393" stroke="#432C1D" strokeWidth="1.2" />
        ))}
      </g>
    </svg>
  );
}

/** Sweet, kind smiling Russian Babushka cutout (honoring the original warm folk palette) */
function SweetBabushkaCutout() {
  return (
    <svg viewBox="0 0 155 210" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-babushka" />
      <defs>
        <linearGradient id="sarafan-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8CAE66" />
          <stop offset="100%" stopColor="#58763C" />
        </linearGradient>
        <linearGradient id="kerchief-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D65226" />
          <stop offset="100%" stopColor="#A62D13" />
        </linearGradient>
        <radialGradient id="babushka-face" cx="45%" cy="40%" r="58%">
          <stop offset="0%" stopColor="#FCE6CE" />
          <stop offset="100%" stopColor="#EBC29D" />
        </radialGradient>
      </defs>
      <g filter="url(#diecut-babushka)">
        {/* Cozy olive-green sarafan dress */}
        <path
          d="M 32 198 L 50 96 L 104 96 L 122 198 Z"
          fill="url(#sarafan-green)"
          stroke="#432C1D"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Crisp cream embroidered linen apron */}
        <path
          d="M 56 106 L 98 106 L 106 192 L 48 192 Z"
          fill="#FFFDF7"
          stroke="#432C1D"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Red folk cross-stitch trim along apron hem */}
        <line x1="51" y1="176" x2="103" y2="176" stroke="#B93815" strokeWidth="2.6" strokeDasharray="5 3" />
        <line x1="50" y1="183" x2="104" y2="183" stroke="#D98C2B" strokeWidth="1.8" />

        {/* Reaching sleeve & kind hand holding wooden bread peel */}
        <path d="M 96 114 Q 118 110 134 98" fill="none" stroke="#FFFDF7" strokeWidth="11" strokeLinecap="round" />
        <path d="M 96 114 Q 118 110 134 98" fill="none" stroke="#432C1D" strokeWidth="2" strokeLinecap="round" />
        <circle cx="136" cy="96" r="6" fill="url(#babushka-face)" stroke="#432C1D" strokeWidth="1.6" />

        {/* Folk red kerchief with knotted ties */}
        <path
          d="M 46 66 Q 48 26 77 26 Q 106 26 108 66 L 116 94 L 38 94 Z"
          fill="url(#kerchief-red)"
          stroke="#432C1D"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Subtle gold folk border on shawl */}
        <path d="M 46 86 L 108 86" stroke="#F4C765" strokeWidth="2.2" strokeDasharray="4 3" />

        {/* Sweet warm smiling face */}
        <circle cx="77" cy="64" r="20" fill="url(#babushka-face)" stroke="#432C1D" strokeWidth="1.8" />
        {/* Soft silver hair parted gently under kerchief */}
        <path d="M 60 54 Q 70 46 77 48 Q 84 46 94 54" fill="none" stroke="#EAE4DA" strokeWidth="4" strokeLinecap="round" />
        {/* Rosy cheeks */}
        <ellipse cx="64" cy="69" rx="4.5" ry="3" fill="#E06F44" opacity="0.52" />
        <ellipse cx="90" cy="69" rx="4.5" ry="3" fill="#E06F44" opacity="0.52" />
        {/* Kind twinkling eyes & warm smile */}
        <circle cx="70" cy="62" r="2.4" fill="#3A2518" />
        <circle cx="84" cy="62" r="2.4" fill="#3A2518" />
        <circle cx="69.3" cy="61.2" r="0.8" fill="#FFFDF7" />
        <circle cx="83.3" cy="61.2" r="0.8" fill="#FFFDF7" />
        <path d="M 70 72 Q 77 78 84 72" fill="none" stroke="#432C1D" strokeWidth="1.9" strokeLinecap="round" />

        {/* Cozy bast shoes peeking beneath hem */}
        <ellipse cx="64" cy="200" rx="11" ry="5.5" fill="#C49154" stroke="#432C1D" strokeWidth="1.6" />
        <ellipse cx="90" cy="200" rx="11" ry="5.5" fill="#C49154" stroke="#432C1D" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

/** Small sunlit izba window cutout on Page 2 right side */
function SmallWindowCutout() {
  return (
    <svg viewBox="0 0 130 140" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-small-win" />
      <g filter="url(#diecut-small-win)">
        <rect x="18" y="14" width="94" height="100" rx="5" fill="#CFE3F0" stroke="#432C1D" strokeWidth="2" />
        <path d="M 18 96 Q 65 78 112 96 L 112 114 L 18 114 Z" fill="#89AA60" />
        <line x1="65" y1="14" x2="65" y2="114" stroke="#432C1D" strokeWidth="2.2" />
        <line x1="18" y1="62" x2="112" y2="62" stroke="#432C1D" strokeWidth="2.2" />
        <rect x="10" y="110" width="110" height="16" rx="4" fill="#D98C2B" stroke="#432C1D" strokeWidth="2" />
      </g>
    </svg>
  );
}

/** Cozy sunny Russian izba cottage & porch (сени) backdrop for Escape spread */
function SunnyIzbaYardArch() {
  return (
    <svg viewBox="0 0 420 185" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-escape-izba" />
      <defs>
        <linearGradient id="esc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BDDCEE" />
          <stop offset="100%" stopColor="#EAF4F8" />
        </linearGradient>
      </defs>
      <g filter="url(#diecut-escape-izba)">
        {/* Sunny sky & meadow backdrop */}
        <path d="M 10 180 L 10 74 Q 210 14 410 74 L 410 180 Z" fill="url(#esc-sky)" stroke="#432C1D" strokeWidth="1.6" />
        <path d="M 10 180 L 10 142 Q 160 120 410 144 L 410 180 Z" fill="#87A85E" stroke="#432C1D" strokeWidth="1.5" />

        {/* Distant forest pines on right */}
        <path d="M 332 162 L 354 94 L 376 162 Z" fill="#4D6E3B" stroke="#432C1D" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M 362 168 L 382 110 L 402 168 Z" fill="#6F9450" stroke="#432C1D" strokeWidth="1.6" strokeLinejoin="round" />

        {/* Cozy Russian wooden izba on left */}
        <rect x="26" y="76" width="136" height="102" fill="#FBF2DF" stroke="#432C1D" strokeWidth="2" />
        {[98, 118, 138, 158].map((ly) => (
          <line key={ly} x1="26" y1={ly} x2="162" y2={ly} stroke="#D5BC94" strokeWidth="1.4" />
        ))}
        <polygon points="14,80 94,26 174,80" fill="#D98C2B" stroke="#432C1D" strokeWidth="2" strokeLinejoin="round" />
        {/* Window & bench */}
        <rect x="46" y="96" width="44" height="42" rx="3" fill="#CFE3F0" stroke="#432C1D" strokeWidth="1.8" />
        <line x1="68" y1="96" x2="68" y2="138" stroke="#432C1D" strokeWidth="1.6" />
        <line x1="46" y1="117" x2="90" y2="117" stroke="#432C1D" strokeWidth="1.6" />
        <rect x="40" y="152" width="56" height="10" rx="3" fill="#C47D2E" stroke="#432C1D" strokeWidth="1.6" />

        {/* Blue-trimmed porch entryway (сени) */}
        <rect x="162" y="106" width="66" height="72" fill="#D5E7F1" stroke="#432C1D" strokeWidth="1.9" />
        <polygon points="156,108 195,78 234,108" fill="#DC6D3A" stroke="#432C1D" strokeWidth="1.9" strokeLinejoin="round" />
        <rect x="180" y="132" width="30" height="46" rx="2" fill="#E8A33D" stroke="#432C1D" strokeWidth="1.7" />
      </g>
    </svg>
  );
}

/** Cozy wooden courtyard fence & interactive swinging gate for Escape spread */
function SunnyVillageGateCutout({ gateOpenPct }: { gateOpenPct: number }) {
  const swingScaleX = 1 - (gateOpenPct / 100) * 0.65;
  const swingSkewY = -(gateOpenPct / 100) * 14;
  return (
    <svg viewBox="0 0 420 140" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-sunny-gate" />
      <g filter="url(#diecut-sunny-gate)">
        {/* Warm timber yard fence */}
        {[24, 44, 64, 84, 104, 124, 144, 164, 184].map((x, idx) => (
          <path
            key={x}
            d={`M ${x} 134 L ${x} 74 L ${x + 7} 64 L ${x + 14} 74 L ${x + 14} 134 Z`}
            fill={idx % 2 === 0 ? '#D29552' : '#C28240'}
            stroke="#432C1D"
            strokeWidth="1.5"
          />
        ))}
        <rect x="20" y="88" width="180" height="8" rx="2" fill="#A96E32" stroke="#432C1D" strokeWidth="1.5" />
        <rect x="20" y="116" width="180" height="8" rx="2" fill="#A96E32" stroke="#432C1D" strokeWidth="1.5" />

        {/* Carved gateposts */}
        <rect x="204" y="42" width="16" height="92" rx="3" fill="#B97634" stroke="#432C1D" strokeWidth="1.8" />
        <rect x="318" y="42" width="16" height="92" rx="3" fill="#B97634" stroke="#432C1D" strokeWidth="1.8" />
        <path d="M 190 46 L 269 18 L 348 46 L 342 54 L 269 29 L 196 54 Z" fill="#A84A24" stroke="#432C1D" strokeWidth="1.7" />

        {/* Swinging open gate leaf animated by pull-tab */}
        <g transform={`translate(318, 56) skewY(${swingSkewY}) scale(${swingScaleX}, 1)`}>
          <rect x="-56" y="0" width="56" height="76" rx="2" fill="#DE9F56" stroke="#432C1D" strokeWidth="1.6" />
          <line x1="-38" y1="0" x2="-38" y2="76" stroke="#432C1D" strokeWidth="1.2" />
          <line x1="-19" y1="0" x2="-19" y2="76" stroke="#432C1D" strokeWidth="1.2" />
          <line x1="-56" y1="60" x2="0" y2="16" stroke="#A96E32" strokeWidth="5" />
        </g>

        {/* Right continuation posts & wild hollyhocks */}
        {[340, 360, 380, 400].map((x) => (
          <path key={x} d={`M ${x} 134 L ${x} 76 L ${x + 7} 66 L ${x + 14} 76 L ${x + 14} 134 Z`} fill="#C28240" stroke="#432C1D" strokeWidth="1.5" />
        ))}
        {[58, 368].map((hx) => (
          <g key={hx}>
            <line x1={hx} y1="134" x2={hx} y2="86" stroke="#4B6B39" strokeWidth="2.2" />
            <circle cx={hx} cy="94" r="5.5" fill="#E0703A" stroke="#432C1D" strokeWidth="1.1" />
            <circle cx={hx - 4} cy="108" r="5" fill="#F2BE54" stroke="#432C1D" strokeWidth="1.1" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Sunlit birch & spruce forest backdrop arch */
function SunlitForestArch({ autumn = false, deep = false }: { autumn?: boolean; deep?: boolean }) {
  const uid = `for-${autumn ? 'a' : 'g'}-${deep ? 'd' : 's'}`;
  const skyTop = autumn ? '#DFEDF4' : deep ? '#C7DEEC' : '#BDDCF0';
  const skyBot = autumn ? '#FBE9C4' : deep ? '#E7F0E4' : '#F8F0D8';
  const canopyA = autumn ? '#E09638' : deep ? '#4D6B3B' : '#7FA05A';
  const canopyB = autumn ? '#C55B24' : deep ? '#3A542C' : '#58783E';
  const canopyC = autumn ? '#F2C057' : deep ? '#69884B' : '#A2BE72';

  return (
    <svg viewBox="0 0 420 185" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id={`diecut-${uid}`} />
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>
      <g filter={`url(#diecut-${uid})`}>
        <path d="M 10 180 L 10 80 Q 210 14 410 80 L 410 180 Z" fill={`url(#sky-${uid})`} stroke="#432C1D" strokeWidth="1.6" />
        {/* Warm sunlit meadow hills */}
        <path
          d="M 10 180 L 10 138 Q 112 104 214 128 Q 318 106 410 138 L 410 180 Z"
          fill={autumn ? '#C49A4C' : '#7FA05A'}
          stroke="#432C1D"
          strokeWidth="1.5"
        />
        {/* Layered cozy spruce pines */}
        {[42, 92, 326, 376].map((x, idx) => {
          const topY = 58 + (idx % 2) * 18;
          return (
            <path
              key={x}
              d={`M ${x} ${topY} L ${x - 20} ${topY + 42} L ${x - 10} ${topY + 40} L ${x - 26} 176 L ${x + 26} 176 L ${x + 10} ${topY + 40} L ${x + 20} ${topY + 42} Z`}
              fill={idx % 2 === 0 ? '#4B6B39' : '#618246'}
              stroke="#334826"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          );
        })}
        {/* Bright Russian white birches with soft sunlit foliage clouds */}
        {[
          { x: 138, top: 38 },
          { x: 212, top: 28 },
          { x: 284, top: 40 },
        ].map((b, i) => (
          <g key={b.x}>
            <path
              d={`M ${b.x - 36} ${b.top + 38} C ${b.x - 40} ${b.top + 12}, ${b.x - 14} ${b.top - 8}, ${b.x} ${b.top - 6} C ${b.x + 18} ${b.top - 8}, ${b.x + 42} ${b.top + 12}, ${b.x + 36} ${b.top + 38} C ${b.x + 28} ${b.top + 56}, ${b.x - 26} ${b.top + 56}, ${b.x - 36} ${b.top + 38} Z`}
              fill={i === 1 ? canopyA : canopyB}
              stroke="#432C1D"
              strokeWidth="1.5"
            />
            <ellipse cx={b.x - 8} cy={b.top + 14} rx="20" ry="13" fill={canopyC} opacity="0.65" />
            <rect x={b.x - 5} y={b.top + 28} width="10" height={152 - b.top} rx="3" fill="#FAF4E6" stroke="#432C1D" strokeWidth="1.5" />
            {[0, 1, 2, 3].map((k) => (
              <line
                key={k}
                x1={b.x - 4}
                y1={b.top + 48 + k * 22}
                x2={b.x + (k % 2 === 0 ? 3 : 1)}
                y2={b.top + 48 + k * 22}
                stroke="#432C1D"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Sweet, richly shaded long-eared Woodland Hare cutout (lovable storybook charm!) */
function SweetHareCutout() {
  return (
    <svg viewBox="0 0 175 215" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-sweet-hare" />
      <defs>
        <radialGradient id="hare-fur" cx="42%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#F5EEE1" />
          <stop offset="62%" stopColor="#DFD2BE" />
          <stop offset="100%" stopColor="#BBA990" />
        </radialGradient>
        <linearGradient id="hare-ear-pink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E69A7B" />
          <stop offset="100%" stopColor="#F2C8B2" />
        </linearGradient>
      </defs>
      <g filter="url(#diecut-sweet-hare)">
        {/* Long expressive ears with soft rosy inner glow */}
        <g transform="rotate(-12 72 64)">
          <ellipse cx="72" cy="54" rx="13" ry="44" fill="url(#hare-fur)" stroke="#432C1D" strokeWidth="2" />
          <ellipse cx="72" cy="56" rx="6" ry="29" fill="url(#hare-ear-pink)" opacity="0.72" />
        </g>
        <g transform="rotate(14 106 64)">
          <ellipse cx="106" cy="54" rx="13" ry="44" fill="url(#hare-fur)" stroke="#432C1D" strokeWidth="2" />
          <ellipse cx="106" cy="56" rx="6" ry="29" fill="url(#hare-ear-pink)" opacity="0.72" />
        </g>
        {/* Fluffy white cotton puff tail */}
        <circle cx="136" cy="172" r="15" fill="#FFFDF8" stroke="#432C1D" strokeWidth="1.9" />
        {/* Soft seated body */}
        <ellipse cx="96" cy="156" rx="38" ry="44" fill="url(#hare-fur)" stroke="#432C1D" strokeWidth="2.1" />
        <ellipse cx="80" cy="158" rx="20" ry="28" fill="#FAF5EA" opacity="0.72" />
        {/* Round sweet head facing left toward Kolobok */}
        <circle cx="82" cy="104" r="29" fill="url(#hare-fur)" stroke="#432C1D" strokeWidth="2.1" />
        {/* Soft rosy cheek */}
        <ellipse cx="78" cy="113" rx="8" ry="5" fill="#E68B6B" opacity="0.45" />
        {/* Bright gentle dark storybook eye */}
        <circle cx="70" cy="99" r="4.2" fill="#2F1E14" />
        <circle cx="68.8" cy="97.6" r="1.5" fill="#FFFDF7" />
        {/* Sweet little pink nose & whiskers */}
        <ellipse cx="53" cy="107" rx="4.8" ry="3.5" fill="#E0754E" stroke="#432C1D" strokeWidth="1.5" />
        <path d="M 55 112 Q 61 116 67 112" fill="none" stroke="#432C1D" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 54 109 L 36 106 M 54 112 L 38 115" stroke="#5A4638" strokeWidth="1.1" strokeLinecap="round" />
        {/* Cozy paws */}
        <ellipse cx="58" cy="148" rx="14" ry="8.5" transform="rotate(-16 58 148)" fill="url(#hare-fur)" stroke="#432C1D" strokeWidth="1.9" />
        <ellipse cx="82" cy="196" rx="24" ry="9.5" fill="url(#hare-fur)" stroke="#432C1D" strokeWidth="2" />
      </g>
    </svg>
  );
}

/** Expressive, charming classic storybook Grey Wolf cutout (richly shaded, NOT scary!) */
function SweetWolfCutout() {
  return (
    <svg viewBox="0 0 230 175" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-sweet-wolf" />
      <defs>
        <linearGradient id="wolf-coat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A2AAB0" />
          <stop offset="55%" stopColor="#7C858C" />
          <stop offset="100%" stopColor="#5C646B" />
        </linearGradient>
      </defs>
      <g filter="url(#diecut-sweet-wolf)">
        {/* Fluffy curving wolf tail */}
        <path
          d="M 164 110 C 194 94, 218 106, 212 126 C 204 142, 176 138, 160 128 Z"
          fill="url(#wolf-coat)"
          stroke="#432C1D"
          strokeWidth="2"
        />
        <path d="M 196 108 C 208 108, 214 118, 206 128 C 198 132, 190 124, 196 108 Z" fill="#E8E4DC" />
        {/* Sturdy legs */}
        <path d="M 96 122 L 110 122 L 106 164 L 90 164 Z" fill="#687076" stroke="#432C1D" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M 148 122 L 164 122 L 170 164 L 154 164 Z" fill="#687076" stroke="#432C1D" strokeWidth="1.9" strokeLinejoin="round" />
        {/* Classic arched storybook torso with cream belly */}
        <path
          d="M 76 90 C 98 74, 146 76, 172 98 C 180 112, 174 134, 152 136 L 94 136 C 78 134, 70 112, 76 90 Z"
          fill="url(#wolf-coat)"
          stroke="#432C1D"
          strokeWidth="2.1"
        />
        <path d="M 88 122 Q 124 132 156 124 Q 144 136 102 136 Z" fill="#E6E1D8" opacity="0.82" />
        {/* Pointed storybook ears */}
        <path d="M 76 64 L 84 28 L 100 56 Z" fill="url(#wolf-coat)" stroke="#432C1D" strokeWidth="2" strokeLinejoin="round" />
        <path d="M 82 58 L 85 38 L 94 55 Z" fill="#DFC3B0" />
        <path d="M 98 60 L 112 26 L 120 64 Z" fill="url(#wolf-coat)" stroke="#432C1D" strokeWidth="2" strokeLinejoin="round" />
        <path d="M 103 57 L 111 36 L 115 58 Z" fill="#DFC3B0" />
        {/* Expressive wolf head & tufted cheeks facing left */}
        <path
          d="M 28 84 C 44 68, 66 56, 90 56 C 112 56, 124 72, 118 92 C 110 106, 78 106, 52 98 C 36 94, 24 90, 28 84 Z"
          fill="url(#wolf-coat)"
          stroke="#432C1D"
          strokeWidth="2.1"
        />
        {/* Lighter muzzle & friendly curious expression */}
        <path d="M 32 86 Q 56 84 78 96 Q 54 102 32 86 Z" fill="#ECE8DF" />
        <ellipse cx="29" cy="83" rx="5.5" ry="4.2" fill="#2F241D" />
        <path d="M 40 93 Q 54 97 64 92" fill="none" stroke="#432C1D" strokeWidth="1.7" strokeLinecap="round" />
        {/* Bright curious amber storybook eye */}
        <circle cx="76" cy="76" r="5" fill="#F2B84B" stroke="#432C1D" strokeWidth="1.6" />
        <circle cx="75" cy="76" r="2.2" fill="#2F1E14" />
        <circle cx="74" cy="74.8" r="0.9" fill="#FFFDF7" />
      </g>
    </svg>
  );
}

/** Warm, lovable shaggy Brown Bear cutout (sweet storybook warmth!) */
function SweetBearCutout() {
  return (
    <svg viewBox="0 0 215 190" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-sweet-bear" />
      <defs>
        <radialGradient id="bear-warm" cx="42%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#A67247" />
          <stop offset="60%" stopColor="#7E4F2C" />
          <stop offset="100%" stopColor="#5B361C" />
        </radialGradient>
      </defs>
      <g filter="url(#diecut-sweet-bear)">
        {/* Cozy round ears */}
        <circle cx="80" cy="34" r="14" fill="url(#bear-warm)" stroke="#432C1D" strokeWidth="2.1" />
        <circle cx="80" cy="35" r="7" fill="#C9966B" />
        <circle cx="138" cy="34" r="14" fill="url(#bear-warm)" stroke="#432C1D" strokeWidth="2.1" />
        <circle cx="138" cy="35" r="7" fill="#C9966B" />

        {/* Big cuddly round bear body */}
        <ellipse cx="114" cy="126" rx="64" ry="54" fill="url(#bear-warm)" stroke="#432C1D" strokeWidth="2.2" />
        <ellipse cx="104" cy="134" rx="36" ry="32" fill="#B58359" opacity="0.52" />

        {/* Warm round head */}
        <circle cx="108" cy="64" r="36" fill="url(#bear-warm)" stroke="#432C1D" strokeWidth="2.2" />
        {/* Honey-tan muzzle */}
        <ellipse cx="92" cy="74" rx="19" ry="14" fill="#D6AC83" stroke="#432C1D" strokeWidth="1.8" />
        <ellipse cx="84" cy="69" rx="6.2" ry="4.5" fill="#322015" />
        <path d="M 84 74 Q 90 81 98 76" fill="none" stroke="#432C1D" strokeWidth="1.8" strokeLinecap="round" />

        {/* Gentle friendly eyes */}
        <circle cx="94" cy="56" r="3.6" fill="#2A1B12" />
        <circle cx="116" cy="56" r="3.6" fill="#2A1B12" />
        <circle cx="93" cy="54.8" r="1.2" fill="#FFFDF7" />
        <circle cx="115" cy="54.8" r="1.2" fill="#FFFDF7" />

        {/* Round shaggy paws */}
        <ellipse cx="64" cy="128" rx="18" ry="12" transform="rotate(-18 64 128)" fill="#6D4325" stroke="#432C1D" strokeWidth="2" />
        <ellipse cx="84" cy="176" rx="23" ry="11" fill="#6D4325" stroke="#432C1D" strokeWidth="2" />
        <ellipse cx="142" cy="176" rx="23" ry="11" fill="#6D4325" stroke="#432C1D" strokeWidth="2" />
      </g>
    </svg>
  );
}

/** Charming, graceful Sly Russet Fox cutout with playful squinting smile & fluffy tail */
function SweetFoxCutout({ tailWagDeg = 0 }: { tailWagDeg?: number }) {
  return (
    <svg viewBox="0 0 225 205" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-sweet-fox" />
      <defs>
        <linearGradient id="fox-sunny-coat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F28A42" />
          <stop offset="58%" stopColor="#DA6126" />
          <stop offset="100%" stopColor="#B53E14" />
        </linearGradient>
      </defs>
      <g filter="url(#diecut-sweet-fox)">
        {/* Fluffy tail with big snowy cream tip swishing via pull-tab */}
        <g transform={`translate(142, 166) rotate(${tailWagDeg}) translate(-142, -166)`}>
          <path
            d="M 134 168 C 194 176, 214 134, 198 106 C 174 102, 146 130, 134 168 Z"
            fill="url(#fox-sunny-coat)"
            stroke="#432C1D"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M 176 112 C 192 104, 202 106, 204 116 C 198 132, 184 138, 174 134 Z"
            fill="#FFFDF7"
            stroke="#432C1D"
            strokeWidth="1.7"
          />
        </g>

        {/* Graceful seated body */}
        <path
          d="M 78 188 C 80 120, 108 104, 128 104 C 154 104, 162 134, 156 188 Z"
          fill="url(#fox-sunny-coat)"
          stroke="#432C1D"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Fluffy cream chest bib */}
        <path d="M 92 114 C 108 138, 106 168, 96 184 C 84 168, 82 138, 92 114 Z" fill="#FFFDF7" />
        {/* Little dark paws */}
        <ellipse cx="90" cy="188" rx="12" ry="6.5" fill="#4A2E21" stroke="#432C1D" strokeWidth="1.6" />
        <ellipse cx="114" cy="188" rx="12" ry="6.5" fill="#4A2E21" stroke="#432C1D" strokeWidth="1.6" />

        {/* Tall pointed ears */}
        <path d="M 86 68 L 92 22 L 116 58 Z" fill="#C44314" stroke="#432C1D" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M 92 60 L 95 34 L 108 56 Z" fill="#FBE5C8" />
        <path d="M 118 58 L 142 24 L 146 70 Z" fill="#C44314" stroke="#432C1D" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M 124 58 L 138 35 L 140 64 Z" fill="#FBE5C8" />

        {/* Sleek charming fox head facing left */}
        <path
          d="M 32 94 C 54 74, 82 58, 114 60 C 142 62, 152 84, 138 104 C 122 118, 76 116, 32 94 Z"
          fill="url(#fox-sunny-coat)"
          stroke="#432C1D"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Snowy cream cheeks */}
        <path d="M 36 94 C 66 96, 100 100, 134 102 C 118 118, 72 114, 36 94 Z" fill="#FFFDF7" />
        {/* Cute dark nose */}
        <circle cx="33" cy="93" r="5" fill="#2F1E14" />
        {/* Playful sly squinting storybook eyes & sweet flattering smile */}
        <path d="M 82 82 Q 94 75 104 82" fill="none" stroke="#432C1D" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 112 83 Q 122 77 132 84" fill="none" stroke="#432C1D" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="96" cy="92" rx="7" ry="4" fill="#E67746" opacity="0.38" />
        <path d="M 56 102 Q 74 109 92 101" fill="none" stroke="#432C1D" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Sweet content Fox with happy closed eyes below the playful "АМ!" starburst on Page 7 */
function SweetCatchFoxCutout() {
  return (
    <svg viewBox="0 0 210 150" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-catch-fox" />
      <defs>
        <radialGradient id="fox-content-fur" cx="45%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#F28C45" />
          <stop offset="68%" stopColor="#DA6126" />
          <stop offset="100%" stopColor="#B53E14" />
        </radialGradient>
      </defs>
      <g filter="url(#diecut-catch-fox)">
        {/* Pointed ears */}
        <path d="M 52 72 L 62 24 L 88 58 Z" fill="#C44314" stroke="#432C1D" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M 60 62 L 65 38 L 80 58 Z" fill="#FBE5C8" />
        <path d="M 122 58 L 148 24 L 158 72 Z" fill="#C44314" stroke="#432C1D" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M 130 58 L 145 38 L 150 62 Z" fill="#FBE5C8" />

        {/* Cozy smiling fox face */}
        <ellipse cx="105" cy="96" rx="64" ry="40" fill="url(#fox-content-fur)" stroke="#432C1D" strokeWidth="2.2" />
        {/* Soft cream muzzle cheeks */}
        <path d="M 52 104 Q 105 138 158 104 Q 134 116 105 112 Q 76 116 52 104 Z" fill="#FFFDF7" opacity="0.92" />
        {/* Happy curved closed eyes */}
        <path d="M 74 90 Q 84 98 94 90" fill="none" stroke="#432C1D" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M 116 90 Q 126 98 136 90" fill="none" stroke="#432C1D" strokeWidth="2.6" strokeLinecap="round" />
        {/* Rosy cheeks */}
        <ellipse cx="68" cy="100" rx="8" ry="5" fill="#E87D4B" opacity="0.45" />
        <ellipse cx="142" cy="100" rx="8" ry="5" fill="#E87D4B" opacity="0.45" />
        {/* Cute nose & content smile */}
        <ellipse cx="105" cy="106" rx="6.5" ry="4.8" fill="#2F1E14" />
        <path d="M 90 118 Q 105 127 120 118" fill="none" stroke="#432C1D" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Iconic playful scalloped "АМ!" starburst pop-up cleanly above the Fox's ears */
function SweetAmBurstCutout({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 220 110" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-am-burst" />
      <g filter="url(#diecut-am-burst)" opacity={active ? 1 : 0.78}>
        <path
          d="M 18 52 L 42 26 L 68 38 L 96 14 L 118 34 L 146 16 L 166 38 L 198 28 L 188 58 L 208 74 L 178 84 L 182 100 L 148 90 L 116 102 L 88 88 L 48 98 L 54 76 L 16 70 L 34 56 Z"
          fill="#FFFDF8"
          stroke="#B93815"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <text
          x="110"
          y="72"
          textAnchor="middle"
          fill="#B93815"
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontWeight="700"
          fontSize="48"
          letterSpacing="0.06em"
        >
          АМ!
        </text>
      </g>
    </svg>
  );
}

/** Radiant golden sunset arch for Page 8 Discussion spread */
function GoldenSunsetArch({ duskPct }: { duskPct: number }) {
  const sunY = 92 + (duskPct / 100) * 34;
  return (
    <svg viewBox="0 0 420 185" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-sunset-warm" />
      <defs>
        <linearGradient id="sunset-warm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CBE1F0" />
          <stop offset="52%" stopColor="#F5DBA4" />
          <stop offset="100%" stopColor="#EBB065" />
        </linearGradient>
      </defs>
      <g filter="url(#diecut-sunset-warm)">
        <path d="M 10 180 L 10 78 Q 210 12 410 78 L 410 180 Z" fill="url(#sunset-warm-sky)" stroke="#432C1D" strokeWidth="1.6" />
        <circle cx="210" cy={sunY} r="44" fill="#FFF1BD" opacity="0.42" />
        <circle cx="210" cy={sunY} r="32" fill="#F2B449" stroke="#9A5E1A" strokeWidth="1.6" />
        <path d="M 10 180 L 10 140 Q 112 108 210 132 Q 308 106 410 138 L 410 180 Z" fill="#7D9D56" stroke="#432C1D" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

/** Cozy dark-emerald flanking pines for Page 8 */
function SunsetPinesLayer() {
  return (
    <svg viewBox="0 0 420 160" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-p8-pines" />
      <g filter="url(#diecut-p8-pines)">
        {[46, 86, 334, 374].map((x, idx) => {
          const top = idx % 2 === 0 ? 34 : 52;
          return (
            <path
              key={x}
              d={`M ${x} ${top} L ${x - 22} ${top + 46} L ${x - 10} ${top + 44} L ${x - 28} 156 L ${x + 28} 156 L ${x + 10} ${top + 44} L ${x + 22} ${top + 46} Z`}
              fill={idx % 2 === 0 ? '#4B6B39' : '#5F8246'}
              stroke="#334826"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    </svg>
  );
}

/** Delicate wildflowers, clover & mushrooms foreground frame */
function SweetBotanicalForeground({ autumn = false }: { autumn?: boolean }) {
  const uid = `fg-bot-${autumn ? 'a' : 'g'}`;
  const grass = autumn ? '#A8813D' : '#658845';
  const leaf = autumn ? '#D48A3B' : '#89AB5D';
  return (
    <svg viewBox="0 0 420 76" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id={`diecut-${uid}`} />
      <g filter={`url(#diecut-${uid})`}>
        <path d="M 14 74 Q 26 42 52 24 Q 40 50 42 74 Z" fill={grass} stroke="#432C1D" strokeWidth="1.4" />
        <path d="M 28 74 Q 46 46 76 38 Q 56 58 54 74 Z" fill={leaf} stroke="#432C1D" strokeWidth="1.4" />
        {/* Blooming daisies & orange folk flowers */}
        <g transform="translate(64, 52)">
          <line x1="0" y1="4" x2="-2" y2="22" stroke="#4B6B39" strokeWidth="1.8" />
          <circle cx="0" cy="0" r="8" fill="#E0703A" stroke="#432C1D" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="3.4" fill="#F6C85F" />
        </g>
        {/* Cozy woodland mushrooms on right */}
        <g transform="translate(322, 38)">
          <path d="M 12 36 Q 11 22 15 16 L 23 16 Q 27 22 25 36 Z" fill="#FBF5E8" stroke="#432C1D" strokeWidth="1.4" />
          <path d="M 4 18 Q 19 0 34 18 Q 19 22 4 18 Z" fill="#C44D23" stroke="#432C1D" strokeWidth="1.5" />
          <circle cx="13" cy="12" r="1.8" fill="#FFFDF7" />
          <circle cx="22" cy="10" r="1.5" fill="#FFFDF7" />
        </g>
        <g transform="translate(356, 52)">
          <line x1="0" y1="4" x2="2" y2="22" stroke="#4B6B39" strokeWidth="1.8" />
          <circle cx="0" cy="0" r="7.5" fill="#FFFDF7" stroke="#432C1D" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="3.2" fill="#E8A33D" />
        </g>
        <path d="M 404 74 Q 392 42 366 24 Q 378 50 378 74 Z" fill={grass} stroke="#432C1D" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

/** Cozy wooden dough bowl & jug foreground props for Page 2 Stove */
function CozyHearthForeground() {
  return (
    <svg viewBox="0 0 420 72" className="popup-piece-svg" aria-hidden="true">
      <CardstockDieCut id="diecut-hearth-props" />
      <g filter="url(#diecut-hearth-props)">
        <g transform="translate(26, 16)">
          <path d="M 8 24 C 12 46, 62 46, 66 24 Z" fill="#C48647" stroke="#432C1D" strokeWidth="1.7" />
          <ellipse cx="37" cy="24" rx="29" ry="8" fill="#E3AA64" stroke="#432C1D" strokeWidth="1.6" />
          <ellipse cx="37" cy="24" rx="21" ry="5" fill="#FFFDF7" />
        </g>
        <g transform="translate(328, 12)">
          <path d="M 20 52 C 10 42, 12 22, 24 16 L 38 16 C 50 22, 52 42, 42 52 Z" fill="#C96432" stroke="#432C1D" strokeWidth="1.7" />
          <path d="M 40 20 Q 55 22 47 38" fill="none" stroke="#432C1D" strokeWidth="2.4" />
          <ellipse cx="31" cy="16" rx="9" ry="3" fill="#9A441B" stroke="#432C1D" strokeWidth="1.3" />
        </g>
      </g>
    </svg>
  );
}

/** Warm sunlit painted ground sheet seamlessly blended into the open storybook page */
function StorybookGround({
  variant,
  mechValue = 50,
}: {
  variant: 'meadow' | 'floorboards' | 'yard' | 'forest' | 'autumn' | 'catch' | 'dusk';
  mechValue?: number;
}) {
  const palettes = {
    meadow: { top: '#EEF5F9', mid: '#B9D095', bot: '#7FA05A', path: '#F9EED7' },
    floorboards: { top: '#F5E7CE', mid: '#E4C89E', bot: '#CFA673', path: '#E4C89E' },
    yard: { top: '#E8F2F7', mid: '#B5CD8F', bot: '#7FA05A', path: '#FBF3E0' },
    forest: { top: '#E8F2F7', mid: '#A8C280', bot: '#749650', path: '#FBF2DC' },
    autumn: { top: '#F4EDE0', mid: '#DFBF7C', bot: '#BD8F46', path: '#FBF2DC' },
    catch: { top: '#FBF4E4', mid: '#F4E5C8', bot: '#E7D1A9', path: '#FBF4E4' },
    dusk: { top: '#F9E4BC', mid: '#B5C282', bot: '#7B9954', path: '#FBF1D8' },
  };
  const p = palettes[variant];
  const uid = `sg-${variant}`;

  return (
    <svg viewBox="0 0 420 260" preserveAspectRatio="none" className="popup-ground-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-base`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.top} stopOpacity="0.28" />
          <stop offset="38%" stopColor={p.mid} stopOpacity="0.62" />
          <stop offset="100%" stopColor={p.bot} stopOpacity="0.84" />
        </linearGradient>
        <radialGradient id={`${uid}-vig`} cx="50%" cy="54%" r="60%">
          <stop offset="56%" stopColor="#FBF4E4" stopOpacity="0" />
          <stop offset="100%" stopColor="#FBF4E4" stopOpacity="0.92" />
        </radialGradient>
      </defs>
      <rect width="420" height="260" fill={`url(#${uid}-base)`} />

      {variant === 'floorboards' ? (
        <g>
          {[142, 166, 190, 214, 238].map((y) => (
            <line key={y} x1="10" y1={y} x2="410" y2={y} stroke="#8C673E" strokeWidth="1.2" opacity="0.4" />
          ))}
          {/* Cozy braided multicolored folk rug */}
          <ellipse cx="210" cy="208" rx="108" ry="30" fill="#C44D23" stroke="#432C1D" strokeWidth="1.4" opacity="0.88" />
          <ellipse cx="210" cy="208" rx="84" ry="22" fill="#E8A33D" stroke="#432C1D" strokeWidth="1.1" opacity="0.9" />
          <ellipse cx="210" cy="208" rx="58" ry="14" fill="#7FA05A" stroke="#432C1D" strokeWidth="1.1" opacity="0.9" />
          <ellipse cx="210" cy="208" rx="30" ry="7" fill="#FFFDF7" />
          {/* Warm firelight glow cast across floor from the hearth */}
          <ellipse
            cx="116"
            cy="192"
            rx="94"
            ry="34"
            fill="#F9BD52"
            opacity={0.14 + (mechValue / 100) * 0.28}
          />
        </g>
      ) : variant === 'catch' ? (
        <g>
          <circle cx="210" cy="145" r="98" fill="#EFE2C7" stroke="#9A7230" strokeWidth="1.8" strokeDasharray="6 6" opacity="0.7" />
        </g>
      ) : (
        <g>
          {/* Winding sunny woodland or courtyard sandy path */}
          <path
            d="M 188 100 C 174 138, 250 156, 224 196 C 204 224, 152 240, 126 260 L 296 260 C 266 232, 246 212, 252 184 C 258 148, 214 134, 226 100 Z"
            fill={p.path}
            stroke="#9B7C54"
            strokeWidth="1.2"
            opacity="0.92"
          />
          {variant === 'yard' ? (
            <path
              className="route-dash"
              d="M 74 148 Q 134 184 192 174 Q 246 168 292 196 Q 340 220 376 206"
              fill="none"
              stroke="#C2410C"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
          ) : null}
        </g>
      )}

      {/* Soft seamless cream paper edge feather */}
      <rect width="420" height="260" fill={`url(#${uid}-vig)`} />
    </svg>
  );
}

export const POPUP_SCENES: Record<SceneKey, PopUpSceneSpec> = {
  cover: {
    key: 'cover',
    ariaLabel: 'Объёмная панорама: уютное окошко с народными занавесками и румяный колобок на салфетке',
    pullTab: {
      label: 'Раздвинуть занавески',
      defaultValue: 55,
      minLabel: 'Прикрыты',
      maxLabel: 'Распахнуты',
    },
    renderGround: (val) => <StorybookGround variant="meadow" mechValue={val} />,
    layers: [
      {
        id: 'cover-meadow',
        label: 'Солнечный луг за окном',
        depth: 'back',
        bottomPct: 62,
        leftPct: 1,
        widthPct: 98,
        heightPct: 68,
        standAngleDeg: 68,
        delayMs: 30,
        strut: 'wide',
        renderArt: () => <CoverSunlitMeadowArch />,
      },
      {
        id: 'cover-window',
        label: 'Резное окошко избы',
        depth: 'mid',
        bottomPct: 36,
        leftPct: 12,
        widthPct: 76,
        heightPct: 68,
        standAngleDeg: 70,
        delayMs: 110,
        interactive: true,
        strut: 'wide',
        renderArt: (val) => <CozyWindowFrameCutout openPct={val} />,
      },
      {
        id: 'cover-kolobok',
        label: 'Румяный колобок на окошке',
        depth: 'hero',
        bottomPct: 18,
        leftPct: 35,
        widthPct: 30,
        heightPct: 44,
        standAngleDeg: 72,
        delayMs: 190,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        getMotion: (val) => ({
          translateYPct: -(val / 100) * 5,
          rotateZDeg: ((val - 55) / 45) * 6,
        }),
        renderArt: (val) => <SweetKolobokCutout uid="cover" mood="happy" steamPct={val} />,
      },
      {
        id: 'cover-flowers',
        label: 'Луговые цветы',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 24,
        standAngleDeg: 72,
        delayMs: 250,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground />,
      },
    ],
  },

  stove: {
    key: 'stove',
    ariaLabel: 'Объёмная панорама: белёная русская печь, добрая старуха и колобок на окне',
    pullTab: {
      label: 'Подбросить дров в печь',
      defaultValue: 50,
      minLabel: 'Тлеют',
      maxLabel: 'Жарко',
    },
    renderGround: (val) => <StorybookGround variant="floorboards" mechValue={val} />,
    layers: [
      {
        id: 'stove-wall',
        label: 'Уютная стена избы',
        depth: 'back',
        bottomPct: 64,
        leftPct: 1,
        widthPct: 98,
        heightPct: 66,
        standAngleDeg: 68,
        delayMs: 25,
        strut: 'wide',
        renderArt: () => <CozyIzbaWallArch />,
      },
      {
        id: 'stove-window',
        label: 'Солнечное окошко',
        depth: 'mid',
        bottomPct: 46,
        leftPct: 68,
        widthPct: 29,
        heightPct: 50,
        standAngleDeg: 70,
        delayMs: 95,
        strut: 'single',
        renderArt: () => <SmallWindowCutout />,
      },
      {
        id: 'stove-kolobok',
        label: 'Колобок остывает на окне',
        depth: 'hero',
        bottomPct: 34,
        leftPct: 72,
        widthPct: 21,
        heightPct: 32,
        standAngleDeg: 72,
        delayMs: 170,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        renderArt: (val) => <SweetKolobokCutout uid="stove" mood="happy" steamPct={val} />,
      },
      {
        id: 'stove-pechka',
        label: 'Русская печь',
        depth: 'mid',
        bottomPct: 30,
        leftPct: 3,
        widthPct: 45,
        heightPct: 68,
        standAngleDeg: 70,
        delayMs: 115,
        interactive: true,
        strut: 'wide',
        renderArt: (val) => <CozyRussianStoveCutout fireLevel={val} />,
      },
      {
        id: 'stove-babushka',
        label: 'Старуха в красном платке',
        depth: 'hero',
        bottomPct: 14,
        leftPct: 39,
        widthPct: 32,
        heightPct: 66,
        standAngleDeg: 72,
        delayMs: 190,
        interactive: true,
        speakerKey: 'narrator',
        strut: 'single',
        getMotion: (val) => ({
          translateXPct: ((val - 50) / 50) * 8,
          rotateZDeg: ((val - 50) / 50) * 3,
        }),
        renderArt: () => <SweetBabushkaCutout />,
      },
      {
        id: 'stove-props',
        label: 'Квашня и кувшин',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 22,
        standAngleDeg: 72,
        delayMs: 250,
        strut: 'none',
        renderArt: () => <CozyHearthForeground />,
      },
    ],
  },

  escape: {
    key: 'escape',
    ariaLabel: 'Объёмная панорама: изба, сени, ворота двора и катящийся колобок',
    pullTab: {
      label: 'Прокатить колобка за ворота',
      defaultValue: 40,
      minLabel: 'У сеней',
      maxLabel: 'За ворота',
    },
    renderGround: (val) => <StorybookGround variant="yard" mechValue={val} />,
    layers: [
      {
        id: 'escape-izba',
        label: 'Изба и сени',
        depth: 'back',
        bottomPct: 64,
        leftPct: 1,
        widthPct: 98,
        heightPct: 68,
        standAngleDeg: 68,
        delayMs: 25,
        strut: 'wide',
        renderArt: () => <SunnyIzbaYardArch />,
      },
      {
        id: 'escape-gate',
        label: 'Ворота и забор двора',
        depth: 'mid',
        bottomPct: 36,
        leftPct: 2,
        widthPct: 96,
        heightPct: 52,
        standAngleDeg: 70,
        delayMs: 105,
        interactive: true,
        strut: 'wide',
        renderArt: (val) => <SunnyVillageGateCutout gateOpenPct={val} />,
      },
      {
        id: 'escape-kolobok',
        label: 'Колобок убегает со двора',
        depth: 'hero',
        bottomPct: 16,
        leftPct: 16,
        widthPct: 24,
        heightPct: 35,
        standAngleDeg: 72,
        delayMs: 190,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        getMotion: (val) => ({
          translateXPct: (val / 100) * 210,
          translateYPct: -Math.abs(Math.sin((val / 100) * Math.PI * 3)) * 10,
        }),
        renderArt: (val) => <SweetKolobokCutout uid="escape" mood="proud" rollDeg={val * 4.2} />,
      },
      {
        id: 'escape-fg',
        label: 'Травы у дороги',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 22,
        standAngleDeg: 72,
        delayMs: 250,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground />,
      },
    ],
  },

  hare: {
    key: 'hare',
    ariaLabel: 'Объёмная панорама: длинноухий Заяц и поющий колобок на лесной тропе',
    pullTab: {
      label: 'Укатиться от Зайца',
      defaultValue: 28,
      minLabel: 'Встреча',
      maxLabel: 'Убежал',
    },
    renderGround: (val) => <StorybookGround variant="forest" mechValue={val} />,
    layers: [
      {
        id: 'hare-forest',
        label: 'Берёзовая роща',
        depth: 'back',
        bottomPct: 64,
        leftPct: 1,
        widthPct: 98,
        heightPct: 68,
        standAngleDeg: 68,
        delayMs: 25,
        strut: 'wide',
        renderArt: () => <SunlitForestArch />,
      },
      {
        id: 'hare-hero',
        label: 'Длинноухий Заяц',
        depth: 'hero',
        bottomPct: 28,
        leftPct: 52,
        widthPct: 38,
        heightPct: 68,
        standAngleDeg: 70,
        delayMs: 115,
        interactive: true,
        speakerKey: 'hare',
        strut: 'single',
        getMotion: (val) => ({
          rotateZDeg: (val / 100) * 6,
        }),
        renderArt: () => <SweetHareCutout />,
      },
      {
        id: 'hare-kolobok',
        label: 'Поющий колобок',
        depth: 'hero',
        bottomPct: 14,
        leftPct: 14,
        widthPct: 28,
        heightPct: 40,
        standAngleDeg: 72,
        delayMs: 195,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        getMotion: (val) => ({
          translateXPct: -(val / 100) * 30,
          translateYPct: -Math.abs(Math.sin((val / 100) * Math.PI * 2)) * 9,
        }),
        renderArt: (val) => <SweetKolobokCutout uid="hare" mood="singing" notes rollDeg={-val * 2.5} />,
      },
      {
        id: 'hare-fg',
        label: 'Цветы и грибы',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 22,
        standAngleDeg: 72,
        delayMs: 250,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground />,
      },
    ],
  },

  wolf: {
    key: 'wolf',
    ariaLabel: 'Объёмная панорама: серый Волк и колобок на лесной тропе',
    pullTab: {
      label: 'Мимо Волка',
      defaultValue: 30,
      minLabel: 'Встреча',
      maxLabel: 'Убежал',
    },
    renderGround: (val) => <StorybookGround variant="forest" mechValue={val} />,
    layers: [
      {
        id: 'wolf-forest',
        label: 'Хвойный лес',
        depth: 'back',
        bottomPct: 62,
        leftPct: 1,
        widthPct: 98,
        heightPct: 68,
        standAngleDeg: 68,
        delayMs: 25,
        strut: 'wide',
        renderArt: () => <SunlitForestArch deep />,
      },
      {
        id: 'wolf-hero',
        label: 'Серый Волк',
        depth: 'hero',
        bottomPct: 28,
        leftPct: 38,
        widthPct: 56,
        heightPct: 60,
        standAngleDeg: 70,
        delayMs: 115,
        interactive: true,
        speakerKey: 'narrator',
        strut: 'wide',
        renderArt: () => <SweetWolfCutout />,
      },
      {
        id: 'wolf-kolobok',
        label: 'Колобок поёт Волку',
        depth: 'hero',
        bottomPct: 14,
        leftPct: 10,
        widthPct: 27,
        heightPct: 38,
        standAngleDeg: 72,
        delayMs: 190,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        getMotion: (val) => ({
          translateXPct: -(val / 100) * 26,
        }),
        renderArt: (val) => <SweetKolobokCutout uid="wolf" mood="singing" notes rollDeg={-val * 2.8} />,
      },
      {
        id: 'wolf-fg',
        label: 'Лесные травы',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 22,
        standAngleDeg: 72,
        delayMs: 245,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground />,
      },
    ],
  },

  bear: {
    key: 'bear',
    ariaLabel: 'Объёмная панорама: большой бурый Медведь и колобок в лесу',
    pullTab: {
      label: 'Мимо Медведя',
      defaultValue: 30,
      minLabel: 'Встреча',
      maxLabel: 'Убежал',
    },
    renderGround: (val) => <StorybookGround variant="forest" mechValue={val} />,
    layers: [
      {
        id: 'bear-forest',
        label: 'Сосновый лес',
        depth: 'back',
        bottomPct: 62,
        leftPct: 1,
        widthPct: 98,
        heightPct: 68,
        standAngleDeg: 68,
        delayMs: 35,
        strut: 'wide',
        renderArt: () => <SunlitForestArch />,
      },
      {
        id: 'bear-hero',
        label: 'Большой Медведь',
        depth: 'hero',
        bottomPct: 28,
        leftPct: 40,
        widthPct: 54,
        heightPct: 64,
        standAngleDeg: 70,
        delayMs: 130,
        interactive: true,
        speakerKey: 'narrator',
        strut: 'wide',
        renderArt: () => <SweetBearCutout />,
      },
      {
        id: 'bear-kolobok',
        label: 'Колобок поёт Медведю',
        depth: 'hero',
        bottomPct: 14,
        leftPct: 10,
        widthPct: 27,
        heightPct: 38,
        standAngleDeg: 72,
        delayMs: 205,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        getMotion: (val) => ({
          translateXPct: -(val / 100) * 26,
        }),
        renderArt: (val) => <SweetKolobokCutout uid="bear" mood="singing" notes rollDeg={-val * 2.8} />,
      },
      {
        id: 'bear-fg',
        label: 'Лесные цветы',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 22,
        standAngleDeg: 72,
        delayMs: 260,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground />,
      },
    ],
  },

  fox: {
    key: 'fox',
    ariaLabel: 'Объёмная панорама: хитрая Лиса хвалит румяного колобка на поляне',
    pullTab: {
      label: 'Подойти к Лисе',
      defaultValue: 32,
      minLabel: 'Поодаль',
      maxLabel: 'К носу',
    },
    renderGround: (val) => <StorybookGround variant="autumn" mechValue={val} />,
    layers: [
      {
        id: 'fox-forest',
        label: 'Осенний лес',
        depth: 'back',
        bottomPct: 64,
        leftPct: 1,
        widthPct: 98,
        heightPct: 68,
        standAngleDeg: 68,
        delayMs: 25,
        strut: 'wide',
        renderArt: () => <SunlitForestArch autumn />,
      },
      {
        id: 'fox-hero',
        label: 'Хитрая Лиса',
        depth: 'hero',
        bottomPct: 28,
        leftPct: 44,
        widthPct: 50,
        heightPct: 68,
        standAngleDeg: 70,
        delayMs: 120,
        interactive: true,
        speakerKey: 'fox',
        strut: 'wide',
        renderArt: (val) => <SweetFoxCutout tailWagDeg={((val - 32) / 68) * 10} />,
      },
      {
        id: 'fox-kolobok',
        label: 'Колобок перед Лисой',
        depth: 'hero',
        bottomPct: 14,
        leftPct: 12,
        widthPct: 28,
        heightPct: 38,
        standAngleDeg: 72,
        delayMs: 195,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        getMotion: (val) => ({
          translateXPct: (val / 100) * 82,
          translateYPct: -(val / 100) * 14,
        }),
        renderArt: (val) => <SweetKolobokCutout uid="fox" mood="proud" rollDeg={val * 2.1} />,
      },
      {
        id: 'fox-fg',
        label: 'Осенние цветы',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 22,
        standAngleDeg: 72,
        delayMs: 250,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground autumn />,
      },
    ],
  },

  catch: {
    key: 'catch',
    ariaLabel: 'Объёмная панорама: хитрая Лиса с закрытыми глазами и большое слово Ам',
    pullTab: {
      label: 'Момент «Ам!»',
      defaultValue: 78,
      minLabel: 'Прыжок',
      maxLabel: 'Ам!',
    },
    renderGround: (val) => <StorybookGround variant="catch" mechValue={val} />,
    layers: [
      {
        id: 'catch-burst',
        label: 'Надпись Ам!',
        depth: 'back',
        bottomPct: 64,
        leftPct: 22,
        widthPct: 56,
        heightPct: 40,
        standAngleDeg: 70,
        delayMs: 190,
        interactive: true,
        strut: 'single',
        getMotion: (val) => ({
          translateYPct: -(val / 100) * 14,
          scale: 0.78 + (val / 100) * 0.28,
        }),
        renderArt: (val) => <SweetAmBurstCutout active={val >= 55} />,
      },
      {
        id: 'catch-fox',
        label: 'Довольная Лиса',
        depth: 'hero',
        bottomPct: 28,
        leftPct: 24,
        widthPct: 52,
        heightPct: 52,
        standAngleDeg: 72,
        delayMs: 110,
        interactive: true,
        speakerKey: 'fox',
        strut: 'wide',
        renderArt: () => <SweetCatchFoxCutout />,
      },
      {
        id: 'catch-kolobok',
        label: 'Колобок на носике',
        depth: 'hero',
        bottomPct: 14,
        leftPct: 14,
        widthPct: 22,
        heightPct: 32,
        standAngleDeg: 74,
        delayMs: 160,
        interactive: true,
        speakerKey: 'kolobok',
        strut: 'single',
        getMotion: (val) => ({
          translateXPct: (val / 100) * 116,
          translateYPct: -Math.sin((val / 100) * Math.PI) * 32,
          scale: val > 72 ? Math.max(0.05, 1 - (val - 72) / 26) : 1,
        }),
        renderArt: () => <SweetKolobokCutout uid="catch" mood="proud" />,
      },
      {
        id: 'catch-fg',
        label: 'Луговые травы',
        depth: 'front',
        bottomPct: 2,
        leftPct: 2,
        widthPct: 96,
        heightPct: 20,
        standAngleDeg: 72,
        delayMs: 245,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground autumn />,
      },
    ],
  },

  discuss: {
    key: 'discuss',
    ariaLabel: 'Объёмная панорама: тихая лесная дорога на тёплом закате',
    pullTab: {
      label: 'Закат над тропой',
      defaultValue: 40,
      minLabel: 'Ясно',
      maxLabel: 'Вечер',
    },
    renderGround: (val) => <StorybookGround variant="dusk" mechValue={val} />,
    layers: [
      {
        id: 'discuss-sunset',
        label: 'Тёплое закатное солнце',
        depth: 'back',
        bottomPct: 64,
        leftPct: 1,
        widthPct: 98,
        heightPct: 68,
        standAngleDeg: 68,
        delayMs: 25,
        strut: 'wide',
        renderArt: (val) => <GoldenSunsetArch duskPct={val} />,
      },
      {
        id: 'discuss-pines',
        label: 'Ели вдоль лесной дороги',
        depth: 'mid',
        bottomPct: 34,
        leftPct: 1,
        widthPct: 98,
        heightPct: 58,
        standAngleDeg: 70,
        delayMs: 120,
        interactive: true,
        strut: 'wide',
        renderArt: () => <SunsetPinesLayer />,
      },
      {
        id: 'discuss-fg',
        label: 'Полевые цветы',
        depth: 'front',
        bottomPct: 4,
        leftPct: 2,
        widthPct: 96,
        heightPct: 24,
        standAngleDeg: 72,
        delayMs: 215,
        strut: 'none',
        renderArt: () => <SweetBotanicalForeground />,
      },
    ],
  },
};
