import type { JuiceSampleRef } from '../types/acidsense';

interface BotanicalSpecimenProps {
  sample: JuiceSampleRef;
}

/**
 * Clean, offline-safe inline scientific SVG specimen illustration representing each botanical sample
 * with its calibrated reference color and cross-section geometry.
 */
export function BotanicalSpecimen({ sample }: BotanicalSpecimenProps) {
  const { specimenKey, colorHex, accentHex, name } = sample;

  return (
    <div
      className="relative flex h-36 w-full items-center justify-center overflow-hidden bg-[#EEF3F9] dark:bg-[#132236] border-b border-[#DCE4EE] dark:border-[#243852]"
      aria-label={`${name} botanical specimen illustration`}
    >
      {/* Subtle laboratory calibration grid */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22] dark:opacity-[0.16]"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${sample.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${sample.id})`} className="text-[#64748B]" />
      </svg>

      {/* Main botanical cross-section vector */}
      <svg viewBox="0 0 120 90" className="relative z-10 h-24 w-32 drop-shadow-xs" aria-hidden="true">
        {/* Soft calibrated shadow */}
        <ellipse cx="60" cy="78" rx="28" ry="4.5" fill="#101E30" fillOpacity="0.09" />

        {specimenKey === 'lemon' && (
          <g>
            <circle cx="60" cy="44" r="28" fill={colorHex} />
            <circle cx="60" cy="44" r="24" fill="#FEF9C3" />
            <circle cx="60" cy="44" r="21" fill={accentHex} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1="44"
                x2={60 + 22 * Math.cos((deg * Math.PI) / 180)}
                y2={44 + 22 * Math.sin((deg * Math.PI) / 180)}
                stroke="#FEFCE8"
                strokeWidth="2.2"
              />
            ))}
            <circle cx="60" cy="44" r="4" fill="#FEFCE8" />
          </g>
        )}

        {specimenKey === 'orange' && (
          <g>
            <circle cx="60" cy="44" r="28" fill={colorHex} />
            <circle cx="60" cy="44" r="24" fill="#FFEDD5" />
            <circle cx="60" cy="44" r="21" fill="#FB923C" />
            {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1="44"
                x2={60 + 22 * Math.cos((deg * Math.PI) / 180)}
                y2={44 + 22 * Math.sin((deg * Math.PI) / 180)}
                stroke="#FFF7ED"
                strokeWidth="1.9"
              />
            ))}
            <circle cx="60" cy="44" r="4.5" fill="#FFF7ED" />
          </g>
        )}

        {specimenKey === 'apple' && (
          <g>
            <path d="M60 20 C62 12 69 10 71 14" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path d="M64 17 C70 11 78 13 76 19 C71 21 67 20 64 17 Z" fill="#15803D" />
            <path
              d="M60 24 C47 16 32 25 32 43 C32 60 44 72 54 71 C58 70 59 68 60 68 C61 68 62 70 66 71 C76 72 88 60 88 43 C88 25 73 16 60 24 Z"
              fill={colorHex}
            />
            <path
              d="M60 27 C49 21 38 28 38 43 C38 56 47 66 55 66 C58 65 59 64 60 64 C61 64 62 65 65 66 C73 66 82 56 82 43 C82 28 71 21 60 27 Z"
              fill="#F7FEE7"
            />
            <ellipse cx="55" cy="44" rx="2.2" ry="4" fill="#78350F" transform="rotate(-12 55 44)" />
            <ellipse cx="65" cy="44" rx="2.2" ry="4" fill="#78350F" transform="rotate(12 65 44)" />
          </g>
        )}

        {specimenKey === 'grapes' && (
          <g>
            <path d="M60 15 L60 25" stroke="#4D7C0F" strokeWidth="2.6" strokeLinecap="round" />
            {[
              [48, 30], [60, 29], [72, 30],
              [44, 41], [55, 41], [66, 41], [76, 41],
              [50, 52], [61, 52], [71, 52],
              [56, 62], [65, 62],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="7.5" fill={colorHex} stroke="#4C1D95" strokeWidth="0.9" />
                <circle cx={cx - 2.3} cy={cy - 2.3} r="2" fill={accentHex} fillOpacity="0.55" />
              </g>
            ))}
          </g>
        )}

        {specimenKey === 'pineapple' && (
          <g>
            <path d="M52 24 L45 11 L56 20 L60 7 L64 20 L75 11 L68 24 Z" fill="#15803D" />
            <rect x="41" y="24" width="38" height="44" rx="18" fill={colorHex} />
            <path d="M46 32 L74 60 M46 44 L66 64 M54 28 L74 48 M74 32 L46 60 M74 44 L54 64 M66 28 L46 48" stroke="#FEF3C7" strokeWidth="1.5" strokeOpacity="0.55" />
          </g>
        )}

        {specimenKey === 'watermelon' && (
          <g>
            <path d="M25 32 A35 35 0 0 0 95 32 Z" fill="#15803D" />
            <path d="M30 32 A30 30 0 0 0 90 32 Z" fill="#ECFDF5" />
            <path d="M33 32 A27 27 0 0 0 87 32 Z" fill={colorHex} />
            {[
              [47, 42], [55, 48], [64, 42], [72, 46], [58, 38], [50, 52], [68, 52],
            ].map(([cx, cy], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx="1.6" ry="2.8" fill="#1E293B" />
            ))}
          </g>
        )}

        {specimenKey === 'mango' && (
          <g>
            <path d="M62 18 C65 13 73 12 75 18 C71 21 66 21 62 18 Z" fill="#15803D" />
            <path d="M58 19 C39 20 34 40 43 58 C49 69 65 72 74 61 C83 49 82 22 58 19 Z" fill={colorHex} />
            <path d="M56 26 C46 28 43 42 49 54" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" fill="none" strokeOpacity="0.6" />
          </g>
        )}

        {specimenKey === 'pomegranate' && (
          <g>
            <path d="M52 22 L54 13 L60 18 L66 13 L68 22 Z" fill={colorHex} />
            <circle cx="60" cy="46" r="25" fill={colorHex} />
            <circle cx="60" cy="46" r="21" fill="#FFF1F2" />
            {[
              [52, 37], [60, 35], [68, 37], [48, 45], [56, 44], [64, 44], [72, 45],
              [50, 53], [58, 52], [66, 52], [71, 53], [56, 60], [64, 60],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3.4" fill="#BE123C" />
            ))}
          </g>
        )}

        {specimenKey === 'tomato' && (
          <g>
            <circle cx="60" cy="46" r="25" fill={colorHex} />
            <circle cx="60" cy="46" r="20" fill="#EF4444" />
            <path d="M60 46 L46 34 M60 46 L74 34 M60 46 L60 64" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" />
            <path d="M60 21 L54 15 L60 18 L66 15 Z" fill="#15803D" />
            {[[52, 48], [50, 42], [68, 48], [70, 42], [58, 34], [62, 34]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="1.5" fill="#FEF08A" />
            ))}
          </g>
        )}

        {specimenKey === 'carrot' && (
          <g>
            <circle cx="60" cy="44" r="25" fill={colorHex} />
            <circle cx="60" cy="44" r="19" fill="#FB923C" />
            <circle cx="60" cy="44" r="12" fill="#FDBA74" />
            <circle cx="60" cy="44" r="7" fill={colorHex} fillOpacity="0.6" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1="44"
                x2={60 + 17 * Math.cos((deg * Math.PI) / 180)}
                y2={44 + 17 * Math.sin((deg * Math.PI) / 180)}
                stroke="#FFEDD5"
                strokeWidth="1.2"
                strokeOpacity="0.5"
              />
            ))}
          </g>
        )}

        {specimenKey === 'cucumber' && (
          <g>
            <circle cx="60" cy="44" r="26" fill="#065F46" />
            <circle cx="60" cy="44" r="23" fill="#DCFCE7" />
            <circle cx="60" cy="44" r="12" fill="#BBF7D0" />
            {[30, 90, 150, 210, 270, 330].map((deg) => (
              <ellipse
                key={deg}
                cx={60 + 7.5 * Math.cos((deg * Math.PI) / 180)}
                cy={44 + 7.5 * Math.sin((deg * Math.PI) / 180)}
                rx="2.1"
                ry="3.6"
                transform={`rotate(${deg + 90} ${60 + 7.5 * Math.cos((deg * Math.PI) / 180)} ${44 + 7.5 * Math.sin((deg * Math.PI) / 180)})`}
                fill="#F0FDF4"
              />
            ))}
          </g>
        )}

        {specimenKey === 'beetroot' && (
          <g>
            <circle cx="60" cy="44" r="26" fill="#500724" />
            <circle cx="60" cy="44" r="22" fill={colorHex} />
            <circle cx="60" cy="44" r="16" fill="none" stroke="#F472B6" strokeWidth="2.4" strokeOpacity="0.65" />
            <circle cx="60" cy="44" r="10" fill="none" stroke="#FBCFE8" strokeWidth="2" strokeOpacity="0.6" />
            <circle cx="60" cy="44" r="4.5" fill="#BE185D" />
          </g>
        )}

        {specimenKey === 'spinach' && (
          <g>
            <path d="M60 72 C60 60 60 48 60 22" stroke="#166534" strokeWidth="2.4" strokeLinecap="round" />
            <path
              d="M60 15 C42 22 33 42 40 58 C44 67 55 68 60 62 C65 68 76 67 80 58 C87 42 78 22 60 15 Z"
              fill={colorHex}
            />
            <path d="M60 24 L60 61 M60 36 L47 29 M60 36 L73 29 M60 47 L45 41 M60 47 L75 41 M60 56 L48 52 M60 56 L72 52" stroke={accentHex} strokeWidth="1.4" strokeOpacity="0.7" strokeLinecap="round" />
          </g>
        )}

        {specimenKey === 'cabbage' && (
          <g>
            <circle cx="60" cy="44" r="26" fill="#4D7C0F" />
            <circle cx="60" cy="44" r="22" fill="#ECFCCB" />
            <path d="M60 24 C45 27 42 48 56 58 C72 64 78 44 68 33 C59 25 49 38 55 49 C60 54 67 49 64 41" fill="none" stroke="#84CC16" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {specimenKey === 'bitter-gourd' && (
          <g>
            <circle cx="60" cy="44" r="24" fill={colorHex} />
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
              <circle
                key={deg}
                cx={60 + 23 * Math.cos((deg * Math.PI) / 180)}
                cy={44 + 23 * Math.sin((deg * Math.PI) / 180)}
                r="4.5"
                fill={colorHex}
              />
            ))}
            <circle cx="60" cy="44" r="16" fill="#D1FAE5" />
            <circle cx="60" cy="44" r="9" fill="#F0FDF4" />
            {[[56, 40], [64, 42], [58, 49]].map(([cx, cy], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx="2.5" ry="3.2" fill="#B45309" />
            ))}
          </g>
        )}

        {specimenKey === 'pumpkin' && (
          <g>
            <path d="M27 52 A34 34 0 0 1 93 52 C88 64 32 64 27 52 Z" fill={colorHex} />
            <path d="M33 52 A27 27 0 0 1 87 52 Z" fill="#FDE68A" />
            <path d="M46 52 A14 14 0 0 1 74 52 Z" fill="#FEF3C7" />
            {[[53, 47], [60, 44], [67, 47]].map(([cx, cy], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx="2.4" ry="4" fill="#FFFBEB" stroke="#D97706" strokeWidth="0.9" />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
