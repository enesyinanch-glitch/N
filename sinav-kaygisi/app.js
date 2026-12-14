/* Sınav Kaygısıyla Başa Çıkmak — etkileşimli sunum
   three.js: tek bir parçacık küresi (kaygı arttıkça dağılır, ısınır)
   GSAP: slayt geçişleri ve etkileşim yanıtları */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  gsap.config({ nullTargetWarn: false });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. KÜRE ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas: $('#bg'), antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 9;

  const N = 6000;
  const home = new Float32Array(N * 3), seed = new Float32Array(N);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N, y = 1 - 2 * t, r = Math.sqrt(1 - y * y), th = golden * i;
    const R = 2 + (Math.random() - 0.5) * 0.05;
    home.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3);
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aHome', new THREE.BufferAttribute(home, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const U = {
    uTime: { value: 0 }, uChaos: { value: 0.55 }, uBreath: { value: 0 }, uAlpha: { value: 0 },
    uPx: { value: renderer.getPixelRatio() },
    uCalm: { value: new THREE.Color('#f5f5f7') }, uCool: { value: new THREE.Color('#2997ff') },
    uHot: { value: new THREE.Color('#ff453a') }, uWarm: { value: new THREE.Color('#ff9f0a') }
  };
  const orb = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aHome; attribute float aSeed;
      uniform float uTime, uChaos, uBreath, uPx;
      varying float vS; varying float vD; varying float vY;
      void main(){
        vec3 p = aHome * (1.0 + uBreath * 0.32);
        float s = aSeed * 6.2831;
        vec3 drift = vec3(sin(uTime*.6+s*3.), cos(uTime*.5+s*5.), sin(uTime*.45+s*7.));
        vec3 jit = vec3(sin(uTime*15.+s*40.), cos(uTime*17.+s*31.), sin(uTime*21.+s*17.));
        float c2 = uChaos * uChaos;
        p += drift * (0.015 + c2 * 1.1) + jit * c2 * 0.06;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.7 + aSeed * 2.2) * uPx * (9.0 / -mv.z);
        vS = aSeed; vD = -mv.z; vY = aHome.y;
      }`,
    fragmentShader: `
      uniform float uChaos, uAlpha; uniform vec3 uCalm, uCool, uHot, uWarm;
      varying float vS; varying float vD; varying float vY;
      void main(){
        float d = length(gl_PointCoord - .5); if (d > .5) discard;
        float g = smoothstep(.5, .05, d);
        vec3 calm = mix(uCalm, uCool, smoothstep(.2, 2., vY) * .8);
        vec3 hot = mix(uWarm, uHot, vS);
        vec3 c = mix(calm, hot, smoothstep(.25, .8, uChaos + (vS - .5) * .2));
        float depth = smoothstep(13., 7., vD) * .75 + .25;
        gl_FragColor = vec4(c, g * depth * uAlpha * 1.25);
      }`
  }));
  scene.add(orb);

  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();
  const t0 = performance.now(); let last = t0;
  (function loop(now = t0) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    U.uTime.value = (now - t0) / 1000;
    orb.rotation.y += (0.06 + U.uChaos.value * 0.3) * dt;
    orb.rotation.x += ((mouse.y * 0.3) - orb.rotation.x) * 0.03;
    orb.rotation.z += ((-mouse.x * 0.15) - orb.rotation.z) * 0.03;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();

  function setOrb(slide, chaos) {
    const off = slide.dataset.orb === 'off';
    gsap.to(U.uAlpha, { value: off ? 0 : 1, duration: off ? 0.6 : 1.4, ease: 'power2.inOut' });
    if (!off) gsap.to(orb.position, { z: +(slide.dataset.orbZ || 0), duration: 1.6, ease: 'power3.inOut' });
    gsap.to(U.uChaos, { value: chaos, duration: 1.4, ease: 'power2.out' });
  }

  /* ---------- 2. SLAYTLAR ---------- */
  const slides = $$('.slide');
  let cur = -1;
  $('#tot').textContent = slides.length;
  const state = { anx: 5, anx2: 5 };
  const chaosFor = s => {
    const c = s.dataset.chaos;
    if (c === 'slider') return 0.06 + state.anx / 10 * 0.9;
    if (c === 'slider2') return 0.06 + state.anx2 / 10 * 0.9;
    return parseFloat(c);
  };

  function go(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur) return;
    const prev = slides[cur], next = slides[n];
    if (prev) {
      gsap.killTweensOf(prev);
      gsap.to(prev, { opacity: 0, duration: 0.35, ease: 'power1.in', onComplete: () => prev.classList.remove('active') });
      if (prev.id === 'breathSlide') stopBreath();
    }
    gsap.killTweensOf(next);
    next.classList.add('active');
    gsap.fromTo(next, { opacity: 0 }, { opacity: 1, duration: 0.6, delay: prev ? 0.25 : 0 });
    gsap.fromTo(next.querySelectorAll('[data-a]'), { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', delay: prev ? 0.3 : 0.1 });
    cur = n;
    setOrb(next, chaosFor(next));
    if (next.querySelector('#curve')) drawCurve();
    if (next.querySelector('#quiz')) renderQuiz(quizI);
    if (next.querySelector('#myplan')) renderPlan();
    $('#cur').textContent = n + 1;
    gsap.to('#bar', { width: `${(n + 1) / slides.length * 100}%`, duration: 0.6, ease: 'power2.out' });
    history.replaceState(null, '', `#${n + 1}`);
  }

  const typing = () => document.activeElement.tagName === 'INPUT';
  addEventListener('keydown', e => {
    if (typing()) { if (e.key === 'Escape') document.activeElement.blur(); return; }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key.toLowerCase() === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  });
  $('#next').onclick = () => go(cur + 1);
  $('#prev').onclick = () => go(cur - 1);
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1));
    tx = null;
  });

  // segmentli kontrol yardımcısı
  function seg(el, onPick) {
    $$('button', el).forEach(b => b.addEventListener('click', () => {
      $$('button', el).forEach(x => x.classList.toggle('on', x === b));
      onPick(b);
    }));
  }
  const pop = el => gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });

  /* ---------- 3. ÖLÇEK (2 ve 13) ---------- */
  function buildScale(box, key, onSet) {
    for (let v = 0; v <= 10; v++) {
      const b = document.createElement('button');
      b.textContent = v; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', `${v}`);
      b.onclick = () => onSet(v);
      box.appendChild(b);
    }
  }
  function paintScale(box, v) { $$('button', box).forEach((b, i) => { b.classList.toggle('on', i === v); b.setAttribute('aria-checked', i === v); }); }
  function countTo(el, v) {
    const o = { n: +el.textContent };
    gsap.to(o, { n: v, duration: 0.5, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.n); } });
  }
  function setAnx(v) {
    state.anx = v; state.anx2 = v;
    countTo($('#anxVal'), v); paintScale($('#scale1'), v);
    $('#anx2Val').textContent = v; paintScale($('#scale2'), v); updateDelta();
    if (cur >= 0) setOrb(slides[cur], chaosFor(slides[cur]));
  }
  function setAnx2(v) {
    state.anx2 = v; countTo($('#anx2Val'), v); paintScale($('#scale2'), v); updateDelta();
    setOrb(slides[cur], chaosFor(slides[cur]));
  }
  function updateDelta() {
    const d = state.anx - state.anx2;
    $('#delta').innerHTML = d > 0 ? `Başta ${state.anx} demiştin. <b>${d} puan düştü.</b>`
      : d < 0 ? `Başta ${state.anx} demiştin. ${-d} puan arttı. Bu da normal.` : `Başta ${state.anx} demiştin.`;
  }
  buildScale($('#scale1'), 'anx', setAnx);
  buildScale($('#scale2'), 'anx2', setAnx2);

  /* ---------- 4. EĞRİ ---------- */
  const cx = v => 20 + v / 100 * 480;
  const cy = v => 280 - 240 * Math.exp(-Math.pow((v - 50) / 22, 2));
  const zoneText = [
    'Motivasyon düşük. "Nasılsa kolay" deyip hazırlığı ertelersin.',
    'En verimli bölge. Dikkatin açık, enerjin yerinde. Hedef burası.',
    'Alarm çok yüksek. Zihin boşalır, bildiklerin bile uzaklaşır.'
  ];
  let curveV = 50, curveDrawn = false;
  function drawCurve() {
    const path = $('#curvePath');
    if (!curveDrawn) {
      let d = '';
      for (let v = 0; v <= 100; v++) d += (v ? 'L' : 'M') + cx(v).toFixed(1) + ' ' + cy(v).toFixed(1);
      path.setAttribute('d', d); curveDrawn = true;
    }
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', delay: 0.4 });
    moveCurve(curveV, true);
  }
  function moveCurve(v, instant) {
    const o = { v: curveV };
    curveV = v;
    const zi = v < 30 ? 0 : v < 70 ? 1 : 2;
    $$('#zoneSeg button').forEach((b, i) => b.classList.toggle('on', i === zi));
    const zt = $('#zoneText');
    if (zt.dataset.z !== String(zi)) {
      zt.dataset.z = zi;
      gsap.fromTo(zt, { opacity: 0 }, { opacity: 1, duration: 0.4, onStart: () => { zt.textContent = zoneText[zi]; } });
    }
    gsap.to(o, { v, duration: instant ? 0 : 0.8, ease: 'power3.inOut',
      onUpdate: () => { $('#curveDot').setAttribute('cx', cx(o.v)); $('#curveDot').setAttribute('cy', cy(o.v)); } });
  }
  seg($('#zoneSeg'), b => moveCurve(+b.dataset.v));
  $('#curve').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 520;
    moveCurve(Math.max(0, Math.min(100, (x - 20) / 480 * 100)));
  });

  /* ---------- 5. BEDEN ---------- */
  $$('#body .tile').forEach(t => t.addEventListener('click', () => { t.classList.toggle('open'); t.setAttribute('aria-expanded', t.classList.contains('open')); }));

  /* ---------- 6. DÜŞÜNCELER ---------- */
  $$('.thought').forEach(t => t.addEventListener('click', () => { t.classList.toggle('on'); pop(t); }));

  /* ---------- 7. SINA ---------- */
  function ask(txt) {
    $('#echo').textContent = `"${txt}"`;
    gsap.fromTo('#qs li', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.8, duration: 0.7, ease: 'power3.out' });
  }
  $('#ask').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#thought').value.trim() || $('#thought').placeholder;
    $('#thought').blur(); ask(v);
  });
  $$('.samples button').forEach(b => b.addEventListener('click', () => { $('#thought').value = b.textContent; ask(b.textContent); }));

  /* ---------- 8. NEFES ---------- */
  let breathTl = null, pattern = [4, 4, 4, 4];
  const patternText = p => {
    const names = ['al', 'tut', 'ver', 'tut'];
    return p.map((s, i) => s ? `${s} saniye ${names[i]}` : null).filter(Boolean).join(', ') + '.';
  };
  function stopBreath() {
    breathTl?.kill(); breathTl = null;
    gsap.to(U.uBreath, { value: 0, duration: 1 });
    $('#phase').textContent = 'Birlikte nefes alalım.';
    $('#count').textContent = patternText(pattern);
    $('#breathBtn').textContent = 'Başlat';
  }
  seg($('#techSeg'), b => { pattern = b.dataset.p.split(',').map(Number); stopBreath(); });
  $('#breathBtn').addEventListener('click', () => {
    if (breathTl) { stopBreath(); return; }
    $('#breathBtn').textContent = 'Durdur';
    const tl = gsap.timeline({ onComplete: () => { stopBreath(); $('#phase').textContent = 'Nasıl hissediyorsun?'; } });
    const names = ['Nefes al', 'Tut', 'Yavaşça ver', 'Tut'];
    for (let round = 1; round <= 3; round++) {
      pattern.forEach((sec, k) => {
        if (!sec) return;
        const at = tl.duration();
        tl.call(() => {
          $('#phase').textContent = names[k];
          gsap.fromTo('#phase', { opacity: 0.2 }, { opacity: 1, duration: 0.5 });
        }, null, at);
        for (let s = 0; s < sec; s++) tl.call(() => { $('#count').textContent = `${sec - s} saniye, ${round}. tur`; }, null, at + s);
        if (k === 0) tl.to(U.uBreath, { value: 1, duration: sec, ease: 'sine.inOut' }, at);
        else if (k === 2) tl.to(U.uBreath, { value: 0, duration: sec, ease: 'sine.inOut' }, at);
        else tl.to({}, { duration: sec }, at);
      });
    }
    tl.to(U.uChaos, { value: 0.02, duration: tl.duration() }, 0);
    breathTl = tl;
  });
  $('#count').textContent = patternText(pattern);

  /* ---------- 9. DUYULAR ---------- */
  const senses = $$('#senses .sense');
  const markNext = () => { const n = senses.find(s => !s.classList.contains('done')); senses.forEach(s => s.classList.toggle('next', s === n)); };
  senses.forEach(s => s.addEventListener('click', () => {
    const next = senses.find(x => !x.classList.contains('done'));
    if (!next) { senses.forEach(x => x.classList.remove('done')); gsap.to('#senseDone', { opacity: 0 }); markNext(); return; }
    if (s !== next) { pop(next); return; }
    s.classList.add('done'); pop(s); markNext();
    if (!senses.find(x => !x.classList.contains('done'))) gsap.fromTo('#senseDone', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.2 });
  }));
  markNext();

  /* ---------- 10. PLAN ---------- */
  seg($('#planSeg'), b => {
    $$('.list').forEach((l, i) => l.classList.toggle('on', i === +b.dataset.t));
    gsap.fromTo('.list.on li', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.5, ease: 'power2.out' });
  });
  $$('.check').forEach(c => c.addEventListener('click', () => { c.classList.toggle('on'); c.setAttribute('aria-pressed', c.classList.contains('on')); }));
  function renderPlan() {
    const picked = $$('.check.on').map(c => c.querySelector('b').textContent.replace(/\.$/, ''));
    $('#myplan').innerHTML = picked.length
      ? picked.map(p => `<span>${p}</span>`).join('')
      : '';
  }

  /* ---------- 11. TEVEKKÜL ---------- */
  $$('#pool button').forEach(c => c.addEventListener('click', () => {
    const target = c.dataset.in === '1' ? $('#binYes') : $('#binNo');
    const from = c.getBoundingClientRect();
    const clone = c.cloneNode(true);
    clone.tabIndex = -1;
    target.appendChild(clone);
    const to = clone.getBoundingClientRect();
    c.style.visibility = 'hidden';
    gsap.from(clone, { x: from.left - to.left, y: from.top - to.top, duration: 0.6, ease: 'power3.inOut', onComplete: () => c.remove() });
  }));

  /* ---------- 12. QUIZ ---------- */
  const quiz = [
    { q: 'Sınavdan önceki gece en iyisi hangisi?',
      o: ['Sabaha kadar tekrar etmek', 'Kısa bir tekrar ve erken uyku', 'Hiç bakmadan dizi izlemek'], a: 1,
      w: 'Uyku, gün içinde öğrendiklerini pekiştirir. Sabahlamak hem hafızayı hem dikkati zayıflatır.' },
    { q: 'Bir soruda kilitlendin. Ne yaparsın?',
      o: ['Çözene kadar uğraşırım', 'İşaretler, geçerim, sonra dönerim', 'Moralim bozulur, kâğıdı veririm'], a: 1,
      w: 'Tek bir soru, sınavın süresini ve moralini yiyebilir. Önce yapabildiklerini topla.' },
    { q: 'Biraz kaygı hissetmek...',
      o: ['Her zaman zararlıdır', 'Orta düzeyde odağa yardım eder', 'Sadece hazırlıksız öğrencilerde olur'], a: 1,
      w: 'Eğriyi hatırla: orta düzey kaygı dikkati açar. Sorun kaygının varlığı değil, dozu.' }
  ];
  let quizI = 0, score = 0;
  function renderQuiz(i) {
    quizI = i;
    const box = $('#quiz');
    if (i >= quiz.length) {
      box.innerHTML = `<p class="qhead">Sonuç</p><h2 class="quiz-q">${quiz.length} sorudan ${score} doğru.</h2>
        <p class="why">${score === quiz.length ? 'Bunu sınav haftasında da hatırla.' : 'Yanlışlar burada bir şey öğretti. Sınavda da öyle.'}</p>
        <div class="quiz-foot"><button class="pill" id="qAgain">Yeniden başla</button></div>`;
      $('#qAgain').onclick = () => { score = 0; renderQuiz(0); };
    } else {
      const d = quiz[i];
      box.innerHTML = `<p class="qhead">Soru ${i + 1} / ${quiz.length}</p><h2 class="quiz-q">${d.q}</h2>
        ${d.o.map((o, k) => `<button class="opt" data-k="${k}"><span>${o}</span><span class="mark"></span></button>`).join('')}
        <p class="why"></p><div class="quiz-foot"></div>`;
      let done = false;
      $$('.opt', box).forEach(b => b.addEventListener('click', () => {
        if (done) return; done = true;
        const k = +b.dataset.k, ok = k === d.a;
        if (ok) score++;
        const right = $$('.opt', box)[d.a];
        right.classList.add('right'); right.querySelector('.mark').textContent = 'Doğru cevap';
        if (!ok) { b.classList.add('wrong'); b.querySelector('.mark').textContent = 'Senin cevabın'; }
        $('.why', box).textContent = d.w;
        gsap.fromTo($('.why', box), { opacity: 0 }, { opacity: 1, duration: 0.5 });
        $('.quiz-foot', box).innerHTML = `<button class="pill">${i < quiz.length - 1 ? 'Sonraki soru' : 'Sonucu gör'}</button>`;
        $('.quiz-foot .pill', box).onclick = () => renderQuiz(i + 1);
      }));
    }
    gsap.fromTo(box.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
  }

  /* ---------- BAŞLAT ---------- */
  if (reduce) gsap.globalTimeline.timeScale(10);
  setAnx(5);
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0);
})();
