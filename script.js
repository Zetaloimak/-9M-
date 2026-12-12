const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== ตั้งค่า (แก้ตัวเลขตรงนี้ได้) =====
const CFG = {
  GATE: 100, // จำนวนครั้งที่ต้องกดก่อนเปิดจดหมาย
  NGO: 100, // จำนวนครั้งที่ต้องง้อ
  LOVE: 20, // ครบจำนวนนี้จะขึ้นข้อความพิเศษที่ปุ่มบอกรัก
  OPEN_DELAY: 1900, // เวลารอให้อนิเมชันเปิดซองเล่นจบ (ms)
  NO_START: 20, // ขนาดฟอนต์เริ่มต้นของปุ่ม "ม่ายอ่ะะ" (px)
  NO_MIN: 10, // ขนาดที่เล็กที่สุด (px)
  NO_STEP: 2, // ลดทีละกี่ px ต่อการกด
};

const SAD_TITLE = 'ม่ายร้ากกานแย้วหยออ🥺';
const HEARTS = ['💗', '💖', '💕', '💞', '🌸', '💘'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ===== หัวใจ =====
const layer = $('hearts');

function floatHeart() {
  const h = document.createElement('span');
  h.className = 'float';
  h.textContent = pick(HEARTS);
  h.style.left = `${Math.random() * 100}%`;
  h.style.fontSize = `${14 + Math.random() * 22}px`;
  h.style.setProperty('--d', `${7 + Math.random() * 6}s`);
  layer.append(h);
  setTimeout(() => h.remove(), 13000);
}

function burst(n = 30) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const h = document.createElement('span');
    h.className = 'burst';
    h.textContent = pick(HEARTS);
    const angle = Math.random() * Math.PI * 2;
    const dist = 100 + Math.random() * 180;
    h.style.setProperty('--x', `${Math.cos(angle) * dist}px`);
    h.style.setProperty('--y', `${Math.sin(angle) * dist}px`);
    document.body.append(h);
    setTimeout(() => h.remove(), 1200);
  }
}

if (!reduceMotion) setInterval(floatHeart, 450);

// ===== สลับหน้า =====
const STEPS = [
  'step-intro',
  'step-love',
  'step-gate',
  'step-final',
  'step-ngo',
  'step-ask',
  'step-forgiven',
];

document.querySelectorAll('h1, h2').forEach((h) => (h.tabIndex = -1));

function showStep(id) {
  STEPS.forEach((s) => $(s).classList.toggle('active', s === id));
  $(id).querySelector('h1, h2')?.focus({ preventScroll: true });
}

const openEnv = (el) => el.classList.add('open');
const closeEnv = (el) => el.classList.remove('open');

// ===== หน้าเปิดเว็บ: ต้องเปิดจดหมายก่อน =====
const intro = $('envelope-intro');
intro.addEventListener(
  'click',
  () => {
    openEnv(intro);
    burst(30);
    setTimeout(() => showStep('step-love'), CFG.OPEN_DELAY);
  },
  { once: true }
);

// ===== ขั้นที่ 1: ถามว่ารักไหม =====
const btnYes = $('btn-yes');
const btnNo = $('btn-no');
const btnSure = $('btn-sure');
const stepLove = $('step-love');
const loveTitle = $('love-title');
const LOVE_TITLE = loveTitle.textContent;
let noSize = CFG.NO_START;

btnYes.addEventListener('click', () => {
  burst(40);
  showStep('step-gate');
});

btnNo.addEventListener('click', () => {
  // ยังไม่เล็กที่สุด: ลดปุ่ม "ม่ายอ่ะะ" และขยายปุ่ม "รัก"
  if (noSize > CFG.NO_MIN) {
    noSize -= CFG.NO_STEP;
    btnNo.style.fontSize = `${noSize}px`;
    btnYes.style.setProperty('--grow', 1 + (CFG.NO_START - noSize) * 0.03);
    return;
  }

  // เล็กที่สุดแล้ว: ซ่อนปุ่ม เปลี่ยนหัวข้อเป็นข้อความเศร้า และแสดงปุ่ม "ช่าย"
  btnNo.classList.add('hidden');
  stepLove.classList.add('sad');
  loveTitle.textContent = SAD_TITLE;
  btnSure.classList.remove('hidden');
});

btnSure.addEventListener('click', () => showStep('step-ngo'));

// ===== ตัวนับการกด (ใช้ร่วมกันหลายขั้น) =====
function counter({ btn, bar, msg, target, fmt, fx = 3, onDone }) {
  let n = 0;

  const render = () => {
    msg.textContent = fmt(n);
    bar.style.width = `${Math.min(n / target, 1) * 100}%`;
  };

  btn.addEventListener('click', () => {
    if (n >= target) return;
    n++;
    render();
    if (n >= target) {
      btn.disabled = true;
      burst(40);
      onDone?.();
    } else {
      burst(fx);
    }
  });

  return {
    render,
    reset() {
      n = 0;
      btn.disabled = false;
      render();
    },
  };
}

// ===== ซองจดหมาย: ต้องกดให้ครบก่อนเปิด =====
const gateEnv = $('envelope-gate');
const gateC = counter({
  btn: $('btn-gate'),
  bar: $('gate-bar'),
  msg: $('gate-msg'),
  target: CFG.GATE,
  fmt: (n) => `กดรักปายแย้ว ${n}/${CFG.GATE} ครั้ง`,
  onDone: () => {
    openEnv(gateEnv);
    setTimeout(() => showStep('step-final'), CFG.OPEN_DELAY);
  },
});

// ===== ขั้นง้อ =====
const ngoC = counter({
  btn: $('btn-ngo'),
  bar: $('ngo-bar'),
  msg: $('ngo-msg'),
  target: CFG.NGO,
  fmt: (n) => `ง้อไปแล้ว ${n}/${CFG.NGO} ครั้ง`,
  onDone: () => showStep('step-ask'),
});

$('btn-ask-yes').addEventListener('click', () => {
  burst(40);
  showStep('step-forgiven');
});

// ===== ขั้นจดหมาย: ปุ่มบอกรัก =====
const loveBackBtn = $('btn-love-back');
const loveBackMsg = $('love-back-msg');
let loveTaps = 0;

loveBackBtn.addEventListener('click', () => {
  loveTaps++;
  loveBackMsg.classList.add('show');

  if (loveTaps < CFG.LOVE) {
    loveBackMsg.textContent = `${loveTaps}/${CFG.LOVE} 💗`;
    burst(10);
  } else {
    loveBackMsg.textContent = `ร้ากเทอที่ฉุดนายโลกเยยย 💞 ${loveTaps} ครั้ง`;
    burst(25);
  }
});

// ===== กลับไปหน้าแรกและรีเซ็ตทุกอย่าง =====
function resetAll() {
  noSize = CFG.NO_START;
  btnNo.style.fontSize = '';
  btnNo.classList.remove('hidden');
  btnYes.style.removeProperty('--grow');
  btnSure.classList.add('hidden');
  stepLove.classList.remove('sad');
  loveTitle.textContent = LOVE_TITLE;

  closeEnv(gateEnv);
  gateC.reset();
  ngoC.reset();

  loveTaps = 0;
  loveBackMsg.textContent = '';
  loveBackMsg.classList.remove('show');

  showStep('step-love');
}

$('btn-back').addEventListener('click', resetAll);

// ===== เริ่มต้น =====
gateC.render();
ngoC.render();
showStep('step-intro');
