// الراوي الصوتي: نطق عبارات أرنوب وأسماء الأشكال بالعربية (Web Speech API)
// طفل الروضة لا يقرأ بعد — لذلك كل توجيه مكتوب يُنطق أيضاً.
// يعمل فقط عند توفّر صوت عربي في الجهاز (آيباد/آيفون/أندرويد/ويندوز غالباً)، ويصمت بهدوء إن لم يتوفر.
import sound from './soundEngine';

const VOICE_KEY = 'le_voice';
let arVoice = null;
let enabled = (() => {
  try {
    return localStorage.getItem(VOICE_KEY) !== '0';
  } catch {
    return true;
  }
})();

function pickVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const voices = window.speechSynthesis.getVoices();
  const ar = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
  // تفضيل الأصوات الأنثوية/الطبيعية إن وُجدت
  arVoice =
    ar.find((v) => /natural|online|premium|enhanced/i.test(v.name)) ||
    ar.find((v) => /laila|mariam|zariyah|salma|hoda|amira|fatima/i.test(v.name)) ||
    ar[0] ||
    null;
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  pickVoice();
  window.speechSynthesis.onvoiceschanged = pickVoice;
}

// إزالة الرموز التعبيرية والرموز غير المنطوقة
const clean = (t) =>
  String(t)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/[×✨🔥]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const voice = {
  available: () => !!arVoice,
  isEnabled: () => enabled,
  setEnabled(v) {
    enabled = !!v;
    try {
      localStorage.setItem(VOICE_KEY, enabled ? '1' : '0');
    } catch {
      /* ignore */
    }
    if (!enabled) window.speechSynthesis?.cancel();
  },
  speak(text, { rate = 0.92, pitch = 1.15 } = {}) {
    if (!enabled || sound.isMuted() || !arVoice || !window.speechSynthesis) return;
    const t = clean(text);
    if (!t) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.voice = arVoice;
      u.lang = arVoice.lang;
      u.rate = rate;
      u.pitch = pitch;
      u.volume = 1;
      window.speechSynthesis.speak(u);
    } catch {
      /* ignore */
    }
  },
  stop() {
    window.speechSynthesis?.cancel();
  },
};

export default voice;
