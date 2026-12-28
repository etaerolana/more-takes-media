(() => {
  const gallery = document.querySelector('#cases');
  const cards = [...gallery.querySelectorAll('.case-card')];
  const stage = document.createElement('div');
  stage.className = 'gallery-stage';
  const strip = document.createElement('div');
  strip.className = 'gallery-strip';

  const buttons = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', card.dataset.workTitle);
    const poster = document.createElement('img');
    poster.src = 'assets/' + card.dataset.workId + '.jpg';
    poster.alt = '';
    button.append(poster);
    button.addEventListener('click', () => selectVideo(index));
    strip.append(button);
    return button;
  });

  let current = -1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const players = cards.map((card, index) => {
    const player = card.querySelector('iframe');
    const cover = document.createElement('button');
    cover.className = 'gallery-play';
    cover.type = 'button';
    cover.setAttribute('aria-label', '▶ ' + card.dataset.workTitle);
    cover.append(buttons[index].querySelector('img').cloneNode());
    player.replaceWith(cover);
    cover.addEventListener('click', () => {
      player.src = player.dataset.src + '?autoplay=1';
      cover.replaceWith(player);
      player.focus({ preventScroll: true });
    });
    stage.append(card);
    return { player, cover };
  });

  function selectVideo(index, direction = Math.sign(index - current)) {
    if (index === current) return;
    const previous = current;
    current = index;
    cards.forEach((card, i) => {
      const active = i === current;
      card.inert = !active;
      card.classList.toggle('is-active', active);
      buttons[i].setAttribute('aria-pressed', String(active));
      card.getAnimations().forEach(animation => animation.cancel());
    });
    if (previous < 0) return;
    const { player, cover } = players[previous];
    if (player.isConnected) {
      player.replaceWith(cover);
      player.removeAttribute('src');
    }
    if (reducedMotion.matches) return;
    const options = { duration: 720, easing: 'cubic-bezier(.42,0,.18,1)' };
    const distance = direction * 100;
    cards[previous].animate([
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 1, transform: 'translateX(' + -distance + '%)' }
    ], options);
    cards[current].animate([
      { transform: 'translateX(' + distance + '%)' },
      { transform: 'translateX(0)' }
    ], options);
    cards[current].querySelector('.gallery-play img').animate([
      { transform: 'scale(1.12)' },
      { transform: 'scale(1)' }
    ], { ...options, duration: 1050 });
    cards[current].querySelector('.case-copy').animate([
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { ...options, duration: 420, delay: 300, fill: 'backwards' });
  }

  const controls = document.createElement('div');
  controls.className = 'related-controls';
  const actions = gallery.querySelectorAll('.gallery-contact, .cases-note, .work-all-link');
  function arrow(step) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button dark gallery-arrow ' + (step < 0 ? 'gallery-previous' : 'gallery-next');
    const icon = document.createElement('i');
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    function label() {
      const english = document.documentElement.lang === 'en';
      button.setAttribute('aria-label', step < 0
        ? (english ? 'Previous video' : 'Предыдущее видео')
        : (english ? 'Next video' : 'Следующее видео'));
    }
    label();
    new MutationObserver(label).observe(document.documentElement, { attributeFilter: ['lang'] });
    button.addEventListener('click', () => {
      selectVideo((current + step + cards.length) % cards.length, step);
    });
    return button;
  }
  controls.append(arrow(-1), stage, arrow(1));
  gallery.replaceChildren(controls, strip, ...actions);
  selectVideo(0);
})();
