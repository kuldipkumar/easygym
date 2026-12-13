// Original, stylised front/back body map. Muscle regions are links to their pages.
const GREY = 'class="bm-base"';

function region(id, label, shapes) {
  return `<a href="#/muscle/${id}" aria-label="${label}" class="bm-link" data-muscle="${id}"><title>${label}</title>${shapes}</a>`;
}
const ell = (cx, cy, rx, ry, rot = 0) =>
  `<ellipse class="bm-m" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
const path = (d) => `<path class="bm-m" d="${d}"/>`;
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - Number(x)},${y}`);

function base() {
  return `
  <ellipse ${GREY} cx="100" cy="36" rx="19" ry="23"/>
  <rect ${GREY} x="90" y="54" width="20" height="18" rx="6"/>
  <path ${GREY} d="M66,74 Q100,64 134,74 L140,120 Q136,200 128,212 L72,212 Q64,200 60,120 Z"/>
  <circle ${GREY} cx="41" cy="238" r="9"/><circle ${GREY} cx="159" cy="238" r="9"/>
  <path ${GREY} d="M72,206 L128,206 L132,236 L68,236 Z"/>
  <circle ${GREY} cx="85" cy="332" r="10"/><circle ${GREY} cx="115" cy="332" r="10"/>
  <ellipse ${GREY} cx="82" cy="414" rx="13" ry="7"/><ellipse ${GREY} cx="118" cy="414" rx="13" ry="7"/>`;
}

export function bodyMapSVG(view = 'front') {
  const pecL = 'M99,80 L76,80 Q64,98 72,118 Q86,126 99,121 Z';
  const latL = 'M98,96 L74,96 Q64,140 80,190 L98,196 Z';
  const front = `
    ${region('shoulders', 'Shoulders', ell(62, 90, 15, 17, -15) + ell(138, 90, 15, 17, 15))}
    ${region('chest', 'Chest', path(pecL) + path(mirror(pecL)))}
    ${region('core', 'Core (abs)', `<rect class="bm-m" x="83" y="125" width="34" height="78" rx="12"/>` +
      path('M80,128 L72,128 Q68,170 76,200 L82,200 Z') + path(mirror('M80,128 L72,128 Q68,170 76,200 L82,200 Z')))}
    ${region('biceps', 'Biceps', ell(53, 138, 10, 24, 8) + ell(147, 138, 10, 24, -8))}
    ${region('forearms', 'Forearms', ell(45, 196, 9, 26, 8) + ell(155, 196, 9, 26, -8))}
    ${region('quads', 'Quads', ell(84, 278, 17, 47, 3) + ell(116, 278, 17, 47, -3))}
    ${region('calves', 'Calves (lower legs)', ell(83, 372, 11, 33) + ell(117, 372, 11, 33))}`;
  const back = `
    ${region('back', 'Back', path('M100,64 L128,80 L100,118 L72,80 Z') + path(latL) + path(mirror(latL)))}
    ${region('shoulders', 'Shoulders (rear)', ell(62, 90, 15, 17, -15) + ell(138, 90, 15, 17, 15))}
    ${region('triceps', 'Triceps', ell(53, 138, 10, 24, 8) + ell(147, 138, 10, 24, -8))}
    ${region('forearms', 'Forearms', ell(45, 196, 9, 26, 8) + ell(155, 196, 9, 26, -8))}
    ${region('glutes', 'Glutes', ell(86, 224, 16, 19) + ell(114, 224, 16, 19))}
    ${region('hamstrings', 'Hamstrings', ell(84, 288, 15, 40, 3) + ell(116, 288, 15, 40, -3))}
    ${region('calves', 'Calves', ell(83, 370, 13, 32) + ell(117, 370, 13, 32))}`;
  return `<svg class="bodymap" viewBox="20 0 160 430" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Body map, ${view} view">
    ${base()}${view === 'front' ? front : back}</svg>`;
}
