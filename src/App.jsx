import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from './context/GameContext';
import ForestBackground from './components/ForestBackground';
import WelcomeScreen from './components/WelcomeScreen';
import LevelMap from './components/LevelMap';
import LevelScreen from './components/LevelScreen';
import TeacherDashboard from './components/TeacherDashboard';
import EyeRestModal from './components/EyeRestModal';
import StickerBookModal from './components/StickerBookModal';

export default function App() {
  const game = useGame();
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden font-body" dir="rtl">
      <ForestBackground showGround={game.screen !== 'level'} />
      <AnimatePresence mode="wait">
        <motion.div
          key={game.screen}
          className="relative h-full"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25 }}
        >
          {game.screen === 'welcome' && <WelcomeScreen />}
          {game.screen === 'map' && <LevelMap />}
          {game.screen === 'level' && <LevelScreen />}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>{game.stickersOpen && <StickerBookModal key="stickers" />}</AnimatePresence>
      <AnimatePresence>{game.teacherOpen && <TeacherDashboard key="teacher" />}</AnimatePresence>
      <AnimatePresence>{game.breakOpen && <EyeRestModal key="break" />}</AnimatePresence>
    </div>
  );
}
