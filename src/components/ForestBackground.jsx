import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';

export function Cloud({ className = '', style }) {
  return (
    <svg viewBox="0 0 220 100" className={className} style={style} aria-hidden="true">
      <g fill="#fff">
        <ellipse cx="60" cy="68" rx="48" ry="28" />
        <ellipse cx="110" cy="50" rx="52" ry="40" />
        <ellipse cx="160" cy="66" rx="44" ry="30" />
        <rect x="30" y="64" width="160" height="30" rx="15" />
      </g>
      <ellipse cx="110" cy="92" rx="80" ry="6" fill="#CDEBFA" opacity="0.6" />
    </svg>
  );
}

export function Tree({ variant = 0, className = '', style, sway = true, delay = 0 }) {
  const greens = [
    ['#58CC02', '#46A302', '#7BE02A'],
    ['#3FB950', '#2E9440', '#6BD47A'],
    ['#89D82E', '#6BB51F', '#A8EB5A'],
  ][variant % 3];
  return (
    <motion.svg
      viewBox="0 0 120 180"
      className={className}
      style={{ ...style, originX: 0.5, originY: 1 }}
      animate={sway ? { rotate: [-1.6, 1.6, -1.6] } : undefined}
      transition={{ duration: 4 + variant, repeat: Infinity, ease: 'easeInOut', delay }}
      aria-hidden="true"
    >
      <rect x="52" y="110" width="16" height="66" rx="6" fill="#A0652E" />
      <rect x="55" y="112" width="5" height="60" rx="2" fill="#C27D3D" />
      {variant % 2 === 0 ? (
        <g>
          <circle cx="60" cy="70" r="46" fill={greens[1]} />
          <circle cx="40" cy="80" r="30" fill={greens[0]} />
          <circle cx="80" cy="78" r="32" fill={greens[0]} />
          <circle cx="60" cy="52" r="34" fill={greens[0]} />
          <circle cx="48" cy="44" r="12" fill={greens[2]} opacity="0.8" />
          <circle cx="86" cy="64" r="4" fill="#FF4B4B" />
          <circle cx="36" cy="88" r="4" fill="#FF4B4B" />
          <circle cx="66" cy="94" r="4" fill="#FF4B4B" />
        </g>
      ) : (
        <g>
          <path d="M60 6 L104 74 H16 Z" fill={greens[0]} />
          <path d="M60 36 L112 116 H8 Z" fill={greens[1]} />
          <path d="M60 36 L100 98 H60 Z" fill={greens[0]} opacity="0.5" />
          <path d="M60 14 L74 36 H60 Z" fill={greens[2]} opacity="0.8" />
        </g>
      )}
    </motion.svg>
  );
}

export function Flower({ color = '#FF4B4B', className = '', style }) {
  return (
    <svg viewBox="0 0 30 40" className={className} style={style} aria-hidden="true">
      <path d="M15 40 V20" stroke="#46A302" strokeWidth="3" />
      <ellipse cx="10" cy="30" rx="5" ry="2.5" fill="#58CC02" transform="rotate(-30 10 30)" />
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="15" cy="9" rx="5" ry="7" fill={color} transform={`rotate(${r} 15 15)`} />
      ))}
      <circle cx="15" cy="15" r="4.5" fill="#FFC800" />
    </svg>
  );
}

function Sparkles({ count = 14 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37 + 11) % 100,
        top: 10 + ((i * 53) % 70),
        size: 6 + (i % 4) * 3,
        dur: 4 + (i % 5),
        delay: (i % 7) * 0.7,
      })),
    [count]
  );
  return (
    <div className="absolute inset-0 pointer-events-none">
      {items.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            background: i % 3 === 0 ? '#FFE680' : '#FFFFFF',
            boxShadow: '0 0 10px 2px rgba(255,255,255,0.8)',
          }}
          animate={{ y: [0, -30, 0], opacity: [0, 0.9, 0], scale: [0.6, 1, 0.6] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

// الخلفية العامة: سماء ونهار وغيوم تنساب وأشجار تتمايل
function ForestBackground({ showGround = true }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#BDEBFF 0%,#EBF9FF 45%,#D7F5C8 100%)' }} />

      {/* الشمس */}
      <div className="absolute top-[4%] left-[6%] w-28 h-28 md:w-36 md:h-36">
        <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x="47" y="0" width="6" height="16" rx="3" fill="#FFD84D" opacity="0.7" transform={`rotate(${i * 30} 50 50)`} />
          ))}
        </motion.svg>
        <div className="absolute inset-[22%] rounded-full" style={{ background: 'radial-gradient(circle at 35% 35%,#FFF3A8,#FFC800)', boxShadow: '0 0 40px 12px rgba(255,214,64,0.45)' }} />
      </div>

      {/* الغيوم */}
      {[
        { top: '6%', w: 170, dur: 70, delay: -10, op: 0.95 },
        { top: '16%', w: 120, dur: 90, delay: -50, op: 0.8 },
        { top: '3%', w: 220, dur: 110, delay: -80, op: 0.9 },
        { top: '24%', w: 140, dur: 80, delay: -25, op: 0.7 },
      ].map((c, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ top: c.top, width: c.w, opacity: c.op }}
          initial={{ left: '-25%' }}
          animate={{ left: ['-25%', '110%'] }}
          transition={{ duration: c.dur, repeat: Infinity, ease: 'linear', delay: c.delay }}
        >
          <Cloud className="w-full" />
        </motion.div>
      ))}

      {showGround && (
        <>
          {/* التلال */}
          <svg className="absolute bottom-0 left-0 w-full h-[38%]" viewBox="0 0 1440 400" preserveAspectRatio="none">
            <path d="M0 180 Q240 90 480 160 T960 140 T1440 120 V400 H0 Z" fill="#B6EB8F" />
            <path d="M0 260 Q300 180 620 240 T1200 220 T1440 230 V400 H0 Z" fill="#8FDB5A" />
            <path d="M0 330 Q360 280 720 320 T1440 310 V400 H0 Z" fill="#72CC3A" />
          </svg>
          {/* الأشجار */}
          <Tree variant={0} className="absolute bottom-[6%] left-[1%] w-[9vw] min-w-[70px] max-w-[140px]" />
          <Tree variant={1} className="absolute bottom-[9%] left-[9%] w-[7vw] min-w-[55px] max-w-[110px]" delay={0.5} />
          <Tree variant={2} className="absolute bottom-[5%] right-[2%] w-[10vw] min-w-[70px] max-w-[150px]" delay={1} />
          <Tree variant={1} className="absolute bottom-[10%] right-[11%] w-[6vw] min-w-[50px] max-w-[100px]" delay={1.4} />
          <Flower className="absolute bottom-[3%] left-[18%] w-6" color="#FF4B4B" />
          <Flower className="absolute bottom-[2%] left-[24%] w-5" color="#CE82FF" />
          <Flower className="absolute bottom-[3%] right-[20%] w-6" color="#1CB0F6" />
          <Flower className="absolute bottom-[2%] right-[26%] w-5" color="#FF9600" />
        </>
      )}

      <Sparkles />
    </div>
  );
}

export default memo(ForestBackground);
