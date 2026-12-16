const nav = document.getElementById('mainNav');
const menuToggle = document.getElementById('menuToggle');
const year = document.getElementById('year');

function setMenuOpen(open) {
  if (!nav || !menuToggle) return;

  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  menuToggle.textContent = open ? '×' : '☰';
}

if (nav && menuToggle) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  // Close the menu when the user clicks or taps outside it.
  document.addEventListener('pointerdown', (event) => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen && !nav.contains(event.target) && !menuToggle.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  // Keep the mobile menu closed when returning to the desktop layout.
  const desktopLayout = window.matchMedia('(min-width: 761px)');
  const closeOnDesktop = (event) => {
    if (event.matches) setMenuOpen(false);
  };

  if (typeof desktopLayout.addEventListener === 'function') {
    desktopLayout.addEventListener('change', closeOnDesktop);
  } else if (typeof desktopLayout.addListener === 'function') {
    // Compatibility with older Safari versions.
    desktopLayout.addListener(closeOnDesktop);
  }
}

if (year) {
  year.textContent = String(new Date().getFullYear());
}
