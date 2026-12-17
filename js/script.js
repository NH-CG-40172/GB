// ===== Green Berets 装備アンケート =====

// プレートキャリアごとの一言
const COMMENTS = {
  'LV120':    'ナウくていいね！',
  'FCPC V5':  'これで流行りにのろう！',
  'JPC2.0':   '安定で間違いない！',
  'AVS MVAB': 'ゲイ！最高！'
};

const IMAGES = {
  'LV120':'img/lv120.png', 'JPC2.0':'img/jpc2.png',
  'AVS MVAB':'img/avs.png', 'FCPC V5':'img/fcpc.png',
  'PRC163':'img/prc163.png', 'MPU5':'img/mpu5.png'
};

const reduce   = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $        = id => document.getElementById(id);
const form     = $('survey-form');
const submitBtn= $('submit-btn');
const countEl  = $('count');
const survey   = $('screen-survey');
const result   = $('screen-result');
const sleep    = ms => new Promise(r=>setTimeout(r,ms));

/* ---------- 起動シーケンス ---------- */
async function boot(){
  const box=$('boot'), log=$('boot-log'), bar=$('boot-bar');
  if(reduce){box.classList.add('is-done');start();return;}
  const lines=[
    '> INITIALIZING FIELD SURVEY...',
    '> LINK: SATCOM ........ OK',
    '> GPS LOCK ............ OK',
    '> LOADING GEAR DATA ... OK',
    '> AUTH: GREEN BERETS',
    '> ALL SYSTEMS GO.'
  ];
  for(let i=0;i<lines.length;i++){
    for(const ch of lines[i]){ log.textContent+=ch; await sleep(12); }
    log.textContent+='\n';
    bar.style.width=((i+1)/lines.length*100)+'%';
    await sleep(110);
  }
  await sleep(250);
  box.classList.add('is-done');
  start();
}
// クリックで起動スキップ
$('boot').addEventListener('click',()=>{ $('boot').classList.add('is-done'); start(); });

let started=false;
function start(){
  if(started) return; started=true;
  document.body.classList.add('is-ready');
}

/* ---------- スクロールで出現 ---------- */
const io = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target);} });
},{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* ---------- 座標がランダムに変化 ---------- */
function rnd(a,b){return Math.floor(Math.random()*(b-a+1))+a}
setInterval(()=>{
  document.querySelectorAll('[data-coord]').forEach(el=>{
    el.textContent=`N 35°${rnd(10,11)}'${String(rnd(0,59)).padStart(2,'0')}" / E 136°${rnd(54,55)}'${String(rnd(0,59)).padStart(2,'0')}"`;
  });
},900);

/* ---------- 選択状態 ---------- */
let lastCount=0;
function update(){
  document.querySelectorAll('.card input').forEach(i=>{
    i.closest('.card').classList.toggle('is-checked', i.checked);
  });
  const n = form.querySelectorAll('input:checked').length;
  if(n!==lastCount){
    countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump');
    if(n===2 && lastCount<2){ submitBtn.classList.remove('ready'); void submitBtn.offsetWidth; submitBtn.classList.add('ready'); }
  }
  lastCount=n;
  countEl.textContent = n;
  submitBtn.disabled = n < 2;
}
form.addEventListener('change', e=>{
  // ロックオン演出を毎回再生
  const card=e.target.closest('.card');
  if(card){ card.classList.remove('is-checked'); void card.offsetWidth; }
  update();
});

/* ---------- 画面切り替え ---------- */
function show(next, dir){
  [survey,result].forEach(s=>s.classList.remove('is-active','enter-right','enter-left'));
  next.classList.add('is-active', dir === 'right' ? 'enter-right' : 'enter-left');
  window.scrollTo(0,0);
}

/* ---------- タイプライター ---------- */
async function typeText(el,text,speed=55){
  el.classList.add('typing'); el.textContent='';
  for(const ch of text){ el.textContent+=ch; await sleep(speed); }
  el.classList.remove('typing');
}

/* ---------- 送信演出 ---------- */
async function transmit(){
  if(reduce) return;
  const ov=$('transmit'), bar=$('tx-bar'), freq=$('freq');
  bar.style.width='0'; ov.classList.add('is-on');
  for(let i=1;i<=10;i++){
    freq.textContent=`FREQ ${(30+Math.random()*60).toFixed(3)} MHz`;
    bar.style.width=(i*10)+'%';
    await sleep(110);
  }
  await sleep(150);
  ov.classList.remove('is-on');
}

form.addEventListener('submit', async e=>{
  e.preventDefault();
  const carrier = form.querySelector('input[name="carrier"]:checked');
  const radio   = form.querySelector('input[name="radio"]:checked');
  if(!carrier || !radio) return;
  submitBtn.disabled=true;

  await transmit();

  const c = carrier.value, r = radio.value;
  $('res-carrier').textContent = c;
  $('res-radio').textContent   = r;
  const ci=$('res-carrier-img'), ri=$('res-radio-img');
  ci.src=IMAGES[c]; ci.alt=c;
  ri.src=IMAGES[r]; ri.alt=r;

  const comment=$('comment');
  comment.textContent = COMMENTS[c] || '';
  comment.classList.remove('pop'); void comment.offsetWidth; comment.classList.add('pop');

  result.querySelectorAll('.card').forEach(el=>{ el.style.animation='none'; void el.offsetWidth; el.style.animation=''; });
  const stamp=$('stamp'); stamp.classList.remove('hit'); void stamp.offsetWidth; stamp.classList.add('hit');

  show(result,'right');
  submitBtn.disabled=false;
  if(!reduce){ const t=result.querySelector('.type'); typeText(t,t.dataset.type); }
});

$('back-btn').addEventListener('click', ()=> show(survey,'left'));

update();
boot();
