// =====================================================================
// بيانات المستويات — 15 جسراً مصمّماً يدوياً على 3 مراحل عمرية
// نظام الإحداثيات: مسرح منطقي بعرض 1600 وارتفاع 900 (16:9)
// الضفة اليمنى (نقطة انطلاق أرنوب) x ≥ 1320 — الضفة اليسرى (بيت الشجرة) x ≤ 280
// سطح الضفتين وسطح الجسر عند y = 400
// =====================================================================

export const STAGE_W = 1600;
export const STAGE_H = 900;
export const GROUND_Y = 400;
export const BANK_LEFT = 280;
export const BANK_RIGHT = 1320;

// ---------------------------------------------------------------------
// الأشكال الهندسية
// ---------------------------------------------------------------------
export const SHAPES = {
  square: { name: 'مربع', color: '#1CB0F6', lip: '#1899D6' },
  rectangle: { name: 'مستطيل', color: '#FF9600', lip: '#CC7800' },
  semicircle: { name: 'نصف دائرة', color: '#CE82FF', lip: '#A560E8' },
  triangle: { name: 'مثلث', color: '#58CC02', lip: '#46A302' },
  trapezoid: { name: 'شبه منحرف', color: '#FF4B4B', lip: '#D93636' },
  // يُستخدم فقط كقطعة "مُشتِّتة" في مرحلة المهندس العبقري (تمييز الدائرة عن نصفها)
  circle: { name: 'دائرة', color: '#FFC800', lip: '#E5B400' },
};

export const MASTERY_SHAPES = ['square', 'rectangle', 'semicircle', 'triangle', 'trapezoid'];

// ---------------------------------------------------------------------
// قطع الهيكل الإنشائي للجسر
// ---------------------------------------------------------------------
const PILLARS = [540, 800, 1060];
const SPANS = [410, 670, 930, 1190]; // مراكز الألواح بين الدعامات

function buildParts() {
  const p = {};
  // ألواح السطح (مستطيلات)
  SPANS.forEach((c, i) => {
    p[`plank${i}`] = { shape: 'rectangle', x: c - 130, y: GROUND_Y, w: 260, h: 60, layer: 3 };
  });
  // كتل الدعم تحت السطح (مربعات)
  PILLARS.forEach((c, i) => {
    p[`block${i}`] = { shape: 'square', x: c - 50, y: GROUND_Y + 60, w: 100, h: 100, layer: 2 };
  });
  // قواعد الأعمدة داخل النهر (شبه منحرف)
  PILLARS.forEach((c, i) => {
    p[`base${i}`] = { shape: 'trapezoid', x: c - 90, y: GROUND_Y + 160, w: 180, h: 110, layer: 2 };
  });
  // أقواس تحت السطح (نصف دائرة)
  SPANS.forEach((c, i) => {
    p[`arch${i}`] = { shape: 'semicircle', x: c - 80, y: GROUND_Y + 70, w: 160, h: 80, layer: 1 };
  });
  // دعامات مثلثية فوق السطح (جمالون)
  SPANS.forEach((c, i) => {
    p[`truss${i}`] = { shape: 'triangle', x: c - 75, y: GROUND_Y - 100, w: 150, h: 100, layer: 1 };
  });
  return p;
}

const PARTS = buildParts();

// درابزين النمط (منطق الأنماط) — 8 خانات فوق السطح
function railPart(shape, k) {
  const cx = 345 + k * 130;
  if (shape === 'triangle') return { shape, x: cx - 50, y: GROUND_Y - 90, w: 100, h: 90, layer: 1 };
  if (shape === 'square') return { shape, x: cx - 42, y: GROUND_Y - 84, w: 84, h: 84, layer: 1 };
  if (shape === 'semicircle') return { shape, x: cx - 56, y: GROUND_Y - 56, w: 112, h: 56, layer: 1 };
  return { shape, x: cx - 45, y: GROUND_Y - 90, w: 90, h: 90, layer: 1 };
}

// ---------------------------------------------------------------------
// المراحل العمرية
// ---------------------------------------------------------------------
export const TIERS = [
  {
    id: 'explorer',
    name: 'المستكشف الصغير',
    ages: '3 – 4 سنوات',
    difficulty: 'سهل',
    hint: 'color', // ظل ملوّن مطابق للقطعة + أيقونة الشكل
    color: '#58CC02',
    lip: '#46A302',
    soft: '#E8F9D8',
    description: 'أشكال أساسية كبيرة مع ألوان مطابقة تساعد الطفل',
    shapes: ['square', 'rectangle', 'semicircle'],
  },
  {
    id: 'builder',
    name: 'البنّاء الذكي',
    ages: '4 – 5 سنوات',
    difficulty: 'متوسط',
    hint: 'outline', // إطار منقّط ملوّن خفيف
    color: '#1CB0F6',
    lip: '#1899D6',
    soft: '#DDF4FF',
    description: 'أشكال متنوّعة وتلميحات أخف لبناء جسر متين',
    shapes: ['triangle', 'square', 'rectangle', 'trapezoid'],
  },
  {
    id: 'genius',
    name: 'المهندس العبقري',
    ages: '5 – 6 سنوات',
    difficulty: 'تحدٍّ',
    hint: 'silhouette', // مخطط خشبي بلا ألوان + أنماط + قطع مُشتِّتة
    color: '#CE82FF',
    lip: '#A560E8',
    soft: '#F5E6FF',
    description: 'مخططات خشبية صامتة وأنماط متكررة وقطع زائدة للتمييز',
    shapes: ['square', 'rectangle', 'semicircle', 'triangle', 'trapezoid'],
  },
];

// ---------------------------------------------------------------------
// تعريف المستويات
// structure: القطع الموجودة في المخطط | slots: القطع الناقصة التي يكملها الطفل
// rail: نمط الدرابزين (اختياري) | railSlots: مواضع الفراغات في النمط
// distractors: قطع زائدة لا مكان لها (للمستوى العبقري)
// ---------------------------------------------------------------------
const BASE = ['plank0', 'plank1', 'plank2', 'plank3', 'block0', 'block1', 'block2', 'base0', 'base1', 'base2'];
const ARCHES = ['arch0', 'arch1', 'arch2', 'arch3'];
const TRUSSES = ['truss0', 'truss1', 'truss2', 'truss3'];

const RAW_LEVELS = [
  // ===== المستكشف الصغير (3–4) =====
  {
    tier: 'explorer',
    title: 'أول جسر',
    intro: 'ينقص جسري لوح ومربع! ساعدني 🥕',
    structure: [...BASE, ...ARCHES],
    slots: ['plank1', 'block1'],
    sticker: { name: 'وسام المستطيل البرتقالي', icon: 'rectangle', color: '#FF9600' },
  },
  {
    tier: 'explorer',
    title: 'قوس قزح الخشب',
    intro: 'أين نصف الدائرة؟ هيا نبحث معاً!',
    structure: [...BASE, ...ARCHES],
    slots: ['plank2', 'arch1', 'block0'],
    sticker: { name: 'وسام نصف الدائرة', icon: 'semicircle', color: '#CE82FF' },
  },
  {
    tier: 'explorer',
    title: 'جسر الأقواس',
    intro: 'قوسان ولوح… أنت تقدر يا بطل!',
    structure: [...BASE, ...ARCHES],
    slots: ['arch0', 'arch3', 'plank0'],
    sticker: { name: 'وسام الأقواس السحرية', icon: 'semicircle', color: '#A560E8' },
  },
  {
    tier: 'explorer',
    title: 'المربع الأزرق',
    intro: 'المربع أضلاعه متساوية… ابحث عنه!',
    structure: [...BASE, ...ARCHES],
    slots: ['plank3', 'block2', 'arch2'],
    sticker: { name: 'وسام المربع الذهبي', icon: 'square', color: '#1CB0F6' },
  },
  {
    tier: 'explorer',
    title: 'عبور الأصدقاء',
    intro: 'آخر جسر في المرحلة… يلا نكمله!',
    structure: [...BASE, ...ARCHES],
    slots: ['plank1', 'plank2', 'block1'],
    sticker: { name: 'المستكشف الصغير', icon: 'trophy', color: '#58CC02' },
  },

  // ===== البنّاء الذكي (4–5) =====
  {
    tier: 'builder',
    title: 'المثلث القوي',
    intro: 'المثلث يجعل الجسر أقوى! 💪',
    structure: [...BASE, ...TRUSSES],
    slots: ['truss1', 'plank1', 'block1', 'base1'],
    sticker: { name: 'وسام المثلث الأخضر', icon: 'triangle', color: '#58CC02' },
  },
  {
    tier: 'builder',
    title: 'قواعد النهر',
    intro: 'القاعدة شكلها شبه منحرف… عريضة من تحت!',
    structure: [...BASE, ...TRUSSES],
    slots: ['truss0', 'truss2', 'plank2', 'base0'],
    sticker: { name: 'وسام شبه المنحرف', icon: 'trapezoid', color: '#FF4B4B' },
  },
  {
    tier: 'builder',
    title: 'جسر الصنوبر',
    intro: 'خمس قطع… فكّر وين تروح كل وحدة!',
    structure: [...BASE, ...TRUSSES],
    slots: ['plank0', 'plank3', 'block0', 'base2', 'truss3'],
    sticker: { name: 'بنّاء الغابة', icon: 'tree', color: '#46A302' },
  },
  {
    tier: 'builder',
    title: 'برج المراقبة',
    intro: 'مثلثات ومربعات… رتّبها صح!',
    structure: [...BASE, ...TRUSSES],
    slots: ['truss1', 'truss2', 'block1', 'block2', 'base1'],
    sticker: { name: 'وسام البرج المتين', icon: 'square', color: '#1899D6' },
  },
  {
    tier: 'builder',
    title: 'الجسر الكبير',
    intro: 'هذا جسر كبير! نحتاج مهندس ذكي مثلك',
    structure: [...BASE, ...TRUSSES],
    slots: ['plank1', 'plank2', 'truss0', 'base0', 'base2'],
    sticker: { name: 'البنّاء الذكي', icon: 'trophy', color: '#1CB0F6' },
  },

  // ===== المهندس العبقري (5–6) =====
  {
    tier: 'genius',
    title: 'المخطط الخشبي',
    intro: 'المخطط بلا ألوان! انظر للشكل فقط 🔍',
    structure: [...BASE, ...ARCHES],
    slots: ['plank0', 'plank2', 'block0', 'block2', 'arch1'],
    distractors: ['triangle'],
    sticker: { name: 'عين المهندس', icon: 'eye', color: '#CE82FF' },
  },
  {
    tier: 'genius',
    title: 'نمط الدرابزين',
    intro: 'مثلث، مربع، مثلث… ماذا يأتي بعده؟',
    structure: [...BASE],
    rail: ['triangle', 'square', 'triangle', 'square', 'triangle', 'square', 'triangle', 'square'],
    railSlots: [1, 4, 6],
    slots: ['plank1', 'base1'],
    distractors: ['semicircle'],
    sticker: { name: 'سيّد الأنماط', icon: 'pattern', color: '#FFC800' },
  },
  {
    tier: 'genius',
    title: 'أعمدة النهر',
    intro: 'ثلاث قواعد في النهر… لا تخلط الأشكال!',
    structure: [...BASE, ...TRUSSES],
    slots: ['plank1', 'plank2', 'block1', 'base0', 'base1', 'base2'],
    distractors: ['circle'],
    sticker: { name: 'وسام الأعمدة', icon: 'trapezoid', color: '#D93636' },
  },
  {
    tier: 'genius',
    title: 'لغز الأقواس',
    intro: 'نصف دائرة، مثلث، مثلث… أكمل النمط!',
    structure: [...BASE, ...ARCHES],
    rail: ['semicircle', 'triangle', 'triangle', 'semicircle', 'triangle', 'triangle', 'semicircle', 'triangle'],
    railSlots: [2, 3, 6],
    slots: ['arch0', 'block2', 'plank3'],
    distractors: ['trapezoid'],
    sticker: { name: 'حلّال الألغاز', icon: 'puzzle', color: '#FF9600' },
  },
  {
    tier: 'genius',
    title: 'جسر العباقرة',
    intro: 'التحدي الأخير! كل الأشكال معاً 🌟',
    structure: [...BASE, ...ARCHES],
    rail: ['square', 'semicircle', 'triangle', 'square', 'semicircle', 'triangle', 'square', 'semicircle'],
    railSlots: [2, 4],
    slots: ['plank0', 'block1', 'base2', 'arch3'],
    distractors: ['circle'],
    sticker: { name: 'مهندس الغابة', icon: 'crown', color: '#FFC800' },
  },
];

// ---------------------------------------------------------------------
// تجهيز المستويات: تحويل الأسماء إلى قطع بإحداثيات
// ---------------------------------------------------------------------
export const LEVELS = RAW_LEVELS.map((raw, index) => {
  const tierIndex = TIERS.findIndex((t) => t.id === raw.tier);
  const numInTier = index - tierIndex * 5 + 1;
  const parts = {};
  raw.structure.forEach((id) => (parts[id] = { id, ...PARTS[id] }));
  if (raw.rail) {
    raw.rail.forEach((shape, k) => {
      parts[`rail${k}`] = { id: `rail${k}`, ...railPart(shape, k) };
    });
  }
  const slotIds = [...raw.slots, ...(raw.railSlots || []).map((k) => `rail${k}`)];
  const slots = slotIds.map((id) => {
    const part = parts[id] || { id, ...PARTS[id] };
    return { ...part, id };
  });
  const fixed = Object.values(parts).filter((p) => !slotIds.includes(p.id));

  // القطع في الصينية: قطعة لكل فراغ + القطع المشتّتة، مرتبة بترتيب ثابت "مخلوط"
  const pieces = [
    ...slots.map((s, i) => ({ id: `p${i}`, shape: s.shape })),
    ...(raw.distractors || []).map((shape, i) => ({ id: `d${i}`, shape, distractor: true })),
  ];
  const shuffled = pieces
    .map((p, i) => ({ p, k: (i * 7 + index * 3 + 5) % 11 }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.p);

  return {
    id: `L${index + 1}`,
    number: index + 1,
    numInTier,
    tier: raw.tier,
    tierIndex,
    title: raw.title,
    intro: raw.intro,
    hintMode: TIERS[tierIndex].hint,
    fixed,
    slots,
    pieces: shuffled,
    sticker: { id: `S${index + 1}`, ...raw.sticker },
  };
});

export const levelsForTier = (tierId) => LEVELS.filter((l) => l.tier === tierId);
export const getLevel = (id) => LEVELS.find((l) => l.id === id);
export const getTier = (id) => TIERS.find((t) => t.id === id);

// مواضع الجزر الذهبي على الجسر (يجمعها أرنوب أثناء العبور)
export const CARROTS = SPANS.map((c) => ({ x: c, y: GROUND_Y - 150 }));

// ---------------------------------------------------------------------
// عبارات التشجيع (بلا أي لغة سلبية)
// ---------------------------------------------------------------------
export const PRAISE = ['ممتاز!', 'بطل!', 'أحسنت يا مهندس!', 'رائع جداً!', 'واو! 🤩', 'شغل معلّم!', 'يا سلام عليك!'];
export const GENTLE = [
  'قرّبت كثير! جرّب شكل ثاني يا بطل 💛',
  'فكرة حلوة! بس هذا مكانه مو هنا 😊',
  'ولا يهمك! انظر للشكل جيداً وجرّب مرة ثانية 💛',
  'محاولة جميلة! نبحث عن شكل يشبه الفراغ 🔍',
];
export const DISTRACTOR_MSG = 'هذه القطعة ليس لها مكان في جسرنا… ذكي إذا تركتها! 🧠';
