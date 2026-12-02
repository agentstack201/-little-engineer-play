import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import sound from '../utils/soundEngine';
import voice from '../utils/voice';
import Mascot from './Mascot';
import { Tree } from './ForestBackground';

const SECONDS = 20;
const STEPS = [
  { icon: '🌳', text: 'انظر بعيداً إلى شيء بعيد' },
  { icon: '🙌', text: 'مدّ يديك عالياً نحو السماء' },
  { icon: '🖐️', text: 'افتح أصابعك وأغلقها' },
  { icon: '😌', text: 'رمّش بعينيك ببطء' },
];

export default function EyeRestModal() {
  const game = useGame();
  const [left, setLeft] = useState(SECONDS);
  const step = Math.min(STEPS.length - 1, Math.floor(((SECONDS - left) / SECONDS) * STEPS.length));

  useEffect(() => {
    voice.speak(STEPS[step].text, { rate: 0.85 });
  }, [step]);

  useEffect(() => {
    voice.speak('وقت استراحة لعيونك الحلوة! ' + STEPS[0].text, { rate: 0.88 });
  }, []);

  useEffect(() => {
    if (left <= 0) {
      voice.speak('أحسنت! يلا نكمل اللعب');
      sound.sticker();
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const R = 52;
  const C = 2 * Math.PI * R;
  const done = left <= 0;

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(180deg, rgba(215,245,200,0.97), rgba(189,235,255,0.97))' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Tree variant={0} className="absolute bottom-0 left-[3%] w-32 sm:w-48 opacity-90" />
      <Tree variant={1} className="absolute bottom-0 right-[4%] w-28 sm:w-40 opacity-90" delay={0.5} />

      <motion.div
        className="relative card border-b-[8px] max-w-xl w-full text-center px-5 py-6 sm:px-8"
        initial={{ scale: 0.8, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
      >
        {game.breakIsPreview && (
          <span className="absolute top-3 left-3 rounded-xl bg-lav/15 text-lav-lip px-2.5 py-1 text-xs font-display font-extrabold">
            وضع المعاينة
          </span>
        )}
        <div className="text-5xl">👀🌿</div>
        <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-feather mt-2 leading-tight">
          وقت استراحة لعيونك الحلوة!
        </h2>
        <p className="font-body font-bold text-slate-500 mt-1">لعبت كثيراً يا بطل… خلّينا نرتاح 20 ثانية مع أرنوب</p>

        <div className="flex items-center justify-center gap-4 sm:gap-8 mt-10 mb-4">
          <motion.div animate={{ y: [0, -14, 0], scaleY: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            <Mascot mood={done ? 'cheer' : 'idle'} size={110} />
          </motion.div>
          <div className="relative w-32 h-32">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r={R} stroke="#E5E7EB" strokeWidth="12" fill="none" />
              <motion.circle
                cx="60"
                cy="60"
                r={R}
                stroke="#58CC02"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={C}
                animate={{ strokeDashoffset: C * (left / SECONDS) }}
                transition={{ duration: 1, ease: 'linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-display font-extrabold">
              <span className="text-4xl text-ink">{done ? '✓' : left}</span>
              <span className="text-xs text-slate-400">{done ? 'أحسنت!' : 'ثانية'}</span>
            </div>
          </div>
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-3 rounded-2xl bg-[#F1FBE8] border-2 border-feather/40 px-4 py-2 font-display font-extrabold text-xl text-feather-lip"
        >
          <motion.span className="text-3xl" animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
            {STEPS[step].icon}
          </motion.span>
          {STEPS[step].text}
        </motion.div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            disabled={!done && !game.breakIsPreview}
            onClick={() => {
              sound.click();
              game.endBreak();
            }}
            className="btn3d btn-green w-full text-2xl !min-h-[64px] disabled:bg-slate-300 disabled:border-slate-400 disabled:cursor-not-allowed"
          >
            {done ? 'يلا نكمل اللعب! 🚀' : game.breakIsPreview ? 'إغلاق المعاينة' : 'نرتاح قليلاً… 🌿'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
