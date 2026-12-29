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
function download(name, content) {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/plain;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = name + '.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

const routes = [
  {
    name: 'Morning blue',
    time: '4 hours',
    fare: 540,
    photo: 'cove',
    alt: 'A yacht anchored in a quiet turquoise cove',
    location: 'Cala Comtessa',
    description:
      'Catch the first breeze across the bay. Anchor off the pines at Cala Comtessa and swim before the beach fills up.',
    stops: [
      ['09:00', 'Leave Palma'],
      ['10:15', 'Swim at Cala Comtessa'],
      ['13:00', 'Return to port'],
    ],
  },
  {
    name: 'A day adrift',
    time: '7 hours',
    fare: 890,
    photo: 'deck',
    alt: 'View from the deck of a rocky pine-lined inlet',
    location: 'Portals Vells',
    description:
      'Follow the coast west to Portals Vells. Paddle along the limestone shore and spend the afternoon at anchor over a sandy seabed.',
    stops: [
      ['10:00', 'Leave Palma'],
      ['12:00', 'Lunch and a swim at Portals Vells'],
      ['17:00', 'Return to port'],
    ],
  },
  {
    name: 'Last light',
    time: '2½ hours',
    fare: 395,
    photo: 'sunset',
    alt: 'Sails silhouetted against a copper sunset',
    location: 'Bay of Palma',
    description:
      'Glide past the harbour wall as the light softens. Watch the last sun on the cathedral and follow the shore lights home.',
    stops: [
      ['18:30', 'Leave Palma'],
      ['20:00', 'Drift in the bay'],
      ['21:00', 'Return to port'],
    ],
  },
];
const trip = $('#trip'),
  date = $('#date'),
  guests = $('#guests'),
  food = $('#food'),
  planner = $('dialog');
let active = 0;
$('.choices').innerHTML = routes
  .map(
    (r, j) =>
      `<button aria-controls="itinerary"><small>0${j + 1} / ${r.time}</small><span>${r.name}</span><svg class="icon diagonal" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></button>`,
  )
  .join('');
trip.replaceChildren(...routes.map((r) => new Option(r.name + ' · ' + r.time)));
function choose(index) {
  active = index;
  const r = routes[index],
    photo = $('#destination');
  $$('.choices button').forEach((btn, j) =>
    btn.setAttribute('aria-pressed', j === index),
  );
  photo.src = 'assets/' + r.photo + '.webp';
  photo.alt = r.alt;
  $('figcaption span').textContent = r.location;
  $('.route-text h3').textContent = r.name;
  $('.route-text p').textContent = r.description;
  $('ol').innerHTML = r.stops
    .map(([time, stop]) => `<li><time>${time}</time>${stop}</li>`)
    .join('');
  $('.price span').textContent = '€' + r.fare + ' / private yacht';
}
$$('.choices button').forEach(
  (btn, j) =>
    (btn.onclick = () => {
      choose(j);
      if (!reduced.matches)
        $('#destination').animate(
          [
            { opacity: 0.2, transform: 'scale(1.06)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 600, easing: 'ease-out' },
        );
    }),
);
choose(0);
const now = new Date();
now.setDate(now.getDate() + 1);
date.value = date.min = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-');
function recalculate() {
  const r = routes[trip.selectedIndex];
  const extras = food.checked ? 25 * Number(guests.value) : 0;
  $('#summary').textContent =
    r.time +
    ' · ' +
    r.stops[0][0] +
    ' from Palma · €' +
    r.fare +
    (extras ? ' + €' + extras + ' picnic' : '');
  $('.total strong').textContent = '€' + (r.fare + extras);
}
$$('[data-plan]').forEach(
  (btn) =>
    (btn.onclick = () => {
      trip.selectedIndex = active;
      recalculate();
      planner.showModal();
    }),
);
$('form').onchange = recalculate;
$('form').onsubmit = (e) => {
  e.preventDefault();
  const r = routes[trip.selectedIndex];
  choose(trip.selectedIndex);
  download(
    'marevia-' + date.value,
    [
      'MAREVIA · ' + r.name,
      date.value + ' · Party of ' + guests.value + ' · ' + r.time,
      ...r.stops.map((parts) => parts.join('  ')),
      r.description,
      food.checked ? 'Picnic on board' : 'No picnic',
      'Estimated total ' + $('.total strong').textContent,
      'Times are illustrative and depend on season and weather. This is a concept, not a reservation.',
    ].join('\n\n'),
  );
};
