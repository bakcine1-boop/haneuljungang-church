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

  /* 퀴즈: 이 페이지에 적힌 사실에서 낸 다섯 문제 */
  const Q = [
    { q: '1999년, 교회의 이주민 예배는 어떤 말로 시작했을까요?', o: ['네팔어', '영어', '중국어'], a: 1, w: '필리핀인 따발로 목사가 영어예배를 인도했습니다. 나라마다 말이 달라 공통어인 영어로 시작했다고 동아일보(2011)는 전합니다.' },
    { q: '교회 터를 놓고 유영완 목사와 성도들이 3년 동안 새벽기도 뒤 오른 산은?', o: ['광덕산', '흑성산', '태조산'], a: 2, w: '태조산입니다. 고려 태조 왕건의 이야기가 남은 천안의 산이라고 유 목사는 인터뷰에서 설명했습니다.' },
    { q: '지금의 이름 ‘하늘중앙교회’는 어떻게 정했을까요?', o: ['성도 공모', '교단 결정', '건축가 제안'], a: 0, w: '성도 공모에서 90% 넘는 지지를 받은 이름입니다(가스펠투데이 인터뷰).' },
    { q: '교육관 1층 홀에 이름이 남은, 유관순 열사의 스승이자 양어머니였던 선교사는?', o: ['사애리시(엘리스 샤프)', '스크랜턴', '아펜젤러'], a: 0, w: '사애리시, 영어 이름 엘리스 샤프 선교사입니다. 교회는 그의 소장품을 홀에 전시합니다.' },
    { q: '매월 첫 주, 열 개 공동체와 한국인 성도가 함께 드리는 예배는?', o: ['송구영신예배', '성만찬예배', '추수감사예배'], a: 1, w: '성만찬예배입니다. 각자의 말로 예배하던 공동체가 한 상에 모입니다(기독교타임즈 2026).' }
  ];
  const qz = $('#quiz');
  if (qz) {
    let i = 0, score = 0;
    const qt = $('.qt', qz), opts = $('.opts', qz), fb = $('.fb', qz), nx = $('.nx', qz), cnt = $('.cnt', qz), bars = $('.bar', qz);
    bars.innerHTML = Q.map(() => '<i></i>').join('');
    const render = () => {
      if (i >= Q.length) {
        qt.textContent = `다섯 문제 중 ${score}문제를 맞혔습니다.`;
        opts.innerHTML = ''; fb.textContent = '교회의 120년은 이렇게 한 문장씩 다음 세대에게 건너갑니다. 다시 풀어 보려면 아래 단추를 누르세요.';
        nx.textContent = '처음부터'; nx.disabled = false; cnt.textContent = '끝'; return;
      }
      const it = Q[i];
      cnt.textContent = `${i + 1} / ${Q.length}`;
      $$('i', bars).forEach((b, k) => b.classList.toggle('on', k <= i));
      qt.textContent = it.q; fb.textContent = '';
      nx.disabled = true; nx.textContent = i === Q.length - 1 ? '결과 보기' : '다음 문제';
      opts.innerHTML = '';
      it.o.forEach((t, k) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'o'; b.textContent = t;
        b.addEventListener('click', () => {
          if (!nx.disabled) return;
          const ok = k === it.a; if (ok) score++;
          b.classList.add(ok ? 'ok' : 'no');
          if (!ok) opts.children[it.a].classList.add('ok');
          fb.textContent = (ok ? '맞았습니다. ' : '아쉽습니다. ') + it.w;
          nx.disabled = false;
        });
        opts.appendChild(b);
      });
    };
    nx.addEventListener('click', () => { if (i >= Q.length) { i = 0; score = 0; } else i++; render(); });
    render();
  }
})();
