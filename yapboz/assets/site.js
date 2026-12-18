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
