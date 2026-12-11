const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  navigation.classList.toggle('is-open', !isOpen);
});
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('is-open');
}
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', event => { if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu(); });

document.querySelectorAll('[data-theme]').forEach(button => {
  button.addEventListener('click', () => {
    const theme = button.dataset.theme;
    document.querySelectorAll('[data-theme]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const preview = document.querySelector('#project-image');
    preview.src = theme === 'light' ? 'assets/newspot-light.jpg' : 'assets/newspot-desktop.jpg';
    preview.alt = `NewSpot desktop website in ${theme} mode`;
  });
});

document.querySelector('#brief-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = data.get('name').trim();
  const idea = data.get('idea').trim();
  if (!name || !idea) {
    document.querySelector('#form-status').textContent = 'Please add your name and a short description of your idea.';
    form.elements[!name ? 'name' : 'idea'].focus();
    return;
  }
  const business = data.get('business').trim();
  const message = `Hi Web Weld Studios!\n\nI'm ${name}${business ? ` from ${business}` : ''}.\nI'm looking for: ${data.get('service')}.\n\n${idea}`;
  window.open(`https://wa.me/918897634760?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  document.querySelector('#form-status').textContent = 'Your brief is ready in WhatsApp. Review it there before sending.';
});
document.querySelector('#year').textContent = new Date().getFullYear();
