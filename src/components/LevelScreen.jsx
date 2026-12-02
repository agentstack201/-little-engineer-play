import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flame, Lightbulb, Volume2, VolumeX, Rocket } from 'lucide-react';
import { PLAYER_COLORS } from '../context/GameContext';
import { useGame } from '../context/GameContext';
import { DISTRACTOR_MSG, GENTLE, PRAISE, SHAPES, STAGE_H, STAGE_W, getLevel, getTier } from '../data/levels';
import sound from '../utils/soundEngine';
import voice from '../utils/voice';
import BridgeCanvas from './BridgeCanvas';
import TrayPiece from './ShapePiece';
import VictoryModal from './VictoryModal';
import Confetti from './Confetti';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function useElementSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// النجوم تكافئ الاستقلالية لا "عدم الخطأ": سماحية تتناسب مع عدد القطع،
// والتلميح التلقائي (سقالة) لا يُنقص النجوم — فقط طلب المساعدة يدوياً يُحتسب.
function computeStars(mistakes, manualHints, slots) {
  const tol = Math.max(1, Math.ceil(slots / 3));
  if (mistakes <= tol && manualHints === 0) return 3;
  if (mistakes <= tol * 2 + 1 && manualHints <= 1) return 2;
  return 1;
}

function LevelPlay({ levelId, onReplay }) {
  const game = useGame();
  const level = getLevel(levelId);
  const tier = getTier(level.tier);

  const [filled, setFilled] = useState({});
  const [used, setUsed] = useState([]);
  const [selected, setSelected] = useState(null);
  const [hover, setHover] = useState(null);
  const [hint, setHint] = useState(null); // { pieceId, slotId }
  const [combo, setCombo] = useState(0);
  const [mood, setMood] = useState('idle');
  const [speech, setSpeech] = useState(level.intro);
  const [speechKey, setSpeechKey] = useState(0);
  const [bursts, setBursts] = useState([]);
  const [phase, setPhase] = useState('build'); // build | ready | crossing | won
  const [result, setResult] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const stats = useRef({ mistakes: 0, hints: 0, manualHints: 0, mismatchStreak: 0, errorsSinceLast: 0 });
  const twoPlayers = game.players === 2;
  const [turn, setTurn] = useState(0);
  const [turnCounts, setTurnCounts] = useState([0, 0]);
  const stageRef = useRef(null);
  const areaRef = useRef(null);
  const pieceRefs = useRef({});
  const moodTimer = useRef(null);
  const area = useElementSize(areaRef);

  const stageWidth = Math.max(260, Math.min(area.w - 8, (area.h - 8) * (STAGE_W / STAGE_H)));
  const shortScreen = typeof window !== 'undefined' && window.innerHeight < 520;
  const trayPieceSize = shortScreen ? 58 : area.w < 640 ? 66 : area.w < 1000 ? 80 : 92;

  const say = useCallback((text, m = 'idle', ms = 2200) => {
    voice.speak(text);
    setSpeech(text);
    setSpeechKey((k) => k + 1);
    setMood(m);
    clearTimeout(moodTimer.current);
    moodTimer.current = setTimeout(() => {
      setMood('idle');
      setSpeech(null);
    }, ms);
  }, []);

  useEffect(() => {
    moodTimer.current = setTimeout(() => setSpeech(null), 4200);
    const vt = setTimeout(
      () => voice.speak(twoPlayers ? `${level.intro}. يبدأ البطل الأول` : level.intro),
      500
    );
    return () => {
      clearTimeout(moodTimer.current);
      clearTimeout(vt);
      voice.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emptySlots = level.slots.filter((s) => !filled[s.id]);
  const trayPieces = level.pieces.filter((p) => !used.includes(p.id));
  const placedCount = level.slots.length - emptySlots.length;

  // تحويل إحداثيات المسرح إلى إحداثيات الشاشة
  const slotScreenRect = useCallback((slot) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return null;
    const k = r.width / STAGE_W;
    return { left: r.left + slot.x * k, top: r.top + slot.y * k, width: slot.w * k, height: slot.h * k };
  }, []);

  const nearestSlot = useCallback(
    (cx, cy) => {
      let best = null;
      let bestD = Infinity;
      for (const s of level.slots) {
        if (filled[s.id]) continue;
        const r = slotScreenRect(s);
        if (!r) continue;
        const dx = Math.max(r.left - cx, 0, cx - (r.left + r.width));
        const dy = Math.max(r.top - cy, 0, cy - (r.top + r.height));
        const d = Math.hypot(dx, dy);
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
      const threshold = Math.max(36, stageWidth * 0.035);
      return bestD <= threshold ? best : null;
    },
    [level.slots, filled, slotScreenRect, stageWidth]
  );

  const showHintFor = useCallback(
    (piece, auto) => {
      let target = null;
      if (piece && !piece.distractor) {
        const slot = level.slots.find((s) => !filled[s.id] && s.shape === piece.shape);
        if (slot) target = { pieceId: piece.id, slotId: slot.id };
      }
      if (!target) {
        for (const s of level.slots) {
          if (filled[s.id]) continue;
          const p = level.pieces.find((pp) => !used.includes(pp.id) && pp.shape === s.shape);
          if (p) {
            target = { pieceId: p.id, slotId: s.id };
            break;
          }
        }
      }
      if (!target) return;
      stats.current.hints += 1;
      if (!auto) stats.current.manualHints += 1;
      game.recordHint(auto);
      setHint(target);
      sound.hint();
      say(auto ? 'تعال أساعدك! شوف القطعة اللي تلمع ✨' : 'هذه القطعة تناسب المكان اللامع ✨', 'idle', 2600);
    },
    [level, filled, used, game, say]
  );

  const attempt = useCallback(
    (piece, slot) => {
      if (phase !== 'build') return 'none';
      const correct = !piece.distractor && piece.shape === slot.shape;
      const firstTry = stats.current.errorsSinceLast === 0;
      game.recordAttempt({ shape: piece.shape, correct, firstTry, distractor: !!piece.distractor });

      if (correct) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        sound.snap(nextCombo - 1);
        stats.current.mismatchStreak = 0;
        stats.current.errorsSinceLast = 0;
        const nf = { ...filled, [slot.id]: piece.id };
        setFilled(nf);
        setUsed((u) => [...u, piece.id]);
        setSelected(null);
        setHover(null);
        if (hint && (hint.slotId === slot.id || hint.pieceId === piece.id)) setHint(null);
        const bid = Date.now() + Math.random();
        setBursts((b) => [...b, { id: bid, x: slot.x + slot.w / 2, y: slot.y + slot.h / 2 }]);
        setTimeout(() => setBursts((b) => b.filter((x) => x.id !== bid)), 900);

        const remaining = level.slots.filter((s) => !nf[s.id]).length;
        if (twoPlayers) {
          setTurnCounts((c) => c.map((v, i) => (i === turn ? v + 1 : v)));
          setTurn((t) => 1 - t);
        }
        if (remaining === 0) {
          say('الجسر جاهز! يلا نعبر 🎉', 'cheer', 4000);
          setTimeout(() => {
            sound.bridgeComplete();
            setPhase('ready');
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
          }, 450);
        } else {
          if (twoPlayers) say(`${pick(PRAISE)} الآن دور ${PLAYER_COLORS[1 - turn].name}`, 'cheer', 2200);
          else say(nextCombo >= 3 ? `${pick(PRAISE)} 🔥 ×${nextCombo}` : pick(PRAISE), 'cheer', 1600);
        }
        return 'snap';
      }

      // عدم تطابق لطيف — بلا عقاب
      sound.boing();
      setCombo(0);
      stats.current.mistakes += 1;
      stats.current.mismatchStreak += 1;
      stats.current.errorsSinceLast += 1;
      setSelected(null);
      setHover(null);
      say(piece.distractor ? DISTRACTOR_MSG : pick(GENTLE), 'think', 2600);
      if (stats.current.mismatchStreak >= 2 && !piece.distractor) {
        stats.current.mismatchStreak = 0;
        setTimeout(() => showHintFor(piece, true), 700);
      }
      return 'wrong';
    },
    [phase, combo, filled, hint, level.slots, game, say, showHintFor, twoPlayers, turn]
  );

  // السحب والإفلات
  const onDragStart = useCallback((piece) => {
    sound.pick();
    voice.speak(SHAPES[piece.shape].name, { rate: 0.85 });
    setSelected(null);
  }, []);
  const onDragMove = useCallback(
    (piece, cx, cy) => {
      const s = nearestSlot(cx, cy);
      setHover((h) => {
        if (!s) return h ? null : h;
        const match = !piece.distractor && s.shape === piece.shape;
        if (h && h.slotId === s.id && h.match === match) return h;
        return { slotId: s.id, match };
      });
    },
    [nearestSlot]
  );
  const onDrop = useCallback(
    (piece, cx, cy) => {
      setHover(null);
      const s = nearestSlot(cx, cy);
      if (!s) return 'none';
      return attempt(piece, s);
    },
    [nearestSlot, attempt]
  );

  // النقر: اختيار قطعة ثم نقر الفراغ
  const onPieceTap = useCallback(
    (piece) => {
      if (phase !== 'build') return;
      sound.pick();
      setSelected((cur) => (cur === piece.id ? null : piece.id));
      if (selected !== piece.id) {
        setSpeech(`${SHAPES[piece.shape].name}! أين مكانه في الجسر؟ 👆`);
        setSpeechKey((k) => k + 1);
        voice.speak(`${SHAPES[piece.shape].name}`, { rate: 0.85 });
      }
    },
    [phase, selected, say]
  );
  const onSlotTap = useCallback(
    (slotId) => {
      if (!selected) {
        say('اختر قطعة من الصندوق أولاً 👇', 'idle', 1800);
        return;
      }
      if (!slotId) return;
      const piece = level.pieces.find((p) => p.id === selected);
      const slot = level.slots.find((s) => s.id === slotId);
      if (piece && slot) {
        const r = attempt(piece, slot);
        if (r === 'wrong') {
          const el = pieceRefs.current[piece.id];
          el?.animate?.(
            [
              { transform: 'rotate(0deg)' },
              { transform: 'rotate(-12deg)' },
              { transform: 'rotate(10deg)' },
              { transform: 'rotate(-6deg)' },
              { transform: 'rotate(0deg)' },
            ],
            { duration: 550 }
          );
        }
      }
    },
    [selected, level, attempt, say]
  );

  const onHintButton = () => {
    if (phase !== 'build') return;
    sound.click();
    const piece = level.pieces.find((p) => p.id === selected);
    showHintFor(piece, false);
  };

  // خط الإرشاد المنقّط بين القطعة والفراغ
  const [guide, setGuide] = useState(null);
  useEffect(() => {
    if (!hint) {
      setGuide(null);
      return;
    }
    const calc = () => {
      const el = pieceRefs.current[hint.pieceId];
      const slot = level.slots.find((s) => s.id === hint.slotId);
      if (!el || !slot) return setGuide(null);
      const a = el.getBoundingClientRect();
      const b = slotScreenRect(slot);
      if (!b) return;
      setGuide({ x1: a.left + a.width / 2, y1: a.top + a.height / 2, x2: b.left + b.width / 2, y2: b.top + b.height / 2 });
    };
    calc();
    const t = setInterval(calc, 300);
    return () => clearInterval(t);
  }, [hint, level.slots, slotScreenRect]);

  // "انطلق!" — يبدأ تلقائياً إن لم يُضغط
  const startCrossing = useCallback(() => {
    setPhase((p) => {
      if (p !== 'ready') return p;
      sound.click();
      return 'crossing';
    });
  }, []);
  useEffect(() => {
    if (phase !== 'ready') return;
    const t = setTimeout(startCrossing, 2200);
    return () => clearTimeout(t);
  }, [phase, startCrossing]);

  const onArrive = useCallback(() => {
    const stars = computeStars(stats.current.mistakes, stats.current.manualHints, level.slots.length);
    const r = game.completeLevel(level.id, stars);
    sound.victory();
    setTimeout(() => voice.speak(twoPlayers ? 'تعاون رائع! بنيتما الجسر معاً' : 'أحسنت يا مهندس! عبرنا الجسر'), 900);
    setResult({ stars, ...r, mistakes: stats.current.mistakes, hints: stats.current.hints, turnCounts: twoPlayers ? turnCounts : null });
    setPhase('won');
    setShowConfetti(true);
  }, [game, level.id, level.slots.length, twoPlayers, turnCounts]);

  const nextId = game.nextLevelId(level.id);
  const selectedPiece = level.pieces.find((p) => p.id === selected);

  return (
    <div className="relative z-10 flex flex-col h-[100dvh] w-full">
      {/* الشريط العلوي */}
      <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            sound.click();
            game.goMap();
          }}
          className="btn3d btn-white !px-3 !min-h-[52px] w-[56px] shrink-0"
          aria-label="العودة للخريطة"
        >
          <ArrowRight className="w-7 h-7" strokeWidth={3} />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 font-display font-extrabold text-ink truncate">
            <span className="text-base sm:text-xl" style={{ color: tier.lip }}>
              المستوى {level.numInTier}
            </span>
            <span className="text-sm sm:text-lg text-slate-500 truncate">{level.title}</span>
          </div>
          {/* شريط التقدّم */}
          <div className="relative h-5 sm:h-6 rounded-full bg-slate-200 overflow-hidden mt-1">
            <motion.div
              className="absolute inset-y-0 right-0 rounded-full"
              style={{ background: tier.color }}
              initial={false}
              animate={{ width: `${Math.max(6, (placedCount / level.slots.length) * 100)}%` }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <div className="absolute top-1 right-3 left-3 h-1.5 rounded-full bg-white/40" />
            </motion.div>
          </div>
        </div>

        {twoPlayers && (
          <motion.div
            key={turn}
            initial={{ scale: 0.6, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 14 }}
            className="shrink-0 h-[52px] px-3 rounded-2xl border-b-[5px] text-white flex items-center gap-2 font-display font-extrabold"
            style={{ background: PLAYER_COLORS[turn].color, borderColor: PLAYER_COLORS[turn].lip }}
            aria-live="polite"
          >
            <span className="text-2xl">{PLAYER_COLORS[turn].emoji}</span>
            <span className="hidden sm:inline text-base">دور {PLAYER_COLORS[turn].name}</span>
          </motion.div>
        )}

        <AnimatePresence>
          {combo >= 2 && (
            <motion.div
              key="combo"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              className="chip !border-fox-lip/40 text-fox shrink-0"
            >
              <motion.span animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 0.6, repeat: Infinity }}>
                <Flame className="w-6 h-6 fill-fox" />
              </motion.span>
              <motion.span key={combo} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="text-lg">
                ×{combo}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={onHintButton}
          className="btn3d btn-gold !px-3 sm:!px-4 shrink-0"
          animate={stats.current.mismatchStreak >= 1 && phase === 'build' ? { scale: [1, 1.08, 1] } : { scale: 1 }}
          transition={{ duration: 1, repeat: Infinity }}
          aria-label="مساعدة"
        >
          <Lightbulb className="w-7 h-7 fill-white/70" strokeWidth={2.5} />
          <span className="hidden sm:inline text-lg">مساعدة</span>
        </motion.button>

        <button
          type="button"
          onClick={() => {
            game.setMuted(!game.muted);
            if (game.muted) setTimeout(() => sound.click(), 30);
          }}
          className="btn3d btn-white !px-3 w-[56px] shrink-0"
          aria-label={game.muted ? 'تشغيل الصوت' : 'كتم الصوت'}
        >
          {game.muted ? <VolumeX className="w-7 h-7" /> : <Volume2 className="w-7 h-7 text-sky" />}
        </button>
      </div>

      {/* ساحة البناء */}
      <div ref={areaRef} className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-4">
        {area.w > 0 && (
          <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
            <BridgeCanvas
              ref={stageRef}
              level={level}
              width={stageWidth}
              filled={filled}
              hover={hover}
              hintSlotId={hint?.slotId}
              selectedShape={selectedPiece?.shape}
              complete={phase !== 'build'}
              crossing={phase === 'crossing'}
              bursts={bursts}
              bunnyMood={mood}
              bunnySpeech={speech}
              speechKey={speechKey}
              onSlotTap={onSlotTap}
              onHop={(i) => sound.hop(i)}
              onCollect={() => sound.collect()}
              onArrive={onArrive}
            />
          </motion.div>
        )}

        <AnimatePresence>
          {phase === 'ready' && (
            <motion.button
              key="go"
              type="button"
              onClick={startCrossing}
              initial={{ scale: 0, y: 40 }}
              animate={{ scale: [1, 1.08, 1], y: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ scale: { duration: 0.8, repeat: Infinity }, y: { type: 'spring' } }}
              className="btn3d btn-green absolute z-40 !text-3xl sm:!text-4xl !px-10 !min-h-[76px] shadow-[0_0_0_8px_rgba(88,204,2,0.25)]"
            >
              <Rocket className="w-9 h-9" />
              انطلق!
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* صندوق القطع */}
      <div className="px-2 sm:px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-1">
        <div className="card border-b-[6px] bg-white/95 mx-auto max-w-5xl px-3 py-2 sm:py-3 flex items-center gap-3">
          <div className="hidden md:flex flex-col items-center justify-center shrink-0 text-center w-24 font-display font-extrabold text-slate-400 leading-tight">
            <span className="text-2xl">🧰</span>
            <span className="text-sm">صندوق القطع</span>
          </div>
          <div className="flex-1 flex flex-wrap items-center justify-center gap-2 sm:gap-3" style={{ minHeight: trayPieceSize + 4 }}>
            <AnimatePresence>
              {trayPieces.map((p) => (
                <TrayPiece
                  key={p.id}
                  ref={(el) => {
                    if (el) pieceRefs.current[p.id] = el;
                  }}
                  piece={p}
                  size={trayPieceSize}
                  selected={selected === p.id}
                  hinted={hint?.pieceId === p.id}
                  disabled={phase !== 'build'}
                  onTap={onPieceTap}
                  onDragStart={onDragStart}
                  onDragMove={onDragMove}
                  onDrop={onDrop}
                />
              ))}
            </AnimatePresence>
            {phase !== 'build' && trayPieces.length > 0 && (
              <span className="text-slate-400 font-display font-bold text-sm">القطع الزائدة لا نحتاجها 👍</span>
            )}
            {trayPieces.length === 0 && (
              <span className="font-display font-extrabold text-feather text-xl">أحسنت! استخدمت كل القطع 🎉</span>
            )}
          </div>
        </div>
      </div>

      {/* خط الإرشاد */}
      {guide && (
        <svg className="fixed inset-0 w-full h-full pointer-events-none z-50">
          <motion.line
            x1={guide.x1}
            y1={guide.y1}
            x2={guide.x2}
            y2={guide.y2}
            stroke="#FFC800"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="2 16"
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: -36 }}
            transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
          />
          <circle cx={guide.x2} cy={guide.y2} r="12" fill="#FFC800" opacity="0.8" />
        </svg>
      )}

      {showConfetti && <Confetti originY={phase === 'won' ? 30 : 45} />}

      <AnimatePresence>
        {phase === 'won' && result && (
          <VictoryModal
            key="victory"
            level={level}
            tier={tier}
            result={result}
            hasNext={!!nextId}
            onNext={() => {
              sound.click();
              if (nextId) game.openLevel(nextId);
              else game.goMap();
            }}
            onReplay={() => {
              sound.click();
              onReplay();
            }}
            onMap={() => {
              sound.click();
              game.goMap();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LevelScreen() {
  const { levelId } = useGame();
  const [run, setRun] = useState(0);
  if (!levelId) return null;
  return <LevelPlay key={`${levelId}-${run}`} levelId={levelId} onReplay={() => setRun((r) => r + 1)} />;
}
