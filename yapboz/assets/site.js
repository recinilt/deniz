// Urun galerisi: kucuk resme tiklayinca ana gorsel degisir.
(function () {
  var ana = document.getElementById('ana'); if (!ana) return;
  document.querySelectorAll('.th').forEach(function (b) {
    b.addEventListener('click', function () {
      ana.src = b.dataset.src; ana.alt = b.dataset.alt;
      document.querySelectorAll('.th').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
    });
  });
})();

// Renk secici: secim zorunlu; secilince galeri o rengin gorseline gecer, siparis dugmeleri acilir.
(function () {
  var fs = document.getElementById('renkler'); if (!fs) return;
  var ana = document.getElementById('ana'), ths = document.querySelector('.ths'), sip = document.querySelectorAll('[data-sip]');
  var not = document.getElementById('rk-not'), ad0 = document.querySelector('.st-ad'); var ad0t = ad0 ? ad0.textContent : '';
  var sec = null, rkTh = null;
  function ayarla(b) {
    sec = b;
    fs.querySelectorAll('.rk').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); });
    var siparis = b.dataset.durum === 'siparis', ad = b.dataset.ad;
    if (not) { not.classList.remove('uyari'); not.textContent = ad + (siparis ? ' — sipariş üzerine temin edilir; hazırlık yaklaşık 2-3 iş günü uzar.' : ' — elimizde var, normal hazırlık süresi.'); }
    if (ad0) ad0.textContent = ad0t + ' · ' + ad;
    sip.forEach(function (a) {
      a.classList.remove('is-off'); a.removeAttribute('aria-disabled'); a.textContent = a.dataset.on; a.target = '_blank'; a.rel = 'noopener';
      var not2 = (siparis ? ' (sipariş üzerine, +2-3 iş günü)' : '');
      if (a.dataset.mod === 'wa') a.href = a.dataset.url + '?text=' + encodeURIComponent(a.dataset.msg + ' Renk: ' + ad + not2);
      else a.href = a.dataset.url;
    });
    document.querySelectorAll('.rk-shop').forEach(function (p) { p.hidden = false; p.textContent = 'Shopier sipariş notuna yazın: Renk: ' + ad + (siparis ? ' (sipariş üzerine)' : ''); });
    if (b.dataset.src && ana) {
      ana.src = b.dataset.src; ana.alt = ad;
      if (ths) {
        if (!rkTh) { rkTh = document.createElement('button'); rkTh.type = 'button'; rkTh.className = 'th'; rkTh.innerHTML = '<img alt="" width="120" height="120">'; ths.insertBefore(rkTh, ths.firstChild);
          rkTh.addEventListener('click', function () { ana.src = rkTh.dataset.src; ana.alt = rkTh.dataset.alt; document.querySelectorAll('.th').forEach(function (x) { x.classList.remove('on'); }); rkTh.classList.add('on'); }); }
        rkTh.dataset.src = b.dataset.src; rkTh.dataset.alt = ad; rkTh.setAttribute('aria-label', ad + ' rengi'); rkTh.firstChild.src = b.dataset.src;
        document.querySelectorAll('.th').forEach(function (x) { x.classList.remove('on'); }); rkTh.classList.add('on');
      }
    }
  }
  fs.querySelectorAll('.rk').forEach(function (b) { b.addEventListener('click', function () { ayarla(b); }); });
  sip.forEach(function (a) { a.addEventListener('click', function (e) {
    if (!sec) { e.preventDefault(); fs.scrollIntoView({ behavior: 'smooth', block: 'center' }); fs.classList.add('uyari'); if (not) { not.classList.add('uyari'); not.textContent = 'Renk seçin — sipariş için zorunlu.'; } setTimeout(function () { fs.classList.remove('uyari'); }, 1200); }
  }); });
})();
