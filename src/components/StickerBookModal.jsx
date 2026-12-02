import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LEVELS, TIERS } from '../data/levels';
import sound from '../utils/soundEngine';
import StickerArt from './StickerArt';

export default function StickerBookModal() {
  const game = useGame();
  return (
    <motion.div
      className="fixed inset-0 z-[75] bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => game.setStickersOpen(false)}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        className="card border-b-[8px] w-full max-w-4xl max-h-[94dvh] flex flex-col overflow-hidden"
        initial={{ scale: 0.8, y: 40, rotate: -2 }}
        animate={{ scale: 1, y: 0, rotate: 0 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
      >
        <div className="flex items-center gap-3 px-5 py-3 bg-lav text-white border-b-[6px] border-lav-lip">
          <span className="text-3xl">📒</span>
          <div className="flex-1">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">دفتر ملصقات المهندس</h2>
            <p className="font-bold text-white/85 text-sm">
              جمعت {game.stickers.length} من {LEVELS.length} ملصقاً
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.click();
              game.setStickersOpen(false);
            }}
            className="btn3d bg-white/20 border-white/30 !px-3 w-[56px]"
            aria-label="إغلاق"
          >
            <X className="w-7 h-7" />
          </button>
        </div>
        <div className="flex-1 min-h-0 scroll-soft p-4 sm:p-6 space-y-5 bg-[#FBF7FF]">
          {TIERS.map((t) => (
            <div key={t.id}>
              <div className="font-display font-extrabold text-lg mb-2" style={{ color: t.lip }}>
                {t.name} <span className="text-slate-400 text-sm">({t.ages})</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {LEVELS.filter((l) => l.tier === t.id).map((l, i) => {
                  const owned = game.stickers.includes(l.sticker.id);
                  return (
                    <motion.div
                      key={l.id}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.05, type: 'spring' }}
                      whileHover={owned ? { rotate: [0, -6, 6, 0], scale: 1.05 } : undefined}
                      className={`rounded-2xl border-2 border-b-4 p-2 flex flex-col items-center text-center ${
                        owned ? 'bg-white border-slate-200' : 'bg-slate-50 border-dashed border-slate-200'
                      }`}
                    >
                      <StickerArt sticker={l.sticker} size={76} locked={!owned} />
                      <div className={`mt-1 font-display font-extrabold text-xs sm:text-sm leading-tight ${owned ? 'text-ink' : 'text-slate-400'}`}>
                        {owned ? l.sticker.name : `المستوى ${l.numInTier}`}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
