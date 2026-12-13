'use strict';

const allies = [
  ['Kiko', 'Lisi duszek', 15, 1],
  ['Saki', 'Kapłanka', 100, 6],
  ['Ren', 'Ronin', 680, 34],
  ['Mori', 'Jadeitowy smok', 4400, 185],
  ['Tsuki', 'Księżycowa wróżka', 28000, 1050],
  ['Akio', 'Władca oni', 175000, 6100],
  ['Kuro', 'Kruk wyroczni', 1100000, 35000],
  ['Nagi', 'Pani lasu', 7200000, 210000],
  ['Hina', 'Bogini słońca', 48000000, 1250000]
];

function fresh(now = Date.now()) {
  return {
    version: 1, energy: 0, earned: 0, lifetime: 0, taps: 0,
    team: allies.map(() => 0), skills: [0, 0, 0, 0],
    stars: 0, rebirths: 0, charge: 0, burstEnd: 0, bursts: 0,
    claimed: [], at: now, sound: true, motion: true
  };
}

function earn(s, amount) {
  s.energy += amount;
  s.earned += amount;
  s.lifetime += amount;
}

function production(s, i, count = s.team[i]) {
  const ranks = [10, 25, 50, 100, 200].filter(n => n <= count).length;
  return count * allies[i][3] * 2 ** ranks * (1 + 0.25 * s.stars) * 1.5 ** s.skills[1];
}

function perSecond(s) {
  return s.team.reduce((sum, _, i) => sum + production(s, i), 0);
}

function tapValue(s) {
  return (1 + 0.25 * s.stars) * 2 ** s.skills[0] + perSecond(s) * 0.05;
}

// Each individual price is rounded before adding it to a bundle.
function quote(s, i, qty) {
  const start = s.team[i];
  let cost = 0, count = 0;
  while (start + count < 500 && count < qty) {
    const next = Math.ceil(allies[i][2] * 1.15 ** (start + count));
    if (qty === Infinity && cost + next > s.energy) break;
    cost += next;
    count++;
  }
  return { cost, count, ok: count > 0 && cost <= s.energy };
}

function buy(s, i, qty) {
  const q = quote(s, i, qty);
  if (!q.ok) return false;
  s.energy -= q.cost;
  s.team[i] += q.count;
  return true;
}

const skills = [
  ['Ognisty dotyk', 'Podwaja bazową moc dotyku', 'flame', 30, 3.2, 60],
  ['Więź duchów', 'Produkcja drużyny ×1,5', 'team', 250, 4, 45],
  ['Długi rozbłysk', 'Rozbłysk trwa o 2 s dłużej', 'bolt', 800, 5, 6],
  ['Nocna warta', 'Limit offline dłuższy o 2 godz.', 'moon', 2000, 6, 8]
];

function skillCost(s, i) {
  const [, , , base, factor, limit] = skills[i];
  return s.skills[i] >= limit ? Infinity : Math.ceil(base * factor ** s.skills[i]);
}

function train(s, i) {
  const cost = skillCost(s, i);
  if (s.energy < cost) return false;
  s.energy -= cost;
  s.skills[i]++;
  return true;
}

const CHARGE = 40;
const burstDuration = s => 10 + 2 * s.skills[2];
const offlineHours = s => 8 + 2 * s.skills[3];
const boost = s => s.at < s.burstEnd ? 3 : 1;

function tap(s) {
  const gain = tapValue(s) * boost(s);
  earn(s, gain);
  s.taps++;
  if (boost(s) === 1 && ++s.charge >= CHARGE) {
    s.charge = 0;
    s.burstEnd = s.at + burstDuration(s) * 1000;
    s.bursts++;
  }
  return gain;
}

// Settle elapsed time before every purchase. Triple only the overlapping milliseconds.
function advance(s, now) {
  const elapsed = Math.max(0, Math.min(now - s.at, offlineHours(s) * 3600000));
  const boosted = Math.min(elapsed, Math.max(0, s.burstEnd - s.at));
  const amount = perSecond(s) * (elapsed + 2 * boosted) / 1000;
  earn(s, amount);
  s.at = Math.max(now, s.at);
  return amount;
}

const missions = [
  ['Pierwsze iskry', 'Dotknięcia kuli', s => s.taps, 10, 10],
  ['Małe stado', 'Poziomy Kiko', s => s.team[0], 5, 50],
  ['Pełna moc', 'Rozbłyski', s => s.bursts, 1, 80],
  ['Trzy dusze', 'Różni towarzysze', s => s.team.filter(Boolean).length, 3, 300],
  ['Wspólny rytm', 'Energia na sekundę', perSecond, 100, 1200],
  ['Opiekun lasu', 'Poziomy Mori', s => s.team[3], 3, 6000],
  ['Pod księżycem', 'Energia w tym życiu', s => s.earned, 100000, 18000],
  ['Krąg oni', 'Poziomy Akio', s => s.team[5], 5, 300000],
  ['Dziewięć duchów', 'Różni towarzysze', s => s.team.filter(Boolean).length, 9, 15000000]
];

function ready(s, i) {
  return !s.claimed.includes(i) && missions[i][2](s) >= missions[i][3];
}

function claim(s, i) {
  if (!ready(s, i)) return false;
  s.claimed.push(i);
  earn(s, missions[i][4]);
  return true;
}

const threshold = 250000;
const potential = s => Math.floor(Math.sqrt(s.earned / threshold));
function rebirth(s) {
  const stars = potential(s);
  if (!stars) return false;
  const { at, lifetime, sound, motion, rebirths } = s;
  Object.assign(s, fresh(at), {
    lifetime, sound, motion, rebirths: rebirths + 1, stars: s.stars + stars
  });
  return true;
}

function level(s) {
  const n = Math.floor(Math.log2(1 + s.lifetime / 50));
  const base = 50 * (2 ** n - 1);
  return { number: n + 1, progress: (s.lifetime - base) / (base + 50),
    next: 2 * base + 50 };
}
