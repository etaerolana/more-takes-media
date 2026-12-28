(() => {
  const gallery = document.querySelector('#cases');
  const cards = [...gallery.querySelectorAll('.case-card')];
  const stage = document.createElement('div');
  stage.className = 'gallery-stage';
  const strip = document.createElement('div');
  strip.className = 'gallery-strip';

  const dialog = document.createElement('dialog');
  dialog.className = 'format-dialog gallery-dialog';
  dialog.setAttribute('aria-labelledby', 'gallery-title');
  dialog.innerHTML = `
    <div class="format-dialog-heading">
      <button type="button" class="icon-close" aria-label="Закрыть окно">×</button>
      <h2 id="gallery-title"></h2>
    </div>
    <div class="format-dialog-copy"></div>`;
  const screen = dialog.querySelector('.format-dialog-copy');
  dialog.querySelector('.icon-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => screen.replaceChildren());
  document.body.append(dialog);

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
  cards.forEach((card, index) => {
    const player = card.querySelector('iframe');
    const cover = document.createElement('button');
    cover.className = 'gallery-play';
    cover.type = 'button';
    cover.setAttribute('aria-label', '▶ ' + card.dataset.workTitle);
    cover.append(buttons[index].querySelector('img').cloneNode());
    player.replaceWith(cover);
    cover.setAttribute('aria-haspopup', 'dialog');
    cover.addEventListener('click', () => {
      dialog.querySelector('h2').textContent = card.querySelector('h3').textContent;
      dialog.classList.toggle('is-portrait', card.dataset.orientation === 'portrait');
      const frame = document.createElement('div');
      frame.className = 'case-frame';
      const video = player.cloneNode();
      video.src = player.dataset.src + '?autoplay=1';
      frame.append(video);
      screen.replaceChildren(frame);
      dialog.showModal();
    });
    stage.append(card);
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
