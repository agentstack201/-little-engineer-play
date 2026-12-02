import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LEVELS, MASTERY_SHAPES, getLevel, levelsForTier } from '../data/levels';
import sound from '../utils/soundEngine';
import voice from '../utils/voice';

const STORAGE_KEY = 'le_state_v1';
export const BREAK_AFTER_SECONDS = 5 * 60;
export const BREAK_AFTER_LEVELS = 4;

// ألوان اللاعبَين في وضع "اللعب بالتناوب"
export const PLAYER_COLORS = [
  { name: 'البطل الأول', emoji: '🐰', color: '#58CC02', lip: '#46A302' },
  { name: 'البطل الثاني', emoji: '🦊', color: '#FF9600', lip: '#CC7800' },
];

const emptyAnalytics = () => ({
  sessionStarted: new Date().toISOString(),
  attempts: 0, // كل محاولة وضع قطعة في فراغ
  correct: 0, // المحاولات الصحيحة
  placed: 0, // القطع المركّبة
  firstTry: 0, // قطع رُكّبت دون أي خطأ قبلها
  mismatches: 0,
  hints: 0,
  autoHints: 0,
  playSeconds: 0,
  levelsPlayed: 0,
  levelsCompleted: 0,
  breaksTaken: 0,
  // التمييز: هل يترك الطفل القطع الزائدة؟ (محاولات وضع قطعة لا مكان لها)
  distractorDrops: 0,
  distractorLevels: 0,
  turnLevels: 0,
  shapeStats: Object.fromEntries(
    [...MASTERY_SHAPES, 'circle'].map((s) => [s, { attempts: 0, correct: 0, firstTry: 0 }])
  ),
  tiersUsed: {},
});

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const saved = useMemo(loadState, []);

  const [screen, setScreen] = useState('welcome');
  const [tierId, setTierId] = useState(saved?.tierId || null);
  const [levelId, setLevelId] = useState(null);
  const [progress, setProgress] = useState(saved?.progress || {}); // { L1: 3, ... }
  const [stickers, setStickers] = useState(saved?.stickers || []);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(saved?.bestStreak || 0);
  const [analytics, setAnalytics] = useState(() => {
    const base = emptyAnalytics();
    const a = saved?.analytics;
    if (!a) return base;
    return { ...base, ...a, shapeStats: { ...base.shapeStats, ...(a.shapeStats || {}) } };
  });
  const [muted, setMutedState] = useState(sound.isMuted());
  const [players, setPlayers] = useState(saved?.players || 1);

  // سلامة الطفل: الاستراحة
  const [continuousSeconds, setContinuousSeconds] = useState(0);
  const [levelsSinceBreak, setLevelsSinceBreak] = useState(0);
  const [breakOpen, setBreakOpen] = useState(false);
  const [breakIsPreview, setBreakIsPreview] = useState(false);

  // النوافذ
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [stickersOpen, setStickersOpen] = useState(false);

  // حفظ دائم
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tierId, progress, stickers, analytics, bestStreak, players })
      );
    } catch {
      /* ignore */
    }
  }, [tierId, progress, stickers, analytics, bestStreak, players]);

  // مؤقّت وقت اللعب الفعلي + الاستراحة التلقائية
  const pausedRef = useRef(false);
  pausedRef.current = breakOpen || teacherOpen;
  const screenRef = useRef(screen);
  screenRef.current = screen;

  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden || pausedRef.current) return;
      if (screenRef.current === 'welcome') return;
      setAnalytics((a) => ({ ...a, playSeconds: a.playSeconds + 1 }));
      if (screenRef.current === 'level') setContinuousSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (continuousSeconds >= BREAK_AFTER_SECONDS && !breakOpen) {
      setBreakIsPreview(false);
      setBreakOpen(true);
      sound.calm();
    }
  }, [continuousSeconds, breakOpen]);

  const setMuted = useCallback((v) => {
    sound.setMuted(v);
    if (v) voice.stop();
    setMutedState(v);
  }, []);

  const totalStars = useMemo(
    () => Object.values(progress).reduce((s, v) => s + (v || 0), 0),
    [progress]
  );

  const isUnlocked = useCallback(
    (id) => {
      const lvl = getLevel(id);
      if (!lvl) return false;
      if (lvl.numInTier === 1) return true;
      const prev = levelsForTier(lvl.tier)[lvl.numInTier - 2];
      return !!progress[prev.id];
    },
    [progress]
  );

  const currentLevelForTier = useCallback(
    (tid) => {
      const list = levelsForTier(tid);
      return list.find((l) => !progress[l.id]) || list[list.length - 1];
    },
    [progress]
  );

  const selectTier = useCallback((tid) => {
    setTierId(tid);
    setAnalytics((a) => ({ ...a, tiersUsed: { ...a.tiersUsed, [tid]: (a.tiersUsed?.[tid] || 0) + 1 } }));
    setScreen('map');
  }, []);

  const openLevel = useCallback(
    (id) => {
      const lvl = getLevel(id);
      if (!lvl) return;
      setTierId(lvl.tier);
      setLevelId(id);
      setScreen('level');
      setAnalytics((a) => ({ ...a, levelsPlayed: a.levelsPlayed + 1 }));
      // إذا أنهى الطفل 4 مستويات متتالية → استراحة قبل البدء
      if (levelsSinceBreak >= BREAK_AFTER_LEVELS) {
        setBreakIsPreview(false);
        setBreakOpen(true);
        sound.calm();
      }
    },
    [levelsSinceBreak]
  );

  const goMap = useCallback(() => setScreen('map'), []);
  const goWelcome = useCallback(() => setScreen('welcome'), []);

  const recordAttempt = useCallback(({ shape, correct, firstTry, distractor }) => {
    setAnalytics((a) => {
      // القطعة الزائدة لا تُحسب ضد إتقان شكلها — تُسجَّل كمهارة "تمييز" مستقلة
      if (distractor) {
        return { ...a, attempts: a.attempts + 1, mismatches: a.mismatches + 1, distractorDrops: (a.distractorDrops || 0) + 1 };
      }
      const st = a.shapeStats[shape] || { attempts: 0, correct: 0, firstTry: 0 };
      return {
        ...a,
        attempts: a.attempts + 1,
        correct: a.correct + (correct ? 1 : 0),
        placed: a.placed + (correct ? 1 : 0),
        firstTry: a.firstTry + (correct && firstTry ? 1 : 0),
        mismatches: a.mismatches + (correct ? 0 : 1),
        shapeStats: {
          ...a.shapeStats,
          [shape]: {
            attempts: st.attempts + 1,
            correct: st.correct + (correct ? 1 : 0),
            firstTry: st.firstTry + (correct && firstTry ? 1 : 0),
          },
        },
      };
    });
  }, []);

  const recordHint = useCallback((auto = false) => {
    setAnalytics((a) => ({ ...a, hints: a.hints + 1, autoHints: a.autoHints + (auto ? 1 : 0) }));
  }, []);

  // إنهاء المستوى: يعيد { newSticker, isBest }
  const completeLevel = useCallback(
    (id, stars) => {
      const lvl = getLevel(id);
      const prevStars = progress[id] || 0;
      const isFirst = !prevStars;
      setProgress((p) => ({ ...p, [id]: Math.max(p[id] || 0, stars) }));
      let newSticker = null;
      if (!stickers.includes(lvl.sticker.id)) {
        newSticker = lvl.sticker;
        setStickers((s) => [...s, lvl.sticker.id]);
      }
      const ns = streak + 1;
      setStreak(ns);
      setBestStreak((b) => Math.max(b, ns));
      setLevelsSinceBreak((n) => n + 1);
      setAnalytics((a) => ({
        ...a,
        levelsCompleted: a.levelsCompleted + 1,
        distractorLevels: (a.distractorLevels || 0) + (lvl.pieces.some((p) => p.distractor) ? 1 : 0),
        turnLevels: (a.turnLevels || 0) + (players === 2 ? 1 : 0),
      }));
      return { newSticker, isFirst, streak: ns };
    },
    [progress, stickers, streak, players]
  );

  const nextLevelId = useCallback((id) => {
    const lvl = getLevel(id);
    const list = levelsForTier(lvl.tier);
    return list[lvl.numInTier]?.id || null;
  }, []);

  const previewBreak = useCallback(() => {
    setTeacherOpen(false);
    setBreakIsPreview(true);
    setBreakOpen(true);
    sound.calm();
  }, []);

  const endBreak = useCallback(() => {
    if (!breakIsPreview) {
      setContinuousSeconds(0);
      setLevelsSinceBreak(0);
      setAnalytics((a) => ({ ...a, breaksTaken: a.breaksTaken + 1 }));
    }
    setBreakOpen(false);
    setBreakIsPreview(false);
  }, [breakIsPreview]);

  const resetSession = useCallback(() => {
    setProgress({});
    setStickers([]);
    setStreak(0);
    setBestStreak(0);
    setAnalytics(emptyAnalytics());
    setContinuousSeconds(0);
    setLevelsSinceBreak(0);
    setScreen('welcome');
  }, []);

  const value = {
    screen,
    tierId,
    levelId,
    progress,
    stickers,
    streak,
    bestStreak,
    analytics,
    muted,
    players,
    setPlayers,
    totalStars,
    totalLevels: LEVELS.length,
    continuousSeconds,
    levelsSinceBreak,
    breakOpen,
    breakIsPreview,
    teacherOpen,
    stickersOpen,
    setMuted,
    setTeacherOpen,
    setStickersOpen,
    isUnlocked,
    currentLevelForTier,
    selectTier,
    openLevel,
    goMap,
    goWelcome,
    recordAttempt,
    recordHint,
    completeLevel,
    nextLevelId,
    previewBreak,
    endBreak,
    resetSession,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
