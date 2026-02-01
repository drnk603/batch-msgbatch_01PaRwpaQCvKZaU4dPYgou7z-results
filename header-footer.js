(function () {
  var header = document.querySelector('.dr-header');
  if (!header) return;

  var burger = header.querySelector('.dr-burger');
  var navList = header.querySelector('.dr-nav-list');
  if (!burger || !navList) return;

  burger.addEventListener('click', function () {
    var isOpen = header.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
})();