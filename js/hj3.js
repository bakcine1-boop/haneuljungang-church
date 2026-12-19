(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav · progress · 현재 장 표시 */
  const nav = $('#nav'), bar = $('.progress');
  const darks = $$('.hero, .dark, .epi');
  const links = $$('.nav ul a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let tick = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const overDark = darks.some(s => { const r = s.getBoundingClientRect(); return r.top <= 68 && r.bottom > 68; });
    const inHero = $('.hero').getBoundingClientRect().bottom > 68;
    nav.classList.toggle('solid', !overDark);
    nav.classList.toggle('dark', overDark && !inHero);
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .35) cur = s; });
    links.forEach(a => a.classList.toggle('on', !!cur && a.getAttribute('href') === '#' + cur.id));
    tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* 모바일 메뉴 */
  const btn = $('.menu-btn'), sheet = $('#sheet');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    sheet.setAttribute('aria-hidden', !open); document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* 나타나기 */
  const rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .06 });
    rvs.forEach(el => io.observe(el));
  }
  requestAnimationFrame(() => $$('.hero .rv').forEach(el => el.classList.add('in')));

  /* 스물한 자리 동심원: 1대가 맨 위, 시계 방향 */
  const dial = $('#dial');
  if (dial) {
    const known = { 1: '안창호', 8: '신석구', 21: '유영완' };
    for (let i = 1; i <= 21; i++) {
      const a = -Math.PI / 2 + (i - 1) * (2 * Math.PI / 21);
      const d = document.createElement('span');
      d.className = 'dot' + (known[i] ? ' on' : '') + (i === 21 ? ' now' : '');
      d.style.left = (50 + 50 * Math.cos(a)) + '%';
      d.style.top = (50 + 50 * Math.sin(a)) + '%';
      d.textContent = i;
      d.title = known[i] ? `제${i}대 ${known[i]} 목사` : `제${i}대 · 교회 기록 확인 후`;
      d.setAttribute('aria-hidden', 'true');
      dial.appendChild(d);
    }
  }

  /* 연도와 장면 짝 맞추기: 연도를 누르고 그해의 일을 고른다 (저장·전송 없음) */
  const pair = $('#pair');
  if (pair) {
    const P = [
      ['1906', '교단 주소록에 적힌 창립(5월 4일)'],
      ['1963', '천안읍이 시가 된 뒤 ‘천안중앙교회’로'],
      ['1999', '이주민을 위한 영어예배를 열다'],
      ['2006', '백석동으로 옮겨 ‘하늘중앙교회’로'],
      ['2012', '치앙마이 하늘미션센터 봉헌'],
      ['2020', '유아부터 청년까지의 문화교육관 봉헌']
    ];
    const ys = $('.pair-y', pair), es = $('.pair-e', pair), msg = $('#pairMsg'), line = $('#pairLine'), re = $('#pairRe');
    let pick = null, done = 0, tries = 0;
    const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
    const build = () => {
      pick = null; done = 0; tries = 0; line.hidden = true; re.hidden = true; msg.textContent = '';
      ys.innerHTML = P.map((p, k) => `<li><button type="button" data-k="${k}">${p[0]}</button></li>`).join('');
      es.innerHTML = shuffle(P.map((p, k) => [k, p[1]])).map(([k, t]) => `<li><button type="button" data-k="${k}">${t}</button></li>`).join('');
      $$('button', ys).forEach(b => b.addEventListener('click', () => {
        if (b.classList.contains('ok')) return;
        $$('button', ys).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); pick = b;
        msg.textContent = `${b.textContent}년에는 무슨 일이 있었을까요?`;
      }));
      $$('button', es).forEach(b => b.addEventListener('click', () => {
        if (b.classList.contains('ok')) return;
        if (!pick) { msg.textContent = '먼저 왼쪽에서 연도를 고르세요.'; return; }
        tries++;
        if (b.dataset.k === pick.dataset.k) {
          b.classList.add('ok'); pick.classList.add('ok'); pick.classList.remove('sel');
          b.dataset.y = pick.textContent; done++; pick = null;
          msg.textContent = done < P.length ? `맞았습니다. ${P.length - done}쌍 남았습니다.` : `여섯 쌍을 ${tries}번 만에 모두 맞췄습니다.`;
          if (done === P.length) { line.hidden = false; re.hidden = false; }
        } else {
          b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 700);
          msg.textContent = '그해의 일이 아니에요. 다른 장면을 골라 보세요.';
        }
      }));
    };
    re.addEventListener('click', build);
    build();
  }
})();
