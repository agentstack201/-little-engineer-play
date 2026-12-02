import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const OUT = '#4A3728';

// رسم أرنوب المهندس (SVG خالص)
export function BunnySVG({ mood = 'idle', blink = false, className = '' }) {
  const happy = mood === 'cheer' || mood === 'hop';
  return (
    <svg viewBox="0 0 200 250" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="bn-fur" cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDE6DD" />
        </radialGradient>
        <linearGradient id="bn-hat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE14D" />
          <stop offset="100%" stopColor="#FFC800" />
        </linearGradient>
        <linearGradient id="bn-vest" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFA726" />
          <stop offset="100%" stopColor="#FF9600" />
        </linearGradient>
      </defs>

      {/* ظل */}
      <ellipse cx="100" cy="243" rx="52" ry="7" fill="#000" opacity="0.12" />

      {/* الأذنان */}
      <g>
        <motion.g
          style={{ originX: 0.5, originY: 0.92 }}
          animate={happy ? { rotate: [-4, -14, -4] } : { rotate: [-6, -2, -6] }}
          transition={{ duration: happy ? 0.5 : 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="74" cy="34" rx="15" ry="40" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" transform="rotate(-12 74 34)" />
          <ellipse cx="74" cy="38" rx="7" ry="27" fill="#FFB3C7" transform="rotate(-12 74 38)" />
        </motion.g>
        <motion.g
          style={{ originX: 0.5, originY: 0.92 }}
          animate={happy ? { rotate: [4, 14, 4] } : { rotate: [6, 10, 6] }}
          transition={{ duration: happy ? 0.5 : 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="126" cy="34" rx="15" ry="40" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" transform="rotate(12 126 34)" />
          <ellipse cx="126" cy="38" rx="7" ry="27" fill="#FFB3C7" transform="rotate(12 126 38)" />
        </motion.g>
      </g>

      {/* القدمان */}
      <ellipse cx="78" cy="232" rx="22" ry="11" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" />
      <ellipse cx="122" cy="232" rx="22" ry="11" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" />

      {/* الجسم + سترة السلامة */}
      <ellipse cx="100" cy="195" rx="46" ry="42" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" />
      <path d="M62 178 Q100 160 138 178 L134 218 Q100 232 66 218 Z" fill="url(#bn-vest)" stroke={OUT} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M64 196 Q100 186 136 196" stroke="#FFF59D" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="206" rx="16" ry="18" fill="#FFF8EE" opacity="0.9" />

      {/* الذراع مع المفتاح */}
      <motion.g
        style={{ originX: 0.15, originY: 0.9 }}
        animate={happy ? { rotate: [0, -35, 0] } : { rotate: [0, -6, 0] }}
        transition={{ duration: happy ? 0.45 : 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <g transform="rotate(-30 160 170)">
          <rect x="150" y="128" width="11" height="44" rx="5" fill="#9AA5B1" stroke={OUT} strokeWidth="3" />
          <path d="M146 122 a12 12 0 1 1 20 0 l-4 6 h-12 z" fill="#B8C2CC" stroke={OUT} strokeWidth="3" strokeLinejoin="round" />
          <rect x="152" y="112" width="7" height="10" rx="2" fill="#EDF2F7" />
        </g>
        <ellipse cx="148" cy="180" rx="15" ry="13" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" />
      </motion.g>
      <ellipse cx="54" cy="190" rx="14" ry="12" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" />

      {/* الرأس */}
      <circle cx="100" cy="118" r="56" fill="url(#bn-fur)" stroke={OUT} strokeWidth="4" />

      {/* الخدود */}
      <ellipse cx="66" cy="134" rx="11" ry="7" fill="#FF9EB5" opacity="0.7" />
      <ellipse cx="134" cy="134" rx="11" ry="7" fill="#FF9EB5" opacity="0.7" />

      {/* العيون */}
      {happy ? (
        <g stroke={OUT} strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M70 120 Q80 108 90 120" />
          <path d="M110 120 Q120 108 130 120" />
        </g>
      ) : (
        <g>
          <motion.g animate={{ scaleY: blink ? 0.1 : 1 }} transition={{ duration: 0.08 }} style={{ originY: '120px' }}>
            <ellipse cx="80" cy="120" rx="8.5" ry="11" fill={OUT} />
            <ellipse cx="120" cy="120" rx="8.5" ry="11" fill={OUT} />
            <circle cx="83" cy="115" r="3.5" fill="#fff" />
            <circle cx="123" cy="115" r="3.5" fill="#fff" />
          </motion.g>
          {mood === 'think' && (
            <g stroke={OUT} strokeWidth="3.5" strokeLinecap="round">
              <path d="M70 102 L88 98" />
              <path d="M112 98 L130 104" />
            </g>
          )}
        </g>
      )}

      {/* الأنف والفم */}
      <path d="M94 133 Q100 128 106 133 Q100 140 94 133 Z" fill="#FF7A9A" stroke={OUT} strokeWidth="2" />
      {happy ? (
        <path d="M86 141 Q100 160 114 141 Z" fill="#E2546F" stroke={OUT} strokeWidth="3.5" strokeLinejoin="round" />
      ) : (
        <path d="M90 143 Q95 148 100 142 Q105 148 110 143" fill="none" stroke={OUT} strokeWidth="3.5" strokeLinecap="round" />
      )}
      <rect x="95" y="142" width="10" height="8" rx="2" fill="#fff" stroke={OUT} strokeWidth="1.5" opacity={happy ? 0 : 1} />

      {/* خوذة البناء الصفراء */}
      <path d="M48 98 Q50 52 100 50 Q150 52 152 98 Z" fill="url(#bn-hat)" stroke={OUT} strokeWidth="4" strokeLinejoin="round" />
      <path d="M92 52 Q100 49 108 52 L108 96 L92 96 Z" fill="#FFE97A" stroke={OUT} strokeWidth="2.5" />
      <rect x="38" y="92" width="124" height="14" rx="7" fill="#FFC800" stroke={OUT} strokeWidth="4" />
      <path d="M62 70 Q66 60 76 56" stroke="#FFF8C4" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="128" cy="78" r="7" fill="#FF9600" stroke={OUT} strokeWidth="2" />
    </svg>
  );
}

// الشخصية المتحركة مع فقاعة الكلام
export default function Mascot({ mood = 'idle', speech = null, size = 140, bubbleSide = 'top', className = '', speechKey }) {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    let t1;
    let t2;
    const loop = () => {
      t1 = setTimeout(() => {
        setBlink(true);
        t2 = setTimeout(() => {
          setBlink(false);
          loop();
        }, 130);
      }, 1800 + Math.random() * 2600);
    };
    loop();
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const bodyAnim =
    mood === 'cheer'
      ? { y: [0, -34, 0, -22, 0], scaleY: [1, 1.08, 0.9, 1.05, 1], scaleX: [1, 0.94, 1.08, 0.97, 1] }
      : mood === 'think'
        ? { rotate: [0, -5, 0, -5, 0], y: 0 }
        : { scaleY: [1, 1.035, 1], scaleX: [1, 0.985, 1], y: [0, -2, 0] };
  const bodyTrans =
    mood === 'cheer'
      ? { duration: 0.9, ease: 'easeOut' }
      : { duration: mood === 'think' ? 1.6 : 2.2, repeat: Infinity, ease: 'easeInOut' };

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size * 1.25 }}>
      <div
        className={`absolute z-20 ${
          bubbleSide === 'top'
            ? 'bottom-full mb-1 left-1/2 -translate-x-1/2'
            : bubbleSide === 'left'
              ? 'left-[-4px] top-[4%] -translate-x-full'
              : 'right-[-4px] top-[4%] translate-x-full'
        }`}
        style={{ width: 'max-content', maxWidth: Math.max(170, size * 2.1) }}
      >
        <AnimatePresence mode="wait">
          {speech && (
            <motion.div
              key={speechKey ?? speech}
              initial={{ opacity: 0, scale: 0.6, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: 6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              style={{ originX: bubbleSide === 'left' ? 1 : bubbleSide === 'right' ? 0 : 0.5, originY: 1 }}
              className="relative card border-b-4 px-3 py-2 font-display font-extrabold text-ink text-center leading-snug shadow-sm"
            >
              <span style={{ fontSize: Math.max(14, Math.min(20, size / 7)) }}>{speech}</span>
              {bubbleSide === 'top' && (
                <span className="absolute left-1/2 -bottom-[9px] -translate-x-1/2 w-4 h-4 rotate-45 bg-white border-r-2 border-b-2 border-slate-200" />
              )}
              {bubbleSide === 'left' && (
                <span className="absolute -right-[9px] top-5 w-4 h-4 rotate-45 bg-white border-r-2 border-t-2 border-slate-200" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <motion.div
        key={mood}
        className="w-full h-full"
        style={{ originY: 1 }}
        animate={bodyAnim}
        transition={bodyTrans}
      >
        <BunnySVG mood={mood} blink={blink} className="w-full h-full drop-shadow-[0_6px_0_rgba(0,0,0,0.06)]" />
      </motion.div>
    </div>
  );
}
