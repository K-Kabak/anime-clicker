'use strict';

const $ = id => document.getElementById(id);
const tabs = ['Drużyna', 'Talenty', 'Misje', 'Odrodzenie'];
const nav = [...document.querySelectorAll('[data-tab]')];
const sizes = [...document.querySelectorAll('[data-qty]')];
let tab = 0, qty = 1, sleeping = false, s, timer, audio, confirmAction, previousFocus;
let saveWarning = false;

function fmt(value) {
  if (value === Infinity) return 'Maks.';
  if (value >= 1e15) return value.toExponential(2).replace('e+', 'e').replace('.', ',');
  const tier = Math.max(0, Math.floor(Math.log10(Math.max(1, value)) / 3));
  const n = value / 1000 ** tier;
  const scale = n < 10 ? 100 : n < 100 ? 10 : 1;
  return String(Math.floor(n * scale) / scale).replace('.', ',') + ['', ' tys.', ' mln', ' mld', ' bln'][tier];
}

function notify(text) {
  clearTimeout(timer);
  $('toast').textContent = text;
  $('toast').hidden = false;
  timer = setTimeout(() => { $('toast').hidden = true; }, 2100);
}

function persist() {
  try {
    writeSave(localStorage, s);
    saveWarning = false;
  } catch {
    if (!saveWarning) notify('Nie udało się zapisać gry na urządzeniu.');
    saveWarning = true;
  }
}

function show(title, html, label = 'Rozumiem', action = null) {
  if ($('shade').hidden) previousFocus = document.activeElement;
  $('modalTitle').textContent = title;
  $('message').innerHTML = html;
  $('confirm').textContent = label;
  confirmAction = action;
  $('shade').hidden = false;
  $('confirm').focus({ preventScroll: true });
}

function hide() {
  $('shade').hidden = true;
  confirmAction = null;
  if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
}

$('close').onclick = hide;
$('shade').onclick = e => { if (e.target === $('shade')) hide(); };
$('confirm').onclick = () => {
  const action = confirmAction;
  hide();
  if (action) action();
};

function select(next) {
  tab = next;
  $('title').textContent = tabs[tab];
  nav.forEach((b, i) => {
    b.classList.toggle('selected', i === tab);
    b.setAttribute('aria-pressed', i === tab);
  });
  sizes.forEach(b => {
    b.classList.toggle('selected', Number(b.dataset.qty) === qty);
    b.setAttribute('aria-pressed', Number(b.dataset.qty) === qty);
  });
  $('quantity').hidden = tab !== 0;
  $('summary').hidden = tab === 0;
  const list = $('list');
  list.scrollTop = 0;
  if (tab === 3) {
    list.innerHTML = `<div class="rebirth">${icon('star')}<h2 id="stars"></h2>
      <p id="bonus"></p><div class="track"><i id="progress"></i></div><p id="target"></p>
      <button id="restart" class="primary"></button>
      <p>Każda gwiazda na stałe dodaje 25% do produkcji i bazowej mocy dotyku. Odrodzenie zeruje energię, drużynę, talenty, misje i rozbłysk.</p></div>`;
    $('restart').onclick = () => {
      const reward = potential(s);
      show('Odrodzić Yunę?', `Zdobędziesz <b>★ ${reward}</b>. Zachowasz poziom Yuny i wszystkie gwiazdy. Energia, towarzysze, talenty, misje i rozbłysk wrócą do stanu początkowego.`, 'Potwierdź odrodzenie', () => {
        advance(s, Date.now());
        if (rebirth(s)) {
          qty = 1;
          persist();
          select(0);
          notify('Yuna powraca silniejsza!');
        }
      });
    };
  } else {
    const data = [allies, skills, missions][tab];
    list.innerHTML = data.map(([name, desc, , target, reward], i) => {
      const face = tab === 0
        ? `<span class="portrait" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`
        : `<span class="badge">${icon(tab === 1 ? skills[i][2] : 'scroll')}</span>`;
      const body = `<span class="name">${name}<small id="lv${i}"></small></span>
        <span class="sub">${tab === 2 ? desc + ' · nagroda ' + fmt(reward) : desc}</span>
        <span class="yield" id="gain${i}"></span>`;
      return `<article class="row">${face}
        ${tab === 0 ? '<button class="info" data-info="' + i + '">' + body + '</button>' : '<div class="info">' + body + '</div>'}
        <button class="buy" id="buy${i}" data-buy="${i}"></button></article>`;
    }).join('');
  }
  render();
}

function price(i, cost, ok, action, label) {
  const button = $('buy' + i);
  const text = label || fmt(cost);
  if (button.dataset.value !== text) {
    button.dataset.value = text;
    button.innerHTML = (label || !Number.isFinite(cost) ? '' : icon('flame')) + text;
  }
  button.disabled = !ok;
  button.setAttribute('aria-label', action + ' · ' + text);
}

function render() {
  const lv = level(s);
  $('level').textContent = 'Poz. ' + lv.number;
  $('xp').style.width = 100 * lv.progress + '%';
  $('energy').textContent = fmt(Math.floor(s.energy));
  $('power').textContent = '+' + fmt(tapValue(s) * boost(s)) + ' / dotyk';
  $('rate').textContent = fmt(perSecond(s) * boost(s)) + ' / s';
  $('hint').hidden = s.taps >= 5;
  const active = boost(s) > 1, left = (s.burstEnd - s.at) / 1000;
  $('scene').classList.toggle('activeBurst', active);
  $('burst').textContent = active ? 'Rozbłysk ×3' : 'Rozbłysk';
  $('fill').style.width = 100 * (active ? left / burstDuration(s) : s.charge / CHARGE) + '%';
  $('count').textContent = active ? Math.ceil(left) + ' s' : s.charge + ' / ' + CHARGE;
  $('dot').hidden = !missions.some((_, i) => ready(s, i));

  if (tab === 0) allies.forEach(([name], i) => {
    const q = quote(s, i, qty);
    const count = q.count || Math.min(1, 500 - s.team[i]);
    const delta = production(s, i, s.team[i] + count) - production(s, i);
    $('lv' + i).textContent = 'Poz. ' + s.team[i];
    $('gain' + i).textContent = count ? (qty === Infinity ? '×' + count + ' · ' : '') + '+' + fmt(delta) + ' / s' : 'Maks. poziom';
    price(i, q.count ? q.cost : quote(s, i, 1).cost, q.ok, name + ' ×' + count, !count ? 'Maks.' : '');
  });
  if (tab === 1) {
    $('summary').textContent = 'Poziomy · ' + s.skills.reduce((a,b) => a+b, 0);
    skills.forEach(([name, , , , , limit], i) => {
      $('lv' + i).textContent = s.skills[i] + '/' + limit;
      const cost = skillCost(s, i);
      price(i, cost, s.energy >= cost, name);
    });
  }
  if (tab === 2) {
    $('summary').textContent = s.claimed.length + ' / ' + missions.length;
    missions.forEach(([name, , get, target], i) => {
      $('gain' + i).textContent = fmt(Math.min(Math.floor(get(s)), target)) + ' / ' + fmt(target);
      price(i, null, ready(s, i), name, s.claimed.includes(i) ? 'Odebrano' : ready(s, i) ? 'Odbierz' : 'W toku');
    });
  }
  if (tab === 3) {
    const stars = potential(s), next = threshold * (stars + 1) ** 2;
    $('summary').textContent = '★ ' + fmt(s.stars);
    $('stars').textContent = 'Gwiazdy do zebrania · ' + fmt(stars);
    $('bonus').textContent = 'Stała premia +' + fmt(25 * s.stars) + '%';
    $('progress').style.width = 100 * s.earned / next + '%';
    $('target').textContent = 'Do kolejnej gwiazdy · ' + fmt(s.earned) + ' / ' + fmt(next);
    $('restart').disabled = stars < 1;
    $('restart').textContent = stars ? 'Odrodź Yunę' : 'Zbierz ' + fmt(threshold) + ' energii';
  }
}

nav.forEach((b, i) => { b.onclick = () => select(i); });
sizes.forEach(b => { b.onclick = () => { qty = Number(b.dataset.qty); select(0); }; });
$('list').onclick = e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  advance(s, Date.now());
  if (b.dataset.info) {
    const i = Number(b.dataset.info);
    const next = [10,25,50,100,200].find(n => n > s.team[i]);
    show(allies[i][0], `${allies[i][1]} · poz. ${s.team[i]}<p>Obecna produkcja tej postaci wynosi <b>${fmt(production(s, i))} / s</b>. W sklepie widzisz przyrost po zakupie.</p>` +
      (next ? `Na poziomie <b>${next}</b> produkcja tej postaci podwoi się.` : 'Wszystkie premie poziomów są aktywne.'));
    return;
  }
  if (!b.dataset.buy) return;
  const i = Number(b.dataset.buy);
  const changed = tab === 0 ? buy(s, i, qty) : tab === 1 ? train(s, i) : claim(s, i);
  if (changed) {
    if (tab === 2) notify('Nagroda +' + fmt(missions[i][4]));
    chime(830);
    persist();
    render();
  }
};

function chime(hz) {
  if (!s.sound || !window.AudioContext) return;
  try {
    audio = audio || new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const tone = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    tone.frequency.value = hz;
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);
    tone.connect(gain).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.15);
  } catch { /* Audio availability never gates gameplay. */ }
}

function preferences() {
  $('sound').innerHTML = icon(s.sound ? 'sound' : 'mute');
  $('sound').setAttribute('aria-pressed', s.sound);
  document.body.classList.toggle('still', !s.motion);
}

$('sound').onclick = () => {
  s.sound = !s.sound;
  preferences();
  persist();
  chime(660);
};

function stat(name, value) {
  return `<div class="stat"><span>${name}</span><b>${value}</b></div>`;
}

$('profile').onclick = () => show('Yuna · poziom ' + level(s).number,
  stat('Energia łącznie', fmt(s.lifetime)) + stat('Następny poziom', fmt(level(s).next)) +
  stat('Energia w tym życiu', fmt(s.earned)) + stat('Dotknięcia w tym życiu', fmt(s.taps)) +
  stat('Odrodzenia', s.rebirths) + stat('Gwiazdy', '★ ' + fmt(s.stars)) +
  stat('Limit offline', offlineHours(s) + ' godz.'));

$('charge').onclick = () => show('Rozbłysk', `Dotknij kuli <b>${CHARGE} razy</b>, aby potroić moc dotyku i zyski całej drużyny na <b>${burstDuration(s)} s</b>. Po zakończeniu premii znów możesz ładować kulę.`);

$('settings').onclick = () => {
  show('Ustawienia', `<button id="motion" class="stat">Animacje<b>${s.motion ? 'Włączone' : 'Wyłączone'}</b></button>
    <p>Dotykaj kuli Yuny i wydawaj energię na towarzyszy. Każdy dotyk daje dodatkowo 5% sekundowej produkcji drużyny.</p>
    <p>Dotknij imienia towarzysza, aby sprawdzić jego premie. Czerwona kropka przy misjach oznacza gotową nagrodę.</p>
    <p>Gra zapisuje się na tym urządzeniu. Drużyna pracuje offline do <b>${offlineHours(s)} godz.</b> od wyjścia.</p>`, 'Gotowe');
  $('motion').onclick = () => {
    s.motion = !s.motion;
    $('motion').querySelector('b').textContent = s.motion ? 'Włączone' : 'Wyłączone';
    preferences();
    persist();
  };
};

function touch(e) {
  if (sleeping || !$('shade').hidden) return;
  advance(s, Date.now());
  const before = s.bursts;
  const amount = tap(s);
  chime(s.bursts > before ? 1046 : 490 + (s.charge % 5) * 32);
  if (s.motion) {
    const spark = document.createElement('span');
    const rect = $('orb').getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height * 0.72;
    spark.className = 'spark';
    spark.textContent = '+' + fmt(amount);
    spark.style.left = Math.max(50, Math.min(rect.width - 50, x)) + 'px';
    spark.style.top = Math.max(110, y - 10) + 'px';
    spark.style.setProperty('--drift', (-100 + 100 * Math.random()) + '%');
    $('sparks').appendChild(spark);
    setTimeout(() => spark.remove(), 800);
  }
  render();
}

$('orb').onpointerdown = e => { if (e.button === 0) touch(e); };
$('orb').onclick = e => { if (e.detail === 0) touch(e); };

window.backGame = () => {
  if (!$('shade').hidden) { hide(); return true; }
  if (tab !== 0) { select(0); return true; }
  return false;
};
document.addEventListener('keydown', e => { if (e.key === 'Escape') window.backGame(); });

window.sleepGame = () => {
  if (sleeping) return;
  advance(s, Date.now());
  sleeping = true;
  persist();
};

window.wakeGame = () => {
  if (document.hidden) return;
  sleeping = false;
  const now = Date.now(), elapsed = now - s.at;
  const gain = advance(s, now);
  if (elapsed >= 60000 && gain >= 1) {
    const minutes = Math.min(Math.floor(elapsed / 60000), offlineHours(s) * 60);
    show('Witaj ponownie!', `Twoja drużyna pracowała przez ${Math.floor(minutes / 60)} godz. ${minutes % 60} min. Na konto trafiło <b>+${fmt(gain)} energii</b>.`, 'Graj dalej');
  }
  persist();
  render();
};

try { s = readSave(localStorage, Date.now()); }
catch { s = fresh(); }
preferences();
select(0);
sleeping = true;
window.wakeGame();
document.addEventListener('visibilitychange', () => document.hidden ? window.sleepGame() : window.wakeGame());
window.addEventListener('pagehide', window.sleepGame);
window.addEventListener('pageshow', () => { if (sleeping) window.wakeGame(); });
setInterval(() => {
  if (!sleeping && !document.hidden) {
    advance(s, Date.now());
    render();
  }
}, 200);
setInterval(() => { if (!sleeping) persist(); }, 3000);
