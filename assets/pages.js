// Some browsers make clicked text inputs focus-visible. Track the input method
// so a pointer never acquires the decorative keyboard ring.
const root = document.documentElement;
const markPointer = () => { root.dataset.focusOrigin = 'pointer'; };
document.addEventListener('pointerdown', markPointer, true);
document.addEventListener('pointermove', markPointer, { passive:true });
document.addEventListener('keydown', event => {
  if (event.key === 'Tab' || event.key.startsWith('Arrow')) {
    root.dataset.focusOrigin = 'keyboard';
  }
}, true);

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  navigation.classList.toggle('open', open);
  navigation.inert = mobileNav.matches && !open;
}

const header = document.querySelector('.header');
const mobileNav = window.matchMedia('(max-width: 860px)');
setMenu(false);

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('pointerdown', event => {
  if (!header.contains(event.target) && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
mobileNav.addEventListener('change', () => setMenu(false));
const headerRevealPosition = 600;
function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY >= headerRevealPosition);
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', updateHeader);
updateHeader();

const form = document.querySelector('#brief-form');
const format = form.elements.format;
const allowedFormats = new Set([...format.options].map(option => option.value));
const url = new URL(location.href);
const incomingFormat = url.searchParams.get('format');
if (document.body.hasAttribute('data-service-overview')) {
  const legacyPages = new Map([
    ['podcast', 'service-podcasts.html'],
    ['lecture-course', 'service-courses.html'],
  ]);
  const page = legacyPages.get(incomingFormat);
  if (page) {
    const target = new URL(page, url);
    target.search = url.search;
    target.searchParams.delete('format');
    target.hash = url.hash;
    location.replace(target.href);
  }
}
// Keep old shared brief URLs useful by sending them to the inline form.
if (url.searchParams.get('brief') === '1') {
  url.searchParams.delete('brief');
  url.hash = 'brief-form';
  history.replaceState(history.state, '', url.href);
}
const workContext = document.querySelector('#work-context');
const workLabel = document.querySelector('#work-label');
// The placeholder gallery contains no work entries. Only real gallery cards may supply a title.
const workTitles = new Map([...document.querySelectorAll('[data-work-id][data-work-title]')]
  .map(node => [node.dataset.workId, node.dataset.workTitle]));
let work = workTitles.get(url.searchParams.get('work')) || '';
let hasExplicitFormat = false;
if (incomingFormat && allowedFormats.has(incomingFormat)) format.value = incomingFormat;
format.addEventListener('change', () => { hasExplicitFormat = true; });

function showWork() {
  workLabel.textContent = work;
  workContext.hidden = !work;
}
showWork();

const previewResult = document.querySelector('#form-result');
const message = form.elements.message;
const phone = form.elements.phone;
const nameField = form.elements.name;
const briefDialog = document.querySelector('#brief-dialog');
const choicePanel = briefDialog.querySelector('.contact-choice-panel');
const dialogForm = briefDialog.querySelector('.brief-dialog-content');
const formMarker = document.createComment('Brief form position');
form.before(formMarker);
let dialogTrigger;

function showBrief() {
  choicePanel.hidden = true;
  briefDialog.setAttribute('aria-labelledby', 'contact-title');
  dialogForm.append(form);
  briefDialog.querySelector('[data-close-brief]').focus({ preventScroll: true });
}

function openBrief(trigger, choose) {
  dialogTrigger = trigger;
  briefDialog.showModal();
  if (!cookieNotice.hidden) cookieNotice.hidden = true;
  if (choose) {
    choicePanel.hidden = false;
    document.querySelector('#choice-format').textContent = format.selectedOptions[0].textContent;
    briefDialog.setAttribute('aria-labelledby', 'choice-title');
  } else {
    showBrief();
  }
}

briefDialog.querySelector('[data-show-brief]').addEventListener('click', showBrief);
briefDialog.querySelector('[data-close-brief]').addEventListener('click', () => briefDialog.close());
briefDialog.addEventListener('click', event => {
  if (event.target === briefDialog) briefDialog.close();
});
briefDialog.addEventListener('close', () => {
  formMarker.after(form);
  cookieNotice.hidden = Boolean(readNoticeState());
  dialogTrigger?.focus({ preventScroll: true });
});

function nationalDigits(value) {
  const digits = value.replace(/\D/g, '');
  return /^[78]/.test(digits) && (digits.length === 11 || value.startsWith('+7'))
    ? digits.slice(1, 11) : digits.slice(0, 10);
}

let previousPhone = phone.value;
function maskPhone(event) {
  const value = phone.value;
  const caret = phone.selectionStart ?? value.length;
  const countryPrefix = value.startsWith('+7');
  let digits = nationalDigits(value);
  let digitsBeforeCaret = Math.max(0, value.slice(0, caret).replace(/\D/g, '').length - Number(countryPrefix));
  if (event.inputType === 'deleteContentBackward' && countryPrefix &&
      digits === nationalDigits(previousPhone) && digitsBeforeCaret > 0) {
    digits = digits.slice(0, digitsBeforeCaret - 1) + digits.slice(digitsBeforeCaret);
    digitsBeforeCaret--;
  }
  const a = digits.slice(0, 3), b = digits.slice(3, 6), c = digits.slice(6, 8), d = digits.slice(8, 10);
  phone.value = a ? '+7 (' + a + (a.length === 3 ? ')' : '') + (b ? ' ' + b : '') +
    (c ? '-' + c : '') + (d ? '-' + d : '') : '';
  if (countryPrefix && caret < value.length) {
    const positions = [...phone.value.matchAll(/\d/g)];
    const newCaret = positions[digitsBeforeCaret]?.index + 1 || phone.value.length;
    phone.setSelectionRange(newCaret, newCaret);
  }
  previousPhone = phone.value;
}
phone.addEventListener('focus', () => { previousPhone = phone.value; });
phone.addEventListener('input', maskPhone);
function uiText(value) {return window.mtmLanguage?.translate(value) || value;}

const cookieNotice = document.querySelector('.cookie-notice');
function readNoticeState() {
  try {return localStorage.getItem('mtm-notice-ok') || sessionStorage.getItem('mtm-notice-closed');}
  catch {return false;}
}
cookieNotice.hidden = Boolean(readNoticeState());
document.querySelectorAll('[data-dismiss-cookies]').forEach(button => {
  button.addEventListener('click', () => {
    cookieNotice.hidden = true;
    try {
      if (button.classList.contains('icon-close')) sessionStorage.setItem('mtm-notice-closed','1');
      else localStorage.setItem('mtm-notice-ok','1');
    } catch { /* The notice still closes when storage is disabled. */ }
  });
});
function clearFormPreview() {
  previewResult.hidden = true;
}
form.addEventListener('input', clearFormPreview);
form.addEventListener('change', clearFormPreview);
document.querySelector('#clear-work').addEventListener('click', () => {
  work = '';
  showWork();
  clearFormPreview();
  message.focus();
});

function applyBriefContext(link) {
  const context = link.dataset.format;
  if (context && !hasExplicitFormat && allowedFormats.has(context) && format.value !== context) {
    format.value = context;
    clearFormPreview();
  }
  const pickedWork = workTitles.get(link.dataset.work);
  if (pickedWork && pickedWork !== work) {
    work = pickedWork;
    showWork();
    clearFormPreview();
  }
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href="#brief-form"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  applyBriefContext(link);
  if (link.getAttribute('aria-haspopup') !== 'dialog') return;
  event.preventDefault();
  openBrief(link, link.hasAttribute('data-contact-choice'));
});

const validators = [
  [nameField, () => !nameField.value.trim(), 'Укажите имя или компанию.'],
  [phone, () => nationalDigits(phone.value).length !== 10, 'Укажите телефон полностью.'],
  [form.elements.email, () => form.elements.email.validity.typeMismatch, 'Укажите почту в формате name@example.com.'],
  [form.elements.reference, () => {
    const value = form.elements.reference.value.trim();
    return value !== '' && (form.elements.reference.validity.typeMismatch || !/^https?:\/\//i.test(value));
  }, 'Укажите полную ссылку, начиная с https://.'],
  [form.elements.consent, () => !form.elements.consent.checked, 'Отметьте согласие, чтобы продолжить.'],
];

function updateFieldError(field, errorText) {
  const hint = document.getElementById('brief-error-' + field.name);
  hint.textContent = errorText ? uiText(errorText) : '';
  hint.hidden = !errorText;
  if (errorText) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

for (const [field, invalid, errorText] of validators) {
  field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid')) updateFieldError(field, invalid() ? errorText : '');
  });
}
form.noValidate = true;

const submitButton = form.querySelector('.submit');
const statusText = {
  sending: 'Отправляем заявку…',
  success: 'Спасибо! Заявка отправлена. Мы свяжемся с вами.',
  error: 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.',
};
// Скрытое поле-ловушка: боты заполняют его, люди — нет.
const honeypot = document.createElement('input');
honeypot.type = 'text';
honeypot.name = 'company';
honeypot.tabIndex = -1;
honeypot.autocomplete = 'off';
honeypot.hidden = true;
form.append(honeypot);

const staticPreview = location.hostname.endsWith('.github.io');
if (staticPreview) {
  const note = document.querySelector('#preview-note');
  if (note) note.textContent = document.documentElement.lang === 'en'
    ? 'Preview: sending is available on the production server.'
    : 'В предпросмотре заявка не отправляется. Отправка доступна на рабочем сайте.';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  clearFormPreview();
  let firstInvalid;
  for (const [field, invalid, errorText] of validators) {
    const failed = invalid();
    updateFieldError(field, failed ? errorText : '');
    if (failed) {
      const optional = field.closest('.brief-optional');
      if (optional) optional.open = true;
      firstInvalid ??= field;
    }
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }
  if (staticPreview) {
    previewResult.textContent = document.documentElement.lang === 'en'
      ? 'The fields are valid. The request has not been submitted.'
      : 'Поля заполнены. Заявка не отправлена: это предпросмотр.';
    previewResult.hidden = false;
    previewResult.focus();
    return;
  }
  submitButton.disabled = true;
  previewResult.textContent = uiText(statusText.sending);
  previewResult.hidden = false;
  try {
    const payload = new FormData(form);
    if (work) payload.set('work', work);
    const response = await fetch('send.php', {
      method: 'POST',
      body: payload,
      headers: { Accept: 'application/json' },
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.ok) throw new Error('send-failed');
    previewResult.textContent = uiText(statusText.success);
    form.reset();
    hasExplicitFormat = false;
    work = '';
    showWork();
    for (const [field] of validators) updateFieldError(field, '');
  } catch {
    previewResult.textContent = uiText(statusText.error);
  } finally {
    submitButton.disabled = false;
    previewResult.hidden = false;
    previewResult.focus();
  }
});
document.querySelector('#brief-fields').disabled = false;

const copyDetails = document.querySelector('#copy-details');
if (copyDetails) {
  copyDetails.addEventListener('click', async () => {
    const list = document.querySelector('#details dl');
    const status = document.querySelector('#details-status');
    const text = [...list.children].map(line => `${line.querySelector('dt').textContent}: ${line.querySelector('dd').textContent}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = uiText('Реквизиты скопированы.');
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(list);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = uiText('Реквизиты выделены. Скопируйте их с клавиатуры.');
    }
  });
}

const filters = [...document.querySelectorAll('[data-format-filter]')];
const cards = [...document.querySelectorAll('#formats-grid .format-card')];
function filterFormats(key) {
  let count = 0;
  cards.forEach(card => {
    card.hidden = key !== 'all' && !card.dataset.formatGroup.split(/\s+/).includes(key);
    if (!card.hidden) count++;
  });
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.formatFilter === key)));
  document.querySelector('#format-count').textContent = document.documentElement.lang === 'en'
    ? `Showing ${count} of ${cards.length} formats` : `Показано ${count} из ${cards.length} направлений`;
}
filters.forEach(button => button.addEventListener('click', () => {
  filterFormats(button.dataset.formatFilter);
}));

document.querySelectorAll('.what-we-do').forEach(section => {
  const scenes = section.querySelectorAll('[data-what-we-do-scene]');
  section.addEventListener('toggle', event => {
    const row = event.target;
    if (!row.open || !row.hasAttribute('data-what-we-do-row')) return;
    scenes.forEach(scene => {
      scene.hidden = scene.dataset.whatWeDoScene !== row.dataset.whatWeDoRow;
    });
  }, true);
});

const relatedTrack = document.querySelector('#related-track');
if (relatedTrack) {
  const controls = document.querySelector('.related-controls');
  const previous = controls.querySelector('[data-related-step="-1"]');
  const next = controls.querySelector('[data-related-step="1"]');

  function updateCarousel() {
    const remaining = relatedTrack.scrollWidth - relatedTrack.clientWidth;
    controls.hidden = remaining <= 1;
    previous.setAttribute('aria-disabled', String(relatedTrack.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(relatedTrack.scrollLeft >= remaining - 1));
  }

  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-related-step]');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const [first, second] = relatedTrack.children;
    const cardStep = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    relatedTrack.scrollBy({
      left: cardStep * Number(button.dataset.relatedStep),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  });
  relatedTrack.addEventListener('scroll', updateCarousel, { passive: true });
  window.addEventListener('resize', updateCarousel);
  updateCarousel();
}

const formatDialog = document.querySelector('#format-dialog');
const formatMore = [...document.querySelectorAll('.format-more')];
let formatTrigger;

function openFormatDetails(trigger) {
  const template = document.getElementById(`summary-${trigger.dataset.formatDetails}`);
  const description = template.content.cloneNode(true);
  const walker = document.createTreeWalker(description, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    node.nodeValue = node.nodeValue.replace(/\S(?:[\s\S]*\S)?/, text => uiText(text));
  }
  formatTrigger = trigger;
  formatDialog.querySelector('h2').textContent = trigger.closest('.format-card').querySelector('h3').textContent.trim();
  const content = formatDialog.querySelector('.format-dialog-copy');
  const development = document.createElement('p');
  development.className = 'format-development-note';
  development.textContent = uiText('Страница в разработке!');
  if (trigger.closest('.format-card').querySelector('.service-page-link')) {
    content.replaceChildren(description);
  } else {
    content.replaceChildren(development, description);
  }
  formatDialog.showModal();
  content.scrollTop = 0;
}

if (formatDialog) {
  formatMore.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => openFormatDetails(button));
  });
  formatDialog.querySelector('.icon-close').addEventListener('click', () => formatDialog.close());
  formatDialog.addEventListener('click', event => {
    if (event.target === formatDialog) formatDialog.close();
  });
  formatDialog.addEventListener('close', () => {
    if (!briefDialog.open && !formatDialog.open) formatTrigger?.focus({ preventScroll: true });
  });
}

function revealAnchor() {
  const id = location.hash.slice(1);
  if (!id) return;
  const target = id === 'contact' ? form : document.getElementById(id);
  if (!target) return;
  const card = target.closest('.format-card');
  if (card?.hidden) filterFormats('all');
  if (target.matches('details')) target.open = true;
  if (card) card.scrollIntoView();
  else if (target.matches('details') || id === 'contact' || id === 'brief-form') target.scrollIntoView();
}
window.addEventListener('hashchange', revealAnchor);
window.addEventListener('pageshow', event => {
  // A bfcache restore preserves JS state and the browser-restored field values.
  if (!event.persisted) revealAnchor();
});

const crewDialog = document.querySelector('#crew-dialog');
if (crewDialog) {
  const content = crewDialog.querySelector('.format-dialog-copy');
  let trigger;
  document.querySelectorAll('[data-crew-profile]').forEach(button => {
    button.addEventListener('click', () => {
      trigger = button;
      const card = button.closest('.crew-card');
      const template = document.getElementById(`crew-profile-${button.dataset.crewProfile}`);
      const profile = template.content.cloneNode(true);
      profile.querySelectorAll('p,blockquote').forEach(node => {
        node.textContent = uiText(node.textContent.trim());
      });
      crewDialog.querySelector('h2').textContent = card.querySelector('.crew-role').textContent.trim();
      content.replaceChildren(profile);
      crewDialog.showModal();
      content.scrollTop = 0;
    });
  });
  crewDialog.querySelector('.icon-close').addEventListener('click', () => crewDialog.close());
  crewDialog.addEventListener('click', event => {
    if (event.target === crewDialog) crewDialog.close();
  });
  crewDialog.addEventListener('close', () => trigger?.focus({ preventScroll: true }));
}

document.querySelectorAll('.work-gallery').forEach(gallery => {
  const image = gallery.querySelector('.gallery-image');
  const previews = Array.from(gallery.querySelectorAll('[data-gallery-pick]'));
  const frameClasses = previews.map(preview => Array.from(preview.classList).find(name => name.startsWith('frame-')));
  let current = 0;

  function showFrame(index) {
    current = (index + previews.length) % previews.length;
    image.classList.remove(...frameClasses);
    image.classList.add(frameClasses[current]);
    previews.forEach((preview, position) => preview.setAttribute('aria-pressed', String(position === current)));
  }

  previews.forEach((preview, index) => preview.addEventListener('click', () => showFrame(index)));
  gallery.querySelectorAll('[data-gallery-step]').forEach(button => {
    button.addEventListener('click', () => showFrame(current + Number(button.dataset.galleryStep)));
  });
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showFrame(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target.matches('[data-gallery-pick]')) previews[current].focus();
  });
});
