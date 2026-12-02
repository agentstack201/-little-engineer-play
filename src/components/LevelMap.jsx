import { motion } from 'framer-motion';
import { ArrowRight, Check, Lock, Star } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getTier, levelsForTier } from '../data/levels';
import sound from '../utils/soundEngine';
import { Flower, Tree } from './ForestBackground';
import Mascot from './Mascot';
import TopHud from './TopHud';
import { StarIcon } from './VictoryModal';
import { ShapeIcon } from './ShapePiece';

const STEP = 128; // المسافة العمودية بين العقد
const WIDTH = 360;
const OFFSETS = [0, -78, -104, -40, 60]; // تعرّج المسار (بالبكسل)
const NODE = 84;

function LevelNode({ level, tier, index, state, stars, onClick }) {
  const locked = state === 'locked';
  const current = state === 'current';
  const color = locked ? '#E5E5E5' : tier.color;
  const lip = locked ? '#C4C4C4' : tier.lip;

  return (
    <div className="absolute" style={{ top: index * STEP + 20, left: WIDTH / 2 + OFFSETS[index] - NODE / 2, width: NODE }}>
      {/* حلقة نابضة للمستوى الحالي */}
      {current && (
        <motion.div
          className="absolute rounded-full border-[6px]"
          style={{ borderColor: tier.color, inset: -12, top: -12, height: NODE + 24, width: NODE + 24 }}
          animate={{ scale: [1, 1.12, 1], opacity: [0.7, 0.15, 0.7] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
      )}
      <motion.button
        type="button"
        disabled={locked}
        onClick={onClick}
        initial={{ scale: 0 }}
        animate={current ? { scale: 1, y: [0, -6, 0] } : { scale: 1 }}
        transition={current ? { y: { duration: 1.4, repeat: Infinity }, scale: { delay: index * 0.08, type: 'spring' } } : { delay: index * 0.08, type: 'spring', stiffness: 260, damping: 15 }}
        whileTap={!locked ? { scale: 0.92 } : undefined}
        className="relative rounded-full flex items-center justify-center font-display font-extrabold text-white text-3xl border-b-[8px] active:border-b-[2px] active:translate-y-[6px] transition-[border] outline-none disabled:cursor-not-allowed"
        style={{ width: NODE, height: NODE - 6, background: color, borderColor: lip }}
        aria-label={`المستوى ${level.numInTier}${locked ? ' (مقفل)' : ''}`}
      >
        <span className="absolute top-2 left-4 right-4 h-3 rounded-full bg-white/30" />
        {locked ? (
          <Lock className="w-8 h-8 text-slate-400" strokeWidth={3} />
        ) : stars > 0 && !current ? (
          <Check className="w-10 h-10" strokeWidth={4} />
        ) : current ? (
          <Star className="w-10 h-10 fill-white" />
        ) : (
          level.numInTier
        )}
      </motion.button>

      {/* النجوم المكتسبة */}
      {!locked && (
        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex gap-0.5">
          {[0, 1, 2].map((i) => (
            <StarIcon key={i} filled={i < stars} className={`w-6 h-6 ${i === 1 ? '-translate-y-1' : ''}`} />
          ))}
        </div>
      )}

      {/* عنوان المستوى */}
      <div
        className={`hidden sm:block absolute top-1/2 -translate-y-1/2 whitespace-nowrap font-display font-extrabold text-sm sm:text-base px-3 py-1 rounded-xl bg-white/85 border-2 border-slate-200 ${
          OFFSETS[index] <= 0 ? 'left-full ml-4' : 'right-full mr-4'
        } ${locked ? 'text-slate-400' : 'text-ink'}`}
      >
        {level.numInTier}. {level.title}
      </div>

      {/* أرنوب بجانب المستوى الحالي */}
      {current && (
        <div className={`absolute -top-10 ${OFFSETS[index] <= 0 ? 'right-full mr-3' : 'left-full ml-3'}`}>
          <Mascot mood="idle" size={70} />
        </div>
      )}
    </div>
  );
}

export default function LevelMap() {
  const game = useGame();
  const tier = getTier(game.tierId) || getTier('explorer');
  const list = levelsForTier(tier.id);
  const current = game.currentLevelForTier(tier.id);
  const allDone = list.every((l) => game.progress[l.id]);

  // مسار متعرج يربط العقد
  const pts = list.map((_, i) => ({ x: WIDTH / 2 + OFFSETS[i], y: i * STEP + 20 + NODE / 2 }));
  const d = pts.reduce((acc, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`;
    const prev = pts[i - 1];
    const my = (prev.y + p.y) / 2;
    return `${acc} C${prev.x} ${my} ${p.x} ${my} ${p.x} ${p.y}`;
  }, '');
  const height = (list.length - 1) * STEP + NODE + 140;

  return (
    <div className="relative z-10 h-[100dvh] flex flex-col">
      <TopHud
        left={
          <button
            type="button"
            onClick={() => {
              sound.click();
              game.goWelcome();
            }}
            className="btn3d btn-white !px-3 w-[56px]"
            aria-label="اختيار المرحلة العمرية"
          >
            <ArrowRight className="w-7 h-7" strokeWidth={3} />
          </button>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
        <div className="max-w-5xl mx-auto px-4 pt-3 pb-10 flex flex-col lg:flex-row lg:items-start lg:justify-center gap-6">
          {/* بطاقة المرحلة */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="lg:sticky lg:top-4 rounded-3xl text-white px-5 py-4 border-b-[8px] lg:w-72 shrink-0"
            style={{ background: tier.color, borderColor: tier.lip }}
          >
            <div className="text-sm font-display font-bold opacity-90">المرحلة العمرية: {tier.ages}</div>
            <div className="font-display font-extrabold text-3xl leading-tight">{tier.name}</div>
            <p className="font-body font-medium text-white/90 mt-1 text-sm">{tier.description}</p>
            <div className="flex gap-1.5 mt-3 flex-wrap">
              {tier.shapes.map((s) => (
                <span key={s} className="bg-white/90 rounded-xl p-1">
                  <ShapeIcon shape={s} size={30} />
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                sound.click();
                game.openLevel(current.id);
              }}
              className="btn3d bg-white border-slate-200 w-full mt-4 text-xl"
              style={{ color: tier.lip }}
            >
              {allDone ? 'العب مجدداً ▶' : `ابدأ المستوى ${current.numInTier} ▶`}
            </button>
          </motion.div>

          {/* المسار */}
          <div className="relative mx-auto shrink-0" style={{ width: WIDTH, height }}>
            <svg className="absolute inset-0" width={WIDTH} height={height} aria-hidden="true">
              <path d={d} stroke="#C98A4B" strokeOpacity="0.35" strokeWidth="44" fill="none" strokeLinecap="round" />
              <path d={d} stroke="#E8C48F" strokeWidth="30" fill="none" strokeLinecap="round" />
              <path d={d} stroke="#fff" strokeOpacity="0.7" strokeWidth="5" strokeDasharray="2 18" fill="none" strokeLinecap="round" />
            </svg>

            {/* زينة الغابة */}
            <Tree variant={0} className="absolute w-16" style={{ top: 70, left: -6 }} />
            <Tree variant={1} className="absolute w-14" style={{ top: 300, right: -8 }} delay={0.6} />
            <Tree variant={2} className="absolute w-16" style={{ top: 440, left: 4 }} delay={1.1} />
            <Flower className="absolute w-6" style={{ top: 210, right: 40 }} color="#FF4B4B" />
            <Flower className="absolute w-5" style={{ top: 560, right: 60 }} color="#CE82FF" />

            {list.map((l, i) => {
              const done = !!game.progress[l.id];
              const unlocked = game.isUnlocked(l.id);
              const state = l.id === current.id && !allDone ? 'current' : done ? 'done' : unlocked ? 'open' : 'locked';
              return (
                <LevelNode
                  key={l.id}
                  level={l}
                  tier={tier}
                  index={i}
                  state={state}
                  stars={game.progress[l.id] || 0}
                  onClick={() => {
                    sound.unlock();
                    sound.click();
                    game.openLevel(l.id);
                  }}
                />
              );
            })}

            {/* بيت الشجرة في نهاية المسار */}
            <div className="absolute left-1/2 -translate-x-1/2 text-center" style={{ top: (list.length - 1) * STEP + NODE + 46 }}>
              <motion.div
                animate={allDone ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
                className={`inline-flex whitespace-nowrap items-center gap-2 rounded-2xl px-4 py-2 font-display font-extrabold border-2 border-b-4 ${
                  allDone ? 'bg-sun text-[#7A5200] border-sun-lip' : 'bg-white/80 text-slate-400 border-slate-200'
                }`}
              >
                🏡 بيت الشجرة {allDone ? '🏆' : ''}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
