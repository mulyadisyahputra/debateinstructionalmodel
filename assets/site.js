const roleInfo = {
    "Main Speaker": "Main responsibilities: present cases, respond to arguments, and communicate within the allocated time.<br><br><strong>Skills developed:</strong> communication, critical thinking, confidence, and argument construction.<br><br><strong>Active:</strong> Build and Act phases.",
    "Research Supporter": "Main responsibilities: find relevant data, identify evidence, prepare counter-evidence, identify weaknesses in opposing arguments, and provide real-time support.<br><br><strong>Skills developed:</strong> research, collaboration, creativity, and evidence evaluation.<br><br><strong>Active:</strong> Equip, Build, and Act phases.",
    "Assessment Panel": "Main responsibilities: observe learning and debate performance using the available assessment instruments.<br><br><strong>Skills developed:</strong> analysis, fairness, feedback, and reflection.<br><br><strong>Active:</strong> throughout implementation, especially Act and Think Back.",
    "Time Keeper": "Main responsibilities: monitor time allocation and provide visual timing signals.<br><br><strong>Skills developed:</strong> responsibility, time management, and classroom organization.<br><br><strong>Active:</strong> throughout the session.",
    "Reporter / Notetaker": "Main responsibilities: capture major arguments, evidence, questions, and reflective learning points.<br><br><strong>Skills developed:</strong> listening, synthesis, reporting, and collaboration.<br><br><strong>Active:</strong> throughout the session.",
    "Audience Analyst": "Main responsibilities: analyze arguments, identify evidence use, and contribute to discussion and reflection.<br><br><strong>Skills developed:</strong> critical thinking, listening, and constructive response.<br><br><strong>Active:</strong> Dive In, Act, and Think Back."
  };
const byId = (id) => document.getElementById(id);
const menuToggle = byId('menu-toggle');
const mobileMenu = byId('mobile-menu');

function setMenu(open) {
  mobileMenu.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
}

menuToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
document.addEventListener('click', (event) => {
  if (!menuToggle.contains(event.target) && !mobileMenu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
matchMedia('(min-width: 1025px)').addEventListener('change', () => setMenu(false));

const fileDialog = document.createElement('dialog');
fileDialog.id = 'file-preview-dialog';
fileDialog.className = 'modal-backdrop fixed inset-0 z-50 p-5 items-center justify-center';
fileDialog.setAttribute('aria-labelledby', 'file-preview-title');
fileDialog.innerHTML = `
  <div class="file-preview-panel bg-white rounded-2xl relative">
    <button class="absolute top-4 right-4 p-2" type="button" aria-label="Close file preview"><i data-lucide="x" aria-hidden="true"></i></button>
    <h2 id="file-preview-title" class="display font-bold"></h2>
    <iframe class="file-preview-frame" title="File preview"></iframe>
    <div class="file-preview-footer">
      <a class="file-preview-source" target="_blank" rel="noopener noreferrer">Open original file ↗</a>
      <p class="file-preview-hint text-sm"></p>
    </div>
  </div>`;
document.body.append(fileDialog);

function getPreviewUrl(url) {
  if (url.protocol !== 'https:') return null;
  if (url.hostname === 'drive.google.com') {
    const id = url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1]
      || (url.pathname === '/open' ? url.searchParams.get('id') : null);
    if (!id || !/^[\w-]+$/.test(id)) return null;
    const preview = new URL(`https://drive.google.com/file/d/${id}/preview`);
    const key = url.searchParams.get('resourcekey');
    if (key) preview.searchParams.set('resourcekey', key);
    return preview.href;
  }
  if (url.hostname === 'docs.google.com') {
    const match = url.pathname.match(/^\/(document|spreadsheets|presentation)\/d\/([\w-]+)(?:\/|$)/);
    if (match && match[2] !== 'e') return `https://docs.google.com/${match[1]}/d/${match[2]}/preview`;
  }
  return null;
}

const fileFrame = fileDialog.querySelector('iframe');
const originalFileLink = fileDialog.querySelector('a');
for (const link of document.querySelectorAll('a[href]')) {
  const url = new URL(link.href);
  const localGuide = link.hasAttribute('download') && url.origin === location.origin && url.pathname.endsWith('.txt');
  const previewUrl = localGuide ? url.href : getPreviewUrl(url);
  if (!previewUrl) continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-controls', fileDialog.id);
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const label = link.querySelector('h2, span.block') || link;
    const title = label.textContent.trim();
    const sample = link.querySelector('.sample-pdf');
    const displayTitle = sample
      ? `${title.replace(/Sample PDF$/, '').trim()} (sample PDF)`
      : title;
    byId('file-preview-title').textContent = displayTitle;
    fileFrame.title = `Preview: ${title}`;
    fileFrame.src = previewUrl;
    originalFileLink.href = url.href;
    originalFileLink.toggleAttribute('download', localGuide);
    originalFileLink.textContent = localGuide ? 'Download text guide' : 'Open original file ↗';
    fileDialog.querySelector('.file-preview-hint').textContent = localGuide
      ? '' : 'If the preview cannot load, use the original file link to check your access.';
    fileDialog.showModal();
  });
}
fileDialog.addEventListener('close', () => fileFrame.removeAttribute('src'));

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
for (const year of [1, 2]) {
  byId(`year${year}-results-button`)?.addEventListener('click', () => {
    byId(`year${year}-results-modal`).showModal();
  });
}
for (const button of document.querySelectorAll('[data-role]')) {
  button.addEventListener('click', () => {
    byId('modal-title').textContent = button.dataset.role;
    byId('modal-content').innerHTML = roleInfo[button.dataset.role];
    byId('role-modal').showModal();
  });
}

function bindSelection(selector, update) {
  const buttons = document.querySelectorAll(selector);
  for (const button of buttons) {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      update(button);
    });
  }
}

bindSelection('[data-flow]', (button) => {
  byId('flow-output').textContent = `Selected: ${button.dataset.flow}. Keep contributions focused, evidence-informed, and within the allocated time.`;
});
for (const button of document.querySelectorAll('[data-phase]')) {
  button.addEventListener('click', () => {
    const [name, time, description] = button.dataset.phase.split('|');
    byId('phase-dialog-title').textContent = name;
    byId('phase-dialog-duration').textContent = time;
    byId('phase-dialog-detail').textContent = description;
    byId('phase-dialog').showModal();
  });
}

const search = byId('resource-search');
if (search) {
  let category = 'all';
  const filters = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.resource-card');

  function updateResources() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of cards) {
      const matchesCategory = category === 'all' || card.dataset.category.split(' ').includes(category);
      const visible = matchesCategory && card.textContent.toLowerCase().includes(query);
      card.hidden = !visible;
      count += Number(visible);
    }
    byId('resource-status').textContent = count ? `${count} ${count === 1 ? 'resource' : 'resources'}` : 'No matching resources.';
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
  }

  for (const filter of filters) {
    filter.addEventListener('click', () => {
      category = filter.dataset.filter;
      updateResources();
    });
  }
  search.addEventListener('input', updateResources);
  updateResources();
}

const demo = byId('demo-output');
if (demo) {
  const group = byId('demo-group');
  const role = byId('demo-role');
  const phase = byId('demo-phase');
  const count = byId('student-count');
  function updateDemo() {
    const size = Number.parseInt(count.value, 10) / group.options.length;
    const task = roleInfo[role.value].split('<br><br>')[0].replace('Main responsibilities: ', '');
    const activePhases = roleInfo[role.value].split('<strong>Active:</strong> ')[1];
    demo.innerHTML = `<p class="section-kicker">CURRENT PHASE: ${phase.value.toUpperCase()}</p>
      <h3 class="display font-bold mt-2">${group.value} — ${role.value}</h3>
      <p class="mt-2 text-sm">Suggested division: ${group.options.length} groups of ${size} students.</p>
      <p class="mt-3"><strong>Role task:</strong> ${task}</p>
      <p class="mt-2 text-sm"><strong>Typically active:</strong> ${activePhases}</p>`;
  }
  for (const field of [group, role, phase, count]) field.addEventListener('change', updateDemo);
  updateDemo();
}

let audio;
function beep() {
  if (audio?.state !== 'running') return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.frequency.value = 740;
  gain.gain.value = .08;
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + .15);
}

for (const name of ['teaching', 'debate']) {
  const preset = byId(`${name}-preset`);
  if (!preset) continue;
  const panel = byId(`${name}-timer-panel`);
  const display = byId(`${name}-time`);
  const signal = name === 'debate' ? byId('debate-signal') : null;
  let seconds = Number(preset.value);
  let endTime = 0;
  let interval;

  function render() {
    display.textContent = [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
    if (signal) {
      const state = seconds === 0 ? 'red' : seconds <= 30 ? 'yellow' : 'green';
      signal.classList.remove('signal-red', 'signal-yellow', 'signal-green');
      signal.classList.add(`signal-${state}`);
      signal.textContent = {red: 'Time finished', yellow: '30 seconds or less', green: 'More than 30 seconds'}[state];
    }
  }

  function stop() {
    clearInterval(interval);
    interval = undefined;
  }

  function tick() {
    const previous = seconds;
    seconds = Math.max(0, Math.ceil((endTime - performance.now()) / 1000));
    if (seconds === 0) stop();
    if ([60, 30, 0].some(limit => previous > limit && seconds <= limit)) beep();
    if (seconds !== previous) render();
  }

  function reset() {
    stop();
    seconds = Number(preset.value);
    render();
  }

  preset.addEventListener('change', reset);
  for (const button of panel.querySelectorAll('.timer-control')) {
    button.addEventListener('click', async () => {
      switch (button.dataset.action) {
        case 'start':
          if (!interval && seconds > 0) {
            endTime = performance.now() + seconds * 1000;
            interval = setInterval(tick, 100);
            try {
              audio ??= new AudioContext();
              await audio.resume();
            } catch {
              // The visual timer remains available without audio.
            }
          }
          break;
        case 'pause':
          if (interval) tick();
          stop();
          break;
        case 'reset':
          reset();
          break;
        case 'plus':
        case 'minus': {
          const delta = button.dataset.action === 'plus' ? 30 : -30;
          if (interval) {
            endTime += delta * 1000;
            tick();
          } else {
            seconds = Math.max(0, seconds + delta);
            render();
          }
          break;
        }
        case 'full':
          try {
            await panel.requestFullscreen();
          } catch {
            panel.querySelector('.fullscreen-status').textContent = 'Full screen is unavailable in this browser view.';
          }
          break;
      }
    });
  }
  document.addEventListener('fullscreenchange', () => {
    const button = panel.querySelector('[data-action="full"]');
    if (button) button.textContent = document.fullscreenElement === panel ? 'Exit full screen' : 'Full screen';
  });
  panel.querySelector('[data-action="full"]')?.addEventListener('click', (event) => {
    if (document.fullscreenElement === panel) {
      event.stopImmediatePropagation();
      document.exitFullscreen().catch(() => {});
    }
  }, { capture: true });
  render();
}

byId('contact-form')?.addEventListener('submit', (event) => {
  const action = event.currentTarget.getAttribute('action');
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(action)) {
    event.preventDefault();
    byId('form-status').textContent = 'The contact form still needs its Google Apps Script web app link.';
    return;
  }
  byId('form-status').textContent = 'Check the new tab for the submission result.';
});

window.lucide?.createIcons({ attrs: { 'aria-hidden': 'true' } });
