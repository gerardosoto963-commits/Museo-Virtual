/* Museo virtual: Un recorrido histórico por la evolución de la educación y la pedagogía
   JavaScript sin dependencias. Navegación, índice y carrusel de figuras, línea de tiempo,
   pestañas de salas, tarjetas 3D y quiz. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;
  if (!reduce && hasIO) root.classList.add('js');

  /* ---------- Datos ---------- */
  var STAGES = [
    { date: 'Orígenes', name: 'Comunidades primitivas', icon: 'i-people',
      text: 'No existe la escuela. La educación surge como transferencia espontánea y natural de saberes simples a las nuevas generaciones, de padres a hijos, hasta formar hábitos y costumbres. Los niños imitan oficios, escuchan relatos y asumen las normas por transmisión oral.',
      idea: 'Educar es socializar: la cultura pasa de una generación a otra.' },
    { date: 'c. 3000 – s. V a. C.', name: 'Antiguo Oriente', icon: 'i-pyramid',
      text: 'La enseñanza se apoya en la religión y en las tradiciones de cada pueblo (India, China, Persia, Egipto). En Egipto y Mesopotamia surgen escuelas ligadas a templos y palacios para formar escribas, y en Egipto se enseñan escritura, ciencias, matemáticas y arquitectura. En China, la filosofía, la poesía y la religión siguen a Confucio (551–479 a. C.) y Lao-tse.',
      idea: 'La escritura crea la escuela: se enseña de forma sistemática para una función social.' },
    { date: 'Siglos V–IV a. C.', name: 'Grecia clásica: la paideia', icon: 'i-columns', sala: 'sala-1', salaLabel: 'La paideia griega',
      text: 'La paideia concibe la educación como formación integral del ciudadano. Sócrates, Platón y Aristóteles convierten el educar en objeto de reflexión filosófica. La formación incluye gimnasia, música, estética, poesía, literatura y filosofía.',
      idea: 'Formar a la persona completa mediante el diálogo, la gimnasia, la música y las letras.' },
    { date: 'Siglo I d. C.', name: 'Roma y Quintiliano', icon: 'i-arch',
      text: 'Roma aporta la lengua latina, la literatura clásica, el derecho, la administración, la ingeniería y la arquitectura. Quintiliano, en su Institutio oratoria (hacia el año 95), describe la formación del orador desde la infancia, pide atender al carácter de cada niño y prefiere el estímulo al castigo.',
      idea: 'La enseñanza debe adaptarse al niño y motivarlo.' },
    { date: 'Siglos XII–XIII', name: 'Edad Media y universidades', icon: 'i-tower',
      text: 'La educación se organiza en escuelas monásticas y catedralicias. Nacen las universidades (Bolonia, París, Oxford) y el método escolástico: leer, plantear la cuestión y disputar. Se publica un libreto para la instrucción y la educación cristiana de los niños.',
      idea: 'La enseñanza se institucionaliza y el debate académico se formaliza.' },
    { date: 'Siglos XV–XVI', name: 'Humanismo y Renacimiento', icon: 'i-star',
      text: 'Humanistas como Vittorino da Feltre y Erasmo reivindican los estudios humanísticos, el juego y el trato respetuoso en la enseñanza.',
      idea: 'El ser humano y su formación integral vuelven al centro.' },
    { date: '1657', name: 'Comenio y la Didáctica Magna', icon: 'i-book', sala: 'sala-2', salaLabel: 'Comenio y la Didáctica Magna',
      text: 'La Didáctica Magna propone enseñar todo a todos, por grados y desde los sentidos. Nace una didáctica con método propio.',
      idea: 'Enseñar es un arte con método y un derecho universal.' },
    { date: 'Siglos XVIII–XIX', name: 'Ilustración y pedagogía científica', icon: 'i-bulb',
      text: 'Rousseau (Emilio, 1762) sostiene que la infancia tiene naturaleza propia. Pestalozzi educa con intuición y afecto. Herbart (1806) apoya la pedagogía en la ética y la psicología.',
      idea: 'La pedagogía se afirma como disciplina con base teórica.' },
    { date: 'Fines s. XIX – s. XX', name: 'La Escuela Nueva', icon: 'i-sprout', sala: 'sala-3', salaLabel: 'La Escuela Nueva',
      text: 'Dewey, Montessori, Decroly y Ferrière proponen una escuela activa que parte de la experiencia y el interés del estudiante.',
      idea: 'Se aprende haciendo, y el docente guía el proceso.' },
    { date: 'Siglos XX–XXI', name: 'Pedagogía contemporánea', icon: 'i-network',
      text: 'Piaget y Vygotsky explican cómo se construye el conocimiento. Freire plantea una pedagogía crítica. Las tecnologías digitales y la inteligencia artificial abren nuevos entornos de aprendizaje.',
      idea: 'El aprendizaje es un proceso social, crítico y mediado por herramientas.' }
  ];

  var ICONS = {
    'i-people': '<circle cx="12" cy="7" r="3"/><circle cx="5.5" cy="16" r="2.5"/><circle cx="18.5" cy="16" r="2.5"/><path d="M7 21h10"/>',
    'i-pyramid': '<path d="M12 3 21 20H3z"/><path d="M12 3v17"/>',
    'i-columns': '<path d="M3 8 12 3l9 5z"/><path d="M6 11v8M12 11v8M18 11v8M3 21h18"/>',
    'i-arch': '<path d="M4 21V10a8 8 0 0 1 16 0v11"/><path d="M9 21v-6a3 3 0 0 1 6 0v6"/>',
    'i-tower': '<path d="M5 21V9h14v12M5 9V5h3v2h2V5h4v2h2V5h3v4M10 21v-5h4v5"/>',
    'i-star': '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    'i-book': '<path d="M3 5c3-1.5 6-1.5 9 0 3-1.5 6-1.5 9 0v14c-3-1.5-6-1.5-9 0-3-1.5-6-1.5-9 0z"/><path d="M12 5v14"/>',
    'i-bulb': '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    'i-sprout': '<path d="M12 21v-9"/><path d="M12 12C12 8 9 6 5 6c0 4 3 6 7 6z"/><path d="M12 14c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
    'i-network': '<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7.5 9l3.5 7M16.5 9 13 16M8.5 7h7"/>'
  };

  var FIGS = [
    { name: 'Platón', years: 'c. 427–347 a. C.', era: 'Grecia clásica', role: 'Filósofo griego y fundador de la Academia, hacia el 387 a. C.',
      ideas: ['La educación conduce el alma hacia el conocimiento y la virtud.', 'En La República propone formar al ciudadano por etapas.', 'Su Academia fue modelo de estudio superior organizado.'], sala: 'sala-1', salaLabel: 'La paideia griega',
      img: 'platon.jpg', pos: '34% 28%', alt: 'Detalle de La escuela de Atenas con Platón' },
    { name: 'Comenio', years: '1592–1670', era: 'Siglo XVII', role: 'Pedagogo moravo, autor de la Didáctica Magna.',
      ideas: ['Enseñar todo a todos: la educación como derecho universal.', 'Organiza la enseñanza por grados y según el orden de la naturaleza.', 'Orbis Pictus (1658) lleva la imagen al libro escolar.'], sala: 'sala-2', salaLabel: 'Comenio y la Didáctica Magna',
      img: 'comenio.jpg', pos: '66% 24%', alt: 'Representación de Comenio con un libro antiguo en su estudio' },
    { name: 'Rousseau', years: '1712–1778', era: 'Ilustración', role: 'Filósofo ilustrado, autor de Emilio (1762).',
      ideas: ['La infancia tiene una naturaleza propia que la educación debe respetar.', 'Defiende aprender de la experiencia y no solo del libro.', 'Prepara el camino de las pedagogías centradas en el niño.'],
      img: 'rousseau.jpg', pos: '50% 24%', alt: 'Retrato pintado de Jean-Jacques Rousseau' },
    { name: 'Pestalozzi', years: '1746–1827', era: 'Siglos XVIII–XIX', role: 'Pedagogo suizo de la educación popular.',
      ideas: ['Educar con intuición, afecto y actividad: cabeza, corazón y manos.', 'Educa a niños pobres y huérfanos, como en Stans (1799).', 'Su método influyó en la formación de maestros y en la escuela primaria.'],
      img: 'pestalozzi.jpg', pos: '50% 22%', alt: 'Retrato pintado de Johann Heinrich Pestalozzi' },
    { name: 'Dewey', years: '1859–1952', era: 'Escuela Nueva', role: 'Filósofo y pedagogo estadounidense.',
      ideas: ['Aprender haciendo: la experiencia es la base del conocimiento.', 'La escuela como comunidad democrática (Democracia y educación, 1916).', 'El docente guía mientras el estudiante resuelve problemas reales.'], sala: 'sala-3', salaLabel: 'La Escuela Nueva',
      img: 'dewey.jpg', pos: '50% 16%', alt: 'Retrato fotográfico de John Dewey' },
    { name: 'Montessori', years: '1870–1952', era: 'Escuela Nueva', role: 'Médica y pedagoga italiana.',
      ideas: ['Casa dei Bambini (1907): un ambiente preparado para la autonomía del niño.', 'Materiales concretos que el niño manipula y elige por interés.', 'El adulto observa y acompaña, sin imponer el ritmo.'],
      img: 'montessori.jpg', pos: '50% 22%', alt: 'Retrato fotográfico de María Montessori' },
    { name: 'Piaget', years: '1896–1980', era: 'Siglo XX', role: 'Psicólogo suizo, creador de la epistemología genética.',
      ideas: ['El conocimiento se construye por la acción del sujeto sobre su entorno.', 'Describe etapas del desarrollo cognitivo.', 'Es una de las bases del constructivismo en educación.'],
      img: 'piaget.jpg', pos: '52% 24%', alt: 'Retrato fotográfico de Jean Piaget' },
    { name: 'Vygotsky', years: '1896–1934', era: 'Siglo XX', role: 'Psicólogo soviético, enfoque sociocultural.',
      ideas: ['El aprendizaje es social y está mediado por el lenguaje y la cultura.', 'Zona de desarrollo próximo: lo que se logra con ayuda de otros.', 'Es base del socioconstructivismo y del aprendizaje colaborativo.'],
      img: 'vygotsky.jpg', pos: '50% 22%', alt: 'Retrato fotográfico de Lev Vygotsky' },
    { name: 'Freire', years: '1921–1997', era: 'Pedagogía crítica', role: 'Pedagogo brasileño, autor de Pedagogía del oprimido (1970).',
      ideas: ['La educación es un acto de diálogo, conciencia crítica y liberación.', 'Critica la «educación bancaria» centrada en el depósito mecánico de datos.', 'Parte de la realidad y la palabra de quienes aprenden.'],
      img: 'freire.jpg', pos: '52% 26%', alt: 'Retrato fotográfico de Paulo Freire en su biblioteca' }
  ];

  var QUIZ = [
    { q: '¿Qué significaba «paidagogos» en la Atenas clásica?',
      o: ['El maestro de filosofía', 'El que conduce al niño', 'El fundador de la Academia', 'El constructor de escuelas'], a: 1,
      e: 'Un esclavo, el paidagogos, acompañaba al niño hasta la escuela. De esa palabra viene el nombre de nuestra disciplina.' },
    { q: '¿Quién propuso «enseñar todo a todos» en la Didáctica Magna?',
      o: ['Rousseau', 'Pestalozzi', 'Dewey', 'Comenio'], a: 3,
      e: 'Comenio lo resumió en la frase latina omnes omnia docere. La obra se publicó en 1657.' },
    { q: '¿Con qué idea se asocia a John Dewey?',
      o: ['Aprender haciendo', 'La memorización del libro', 'La educación bancaria', 'La zona de desarrollo próximo'], a: 0,
      e: 'Dewey propone aprender haciendo en Democracia y educación (1916): la experiencia es la base del conocimiento.' },
    { q: '¿Quién inauguró en la Sorbona, en 1902, el primer curso sobre «La ciencia de la educación»?',
      o: ['Kant', 'Hegel', 'Durkheim', 'Piaget'], a: 2,
      e: 'Durkheim sostiene que es indispensable construir un saber mediante reglas metodológicas que garanticen su carácter científico.' },
    { q: 'Para Vygotsky, la «zona de desarrollo próximo» es…',
      o: ['Lo que el niño aprende solo, sin ayuda', 'Las etapas del desarrollo cognitivo', 'Lo que se logra con ayuda de otros', 'El orden de la naturaleza en la enseñanza'], a: 2,
      e: 'Para Vygotsky el aprendizaje es social y está mediado por el lenguaje y la cultura: se logra más con ayuda de otros.' }
  ];

  /* ---------- Navegación, progreso y hero ---------- */
  var nav = $('#nav');
  var menuBtn = $('#menuBtn');
  var bar = $('#progress');
  var toTop = $('#toTop');
  var heroImg = $('.hero-img');

  function handleImgError(img) {
    img.classList.add('is-missing');
    if (img.parentElement && img.parentElement.classList.contains('fig-photo')) {
      img.parentElement.classList.add('is-empty');
    }
  }
  $$('img').forEach(function (img) {
    img.addEventListener('error', function () { handleImgError(img); });
  });

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Cerrar el menú' : 'Abrir el menú');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.pageYOffset || root.scrollTop || 0;
      var max = root.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
      nav.classList.toggle('solid', y > 36);
      toTop.classList.toggle('show', y > window.innerHeight * 0.75);
      if (!reduce && heroImg && y < window.innerHeight * 1.3) {
        heroImg.style.setProperty('--py', Math.min(y * 0.14, 110).toFixed(1) + 'px');
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  toTop.addEventListener('click', function () { goTo('inicio'); });

  function goTo(id) {
    var t = document.getElementById(id);
    if (!t) return;
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    setMenu(false);
    goTo(id);
  });

  if (hasIO) {
    var links = $$('.nav-links a[href^="#"]');
    var map = {};
    links.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    ['sala-1', 'sala-2', 'sala-3'].forEach(function (id) { map[id] = map.salas; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.removeAttribute('aria-current'); });
        var l = map[en.target.id];
        if (l) l.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-42% 0px -52% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- Revelado al hacer scroll ---------- */
  if (root.classList.contains('js')) {
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    $$('.reveal').forEach(function (el) { rev.observe(el); });
  }

  /* ---------- Carrusel e índice de figuras ---------- */
  var cTrack = $('#carTrack');
  var cDots = $('#carDots');
  var figIndex = $('#figIndex');
  var cPlay = $('#cPlay');
  var car = $('.car');
  var ci = 0, timer = null, playing = !reduce, hovering = false, scrollT = null;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  FIGS.forEach(function (f, i) {
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'fig-chip';
    chip.setAttribute('role', 'tab');
    chip.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    chip.textContent = pad(i + 1) + ' · ' + f.name;
    chip.addEventListener('click', function () { setPlaying(false); slideTo(i); });
    figIndex.appendChild(chip);

    var initials = f.name.slice(0, 2).toUpperCase();
    var s = document.createElement('article');
    s.className = 'slide';
    s.setAttribute('role', 'group');
    s.setAttribute('aria-roledescription', 'diapositiva');
    s.setAttribute('aria-label', (i + 1) + ' de ' + FIGS.length + ': ' + f.name);
    s.innerHTML =
      '<div class="fig-photo" tabindex="0" data-initials="' + initials + '" style="--pos:' + f.pos + '">' +
        '<img src="' + f.img + '" alt="' + f.alt + '" loading="' + (i < 2 ? 'eager' : 'lazy') + '" decoding="async">' +
        '<span class="fig-badge">Tono</span>' +
      '</div>' +
      '<div><span class="cnt">' + pad(i + 1) + ' / ' + pad(FIGS.length) + ' · ' + f.era.toUpperCase() + '</span>' +
      '<h2>' + f.name + '</h2><p class="yrs">' + f.years + '</p><p class="role">' + f.role + '</p></div>' +
      '<div><ul>' + f.ideas.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
      (f.sala ? '<a class="go" href="#' + f.sala + '">Ir a ' + f.salaLabel + ' →</a>' : '') + '</div>';
    var img = $('img', s);
    img.addEventListener('error', function () { handleImgError(img); });
    cTrack.appendChild(s);

    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Ir a ' + f.name);
    d.addEventListener('click', function () { setPlaying(false); slideTo(i); });
    cDots.appendChild(d);
  });

  cTrack.addEventListener('click', function (e) {
    var box = e.target.closest ? e.target.closest('.fig-photo') : null;
    if (box) box.classList.toggle('color');
  });
  $$('.frame').forEach(function (fr) {
    fr.addEventListener('click', function () { fr.classList.toggle('color'); });
  });

  function markDots() {
    Array.prototype.forEach.call(cDots.children, function (d, k) {
      if (k === ci) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(figIndex.children, function (chip, k) {
      chip.setAttribute('aria-selected', k === ci ? 'true' : 'false');
      if (k === ci) {
        var left = chip.offsetLeft - (figIndex.clientWidth - chip.offsetWidth) / 2;
        try { figIndex.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' }); } catch (e) {}
      }
    });
  }
  function slideTo(i) {
    ci = (i + FIGS.length) % FIGS.length;
    var left = ci * cTrack.clientWidth;
    try { cTrack.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { cTrack.scrollLeft = left; }
    markDots();
  }
  function syncTimer() {
    if (timer) { clearInterval(timer); timer = null; }
    if (playing && !hovering) timer = setInterval(function () { slideTo(ci + 1); }, 7500);
  }
  function setPlaying(p) {
    playing = p;
    cPlay.textContent = p ? 'Pausar' : 'Reproducir';
    syncTimer();
  }
  cPlay.textContent = playing ? 'Pausar' : 'Reproducir';
  cPlay.addEventListener('click', function () { setPlaying(!playing); });
  $('#cPrev').addEventListener('click', function () { setPlaying(false); slideTo(ci - 1); });
  $('#cNext').addEventListener('click', function () { setPlaying(false); slideTo(ci + 1); });
  cTrack.addEventListener('scroll', function () {
    clearTimeout(scrollT);
    scrollT = setTimeout(function () {
      var k = Math.round(cTrack.scrollLeft / cTrack.clientWidth);
      if (k !== ci && k >= 0 && k < FIGS.length) { ci = k; markDots(); }
    }, 80);
  }, { passive: true });
  cTrack.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); slideTo(ci + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); slideTo(ci - 1); }
  });
  car.addEventListener('pointerenter', function () { hovering = true; syncTimer(); });
  car.addEventListener('pointerleave', function () { hovering = false; syncTimer(); });
  car.addEventListener('focusin', function () { hovering = true; syncTimer(); });
  car.addEventListener('focusout', function () { hovering = false; syncTimer(); });
  window.addEventListener('resize', function () { cTrack.scrollLeft = ci * cTrack.clientWidth; });
  if (hasIO) {
    new IntersectionObserver(function (en) {
      hovering = !en[0].isIntersecting;
      syncTimer();
    }, { threshold: 0.25 }).observe(car);
  }
  markDots();
  syncTimer();

  /* ---------- Línea de tiempo ---------- */
  var track = $('#track');
  var panel = $('#panel');
  var prev = $('#prev');
  var next = $('#next');
  var tlCount = $('#tlCount');
  var cur = 0;
  var nodes = [];

  STAGES.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'node' + (s.sala ? ' feat' : '');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML =
      '<span class="dot"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[s.icon] + '</svg></span>' +
      '<span class="date">' + s.date + '</span>' +
      '<span class="nm">' + s.name + '</span>' +
      (s.salaLabel ? '<span class="sala-pill">' + s.salaLabel + '</span>' : '');
    b.addEventListener('click', function () { select(i, false); });
    track.appendChild(b);
    nodes.push(b);
  });

  function select(i, focus) {
    if (i < 0 || i >= STAGES.length) return;
    cur = i;
    var s = STAGES[i];
    nodes.forEach(function (n, k) {
      n.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      n.classList.toggle('done', k < i);
    });
    var link = s.sala ? '<a class="go" href="#' + s.sala + '">Ir a ' + s.salaLabel + ' →</a>' : '';
    panel.innerHTML =
      '<div><p class="period">' + s.date + '</p><h3>' + s.name + '</h3><p>' + s.text + '</p>' + link + '</div>' +
      '<div class="key"><span class="lbl">Idea pedagógica clave</span><p>' + s.idea + '</p></div>';
    prev.disabled = i === 0;
    next.disabled = i === STAGES.length - 1;
    tlCount.textContent = pad(i + 1) + ' / ' + pad(STAGES.length);
    var n = nodes[i];
    var left = n.offsetLeft - (track.clientWidth - n.offsetWidth) / 2;
    try { track.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { track.scrollLeft = Math.max(0, left); }
    if (focus) n.focus({ preventScroll: true });
  }
  prev.addEventListener('click', function () { select(cur - 1, false); });
  next.addEventListener('click', function () { select(cur + 1, false); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); select(cur + 1, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); select(cur - 1, true); }
  });
  select(0, false);

  /* ---------- Pestañas de cada sala ---------- */
  $$('.sala').forEach(function (sala) {
    var tabs = $$('[role="tab"]', sala);
    function activate(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activate(i, false); });
      t.addEventListener('keydown', function (e) {
        var k = null;
        if (e.key === 'ArrowRight') k = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') k = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') k = 0;
        if (e.key === 'End') k = tabs.length - 1;
        if (k !== null) { e.preventDefault(); activate(k, true); }
      });
    });
  });

  /* ---------- Tarjetas que giran ---------- */
  $$('.flip').forEach(function (card) {
    var front = $('.front', card);
    var back = $('.back', card);
    function set(on) {
      card.classList.toggle('on', on);
      front.toggleAttribute('inert', on);
      back.toggleAttribute('inert', !on);
      front.setAttribute('aria-hidden', on ? 'true' : 'false');
      back.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
    set(false);
    $$('.flip-toggle', card).forEach(function (b) {
      b.addEventListener('click', function () {
        var on = !card.classList.contains('on');
        set(on);
        var target = $('.flip-toggle', on ? back : front);
        if (target) target.focus({ preventScroll: true });
      });
    });
  });

  /* ---------- Quiz ---------- */
  var box = $('#quizBox');
  var qi = 0, score = 0, results = [];

  function dots() {
    return '<div class="q-dots" aria-hidden="true">' + QUIZ.map(function (_, k) {
      var c = results[k] === true ? 'ok' : results[k] === false ? 'no' : k === qi ? 'cur' : '';
      return '<i class="' + c + '"></i>';
    }).join('') + '</div>';
  }
  function renderQ(focusHeading) {
    if (qi >= QUIZ.length) { renderEnd(); return; }
    var d = QUIZ[qi];
    box.innerHTML =
      '<div class="q-top"><span class="q-count">Pregunta ' + (qi + 1) + ' de ' + QUIZ.length + '</span>' + dots() + '</div>' +
      '<h3 class="q-text" id="qq" tabindex="-1">' + d.q + '</h3>' +
      '<div class="q-opts" role="group" aria-labelledby="qq">' +
      d.o.map(function (t, k) { return '<button type="button" class="opt" data-k="' + k + '">' + t + '</button>'; }).join('') +
      '</div><p class="q-fb" aria-live="polite"></p><div class="q-actions"></div>';
    if (focusHeading) {
      var h = $('#qq', box);
      if (h) h.focus({ preventScroll: true });
    }
  }
  function renderEnd() {
    var msg = score === QUIZ.length ? 'Recorrido completo: dominas cada sala y fundamento del museo.'
      : score >= 3 ? 'Buen recorrido. Puedes volver a las salas para repasar los puntos que fallaron.'
      : 'Vale la pena recorrer de nuevo las salas y volver a intentarlo.';
    box.innerHTML =
      '<div class="q-top"><span class="q-count">Resultado final</span>' + dots() + '</div>' +
      '<p class="q-score">' + score + '<span> / ' + QUIZ.length + '</span></p>' +
      '<p>' + msg + '</p>' +
      '<div class="q-actions"><button type="button" class="btn btn-primary q-retry">Intentar de nuevo</button></div>';
    var retry = $('.q-retry', box);
    if (retry) retry.focus({ preventScroll: true });
  }
  box.addEventListener('click', function (e) {
    var opt = e.target.closest ? e.target.closest('.opt') : null;
    if (opt && !opt.disabled) {
      var d = QUIZ[qi];
      var k = parseInt(opt.getAttribute('data-k'), 10);
      var ok = k === d.a;
      $$('.opt', box).forEach(function (b, j) {
        b.disabled = true;
        if (j === d.a) b.classList.add('ok');
        else if (j === k) b.classList.add('no');
      });
      results[qi] = ok;
      if (ok) score++;
      $('.q-fb', box).innerHTML = ok
        ? '<strong class="ok">Correcto.</strong> ' + d.e
        : '<strong class="no">Incorrecto.</strong> La respuesta es «' + d.o[d.a] + '». ' + d.e;
      $('.q-actions', box).innerHTML = '<button type="button" class="btn btn-primary q-next">' + (qi === QUIZ.length - 1 ? 'Ver resultado' : 'Siguiente →') + '</button>';
      var nb = $('.q-next', box);
      if (nb) nb.focus({ preventScroll: true });
      $('.q-dots', box).outerHTML = dots();
      return;
    }
    if (e.target.closest && e.target.closest('.q-next')) { qi++; renderQ(true); return; }
    if (e.target.closest && e.target.closest('.q-retry')) { qi = 0; score = 0; results = []; renderQ(true); }
  });
  renderQ(false);
})();