import { forwardRef, useId, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { SHAPES } from '../data/levels';

// ---------------------------------------------------------------------
// مسارات الأشكال داخل صندوق w × h
// ---------------------------------------------------------------------
export function shapePath(shape, w, h) {
  switch (shape) {
    case 'square':
    case 'rectangle': {
      const r = Math.min(w, h) * 0.16;
      return `M${r},0 H${w - r} Q${w},0 ${w},${r} V${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} V${r} Q0,0 ${r},0 Z`;
    }
    case 'semicircle':
      return `M0,${h} A${w / 2},${h} 0 0 1 ${w},${h} Z`;
    case 'triangle':
      return `M${w / 2},0 L${w},${h} L0,${h} Z`;
    case 'trapezoid':
      return `M${w * 0.22},0 L${w * 0.78},0 L${w},${h} L0,${h} Z`;
    case 'circle':
      return `M0,${h / 2} A${w / 2},${h / 2} 0 1 0 ${w},${h / 2} A${w / 2},${h / 2} 0 1 0 0,${h / 2} Z`;
    default:
      return `M0,0 H${w} V${h} H0 Z`;
  }
}

const WOOD = { color: '#C98A4B', lip: '#8B5A2B', light: '#E0A867' };

// ---------------------------------------------------------------------
// شكل داخل <svg> — أنماط: solid | wood | ghost | outline | silhouette
// ---------------------------------------------------------------------
export function ShapeShape({ shape, w, h, x = 0, y = 0, variant = 'solid', glow = false }) {
  const uid = useId().replace(/:/g, '');
  const meta = SHAPES[shape] || SHAPES.square;
  const d = shapePath(shape, w, h);
  const sw = Math.max(3, Math.min(w, h) * 0.06);

  if (variant === 'ghost' || variant === 'outline' || variant === 'silhouette') {
    const stroke = variant === 'silhouette' ? '#8B5A2B' : meta.lip;
    const fill = variant === 'ghost' ? meta.color : variant === 'outline' ? meta.color : '#F3E2CC';
    const fo = variant === 'ghost' ? 0.38 : variant === 'outline' ? 0.12 : 0.65;
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d={d} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeDasharray={`${sw * 2.6} ${sw * 1.8}`} strokeLinejoin="round" strokeLinecap="round" />
        {variant === 'silhouette' && (
          <path d={d} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth={sw * 0.5} transform={`translate(${sw * 0.6} ${sw * 0.6})`} />
        )}
        {glow && (
          <path d={d} fill="#FFC800" fillOpacity="0.35" stroke="#FFC800" strokeWidth={sw * 1.8} strokeLinejoin="round" />
        )}
      </g>
    );
  }

  const c = variant === 'wood' ? WOOD : { color: meta.color, lip: meta.lip, light: '#ffffff' };
  const isRect = shape === 'square' || shape === 'rectangle';
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`clip-${uid}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={c.color} />
      <g clipPath={`url(#clip-${uid})`}>
        {/* إضاءة علوية */}
        <rect x={-w} y={-h} width={w * 3} height={h + Math.min(h * 0.28, 18)} fill="#fff" opacity="0.28" />
        {/* ظل سفلي (حافة ثلاثية الأبعاد) */}
        <rect x={0} y={h - Math.max(5, h * 0.16)} width={w} height={h} fill={c.lip} opacity="0.85" />
        {/* عروق الخشب */}
        {Array.from({ length: Math.max(2, Math.round(h / 22)) }).map((_, i) => {
          const yy = ((i + 1) * h) / (Math.round(h / 22) + 2);
          return (
            <path
              key={i}
              d={`M0 ${yy} Q ${w * 0.25} ${yy - 4} ${w * 0.5} ${yy} T ${w} ${yy}`}
              stroke={c.lip}
              strokeOpacity={variant === 'wood' ? 0.35 : 0.18}
              strokeWidth={Math.max(1.5, sw * 0.4)}
              fill="none"
            />
          );
        })}
      </g>
      <path d={d} fill="none" stroke={variant === 'wood' ? '#6B4422' : c.lip} strokeWidth={sw} strokeLinejoin="round" />
      {/* مسامير */}
      {isRect && w > 40 && h > 30 && (
        <g fill={variant === 'wood' ? '#6B4422' : '#fff'} opacity={variant === 'wood' ? 0.7 : 0.85}>
          <circle cx={Math.min(w, h) * 0.2} cy={Math.min(h * 0.3, 16)} r={Math.max(2.5, sw * 0.55)} />
          <circle cx={w - Math.min(w, h) * 0.2} cy={Math.min(h * 0.3, 16)} r={Math.max(2.5, sw * 0.55)} />
        </g>
      )}
      {glow && <path d={d} fill="none" stroke="#FFE066" strokeWidth={sw * 1.6} strokeOpacity="0.9" />}
    </g>
  );
}

// شكل مستقل (خارج المسرح)
export function ShapeIcon({ shape, size = 40, variant = 'solid', className = '' }) {
  const box = pieceBox(shape, size, size);
  return (
    <svg width={size} height={size} viewBox={`-6 -6 ${size + 12} ${size + 12}`} className={className} aria-hidden="true">
      <ShapeShape shape={shape} w={box.w} h={box.h} x={(size - box.w) / 2} y={(size - box.h) / 2} variant={variant} />
    </svg>
  );
}

// أبعاد الشكل داخل صندوق العرض (يحافظ على شكل مميز لكل قطعة)
export function pieceBox(shape, maxW, maxH) {
  const ratio = { square: 1, rectangle: 2.6, semicircle: 2, triangle: 1.15, trapezoid: 1.6, circle: 1 }[shape] || 1;
  let w = maxW;
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  return { w, h };
}

// ---------------------------------------------------------------------
// قطعة الصينية القابلة للسحب أو النقر
// ---------------------------------------------------------------------
const TrayPiece = forwardRef(function TrayPiece(
  { piece, size = 84, selected = false, hinted = false, disabled = false, onTap, onDragStart, onDragMove, onDrop },
  ref
) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const st = useRef({ active: false, moved: false, sx: 0, sy: 0, id: null });
  const box = pieceBox(piece.shape, size * 0.92, size * 0.78);

  const reset = (wrong) => {
    animate(x, 0, { type: 'spring', stiffness: 260, damping: 18 });
    animate(y, 0, { type: 'spring', stiffness: 260, damping: 18 });
    if (wrong) animate(rotate, [0, -14, 11, -7, 4, 0], { duration: 0.6 });
  };

  const onPointerDown = (e) => {
    if (disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    st.current = { active: true, moved: false, sx: e.clientX, sy: e.clientY, id: e.pointerId };
  };
  const onPointerMove = (e) => {
    const s = st.current;
    if (!s.active || s.id !== e.pointerId) return;
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    if (!s.moved && Math.hypot(dx, dy) > 8) {
      s.moved = true;
      setDragging(true);
      onDragStart?.(piece);
    }
    if (s.moved) {
      x.set(dx);
      y.set(dy);
      onDragMove?.(piece, e.clientX, e.clientY);
    }
  };
  const finish = (e, cancelled = false) => {
    const s = st.current;
    if (!s.active || s.id !== e.pointerId) return;
    s.active = false;
    if (s.moved) {
      setDragging(false);
      const result = cancelled ? 'none' : onDrop?.(piece, e.clientX, e.clientY);
      if (result !== 'snap') reset(result === 'wrong');
    } else if (!cancelled) {
      onTap?.(piece);
    }
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={`قطعة ${SHAPES[piece.shape]?.name}`}
      data-shape={piece.shape}
      data-piece={piece.id}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e)}
      onPointerCancel={(e) => finish(e, true)}
      style={{ x, y, rotate, width: size, height: size, touchAction: 'none', zIndex: dragging ? 60 : selected ? 20 : 1 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: dragging ? 1.18 : selected ? 1.1 : hinted ? [1, 1.12, 1] : 1,
        opacity: 1,
      }}
      exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
      transition={hinted && !dragging && !selected ? { scale: { duration: 0.9, repeat: Infinity } } : { type: 'spring', stiffness: 420, damping: 20 }}
      whileHover={!dragging && !disabled ? { scale: selected ? 1.12 : 1.06 } : undefined}
      className={`relative shrink-0 rounded-2xl flex items-center justify-center cursor-grab active:cursor-grabbing outline-none ${
        dragging ? 'drop-shadow-[0_14px_14px_rgba(0,0,0,0.25)]' : ''
      }`}
    >
      <span
        className={`absolute inset-0 rounded-2xl border-2 border-b-[5px] transition-colors ${
          selected
            ? 'bg-sun/25 border-sun-lip'
            : hinted
              ? 'bg-sun/20 border-sun'
              : 'bg-white border-slate-200'
        } ${dragging ? 'opacity-0' : ''}`}
      />
      {hinted && !dragging && (
        <motion.span
          className="absolute -inset-1 rounded-[20px] border-4 border-sun"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        />
      )}
      <svg
        width={box.w + 10}
        height={box.h + 10}
        viewBox={`-5 -5 ${box.w + 10} ${box.h + 10}`}
        className="relative pointer-events-none"
        style={{ overflow: 'visible' }}
      >
        <ShapeShape shape={piece.shape} w={box.w} h={box.h} variant="solid" />
      </svg>
    </motion.button>
  );
});

export default TrayPiece;
