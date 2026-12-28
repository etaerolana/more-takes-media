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

  function selectVideo(index) {
    if (stage.firstElementChild === cards[index]) return;
    stage.querySelector('iframe')?.removeAttribute('src');
    stage.replaceChildren(cards[index]);
    const player = cards[index].querySelector('iframe');
    const cover = document.createElement('button');
    cover.className = 'gallery-play';
    cover.type = 'button';
    cover.setAttribute('aria-label', '▶ ' + cards[index].dataset.workTitle);
    cover.append(buttons[index].querySelector('img').cloneNode());
    cover.addEventListener('click', () => {
      player.src = player.dataset.src + '?autoplay=1';
      cover.remove();
      player.focus();
    });
    player.removeAttribute('src');
    player.parentElement.querySelector('.gallery-play')?.remove();
    player.after(cover);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  const controls = document.createElement('div');
  controls.className = 'related-controls';
  const actions = gallery.querySelectorAll('.gallery-contact, .cases-note, .work-all-link');
  function arrow(step, symbol) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button secondary related-arrow';
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = symbol;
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
      const current = cards.indexOf(stage.firstElementChild);
      selectVideo((current + step + cards.length) % cards.length);
    });
    return button;
  }
  controls.append(arrow(-1, '‹'), strip, arrow(1, '›'));
  gallery.replaceChildren(stage, controls, ...actions);
  selectVideo(0);
})();
