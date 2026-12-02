import { forwardRef, memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CARROTS, GROUND_Y, STAGE_H, STAGE_W } from '../data/levels';
import { ShapeShape } from './ShapePiece';
import Mascot from './Mascot';

const pct = (v, total) => `${(v / total) * 100}%`;

// مسار قفزات أرنوب من الضفة اليمنى إلى اليسرى (اتجاه القراءة العربي)
const HOPS = [1450, 1300, 1190, 1060, 930, 800, 670, 540, 410, 280, 150];
const BUNNY_W = 150;
const BUNNY_H = BUNNY_W * 1.25;

// ------------------------------------------------------------------
// المشهد الثابت: السماء والضفتان والنهر وبيت الشجرة
// ------------------------------------------------------------------
const Scenery = memo(function Scenery() {
  return (
    <>
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9EDFFF" />
          <stop offset="70%" stopColor="#DDF5FF" />
          <stop offset="100%" stopColor="#E9FBE0" />
        </linearGradient>
        <linearGradient id="st-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5BD0FF" />
          <stop offset="60%" stopColor="#1CB0F6" />
          <stop offset="100%" stopColor="#1188CC" />
        </linearGradient>
        <linearGradient id="st-dirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B9783E" />
          <stop offset="100%" stopColor="#8A5426" />
        </linearGradient>
        <radialGradient id="st-window" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#FFF6B0" />
          <stop offset="100%" stopColor="#FFC800" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width={STAGE_W} height={STAGE_H} fill="url(#st-sky)" />

      {/* جبال وأشجار بعيدة */}
      <path d="M0 360 L180 210 L330 330 L520 170 L720 320 L900 200 L1100 330 L1290 190 L1460 320 L1600 230 V520 H0 Z" fill="#BFE6D2" opacity="0.7" />
      <path d="M0 400 Q200 320 400 380 T800 360 T1200 370 T1600 350 V520 H0 Z" fill="#A6E08A" />
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 300 + i * 75;
        const h = 60 + ((i * 37) % 40);
        return (
          <g key={i} opacity="0.85">
            <rect x={x - 4} y={440 - 20} width="8" height="24" fill="#7B5230" />
            <path d={`M${x} ${440 - h - 20} L${x + 28} ${440 - 14} H${x - 28} Z`} fill={i % 2 ? '#4CB944' : '#3EA33A'} />
          </g>
        );
      })}

      {/* النهر */}
      <rect x="240" y="490" width="1120" height="410" fill="url(#st-river)" />
      {/* انعكاسات ضوئية متحركة */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.g
          key={i}
          initial={{ x: 0 }}
          animate={{ x: [0, -60, 0] }}
          transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
        >
          <path
            d={`M${330 + ((i * 173) % 900)} ${560 + i * 52} q20 -10 40 0 t40 0 t40 0`}
            stroke="#fff"
            strokeOpacity="0.55"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </motion.g>
      ))}
    </>
  );
});

// الضفتان أمام النهر (تُرسم فوق الماء)
const Banks = memo(function Banks() {
  return (
    <>
      {/* الضفة اليسرى */}
      <path d="M0 400 H280 Q296 400 292 430 L270 900 H0 Z" fill="url(#st-dirt)" />
      <path d="M0 386 H286 Q300 386 298 404 Q296 420 280 420 H0 Z" fill="#58CC02" />
      <path d="M0 386 H286 Q300 386 298 396 H0 Z" fill="#7BE02A" />
      {[480, 560, 660, 760, 850].map((y, i) => (
        <ellipse key={i} cx={60 + ((i * 71) % 180)} cy={y} rx="22" ry="10" fill="#7A4A20" opacity="0.5" />
      ))}
      {/* الضفة اليمنى */}
      <path d="M1600 400 H1320 Q1304 400 1308 430 L1330 900 H1600 Z" fill="url(#st-dirt)" />
      <path d="M1600 386 H1314 Q1300 386 1302 404 Q1304 420 1320 420 H1600 Z" fill="#58CC02" />
      <path d="M1600 386 H1314 Q1300 386 1302 396 H1600 Z" fill="#7BE02A" />
      {[470, 590, 690, 800].map((y, i) => (
        <ellipse key={i} cx={1380 + ((i * 83) % 180)} cy={y} rx="22" ry="10" fill="#7A4A20" opacity="0.5" />
      ))}

      {/* بيت الشجرة على الضفة اليسرى (الهدف) */}
      <g>
        <rect x="104" y="170" width="44" height="220" rx="12" fill="#A0652E" />
        <rect x="114" y="176" width="10" height="210" rx="4" fill="#C27D3D" />
        <circle cx="126" cy="130" r="90" fill="#46A302" />
        <circle cx="76" cy="150" r="56" fill="#58CC02" />
        <circle cx="180" cy="140" r="60" fill="#58CC02" />
        <circle cx="126" cy="92" r="58" fill="#6BD418" />
        <circle cx="100" cy="72" r="18" fill="#9BEA50" opacity="0.8" />
        <rect x="56" y="208" width="140" height="94" rx="10" fill="#E39A4E" stroke="#8B5A2B" strokeWidth="5" />
        <path d="M44 214 L126 160 L208 214 Z" fill="#FF4B4B" stroke="#B02A2A" strokeWidth="5" strokeLinejoin="round" />
        <rect x="76" y="226" width="40" height="34" rx="8" fill="url(#st-window)" stroke="#8B5A2B" strokeWidth="4" />
        <path d="M96 226 V260 M76 243 H116" stroke="#8B5A2B" strokeWidth="3" />
        <rect x="132" y="236" width="40" height="66" rx="18" fill="#8B5A2B" />
        <circle cx="162" cy="272" r="4" fill="#FFC800" />
        {/* سلّم */}
        <g stroke="#8B5A2B" strokeWidth="6" strokeLinecap="round">
          <path d="M150 302 L160 392 M182 302 L192 392" />
          <path d="M153 326 H185 M156 350 H188 M159 374 H191" />
        </g>
        {/* سلة الجزر */}
        <path d="M20 360 H96 L88 392 H28 Z" fill="#D9A066" stroke="#8B5A2B" strokeWidth="4" strokeLinejoin="round" />
        {[34, 54, 74].map((x) => (
          <g key={x}>
            <path d={`M${x} 362 L${x + 7} 330 L${x + 14} 362 Z`} fill="#FF9600" />
            <path d={`M${x + 7} 330 l-6 -12 M${x + 7} 330 l6 -12`} stroke="#58CC02" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* لافتة الانطلاق على الضفة اليمنى */}
      <g>
        <rect x="1546" y="300" width="10" height="92" fill="#8B5A2B" />
        <path d="M1500 296 H1580 V336 H1500 L1484 316 Z" fill="#FFC800" stroke="#8B5A2B" strokeWidth="4" strokeLinejoin="round" />
        <path d="M1528 316 H1560 M1528 316 l10 -9 M1528 316 l10 9" stroke="#8B5A2B" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* زهور وعشب */}
      {[30, 220, 1350, 1440, 1590].map((x, i) => (
        <g key={x} transform={`translate(${x} 380)`}>
          <circle r="7" cx="0" cy="0" fill={['#FF4B4B', '#CE82FF', '#1CB0F6', '#FF9600', '#FFC800'][i]} />
          <circle r="3" cx="0" cy="0" fill="#FFF3A8" />
        </g>
      ))}
    </>
  );
});

// ------------------------------------------------------------------
// جزيئات البريق عند التركيب
// ------------------------------------------------------------------
function Burst({ x, y }) {
  const colors = ['#FFC800', '#58CC02', '#1CB0F6', '#FF4B4B', '#CE82FF', '#FF9600'];
  return (
    <div className="absolute pointer-events-none" style={{ left: pct(x, STAGE_W), top: pct(y, STAGE_H) }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const r = 60 + (i % 3) * 25;
        return (
          <motion.span
            key={i}
            className="absolute block rounded-full"
            style={{ width: 10 + (i % 3) * 4, height: 10 + (i % 3) * 4, background: colors[i % colors.length], marginLeft: -6, marginTop: -6 }}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
            animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, scale: [0.4, 1.2, 0], opacity: [1, 1, 0] }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          />
        );
      })}
      <motion.span
        className="absolute block rounded-full border-[6px] border-sun"
        style={{ width: 40, height: 40, marginLeft: -20, marginTop: -20 }}
        initial={{ scale: 0.2, opacity: 1 }}
        animate={{ scale: 3.2, opacity: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  );
}

function Carrot() {
  return (
    <svg viewBox="0 0 60 80" className="w-full h-full drop-shadow-[0_0_10px_rgba(255,200,0,0.9)]">
      <path d="M30 78 L12 26 Q30 16 48 26 Z" fill="#FF9600" stroke="#CC7800" strokeWidth="3" strokeLinejoin="round" />
      <path d="M20 40 h10 M24 54 h8 M27 66 h6" stroke="#CC7800" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 22 Q22 4 14 8 M30 22 Q30 0 32 2 M30 22 Q40 4 48 8" stroke="#58CC02" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="34" r="3" fill="#fff" opacity="0.7" />
    </svg>
  );
}

// ------------------------------------------------------------------
// مسرح بناء الجسر
// ------------------------------------------------------------------
const BridgeCanvas = forwardRef(function BridgeCanvas(
  {
    level,
    width,
    filled,
    hover,
    hintSlotId,
    selectedShape,
    complete,
    crossing,
    bursts,
    bunnyMood,
    bunnySpeech,
    speechKey,
    onSlotTap,
    onHop,
    onCollect,
    onArrive,
  },
  ref
) {
  const [hop, setHop] = useState(0);
  const [collected, setCollected] = useState([]);
  const cbRef = useRef({ onHop, onCollect, onArrive });
  cbRef.current = { onHop, onCollect, onArrive };

  // تسلسل العبور: قفزة كل 380ms
  useEffect(() => {
    if (!crossing) return;
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      if (i >= HOPS.length) {
        clearInterval(t);
        setTimeout(() => cbRef.current.onArrive?.(), 350);
        return;
      }
      setHop(i);
      cbRef.current.onHop?.(i);
      const bx = HOPS[i];
      CARROTS.forEach((c, k) => {
        if (bx <= c.x + 40) {
          setCollected((prev) => {
            if (prev.includes(k)) return prev;
            cbRef.current.onCollect?.(k);
            return [...prev, k];
          });
        }
      });
    }, 380);
    return () => clearInterval(t);
  }, [crossing]);

  const hintMode = level.hintMode;
  const slotVariant = hintMode === 'color' ? 'ghost' : hintMode === 'outline' ? 'outline' : 'silhouette';
  const sorted = (arr) => [...arr].sort((a, b) => (a.layer || 0) - (b.layer || 0));
  const scale = width / STAGE_W;
  const bunnyX = HOPS[hop];

  return (
    <div
      ref={ref}
      className="relative rounded-3xl overflow-visible"
      style={{ width, height: width * (STAGE_H / STAGE_W) }}
    >
      <div className="absolute inset-0 rounded-[28px] overflow-hidden border-[3px] border-white/80 shadow-[0_8px_0_rgba(0,0,0,0.08)]">
        <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="bridge-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="10" result="b" />
              <feFlood floodColor="#FFD84D" />
              <feComposite in2="b" operator="in" />
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <Scenery />

          {/* الهيكل: القطع الثابتة + الفراغات + القطع المركّبة */}
          <g filter={complete ? 'url(#bridge-glow)' : undefined}>
            {sorted([...level.fixed, ...level.slots]).map((p) => {
              const isSlot = level.slots.some((s) => s.id === p.id);
              if (!isSlot) return <ShapeShape key={p.id} {...p} variant="wood" />;
              if (filled[p.id]) {
                return (
                  <motion.g
                    key={p.id}
                    initial={{ scale: 1.35, opacity: 0.4 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 12 }}
                  >
                    <ShapeShape {...p} variant="solid" />
                  </motion.g>
                );
              }
              const isHover = hover?.slotId === p.id;
              const isHint = hintSlotId === p.id;
              return (
                <motion.g
                  key={p.id}
                  animate={isHint ? { opacity: [0.55, 1, 0.55] } : { opacity: 1 }}
                  transition={isHint ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
                >
                  <ShapeShape {...p} variant={slotVariant} glow={(isHover && hover.match) || isHint} />
                  {isHover && !hover.match && (
                    <path
                      d={`M${p.x - 6} ${p.y - 6} h${p.w + 12} v${p.h + 12} h${-p.w - 12} Z`}
                      fill="#fff"
                      opacity="0.25"
                      rx="10"
                    />
                  )}
                </motion.g>
              );
            })}
          </g>

          {/* مياه أمامية شفافة لإظهار القواعد مغمورة */}
          <rect x="240" y="640" width="1120" height="260" fill="#1CB0F6" opacity="0.28" />
          <motion.path
            d="M240 640 q35 -14 70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0"
            stroke="#E6F7FF"
            strokeOpacity="0.8"
            strokeWidth="6"
            fill="none"
            animate={{ x: [0, -70] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
          />
          <Banks />
        </svg>

        {/* جزر ذهبي يطفو فوق الجسر */}
        {CARROTS.map((c, k) => (
          <AnimatePresence key={k}>
            {!collected.includes(k) && (
              <motion.div
                className="absolute pointer-events-none"
                style={{ left: pct(c.x - 30, STAGE_W), top: pct(c.y - 40, STAGE_H), width: pct(60, STAGE_W), height: pct(80, STAGE_H) }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: complete ? 1 : 0.35, scale: 1, y: [0, -10, 0] }}
                exit={{ opacity: 0, scale: 1.8, y: -60, transition: { duration: 0.4 } }}
                transition={{ y: { duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: k * 0.2 }, default: { duration: 0.3 } }}
              >
                <Carrot />
              </motion.div>
            )}
          </AnimatePresence>
        ))}

        {/* جزيئات البريق */}
        {bursts.map((b) => (
          <Burst key={b.id} x={b.x} y={b.y} />
        ))}

        {/* علامات الفراغات (للوصول والاختبار) — لا تلتقط اللمس */}
        {level.slots.map((s) =>
          filled[s.id] ? null : (
            <div
              key={s.id}
              aria-label="فراغ في الجسر"
              data-shape={s.shape}
              data-slot={s.id}
              className="absolute rounded-2xl pointer-events-none"
              style={{ left: pct(s.x, STAGE_W), top: pct(s.y, STAGE_H), width: pct(s.w, STAGE_W), height: pct(s.h, STAGE_H) }}
            >
              {selectedShape && (
                <motion.span
                  className="absolute -inset-1 rounded-2xl border-[3px] border-dashed border-white"
                  animate={{ opacity: [0.2, 0.9, 0.2] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              )}
            </div>
          )
        )}

        {/* طبقة لمس واحدة: تختار أقرب فراغ فارغ لنقطة اللمس (لا تتداخل المناطق على الشاشات الصغيرة) */}
        {!crossing && !complete && (
          <div
            className={`absolute inset-0 ${selectedShape ? 'cursor-pointer' : ''}`}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const k = STAGE_W / r.width;
              const px = (e.clientX - r.left) * k;
              const py = (e.clientY - r.top) * k;
              let best = null;
              let bestD = Infinity;
              for (const s of level.slots) {
                if (filled[s.id]) continue;
                const dx = Math.max(s.x - px, 0, px - (s.x + s.w));
                const dy = Math.max(s.y - py, 0, py - (s.y + s.h));
                const d = Math.hypot(dx, dy);
                if (d < bestD) {
                  bestD = d;
                  best = s;
                }
              }
              // نصف قطر سماحية يعادل ~40px على الشاشة كحد أدنى
              const tol = Math.max(50, 40 * k);
              onSlotTap?.(best && bestD <= tol ? best.id : null);
            }}
          />
        )}
      </div>

      {/* أرنوب المهندس */}
      <motion.div
        className="absolute z-30 pointer-events-none"
        style={{ width: pct(BUNNY_W, STAGE_W), top: pct(GROUND_Y - BUNNY_H + 6, STAGE_H) }}
        initial={false}
        animate={{ left: pct(bunnyX - BUNNY_W / 2, STAGE_W) }}
        transition={{ duration: 0.36, ease: 'easeInOut' }}
      >
        <motion.div
          key={hop}
          animate={crossing ? { y: [0, -BUNNY_H * 0.35 * scale, 0], scaleY: [0.9, 1.08, 0.92, 1] } : { y: 0 }}
          transition={{ duration: 0.36, ease: 'easeOut' }}
          style={{ originY: 1 }}
        >
          <Mascot
            mood={crossing ? 'hop' : bunnyMood}
            size={BUNNY_W * scale}
            speech={crossing ? null : bunnySpeech}
            speechKey={speechKey}
            bubbleSide="left"
          />
        </motion.div>
      </motion.div>
    </div>
  );
});

export default BridgeCanvas;
