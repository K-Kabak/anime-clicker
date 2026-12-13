'use strict';

const SAVE = 'yuna-v1', BACKUP = SAVE + '-previous';
function decode(raw) {
  try {
    const s = JSON.parse(raw);
    const valid = n => Number.isFinite(n) && n >= 0 && n < 1e120;
    const integer = n => valid(n) && Number.isSafeInteger(n);
    if (!s || s.version !== 1 || ![s.energy, s.lifetime, s.earned].every(valid) ||
        ![s.at, s.burstEnd, s.stars, s.taps, s.rebirths, s.charge, s.bursts].every(integer) ||
        s.charge >= CHARGE || s.burstEnd > s.at + 22000 ||
        !Array.isArray(s.team) || s.team.length !== allies.length ||
        !s.team.every(n => integer(n) && n <= 500) ||
        !Array.isArray(s.skills) || s.skills.length !== skills.length ||
        !s.skills.every((n, i) => integer(n) && n <= skills[i][5]) ||
        !Array.isArray(s.claimed) || !s.claimed.every(n => integer(n) && n < missions.length) ||
        typeof s.sound !== 'boolean' || typeof s.motion !== 'boolean') return null;
    return s;
  } catch { return null; }
}

function readSave(storage, now) {
  const s = decode(storage.getItem(SAVE)) || decode(storage.getItem(BACKUP)) || fresh(now);
  // A device clock correction must not leave the timer frozen in the future.
  if (s.at > now) {
    s.burstEnd = now + Math.max(0, s.burstEnd - s.at);
    s.at = now;
  }
  return s;
}

function writeSave(storage, s) {
  const old = storage.getItem(SAVE);
  if (decode(old)) storage.setItem(BACKUP, old);
  storage.setItem(SAVE, JSON.stringify(s));
}
