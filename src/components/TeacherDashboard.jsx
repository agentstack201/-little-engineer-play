import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  Download,
  Eye,
  Lightbulb,
  RotateCcw,
  Target,
  Trophy,
  X,
  CheckCircle2,
  BarChart3,
  Users,
  Filter,
  Mic,
} from 'lucide-react';
import { useGame, BREAK_AFTER_LEVELS, BREAK_AFTER_SECONDS } from '../context/GameContext';
import { LEVELS, MASTERY_SHAPES, SHAPES, TIERS, getTier } from '../data/levels';
import sound from '../utils/soundEngine';
import voice from '../utils/voice';
import { ShapeIcon } from './ShapePiece';
import { StarIcon } from './VictoryModal';

const pctOf = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

export function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} ثانية`;
  return `${m} دقيقة${s ? ` و ${s} ثانية` : ''}`;
}

// ---------------------------------------------------------------------
// ملاحظة تقويمية تُولَّد تلقائياً حسب الأداء الفعلي للطفل
// ---------------------------------------------------------------------
export function buildEvaluation(analytics, progress, tierId) {
  const a = analytics;
  if (a.attempts === 0) {
    return [
      'لم يبدأ الطفل اللعب بعد في هذه الجلسة.',
      'يُقترح البدء بقصة قصيرة عن "أرنوب المهندس" الذي يريد عبور النهر، ثم اختيار المرحلة العمرية المناسبة لمستوى الطفل النمائي.',
    ];
  }
  const firstTry = pctOf(a.firstTry, a.placed);
  const accuracy = pctOf(a.correct, a.attempts);
  const completed = Object.keys(progress).length;
  const tier = getTier(tierId);
  const notes = [];

  if (firstTry >= 85) {
    notes.push(
      `أظهر الطفل إتقاناً عالياً في التعرّف على الأشكال الهندسية ومطابقتها؛ إذ بلغت دقة المحاولة الأولى ${firstTry}%، وهو مؤشر على اكتمال مفهوم الشكل لديه (المرحلة ما قبل العمليات – بياجيه).`
    );
  } else if (firstTry >= 60) {
    notes.push(
      `يسير الطفل بثبات نحو إتقان مطابقة الأشكال (دقة المحاولة الأولى ${firstTry}%)، ويعتمد أحياناً على المحاولة والخطأ ثم التصحيح الذاتي، وهو سلوك طبيعي في عمر الروضة يعكس التعلّم النشط (التحكم في الخطأ – منتسوري).`
    );
  } else {
    notes.push(
      `ما زال الطفل في مرحلة الاستكشاف الحسي للأشكال (دقة المحاولة الأولى ${firstTry}%)؛ يجرّب القطع بحرية ويتعلّم من رجوعها اللطيف. يُنصح بتسمية الأشكال معه بصوت مرتفع والإشارة إلى الأضلاع والزوايا.`
    );
  }

  // أقوى وأضعف شكل
  const ranked = MASTERY_SHAPES.map((s) => ({ s, st: a.shapeStats[s] }))
    .filter((x) => x.st && x.st.attempts >= 1)
    .map((x) => ({ ...x, acc: pctOf(x.st.correct, x.st.attempts) }))
    .sort((p, q) => q.acc - p.acc);
  if (ranked.length >= 2) {
    const best = ranked[0];
    const worst = ranked[ranked.length - 1];
    if (best.acc > worst.acc) {
      notes.push(
        `أفضل أداء كان مع شكل "${SHAPES[best.s].name}" (${best.acc}%)، بينما يحتاج شكل "${SHAPES[worst.s].name}" (${worst.acc}%) إلى مزيد من التدريب؛ يمكن تعزيزه بنشاط حسّي بقطع خشبية حقيقية أو البحث عن هذا الشكل في غرفة الصف.`
      );
    } else {
      notes.push('أداء الطفل متوازن بين الأشكال المختلفة دون صعوبة خاصة بشكل معيّن.');
    }
  }

  // السقالات
  const hintsPerLevel = completed ? a.hints / Math.max(1, a.levelsCompleted) : a.hints;
  if (a.hints === 0) {
    notes.push('أنجز الطفل المهام باستقلالية تامة دون طلب مساعدة، ما يدل على عمله ضمن مستواه الفعلي بثقة.');
  } else if (hintsPerLevel <= 1) {
    notes.push(
      `استفاد الطفل من التلميحات بشكل محدود (${a.hints} تلميح)، وهي سقالة مناسبة ضمن "منطقة النمو القريبة" لفيجوتسكي تُسحب تدريجياً مع تقدّمه.`
    );
  } else {
    notes.push(
      `اعتمد الطفل على التلميحات بدرجة ملحوظة (${a.hints} تلميح)؛ يُنصح بأن تقدّم المعلمة دعماً لفظياً مباشراً ("انظر… كم ضلعاً لهذا الشكل؟") قبل التلميح المرئي، أو العودة لمرحلة أسهل مؤقتاً.`
    );
  }

  // التوصية
  if (tier) {
    const idx = TIERS.findIndex((t) => t.id === tier.id);
    const tierDone = LEVELS.filter((l) => l.tier === tier.id && progress[l.id]).length;
    if (firstTry >= 80 && tierDone >= 4 && idx < TIERS.length - 1) {
      notes.push(`التوصية: الطفل مستعد للانتقال إلى مرحلة "${TIERS[idx + 1].name}" لرفع مستوى التحدّي.`);
    } else if (firstTry < 50 && idx > 0) {
      notes.push(`التوصية: يُفضَّل التدرّب أولاً في مرحلة "${TIERS[idx - 1].name}" لبناء الثقة ثم العودة.`);
    } else {
      notes.push(`التوصية: الاستمرار في مرحلة "${tier.name}" مع التشجيع اللفظي والاحتفاء بالإنجاز.`);
    }
  }
  // التمييز البصري (القطع الزائدة)
  if (a.distractorLevels > 0) {
    const perLevel = (a.distractorDrops || 0) / a.distractorLevels;
    notes.push(
      perLevel < 0.5
        ? 'ميّز الطفل القطع الزائدة وتركها جانباً دون محاولة وضعها، ما يدل على تمييز بصري دقيق بين الأشكال المتشابهة (كالدائرة ونصف الدائرة).'
        : `حاول الطفل وضع القطع الزائدة ${a.distractorDrops} مرة؛ يُنصح بنشاط "ما الشكل المختلف؟" لتعزيز التمييز البصري.`
    );
  }
  if (a.turnLevels > 0) {
    notes.push(
      `لُعب ${a.turnLevels} مستوى بنمط التناوب الثنائي، ما يدعم اللعب التعاوني (تصنيف بارتن) ومهارات انتظار الدور والمشاركة.`
    );
  }
  notes.push(`مدة اللعب النشط: ${formatTime(a.playSeconds)}، وأخذ الطفل ${a.breaksTaken} استراحة لعيونه.`);
  return notes;
}

function buildReportText(game) {
  const a = game.analytics;
  const tier = getTier(game.tierId);
  const lines = [
    'تقرير جلسة لعب — المهندس الصغير: جسر الغابة',
    `التاريخ: ${new Date().toLocaleString('ar-SA')}`,
    '',
    `المرحلة العمرية المختارة: ${tier ? `${tier.name} (${tier.ages})` : '—'}`,
    `المستويات المنجزة: ${Object.keys(game.progress).length} من ${game.totalLevels}`,
    `مجموع النجوم: ${game.totalStars} من ${game.totalLevels * 3}`,
    `دقة المحاولة الأولى: ${pctOf(a.firstTry, a.placed)}%`,
    `الدقة العامة: ${pctOf(a.correct, a.attempts)}% (${a.correct} صحيحة من ${a.attempts} محاولة)`,
    `التلميحات المستخدمة: ${a.hints} (منها ${a.autoHints} تلقائية)`,
    `وقت اللعب النشط: ${formatTime(a.playSeconds)}`,
    `الاستراحات: ${a.breaksTaken}`,
    `محاولات وضع القطع الزائدة (التمييز): ${a.distractorDrops || 0}`,
    `نمط اللعب: ${game.players === 2 ? 'تناوب ثنائي (تعاوني)' : 'فردي'}`,
    '',
    'إتقان الأشكال:',
    ...MASTERY_SHAPES.map((s) => {
      const st = a.shapeStats[s];
      return `- ${SHAPES[s].name}: ${pctOf(st.correct, st.attempts)}% (${st.correct}/${st.attempts})`;
    }),
    '',
    'المستويات:',
    ...LEVELS.map((l) => `- ${getTier(l.tier).name} / ${l.numInTier}. ${l.title}: ${game.progress[l.id] ? '★'.repeat(game.progress[l.id]) : 'لم يُنجز'}`),
    '',
    'الملاحظة التقويمية:',
    ...buildEvaluation(a, game.progress, game.tierId).map((n) => `• ${n}`),
  ];
  return lines.join('\n');
}

// ---------------------------------------------------------------------
function Kpi({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card border-b-4 p-3 sm:p-4 flex items-center gap-3">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: color + '22', color }}>
        <Icon className="w-7 h-7" />
      </div>
      <div className="min-w-0">
        <div className="text-xs sm:text-sm font-bold text-slate-500">{label}</div>
        <div className="font-display font-extrabold text-xl sm:text-2xl text-ink leading-tight">{value}</div>
        {sub && <div className="text-xs text-slate-400 font-bold">{sub}</div>}
      </div>
    </div>
  );
}

function VoiceRow() {
  const [on, setOn] = useState(voice.isEnabled());
  const ok = voice.available();
  return (
    <div className="card border-b-4 p-3 flex flex-wrap items-center gap-3">
      <div className="w-11 h-11 rounded-2xl bg-sky/15 text-sky flex items-center justify-center">
        <Mic className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-[180px]">
        <div className="font-display font-extrabold text-ink">الراوي الصوتي (نطق التوجيهات وأسماء الأشكال)</div>
        <div className="text-xs font-bold text-slate-400">
          {ok ? 'يوجد صوت عربي على هذا الجهاز ✓' : 'لا يوجد صوت عربي مثبت على هذا الجهاز — يعمل تلقائياً على الآيباد والجوال'}
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          voice.setEnabled(!on);
          setOn(!on);
          if (!on) setTimeout(() => voice.speak('مرحباً! أنا أرنوب المهندس'), 50);
        }}
        className={`btn3d text-base ${on ? 'btn-green' : 'btn-white'}`}
      >
        {on ? 'مفعّل' : 'متوقف'}
      </button>
    </div>
  );
}

function ReportTab() {
  const game = useGame();
  const a = game.analytics;
  const tier = getTier(game.tierId);
  const [confirmReset, setConfirmReset] = useState(false);
  const notes = useMemo(() => buildEvaluation(a, game.progress, game.tierId), [a, game.progress, game.tierId]);

  const exportReport = () => {
    sound.click();
    const blob = new Blob(['﻿' + buildReportText(game)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `تقرير-المهندس-الصغير-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi icon={Users} label="المرحلة العمرية" value={tier ? tier.name : '—'} sub={tier?.ages} color="#CE82FF" />
        <Kpi icon={Trophy} label="المستويات المنجزة" value={`${Object.keys(game.progress).length} / ${game.totalLevels}`} sub={`${game.totalStars} نجمة`} color="#FFC800" />
        <Kpi icon={Target} label="دقة المحاولة الأولى" value={`${pctOf(a.firstTry, a.placed)}%`} sub={`الدقة العامة ${pctOf(a.correct, a.attempts)}%`} color="#58CC02" />
        <Kpi icon={CheckCircle2} label="تركيبات صحيحة" value={a.correct} sub={`من ${a.attempts} محاولة`} color="#1CB0F6" />
        <Kpi icon={Clock} label="وقت اللعب النشط" value={formatTime(a.playSeconds)} color="#FF9600" />
        <Kpi icon={Lightbulb} label="التلميحات" value={a.hints} sub={`${a.autoHints} تلقائية`} color="#E5B400" />
        <Kpi icon={Eye} label="استراحات العيون" value={a.breaksTaken} sub={`كل ${BREAK_AFTER_SECONDS / 60} د أو ${BREAK_AFTER_LEVELS} مستويات`} color="#46A302" />
        <Kpi icon={BarChart3} label="أفضل سلسلة" value={game.bestStreak} sub="مستويات متتالية" color="#FF4B4B" />
        <Kpi
          icon={Filter}
          label="التمييز (القطع الزائدة)"
          value={a.distractorLevels ? `${a.distractorDrops || 0} محاولة` : '—'}
          sub={a.distractorLevels ? `في ${a.distractorLevels} مستويات عبقرية` : 'يظهر في مرحلة المهندس العبقري'}
          color="#CE82FF"
        />
        <Kpi icon={Users} label="نمط اللعب" value={game.players === 2 ? 'تناوب ثنائي' : 'فردي'} sub={`${a.turnLevels || 0} مستوى تعاوني`} color="#1899D6" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* إتقان الأشكال */}
        <div className="card border-b-4 p-4">
          <h3 className="font-display font-extrabold text-lg text-ink mb-3">إتقان الأشكال الهندسية</h3>
          <div className="space-y-3">
            {MASTERY_SHAPES.map((s) => {
              const st = a.shapeStats[s];
              const p = pctOf(st.correct, st.attempts);
              return (
                <div key={s} className="flex items-center gap-3">
                  <ShapeIcon shape={s} size={34} />
                  <div className="flex-1">
                    <div className="flex justify-between text-sm font-bold">
                      <span>{SHAPES[s].name}</span>
                      <span className="text-slate-500">
                        {st.attempts ? `${p}% · ${st.correct}/${st.attempts}` : 'لم يُجرَّب بعد'}
                      </span>
                    </div>
                    <div className="h-4 rounded-full bg-slate-100 overflow-hidden mt-1">
                      <motion.div
                        className="h-full rounded-full relative"
                        style={{ background: SHAPES[s].color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${st.attempts ? Math.max(4, p) : 0}%` }}
                        transition={{ duration: 0.8 }}
                      >
                        <div className="absolute top-1 right-2 left-2 h-1 rounded-full bg-white/40" />
                      </motion.div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* التقدم حسب المرحلة */}
        <div className="card border-b-4 p-4">
          <h3 className="font-display font-extrabold text-lg text-ink mb-3">التقدّم في المراحل</h3>
          <div className="space-y-3">
            {TIERS.map((t) => {
              const lv = LEVELS.filter((l) => l.tier === t.id);
              return (
                <div key={t.id}>
                  <div className="flex justify-between text-sm font-bold mb-1">
                    <span style={{ color: t.lip }}>
                      {t.name} <span className="text-slate-400">({t.ages})</span>
                    </span>
                    <span className="text-slate-500">{lv.filter((l) => game.progress[l.id]).length}/5</span>
                  </div>
                  <div className="flex gap-1.5">
                    {lv.map((l) => (
                      <div
                        key={l.id}
                        className="flex-1 rounded-xl border-2 border-b-4 py-1 flex justify-center"
                        style={{
                          background: game.progress[l.id] ? t.soft : '#F8FAFC',
                          borderColor: game.progress[l.id] ? t.color : '#E2E8F0',
                        }}
                        title={l.title}
                      >
                        {[0, 1, 2].map((i) => (
                          <StarIcon key={i} filled={i < (game.progress[l.id] || 0)} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* الملاحظة التقويمية */}
      <div className="rounded-3xl border-2 border-feather/40 border-b-4 bg-[#F1FBE8] p-4">
        <h3 className="font-display font-extrabold text-lg text-feather-lip mb-2">📝 الملاحظة التربوية التقويمية (تُولَّد تلقائياً)</h3>
        <ul className="space-y-2 font-body font-medium text-ink leading-relaxed">
          {notes.map((n, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-feather mt-1">●</span>
              <span>{n}</span>
            </li>
          ))}
        </ul>
      </div>

      <VoiceRow />

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={exportReport} className="btn3d btn-blue text-lg">
          <Download className="w-6 h-6" /> تصدير التقرير
        </button>
        <button type="button" onClick={() => game.previewBreak()} className="btn3d btn-green text-lg">
          <Eye className="w-6 h-6" /> معاينة تنبيه الاستراحة
        </button>
        <button
          type="button"
          onClick={() => {
            sound.click();
            if (confirmReset) {
              game.resetSession();
              setConfirmReset(false);
              game.setTeacherOpen(false);
            } else {
              setConfirmReset(true);
              setTimeout(() => setConfirmReset(false), 4000);
            }
          }}
          className={`btn3d text-lg ${confirmReset ? 'btn-berry' : 'btn-white'}`}
        >
          <RotateCcw className="w-6 h-6" />
          {confirmReset ? 'اضغطي مرة أخرى للتأكيد' : 'إعادة ضبط الجلسة'}
        </button>
      </div>
      <p className="text-xs text-slate-400 font-bold">
        🔒 جميع البيانات محفوظة محلياً على هذا الجهاز فقط (localStorage) ولا تُرسل لأي جهة خارجية.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------
// بطاقة اللعبة والأساس النظري
// ---------------------------------------------------------------------
function Section({ title, color = '#1CB0F6', children }) {
  return (
    <div className="card border-b-4 p-4">
      <h3 className="font-display font-extrabold text-lg mb-2" style={{ color }}>
        {title}
      </h3>
      <div className="font-body font-medium text-ink leading-relaxed text-[15px] space-y-1.5">{children}</div>
    </div>
  );
}
const Li = ({ children }) => (
  <div className="flex gap-2">
    <span className="text-slate-300">◆</span>
    <span>{children}</span>
  </div>
);

function GameCardTab() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['اسم اللعبة', 'المهندس الصغير: جسر الغابة', '#58CC02'],
          ['نوع اللعب', 'بنائي · حل مشكلات · ذو قواعد مبسطة', '#FF9600'],
          ['الفئة العمرية', '3 – 6 سنوات (3 مراحل)', '#CE82FF'],
          ['عدد اللاعبين ومدة اللعب', 'فردي أو طفلان بالتناوب · 10–15 دقيقة', '#1CB0F6'],
        ].map(([k, v, c]) => (
          <div key={k} className="rounded-2xl p-3 text-white border-b-[6px]" style={{ background: c, borderColor: 'rgba(0,0,0,0.15)' }}>
            <div className="text-xs font-bold opacity-90">{k}</div>
            <div className="font-display font-extrabold text-lg leading-snug">{v}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Section title="🎯 الهدف العام" color="#46A302">
          <p>
            أن يتعرّف الطفل على الأشكال الهندسية الأساسية (المربع، المستطيل، المثلث، نصف الدائرة، شبه المنحرف) ويميّزها
            ويطابقها لبناء جسر متكامل، بما ينمّي التفكير المكاني ومهارات حل المشكلات والتآزر البصري الحركي.
          </p>
        </Section>
        <Section title="✅ الأهداف السلوكية المتوقعة" color="#46A302">
          <Li>أن يسمّي الطفل الشكل الهندسي عند الإشارة إليه (يسمع اسمه من الراوي عند لمس القطعة).</Li>
          <Li>أن يطابق القطعة مع الفراغ المناسب في المخطط بدقة لا تقل عن 80%.</Li>
          <Li>أن يميّز بين شكلين متشابهين (الدائرة ونصف الدائرة).</Li>
          <Li>أن يكمل نمطاً متكرراً بسيطاً (مثلث – مربع – مثلث – ؟).</Li>
          <Li>أن يسحب القطعة ويضعها بدقة (المهارات الحركية الدقيقة).</Li>
          <Li>أن يعيد المحاولة بمثابرة دون إحباط عند عدم التطابق.</Li>
        </Section>

        <Section title="🧠 الأساس النظري" color="#A560E8">
          <p>
            <b>بياجيه:</b> طفل الروضة في المرحلة ما قبل العمليات (2–7 سنوات) يبني المفاهيم عبر التفاعل الحسي المباشر. اللعبة
            لعب بنائي يمرّ فيه الطفل بالتمثّل والمواءمة: حين لا تناسب القطعة يحدث "اختلال توازن" يدفعه لتعديل تصوّره حتى يصل
            إلى التوازن.
          </p>
          <p>
            <b>فيجوتسكي:</b> التلميح الذكي يمثّل "السقالات" داخل منطقة النمو القريبة؛ يظهر تلقائياً بعد محاولتين ثم يختفي
            بمجرد النجاح، ودور المعلمة وسيط يطرح الأسئلة وتسمية الأشكال (اللغة أداة تفكير).
          </p>
          <p>
            <b>منتسوري:</b> "التحكم في الخطأ" مدمج في المادة نفسها: القطعة الخاطئة لا تثبت وتعود بلطف فيصحّح الطفل ذاته دون
            حكم من الكبار، مع التدرّج من المحسوس (ألوان مطابقة) إلى المجرد (مخطط صامت) وحرية الاختيار في بيئة مُعدّة.
          </p>
          <p>
            <b>التعزيز الإيجابي:</b> النجوم والملصقات وعبارات المدح تعزيز فوري يرفع الدافعية دون أي عقاب. النجوم تكافئ
            الاستقلالية لا "عدم الخطأ": الخطأ مسموح بحدود، والمساعدة التلقائية لا تُنقص النجوم.
          </p>
        </Section>

        <Section title="🧩 تصنيف اللعب" color="#A560E8">
          <Li>
            <b>حسب المحتوى (بياجيه / سميلانسكي):</b> لعب بنائي — يبني الطفل كلاً (الجسر) من أجزاء (الأشكال)، مع عناصر لعب ذي
            قواعد مبسطة (قطعة لكل فراغ) تناسب نهاية مرحلة الروضة.
          </Li>
          <Li>
            <b>حسب البعد الاجتماعي (بارتن):</b> لعب فردي، أو تعاوني بالتناوب عبر وضع "نلعب بالتناوب" حيث يضع كل طفل قطعة ثم ينتظر
            دوره.
          </Li>
          <Li>
            <b>حسب الوظيفة:</b> لعب معرفي (تمييز وتصنيف وأنماط) وحركي دقيق (السحب والإفلات) ولغوي (تسمية الأشكال بالراوي الصوتي).
          </Li>
        </Section>

        <Section title="🏛️ الأسس والعوامل المراعاة" color="#A560E8">
          <Li>
            <b>نفسية:</b> الأمن النفسي (لا علامات خطأ ولا خسارة)، الحاجة للإنجاز، الدافعية الذاتية، شخصية محبّبة (أرنوب).
          </Li>
          <Li>
            <b>تربوية:</b> التعلّم النشط، التدرّج في الصعوبة، التغذية الراجعة الفورية، ربط الرياضيات بقصة.
          </Li>
          <Li>
            <b>اجتماعية:</b> وضع التناوب الثنائي (انتظار الدور والمشاركة)، الحوار مع المعلمة، الاحتفاء الجماعي بعبور الجسر.
          </Li>
          <Li>
            <b>عوامل ذاتية:</b> العمر والنضج المعرفي، المهارات الحركية الدقيقة، عدم إتقان القراءة بعد (لذا تُنطق كل التوجيهات
            صوتياً)، الفروق الفردية (3 مراحل عمرية).
          </Li>
          <Li>
            <b>عوامل بيئية:</b> بيئة الروضة والأجهزة المتاحة، دور المعلمة، اللغة والثقافة العربية، الوقت المتاح.
          </Li>
        </Section>

        <Section title="🧰 الأدوات والخامات" color="#CC7800">
          <Li>جهاز لوحي أو حاسوب أو سبورة تفاعلية (اللعبة تعمل باللمس والفأرة دون إنترنت بعد التحميل).</Li>
          <Li>نسخة ورقية مساندة: قطع كرتونية/خشبية كبيرة ملوّنة بالأشكال الخمسة ولوحة مخطط الجسر.</Li>
          <Li>دمية أرنب أو بطاقة "أرنوب المهندس" للتهيئة القصصية.</Li>
        </Section>

        <Section title="📜 قواعد اللعب وخطواته" color="#CC7800">
          <Li>1. تختار المعلمة (أو الطفل) المرحلة العمرية المناسبة.</Li>
          <Li>2. يختار الطفل مستوى من خريطة الغابة.</Li>
          <Li>3. يتأمّل مخطط الجسر ويلاحظ الفراغات وأشكالها.</Li>
          <Li>4. يسحب القطعة إلى الفراغ، أو يلمس القطعة ثم يلمس الفراغ.</Li>
          <Li>5. القطعة المناسبة تثبت مع صوت وتشجيع، وغير المناسبة تعود بلطف ليجرّب غيرها.</Li>
          <Li>6. عند اكتمال الجسر يضغط "انطلق!" فيعبر أرنوب ويجمع الجزر.</Li>
          <Li>7. يحصل على نجوم وملصق في دفتره، وينتقل للمستوى التالي.</Li>
        </Section>

        <Section title="👩‍🏫 دور المعلمة" color="#1899D6">
          <Li>
            <b>قبل اللعب:</b> تهيئة قصصية عن أرنوب والنهر، عرض أشكال حقيقية وتسميتها، اختيار المرحلة المناسبة لكل طفل وتجهيز
            الجهاز والصوت.
          </Li>
          <Li>
            <b>أثناء اللعب:</b> الملاحظة الهادفة، التشجيع اللفظي، أسئلة مفتوحة ("ما اسم هذا الشكل؟ كم ضلعاً له؟")، تقديم الدعم
            عند الحاجة وسحبه تدريجياً، وعدم الحل نيابة عن الطفل.
          </Li>
          <Li>
            <b>بعد اللعب:</b> مراجعة لوحة المعلمة، حوار تأملي ("أي شكل كان الأصعب؟")، نشاط امتدادي ببناء جسر بالمكعبات،
            وتسجيل الملاحظات في ملف الطفل.
          </Li>
        </Section>

        <Section title="🧒 دور الطفل" color="#1899D6">
          <Li>مستكشف نشط يجرّب ويلاحظ ويصحّح ذاته.</Li>
          <Li>يتخذ القرار في اختيار القطعة ومكانها.</Li>
          <Li>يسمّي الأشكال ويعبّر عمّا فعله.</Li>
          <Li>في وضع التناوب: ينتظر دوره، يساعد زميله بالكلام لا باليد، ويحتفل بالإنجاز المشترك.</Li>
        </Section>

        <Section title="📊 تقويم تعلّم الطفل" color="#D93636">
          <Li>ملاحظة مباشرة باستخدام بطاقة ملاحظة (يسمّي / يطابق / يميّز / يكمل النمط).</Li>
          <Li>بيانات لوحة المعلمة: دقة المحاولة الأولى، إتقان كل شكل، التلميحات، الوقت.</Li>
          <Li>أسئلة شفهية بعد اللعب ونشاط تطبيقي بالمكعبات الحقيقية.</Li>
        </Section>

        <Section title="🔧 تعديلات حسب قدرات الأطفال" color="#D93636">
          <Li>
            <b>للتيسير:</b> مرحلة "المستكشف الصغير" بظلال ملوّنة مطابقة، زر المساعدة، اللمس بدل السحب، عدد قطع أقل.
          </Li>
          <Li>
            <b>لرفع الصعوبة:</b> مرحلة "المهندس العبقري" بمخططات خشبية صامتة، قطع مشتّتة، أنماط متكررة، ومطالبة الطفل بتسمية
            الشكل قبل وضعه.
          </Li>
        </Section>

        <Section title="🛡️ إجراءات السلامة" color="#46A302">
          <Li>تنبيه استراحة العيون تلقائياً بعد 5 دقائق لعب متواصل أو 4 مستويات (قاعدة 20 ثانية للنظر بعيداً وتمديد اليدين).</Li>
          <Li>لا إعلانات ولا روابط خارجية ولا جمع بيانات؛ الحفظ محلي على الجهاز فقط.</Li>
          <Li>لا أصوات مخيفة ولا عقاب ولا علامات خطأ حمراء — أمان نفسي كامل.</Li>
          <Li>أزرار كبيرة (56 بكسل فأكثر) وألوان عالية التباين وزر كتم الصوت، وتوجيهات مسموعة لا تتطلب القراءة.</Li>
          <Li>إشراف المعلمة، وجلسة قصيرة، ومسافة مناسبة من الشاشة.</Li>
          <Li>في النسخة الورقية: قطع كبيرة لا تُبلع، حواف مستديرة، خامات غير سامة.</Li>
        </Section>
      </div>
    </div>
  );
}

export default function TeacherDashboard() {
  const game = useGame();
  const [tab, setTab] = useState('report');

  return (
    <motion.div
      className="fixed inset-0 z-[80] bg-slate-900/50 backdrop-blur-[2px] flex items-stretch sm:items-center justify-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => game.setTeacherOpen(false)}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#F7FAFC] w-full max-w-6xl sm:rounded-3xl border-2 border-slate-200 border-b-[8px] flex flex-col max-h-[100dvh] sm:max-h-[94dvh] overflow-hidden"
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 40, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        style={{ userSelect: 'text' }}
      >
        <div className="flex items-center gap-3 px-4 sm:px-6 py-3 bg-white border-b-2 border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-sky/15 text-sky flex items-center justify-center">
            <BookOpen className="w-7 h-7" />
          </div>
          <div className="flex-1">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink leading-tight">لوحة المعلمة</h2>
            <p className="text-xs sm:text-sm font-bold text-slate-400">مقرر علم نفس اللعب · تقويم ومتابعة الطفل</p>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.click();
              game.setTeacherOpen(false);
            }}
            className="btn3d btn-white !px-3 w-[56px]"
            aria-label="إغلاق"
          >
            <X className="w-7 h-7" />
          </button>
        </div>

        <div className="flex gap-2 px-4 sm:px-6 pt-3">
          {[
            ['report', 'تقرير الجلسة', BarChart3],
            ['card', 'بطاقة اللعبة والأساس النظري', BookOpen],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                sound.click();
                setTab(id);
              }}
              className={`flex-1 sm:flex-none min-h-[52px] px-4 rounded-2xl border-2 border-b-4 font-display font-extrabold text-sm sm:text-lg flex items-center justify-center gap-2 transition ${
                tab === id ? 'bg-sky text-white border-sky-lip' : 'bg-white text-slate-500 border-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0 scroll-soft px-4 sm:px-6 py-4">{tab === 'report' ? <ReportTab /> : <GameCardTab />}</div>
      </motion.div>
    </motion.div>
  );
}
