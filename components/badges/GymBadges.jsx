import Svg, { Circle, Polygon, Rect, Path, Ellipse, G, Defs, RadialGradient, Stop, LinearGradient } from 'react-native-svg';

// BOULDER BADGE — grey octagon with rock texture
export function BoulderBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="boulder" cx="40%" cy="35%" r="60%">
          <Stop offset="0%" stopColor="#d1d5db" />
          <Stop offset="100%" stopColor="#6b7280" />
        </RadialGradient>
      </Defs>
      <Polygon points="20,5 40,5 55,20 55,40 40,55 20,55 5,40 5,20"
        fill="url(#boulder)" stroke={earned ? "#9ca3af" : "#4b5563"} strokeWidth="2" />
      <Circle cx="30" cy="30" r="10" fill={earned ? "#9ca3af" : "#374151"} opacity="0.6" />
      <Circle cx="22" cy="22" r="5" fill={earned ? "#d1d5db" : "#4b5563"} opacity="0.7" />
    </Svg>
  );
}

// CASCADE BADGE — blue teardrop water badge
export function CascadeBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="cascade" cx="40%" cy="30%" r="70%">
          <Stop offset="0%" stopColor="#93c5fd" />
          <Stop offset="100%" stopColor="#1d4ed8" />
        </RadialGradient>
      </Defs>
      <Path d="M30 5 C30 5 8 25 8 38 C8 50 18 56 30 56 C42 56 52 50 52 38 C52 25 30 5 30 5Z"
        fill="url(#cascade)" stroke={earned ? "#60a5fa" : "#1e40af"} strokeWidth="2" />
      <Ellipse cx="22" cy="32" rx="5" ry="8" fill="white" opacity="0.3" transform="rotate(-20, 22, 32)" />
    </Svg>
  );
}

// THUNDER BADGE — yellow lightning bolt
export function ThunderBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <LinearGradient id="thunder" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde68a" />
          <Stop offset="100%" stopColor="#d97706" />
        </LinearGradient>
      </Defs>
      <Path d="M35 4 L18 32 L27 32 L22 56 L42 24 L33 24 Z"
        fill="url(#thunder)" stroke={earned ? "#fbbf24" : "#92400e"} strokeWidth="1.5" />
    </Svg>
  );
}

// RAINBOW BADGE — colorful star/flower shape
export function RainbowBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="rainbow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#f9a8d4" />
          <Stop offset="50%" stopColor="#c084fc" />
          <Stop offset="100%" stopColor="#818cf8" />
        </RadialGradient>
      </Defs>
      <Path d="M30 5 L34 22 L50 18 L38 30 L50 42 L34 38 L30 55 L26 38 L10 42 L22 30 L10 18 L26 22 Z"
        fill="url(#rainbow)" stroke={earned ? "#e879f9" : "#6b21a8"} strokeWidth="1.5" />
      <Circle cx="30" cy="30" r="7" fill="white" opacity="0.4" />
    </Svg>
  );
}

// SOUL BADGE — pink heart shape
export function SoulBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="soul" cx="40%" cy="35%" r="65%">
          <Stop offset="0%" stopColor="#fda4af" />
          <Stop offset="100%" stopColor="#e11d48" />
        </RadialGradient>
      </Defs>
      <Path d="M30 50 C30 50 8 35 8 22 C8 13 15 7 22 9 C26 10 30 14 30 14 C30 14 34 10 38 9 C45 7 52 13 52 22 C52 35 30 50 30 50Z"
        fill="url(#soul)" stroke={earned ? "#fb7185" : "#9f1239"} strokeWidth="2" />
      <Ellipse cx="22" cy="20" rx="4" ry="6" fill="white" opacity="0.3" transform="rotate(-30, 22, 20)" />
    </Svg>
  );
}

// MARSH BADGE — purple hexagon
export function MarshBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="marsh" cx="40%" cy="35%" r="65%">
          <Stop offset="0%" stopColor="#d8b4fe" />
          <Stop offset="100%" stopColor="#7e22ce" />
        </RadialGradient>
      </Defs>
      <Polygon points="30,5 52,17 52,43 30,55 8,43 8,17"
        fill="url(#marsh)" stroke={earned ? "#a855f7" : "#581c87"} strokeWidth="2" />
      <Circle cx="30" cy="30" r="10" fill="white" opacity="0.15" />
      <Circle cx="30" cy="30" r="5" fill={earned ? "#d8b4fe" : "#6b21a8"} opacity="0.6" />
    </Svg>
  );
}

// VOLCANO BADGE — red/orange fire badge
export function VolcanoBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="volcano" cx="50%" cy="60%" r="70%">
          <Stop offset="0%" stopColor="#fcd34d" />
          <Stop offset="50%" stopColor="#f97316" />
          <Stop offset="100%" stopColor="#991b1b" />
        </RadialGradient>
      </Defs>
      <Polygon points="30,5 56,50 4,50"
        fill="url(#volcano)" stroke={earned ? "#f97316" : "#7f1d1d"} strokeWidth="2" />
      <Polygon points="30,18 44,42 16,42"
        fill={earned ? "#fcd34d" : "#92400e"} opacity="0.5" />
    </Svg>
  );
}

// EARTH BADGE — brown/gold diamond
export function EarthBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <LinearGradient id="earth" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fde68a" />
          <Stop offset="50%" stopColor="#d97706" />
          <Stop offset="100%" stopColor="#78350f" />
        </LinearGradient>
      </Defs>
      <Polygon points="30,4 56,30 30,56 4,30"
        fill="url(#earth)" stroke={earned ? "#fbbf24" : "#78350f"} strokeWidth="2" />
      <Polygon points="30,16 44,30 30,44 16,30"
        fill={earned ? "#fef3c7" : "#92400e"} opacity="0.4" />
    </Svg>
  );
}

// ZEPHYR BADGE — silver wing/bird shape (Johto)
export function ZephyrBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <LinearGradient id="zephyr" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#e2e8f0" />
          <Stop offset="100%" stopColor="#94a3b8" />
        </LinearGradient>
      </Defs>
      <Path d="M30 8 C20 8 6 20 6 30 C6 40 14 48 30 52 C46 48 54 40 54 30 C54 20 40 8 30 8Z"
        fill="url(#zephyr)" stroke={earned ? "#cbd5e1" : "#475569"} strokeWidth="2" />
      <Path d="M15 30 C20 20 40 20 45 30 C40 40 20 40 15 30Z"
        fill="white" opacity="0.4" />
    </Svg>
  );
}

// STREAK BADGE — flame shape for streaks
export function StreakBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="streak" cx="50%" cy="60%" r="70%">
          <Stop offset="0%" stopColor="#fef08a" />
          <Stop offset="40%" stopColor="#fb923c" />
          <Stop offset="100%" stopColor="#dc2626" />
        </RadialGradient>
      </Defs>
      <Path d="M30 4 C30 4 42 16 42 26 C42 20 38 18 38 18 C38 18 46 28 46 38 C46 48 38 56 30 56 C22 56 14 48 14 38 C14 28 22 18 22 18 C22 18 18 22 18 26 C18 16 30 4 30 4Z"
        fill="url(#streak)" stroke={earned ? "#fb923c" : "#7f1d1d"} strokeWidth="1.5" />
    </Svg>
  );
}

// LEGEND BADGE — gold star for legendary unlocks
export function LegendBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="legend" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#fef9c3" />
          <Stop offset="50%" stopColor="#fbbf24" />
          <Stop offset="100%" stopColor="#d97706" />
        </RadialGradient>
      </Defs>
      <Path d="M30 4 L35 22 L54 22 L39 33 L45 52 L30 41 L15 52 L21 33 L6 22 L25 22 Z"
        fill="url(#legend)" stroke={earned ? "#fbbf24" : "#78350f"} strokeWidth="1.5" />
      <Circle cx="30" cy="28" r="7" fill="white" opacity="0.3" />
    </Svg>
  );
}

// MIND BADGE — teal/mint psychic badge
export function MindBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="mind" cx="50%" cy="40%" r="60%">
          <Stop offset="0%" stopColor="#99f6e4" />
          <Stop offset="100%" stopColor="#0d9488" />
        </RadialGradient>
      </Defs>
      <Circle cx="30" cy="30" r="25" fill="url(#mind)" stroke={earned ? "#2dd4bf" : "#134e4a"} strokeWidth="2" />
      <Circle cx="30" cy="30" r="15" fill="none" stroke="white" strokeWidth="1.5" opacity="0.4" />
      <Circle cx="30" cy="30" r="6" fill="white" opacity="0.5" />
      <Circle cx="20" cy="20" r="3" fill="white" opacity="0.3" />
      <Circle cx="40" cy="20" r="3" fill="white" opacity="0.3" />
    </Svg>
  );
}

// JOURNAL BADGE — open book shape
export function JournalBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <LinearGradient id="journal" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#bfdbfe" />
          <Stop offset="100%" stopColor="#1d4ed8" />
        </LinearGradient>
      </Defs>
      <Rect x="6" y="10" width="48" height="40" rx="4" fill="url(#journal)" stroke={earned ? "#60a5fa" : "#1e3a8a"} strokeWidth="2" />
      <Rect x="28" y="10" width="2" height="40" fill="white" opacity="0.4" />
      <Rect x="12" y="20" width="12" height="2" rx="1" fill="white" opacity="0.6" />
      <Rect x="12" y="26" width="12" height="2" rx="1" fill="white" opacity="0.6" />
      <Rect x="12" y="32" width="8" height="2" rx="1" fill="white" opacity="0.6" />
      <Rect x="36" y="20" width="12" height="2" rx="1" fill="white" opacity="0.6" />
      <Rect x="36" y="26" width="12" height="2" rx="1" fill="white" opacity="0.6" />
    </Svg>
  );
}

// IRON WILL BADGE — shield shape for 30 day streak
export function IronWillBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <LinearGradient id="ironwill" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#e2e8f0" />
          <Stop offset="50%" stopColor="#94a3b8" />
          <Stop offset="100%" stopColor="#334155" />
        </LinearGradient>
      </Defs>
      <Path d="M30 4 L54 14 L54 32 C54 44 43 54 30 58 C17 54 6 44 6 32 L6 14 Z"
        fill="url(#ironwill)" stroke={earned ? "#94a3b8" : "#1e293b"} strokeWidth="2" />
      <Path d="M30 14 L44 20 L44 32 C44 40 37 46 30 48 C23 46 16 40 16 32 L16 20 Z"
        fill="white" opacity="0.15" />
      <Path d="M20 30 L27 37 L40 22" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
    </Svg>
  );
}

// CENTURION BADGE — 100 goals badge, roman numeral style
export function CenturionBadge({ size = 60, earned = false }) {
  const opacity = earned ? 1 : 0.25;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" opacity={opacity}>
      <Defs>
        <RadialGradient id="centurion" cx="50%" cy="40%" r="60%">
          <Stop offset="0%" stopColor="#fef9c3" />
          <Stop offset="100%" stopColor="#ca8a04" />
        </RadialGradient>
      </Defs>
      <Circle cx="30" cy="30" r="26" fill="url(#centurion)" stroke={earned ? "#fbbf24" : "#713f12"} strokeWidth="2.5" />
      <Circle cx="30" cy="30" r="20" fill="none" stroke={earned ? "#fde68a" : "#92400e"} strokeWidth="1" opacity="0.6" />
      <Rect x="18" y="22" width="3" height="16" rx="1" fill={earned ? "#92400e" : "#451a03"} />
      <Rect x="24" y="22" width="3" height="16" rx="1" fill={earned ? "#92400e" : "#451a03"} />
      <Rect x="30" y="22" width="3" height="7" rx="1" fill={earned ? "#92400e" : "#451a03"} />
      <Circle cx="31" cy="33" r="5" fill="none" stroke={earned ? "#92400e" : "#451a03"} strokeWidth="2.5" />
      <Rect x="39" y="22" width="3" height="16" rx="1" fill={earned ? "#92400e" : "#451a03"} />
    </Svg>
  );
}
