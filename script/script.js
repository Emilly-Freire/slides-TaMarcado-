(() => {
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const counter = document.getElementById('counter');
  const notes = document.getElementById('notes');
  const progress = document.getElementById('progress');
  let index = 0;
  const fromHash = parseInt(location.hash.slice(1), 10);
  if (fromHash >= 1 && fromHash <= slides.length) index = fromHash - 1;

  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  function show(n) {
    index = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    counter.textContent = `${index + 1} / ${slides.length}`;
    progress.style.width = `${((index + 1) / slides.length) * 100}%`;
    notes.innerHTML = slides[index].dataset.notes || '';
    document.querySelectorAll('.lightbox').forEach(lb => lb.hidden = true);
    history.replaceState(null, '', `#${index + 1}`);
    document.querySelectorAll('.js-vid').forEach(v => {
      if (slides[index].contains(v)) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }

  const interactive = el => el.closest('button, input, select, textarea, video, iframe, a');
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !interactive(e.target))) { e.preventDefault(); show(index + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); show(index - 1); }
    else if (k === 'Home') show(0);
    else if (k === 'End') show(slides.length - 1);
    else if (k === 'f' || k === 'F') toggleFs();
    else if (k === 'n' || k === 'N') notes.classList.toggle('show');
  });

  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => document.body.classList.toggle('fs', !!document.fullscreenElement));
  document.getElementById('prev').onclick = () => show(index - 1);
  document.getElementById('next').onclick = () => show(index + 1);
  document.getElementById('btn-fs').onclick = toggleFs;
  addEventListener('resize', fit);

  // Marcos do cronograma (Slide 7)
  const states = [
    ['M1–M2', 'Planejamento'],
    ['M3', 'Infra e MySQL'],
    ['M4–M8', 'Dev e MVP'],
    ['M9', 'Homologação UAT'],
    ['M10–M11', 'Go-Live e Entrega']
  ];
  const statesEl = document.getElementById('states');
  if (statesEl && !statesEl.children.length) {
    states.forEach(([code, label]) => {
      const card = document.createElement('div');
      card.className = 'state';
      card.innerHTML = `<b>${code}</b><span>${label}</span>`;
      statesEl.appendChild(card);
    });
  }

  // Amplia imagem (Lightbox nos diagramas UML)
  document.querySelectorAll('[data-src]').forEach(b => {
    b.onclick = () => {
      const slide = b.closest('.slide');
      const lb = slide.querySelector('.lightbox') || document.getElementById('lightbox');
      if (!lb) return;
      lb.querySelector('img').src = b.dataset.src;
      lb.querySelector('span').textContent = b.querySelector('span')?.textContent || '';
      lb.hidden = false;
    };
  });
  document.querySelectorAll('.lightbox').forEach(lb => {
    lb.onclick = () => { lb.hidden = true; };
  });

  // Gestão da qualidade (preenche apenas se o HTML estiver vazio)
  const qualGrid = document.getElementById('qual-grid');
  if (qualGrid && !qualGrid.children.length) {
    const oo = [
      ['LGPD', 'Proteger dados pessoais e restringir o acesso a usuários autenticados.', 'Criptografia ativa e controles de acesso durante o uso da aplicação.', 'Requisito 2.3.2 · Proteção de dados', 'LGPD · Lei nº 13.709/2018', 'Verificação de acesso restrito e proteção dos dados armazenados'],
      ['ISO/IEC 25010', 'Usar um modelo de qualidade para orientar os atributos do sistema.', 'Avaliação de funcionalidade, confiabilidade, usabilidade e segurança.', 'Plano de qualidade · ISO/IEC 25010', 'Qualidade do produto de software', 'Critérios de aceite definidos para o MVP'],
      ['Acessibilidade WCAG', 'Facilitar o acesso e a compreensão da interface.', 'Aplicação web com foco em navegação e apresentação acessíveis.', 'Plano de qualidade · WCAG', 'Diretrizes de acessibilidade para conteúdo web', 'Revisão de interface durante os testes'],
      ['Bugs críticos', 'Não aceitar defeitos críticos na entrega do MVP e UAT.', 'Tolerância zero para falhas que impeçam o uso das funções principais.', 'Critério de aceite técnico', 'Meta: 0 bugs críticos', 'Registro e correção antes da homologação'],
      ['Cobertura de testes', 'Automatizar testes unitários nas APIs críticas.', 'Meta mínima de cobertura de 80%.', 'Métrica de testes', 'Cobertura ≥ 80%', 'Relatórios de execução e revisão de QA'],
      ['Defeitos estéticos', 'Controlar defeitos de baixa prioridade sem bloquear a entrega.', 'Limite de até três defeitos estéticos registrados no FAQ.', 'Critério de aceite · baixa prioridade', 'Máximo: 3 defeitos', 'Registro e aceite formal no FAQ']
    ];
    oo.forEach(([name, plain, where, file, src, test], i) => {
      const card = document.createElement('article');
      card.className = 'card qual-card';
      card.innerHTML = `
        <div class="qual-head"><span class="qual-num">${i + 1}</span><h3>${name}</h3></div>
        <p class="qual-plain">${plain}</p>
        <p class="qual-where">${where}</p>
        <div class="qual-meta"><small>${file}</small><strong>${src}</strong></div>
        <p class="qual-test"><b>Teste que comprova</b> ${test}</p>
      `;
      qualGrid.appendChild(card);
    });
  }

  // Gestão de riscos (mantido seguro caso #bugs exista)
  const bugsEl = document.getElementById('bugs');
  if (bugsEl && !bugsEl.children.length) {
    const bugs = [
      ['R-01 · Tecnologia nova (Brasil API)', 'Dependência externa para feriados e datas comemorativas.', 'Responsável: Emilly Crisanto', 'Degradação graciosa: agenda segue operando sem exibição de feriados.'],
      ['R-02 · Falha de infraestrutura', 'Indisponibilidade de Cloud ou MySQL pode interromper o serviço.', 'Responsável: Melissa Dias', 'Prevenir com backup diário e instância reserva.'],
      ['R-03 · Rotatividade ou sobrecarga', 'Sobrecarga técnica pode comprometer prazos e continuidade.', 'Responsável: Luce Tanimoto', 'Mitigar com pair programming e documentação contínua.']
    ];
    bugs.forEach(([title, prob, test, fix]) => {
      const card = document.createElement('article');
      card.className = 'bug';
      card.innerHTML = `
        <span class="b-tag">Risco prioritário</span>
        <strong>${title}</strong>
        <p>${prob}</p>
        <div class="b-fix">
          <p><b>Atribuição</b> ${test}</p>
          <p><b>Resposta prevista</b> ${fix}</p>
        </div>
      `;
      bugsEl.appendChild(card);
    });
  }

  // Vídeos com controles próprios (suporta múltiplos slides de vídeo)
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  document.querySelectorAll('.js-video-slide').forEach(slideEl => {
    const vid = slideEl.querySelector('.js-vid');
    const vplay = slideEl.querySelector('.js-vplay');
    const vtrack = slideEl.querySelector('.js-vtrack');
    const vfill = slideEl.querySelector('.js-vfill');
    const vtime = slideEl.querySelector('.js-vtime');
    if (!vid) return;

    let vdur = 60;
    vid.addEventListener('loadedmetadata', () => { if (isFinite(vid.duration)) vdur = vid.duration; vsync(); });
    const vsync = () => {
      vfill.style.width = `${Math.min(100, (vid.currentTime / vdur) * 100)}%`;
      vtime.textContent = `${mmss(vid.currentTime)} / ${mmss(vdur)}`;
      vplay.textContent = vid.paused ? '▶' : '❚❚';
    };
    ['timeupdate', 'play', 'pause', 'ended'].forEach(ev => vid.addEventListener(ev, vsync));
    const vtoggle = () => { if (vid.paused) vid.play().catch(() => {}); else vid.pause(); };
    vid.onclick = vtoggle;
    vplay.onclick = vtoggle;
    vtrack.onclick = e => {
      const r = vtrack.getBoundingClientRect();
      vid.currentTime = ((e.clientX - r.left) / r.width) * vdur;
    };
    vtrack.onkeydown = e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.stopPropagation();
        e.preventDefault();
        vid.currentTime = Math.max(0, vid.currentTime + (e.key === 'ArrowRight' ? 5 : -5));
      }
    };
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'k' || e.key === 'K') {
      const vid = slides[index].querySelector('.js-vid');
      if (vid) { if (vid.paused) vid.play().catch(() => {}); else vid.pause(); }
    }
  });

  document.fonts.ready.then(fit);
  fit();
  show(index);
})();