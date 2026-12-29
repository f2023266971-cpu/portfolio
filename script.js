const EMAIL = 'aneeshasagheer@gmail.com';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const menu = $('#menu'), nav = $('#nav');
function setMenu(open) { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); }
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = () => setMenu(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Highlight the section currently on screen
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
$$('#home, section').forEach(s => spy.observe(s));

// Project filters
$$('.filters button').forEach(btn => btn.onclick = () => {
  let shown = 0;
  $$('.cards .card').forEach(card => {
    card.hidden = btn.dataset.f !== 'all' && card.dataset.cat !== btn.dataset.f;
    if (!card.hidden) shown++;
  });
  $$('.filters button').forEach(b => b.setAttribute('aria-pressed', b === btn));
  $('#empty').hidden = shown > 0;
});

// Contact form (demonstration: never claims a message was sent)
$('#form').onsubmit = e => {
  e.preventDefault();
  let ok = true;
  ['name', 'email', 'subject', 'message'].forEach(id => {
    const value = $('#' + id).value.trim();
    let error = value ? '' : 'Enter your ' + id + '.';
    if (value && id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Enter an email like name@example.com.';
    $('#' + id + '-err').textContent = error;
    $('#' + id).setAttribute('aria-invalid', !!error);
    if (error) ok = false;
  });
  const status = $('#status');
  status.textContent = '';
  if (!ok) return;
  if (!EMAIL) { status.textContent = 'Details are valid, but nothing was sent: no email address is set up yet.'; return; }
  const link = document.createElement('a');
  link.textContent = 'Open it in Gmail to send';
  link.target = '_blank';
  link.rel = 'noopener';
  link.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent($('#subject').value)}&body=${encodeURIComponent($('#message').value + '\n\n' + $('#name').value + ' (' + $('#email').value + ')')}`;
  status.append('Not sent yet. ', link);
};

// Typing effect in the headline (skipped if the visitor prefers less motion)
const typed = $('#typed');
if (typed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const roles = ['AI/ML engineer', 'prompt engineer', 'AI intern'];
  let word = 0, length = 0, step = 1;
  (function type() {
    typed.textContent = roles[word].slice(0, length += step);
    let wait = step > 0 ? 100 : 50;
    if (length === roles[word].length) { step = -1; wait = 1800; }
    else if (length === 0) { step = 1; word = (word + 1) % roles.length; }
    setTimeout(type, wait);
  })();
}

// Open a case study when its link is used
$$('a[href^="#case-"]').forEach(a => a.addEventListener('click', () => { $(a.hash).open = true; }));

// Skill evidence links open the matching case study card
$$('a[href="#fraud"], a[href="#lovable"], a[href="#s3"]').forEach(a => a.addEventListener('click', () => $$('.filters button')[0].click()));

// Fade sections in the first time they appear
const reveal = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
}), { rootMargin: '0px 0px -60px 0px' });
$$('.reveal').forEach(el => reveal.observe(el));

// Scroll progress bar
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
}, { passive: true });

// Numbers count up when they appear
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const counter = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const end = +e.target.dataset.count, start = performance.now();
    requestAnimationFrame(function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 1200));
      e.target.textContent = Math.round(end * t).toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(tick);
    });
  }));
  $$('[data-count]').forEach(el => counter.observe(el));
}

// Use your own screenshot when the PNG exists (for example images/s3-1.png)
$$('img[data-real]').forEach(img => {
  const test = new Image();
  test.onload = () => {
    img.src = test.src;
    img.alt = img.alt.replace('Illustration of', 'Screenshot of');
    img.closest('figure')?.querySelector('.note')?.remove();
  };
  test.src = img.dataset.real;
});

// Click a picture to enlarge it
const light = $('#light');
$$('.zoom').forEach(b => b.onclick = () => {
  const img = b.querySelector('img');
  light.querySelector('img').src = img.src;
  light.querySelector('img').alt = img.alt;
  light.showModal();
});
light.onclick = e => { if (e.target === light) light.close(); };

// Show "Back to top" only after leaving the first screen
addEventListener('scroll', () => $('#top').classList.toggle('show', scrollY > innerHeight / 2), { passive: true });

// Clicking outside the side menu closes it
document.addEventListener('click', e => { if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false); });
