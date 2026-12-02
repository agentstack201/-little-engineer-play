import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { TIERS, levelsForTier } from '../data/levels';
import sound from '../utils/soundEngine';
import Mascot from './Mascot';
import { ShapeIcon } from './ShapePiece';
import TopHud from './TopHud';
import voice from '../utils/voice';
import { useGame as useGameCtx } from '../context/GameContext';
import { StarIcon } from './VictoryModal';

function TierCard({ tier, index }) {
  const game = useGame();
  const list = levelsForTier(tier.id);
  const done = list.filter((l) => game.progress[l.id]).length;
  const stars = list.reduce((s, l) => s + (game.progress[l.id] || 0), 0);
  const iconVariant = tier.hint === 'silhouette' ? 'wood' : 'solid';

  return (
    <motion.button
      type="button"
      onClick={() => {
        sound.unlock();
        sound.click();
        voice.speak(tier.name);
        game.selectTier(tier.id);
      }}
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.25 + index * 0.12, type: 'spring', stiffness: 220, damping: 18 }}
      whileHover={{ y: -6, rotate: index === 1 ? 0 : index === 0 ? 1 : -1 }}
      whileTap={{ scale: 0.97 }}
      className="group relative text-right bg-white rounded-3xl border-2 border-b-[8px] active:border-b-2 active:translate-y-[6px] transition-[border] p-4 sm:p-5 flex flex-col gap-3 w-full outline-none"
      style={{ borderColor: tier.color + '66', borderBottomColor: tier.lip }}
    >
      {/* رسمة */}
      <div className="relative h-20 sm:h-24 rounded-2xl overflow-hidden flex items-end justify-center gap-1 pb-2" style={{ background: tier.soft }}>
        <div className="absolute inset-x-0 bottom-0 h-6" style={{ background: tier.color + '33' }} />
        {tier.shapes.map((s, i) => (
          <motion.div
            key={s}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 1.6 + i * 0.2, repeat: Infinity, delay: i * 0.15 }}
            className="relative"
          >
            <ShapeIcon shape={s} size={tier.shapes.length > 4 ? 42 : 52} variant={iconVariant} />
          </motion.div>
        ))}
        <span className="absolute top-2 left-2 rounded-xl px-2.5 py-1 text-xs font-display font-extrabold text-white" style={{ background: tier.color }}>
          {tier.difficulty}
        </span>
      </div>

      <div>
        <div className="font-display font-extrabold text-2xl sm:text-[1.7rem] leading-tight" style={{ color: tier.lip }}>
          {tier.name}
        </div>
        <div className="inline-flex mt-1 rounded-xl bg-slate-100 px-2.5 py-0.5 font-display font-bold text-slate-600">
          {tier.ages}
        </div>
        <p className="font-body font-medium text-slate-500 text-sm sm:text-base mt-2 leading-relaxed">{tier.description}</p>
      </div>

      <div className="flex items-center justify-between gap-2 mt-auto">
        <div className="flex items-center gap-1 font-display font-extrabold text-[#B88A00]">
          <StarIcon className="w-6 h-6" />
          {stars}/15
          <span className="text-slate-400 font-bold text-sm mr-2">{done}/5 مستويات</span>
        </div>
        <span
          className="flex items-center justify-center w-14 h-14 rounded-2xl text-white border-b-[5px] group-active:border-b-0"
          style={{ background: tier.color, borderColor: tier.lip }}
        >
          <Play className="w-7 h-7 fill-white" />
        </span>
      </div>
    </motion.button>
  );
}

function PlayersToggle() {
  const game = useGameCtx();
  const opts = [
    { v: 1, label: 'ألعب وحدي', icon: '🧒', hint: 'لعب فردي' },
    { v: 2, label: 'نلعب بالتناوب', icon: '🧒🧒', hint: 'لعب تعاوني' },
  ];
  return (
    <div className="mt-3 inline-flex gap-2 rounded-3xl bg-white/80 border-2 border-slate-200 p-1.5" role="radiogroup" aria-label="عدد اللاعبين">
      {opts.map((o) => {
        const on = game.players === o.v;
        return (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => {
              sound.unlock();
              sound.click();
              game.setPlayers(o.v);
              voice.speak(o.v === 2 ? 'نلعب بالتناوب! كل بطل يضع قطعة' : 'ألعب وحدي');
            }}
            className={`min-h-[56px] px-4 sm:px-5 rounded-2xl font-display font-extrabold text-base sm:text-lg flex items-center gap-2 border-b-[5px] transition-all ${
              on ? 'bg-sky text-white border-sky-lip' : 'bg-transparent text-slate-500 border-transparent hover:bg-slate-50'
            }`}
          >
            <span className="text-xl">{o.icon}</span>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export default function WelcomeScreen() {
  return (
    <div className="relative z-10 h-[100dvh] flex flex-col">
      <TopHud />
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-8 pt-2 sm:pt-4 flex flex-col items-center">
          {/* الشعار */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6">
            <Mascot mood="idle" size={120} speech="أهلاً يا مهندس! اختر مرحلتك 👷" bubbleSide="top" className="mt-14 sm:mt-12 order-1 sm:order-none" />
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="text-center sm:text-right"
            >
              <h1
                className="font-display font-extrabold leading-tight text-[2.6rem] sm:text-6xl lg:text-7xl text-feather"
                style={{ textShadow: '0 5px 0 #46A302, 0 10px 18px rgba(70,163,2,0.25)' }}
              >
                المهندس الصغير
              </h1>
              <div className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-fox text-white border-b-[6px] border-fox-lip px-5 py-1.5 font-display font-extrabold text-2xl sm:text-3xl -rotate-2">
                🌉 جسر الغابة
              </div>
            </motion.div>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-3 sm:mt-4 font-display font-bold text-slate-600 text-lg sm:text-xl text-center"
          >
            ساعد أرنوب يبني جسراً بالأشكال الهندسية ليعبر النهر إلى بيت الشجرة 🥕
          </motion.p>

          <PlayersToggle />

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 w-full">
            {TIERS.map((t, i) => (
              <TierCard key={t.id} tier={t} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
