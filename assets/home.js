(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const themeButton = document.querySelector('.theme-toggle');
  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
    themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeButton.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name="theme-color"]').content = dark ? '#101010' : '#ffffff';
  }
  themeButton.hidden = false;
  syncTheme();
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('zibo-theme', root.dataset.theme); } catch {}
    syncTheme();
  });

  // Follow the visible section, including the last one on tall screens.
  const links = [...document.querySelectorAll('.glass-nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  const indicator = document.querySelector('.indicator');
  const progress = document.querySelector('.reading-progress');
  const back = document.querySelector('.back-top');
  let scheduled = false;
  function update() {
    scheduled = false;
    const limit = root.scrollHeight - innerHeight;
    const atEnd = limit > 0 && scrollY >= limit - 2;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= 148 || atEnd) active = i;
    });
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    indicator.style.width = links[active].offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + links[active].offsetLeft + 'px)';
    const ratio = limit > 0 ? Math.max(0, Math.min(1, scrollY / limit)) : 0;
    progress.style.transform = 'scaleX(' + ratio + ')';
    back.hidden = scrollY < 380;
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
  document.fonts.ready.then(() => {
    update();
    indicator.classList.add('ready');
  });

  // Normal mail and image links still work without scripting.
  const notice = document.querySelector('#notice');
  let notificationTimer;
  function notify(text) {
    clearTimeout(notificationTimer);
    notice.textContent = text;
    notificationTimer = setTimeout(() => { notice.textContent = ''; }, 2300);
  }
  if (navigator.clipboard?.writeText) {
    const mail = document.querySelector('#email-copy');
    const address = mail.href.slice('mailto:'.length);
    mail.dataset.hint = 'Copy email';
    mail.setAttribute('aria-label', 'Copy email address');
    mail.addEventListener('click', async event => {
      event.preventDefault();
      try {
        await navigator.clipboard.writeText(address);
        notify('Email copied');
      } catch { notify(address); }
    });
    const copy = document.querySelector('.copy-bio');
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const bio = '代梓搏，浙江大学机械工程专业博士研究生，师从何再兴教授。研究方向为具身智能、视觉语言动作模型和强化学习，主要探索如何通过后训练让机器人在长程操作任务中理解并执行人的意图。';
      try {
        await navigator.clipboard.writeText(bio);
        notify('已复制中文简介');
      } catch { notify('无法访问剪贴板，请允许复制后重试。'); }
    });
  }

  const papers = [...document.querySelectorAll('.paper')];
  const filters = document.querySelector('.filters');
  const topics = [...filters.querySelectorAll('button')];
  const authors = papers.map(paper => {
    const text = paper.querySelector('.authors');
    const line = document.createElement('div');
    const button = document.createElement('button');
    text.id = paper.id + '-authors';
    button.type = 'button';
    button.hidden = true;
    button.setAttribute('aria-controls', text.id);
    line.className = 'author-line';
    text.before(line);
    line.append(text, button);
    function toggle(expanded) {
      line.classList.toggle('collapsed', !expanded);
      button.setAttribute('aria-expanded', String(expanded));
      button.setAttribute('aria-label', expanded ? 'Collapse author list' : 'Expand author list');
    }
    toggle(false);
    button.addEventListener('click', () => toggle(button.getAttribute('aria-expanded') !== 'true'));
    return {paper, line, text, button};
  });

  // Measure before reserving space for the arrow. Short lists stay untruncated.
  function measureAuthors() {
    const visible = authors.filter(row => !row.paper.hidden);
    for (const {line} of visible) {
      line.classList.remove('collapsible');
      line.classList.add('collapsed');
    }
    const overflow = visible.map(({text}) => text.scrollWidth > text.clientWidth + 1);
    visible.forEach(({line, button}, i) => {
      button.hidden = !overflow[i];
      line.classList.toggle('collapsible', overflow[i]);
      line.classList.toggle('collapsed', overflow[i] && button.getAttribute('aria-expanded') !== 'true');
    });
  }
  document.fonts.ready.then(measureAuthors);
  window.addEventListener('resize', measureAuthors);
  filters.hidden = false;
  function filterPapers(topic) {
    for (const button of topics) button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
    for (const paper of papers) {
      paper.hidden = topic !== 'all' && !paper.dataset.topics.split(' ').includes(topic);
      if (!paper.hidden && !reduced.matches) {
        paper.animate([{opacity: .4, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 240});
      }
    }
    measureAuthors();
    schedule();
  }
  filters.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) filterPapers(button.dataset.filter);
  });
  window.addEventListener('hashchange', () => {
    const paper = papers.find(item => '#' + item.id === location.hash);
    if (paper?.hidden) {
      filterPapers('all');
      paper.scrollIntoView();
    }
  });

  const figure = document.querySelector('#figure-view');
  if (figure.showModal) {
    const image = figure.querySelector('img');
    const zoom = figure.querySelector('.magnify');
    const frame = figure.querySelector('.figure-scroll');
    function setZoom(active) {
      zoom.setAttribute('aria-pressed', String(active));
      zoom.setAttribute('aria-label', active ? 'Zoom out' : 'Zoom in');
    }
    zoom.addEventListener('click', event => {
      const bounds = image.getBoundingClientRect();
      const x = event.detail ? (event.clientX - bounds.left) / bounds.width : .5;
      const y = event.detail ? (event.clientY - bounds.top) / bounds.height : .5;
      setZoom(zoom.getAttribute('aria-pressed') !== 'true');
      frame.scrollLeft = x * image.clientWidth - frame.clientWidth / 2;
      frame.scrollTop = y * image.clientHeight - frame.clientHeight / 2;
    });
    figure.addEventListener('close', () => setZoom(false));
    for (const link of document.querySelectorAll('.zoom-figure')) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        image.src = link.href;
        image.alt = link.querySelector('img').alt;
        figure.showModal();
      });
    }
    figure.addEventListener('click', event => {
      if (event.target === figure) figure.close();
    });
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    const surface = event.target.closest('.glass, .updates li, .paper, .history li');
    if (!surface) return;
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty('--x', (event.clientX - rect.left) + 'px');
    surface.style.setProperty('--y', (event.clientY - rect.top) + 'px');
  }, {passive: true});
})();

// Pointer feedback adapted from the original template.
(() => {
  const enabled = matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  const ring = document.createElement('div');
  ring.className = 'pointer-orbit';
  ring.setAttribute('aria-hidden', 'true');
  ring.hidden = true;
  document.body.append(ring);
  const hide = () => { ring.hidden = true; };
  const position = e => e.clientX + 'px ' + e.clientY + 'px';
  document.addEventListener('pointermove', e => {
    if (!enabled.matches || e.pointerType !== 'mouse' || e.buttons) return hide();
    const interactive = e.target.closest('a[href],button:enabled,summary,[role="button"]');
    if (!interactive && e.target.closest('p,h1,h2,h3')) return hide();
    ring.style.translate = position(e);
    ring.classList.toggle('over-link', !!interactive);
    ring.hidden = false;
  }, {passive:true});
  document.addEventListener('pointerdown', e => {
    if (!enabled.matches || e.pointerType !== 'mouse' || e.button !== 0) return;
    const wave = document.createElement('div');
    wave.className = 'pointer-wave';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.translate = position(e);
    document.body.append(wave);
    setTimeout(() => wave.remove(), 500);
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('pointercancel', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('scroll', hide, {passive:true});
  enabled.addEventListener('change', () => {
    hide();
    document.querySelectorAll('.pointer-wave').forEach(wave => wave.remove());
  });
})();
