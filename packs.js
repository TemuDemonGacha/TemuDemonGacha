'use strict';
// Mejoras de los sobres y de la navegación. Se carga después de app.js y usa sus variables globales.
(() => {
  Object.assign(STRINGS.es, {
    tagline: 'Abre sobres y colecciona los extreme demons de la AREDL.',
    slotFree: '🎁 Gratis', slotPaid: '🪙 Monedas',
    sumBest: 'Mejor carta',
    sumNew: n => `${n} ${n === 1 ? 'nueva' : 'nuevas'}`,
    sumDup: (n, c) => `${n} ${n === 1 ? 'repetida' : 'repetidas'} · +${c} monedas`,
    sumHolo: n => `${n} HOLO`,
  });
  Object.assign(STRINGS.en, {
    tagline: 'Open packs and collect the AREDL extreme demons.',
    slotFree: '🎁 Free', slotPaid: '🪙 Coins',
    sumBest: 'Best card',
    sumNew: n => `${n} new`,
    sumDup: (n, c) => `${n} ${n === 1 ? 'duplicate' : 'duplicates'} · +${c} coins`,
    sumHolo: n => `${n} HOLO`,
  });

  // Color de la luz que sale al romper el sobre: el de la mejor carta que trae
  const GLOW = ['#e8ecf5', '#35a7ff', '#bc5cff', '#ffc928', '#ff4258', '#2bffc6', '#00e5ff'];
  const cur = o => byId.get(o.l.id) || o.l;

  /* Resumen que aparece cuando ya se voltearon todas las cartas */
  function summarize() {
    const box = $('#summary');
    const done = lastPull.length > 0 && lastPull.every(o => o.up);
    const wasHidden = box.hidden;
    box.hidden = !done;
    if (!done) return;
    let news = 0, dups = 0, coins = 0, holos = 0, best = lastPull[0];
    for (const o of lastPull) {
      const l = cur(o), r = rarityOf(l), b = cur(best), br = rarityOf(b);
      if (o.dup) { dups++; coins += RARITIES[r].dup; } else news++;
      if (o.holo) holos++;
      if (r > br || (r === br && l.position < b.position)) best = o;
    }
    const l = cur(best), r = rarityOf(l);
    box.className = `r${r}`;
    const chips = el('div', 'chips');
    if (news) chips.append(el('span', '', t('sumNew', news)));
    if (dups) chips.append(el('span', '', t('sumDup', dups, coins)));
    if (holos) chips.append(el('span', 'holochip', t('sumHolo', holos)));
    box.replaceChildren(
      el('small', '', t('sumBest')),
      el('strong', '', `${l.name} · #${l.position} · ${rName(r)}${best.holo ? ' · HOLO' : ''}`),
      chips);
    if (wasHidden) box.scrollIntoView({ block: 'nearest' });
  }

  const baseCount = count;
  count = () => { baseCount(); summarize(); };

  const baseOpen = openPack;
  openPack = free => {
    baseOpen(free);
    const best = Math.max(0, ...lastPull.map(o => rarityOf(cur(o))));
    const pack = $('#anim');
    pack.style.setProperty('--glow', GLOW[best]);
    pack.dataset.best = best;
    summarize();
  };

  /* Medidor de la garantía de Legendaria */
  const baseHeader = header;
  header = () => {
    baseHeader();
    $('#pitybar').style.setProperty('--p', Math.min(1, Math.max(0, state.pity / PITY)));
  };

  /* Barra de secciones: siempre refleja la sección abierta */
  const tabs = [...document.querySelectorAll('#tabs button')];
  const sync = () => {
    const open = document.querySelector('main > section:not([hidden])')?.id;
    tabs.forEach(b => {
      b.classList.toggle('on', b.dataset.tab === open);
      b.setAttribute('aria-current', b.dataset.tab === open ? 'page' : 'false');
    });
  };
  tabs.forEach(b => b.addEventListener('click', () => { sync(); scrollTo({ top: 0 }); }));

  /* En pantallas chicas se ve un sobre a la vez: gratis o de monedas */
  const packs = document.querySelector('.packs');
  const seg = [...document.querySelectorAll('.seg button')];
  seg.forEach(b => b.addEventListener('click', () => {
    packs.dataset.show = b.dataset.show;
    seg.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));

  translate(); // aplica los textos nuevos
  sync();
})();
