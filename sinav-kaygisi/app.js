/* Sınav Kaygısıyla Başa Çıkmak — etkileşimli sunum
   three.js: arka plandaki parçacık küresi (kaygı = dağınıklık)
   GSAP: geçişler ve zamanlamalar */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. THREE.JS PARÇACIK KÜRESİ ---------- */
  const canvas = $('#bg');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 8;

  const N = 4200;
  const home = new Float32Array(N * 3), seed = new Float32Array(N), pos = new Float32Array(N * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    let r, x, y, z;
    if (i < N * 0.78) {               // küre yüzeyi (Fibonacci dağılımı)
      const t = i / (N * 0.78);
      y = 1 - 2 * t; const rad = Math.sqrt(1 - y * y), th = golden * i;
      r = 1.8 + (Math.random() - 0.5) * 0.08;
      x = Math.cos(th) * rad * r; z = Math.sin(th) * rad * r; y *= r;
    } else {                          // çevre tozu
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
      r = 2.6 + Math.random() * 4.5; const s = Math.sqrt(1 - u * u);
      x = Math.cos(th) * s * r; y = u * r; z = Math.sin(th) * s * r;
    }
    home.set([x, y, z], i * 3); seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aHome', new THREE.BufferAttribute(home, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

  const U = {
    uTime: { value: 0 }, uChaos: { value: 0.55 }, uBreath: { value: 0 },
    uAlpha: { value: 1 }, uPx: { value: renderer.getPixelRatio() },
    uCalm: { value: new THREE.Color('#5eead4') }, uHot: { value: new THREE.Color('#fb7185') }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aHome; attribute float aSeed;
      uniform float uTime, uChaos, uBreath, uPx;
      varying float vA; varying float vS;
      void main(){
        vec3 p = aHome * (1.0 + uBreath * 0.38);
        float s = aSeed * 6.2831;
        // yavaş dalgalanma: her zaman var, kaygıyla büyür
        vec3 drift = vec3(sin(uTime*.7+s*3.), cos(uTime*.6+s*5.), sin(uTime*.5+s*7.));
        // titreme: yalnızca kaygı yüksekken
        vec3 jit = vec3(sin(uTime*17.+s*40.), cos(uTime*19.+s*31.), sin(uTime*23.+s*17.));
        p += drift * (0.04 + uChaos * uChaos * 0.9) + jit * uChaos * uChaos * 0.07;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.8 + aSeed * 2.8) * uPx * (9.0 / -mv.z);
        vA = smoothstep(14.0, 3.0, -mv.z); vS = aSeed;
      }`,
    fragmentShader: `
      uniform float uChaos, uAlpha; uniform vec3 uCalm, uHot;
      varying float vA; varying float vS;
      void main(){
        float d = length(gl_PointCoord - .5);
        if (d > .5) discard;
        float g = smoothstep(.5, 0., d);
        vec3 c = mix(uCalm, uHot, smoothstep(.15, .85, uChaos + (vS - .5) * .25));
        gl_FragColor = vec4(c, g * vA * uAlpha);
      }`
  });
  const orb = new THREE.Points(geo, mat);
  scene.add(orb);

  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => {
    mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5;
  });
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  const t0 = performance.now();
  (function loop() {
    const t = (performance.now() - t0) / 1000;
    U.uTime.value = t;
    const spin = 0.05 + U.uChaos.value * 0.25;
    orb.rotation.y += spin * 0.016;
    orb.rotation.x = Math.sin(t * 0.2) * 0.15;
    camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (-mouse.y * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();

  function setOrb(mode, chaos) {
    const bg = Number(mode) > 5, x = bg ? 4.6 : Number(mode);
    const aspectFix = innerWidth < 900 ? 0 : 1;          // dar ekranda ortala
    gsap.to(orb.position, { x: x * aspectFix, z: bg ? -3.5 : 0, duration: 1.6, ease: 'power3.inOut' });
    gsap.to(U.uAlpha, { value: bg ? 0.4 : 1, duration: 1.2 });
    gsap.to(U.uChaos, { value: chaos, duration: 1.4, ease: 'power2.out' });
  }

  /* ---------- 2. SLAYT MOTORU ---------- */
  const slides = $$('.slide');
  const dots = $('#dots');
  let cur = -1, busy = false;
  $('#tot').textContent = String(slides.length).padStart(2, '0');
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Slayt ${i + 1}`);
    b.onclick = () => go(i);
    dots.appendChild(b);
  });

  const state = { anx: 5, anx2: 5 };
  const chaosFor = s => {
    const c = s.dataset.chaos;
    if (c === 'slider') return 0.08 + state.anx / 10 * 0.92;
    if (c === 'slider2') return 0.08 + state.anx2 / 10 * 0.92;
    return parseFloat(c);
  };

  function go(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur || busy) return;
    busy = true;
    const dir = n > cur ? 1 : -1;
    const prev = slides[cur], next = slides[n];
    if (prev) {
      gsap.to(prev.querySelectorAll('[data-a]'), {
        y: -30 * dir, opacity: 0, duration: 0.35, stagger: 0.03, ease: 'power2.in',
        onComplete: () => prev.classList.remove('active')
      });
      if (prev.id === 'breathSlide') stopBreath();
    }
    const els = next.querySelectorAll('[data-a]');
    gsap.set(els, { y: 40 * dir, opacity: 0 });
    gsap.delayedCall(prev ? 0.38 : 0, () => {
      next.classList.add('active');
      gsap.to(els, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out',
        onComplete: () => { busy = false; } });
      onEnter(n, next);
    });
    cur = n;
    setOrb(next.dataset.orb, chaosFor(next));
    $('#cur').textContent = String(n + 1).padStart(2, '0');
    $$('button', dots).forEach((d, i) => d.classList.toggle('on', i === n));
    gsap.to('#bar', { width: `${(n + 1) / slides.length * 100}%`, duration: 0.8, ease: 'power2.out' });
    history.replaceState(null, '', `#${n + 1}`);
  }

  function onEnter(n, el) {
    if (el.querySelector('#curve')) drawCurve();
    if (el.querySelector('#quiz') && !quizStarted) renderQuiz(0);
  }

  const typing = () => ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) && document.activeElement.type !== 'range';
  addEventListener('keydown', e => {
    if (typing()) { if (e.key === 'Escape') document.activeElement.blur(); return; }
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key.toLowerCase() === 'f') {
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    }
  });
  $('#next').onclick = () => go(cur + 1);
  $('#prev').onclick = () => go(cur - 1);
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 60 && !e.target.closest('input')) go(cur + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- 3. KAYGI ÖLÇERİ ---------- */
  const label = v => v <= 2 ? 'Sakin' : v <= 5 ? 'Hafif gergin' : v <= 8 ? 'Epey kaygılı' : 'Alarm modu';
  $('#anx').addEventListener('input', e => {
    state.anx = +e.target.value;
    $('#anxVal').textContent = state.anx; $('#anxLbl').textContent = label(state.anx);
    $('#anx2').value = state.anx; state.anx2 = state.anx; updateEnd();
    setOrb(slides[cur].dataset.orb, chaosFor(slides[cur]));
  });
  function updateEnd() {
    $('#anx2Val').textContent = state.anx2;
    const d = state.anx2 - state.anx;
    $('#anxDiff').textContent = `Başta: ${state.anx}` + (d < 0 ? ` · ${-d} puan düştü` : d > 0 ? ` · ${d} puan arttı` : '');
  }
  $('#anx2').addEventListener('input', e => {
    state.anx2 = +e.target.value; updateEnd();
    setOrb(slides[cur].dataset.orb, chaosFor(slides[cur]));
  });

  /* ---------- 4. YERKES–DODSON EĞRİSİ ---------- */
  const cx = v => 40 + v / 100 * 450;
  const cy = v => 260 - 215 * Math.exp(-Math.pow((v - 50) / 24, 2));
  let curveDrawn = false;
  function drawCurve() {
    const path = $('#curvePath');
    if (!curveDrawn) {
      let d = '';
      for (let v = 0; v <= 100; v += 1) d += (v ? 'L' : 'M') + cx(v).toFixed(1) + ' ' + cy(v).toFixed(1);
      path.setAttribute('d', d);
      curveDrawn = true;
    }
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', delay: 0.3 });
    updateCurve();
  }
  const zones = [
    [25, 'Az kaygı', 'Motivasyon düşük. "Nasılsa kolay" deyip hazırlığı erteleme riski.', '#7dd3fc'],
    [70, 'Orta kaygı', 'En verimli bölge. Dikkatin açık, enerjin yerinde. Hedef burası.', '#5eead4'],
    [101, 'Yüksek kaygı', 'Alarm çok yüksek. Zihin boşalır, eller titrer, bildiklerin bile uzaklaşır.', '#fb7185']
  ];
  function updateCurve() {
    const v = +$('#curveIn').value;
    gsap.to('#curveDot', { attr: { cx: cx(v), cy: cy(v) }, duration: 0.3, ease: 'power2.out' });
    const z = zones.find(z => v < z[0]);
    const box = $('#curveTxt');
    if (box.dataset.z !== z[1]) {
      box.dataset.z = z[1];
      box.innerHTML = `<h4 style="color:${z[3]}">${z[1]}</h4><p>${z[2]}</p>`;
      gsap.fromTo(box, { opacity: 0, x: 12 }, { opacity: 1, x: 0, duration: 0.4 });
    }
    gsap.to(U.uChaos, { value: 0.08 + v / 100 * 0.9, duration: 0.6 });
  }
  $('#curveIn').addEventListener('input', updateCurve);

  /* ---------- 5. KARTLAR ---------- */
  $$('#body .tile').forEach(t => t.addEventListener('click', () => {
    t.classList.toggle('open');
    gsap.fromTo(t, { scale: 0.97 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
  }));
  $$('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));

  /* ---------- 6. DÜŞÜNCE LABORATUVARI ---------- */
  $('#qBtn').addEventListener('click', () => {
    const txt = $('#thought').value.trim() || 'Matematikten kesin kalacağım.';
    const items = $$('#qs li');
    items[0].querySelector('.echo')?.remove();
    const echo = document.createElement('span');
    echo.className = 'echo'; echo.textContent = `"${txt}"`;
    items[0].prepend(echo);
    gsap.set(items, { opacity: 0, x: -20 });
    gsap.to(items, { opacity: 1, x: 0, stagger: 1.1, duration: 0.7, ease: 'power3.out' });
    gsap.to(U.uChaos, { value: 0.12, duration: 4, ease: 'power1.inOut' });
    $('#qBtn').textContent = 'Tekrar sorgula';
  });
  $('#thought').addEventListener('keydown', e => { if (e.key === 'Enter') $('#qBtn').click(); });

  /* ---------- 7. KUTU NEFESİ ---------- */
  let breathTl = null;
  function stopBreath() {
    breathTl?.kill(); breathTl = null;
    gsap.to(U.uBreath, { value: 0, duration: 1 });
    $('#phase').textContent = 'Hazır mısın?'; $('#count').textContent = '';
    gsap.set('#boxDot', { left: -8, top: 'auto', bottom: -8 });
    $('#breathBtn').textContent = 'Başlat · 3 tur';
  }
  $('#breathBtn').addEventListener('click', () => {
    if (breathTl) { stopBreath(); return; }
    $('#breathBtn').textContent = 'Durdur';
    const box = $('.box'), S = box.clientWidth;
    gsap.set('#boxDot', { left: -8, bottom: -8, top: 'auto' });
    const tl = gsap.timeline({ onComplete: () => { stopBreath(); $('#phase').textContent = 'Güzel. Nasıl hissediyorsun?'; } });
    const phases = [
      ['Nefes al', { value: 1, ease: 'sine.inOut' }, { bottom: S - 8, left: -8 }],
      ['Tut', null, { left: S - 8, bottom: S - 8 }],
      ['Yavaşça ver', { value: 0, ease: 'sine.inOut' }, { bottom: -8, left: S - 8 }],
      ['Tut', null, { left: -8, bottom: -8 }]
    ];
    for (let round = 1; round <= 3; round++) {
      phases.forEach(([name, breath, dot]) => {
        const at = tl.duration();
        tl.call(() => { $('#phase').textContent = name; }, null, at);
        for (let k = 0; k < 4; k++) tl.call(() => { $('#count').textContent = `${4 - k} · tur ${round}/3`; }, null, at + k);
        if (breath) tl.to(U.uBreath, { ...breath, duration: 4 }, at);
        tl.to('#boxDot', { ...dot, duration: 4, ease: 'none' }, at);
      });
    }
    tl.to(U.uChaos, { value: 0.02, duration: tl.duration() }, 0);
    breathTl = tl;
  });

  /* ---------- 8. 5-4-3-2-1 ---------- */
  const steps = [
    [5, 'Etrafında <b>görebildiğin</b> 5 şey say.'],
    [4, '<b>Dokunabildiğin</b> 4 şeyi hisset: sıra, kalem, kumaş...'],
    [3, '<b>Duyabildiğin</b> 3 sesi fark et.'],
    [2, '<b>Kokusunu</b> alabildiğin 2 şey bul.'],
    [1, 'Bir <b>tat</b> fark et. Ya da bir yudum su iç.'],
    ['✓', 'Şu an buradasın. Sınav da bir "şimdi"den ibaret.']
  ];
  let gi = 0;
  $('#gBtn').addEventListener('click', () => {
    gi = (gi + 1) % steps.length;
    gsap.timeline()
      .to(['#gnum', '#gtxt'], { opacity: 0, y: -14, duration: 0.25 })
      .call(() => { $('#gnum').textContent = steps[gi][0]; $('#gtxt').innerHTML = steps[gi][1]; })
      .fromTo('#gnum', { opacity: 0, y: 20, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(2)' })
      .fromTo('#gtxt', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 }, '<0.1');
    $('#gBtn').textContent = gi === steps.length - 1 ? 'Baştan başla' : 'Sonraki adım';
  });

  /* ---------- 9. SEKMELER ---------- */
  $$('.tab').forEach(t => t.addEventListener('click', () => {
    $$('.tab').forEach(x => x.classList.toggle('on', x === t));
    $$('.pane').forEach((p, i) => p.classList.toggle('on', i === +t.dataset.t));
    gsap.fromTo($$('.pane.on li'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.5, ease: 'power3.out' });
  }));

  /* ---------- 10. KONTROL AYIRICI ---------- */
  $$('#chips .chip').forEach(c => c.addEventListener('click', () => {
    const target = c.dataset.in === '1' ? $('#binYes') : $('#binNo');
    const from = c.getBoundingClientRect();
    const clone = c.cloneNode(true);
    target.appendChild(clone);
    const to = clone.getBoundingClientRect();
    c.style.visibility = 'hidden';
    gsap.from(clone, { x: from.left - to.left, y: from.top - to.top, duration: 0.7, ease: 'power3.inOut',
      onComplete: () => c.remove() });
  }));

  /* ---------- 11. QUIZ ---------- */
  const quiz = [
    { q: 'Sınavdan önceki gece en iyi strateji hangisi?',
      o: ['Sabaha kadar tekrar etmek', 'Kısa bir tekrar ve erken uyku', 'Hiç bakmadan dizi izlemek'], a: 1,
      w: 'Uyku sırasında beyin gün içinde öğrendiklerini pekiştirir. Sabahlamak hem hafızayı hem dikkati zayıflatır.' },
    { q: 'Sınavda bir soruda kilitlendin. Ne yaparsın?',
      o: ['Çözene kadar uğraşırım', 'İşaretler, geçerim, sonra dönerim', 'Moralim bozulur, kâğıdı veririm'], a: 1,
      w: 'Bir soruya takılmak tüm sınavın süresini ve moralini yer. Önce yapabildiklerini topla.' },
    { q: 'Biraz kaygı hissetmek...',
      o: ['Her zaman zararlıdır', 'Orta düzeyde odaklanmaya yardım eder', 'Sadece hazırlıksız öğrencilerde olur'], a: 1,
      w: 'Ters U eğrisini hatırla: orta düzey kaygı dikkati açar. Sorun kaygının varlığı değil, dozu.' }
  ];
  let quizStarted = false, score = 0;
  function renderQuiz(i) {
    quizStarted = true;
    const box = $('#quiz');
    if (i >= quiz.length) {
      box.innerHTML = `<p class="qn">SONUÇ</p><h3>${score} / ${quiz.length}</h3>
        <p class="fb-txt">${score === quiz.length ? 'Tam isabet. Bu bilgiyi sınav haftasında da hatırla.' : 'Yanlışlar burada öğrenme fırsatı. Sınavda da öyle.'}</p>
        <button class="btn ghost" id="qAgain">Tekrar dene</button>`;
      $('#qAgain').onclick = () => { score = 0; renderQuiz(0); };
      gsap.from(box.children, { opacity: 0, y: 20, stagger: 0.1 });
      return;
    }
    const d = quiz[i];
    box.innerHTML = `<p class="qn">SORU ${i + 1} / ${quiz.length}</p><h3>${d.q}</h3>
      <div class="opts">${d.o.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join('')}</div>
      <p class="fb-txt"></p>`;
    gsap.from(box.children, { opacity: 0, y: 20, stagger: 0.08, duration: 0.6, ease: 'power3.out' });
    $$('.opt', box).forEach(b => b.addEventListener('click', () => {
      if (box.dataset.done === String(i)) return;
      box.dataset.done = String(i);
      const k = +b.dataset.k, ok = k === d.a;
      if (ok) score++;
      b.classList.add(ok ? 'right' : 'wrong');
      $$('.opt', box)[d.a].classList.add('right');
      gsap.fromTo(b, { x: ok ? 0 : -8 }, { x: 0, duration: 0.5, ease: ok ? 'power2.out' : 'elastic.out(1,.3)' });
      $('.fb-txt', box).innerHTML = `<b>${ok ? 'Doğru.' : 'Tam değil.'}</b> ${d.w}`;
      const nb = document.createElement('button');
      nb.className = 'btn ghost'; nb.textContent = i < quiz.length - 1 ? 'Sonraki soru' : 'Sonucu gör';
      nb.onclick = () => renderQuiz(i + 1);
      box.appendChild(nb);
      gsap.from(nb, { opacity: 0, y: 10 });
    }));
  }

  /* ---------- BAŞLAT ---------- */
  if (reduce) gsap.globalTimeline.timeScale(4);
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0);
})();
