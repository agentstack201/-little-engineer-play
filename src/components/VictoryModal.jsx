import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Flame, Map, RotateCcw } from 'lucide-react';
import sound from '../utils/soundEngine';
import Mascot from './Mascot';
import StickerArt from './StickerArt';
import { PLAYER_COLORS } from '../context/GameContext';

export function StarIcon({ filled = true, className = '', style }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <path
        d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36 Z"
        fill={filled ? '#FFC800' : '#E5E7EB'}
        stroke={filled ? '#E5B400' : '#CBD5E1'}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {filled && <path d="M40 30 L50 14 L54 28 Z" fill="#FFF3A8" />}
    </svg>
  );
}

const TITLES = ['أحسنت يا مهندس! 🎉', 'رائع جداً! 🌟', 'بطل الجسور! 🏆'];

export default function VictoryModal({ level, tier, result, hasNext, onNext, onReplay, onMap }) {
  const { stars, newSticker, streak } = result;

  useEffect(() => {
    const timers = [0, 1, 2].map((i) => setTimeout(() => i < stars && sound.star(i), 550 + i * 380));
    if (newSticker) timers.push(setTimeout(() => sound.sticker(), 1900));
    return () => timers.forEach(clearTimeout);
  }, [stars, newSticker]);

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="card border-b-[8px] w-full max-w-lg max-h-[96dvh] overflow-y-auto no-scrollbar relative px-5 pt-5 pb-5 sm:px-8 text-center"
        initial={{ scale: 0.6, y: 60 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.7, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* هالة ضوئية */}
        <motion.div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(255,200,0,0.35), transparent 65%)' }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        <div className="relative flex justify-center -mt-2">
          <Mascot mood="cheer" size={92} />
        </div>

        <h2 className="relative font-display font-extrabold text-3xl sm:text-4xl text-feather mt-1">{TITLES[stars - 1]}</h2>
        <p className="font-body font-bold text-slate-500 mt-1">عبر أرنوب الجسر بسلام وجمع الجزر الذهبي 🥕</p>

        {/* النجوم */}
        <div className="flex items-end justify-center gap-2 sm:gap-4 my-3">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.5 + i * 0.38, type: 'spring', stiffness: 260, damping: 12 }}
              className={i === 1 ? 'w-24 h-24 sm:w-28 sm:h-28 -mb-0' : 'w-16 h-16 sm:w-20 sm:h-20 mb-2'}
            >
              <StarIcon filled={i < stars} className="w-full h-full drop-shadow-[0_4px_0_rgba(0,0,0,0.08)]" />
            </motion.div>
          ))}
        </div>

        {/* سلسلة الانتصارات */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
          className="flex items-center justify-center gap-2 font-display font-extrabold text-fox text-lg"
        >
          <Flame className="w-6 h-6 fill-fox" />
          سلسلة الإنجاز: {streak} {streak >= 3 ? '— أنت نار! 🔥' : ''}
        </motion.div>

        {/* وضع التناوب: احتفاء بالتعاون */}
        {result.turnCounts && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.7 }}
            className="mt-2 flex items-center justify-center gap-2 flex-wrap font-display font-extrabold"
          >
            <span className="text-slate-500">🤝 بنينا الجسر معاً:</span>
            {PLAYER_COLORS.map((p, i) => (
              <span key={i} className="rounded-xl px-2.5 py-0.5 text-white" style={{ background: p.color }}>
                {p.emoji} {result.turnCounts[i]} قطع
              </span>
            ))}
          </motion.div>
        )}

        {/* الملصق الجديد */}
        {newSticker && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.9, type: 'spring', stiffness: 260, damping: 14 }}
            className="mt-3 mx-auto flex items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-2 w-fit"
            style={{ borderColor: newSticker.color, background: `${newSticker.color}14` }}
          >
            <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1 }}>
              <StickerArt sticker={newSticker} size={64} />
            </motion.div>
            <div className="text-right">
              <div className="text-xs font-bold text-slate-500">ملصق جديد في دفترك!</div>
              <div className="font-display font-extrabold text-lg" style={{ color: newSticker.color }}>
                {newSticker.name}
              </div>
            </div>
          </motion.div>
        )}

        <div className="mt-5 grid gap-3">
          <button type="button" onClick={onNext} className="btn3d btn-green w-full text-2xl !min-h-[64px]">
            {hasNext ? 'المرحلة التالية' : 'إلى الخريطة'}
            <ArrowLeft className="w-7 h-7" strokeWidth={3} />
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={onReplay} className="btn3d btn-white text-lg">
              <RotateCcw className="w-6 h-6" />
              إعادة اللعب
            </button>
            <button type="button" onClick={onMap} className="btn3d btn-blue text-lg">
              <Map className="w-6 h-6" />
              الخريطة
            </button>
          </div>
        </div>
        <span className="sr-only">
          {level.title} — {tier.name}
        </span>
      </motion.div>
    </motion.div>
  );
}
