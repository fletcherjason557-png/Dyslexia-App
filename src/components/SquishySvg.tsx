import React from 'react';
import { SquishyFinish, SquishyPalette, SquishyToy } from '../utils/squishies';

interface SquishySvgProps {
  squishy: SquishyToy;
  paletteIndex?: number;
  locked?: boolean;
  accessoryId?: string | null;
  finish?: SquishyFinish;
  className?: string;
}

export const SquishySvg: React.FC<SquishySvgProps> = ({
  squishy,
  paletteIndex = 0,
  locked = false,
  accessoryId = null,
  finish = 'classic',
  className = 'w-28 h-28',
}) => {
  const palette: SquishyPalette = locked
    ? { body: '#EAE4DA', shade: '#D6CEC2', highlight: '#F6F2EB', accent: '#8A8396' }
    : squishy.palettes[paletteIndex % squishy.palettes.length];

  const face = !locked && (
    <g>
      {/* Cute kawaii eyes */}
      <circle cx="44" cy="54" r="3.8" fill={palette.accent} />
      <circle cx="66" cy="54" r="3.8" fill={palette.accent} />
      <circle cx="42.8" cy="52.6" r="1.3" fill="#FFFFFF" />
      <circle cx="64.8" cy="52.6" r="1.3" fill="#FFFFFF" />
      {/* Rosy cheeks */}
      <ellipse cx="37" cy="60" rx="4.2" ry="2.4" fill="#FF9EBA" opacity="0.55" />
      <ellipse cx="73" cy="60" rx="4.2" ry="2.4" fill="#FF9EBA" opacity="0.55" />
      {/* Happy smile */}
      <path
        d="M 49 60 Q 55 66 61 60"
        fill="none"
        stroke={palette.accent}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );

  const lockedMark = locked && (
    <text
      x="55"
      y="64"
      textAnchor="middle"
      fontSize="28"
      fontWeight="700"
      fill="#8A8396"
      fontFamily="Lexend, Verdana, sans-serif"
    >
      ?
    </text>
  );

  const renderFinishOverlay = () => {
    if (locked || finish === 'classic') return null;
    if (finish === 'shimmer') {
      return (
        <g aria-hidden="true">
          <path d="M27 33 L29 37 L33 39 L29 41 L27 45 L25 41 L21 39 L25 37 Z" fill="#FFF7C2" />
          <path d="M82 40 L83.5 43 L86.5 44.5 L83.5 46 L82 49 L80.5 46 L77.5 44.5 L80.5 43 Z" fill="#FFFFFF" />
          <circle cx="77" cy="72" r="2.2" fill="#FFF7C2" opacity="0.9" />
        </g>
      );
    }
    return (
      <g aria-hidden="true">
        <path d="M24 30 L26.5 35 L31.5 37.5 L26.5 40 L24 45 L21.5 40 L16.5 37.5 L21.5 35 Z" fill="#FFE082" />
        <path d="M85 32 L87 36 L91 38 L87 40 L85 44 L83 40 L79 38 L83 36 Z" fill="#DFD3FA" />
        <path d="M80 71 L82 75 L86 77 L82 79 L80 83 L78 79 L74 77 L78 75 Z" fill="#FFF7C2" />
        <circle cx="31" cy="76" r="2.5" fill="#B8F0D8" />
        <circle cx="55" cy="24" r="2.2" fill="#FFFFFF" opacity="0.95" />
      </g>
    );
  };

  const renderBackAccessory = () => {
    if (locked || accessoryId !== 'fairy-wings') return null;
    return (
      <g aria-hidden="true" opacity="0.9">
        <ellipse cx="17" cy="52" rx="13" ry="18" transform="rotate(-22 17 52)" fill="#EAE1FD" stroke="#B59DF0" strokeWidth="2" />
        <ellipse cx="93" cy="52" rx="13" ry="18" transform="rotate(22 93 52)" fill="#EAE1FD" stroke="#B59DF0" strokeWidth="2" />
        <ellipse cx="19" cy="68" rx="9" ry="11" transform="rotate(18 19 68)" fill="#C7E8FF" stroke="#86C7F7" strokeWidth="1.8" />
        <ellipse cx="91" cy="68" rx="9" ry="11" transform="rotate(-18 91 68)" fill="#C7E8FF" stroke="#86C7F7" strokeWidth="1.8" />
      </g>
    );
  };

  const renderFrontAccessory = () => {
    if (locked || !accessoryId) return null;
    switch (accessoryId) {
      case 'star-crown':
        return (
          <g aria-hidden="true">
            <polygon
              points="37,24 42,8 50,17 55,6 60,17 68,8 73,24"
              fill="#FFD966"
              stroke="#C9961A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="55" cy="18" r="2.5" fill="#FF8FB1" />
            <circle cx="44" cy="19" r="2" fill="#86C7F7" />
            <circle cx="66" cy="19" r="2" fill="#8AD9B8" />
          </g>
        );
      case 'cool-sunnies':
        return (
          <g aria-hidden="true" transform={squishy.id === 'jelly-dohnut' ? 'translate(0, 14)' : undefined}>
            <rect x="31" y="47" width="21" height="13" rx="6" fill="#45327A" stroke="#FFFDF9" strokeWidth="2" />
            <rect x="58" y="47" width="21" height="13" rx="6" fill="#45327A" stroke="#FFFDF9" strokeWidth="2" />
            <line x1="52" y1="53" x2="58" y2="53" stroke="#FFFDF9" strokeWidth="2.5" />
            <line x1="35" y1="51" x2="41" y2="51" stroke="#C7E8FF" strokeWidth="2" strokeLinecap="round" />
            <line x1="62" y1="51" x2="68" y2="51" stroke="#C7E8FF" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'cosy-headphones':
        return (
          <g aria-hidden="true">
            <path d="M21 50 C21 15, 89 15, 89 50" fill="none" stroke="#9B82E3" strokeWidth="6" strokeLinecap="round" />
            <rect x="13" y="43" width="12" height="22" rx="6" fill="#EAE1FD" stroke="#7E63C9" strokeWidth="2.5" />
            <rect x="85" y="43" width="12" height="22" rx="6" fill="#EAE1FD" stroke="#7E63C9" strokeWidth="2.5" />
          </g>
        );
      case 'pastel-bow':
        return (
          <g aria-hidden="true">
            <ellipse cx="44" cy="18" rx="10" ry="6.5" transform="rotate(-15 44 18)" fill="#FFA8C5" stroke="#D15E85" strokeWidth="2" />
            <ellipse cx="66" cy="18" rx="10" ry="6.5" transform="rotate(15 66 18)" fill="#FFA8C5" stroke="#D15E85" strokeWidth="2" />
            <circle cx="55" cy="19" r="4.5" fill="#FFD8E6" stroke="#D15E85" strokeWidth="2" />
          </g>
        );
      case 'wizard-hat':
        return (
          <g aria-hidden="true">
            <ellipse cx="55" cy="23" rx="28" ry="6" fill="#6F54B8" stroke="#45327A" strokeWidth="2" />
            <polygon points="36,22 57,2 74,22" fill="#8B6FD9" stroke="#45327A" strokeWidth="2" strokeLinejoin="round" />
            <path d="M55 11 L56.5 14 L59.5 15 L56.5 16 L55 19 L53.5 16 L50.5 15 L53.5 14 Z" fill="#FFF0B3" />
          </g>
        );
      case 'flower-clip':
        return (
          <g aria-hidden="true" transform="translate(76, 26)">
            <circle cx="0" cy="-6" r="5" fill="#FFFDF9" stroke="#E5B85C" strokeWidth="1.4" />
            <circle cx="6" cy="-1" r="5" fill="#FFFDF9" stroke="#E5B85C" strokeWidth="1.4" />
            <circle cx="4" cy="5" r="5" fill="#FFFDF9" stroke="#E5B85C" strokeWidth="1.4" />
            <circle cx="-4" cy="5" r="5" fill="#FFFDF9" stroke="#E5B85C" strokeWidth="1.4" />
            <circle cx="-6" cy="-1" r="5" fill="#FFFDF9" stroke="#E5B85C" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="4.2" fill="#FFD166" />
          </g>
        );
      case 'detective-cap':
        return (
          <g aria-hidden="true">
            <path d="M31 24 C34 10, 76 10, 79 24 Z" fill="#D9C3A3" stroke="#8A6B42" strokeWidth="2.2" />
            <ellipse cx="55" cy="24" rx="28" ry="4.5" fill="#C4A87F" stroke="#8A6B42" strokeWidth="2" />
            <circle cx="55" cy="13" r="3" fill="#8A6B42" />
          </g>
        );
      case 'rainbow-halo':
        return (
          <g aria-hidden="true">
            <path d="M31 20 Q55 0 79 20" fill="none" stroke="#FF9EBA" strokeWidth="4" strokeLinecap="round" />
            <path d="M34 22 Q55 5 76 22" fill="none" stroke="#FFE082" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M37 24 Q55 10 73 24" fill="none" stroke="#8AD9B8" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'sparkle-scarf':
        return (
          <g aria-hidden="true">
            <rect x="27" y="74" width="56" height="11" rx="5.5" fill="#FF9EBA" stroke="#C9597D" strokeWidth="2" />
            <rect x="65" y="81" width="12" height="16" rx="4" fill="#FF9EBA" stroke="#C9597D" strokeWidth="2" />
            <line x1="36" y1="75" x2="36" y2="84" stroke="#FFF0B3" strokeWidth="3" />
            <line x1="48" y1="75" x2="48" y2="84" stroke="#C7E8FF" strokeWidth="3" />
            <line x1="60" y1="75" x2="60" y2="84" stroke="#B8F0D8" strokeWidth="3" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderShape = () => {
    switch (squishy.id) {
      case 'nice-cube':
      case 'swirl-cube':
        return (
          <g>
            <rect x="18" y="20" width="74" height="72" rx="20" fill={palette.shade} />
            <rect x="18" y="16" width="74" height="70" rx="20" fill={palette.body} />
            {squishy.id === 'swirl-cube' && !locked && (
              <path
                d="M 28 32 Q 55 18 76 42 Q 84 62 56 76 Q 34 78 30 56"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.48"
              />
            )}
            <ellipse cx="38" cy="29" rx="14" ry="6" fill={palette.highlight} opacity="0.75" />
          </g>
        );

      case 'dream-drop':
        return (
          <g>
            <path
              d="M55 12 C72 34, 88 50, 88 68 C88 86, 73 96, 55 96 C37 96, 22 86, 22 68 C22 50, 38 34, 55 12 Z"
              fill={palette.shade}
            />
            <path
              d="M55 10 C71 31, 86 46, 86 64 C86 81, 72 91, 55 91 C38 91, 24 81, 24 64 C24 46, 39 31, 55 10 Z"
              fill={palette.body}
            />
            <ellipse cx="43" cy="40" rx="6" ry="12" transform="rotate(20 43 40)" fill={palette.highlight} opacity="0.7" />
            {!locked && (
              <path d="M72 36 L74 41 L79 43 L74 45 L72 50 L70 45 L65 43 L70 41 Z" fill="#FFF7C2" />
            )}
          </g>
        );

      case 'jelly-dohnut':
        return (
          <g>
            <circle cx="55" cy="58" r="37" fill={palette.shade} />
            <circle cx="55" cy="54" r="37" fill={palette.body} />
            <path
              d="M 21 48 Q 32 58 43 49 Q 55 58 67 49 Q 79 58 89 48 C 85 27, 71 17, 55 17 C 39 17, 25 27, 21 48 Z"
              fill={palette.highlight}
              opacity="0.78"
            />
            <circle cx="55" cy="54" r="11" fill="#FDF8F0" stroke={palette.shade} strokeWidth="2.5" />
            {!locked && (
              <g>
                <rect x="33" y="28" width="7" height="3.2" rx="1.6" transform="rotate(-25 33 28)" fill="#8FDCC4" />
                <rect x="64" y="26" width="7" height="3.2" rx="1.6" transform="rotate(25 64 26)" fill="#B69DF2" />
                <rect x="49" y="23" width="7" height="3.2" rx="1.6" transform="rotate(10 49 23)" fill="#FFE082" />
                <rect x="74" y="38" width="7" height="3.2" rx="1.6" transform="rotate(-35 74 38)" fill="#88C8F5" />
              </g>
            )}
          </g>
        );

      case 'nice-cream-cone':
        return (
          <g>
            <polygon points="33,56 77,56 55,98" fill="#F2C894" stroke="#DBA86E" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="55" cy="48" r="24" fill={palette.shade} />
            <circle cx="55" cy="44" r="24" fill={palette.body} />
            <circle cx="55" cy="24" r="16" fill={palette.highlight} />
            <circle cx="55" cy="11" r="5" fill="#FF9EBA" />
          </g>
        );

      case 'groovy-glob':
      case 'rainbow-glob':
        return (
          <g>
            <path
              d="M24 62 C20 38, 36 20, 56 20 C76 20, 91 38, 87 62 C84 82, 74 92, 55 92 C36 92, 27 82, 24 62 Z"
              fill={palette.shade}
            />
            <path
              d="M24 58 C20 34, 36 17, 56 17 C76 17, 91 34, 87 58 C84 78, 74 88, 55 88 C36 88, 27 78, 24 58 Z"
              fill={palette.body}
            />
            {squishy.id === 'rainbow-glob' && !locked && (
              <g opacity="0.5">
                <path d="M31 44 Q55 32 79 44" stroke="#FFD6A5" strokeWidth="6" fill="none" strokeLinecap="round" />
                <path d="M29 56 Q55 44 81 56" stroke="#B8F0D8" strokeWidth="6" fill="none" strokeLinecap="round" />
                <path d="M31 68 Q55 56 79 68" stroke="#C7E8FF" strokeWidth="6" fill="none" strokeLinecap="round" />
              </g>
            )}
            <ellipse cx="40" cy="30" rx="11" ry="5" transform="rotate(-20 40 30)" fill={palette.highlight} opacity="0.8" />
          </g>
        );

      case 'sparkle-heart':
        return (
          <g>
            <path
              d="M55 91 C55 91, 18 68, 18 42 C18 26, 30 16, 43 16 C50 16, 55 21, 55 26 C55 21, 60 16, 67 16 C80 16, 92 26, 92 42 C92 68, 55 91, 55 91 Z"
              fill={palette.shade}
            />
            <path
              d="M55 87 C55 87, 19 65, 19 40 C19 25, 31 15, 43 15 C50 15, 55 20, 55 25 C55 20, 60 15, 67 15 C79 15, 91 25, 91 40 C91 65, 55 87, 55 87 Z"
              fill={palette.body}
            />
            <ellipse cx="35" cy="30" rx="8" ry="4" transform="rotate(-30 35 30)" fill={palette.highlight} opacity="0.8" />
          </g>
        );

      case 'groovy-shroom':
        return (
          <g>
            <rect x="40" y="54" width="30" height="38" rx="12" fill="#FFF1DB" stroke={palette.shade} strokeWidth="2.5" />
            <path
              d="M17 56 C17 28, 34 15, 55 15 C76 15, 93 28, 93 56 C93 62, 84 64, 55 64 C26 64, 17 62, 17 56 Z"
              fill={palette.shade}
            />
            <path
              d="M17 52 C17 25, 34 13, 55 13 C76 13, 93 25, 93 52 C93 58, 84 60, 55 60 C26 60, 17 58, 17 52 Z"
              fill={palette.body}
            />
            <circle cx="36" cy="34" r="6.5" fill={palette.highlight} opacity="0.88" />
            <circle cx="69" cy="30" r="5.5" fill={palette.highlight} opacity="0.88" />
            <circle cx="54" cy="24" r="4.5" fill={palette.highlight} opacity="0.88" />
          </g>
        );

      case 'mello-mallo':
        return (
          <g>
            <rect x="22" y="22" width="66" height="70" rx="26" fill={palette.shade} />
            <rect x="22" y="18" width="66" height="68" rx="26" fill={palette.body} />
            <ellipse cx="42" cy="30" rx="13" ry="5" fill={palette.highlight} opacity="0.85" />
          </g>
        );

      case 'snowball-crunch':
        return (
          <g>
            <circle cx="55" cy="57" r="36" fill={palette.shade} />
            <circle cx="55" cy="53" r="36" fill={palette.body} />
            {!locked && (
              <g opacity="0.65" fill="#FFFFFF">
                <circle cx="34" cy="40" r="3.5" />
                <circle cx="74" cy="39" r="3.2" />
                <circle cx="42" cy="76" r="3" />
                <circle cx="69" cy="73" r="3.5" />
                <circle cx="55" cy="27" r="3" />
              </g>
            )}
            <ellipse cx="41" cy="32" rx="10" ry="5" transform="rotate(-25 41 32)" fill={palette.highlight} opacity="0.8" />
          </g>
        );

      case 'cool-cat':
        return (
          <g>
            <polygon points="24,42 30,16 48,32" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="86,42 80,16 62,32" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="55" cy="60" rx="35" ry="32" fill={palette.shade} />
            <ellipse cx="55" cy="56" rx="35" ry="32" fill={palette.body} />
            <ellipse cx="42" cy="38" rx="10" ry="4.5" transform="rotate(-15 42 38)" fill={palette.highlight} opacity="0.75" />
          </g>
        );

      default:
        return <circle cx="55" cy="55" r="36" fill={palette.body} />;
    }
  };

  return (
    <svg
      viewBox="0 0 110 110"
      className={className}
      aria-hidden="true"
    >
      {/* Soft ground shadow */}
      <ellipse cx="55" cy="99" rx="28" ry="6" fill="#2D2A3E" opacity="0.08" />
      {renderBackAccessory()}
      {renderShape()}
      {squishy.id === 'jelly-dohnut' && !locked ? (
        <g transform="translate(0, 14)">{face}</g>
      ) : (
        face
      )}
      {renderFinishOverlay()}
      {renderFrontAccessory()}
      {lockedMark}
    </svg>
  );
};
