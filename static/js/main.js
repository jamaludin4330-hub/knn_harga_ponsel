// reveal saat scroll
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), {threshold: .12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// tab
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.tab,.tabp').forEach(x => x.classList.remove('on'));
  b.classList.add('on'); document.getElementById(b.dataset.tab).classList.add('on');
}));

// playground KNN
(() => {
  const c = document.getElementById('knnCanvas'); if (!c) return;
  const x = c.getContext('2d'), kr = document.getElementById('kDemo');
  const cols = ['#8a9a7b', '#d4a85a', '#c8693f'], names = ['Hemat', 'Menengah', 'Premium'];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const P = []; [[130, 100], [390, 110], [260, 240]].forEach((m, i) => { for (let j = 0; j < 22; j++) P.push({x: m[0] + (rnd() - .5) * 200, y: m[1] + (rnd() - .5) * 160, c: i}); });
  let q = {x: 260, y: 160};
  function draw() {
    const k = +kr.value; document.getElementById('kOutVal').textContent = k;
    x.clearRect(0, 0, 520, 320);
    const d = P.map(p => ({p, d: Math.hypot(p.x - q.x, p.y - q.y)})).sort((a, b) => a.d - b.d).slice(0, k);
    const v = [0, 0, 0]; d.forEach(n => v[n.p.c]++);
    const w = v.indexOf(Math.max(...v));
    d.forEach(n => { x.strokeStyle = 'rgba(239,230,216,.35)'; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(n.p.x, n.p.y); x.stroke(); });
    P.forEach(p => { x.fillStyle = cols[p.c]; x.beginPath(); x.arc(p.x, p.y, 6, 0, 7); x.fill(); });
    x.strokeStyle = cols[w]; x.lineWidth = 3; x.beginPath(); x.arc(q.x, q.y, 11, 0, 7); x.stroke(); x.lineWidth = 1;
    document.getElementById('kOut').textContent = `Suara: ${names.map((n, i) => n + ' ' + v[i]).join(' | ')}. Prediksi: ${names[w]}.`;
  }
  c.addEventListener('click', e => { const r = c.getBoundingClientRect(); q = {x: (e.clientX - r.left) * 520 / r.width, y: (e.clientY - r.top) * 320 / r.height}; draw(); });
  kr.addEventListener('input', draw); draw();
})();
