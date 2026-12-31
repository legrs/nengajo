
let msg = ""
//   hash fragmentでmessage inedx.htm#m=base64
function b64urlDecode(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bytes = Uint8Array.from(atob(s), c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
const params = new URLSearchParams(
  location.hash.length > 1 ? location.hash.slice(1) : location.search);
//const to = params.get('to');
if(params.get('m')){
    msg = b64urlDecode(params.get('m')) ;
    //if (to) document.getElementById('dedication').textContent = to + ' 様';
      const el = document.getElementById('message');
      el.textContent = msg;              // innerHTML は使わない
      el.style.display = 'block';
}

/*
vw/vh だとbrowserの拡大がきかないので最初にpxで決め打ち

初回を等倍と思うことにして，localstorageにdevicepixelratioをsaveして，拡大率を推定
(browserzoomが有効にときにreloadできるようにするため)
*/
const cardEl = document.getElementById('card');
let baseDpr = devicePixelRatio;
try {
  const saved = parseFloat(localStorage.getItem('nengajo-base-dpr'));
  if (saved > 0 && saved <= devicePixelRatio) baseDpr = saved;
  else localStorage.setItem('nengajo-base-dpr', devicePixelRatio);
} catch (e) {

}
const PAGE_WIDTH_PT = 283;  // はがき238pt
function fitCard() {
  const zoom = devicePixelRatio / baseDpr;  // zoom rato
    const ratio = 0.94;
  const w = Math.min(innerWidth * ratio, innerHeight * ratio/ 1.41421) * zoom;
  cardEl.style.width = w + 'px';
  cardEl.style.height = (w * 1.41421) + 'px';
  // --u = px/pt
  cardEl.style.setProperty('--u', (w / PAGE_WIDTH_PT) + 'px');
}
fitCard();
let lastDpr = devicePixelRatio;
addEventListener('resize', () => {
  if (devicePixelRatio === lastDpr) fitCard(); // dpr維持かつresize <=> 普通のresize
  lastDpr = devicePixelRatio;
});

//flip
const card = document.getElementById('card');
const faces = [document.getElementById('face-cover'),
               document.getElementById('face-paper')];
let faceIndex = 0;
let flipping = false;
function flip() {
  if (flipping) return;
  flipping = true;
  card.classList.add('flipping');                    // scaleX(0) へ
  setTimeout(() => {
    faces[faceIndex].classList.remove('active');
    faceIndex = 1 - faceIndex;
    faces[faceIndex].classList.add('active');
    card.classList.remove('flipping');               // scaleX(1) へ戻る
    setTimeout(() => flipping = false, 300);
  }, 290);
}

document.getElementById('stage').addEventListener('click', e => {
  if (e.target.id === 'stage') flip();
});
//document.getElementById('btn-flip').addEventListener('click', flip);

// ===== Normal Distribution おみくじ =====
// Box–Muller法
function randn() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const pdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
// 標準正規分布の累積分布関数（誤差関数の近似）
function cdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937
             + t * (-1.821255978 + t * 1.330274429))));
  const p = 1 - pdf(z) * poly;
  return z >= 0 ? p : 1 - p;
}
// 曲線を一度だけ描く（x: -3.6σ〜3.6σ → 10〜290, y: pdf → 54〜6）
const X = z => 150 + z * (140 / 3.6);
const Y = p => 54 - p * (48 / pdf(0));
(function drawCurve() {
  let d = '';
  for (let z = -3.6; z <= 3.601; z += 0.05)
    d += (d ? 'L' : 'M') + X(z).toFixed(1) + ' ' + Y(pdf(z)).toFixed(1);
  let ticks = '';
  for (const z of [-2, -1, 0, 1, 2])
    ticks += `<line x1="${X(z)}" y1="50" x2="${X(z)}" y2="59" stroke="#000" stroke-width:0.5/>`
           + `<text x="${X(z)}" y="70" text-anchor="middle" font-size="12" fill="#000" font-weight:900>${z}</text>`;
  document.getElementById('omikuji-curve').innerHTML =
    `<path d="${d}" fill="none" stroke="#000" stroke-width="1.6"/>`
    + `<line x1="10" y1="54" x2="290" y2="54" stroke="#000" stroke-width="0.8"/>`
    + ticks
    + `<g id="omikuji-marker"></g>`;
})();
let omikujiCount = 0;
document.getElementById('omikuji-btn').addEventListener('click', e => {
  e.stopPropagation();
  const z = randn();
  omikujiCount++;
  const fortune =
    z >= 2 ? '大吉' : z >= 1 ? '吉' : z >= 0 ? '小吉' :
    z >= -1 ? '末吉' : z >= -2 ? '凶' : '大凶';
  document.getElementById('omikuji-fortune').textContent = fortune;
  document.getElementById('omikuji-sigma').innerHTML =
    `z = ${z >= 0 ? '+' : ''}${z.toFixed(2)}σ`
    + `<br>（上位 ${((1 - cdf(z)) * 100).toFixed(1)}%・${omikujiCount}回目）`;
  const zx = Math.max(-3.6, Math.min(3.6, z));
  document.getElementById('omikuji-marker').innerHTML =
    `<line x1="${X(zx)}" y1="54" x2="${X(zx)}" y2="${Y(pdf(zx))}" stroke="#4447fe" stroke-width="2"/>`
    + `<circle cx="${X(zx)}" cy="${Y(pdf(zx))}" r="4" fill="#fff" stroke="#4447fe" stroke-width="1.6"/>`;
});
document.getElementById('lang-btn').addEventListener('click', () => {
    if(faceIndex!=1){
        flip();
    }
  const ja = document.body.classList.toggle('lang-ja');
});

document.getElementById("message-btn").addEventListener("click",()=>{
    if(faceIndex!=0){
        flip();
    }
    document.getElementById('message').classList.toggle('open');
})
document.getElementById("qm-btn").addEventListener("click",()=>{
    if(faceIndex!=0){
        flip();
    }
    document.getElementById('message').classList.toggle('open');
})

document.getElementById("hp-btn").addEventListener("click",()=>{
    location.href = 'https://legrs.github.io/';
})
document.getElementById("flip-btn").addEventListener("click",()=>{
    flip();
})

let touchX = null, touchY = null;
cardEl.addEventListener('touchstart', e => {
  if (e.touches.length !== 1) { touchX = touchY = null; return; }
  touchX = e.changedTouches[0].clientX;
  touchY = e.changedTouches[0].clientY;
}, { passive: true });

cardEl.addEventListener('touchmove', e => {
  if (e.touches.length > 1) touchX = touchY = null;
}, { passive: true });

cardEl.addEventListener('touchcancel', () => { touchX = touchY = null; });

cardEl.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
    console.log(touchX);
    console.log(touchY);
    console.log(dx);
    console.log(dy);
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) flip();
  touchX = touchY = null;
}, { passive: true });

if(msg != "") document.getElementById('message').classList.toggle('open');
