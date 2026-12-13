'use strict';

const paths = {
  flame: '<path fill="currentColor" stroke="none" d="M12 0C14 6 3 8 4 16c.4 4 4 7 8 7 6 0 10-5 9-11l-3 2C19 8 16 4 12 0Z"/><path fill="#fff3b7" stroke="none" d="M13 11c0 3-5 5-4 9 2 4 8 2 8-2 0-3-3-4-4-7Z"/>',
  bolt: '<path fill="currentColor" d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
  touch: '<path d="M8 11V8a1.8 1.8 0 1 1 3.6 0v5-2a1.7 1.7 0 0 1 3.4 0v2-1a1.6 1.6 0 0 1 3.2 0v2c0-2 3.3-2 3.3.2V17l-2 5H10L3 15c-1-2 1-3 2-2l3 2zM4 9a6 6 0 1 1 12-2"/>',
  team: '<circle cx="10" cy="8" r="4"/><path d="M2 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2M17 5a4 4 0 0 1 0 7m2 3q4 1 3 6"/>',
  gem: '<path d="m2 9 5-6h10l5 6-10 13zM2 9h20M12 3 8 9l4 13 4-13z"/>',
  scroll: '<path d="M6 3h13a3 3 0 0 1 3 3v2h-5V6a3 3 0 0 1 2-3M5 17V6a3 3 0 0 1 3-3m9 5v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1h9v1a3 3 0 0 0 3 3M8 8h5m-5 4h4"/>',
  star: '<path d="M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10ZM4 2v4M2 4h4m14 14v4m-2-2h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M10 2h4l.7 2.4 2.2 1.2 2.4-.5 2 3.5-1.6 1.9v3l1.6 1.9-2 3.5-2.4-.5-2.2 1.2L14 22h-4l-.7-2.4-2.2-1.2-2.4.5-2-3.5 1.6-1.9v-3L2.7 8.6l2-3.5 2.4.5 2.2-1.2z"/>',
  moon: '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10z"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5"/>',
  cross: '<path d="m6 6 12 12M6 18 18 6"/>'
};

function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">' + paths[name] + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
