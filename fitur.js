// fitur.js — tambahan untuk Buku Keuangan. Dipanggil dari index.html lewat mulaiAman().
window.mulaiAman = () => {
  const ls = baca, sleep = ms => new Promise(r => setTimeout(r, ms));
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bk:' + s)))].map(x => x.toString(16).padStart(2, '0')).join('');
  const WARNA = ['#3fcf8e', '#4c9aff', '#f5a524', '#e5484d', '#a78bfa', '#2dd4bf', '#f472b6', '#94a3b8', '#fb923c', '#84cc16'];
  const wk = k => { let h = 0; for (const c of String(k)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return WARNA[h % WARNA.length]; };
  const ymd = d => d.toLocaleDateString('en-CA');
  const nx = k => { const [y, m] = k.split('-').map(Number); return ymd(new Date(y, m, 1)).slice(0, 7); };

  // ---------- CSS ----------
  const css = document.createElement('style');
  css.textContent = `
#kunci{position:fixed;inset:0;z-index:50;background:var(--bg);display:grid;place-items:center;padding:24px}
#kunci[hidden]{display:none}#kunci>div{width:min(320px,100%);display:grid;gap:12px}
.hero{border:1px solid var(--line);border-radius:24px;padding:20px;margin-bottom:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--acc) 22%,var(--card)),var(--card))}
.hero b{display:block;font-size:34px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.hero svg{width:100%;height:56px;color:var(--acc);margin:12px 0}
.chip{display:inline-block;padding:6px 12px;border-radius:9999px;font-size:13px;border:1px solid var(--line);margin:0 6px 6px 0;background:var(--card)}
button.chip{min-height:36px}
.geser dl{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}
.geser dl div{flex:none;min-width:160px;scroll-snap-align:start}
@media(max-width:699px){.geser dl div:first-child dd{font-size:17px}}
@media(min-width:700px){.geser dl{flex-wrap:wrap;overflow:visible}}
.ingat{border:1px solid var(--bad);border-radius:16px;padding:12px 16px;margin-bottom:16px}
.donut{display:flex;flex-wrap:wrap;gap:16px;align-items:center}.donut svg{width:160px;height:160px;flex:none}
.leg{list-style:none;margin:0;padding:0;flex:1;min-width:220px}
.leg li,.trx-i{display:flex;align-items:center;gap:12px;padding:8px 0}
.leg i{width:12px;height:12px;border-radius:50%;flex:none}.leg span,.trx-i span{flex:1;min-width:0}
.trx-i{cursor:pointer;border-bottom:1px solid var(--line)}
.trx-i i{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;color:#000;font-style:normal}
.trx-i b{font-variant-numeric:tabular-nums;white-space:nowrap}.trx-i b.in{color:var(--acc)}
.trx-i button{min-height:32px;padding:0 10px;border:0;background:none;color:var(--mut)}
#trx h3{font-size:13px;color:var(--mut);margin:20px 0 4px}
.saring{display:flex;gap:8px;margin:8px 0}.saring select{margin:0}
progress.y::-webkit-progress-value{background:#f5a524}progress.y::-moz-progress-bar{background:#f5a524}
progress.r::-webkit-progress-value{background:var(--bad)}progress.r::-moz-progress-bar{background:var(--bad)}
.kartu{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:16px}
.kartu>div{border-radius:20px;padding:16px;color:#000;background:linear-gradient(135deg,var(--w),color-mix(in srgb,var(--w) 55%,#000))}
.kartu small{color:#000}.kartu b{display:block;font-size:22px;margin:4px 0 12px}.kartu button{background:rgba(255,255,255,.7);color:#000;border:0}
.sk{height:84px;border-radius:16px;margin-bottom:12px;background:linear-gradient(90deg,var(--line),var(--card),var(--line));background-size:200% 100%;animation:kilau 1.2s linear infinite}
@keyframes kilau{to{background-position:-200% 0}}
.kosong{color:var(--mut)}#toast u{margin-left:12px;cursor:pointer}`;
  document.head.append(css);

  // ---------- Kunci: biometrik + PIN ----------
  const el = document.createElement('div');
  el.id = 'kunci'; el.hidden = true; document.body.append(el);
  let mulai = false;
  const bukaBio = async () => {
    try {
      await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb64(baca('bio')) }], userVerification: 'required', timeout: 60000 } });
      return true;
    } catch (e) { return false; }
  };
  const buka = () => { el.hidden = true; document.body.style.overflow = ''; mulaiData(); };
  const kunci = () => {
    if ($('dlg').open) $('dlg').close();
    document.body.style.overflow = 'hidden';
    const bio = baca('bio'), pin = baca('pin');
    el.hidden = false;
    el.innerHTML = `<div><h1 style="padding:0">Buku Keuangan</h1>${bio ? '<button class="pri" id="kb">Buka dengan biometrik</button>' : ''}${pin ? '<input id="kp" type="password" inputmode="numeric" maxlength="6" placeholder="PIN 6 digit" autocomplete="off"><button id="kk">Buka dengan PIN</button>' : ''}<p id="kx" class="bad"></p></div>`;
    const gagal = t => el.querySelector('#kx').textContent = t;
    if (bio) {
      const f = async () => (await bukaBio()) ? buka() : gagal('Biometrik gagal. Coba lagi atau pakai PIN.');
      el.querySelector('#kb').onclick = f; f();
    }
    if (pin) {
      const kp = el.querySelector('#kp');
      const g = async () => { if (await sha(kp.value) === pin) buka(); else { gagal('PIN salah.'); kp.value = ''; } };
      el.querySelector('#kk').onclick = g;
      kp.onkeydown = e => e.key === 'Enter' && g();
    }
  };
  let lepas = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { lepas = Date.now(); flush(); }
    else if ((baca('pin') || baca('bio')) && Date.now() - lepas > 60000) kunci();
  });

  // ---------- Simpan optimis + hapus dengan Urungkan ----------
  const asli = run;
  const panggil = async (...a) => { while (sibuk) await sleep(100); return asli(...a); };
  const NUM = ['jumlah', 'saldoAwal', 'total', 'cicilan', 'target'];
  let pend = null;
  const flush = () => {
    if (!pend) return;
    const p = pend; pend = null; clearTimeout(p.w);
    return commit(p);
  };
  const commit = async p => {
    const m = D;
    await panggil('remove', p.sheet, p.id);
    if (D === m) { D = JSON.parse(p.before); render(); }
  };
  window.run = async (fn, ...a) => {
    if (!D || (fn !== 'save' && fn !== 'remove')) return asli(fn, ...a);
    if (fn === 'remove') {
      await flush();
      const [sheet, id] = a, before = JSON.stringify(D);
      D[sheet] = D[sheet].filter(x => x.id !== id);
      if (sheet === 'Hutang' || sheet === 'Tabungan') D.Mutasi = D.Mutasi.filter(m => m.refId !== id);
      render();
      const p = pend = { sheet, id, before, w: setTimeout(() => { if (pend === p) { pend = null; commit(p); } }, 5000) };
      toast('Dihapus');
      $('toast').innerHTML = 'Dihapus <u onclick="urungkan()">Urungkan</u>';
      clearTimeout(waktu); waktu = setTimeout(() => $('toast').textContent = '', 5000);
      return;
    }
    const [sheet, o] = a, arr = D[sheet];
    if (!arr) return asli(fn, ...a);
    while (sibuk) await sleep(100);
    const before = JSON.stringify(D), rec = { ...o };
    NUM.forEach(k => { if (k in rec) rec[k] = Number(rec[k]) || 0; });
    const i = o.id ? arr.findIndex(x => x.id === o.id) : -1;
    if (i >= 0) arr[i] = { ...arr[i], ...rec }; else arr.push({ ...rec, id: 'tmp' + Date.now() });
    $('dlg').close(); render();
    const mine = D;
    await asli(fn, ...a);
    if (D === mine) { D = JSON.parse(before); render(); return false; }
    return true;
  };
  window.urungkan = () => {
    if (!pend) return;
    clearTimeout(pend.w); D = JSON.parse(pend.before); pend = null; render(); $('toast').textContent = '';
  };
  window.del = (s, id) => {
    if (s === 'Rekening' && !confirm('Hapus rekening beserta riwayatnya?')) return;
    run('remove', s, id);
  };
  addEventListener('pagehide', flush);

  // ---------- Transaksi berulang & templat ----------
  async function buatBerulang() {
    const bl = baca('berulang') || [], now = today().slice(0, 7);
    for (const t of bl) {
      let k = nx(t.terakhir), n = 0;
      while (k <= now && n++ < 12) {
        const tg = k + '-' + String(t.hari).padStart(2, '0');
        if (tg > today()) break;
        const ok = await run('save', 'Transaksi', { tanggal: tg, jenis: t.jenis, kategori: t.kategori || '', rekening: t.rekening, tujuan: '', jumlah: t.jumlah, catatan: t.nama, id: '' });
        if (!ok) return;
        t.terakhir = k; tulis('berulang', bl); k = nx(k);
      }
    }
  }
  const FB = [['nama', 'Nama (mis. Gaji, Netflix)'], ['jenis', 'Jenis', ['Pengeluaran', 'Pemasukan']], ['kategori', 'Kategori', 'kategori', 1], ['rekening', 'Rekening', 'rekening'], ['jumlah', 'Jumlah', 'number'], ['hari', 'Tanggal tiap bulan (1-28)', 'number']];
  const FT = [['nama', 'Nama templat (mis. Makan siang)'], ['jenis', 'Jenis', ['Pengeluaran', 'Pemasukan']], ['kategori', 'Kategori', 'kategori', 1], ['rekening', 'Rekening', 'rekening'], ['jumlah', 'Jumlah', 'number'], ['catatan', 'Catatan', 'text', 1]];
  const perlu = () => { if (!D.Rekening.length) { toast('Tambah rekening dulu di menu Rekening.'); return true; } };
  const hapusDari = (k, id) => { tulis(k, (baca(k) || []).filter(x => x.id !== id)); render(); };

  // ---------- Impor CSV ----------
  const parse = t => {
    const rows = []; let r = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { r.push(c); c = ''; }
      else if (ch === '\n') { r.push(c.replace(/\r$/, '')); rows.push(r); r = []; c = ''; }
      else c += ch;
    }
    if (c || r.length) { r.push(c); rows.push(r); }
    return rows;
  };

  // ---------- Tampilan ----------
  const donut = ent => {
    const tot = ent.reduce((s, [, v]) => s + v, 0), R = 40, C = 2 * Math.PI * R; let a = 0;
    return `<svg viewBox="0 0 100 100" role="img" aria-label="Pengeluaran per kategori"><g transform="rotate(-90 50 50)" fill="none" stroke-width="16">${ent.map(([k, v]) => { const l = v / tot * C, s = `<circle cx="50" cy="50" r="${R}" stroke="${wk(k)}" stroke-dasharray="${l} ${C - l}" stroke-dashoffset="${-a}"/>`; a += l; return s; }).join('')}</g></svg>`;
  };
  const spark = () => {
    let v = D.Rekening.reduce((s, r) => s + saldoRek(r), 0); const net = {}, pts = [];
    D.Transaksi.forEach(t => { if (t.jenis !== 'Transfer') net[t.tanggal] = (net[t.tanggal] || 0) + (t.jenis === 'Pemasukan' ? t.jumlah : -t.jumlah); });
    for (let i = 0; i < 30; i++) { pts.unshift(v); v -= net[ymd(new Date(Date.now() - i * 864e5))] || 0; }
    const mn = Math.min(...pts), rg = (Math.max(...pts) - mn) || 1;
    return `<svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map((p, i) => `${i * 300 / 29},${56 - (p - mn) / rg * 52}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
  };
  const cur = arr => { const o = {}; arr.forEach(x => { const k = x.kategori || 'Lainnya'; o[k] = (o[k] || 0) + x.jumlah; }); return o; };

  PAGES.Ringkasan = () => {
    const t = bulanIni(), ex = t.filter(x => x.jenis === 'Pengeluaran'), masuk = total(t.filter(x => x.jenis === 'Pemasukan')), keluar = total(ex), e = emergency();
    const now = D.Rekening.reduce((s, r) => s + saldoRek(r), 0);
    const [y, m] = bulan.split('-').map(Number), pk = ymd(new Date(y, m - 2, 1)).slice(0, 7);
    const kat = cur(ex), prev = cur(D.Transaksi.filter(x => x.jenis === 'Pengeluaran' && x.tanggal.startsWith(pk)));
    const ent = Object.entries(kat).sort((a, b) => b[1] - a[1]);
    const leg = ent.map(([k, v]) => { const p = prev[k], d = p ? Math.round((v - p) / p * 100) : null; return `<li><i style="background:${wk(k)}"></i><span>${esc(k)}<small>${d === null ? 'baru bulan ini' : (d > 0 ? '+' : '') + d + '% vs bulan lalu'}</small></span><b>${rp(v)}</b></li>`; }).join('');
    const hr = new Date(), sisaHari = new Date(hr.getFullYear(), hr.getMonth() + 1, 0).getDate() - hr.getDate() + 1;
    const sisaAng = D.Anggaran.length ? D.Anggaran.reduce((s, a) => s + Math.max(0, a.jumlah - total(ex.filter(x => (x.kategori || '').toLowerCase() === a.kategori.toLowerCase()))), 0) : masuk - keluar;
    const aman = bulan === today().slice(0, 7) ? rp(Math.max(0, sisaAng) / sisaHari) : '-';
    const jt = D.Hutang.filter(h => h.jenis === 'Hutang' && h.jatuhTempo && h.total - saldo(h.id) > 0)
      .map(h => ({ h, d: Math.round((new Date(h.jatuhTempo) - new Date(today())) / 864e5) })).filter(x => x.d <= 7).sort((a, b) => a.d - b.d);
    const ing = jt.length ? `<div class="ingat"><b>${jt.length} hutang jatuh tempo dalam 7 hari</b>${jt.map(({ h, d }) => `<small>${esc(h.nama)} · ${d < 0 ? 'terlambat ' + (-d) + ' hari' : d === 0 ? 'hari ini' : d + ' hari lagi'} · ${rp(Math.min(h.cicilan || Infinity, h.total - saldo(h.id)))}</small>`).join('')}</div>` : '';
    const max6 = [];
    for (let i = 5; i >= 0; i--) {
      const key = ymd(new Date(y, m - 1 - i, 1)).slice(0, 7), by = j => total(D.Transaksi.filter(x => x.jenis === j && x.tanggal.startsWith(key)));
      max6.push([key, by('Pemasukan'), by('Pengeluaran')]);
    }
    const top = Math.max(1, ...max6.flatMap(r => [r[1], r[2]]));
    const tp = (baca('templat') || []).map(x => `<button class="chip" onclick="pakaiTemplat('${x.id}')">${esc(x.nama)} · ${rp(x.jumlah)}</button>`).join('');
    const pin = ls('pin'), bio = ls('bio');
    return filter() + ing +
      `<section class="hero"><small>Total saldo</small><b>${rp(now)}</b>${spark()}<span class="chip">↓ ${rp(masuk)}</span><span class="chip">↑ ${rp(keluar)}</span></section>` +
      (tp ? `<p>${tp}</p>` : '') +
      '<div class="geser">' + summary([['Arus kas', rp(masuk - keluar)], ['Aman per hari', aman], ['Total tabungan', rp(D.Tabungan.reduce((s, x) => s + saldo(x.id), 0))], ['Dana darurat', rp(e.saldo)], ['Sisa hutang', rp(sisaHutang('Hutang'))], ['Sisa piutang', rp(sisaHutang('Piutang'))]]) + '</div>' +
      '<div class="duo"><section><h2>Pengeluaran per kategori</h2>' + (ent.length ? `<div class="donut">${donut(ent)}<ul class="leg">${leg}</ul></div>` : '<p class="kosong">Belum ada pengeluaran bulan ini.</p>') +
      '</section><section><h2>Enam bulan terakhir</h2>' + table(['Bulan', 'Pemasukan', 'Pengeluaran'], max6.map(([k, a, b]) => [k, rp(a) + bar(a, top), rp(b) + bar(b, top)])) + '</section></div>' +
      `<p><button onclick="run('backup')">Backup sekarang</button> <button onclick="aturPIN()">${pin ? 'Ganti PIN' : 'Atur PIN'}</button>${pin && !bio ? ' <button onclick="aktifkanBiometrik()">Aktifkan biometrik</button>' : ''}${pin ? ' <button onclick="kunciSekarang()">Kunci sekarang</button> <button onclick="matikanKunci()">Matikan kunci</button>' : ''} <button onclick="putuskan()">Putuskan perangkat</button></p>`;
  };

  PAGES.Rekening = () =>
    add('Rekening', 'Tambah rekening') + ' ' + add('Transaksi', 'Catat / transfer') +
    (D.Rekening.length ? `<div class="kartu">${D.Rekening.map(r => `<div style="--w:${wk(r.id)}"><small>${esc(r.nama)}</small><b>${rp(saldoRek(r))}</b>${acts('Rekening', r.id)}</div>`).join('')}</div>` : '<p class="kosong">Belum ada rekening. Tambah rekening pertama Anda.</p>') +
    '<h2>Kategori</h2>' + add('Kategori', 'Tambah kategori') +
    table(['Nama', 'Aksi'], D.Kategori.map(k => [esc(k.nama), `<button onclick="del('Kategori','${k.id}')">Hapus</button>`]));

  window.fR = ''; window.fK = '';
  const lihat = () => bulanIni().filter(x => (!window.fR || x.rekening === window.fR || x.tujuan === window.fR) && (!window.fK || x.kategori === window.fK));
  const label = d => d === today() ? 'Hari ini' : d === ymd(new Date(Date.now() - 864e5)) ? 'Kemarin' : tgl(d);
  const baris = x => {
    const k = x.jenis === 'Transfer' ? 'Transfer' : (x.kategori || '-'), masuk = x.jenis === 'Pemasukan';
    return `<div class="trx-i" onclick="edit('Transaksi','${x.id}')"><i style="background:${wk(k)}">${esc(k[0].toUpperCase())}</i><span>${esc(k)}<small>${esc(namaRek(x.rekening) + (x.tujuan ? ' → ' + namaRek(x.tujuan) : '') + (x.catatan ? ' · ' + x.catatan : ''))}</small></span><b class="${masuk ? 'in' : ''}">${masuk ? '+' : x.jenis === 'Pengeluaran' ? '-' : ''}${rp(x.jumlah)}</b><button aria-label="Hapus" onclick="event.stopPropagation();del('Transaksi','${x.id}')">×</button></div>`;
  };
  const daftar = list => {
    if (!list.length) return '<p class="kosong">Belum ada transaksi. Ketuk + untuk mencatat.</p>';
    let h = '', c = '';
    list.sort((a, b) => b.tanggal.localeCompare(a.tanggal)).forEach(x => { if (x.tanggal !== c) { c = x.tanggal; h += `<h3>${label(c)}</h3>`; } h += baris(x); });
    return h;
  };
  window.cari = q => {
    q = q.trim().toLowerCase();
    const box = $('trx'); if (!box) return;
    box.innerHTML = q ? '<small>Hasil dari semua bulan</small>' + daftar(D.Transaksi.filter(x => [x.kategori, x.catatan, namaRek(x.rekening), x.jenis].join(' ').toLowerCase().includes(q)).slice(0, 100)) : daftar(lihat());
  };

  const asliR = PAGES.Rencana;
  PAGES.Rencana = () => {
    const h = asliR(), i = h.indexOf('<div id="trx">');
    if (i < 0) return h;
    const atas = h.slice(0, i).replace(/<progress max="([\d.]+)" value="([\d.]+)">/g, (_, mx, v) => `<progress class="${v / mx >= 1 ? 'r' : v / mx >= .7 ? 'y' : ''}" max="${mx}" value="${v}">`);
    const op = (v, t, s) => `<option value="${esc(v)}"${v === s ? ' selected' : ''}>${esc(t)}</option>`;
    const sel = `<div class="saring"><select aria-label="Rekening" onchange="fR=this.value;render()">${op('', 'Semua rekening', window.fR)}${D.Rekening.map(r => op(r.id, r.nama, window.fR)).join('')}</select><select aria-label="Kategori" onchange="fK=this.value;render()">${op('', 'Semua kategori', window.fK)}${opsiKat().map(k => op(k, k, window.fK)).join('')}</select></div>`;
    const bl = baca('berulang') || [], tp = baca('templat') || [];
    return atas + ' <button onclick="$(\'fcsv\').click()">Impor CSV</button><input id="fcsv" type="file" accept=".csv,text/csv" style="display:none" onchange="imporFile(this)">' + sel +
      '<div id="trx">' + daftar(lihat()) + '</div>' +
      '<h2>Transaksi berulang</h2><small>Dibuat otomatis saat aplikasi dibuka (hanya di perangkat ini).</small><p><button class="pri" onclick="tambahBerulang()">Tambah</button></p>' +
      table(['Nama', 'Jumlah', 'Tiap tanggal', 'Aksi'], bl.map(t => [esc(t.nama), rp(t.jumlah), t.hari, `<button onclick="hapusBerulang('${t.id}')">Hapus</button>`])) +
      '<h2>Templat cepat</h2><small>Muncul sebagai tombol di Ringkasan; satu ketuk langsung tersimpan.</small><p><button class="pri" onclick="tambahTemplat()">Tambah</button></p>' +
      table(['Nama', 'Jumlah', 'Aksi'], tp.map(t => [esc(t.nama), rp(t.jumlah), `<button onclick="hapusTemplat('${t.id}')">Hapus</button>`]));
  };

  const asliRender = render;
  window.render = () => {
    asliRender();
    const m = $('main');
    m.innerHTML = m.innerHTML.replace(/<p>Belum ada data\.<\/p>/g, '<p class="kosong">Belum ada data. Ketuk + atau tombol tambah untuk memulai.</p>');
  };

  // ---------- Aksi yang dipanggil dari HTML ----------
  Object.assign(window, {
    aturPIN: () => openForm('Atur PIN cadangan', [['pin', 'PIN 6 digit', 'password']], {}, async v => {
      if (!/^\d{6}$/.test(v.pin)) return toast('PIN harus 6 digit angka.', true);
      tulis('pin', await sha(v.pin)); $('dlg').close(); toast('PIN aktif'); render();
    }),
    aktifkanBiometrik: async () => {
      if (!baca('pin')) return toast('Atur PIN cadangan dulu.', true);
      try {
        const c = await navigator.credentials.create({ publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'Buku Keuangan' },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'pemilik', displayName: 'Pemilik' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000 } });
        tulis('bio', b64(c.rawId)); toast('Biometrik aktif'); render();
      } catch (e) { toast('Biometrik gagal atau dibatalkan.', true); }
    },
    matikanKunci: () => { if (confirm('Matikan PIN dan biometrik?')) { try { localStorage.removeItem('pin'); localStorage.removeItem('bio'); } catch (e) {} render(); } },
    kunciSekarang: kunci,
    pakaiTemplat: id => {
      const t = (baca('templat') || []).find(x => x.id === id);
      if (t) run('save', 'Transaksi', { tanggal: today(), jenis: t.jenis, kategori: t.kategori || '', rekening: t.rekening, tujuan: '', jumlah: t.jumlah, catatan: t.catatan || t.nama, id: '' });
    },
    tambahTemplat: () => perlu() || openForm('Templat cepat', FT, {}, v => {
      tulis('templat', (baca('templat') || []).concat({ ...v, jumlah: +v.jumlah, id: 't' + Date.now() })); $('dlg').close(); render();
    }),
    hapusTemplat: id => hapusDari('templat', id),
    tambahBerulang: () => perlu() || openForm('Transaksi berulang', FB, {}, v => {
      const p = new Date(), pk = ymd(new Date(p.getFullYear(), p.getMonth() - 1, 1)).slice(0, 7);
      tulis('berulang', (baca('berulang') || []).concat({ ...v, jumlah: +v.jumlah, hari: Math.min(28, Math.max(1, +v.hari || 1)), id: 'b' + Date.now(), terakhir: pk }));
      $('dlg').close(); render(); buatBerulang();
    }),
    hapusBerulang: id => hapusDari('berulang', id),
    imporFile: async inp => {
      const f = inp.files[0]; if (!f) return;
      const rows = parse((await f.text()).replace(/^\ufeff/, '')).slice(1, 201); let n = 0;
      for (const [tg, jn, kt, rk, jm, ct] of rows) {
        const r = D.Rekening.find(x => x.nama.toLowerCase() === String(rk).toLowerCase());
        if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(tg) || !['Pengeluaran', 'Pemasukan'].includes(jn) || !(+jm > 0)) continue;
        if (await run('save', 'Transaksi', { tanggal: tg, jenis: jn, kategori: kt || '', rekening: r.id, tujuan: '', jumlah: +jm, catatan: ct || '', id: '' })) n++;
      }
      toast(n + ' transaksi diimpor.'); inp.value = '';
    }
  });

  // ---------- Mulai ----------
  async function mulaiData() {
    if (mulai) return;
    mulai = true;
    D = baca('data');
    if (D) render(); else $('main').innerHTML = '<div class="sk"></div>'.repeat(4);
    await run('getData');
    if (D) buatBerulang();
  }
  if (baca('pin') || baca('bio')) kunci(); else mulaiData();
};
