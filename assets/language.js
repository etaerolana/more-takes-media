(() => {
  const dictionary = window.mtmTranslations;
  const textOriginals = new WeakMap();
  const attrOriginals = new WeakMap();
  const localLinks = new WeakMap();
  const attrs = ['aria-label', 'alt', 'placeholder'];
  const descriptionMeta = document.querySelector('meta[name="description"]');
  const originalDescription = descriptionMeta?.content;
  let language = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ru';
  const normal = value => value.replaceAll('\u00ad','').replaceAll('—','–').replace(/\s+/g,' ').trim();
  const lookup = value => dictionary[normal(value)] ?? value;
  const translate = value => language === 'en' ? lookup(value) : value;

  function localize() {
    document.documentElement.lang = language;
    if (originalDescription) descriptionMeta.content = translate(originalDescription);
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement?.closest('script,style,[contenteditable]')
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    let textNode;
    while ((textNode = walker.nextNode())) {
      if (!textOriginals.has(textNode)) {
        const original = textNode.nodeValue;
        if (lookup(original) === original || !/[А-Яа-яЁё]/.test(original)) continue;
        textOriginals.set(textNode, original);
      }
      const original = textOriginals.get(textNode);
      textNode.nodeValue = language === 'ru' ? original : original.replace(/\S(?:[\s\S]*\S)?/, () => lookup(original));
    }
    document.querySelectorAll('[aria-label],[alt],[placeholder]').forEach(element => {
      if (!attrOriginals.has(element)) attrOriginals.set(element, {});
      const original = attrOriginals.get(element);
      attrs.forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        const value = element.getAttribute(attribute);
        if (/[А-Яа-яЁё]/.test(value)) original[attribute] = value;
        if (original[attribute]) element.setAttribute(attribute, translate(original[attribute]));
      });
    });
    document.querySelectorAll('a[href]').forEach(link => {
      const initial = localLinks.get(link) ?? link.getAttribute('href');
      if (!/^(?:index|service(?:s|-[a-z]+)?|portfolio|about|legal)\.html(?:[?#]|$)/.test(initial)) return;
      localLinks.set(link, initial);
      const target = new URL(initial, location.href);
      if (language === 'en') target.searchParams.set('lang','en');
      link.setAttribute('href', language === 'en'
        ? target.pathname.split('/').pop()+target.search+target.hash : initial);
    });
    const count = document.querySelector('#format-count');
    if (count) {
      const cards = [...document.querySelectorAll('#formats-grid .format-card')];
      const shown = cards.filter(card => !card.hidden).length;
      count.textContent = language === 'en'
        ? `Showing ${shown} of ${cards.length} formats`
        : `Показано ${shown} из ${cards.length} направлений`;
    }
    document.querySelectorAll('[data-language]').forEach(button => {
      button.setAttribute('aria-pressed',String(button.dataset.language===language));
    });
  }

  window.mtmLanguage = {translate};
  document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => {
      language = button.dataset.language;
      const next = new URL(location.href);
      if (language === 'en') next.searchParams.set('lang','en');
      else next.searchParams.delete('lang');
      try {history.replaceState(null,'',next.href);} catch { /* Local file may restrict history. */ }
      localize();
    });
  });
  localize();
})();
