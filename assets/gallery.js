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

  gallery.replaceChildren(stage, strip);
  selectVideo(0);
})();
