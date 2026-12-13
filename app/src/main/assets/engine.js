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
