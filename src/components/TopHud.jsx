import { motion } from 'framer-motion';
import { BookHeart, Flame, GraduationCap, Volume2, VolumeX } from 'lucide-react';
import { useGame } from '../context/GameContext';
import sound from '../utils/soundEngine';
import { StarIcon } from './VictoryModal';

export default function TopHud({ left = null }) {
  const game = useGame();
  return (
    <div className="relative z-20 flex items-center gap-2 sm:gap-3 px-3 sm:px-5 pt-3">
      {left}
      <div className="chip text-[#B88A00]" title="مجموع النجوم الذهبية">
        <StarIcon className="w-7 h-7" />
        <motion.span key={game.totalStars} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="text-xl">
          {game.totalStars}
        </motion.span>
      </div>
      <div className="chip text-fox" title="سلسلة الإنجاز">
        <Flame className={`w-7 h-7 ${game.streak > 0 ? 'fill-fox' : 'text-slate-300'}`} />
        <span className="text-xl">{game.streak}</span>
      </div>

      <div className="flex-1" />

      <button
        type="button"
        onClick={() => {
          sound.click();
          game.setStickersOpen(true);
        }}
        className="btn3d btn-lav !px-3 sm:!px-4"
        aria-label="دفتر الملصقات"
      >
        <BookHeart className="w-7 h-7" />
        <span className="hidden sm:inline text-lg">ملصقاتي</span>
        <span className="bg-white/30 rounded-full px-2 text-base">{game.stickers.length}</span>
      </button>
      <button
        type="button"
        onClick={() => {
          game.setMuted(!game.muted);
          if (game.muted) setTimeout(() => sound.click(), 30);
        }}
        className="btn3d btn-white !px-3 w-[56px]"
        aria-label={game.muted ? 'تشغيل الصوت' : 'كتم الصوت'}
      >
        {game.muted ? <VolumeX className="w-7 h-7" /> : <Volume2 className="w-7 h-7 text-sky" />}
      </button>
      <button
        type="button"
        onClick={() => {
          sound.click();
          game.setTeacherOpen(true);
        }}
        className="h-[56px] px-3 rounded-2xl bg-white/70 border-2 border-slate-200 text-slate-500 hover:text-sky-lip hover:bg-white flex items-center gap-1.5 font-display font-bold transition"
        aria-label="لوحة المعلمة"
        title="لوحة المعلمة"
      >
        <GraduationCap className="w-6 h-6" />
        <span className="hidden lg:inline text-sm">لوحة المعلمة</span>
      </button>
    </div>
  );
}
