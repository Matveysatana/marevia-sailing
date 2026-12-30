import { enableRequest, goToRequest } from './request.js';
import { calendar, formatDate } from './dates.js';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = $('.toggle');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  $('header nav').classList.toggle('open', open);
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('header nav').classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
for (const dialog of $$('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      dialog.close();
  });
}
function download(name, content, calendar = false) {
  const url = URL.createObjectURL(
    new Blob([content], {
      type: calendar
        ? 'text/calendar;charset=utf-8'
        : 'text/plain;charset=utf-8',
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = name + (calendar ? '.ics' : '.txt');
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function reveal(selector) {
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          entry.target.animate(
            [
              { opacity: 0, transform: 'translate3d(0,24px,0)' },
              { opacity: 1, transform: 'translate3d(0,0,0)' },
            ],
            { duration: 660, easing: 'cubic-bezier(.18,.7,.22,1)' },
          );
        }
    },
    { threshold: 0.08 },
  );
  $$(selector).forEach((el) => observer.observe(el));
}
function number(value, forms) {
  const form = new Intl.PluralRules('en-GB').select(value);
  return value + ' ' + forms[form === 'one' ? 0 : 2];
}

const routes = [
  {
    name: 'Morning in the bay',
    time: '4 hours',
    fare: 540,
    photo: 'cove',
    alt: 'White yacht in a turquoise bay',
    location: 'Cala Comtessa',
    description:
      'Catch the first breeze, sail along the coast and anchor by the pines. Swim before the beach fills up.',
    stops: [
      ['09:00', 'Depart Palma'],
      ['10:15', 'Swimming at Cala Comtessa'],
      ['13:00', 'Return to port'],
    ],
  },
  {
    name: 'Day on the water',
    time: '7 hours',
    fare: 890,
    photo: 'deck',
    alt: 'Rocky coast viewed from the yacht',
    location: 'Portals Vells',
    description:
      'Head west. Explore the cliffs by paddleboard, enjoy lunch ashore and relax at anchor over a sandy seabed.',
    stops: [
      ['10:00', 'Depart Palma'],
      ['12:00', 'Lunch at Portals Vells'],
      ['14:30', 'Swimming and paddleboarding'],
      ['17:00', 'Return to port'],
    ],
  },
  {
    name: 'Sunset sail',
    time: '2.5 hours',
    fare: 395,
    photo: 'sunset',
    alt: 'Sails against a copper sunset',
    location: 'Bay of Palma',
    description:
      'Set sail past the breakwater as the heat fades. Watch the last light on the cathedral, then follow the waterfront lights back to town.',
    stops: [
      ['18:30', 'Depart Palma'],
      ['20:00', 'Sunset in the bay'],
      ['21:00', 'Return to port'],
    ],
  },
];
const trip = $('#trip'),
  date = $('#date'),
  guests = $('#guests'),
  food = $('#food'),
  photo = $('#photo'),
  planner = $('dialog');
let active = 0;
$('.choices').innerHTML = routes
  .map(
    (r, j) =>
      `<button aria-controls="itinerary"><small>0${j + 1} / ${r.time} · ${r.fare} €</small><span>${r.name}</span><svg class="icon diagonal" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></button>`,
  )
  .join('');
trip.replaceChildren(...routes.map((r) => new Option(r.name + ' · ' + r.time)));
function swap(el, photo, alt) {
  el.src = '../assets/' + photo + '.webp';
  el.alt = alt;
  if (!reduced.matches)
    el.animate(
      [
        { opacity: 0.24, scale: 1.04 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 600, easing: 'ease-out' },
    );
}
function choose(index) {
  active = index;
  trip.selectedIndex = index;
  const r = routes[index];
  $$('.choices button').forEach((btn, j) =>
    btn.setAttribute('aria-pressed', j === index),
  );
  swap($('#destination'), r.photo, r.alt);
  $('.routes figcaption span').textContent = r.location;
  $('.route-text h3').textContent = r.name;
  $('.route-text p').textContent = r.description;
  $('ol').innerHTML = r.stops
    .map(([time, stop]) => `<li><time>${time}</time>${stop}</li>`)
    .join('');
  $('.price span').textContent = r.fare + ' € for the yacht';
  recalculate();
}
$$('.choices button').forEach((btn, j) => (btn.onclick = () => choose(j)));
const moods = [
  [
    2,
    'A sunset sail leaves time for dinner in town. The best seats for two are at the bow, beneath the sail.',
  ],
  [
    0,
    'A short morning sail with a swim stop. You’ll be back ashore by lunch, with half the day still ahead.',
  ],
  [
    1,
    'A whole day for your group. Bring music, enjoy lunch at the stern and take turns paddleboarding.',
  ],
];
function mood(j) {
  const [id, desc] = moods[j];
  $$('.moods button').forEach((b, i) =>
    b.setAttribute('aria-pressed', i === j),
  );
  $('.advice').textContent = desc;
  $('#recommend').innerHTML =
    routes[id].name +
    ' <svg class="icon arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>';
  $('#recommend').onclick = () => choose(id);
}
$$('.moods button').forEach((b, j) => (b.onclick = () => mood(j)));
mood(0);
let frame = 0;
const album = [
  ['aboard', 'Cockpit'],
  ['wheel', 'At the helm'],
  ['deck', 'Deck'],
];
$$('.switch button').forEach(
  (button, j) =>
    (button.onclick = () => {
      frame = (frame + (j ? 1 : -1) + album.length) % album.length;
      swap($('.album img'), ...album[frame]);
      $('.switch span').textContent =
        '0' + (frame + 1) + ' / 03 · ' + album[frame][1];
    }),
);
const now = new Date();
now.setDate(now.getDate() + 1);
date.min = date.value = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-');
function cost() {
  return (
    routes[trip.selectedIndex].fare +
    (food.checked ? 25 * Number(guests.value) : 0) +
    (photo.checked ? 140 : 0)
  );
}
function recalculate() {
  syncRequest();
  const r = routes[trip.selectedIndex];
  $('#summary').textContent =
    r.stops[0][0] +
    '–' +
    r.stops.at(-1)[0] +
    ' · ' +
    r.fare +
    ' €' +
    (food.checked ? ' + ' + 25 * guests.value + ' € for picnic' : '') +
    (photo.checked ? ' + 140 € for photography' : '');
  $('.total strong').textContent = cost() + ' €';
  $('#picnic').setAttribute('aria-pressed', food.checked);
  $('#picnic').textContent = food.checked
    ? 'Remove picnic −'
    : 'Add picnic +';
}
$('#picnic').onclick = () => {
  food.checked = !food.checked;
  recalculate();
};
$$('[data-plan]').forEach(
  (btn) =>
    (btn.onclick = () => {
      trip.selectedIndex = active;
      recalculate();
      planner.showModal();
      planner.scrollTop = 0;
    }),
);
$('dialog form').onchange = () => {
  if (trip.selectedIndex !== active) choose(trip.selectedIndex);
  else recalculate();
};
const party = () => number(Number(guests.value), ['guest', 'guests', 'guests']);
$('dialog form').onsubmit = (e) => {
  e.preventDefault();
  const r = routes[trip.selectedIndex];
  download(
    'With the Wind ' + date.value,
    [
      'WITH THE WIND · ' + r.name,
      new Date(date.value + 'T12:00:00').toLocaleDateString('en-GB') +
        ' · ' +
        party() +
        ' · ' +
        r.time,
      'Meet in Palma 15 minutes before departure. Local time.',
      ...r.stops.map((parts) => parts.join('  ')),
      r.description,
      food.checked ? 'Picnic aboard' : 'No picnic',
      photo.checked ? 'Photography — 1 hour' : 'No photography',
      'Total for yacht ' + cost() + ' €',
      'Sample itinerary, not a booking. Stops and times depend on weather and season.',
    ].join('\n\n'),
  );
};
$('#calendar').onclick = () => {
  if (!$('dialog form').reportValidity()) return;
  const r = routes[trip.selectedIndex];
  const stamp =
    new Date().toISOString().replaceAll(/[-:]/g, '').slice(0, 15) + 'Z';
  const local = (t) =>
    ';TZID=Europe/Madrid:' +
    date.value.replaceAll('-', '') +
    'T' +
    t.replace(':', '') +
    '00';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PoVetru//Plan//EN',
    'BEGIN:VEVENT',
    'UID:' + date.value + '-' + trip.selectedIndex + '@povetru.example',
    'DTSTAMP:' + stamp,
    'DTSTART' + local(r.stops[0][0]),
    'DTEND' + local(r.stops.at(-1)[0]),
    'SUMMARY:With the Wind · ' + r.name,
    'LOCATION:Palma de Mallorca',
    'DESCRIPTION:Plan only, not a booking. ' + party() + ' · ' + cost() + ' €',
    'STATUS:TENTATIVE',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ];
  download('With the Wind ' + date.value, lines.join('\r\n'), true);
};
const route = $('#route'),
  seats = $('#seats'),
  lunch = $('#lunch'),
  camera = $('#camera');
const dateButton = $('#choose-date'),
  popup = $('#sail-dates');
seats.innerHTML = guests.innerHTML;
route.replaceChildren(
  ...routes.map((r) => new Option(r.name + ' · ' + r.location)),
);
function showPicker(open) {
  popup.hidden = !open;
  dateButton.setAttribute('aria-expanded', open);
  if (open) {
    sailDays.sync(date.value);
    const selected =
      popup.querySelector('[aria-pressed="true"]') ||
      popup.querySelector('.days button:enabled');
    selected?.focus({ preventScroll: true });
    if (popup.getBoundingClientRect().bottom > innerHeight)
      popup.scrollIntoView({ block: 'nearest' });
  }
}
const sailDays = calendar(popup, {
  min: date.min,
  onSelect(day) {
    date.value = day;
    recalculate();
    showPicker(false);
    dateButton.focus({ preventScroll: true });
  },
});
dateButton.onclick = () => showPicker(popup.hidden);
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes($('.chooser'))) showPicker(false);
});
$('.chooser').addEventListener('focusout', (e) => {
  if (e.relatedTarget && !$('.chooser').contains(e.relatedTarget))
    showPicker(false);
});
$('.chooser').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    showPicker(false);
    dateButton.focus();
  }
});
function syncRequest() {
  const r = routes[active];
  $('#sail-error').textContent = '';
  route.selectedIndex = active;
  seats.value = guests.value;
  lunch.checked = food.checked;
  camera.checked = photo.checked;
  dateButton.querySelector('span').textContent = formatDate(date.value);
  $('.payline strong').textContent = cost() + ' €';
  $('#sail-when').textContent =
    r.location +
    '\n' +
    r.stops[0][0] +
    ' — ' +
    r.stops.at(-1)[0] +
    '  ·  ' +
    r.time;
}
route.onchange = () => choose(route.selectedIndex);
seats.onchange = () => {
  guests.value = seats.value;
  recalculate();
};
lunch.onchange = () => {
  food.checked = lunch.checked;
  recalculate();
};
camera.onchange = () => {
  photo.checked = camera.checked;
  recalculate();
};
$('#checkout').onclick = () => {
  if (!$('dialog form').reportValidity()) return;
  recalculate();
  goToRequest(planner);
};
enableRequest({
  validate() {
    if (!date.validity.valid) {
      $('#sail-error').textContent = 'Choose a date from tomorrow onward.';
      dateButton.focus();
      return false;
    }
    return true;
  },
  summary: () =>
    routes[active].name +
    ' · ' +
    routes[active].location +
    '\n' +
    formatDate(date.value) +
    ' at ' +
    routes[active].stops[0][0] +
    '\n' +
    party() +
    ' · ' +
    cost() +
    ' € for the yacht',
});
choose(0);
reveal(
  '.intro h2,.facts,.routes figure,.route-text,.occasion-body,.diptych figure,.album,.ledger>div,.depart h2,.questions h2,.sail-photo h2,.pass',
);
