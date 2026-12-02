import { ShapeIcon } from './ShapePiece';

// رسم الملصق / الوسام (SVG)
function Glyph({ icon }) {
  switch (icon) {
    case 'trophy':
      return (
        <g>
          <path d="M34 26 H66 V44 Q66 62 50 64 Q34 62 34 44 Z" fill="#FFC800" stroke="#B88A00" strokeWidth="3" />
          <path d="M34 32 H24 Q24 48 36 50 M66 32 H76 Q76 48 64 50" stroke="#B88A00" strokeWidth="4" fill="none" />
          <rect x="44" y="64" width="12" height="8" fill="#E5B400" />
          <rect x="36" y="72" width="28" height="7" rx="3" fill="#B88A00" />
          <path d="M42 36 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1 z" fill="#fff" transform="translate(5 -2)" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <rect x="45" y="58" width="10" height="20" rx="3" fill="#8B5A2B" />
          <path d="M50 18 L72 50 H28 Z" fill="#58CC02" />
          <path d="M50 32 L76 66 H24 Z" fill="#46A302" />
        </g>
      );
    case 'eye':
      return (
        <g>
          <path d="M20 50 Q50 20 80 50 Q50 80 20 50 Z" fill="#fff" stroke="#6B3FA0" strokeWidth="4" />
          <circle cx="50" cy="50" r="13" fill="#6B3FA0" />
          <circle cx="54" cy="45" r="4" fill="#fff" />
        </g>
      );
    case 'pattern':
      return (
        <g>
          <path d="M20 60 L30 42 L40 60 Z" fill="#58CC02" />
          <rect x="44" y="44" width="16" height="16" rx="3" fill="#1CB0F6" />
          <path d="M64 60 L74 42 L84 60 Z" fill="#58CC02" />
          <text x="50" y="36" textAnchor="middle" fontSize="16" fontWeight="800" fill="#B88A00">؟</text>
        </g>
      );
    case 'puzzle':
      return (
        <path
          d="M30 34 H44 Q42 24 50 24 Q58 24 56 34 H70 V48 Q80 46 80 54 Q80 62 70 60 V74 H30 V60 Q40 62 40 54 Q40 46 30 48 Z"
          fill="#FF9600"
          stroke="#CC7800"
          strokeWidth="3"
        />
      );
    case 'crown':
      return (
        <g>
          <path d="M24 66 L20 32 L38 48 L50 26 L62 48 L80 32 L76 66 Z" fill="#FFC800" stroke="#B88A00" strokeWidth="3" strokeLinejoin="round" />
          <rect x="24" y="66" width="52" height="9" rx="3" fill="#E5B400" />
          <circle cx="50" cy="56" r="5" fill="#FF4B4B" />
          <circle cx="35" cy="58" r="3.5" fill="#1CB0F6" />
          <circle cx="65" cy="58" r="3.5" fill="#58CC02" />
        </g>
      );
    default:
      return null;
  }
}

export default function StickerArt({ sticker, size = 96, locked = false }) {
  const shapeIcons = ['square', 'rectangle', 'semicircle', 'triangle', 'trapezoid'];
  const isShape = shapeIcons.includes(sticker.icon);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        {/* شريط */}
        {!locked && (
          <g>
            <path d="M30 70 L22 98 L34 92 L40 100 L46 74 Z" fill="#FF4B4B" />
            <path d="M70 70 L78 98 L66 92 L60 100 L54 74 Z" fill="#1CB0F6" />
          </g>
        )}
        {/* حافة مسننة */}
        <path
          d={Array.from({ length: 24 })
            .map((_, i) => {
              const a = (i / 24) * Math.PI * 2;
              const r = i % 2 ? 40 : 46;
              return `${i ? 'L' : 'M'}${50 + Math.cos(a) * r} ${48 + Math.sin(a) * r}`;
            })
            .join(' ') + 'Z'}
          fill={locked ? '#E2E8F0' : sticker.color}
        />
        <circle cx="50" cy="48" r="34" fill={locked ? '#F1F5F9' : '#fff'} />
        <circle cx="50" cy="48" r="34" fill="none" stroke={locked ? '#CBD5E1' : sticker.color} strokeWidth="3" strokeDasharray="4 4" />
        {!locked && !isShape && <g transform="translate(12.5 10.5) scale(0.75)"><Glyph icon={sticker.icon} /></g>}
        {locked && (
          <g fill="#94A3B8">
            <rect x="38" y="46" width="24" height="18" rx="4" />
            <path d="M42 46 V40 Q42 32 50 32 Q58 32 58 40 V46" fill="none" stroke="#94A3B8" strokeWidth="5" />
          </g>
        )}
      </svg>
      {!locked && isShape && (
        <div className="absolute inset-0 flex items-center justify-center" style={{ paddingBottom: size * 0.04 }}>
          <ShapeIcon shape={sticker.icon} size={size * 0.42} />
        </div>
      )}
    </div>
  );
}
