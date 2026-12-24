const COL = ['#8a9a7b', '#d4a85a', '#c8693f', '#a8453a'];
Chart.defaults.color = '#a89c8c'; Chart.defaults.borderColor = '#3a322b'; Chart.defaults.font.family = 'DM Sans';
const $ = id => document.getElementById(id), pct = v => (v * 100).toFixed(1) + '%';
const FN = {battery_power: 'Baterai', blue: 'Bluetooth', clock_speed: 'Clock speed', dual_sim: 'Dual SIM', fc: 'Kamera depan', four_g: '4G', int_memory: 'Memori internal', m_dep: 'Ketebalan', mobile_wt: 'Berat', n_cores: 'Jumlah core', pc: 'Kamera utama', px_height: 'Resolusi tinggi', px_width: 'Resolusi lebar', ram: 'RAM', sc_h: 'Tinggi layar', sc_w: 'Lebar layar', talk_time: 'Talk time', three_g: '3G', touch_screen: 'Layar sentuh', wifi: 'WiFi'};

fetch('/static/data/stats.json').then(r => r.json()).then(S => {
  $('sN').textContent = S.n.toLocaleString('id-ID'); $('sAcc').textContent = pct(S.accuracy); $('sK').textContent = S.best_k;
  $('featPills').innerHTML = S.features.map(f => `<span>${FN[f] || f}</span>`).join('');

  new Chart($('cRam'), {type: 'bar', data: {labels: S.labels, datasets: [{data: S.ram_mean.map(Math.round), backgroundColor: COL, borderRadius: 10}]}, options: {plugins: {legend: {display: false}}}});
  const ck = Object.keys(S.corr);
  new Chart($('cCorr'), {type: 'bar', data: {labels: ck.map(k => FN[k] || k), datasets: [{data: ck.map(k => S.corr[k]), backgroundColor: ck.map(k => S.corr[k] >= 0 ? '#d4a85a' : '#8a9a7b'), borderRadius: 8}]}, options: {indexAxis: 'y', plugins: {legend: {display: false}}}});

  const ks = S.errors.map((_, i) => i + 1), best = S.best_k;
  const kc = new Chart($('cK'), {type: 'line', data: {labels: ks, datasets: [{label: 'Error rate', data: S.errors, borderColor: '#c8693f', backgroundColor: 'rgba(200,105,63,.15)', fill: true, tension: .3,
    pointRadius: ks.map(k => k === best ? 8 : 2), pointBackgroundColor: ks.map(k => k === best ? '#d4a85a' : '#c8693f')}]},
    options: {plugins: {legend: {display: false}}, scales: {x: {title: {display: true, text: 'Nilai K'}}, y: {title: {display: true, text: 'Error rate'}}}}});
  const upd = () => { const k = +$('kRange').value; $('kv').textContent = k;
    $('kInfo').textContent = `K = ${k}: error ${pct(S.errors[k - 1])}, akurasi ${pct(1 - S.errors[k - 1])}.` + (k === best ? ' Ini K terpilih (error rendah dan stabil).' : ` K terpilih adalah ${best}.`);
    kc.data.datasets[0].pointRadius = ks.map(x => x === k ? 8 : (x === best ? 6 : 2)); kc.update(); };
  $('kRange').addEventListener('input', upd); $('kRange').value = best; upd();

  const mx = Math.max(...S.cm.flat());
  let h = '<div class="h"></div>' + S.labels.map(l => `<div class="h">${l}</div>`).join('');
  S.cm.forEach((r, i) => { h += `<div class="h">${S.labels[i]}</div>` + r.map((v, j) => `<div style="background:rgba(${i === j ? '212,168,90' : '200,105,63'},${(.12 + .8 * v / mx).toFixed(2)})">${v}</div>`).join(''); });
  $('cm').innerHTML = h;
  $('rep').innerHTML = '<tr><th>Kelas</th><th>Precision</th><th>Recall</th><th>F1</th><th>n</th></tr>' + S.report.map(r => `<tr><td>${r.kelas}</td><td>${r.precision.toFixed(2)}</td><td>${r.recall.toFixed(2)}</td><td>${r.f1.toFixed(2)}</td><td>${r.support}</td></tr>`).join('');

  const rec = S.report.slice(0, 4), worst = rec.reduce((a, b) => a.recall < b.recall ? a : b), best4 = rec.reduce((a, b) => a.recall > b.recall ? a : b);
  let off = {v: -1}; S.cm.forEach((r, i) => r.forEach((v, j) => { if (i !== j && v > off.v) off = {v, i, j}; }));
  $('bias').textContent = `Akurasi uji ${pct(S.accuracy)} dengan K = ${S.best_k}. Recall tertinggi ada pada kelas ${best4.kelas} (${best4.recall.toFixed(2)}) dan terendah pada ${worst.kelas} (${worst.recall.toFixed(2)}). Kesalahan terbanyak: ${off.v} ponsel kelas ${S.labels[off.i]} diprediksi sebagai ${S.labels[off.j]}. ` + (Math.abs(off.i - off.j) === 1 ? 'Kesalahan terjadi pada kelas bertetangga, sehingga wajar karena batas antarkelas harga memang bersinggungan.' : 'Kesalahan antarkelas yang berjauhan perlu diperiksa lebih lanjut.') + ' Karena data seimbang (500 per kelas), tidak ada bias akibat jumlah kelas.';
});
