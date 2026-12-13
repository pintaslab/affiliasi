/* Skrip tracking affiliate untuk website TOKO Anda.
   1) Pasang di semua halaman toko:
        <script src="https://pintaslab.my.id/track.js"></script>
   2) Di halaman "pembayaran berhasil" panggil:
        <script>AffTrack.conversion("NO-ORDER", 150000, "KODEPRODUK");</script>  (kode produk opsional)
   Skrip ini membaca URL Apps Script dari config.js di folder yang sama. */
(function () {
  var me = document.currentScript, base = me ? me.src.replace(/[^\/]*(\?.*)?$/, '') : '';
  var KEY = 'aff_track', API = null, SIMPAN_HARI = 365, queue = []; // masa berlaku komisi diputuskan server sesuai pengaturan admin
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
    document.cookie = KEY + '=' + encodeURIComponent(JSON.stringify(d)) + '; path=/; max-age=' + SIMPAN_HARI * 86400 + '; SameSite=Lax';
  }
  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!d) { var m = document.cookie.match(/(?:^|; )aff_track=([^;]*)/); if (m) try { d = JSON.parse(decodeURIComponent(m[1])); } catch (e) {} }
    if (d && d.t && Date.now() - d.t > SIMPAN_HARI * 864e5) d = null;
    return d;
  }
  function send(p) {
    fetch(API, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: 'conversion' }, p)) }).catch(function () {});
  }
  var q = new URLSearchParams(location.search);
  if (q.get('aff_ref')) save({ ref: q.get('aff_ref'), klik: q.get('aff_click') || '', t: Date.now() });

  var s = document.createElement('script');
  s.src = base + 'config.js';
  s.onload = function () {
    var c = window.AFF_CONFIG || {}; API = c.API_URL;
    queue.forEach(send); queue = [];
  };
  (document.head || document.documentElement).appendChild(s);

  window.AffTrack = {
    get: load,
    conversion: function (orderId, nilai, produk) {
      var d = load(); if (!d) return null;
      var p = { order_id: String(orderId), nilai: Number(nilai) || 0, ref: d.ref, klik: d.klik, produk: produk || '' };
      if (API) send(p); else queue.push(p);
      return d.ref;
    }
  };
})();
