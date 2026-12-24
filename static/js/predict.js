const FN = {battery_power: 'Baterai (mAh)', blue: 'Bluetooth', clock_speed: 'Clock speed (GHz)', dual_sim: 'Dual SIM', fc: 'Kamera depan (MP)', four_g: '4G', int_memory: 'Memori internal (GB)', m_dep: 'Ketebalan (cm)', mobile_wt: 'Berat (g)', n_cores: 'Jumlah core', pc: 'Kamera utama (MP)', px_height: 'Resolusi tinggi (px)', px_width: 'Resolusi lebar (px)', ram: 'RAM (MB)', sc_h: 'Tinggi layar (cm)', sc_w: 'Lebar layar (cm)', talk_time: 'Talk time (jam)', three_g: '3G', touch_screen: 'Layar sentuh', wifi: 'WiFi'};
const COL = ['#8a9a7b', '#d4a85a', '#c8693f', '#a8453a'];
const $ = id => document.getElementById(id);
let S, V = {};

function setVal(f, v) {
  V[f] = +v; const el = document.querySelector(`[data-f="${f}"]`); if (!el) return;
  if (el.type === 'range') { el.value = v; el.parentElement.querySelector('output').textContent = v; }
  else el.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === +v));
}
function build() {
  $('form').innerHTML = S.features.map(f => {
    const r = S.ranges[f], bin = r.min === 0 && r.max === 1;
    return `<div class="f"><label>${FN[f] || f}<output>${r.median}</output></label>` + (bin
      ? `<div class="tog" data-f="${f}"><button type="button" data-v="0">Tidak</button><button type="button" data-v="1">Ya</button></div>`
      : `<input type="range" data-f="${f}" min="${r.min}" max="${r.max}" step="${r.step}" value="${r.median}">`) + '</div>';
  }).join('');
  S.features.forEach(f => { const r = S.ranges[f]; setVal(f, r.median); });
  document.querySelectorAll('input[data-f]').forEach(i => i.addEventListener('input', () => setVal(i.dataset.f, i.value)));
  document.querySelectorAll('.tog').forEach(t => t.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setVal(t.dataset.f, b.dataset.v))));
  $('presets').innerHTML = S.labels.map((l, i) => `<button class="btn ghost small" data-p="${i}">Preset ${l}</button>`).join('');
  document.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { const m = S.class_means[b.dataset.p]; S.features.forEach(f => setVal(f, m[f])); predict(); }));
}
async function predict() {
  $('rNote').textContent = 'Menghitung...';
  const res = await fetch('/api/predict', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(V)});
  const d = await res.json();
  if (d.error) { $('rLabel').textContent = 'Gagal'; $('rNote').textContent = d.error; return; }
  $('rLabel').textContent = d.label; $('rLabel').style.color = COL[d.kelas];
  $('rLabel').classList.remove('pop'); void $('rLabel').offsetWidth; $('rLabel').classList.add('pop');
  $('rNote').textContent = `Hasil voting ${d.k} tetangga terdekat.`;
  $('rBars').innerHTML = d.proba.map((p, i) => `<div class="bar"><span>${S.labels[i]}<b>${(p * 100).toFixed(0)}%</b></span><i><b style="background:${COL[i]}"></b></i></div>`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#rBars i b').forEach((b, i) => b.style.width = (d.proba[i] * 100) + '%'));
}
fetch('/static/data/stats.json').then(r => r.json()).then(s => { S = s; build(); $('go').addEventListener('click', predict); })
  .catch(() => { $('rNote').textContent = 'Jalankan python train_model.py terlebih dahulu.'; });
