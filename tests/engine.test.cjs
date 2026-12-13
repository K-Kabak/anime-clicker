const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const scripts = ['engine', 'save'].map(name =>
  fs.readFileSync('app/src/main/assets/' + name + '.js', 'utf8')).join('\n');
const game = new Function(scripts + '\nreturn { fresh, buy, quote, production, train, tap, advance, claim, rebirth, level, readSave, writeSave, SAVE, decode };')();

test('first recruit, passive gain and level progress', () => {
  const s = game.fresh(0);
  assert.equal(game.buy(s, 0, 1), false);
  for (let i = 0; i < 15; i++) game.tap(s);
  assert.ok(game.buy(s, 0, 1));
  assert.equal(game.advance(s, 35000), 35);
  assert.deepEqual(game.level(s), { number: 2, progress: 0, next: 150 });
});

test('bulk and maximum purchases charge exactly the same as individual levels', () => {
  const a = game.fresh(0), b = game.fresh(0);
  a.energy = b.energy = 5000;
  assert.ok(game.buy(a, 0, 10));
  assert.equal(game.production(a, 0), 20);
  assert.ok(game.buy(a, 0, Infinity));
  while (game.buy(b, 0, 1)) {}
  assert.deepEqual(a, b);
  assert.equal(game.buy(a, 0, Infinity), false);
});

test('burst expiry splits elapsed time and active taps use ×3', () => {
  const s = game.fresh(0);
  s.team[0] = 1;
  for (let i = 0; i < 40; i++) game.tap(s);
  assert.equal(s.bursts, 1);
  assert.equal(game.tap(s), 1.05 * 3);
  assert.equal(game.advance(s, 12000), 32);
  assert.equal(game.tap(s), 1.05);
  assert.equal(game.advance(s, 12000), 0);
});

test('offline limit, skill cost and rejected purchase', () => {
  const s = game.fresh(0);
  s.team[0] = 1;
  assert.equal(game.train(s, 3), false);
  assert.equal(game.advance(s, 86400000), 8 * 3600);
  assert.ok(game.train(s, 3));
  assert.equal(s.energy, 26800);
  assert.equal(game.advance(s, 2 * 86400000), 10 * 3600);
});

test('claims are single-use and prestige preserves permanent progress', () => {
  const s = game.fresh(0);
  assert.equal(game.rebirth(s), false);
  assert.equal(game.claim(s, 0), false);
  s.taps = 10;
  assert.ok(game.claim(s, 0));
  assert.equal(game.claim(s, 0), false);
  s.earned = s.lifetime = 1000000;
  s.sound = false;
  assert.ok(game.rebirth(s));
  assert.equal(s.energy, 0);
  assert.equal(s.lifetime, 1000000);
  assert.equal(s.sound, false);
  assert.equal(s.stars, 2);
  assert.equal(game.tap(s), 1.5);
  assert.deepEqual(s.claimed, []);
});

test('corrupt save falls back to previous slot and clock rollback gives no profit', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k), setItem: (k,v) => data.set(k,v) };
  const s = game.fresh(2000);
  game.tap(s);
  game.writeSave(storage, s);
  game.tap(s);
  game.writeSave(storage, s);
  assert.equal(game.readSave(storage, 2000).energy, 2);
  data.set(game.SAVE, '{');
  const recovered = game.readSave(storage, 1000);
  assert.equal(recovered.energy, 1);
  assert.equal(recovered.at, 1000);
  assert.equal(game.decode(JSON.stringify({ ...s, team: [] })), null);
});
