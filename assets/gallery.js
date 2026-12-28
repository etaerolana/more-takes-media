(() => {
  const gallery = document.querySelector('#cases');
  const cards = [...gallery.querySelectorAll('.case-card')];
  const stage = document.createElement('div');
  stage.className = 'gallery-stage';
  const strip = document.createElement('div');
  strip.className = 'gallery-strip';

  const durations = {
    aXSMgmMkqk6aFGpexqTRar: '0:57',
    kQm6c2G5WEAWXfTHrsTc9L: '2:17',
    emzpBdAsWB6rXVbRFBNVK6: '4:45',
    vqrxot5oS9YpVgGNBXGEau: '0:59',
    agBxCHNgBA3bf6sK7oZoq5: '2:05'
  };

  const buttons = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const label = card.querySelector('h3');
    const duration = document.createElement('span');
    duration.textContent = durations[card.dataset.workId];
    label.after(duration);
    const caption = document.createElement('span');
    caption.append(label.textContent, duration.cloneNode(true));
    const poster = document.createElement('img');
    poster.src = 'assets/' + card.dataset.workId + '.jpg';
    poster.alt = '';
    button.dataset.orientation = card.dataset.orientation || 'landscape';
    const thumb = document.createElement('span');
    thumb.className = 'gallery-thumb';
    thumb.append(poster);
    button.append(thumb, caption);
    button.addEventListener('click', () => {
      const keyboard = button.matches(':focus-visible');
      const previous = buttons[current];
      strip.insertBefore(previous, button);
      selectVideo(index);
      if (keyboard) previous.focus({ preventScroll: true });
      if (stage.getBoundingClientRect().bottom <= document.querySelector('.header').offsetHeight) {
        stage.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      }
    });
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
      card.classList.add('is-playing');
      player.focus({ preventScroll: true });
    });
    stage.append(card);
    return { player, cover };
  });

  function selectVideo(index) {
    if (index === current) return;
    const previous = current;
    current = index;
    cards.forEach((card, i) => {
      const active = i === current;
      card.inert = !active;
      card.classList.toggle('is-active', active);
      buttons[i].hidden = active;
      card.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    });
    if (previous < 0) return;
    const { player, cover } = players[previous];
    if (player.isConnected) {
      player.replaceWith(cover);
      player.removeAttribute('src');
      cards[previous].classList.remove('is-playing');
    }
    if (reducedMotion.matches) return;
    const options = { duration: 280, easing: 'ease-in-out' };
    if (cards[previous].dataset.orientation === cards[current].dataset.orientation) {
      cards[previous].animate([{ opacity: 1 }, { opacity: 0 }], options);
    }
    cards[current].animate([{ opacity: 0 }, { opacity: 1 }], options);
  }

  const actions = gallery.querySelectorAll('.gallery-contact, .cases-note, .work-all-link');
  gallery.replaceChildren(stage, strip, ...actions);
  selectVideo(0);
})();
