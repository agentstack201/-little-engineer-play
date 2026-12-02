import { useMemo } from 'react';
import { motion } from 'framer-motion';

const COLORS = ['#58CC02', '#1CB0F6', '#FFC800', '#FF9600', '#FF4B4B', '#CE82FF'];

// قصاصات احتفالية تنفجر من المنتصف ثم تتساقط
export default function Confetti({ count = 70, originY = 45 }) {
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = Math.random() * Math.PI * 2;
        const v = 20 + Math.random() * 35;
        return {
          id: i,
          color: COLORS[i % COLORS.length],
          dx: Math.cos(a) * v,
          dy: Math.sin(a) * v * 0.7 - 18,
          rot: Math.random() * 720 - 360,
          w: 8 + Math.random() * 8,
          h: 10 + Math.random() * 12,
          round: i % 4 === 0,
          dur: 1.8 + Math.random() * 1.2,
        };
      }),
    [count]
  );
  return (
    <div className="fixed inset-0 pointer-events-none z-[70] overflow-hidden" aria-hidden="true">
      {parts.map((p) => (
        <motion.span
          key={p.id}
          className="absolute block"
          style={{
            left: '50%',
            top: `${originY}%`,
            width: p.w,
            height: p.round ? p.w : p.h,
            background: p.color,
            borderRadius: p.round ? '50%' : 3,
          }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.4 }}
          animate={{
            x: [`0vw`, `${p.dx}vw`, `${p.dx * 1.15}vw`],
            y: [`0vh`, `${p.dy}vh`, `${p.dy + 70}vh`],
            rotate: p.rot,
            opacity: [1, 1, 0],
            scale: [0.4, 1, 1],
          }}
          transition={{ duration: p.dur, ease: [0.15, 0.6, 0.4, 1], times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
