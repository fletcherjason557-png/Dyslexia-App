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

  const renderChibiFace = (eyeY = 55, mouthType: 'happy' | 'smirk' | 'wink' | 'goofy' = 'happy') => {
    if (locked) return null;
    return (
      <g>
        {mouthType === 'goofy' ? (
          <>
            {/* Goofy wide Derpy Tiger eyes */}
            <circle cx="42" cy={eyeY} r="6.5" fill="#FFFDF9" stroke={palette.accent} strokeWidth="2" />
            <circle cx="68" cy={eyeY} r="6.5" fill="#FFFDF9" stroke={palette.accent} strokeWidth="2" />
            <circle cx="43.5" cy={eyeY - 1} r="2.8" fill={palette.accent} />
            <circle cx="66.5" cy={eyeY + 1} r="2.8" fill={palette.accent} />
            <ellipse cx="55" cy={eyeY + 6} rx="5" ry="3.2" fill="#FF9EBA" />
            <path
              d={`M 45 ${eyeY + 12} Q 55 ${eyeY + 20} 65 ${eyeY + 12}`}
              fill="#FFFDF9"
              stroke={palette.accent}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="44" cy={eyeY} r="3.8" fill={palette.accent} />
            <circle cx="42.8" cy={eyeY - 1.3} r="1.3" fill="#FFFFFF" />
            {mouthType === 'wink' ? (
              <path
                d={`M 62 ${eyeY} Q 66 ${eyeY - 4} 70 ${eyeY}`}
                fill="none"
                stroke={palette.accent}
                strokeWidth="3"
                strokeLinecap="round"
              />
            ) : (
              <>
                <circle cx="66" cy={eyeY} r="3.8" fill={palette.accent} />
                <circle cx="64.8" cy={eyeY - 1.3} r="1.3" fill="#FFFFFF" />
              </>
            )}
            <ellipse cx="37" cy={eyeY + 6} rx="4.2" ry="2.4" fill="#FF9EBA" opacity="0.58" />
            <ellipse cx="73" cy={eyeY + 6} rx="4.2" ry="2.4" fill="#FF9EBA" opacity="0.58" />
            {mouthType === 'smirk' ? (
              <path
                d={`M 50 ${eyeY + 7} Q 56 ${eyeY + 10} 62 ${eyeY + 5}`}
                fill="none"
                stroke={palette.accent}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            ) : (
              <path
                d={`M 49 ${eyeY + 6} Q 55 ${eyeY + 12} 61 ${eyeY + 6}`}
                fill="none"
                stroke={palette.accent}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
          </>
        )}
      </g>
    );
  };

  const renderFinishOverlay = () => {
    if (locked || finish === 'classic') return null;
    if (finish === 'shimmer') {
      return (
        <g aria-hidden="true">
          <path d="M23 30 L25 34 L29 36 L25 38 L23 42 L21 38 L17 36 L21 34 Z" fill="#FFF7C2" />
          <path d="M85 38 L86.5 41 L89.5 42.5 L86.5 44 L85 47 L83.5 44 L80.5 42.5 L83.5 41 Z" fill="#FFFFFF" />
          <circle cx="80" cy="74" r="2.2" fill="#FFF7C2" opacity="0.9" />
        </g>
      );
    }
    return (
      <g aria-hidden="true">
        <path d="M21 26 L23.5 31 L28.5 33.5 L23.5 36 L21 41 L18.5 36 L13.5 33.5 L18.5 31 Z" fill="#FFD966" />
        <path d="M87 28 L89 32 L93 34 L89 36 L87 40 L85 36 L81 34 L85 32 Z" fill="#FFE082" />
        <path d="M82 72 L84 76 L88 78 L84 80 L82 84 L80 80 L76 78 L80 76 Z" fill="#FFF7C2" />
        <circle cx="27" cy="78" r="2.6" fill="#A8F0DC" />
        <circle cx="55" cy="14" r="2.4" fill="#FFD966" />
      </g>
    );
  };

  const renderBackAccessory = () => {
    if (locked || accessoryId !== 'fairy-wings') return null;
    return (
      <g aria-hidden="true" opacity="0.92">
        <ellipse cx="16" cy="54" rx="13" ry="18" transform="rotate(-22 16 54)" fill="#FFF0B3" stroke="#E5B85C" strokeWidth="2" />
        <ellipse cx="94" cy="54" rx="13" ry="18" transform="rotate(22 94 54)" fill="#FFF0B3" stroke="#E5B85C" strokeWidth="2" />
        <ellipse cx="19" cy="70" rx="9" ry="11" transform="rotate(18 19 70)" fill="#EAE1FD" stroke="#B59DF0" strokeWidth="1.8" />
        <ellipse cx="91" cy="70" rx="9" ry="11" transform="rotate(-18 91 70)" fill="#EAE1FD" stroke="#B59DF0" strokeWidth="1.8" />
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
              points="37,22 42,7 50,15 55,5 60,15 68,7 73,22"
              fill="#FFD966"
              stroke="#C9961A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="55" cy="16" r="2.5" fill="#FF8FB1" />
            <circle cx="44" cy="17" r="2" fill="#86C7F7" />
            <circle cx="66" cy="17" r="2" fill="#8AD9B8" />
          </g>
        );
      case 'cool-sunnies':
        return (
          <g aria-hidden="true">
            <rect x="31" y="48" width="21" height="13" rx="6" fill="#3D2B6E" stroke="#FFFDF9" strokeWidth="2" />
            <rect x="58" y="48" width="21" height="13" rx="6" fill="#3D2B6E" stroke="#FFFDF9" strokeWidth="2" />
            <line x1="52" y1="54" x2="58" y2="54" stroke="#FFFDF9" strokeWidth="2.5" />
            <line x1="35" y1="52" x2="41" y2="52" stroke="#A8F0DC" strokeWidth="2" strokeLinecap="round" />
            <line x1="62" y1="52" x2="68" y2="52" stroke="#A8F0DC" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'cosy-headphones':
        return (
          <g aria-hidden="true">
            <path d="M21 50 C21 14, 89 14, 89 50" fill="none" stroke="#9B82E3" strokeWidth="5.5" strokeLinecap="round" />
            <rect x="13" y="44" width="12" height="21" rx="6" fill="#EAE1FD" stroke="#7E63C9" strokeWidth="2.2" />
            <rect x="85" y="44" width="12" height="21" rx="6" fill="#EAE1FD" stroke="#7E63C9" strokeWidth="2.2" />
            <path d="M87 62 Q82 70 67 68" fill="none" stroke="#45327A" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="66" cy="68" r="2.6" fill="#FF8FB1" />
          </g>
        );
      case 'pastel-bow':
        return (
          <g aria-hidden="true">
            <ellipse cx="44" cy="17" rx="10" ry="6.5" transform="rotate(-15 44 17)" fill="#FFA8C5" stroke="#D15E85" strokeWidth="2" />
            <ellipse cx="66" cy="17" rx="10" ry="6.5" transform="rotate(15 66 17)" fill="#FFA8C5" stroke="#D15E85" strokeWidth="2" />
            <circle cx="55" cy="18" r="4.5" fill="#FFD8E6" stroke="#D15E85" strokeWidth="2" />
          </g>
        );
      case 'wizard-hat':
        return (
          <g aria-hidden="true">
            <ellipse cx="55" cy="22" rx="28" ry="6" fill="#5D44A8" stroke="#392670" strokeWidth="2" />
            <polygon points="36,21 57,2 74,21" fill="#8B6FD9" stroke="#392670" strokeWidth="2" strokeLinejoin="round" />
            <path d="M55 10 L56.5 13 L59.5 14 L56.5 15 L55 18 L53.5 15 L50.5 14 L53.5 13 Z" fill="#FFF0B3" />
          </g>
        );
      case 'flower-clip':
        return (
          <g aria-hidden="true" transform="translate(76, 26)">
            <circle cx="0" cy="-6" r="5" fill="#FFD8E6" stroke="#E57399" strokeWidth="1.4" />
            <circle cx="6" cy="-1" r="5" fill="#FFD8E6" stroke="#E57399" strokeWidth="1.4" />
            <circle cx="4" cy="5" r="5" fill="#FFD8E6" stroke="#E57399" strokeWidth="1.4" />
            <circle cx="-4" cy="5" r="5" fill="#FFD8E6" stroke="#E57399" strokeWidth="1.4" />
            <circle cx="-6" cy="-1" r="5" fill="#FFD8E6" stroke="#E57399" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="3.8" fill="#FFD166" />
          </g>
        );
      case 'detective-cap':
        return (
          <g aria-hidden="true">
            <path d="M31 23 C34 9, 76 9, 79 23 Z" fill="#A8F0DC" stroke="#1B5946" strokeWidth="2.2" />
            <ellipse cx="55" cy="23" rx="28" ry="4.5" fill="#5ECBA9" stroke="#1B5946" strokeWidth="2" />
            <path d="M55 13 L56.5 16 L59.5 17 L56.5 18 L55 21 L53.5 18 L50.5 17 L53.5 16 Z" fill="#FFFDF9" />
          </g>
        );
      case 'rainbow-halo':
        return (
          <g aria-hidden="true">
            <path d="M31 18 Q55 -2 79 18" fill="none" stroke="#FFD966" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M34 20 Q55 3 76 20" fill="none" stroke="#FF9EBA" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M37 22 Q55 8 73 22" fill="none" stroke="#8AD9B8" strokeWidth="3" strokeLinecap="round" />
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

  const renderCharacter = () => {
    const skin = locked ? '#EAE4DA' : '#FFE8D8';
    const skinShade = locked ? '#D6CEC2' : '#F6D3BE';

    switch (squishy.id) {
      /* ZOEY — Iconic double space buns, bangs, starry jacket & cheerful wink! */
      case 'zoey':
        return (
          <g>
            {/* Stage jacket shoulders */}
            <path d="M27 92 C29 74, 81 74, 83 92 Z" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            <path d="M44 76 L55 88 L66 76" fill="none" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" />
            {/* Signature double space buns */}
            <circle cx="28" cy="27" r="12" fill={locked ? '#D6CEC2' : '#2E2B42'} />
            <circle cx="82" cy="27" r="12" fill={locked ? '#D6CEC2' : '#2E2B42'} />
            {/* Pastel hair ties */}
            {!locked && (
              <>
                <circle cx="33" cy="34" r="4" fill={palette.shade} />
                <circle cx="77" cy="34" r="4" fill={palette.shade} />
              </>
            )}
            {/* Head */}
            <circle cx="55" cy="52" r="27" fill={skinShade} />
            <circle cx="55" cy="50" r="26" fill={skin} />
            {/* Dark bangs */}
            <path
              d="M29 48 C29 26, 81 26, 81 48 C74 39, 66 37, 55 41 C44 37, 36 39, 29 48 Z"
              fill={locked ? '#D6CEC2' : '#2E2B42'}
            />
            {renderChibiFace(54, 'wink')}
          </g>
        );

      /* DERPY TIGER — Fluffy blue spirit tiger with goofy eyes & tiny stripes */
      case 'derpy-tiger':
        return (
          <g>
            {/* Round ears */}
            <circle cx="29" cy="29" r="11" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            <circle cx="81" cy="29" r="11" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            <circle cx="29" cy="29" r="5" fill={palette.highlight} />
            <circle cx="81" cy="29" r="5" fill={palette.highlight} />
            {/* Fluffy body/head */}
            <ellipse cx="55" cy="59" rx="35" ry="32" fill={palette.shade} />
            <ellipse cx="55" cy="55" rx="35" ry="32" fill={palette.body} />
            {/* Cute tiger stripes */}
            {!locked && (
              <g stroke={palette.accent} strokeWidth="3.2" strokeLinecap="round" opacity="0.65">
                <line x1="55" y1="26" x2="55" y2="35" />
                <line x1="47" y1="28" x2="49" y2="35" />
                <line x1="63" y1="28" x2="61" y2="35" />
                <line x1="25" y1="54" x2="32" y2="55" />
                <line x1="85" y1="54" x2="78" y2="55" />
              </g>
            )}
            {renderChibiFace(53, 'goofy')}
          </g>
        );

      /* RUMI — Long braided violet hair + golden stage collar */
      case 'rumi':
        return (
          <g>
            {/* Long signature violet braid behind */}
            <path
              d="M68 58 C84 68, 86 84, 78 96"
              fill="none"
              stroke={locked ? '#D6CEC2' : '#7E57C2'}
              strokeWidth="12"
              strokeLinecap="round"
            />
            {!locked && <circle cx="78" cy="94" r="4" fill="#FFD966" />}
            {/* Stage jacket */}
            <path d="M27 92 C29 74, 81 74, 83 92 Z" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            {/* Head */}
            <circle cx="55" cy="52" r="27" fill={skinShade} />
            <circle cx="55" cy="50" r="26" fill={skin} />
            {/* Violet hair & swept fringe */}
            <path
              d="M28 50 C27 23, 83 23, 82 50 C73 39, 60 36, 48 40 C39 42, 33 45, 28 50 Z"
              fill={locked ? '#D6CEC2' : '#7E57C2'}
            />
            {renderChibiFace(54, 'happy')}
          </g>
        );

      /* MIRA — Rose-magenta sleek hair & cool smile */
      case 'mira':
        return (
          <g>
            {/* Sleek side hair */}
            <rect x="26" y="38" width="12" height="44" rx="6" fill={locked ? '#D6CEC2' : '#D95B8A'} />
            <rect x="72" y="38" width="12" height="44" rx="6" fill={locked ? '#D6CEC2' : '#D95B8A'} />
            {/* Stage outfit */}
            <path d="M29 92 C31 74, 79 74, 81 92 Z" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            {/* Head */}
            <circle cx="55" cy="52" r="26" fill={skinShade} />
            <circle cx="55" cy="50" r="25" fill={skin} />
            {/* Magenta crown & bangs */}
            <path
              d="M29 48 C29 24, 81 24, 81 48 C72 37, 63 36, 55 39 C47 36, 38 37, 29 48 Z"
              fill={locked ? '#D6CEC2' : '#D95B8A'}
            />
            {renderChibiFace(54, 'smirk')}
          </g>
        );

      /* SUSSIE MAGPIE — Cheeky spirit bird in a tiny traditional gat hat! */
      case 'sussie-magpie':
        return (
          <g>
            {/* Round magpie body */}
            <ellipse cx="55" cy="64" rx="31" ry="28" fill={palette.shade} />
            <ellipse cx="55" cy="60" rx="30" ry="27" fill={palette.body} />
            {/* White belly patch */}
            <ellipse cx="55" cy="72" rx="18" ry="13" fill={palette.highlight} />
            {/* Little wings */}
            <ellipse cx="25" cy="63" rx="8" ry="14" transform="rotate(15 25 63)" fill={palette.shade} />
            <ellipse cx="85" cy="63" rx="8" ry="14" transform="rotate(-15 85 63)" fill={palette.shade} />
            {/* Tiny traditional Korean gat hat */}
            <ellipse cx="55" cy="31" rx="22" ry="4.5" fill={locked ? '#B5AEC4' : '#2D2A3E'} />
            <rect x="46" y="19" width="18" height="12" rx="3" fill={locked ? '#B5AEC4' : '#3E3A54'} />
            {/* Cute beak + cheerful eyes */}
            {!locked && (
              <>
                <circle cx="44" cy="52" r="3.8" fill={palette.accent} />
                <circle cx="66" cy="52" r="3.8" fill={palette.accent} />
                <circle cx="43" cy="50.8" r="1.3" fill="#FFFFFF" />
                <circle cx="65" cy="50.8" r="1.3" fill="#FFFFFF" />
                <polygon points="50,56 60,56 55,63" fill="#FFD166" stroke="#B88214" strokeWidth="1.5" strokeLinejoin="round" />
              </>
            )}
          </g>
        );

      /* BOBBY — Warm, cheerful manager with round glasses & big smile */
      case 'bobby':
        return (
          <g>
            <path d="M27 92 C29 74, 81 74, 83 92 Z" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            <circle cx="55" cy="52" r="27" fill={skinShade} />
            <circle cx="55" cy="50" r="26" fill={skin} />
            <path
              d="M29 46 C30 23, 80 23, 81 46 C72 36, 38 36, 29 46 Z"
              fill={locked ? '#D6CEC2' : '#4E3E3A'}
            />
            {renderChibiFace(54, 'happy')}
          </g>
        );

      /* CHIBI JINU — Cool indigo idol with swept bangs */
      case 'jinu':
        return (
          <g>
            <path d="M27 92 C29 74, 81 74, 83 92 Z" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            <circle cx="55" cy="52" r="26" fill={skinShade} />
            <circle cx="55" cy="50" r="25" fill={skin} />
            <path
              d="M28 49 C27 22, 83 22, 82 49 C74 37, 62 35, 52 42 C43 38, 34 42, 28 49 Z"
              fill={locked ? '#D6CEC2' : '#353C6B'}
            />
            {renderChibiFace(55, 'smirk')}
          </g>
        );

      /* HONMOON SPIRIT — Radiant golden starlight shield orb */
      case 'honmoon-spark':
        return (
          <g>
            <circle cx="55" cy="56" r="36" fill={palette.shade} opacity="0.35" />
            <circle cx="55" cy="55" r="30" fill={palette.body} stroke={palette.shade} strokeWidth="3" />
            <ellipse cx="43" cy="37" rx="9" ry="4.5" transform="rotate(-20 43 37)" fill={palette.highlight} opacity="0.85" />
            {renderChibiFace(54, 'happy')}
          </g>
        );

      /* CHIBI BABY — Mint hair + cosy hoodie collar */
      case 'baby-saja':
        return (
          <g>
            <path d="M27 92 C29 74, 81 74, 83 92 Z" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            <circle cx="55" cy="52" r="26" fill={skinShade} />
            <circle cx="55" cy="50" r="25" fill={skin} />
            <path
              d="M28 48 C29 22, 81 22, 82 48 C72 39, 64 38, 55 41 C46 38, 38 39, 28 48 Z"
              fill={locked ? '#D6CEC2' : '#6ED9B8'}
            />
            {renderChibiFace(55, 'happy')}
          </g>
        );

      /* CHIBI MYSTERY — Shaggy lavender bangs peeking playfully */
      case 'mystery-saja':
        return (
          <g>
            <path d="M27 92 C29 74, 81 74, 83 92 Z" fill={palette.body} stroke={palette.shade} strokeWidth="2.5" />
            <circle cx="55" cy="52" r="26" fill={skinShade} />
            <circle cx="55" cy="50" r="25" fill={skin} />
            <path
              d="M27 53 C27 22, 83 22, 83 53 C76 47, 68 50, 62 46 C55 51, 47 46, 40 50 C34 47, 30 50, 27 53 Z"
              fill={locked ? '#D6CEC2' : '#A98CE8'}
            />
            {!locked && (
              <>
                <ellipse cx="38" cy="61" rx="4" ry="2.2" fill="#FF9EBA" opacity="0.55" />
                <ellipse cx="72" cy="61" rx="4" ry="2.2" fill="#FF9EBA" opacity="0.55" />
                <path d="M49 62 Q 55 68 61 62" fill="none" stroke={palette.accent} strokeWidth="2.8" strokeLinecap="round" />
              </>
            )}
          </g>
        );

      /* HUNTR/X LIGHTSTICK — Smiling concert star baton */
      case 'star-lightstick':
        return (
          <g>
            {/* Handle */}
            <rect x="48" y="68" width="14" height="27" rx="6" fill="#EAE1FD" stroke="#9B82E3" strokeWidth="2.5" />
            {/* Starlight dome */}
            <circle cx="55" cy="46" r="28" fill={palette.shade} />
            <circle cx="55" cy="44" r="26" fill={palette.body} />
            <path
              d="M55 24 L59 34 L70 35 L61 42 L64 53 L55 47 L46 53 L49 42 L40 35 L51 34 Z"
              fill={palette.highlight}
              opacity="0.7"
            />
            {renderChibiFace(45, 'happy')}
          </g>
        );

      /* BACKSTAGE RAMYEON — Cute steaming noodle cup */
      case 'ramyeon-cup':
        return (
          <g>
            {/* Steam curls */}
            {!locked && (
              <g stroke="#B8AEC4" strokeWidth="2.5" fill="none" strokeLinecap="round">
                <path d="M42 25 Q39 18 44 13" />
                <path d="M55 23 Q52 16 57 11" />
                <path d="M68 25 Q65 18 70 13" />
              </g>
            )}
            <polygon
              points="26,38 84,38 76,90 34,90"
              fill={palette.body}
              stroke={palette.shade}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="23" y="32" width="64" height="9" rx="4.5" fill={palette.highlight} stroke={palette.shade} strokeWidth="2.5" />
            {renderChibiFace(60, 'happy')}
          </g>
        );

      default:
        return <circle cx="55" cy="55" r="34" fill={palette.body} />;
    }
  };

  return (
    <svg viewBox="0 0 110 110" className={className} aria-hidden="true">
      {/* Soft stage ground glow */}
      <ellipse cx="55" cy="99" rx="28" ry="6" fill="#2D2A3E" opacity="0.08" />
      {renderBackAccessory()}
      {renderCharacter()}
      {renderFinishOverlay()}
      {renderFrontAccessory()}
      {lockedMark}
    </svg>
  );
};
