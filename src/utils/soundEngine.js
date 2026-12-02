// محرّك أصوات إجرائي بالكامل عبر Web Audio API — بلا أي ملفات صوتية خارجية.
// كل الأصوات دافئة ولطيفة ومناسبة لأطفال الروضة (لا أصوات حادة أو مخيفة).

const MUTE_KEY = 'le_muted';

// سلّم خماسي (C major pentatonic) يرتفع مع السلسلة
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];

let ctx = null;
let master = null;
let muted = (() => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
})();

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    // ضاغط بسيط ليبقى الصوت ناعماً دون تشوّه
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    master.connect(comp);
    comp.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone({
  freq = 440,
  type = 'sine',
  start = 0,
  dur = 0.2,
  vol = 0.3,
  attack = 0.008,
  slideTo = null,
  slideTime = null,
}) {
  const c = getCtx();
  if (!c || muted) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + (slideTime ?? dur));
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ start = 0, dur = 0.08, vol = 0.12, freq = 2000, q = 1 }) {
  const c = getCtx();
  if (!c || muted) return;
  const t0 = c.currentTime + start;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(t0);
}

export const sound = {
  isMuted: () => muted,
  setMuted(v) {
    muted = !!v;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      /* ignore */
    }
  },
  unlock() {
    getCtx();
  },

  // نقرة فقاعية لطيفة
  click() {
    tone({ freq: 620, type: 'sine', dur: 0.09, vol: 0.28, slideTo: 980, slideTime: 0.06 });
    tone({ freq: 1240, type: 'triangle', start: 0.015, dur: 0.06, vol: 0.08 });
  },

  // رفع القطعة
  pick() {
    tone({ freq: 440, type: 'triangle', dur: 0.12, vol: 0.18, slideTo: 700, slideTime: 0.1 });
  },

  // تركيب صحيح: نغمة خماسية تصعد مع السلسلة + بريق
  snap(combo = 0) {
    const i = Math.min(combo, PENTA.length - 3);
    const f = PENTA[i];
    noiseBurst({ dur: 0.05, vol: 0.14, freq: 900, q: 2 }); // طَقّة خشب
    tone({ freq: f, type: 'triangle', dur: 0.32, vol: 0.32 });
    tone({ freq: f * 1.5, type: 'sine', start: 0.06, dur: 0.3, vol: 0.18 });
    tone({ freq: PENTA[i + 2] * 2, type: 'sine', start: 0.12, dur: 0.25, vol: 0.07 });
  },

  // "بوينغ" خشبي ناعم عند عدم التطابق — مرح وغير مخيف
  boing() {
    tone({ freq: 330, type: 'sine', dur: 0.38, vol: 0.26, slideTo: 196, slideTime: 0.34 });
    tone({ freq: 392, type: 'triangle', start: 0.05, dur: 0.3, vol: 0.1, slideTo: 262, slideTime: 0.28 });
    noiseBurst({ dur: 0.04, vol: 0.06, freq: 600, q: 3 });
  },

  // تلميح لطيف
  hint() {
    [659.25, 783.99, 1046.5].forEach((f, k) =>
      tone({ freq: f, type: 'sine', start: k * 0.09, dur: 0.35, vol: 0.14 })
    );
  },

  // خطوة قفز على الجسر
  hop(step = 0) {
    const base = 392 + (step % 4) * 49;
    tone({ freq: base, type: 'sine', dur: 0.14, vol: 0.22, slideTo: base * 1.6, slideTime: 0.1 });
    noiseBurst({ start: 0.02, dur: 0.04, vol: 0.08, freq: 700, q: 2 });
  },

  // جمع جزرة / نجمة
  collect() {
    tone({ freq: 1318.51, type: 'triangle', dur: 0.12, vol: 0.16 });
    tone({ freq: 1760, type: 'sine', start: 0.06, dur: 0.18, vol: 0.12 });
  },

  // الجسر اكتمل وأضاء
  bridgeComplete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, k) =>
      tone({ freq: f, type: 'triangle', start: k * 0.07, dur: 0.5, vol: 0.18 })
    );
  },

  // نجمة تظهر في نافذة الفوز
  star(i = 0) {
    const f = [783.99, 987.77, 1174.66][i] || 1174.66;
    tone({ freq: f, type: 'triangle', dur: 0.3, vol: 0.24 });
    tone({ freq: f * 2, type: 'sine', start: 0.04, dur: 0.25, vol: 0.08 });
  },

  // معزوفة الفوز: كورد احتفالي + رنين بريق
  victory() {
    const seq = [523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, k) => tone({ freq: f, type: 'triangle', start: k * 0.11, dur: 0.25, vol: 0.22 }));
    // الكورد النهائي
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f) =>
      tone({ freq: f, type: 'triangle', start: 0.48, dur: 1.1, vol: 0.12, attack: 0.02 })
    );
    // رنين بريق
    for (let k = 0; k < 6; k++) {
      tone({ freq: 1567.98 + k * 180, type: 'sine', start: 0.6 + k * 0.07, dur: 0.2, vol: 0.05 });
    }
  },

  // ملصق جديد
  sticker() {
    [880, 1108.73, 1318.51, 1760].forEach((f, k) =>
      tone({ freq: f, type: 'sine', start: k * 0.06, dur: 0.3, vol: 0.12 })
    );
  },

  // نغمة هادئة للاستراحة
  calm() {
    [392, 493.88, 587.33].forEach((f, k) =>
      tone({ freq: f, type: 'sine', start: k * 0.25, dur: 1.2, vol: 0.12, attack: 0.15 })
    );
  },
};

export default sound;
