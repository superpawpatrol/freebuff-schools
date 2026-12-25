// Héros du CE1 — application monopage (JavaScript sans framework).
(() => {
  const { escapeHtml, sample } = window.CE1;
  const { render: renderVisual } = window.CE1_VISUALS;
  const $app = document.getElementById('app');
  const $modal = document.getElementById('modal-root');
  const $toast = document.getElementById('toast');

  const SETTINGS_KEY = 'ce1_settings_v1';
  const PROFILE_KEY = 'ce1_profile_v1';
  const DEFAULT_SETTINGS = { dyslexiaFont: true, fontScale: 'normal', readAloud: true, calm: false, sound: true };
  const SCALE_LABELS = { normal: 'Normal', grand: 'Grand', 'tres-grand': 'Très grand' };
  const CHEERS = ['Bravo !', 'Super !', 'Génial !', 'Tu es fort !', 'Continue comme ça !'];
  const GREETINGS = [
    'Prêt pour une nouvelle aventure ?',
    'Choisis une mission et gagne des étoiles !',
    'Ici, on apprend en s’amusant.',
    'Prends ton temps : il n’y a pas de chrono.',
    'Pixel est content de te voir !',
  ];
  const AVATARS = ['🦊', '🐼', '🦁', '🐨', '🐸', '🐙', '🦄', '🐯'];

  const state = {
    catalog: null,
    profiles: [],
    profile: null,
    progress: null,
    view: 'loading',
    mission: null,
    session: null,
    modal: null,
    settings: loadSettings(),
    showCreate: false,
    newAvatar: null,
    adultData: null,
    adultError: null,
    adultGateError: '',
    loadError: null,
  };

  // -------------------------------------------------------------------------
  // Réglages et accessibilité
  // -------------------------------------------------------------------------

  function loadSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      return { ...DEFAULT_SETTINGS, ...raw };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)); } catch { /* stockage indisponible */ }
  }

  function applySettings() {
    const root = document.documentElement;
    root.dataset.font = state.settings.dyslexiaFont ? 'dys' : 'std';
    root.dataset.scale = state.settings.fontScale || 'normal';
    root.dataset.calm = state.settings.calm ? 'true' : 'false';
  }

  // -------------------------------------------------------------------------
  // Voix (synthèse vocale) et sons (Web Audio)
  // -------------------------------------------------------------------------

  const tts = (() => {
    const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    let voice = null;

    function pickVoice() {
      if (!supported) return;
      try {
        const voices = window.speechSynthesis.getVoices() || [];
        const fr = voices.filter((v) => (v.lang || '').toLowerCase().startsWith('fr'));
        voice = fr.find((v) => /amelie|amélie|thomas|audrey|google/i.test(v.name)) || fr[0] || null;
      } catch { voice = null; }
    }

    if (supported) {
      pickVoice();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
      }
    }

    function stop() {
      if (supported) {
        try { window.speechSynthesis.cancel(); } catch { /* rien */ }
      }
    }

    function speak(text, { force = false } = {}) {
      if (!supported || !text) return false;
      if (!force && !state.settings.readAloud) return false;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR';
        if (voice) utterance.voice = voice;
        utterance.rate = 0.94;
        utterance.pitch = 1.05;
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        return false;
      }
    }

    return { supported, speak, stop };
  })();

  const sfx = (() => {
    let ctx = null;

    function context() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, start, duration, type = 'sine', gain = 0.07) {
      if (!state.settings.sound) return;
      const c = context();
      if (!c) return;
      try {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        const t0 = c.currentTime + start;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(g).connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + duration + 0.03);
      } catch { /* audio indisponible */ }
    }

    return {
      pop() { tone(660, 0, 0.09, 'triangle', 0.05); },
      success() { tone(523.25, 0, 0.14); tone(659.25, 0.09, 0.14); tone(783.99, 0.18, 0.24); },
      retry() { tone(392, 0, 0.16, 'sine', 0.045); tone(329.63, 0.12, 0.2, 'sine', 0.045); },
      fanfare() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.06)); },
    };
  })();

  // -------------------------------------------------------------------------
  // Petites aides
  // -------------------------------------------------------------------------

  function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (!res.ok) {
      const error = new Error((data && data.error) || 'Le serveur ne répond pas.');
      error.status = res.status;
      throw error;
    }
    return data;
  }

  let toastTimer = null;
  function showToast(message) {
    if (!$toast) return;
    $toast.textContent = message;
    $toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.classList.remove('is-visible'), 3200);
  }

  function formatDuration(sec) {
    if (!sec || sec < 60) return `${Math.max(0, Math.round(sec || 0))} s`;
    const min = Math.round(sec / 60);
    return `${min} min`;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  function choiceText(choice) {
    return choice && typeof choice === 'object' ? String(choice.text ?? '') : String(choice);
  }

  function mascotSVG(size = 96, mood = 'happy') {
    const eyes = mood === 'cheer'
      ? `<path d="M39 66 Q46 57 53 66" fill="none" stroke="#3A2A20" stroke-width="4.2" stroke-linecap="round"/><path d="M67 66 Q74 57 81 66" fill="none" stroke="#3A2A20" stroke-width="4.2" stroke-linecap="round"/>`
      : `<circle cx="46" cy="65" r="5.5" fill="#3A2A20"/><circle cx="74" cy="65" r="5.5" fill="#3A2A20"/><circle cx="47.8" cy="63.2" r="1.9" fill="#fff"/><circle cx="75.8" cy="63.2" r="1.9" fill="#fff"/>`;
    return `<svg class="mascot-svg" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="Pixel le renard">
      <path d="M24 54 L18 14 L53 35 Z" fill="#F28B3C" stroke="#8C4A1E" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M27 45 L25 25 L43 36 Z" fill="#FFD9C2"/>
      <path d="M96 54 L102 14 L67 35 Z" fill="#F28B3C" stroke="#8C4A1E" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M93 45 L95 25 L77 36 Z" fill="#FFD9C2"/>
      <ellipse cx="60" cy="68" rx="43" ry="36" fill="#F28B3C" stroke="#8C4A1E" stroke-width="3.5"/>
      <path d="M29 72 Q38 99 60 99 Q82 99 91 72 Q76 82 60 82 Q44 82 29 72 Z" fill="#FFF6E8"/>
      <circle cx="34" cy="78" r="5" fill="#FFB7A0" opacity=".75"/><circle cx="86" cy="78" r="5" fill="#FFB7A0" opacity=".75"/>
      ${eyes}
      <ellipse cx="60" cy="82" rx="6.5" ry="5" fill="#3A2A20"/>
      <path d="M60 87 Q60 93 52 92 M60 87 Q60 93 68 92" fill="none" stroke="#3A2A20" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  function starsHTML(count, max = 3) {
    let html = '';
    for (let i = 0; i < max; i += 1) {
      html += `<span class="${i < count ? 'star-on' : 'star-off'}" aria-hidden="true">★</span>`;
    }
    return html;
  }

  function badgeInfo(id) {
    if (id.startsWith('mission:')) {
      const mission = state.catalog.missions.find((m) => m.id === id.slice(8));
      return mission
        ? { icon: '🏅', title: `Mission « ${mission.title} » terminée`, description: mission.domain }
        : { icon: '🏅', title: 'Mission terminée', description: '' };
    }
    return state.catalog.milestones.find((m) => m.id === id) || { icon: '🏅', title: id, description: '' };
  }

  function missionById(id) {
    return state.catalog.missions.find((m) => m.id === id) || null;
  }

  function currentQuestion() {
    const s = state.session;
    return s ? s.questions[s.index] : null;
  }

  // -------------------------------------------------------------------------
  // Construction d'une session de jeu
  // -------------------------------------------------------------------------

  function buildQuestions(missionId, count) {
    const bank = window.CE1_BANKS && window.CE1_BANKS[missionId];
    if (!bank) return [];
    const questions = [];

    if (typeof bank.generate === 'function') {
      const nStatic = Math.min(bank.staticCount || 0, (bank.questions || []).length);
      if (nStatic > 0) questions.push(...sample(bank.questions, nStatic));
      let guard = 0;
      while (questions.length < count && guard < 300) {
        guard += 1;
        const q = bank.generate();
        if (!q) continue;
        const key = `${q.prompt}|${choiceText(q.answer)}|${JSON.stringify(q.visual || null)}`;
        const duplicate = questions.some((existing) => `${existing.prompt}|${choiceText(existing.answer)}|${JSON.stringify(existing.visual || null)}` === key);
        if (!duplicate) questions.push(q);
      }
      if (questions.length < count) {
        const remaining = (bank.questions || []).filter((q) => !questions.includes(q));
        questions.push(...sample(remaining, count - questions.length));
      }
    } else {
      questions.push(...sample(bank.questions || [], count));
    }

    return questions.slice(0, count);
  }

  function questionSpeakText(q) {
    let text = '';
    if (q.passage) text += `${q.passage} `;
    if (q.visual && q.visual.kind === 'word' && q.visual.parts) text += `Le mot : ${q.visual.parts.join('')}. `;
    text += q.prompt;
    if (q.choices) {
      text += ` Réponses possibles : ${q.choices.map(choiceText).join(', ou ')}.`;
    } else {
      text += ' Réponds avec le clavier numérique.';
    }
    return text;
  }

  function speakQuestion() {
    const q = currentQuestion();
    if (q) tts.speak(questionSpeakText(q));
  }

  // -------------------------------------------------------------------------
  // Chargement des données
  // -------------------------------------------------------------------------

  async function loadProgress() {
    if (!state.profile) return;
    try {
      state.progress = await api(`/api/profiles/${state.profile.id}/progress`);
    } catch (err) {
      showToast('Impossible de charger la progression.');
    }
  }

  async function init() {
    applySettings();
    state.view = 'loading';
    state.loadError = null;
    render();
    try {
      const [catalog, profiles] = await Promise.all([api('/api/catalog'), api('/api/profiles')]);
      state.catalog = catalog;
      state.profiles = profiles;
      if (Array.isArray(catalog.avatars) && catalog.avatars.length) AVATARS.splice(0, AVATARS.length, ...catalog.avatars);
      state.view = 'profiles';
    } catch (err) {
      state.view = 'error';
      state.loadError = err.message;
    }
    render();
  }

  async function selectProfile(id) {
    const profile = state.profiles.find((p) => p.id === id);
    if (!profile) return;
    state.profile = profile;
    try { localStorage.setItem(PROFILE_KEY, String(profile.id)); } catch { /* rien */ }
    state.progress = {
      profile,
      totalStars: profile.totalStars || 0,
      sessionsCount: profile.sessionsCount || 0,
      totalDurationSec: 0,
      badges: [],
      missionStats: {},
      recent: [],
    };
    await loadProgress();
    state.view = 'home';
    state.modal = null;
    render();
    tts.speak(`Bonjour ${profile.name} ! Choisis une mission.`);
  }

  async function submitProfileForm(form) {
    const errorEl = form.querySelector('.form-error');
    const name = String(new FormData(form).get('name') || '').replace(/\s+/g, ' ').trim();
    if (!name) { errorEl.textContent = 'Écris ton prénom ou ton surnom.'; return; }
    if (!state.newAvatar) { errorEl.textContent = 'Choisis un avatar.'; return; }
    const button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    try {
      const profile = await api('/api/profiles', { method: 'POST', body: JSON.stringify({ name, avatar: state.newAvatar }) });
      state.profiles.push(profile);
      state.showCreate = false;
      state.newAvatar = null;
      await selectProfile(profile.id);
    } catch (err) {
      errorEl.textContent = err.message;
      if (button) button.disabled = false;
    }
  }

  // -------------------------------------------------------------------------
  // Actions du jeu
  // -------------------------------------------------------------------------

  function openMission(missionId) {
    const mission = missionById(missionId);
    if (!mission) return;
    state.mission = mission;
    state.view = 'intro';
    render();
  }

  function startSession(missionId) {
    const mission = missionById(missionId);
    if (!mission) return;
    const count = state.catalog.questionsPerMission || 5;
    const questions = buildQuestions(missionId, count);
    if (!questions.length) { showToast('Cette mission n’est pas disponible.'); return; }
    tts.stop();
    state.mission = mission;
    state.session = {
      mission,
      questions,
      index: 0,
      score: 0,
      attempts: 0,
      wrongChoices: [],
      hintOpen: false,
      padValue: '',
      done: false,
      gotStar: false,
      feedback: null,
      startTime: Date.now(),
      finishing: false,
      result: null,
    };
    state.modal = null;
    state.view = 'game';
    render();
    speakQuestion();
  }

  function scrollFeedbackIntoView() {
    const el = document.querySelector('.feedback');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest', behavior: state.settings.calm ? 'auto' : 'smooth' });
    }
  }

  function handleChoice(index) {
    const s = state.session;
    const q = currentQuestion();
    if (!s || !q || s.done) return;
    if (q.choices && (index < 0 || index >= q.choices.length)) return;
    if (s.wrongChoices.includes(index)) return;

    if (index === q.answer) {
      s.done = true;
      s.feedback = 'correct';
      if (s.attempts === 0) {
        s.score += 1;
        s.gotStar = true;
      }
      sfx.success();
      render();
      scrollFeedbackIntoView();
      if (state.settings.readAloud) tts.speak(s.gotStar ? 'Bravo !' : 'Bravo ! Tu as trouvé la bonne réponse.');
      return;
    }

    s.attempts += 1;
    s.wrongChoices.push(index);
    s.hintOpen = true;
    sfx.retry();
    if (s.attempts >= 2) {
      s.done = true;
      s.feedback = 'revealed';
    } else {
      s.feedback = 'wrong';
    }
    render();
    scrollFeedbackIntoView();
  }

  function handlePadKey(key) {
    const s = state.session;
    if (!s || s.done) return;
    if (key === 'back') {
      s.padValue = s.padValue.slice(0, -1);
    } else if (/^\d$/.test(key) && s.padValue.length < 4) {
      if (!(s.padValue === '' && key === '0')) s.padValue += key;
    }
    sfx.pop();
    render();
  }

  function handlePadSubmit() {
    const s = state.session;
    const q = currentQuestion();
    if (!s || !q || s.done) return;
    if (s.padValue === '') {
      showToast('Écris d’abord un nombre avec le clavier.');
      return;
    }
    const value = Number(s.padValue);
    if (value === Number(q.answer)) {
      s.done = true;
      s.feedback = 'correct';
      if (s.attempts === 0) {
        s.score += 1;
        s.gotStar = true;
      }
      sfx.success();
      render();
      scrollFeedbackIntoView();
      if (state.settings.readAloud) tts.speak(s.gotStar ? 'Bravo !' : 'Bravo ! Tu as trouvé la bonne réponse.');
      return;
    }

    s.attempts += 1;
    s.hintOpen = true;
    sfx.retry();
    if (s.attempts >= 2) {
      s.done = true;
      s.feedback = 'revealed';
    } else {
      s.feedback = 'wrong';
    }
    render();
    scrollFeedbackIntoView();
  }

  function nextQuestion() {
    const s = state.session;
    if (!s) return;
    if (s.index + 1 >= s.questions.length) {
      finishSession();
      return;
    }
    s.index += 1;
    s.attempts = 0;
    s.wrongChoices = [];
    s.hintOpen = false;
    s.padValue = '';
    s.done = false;
    s.gotStar = false;
    s.feedback = null;
    tts.stop();
    render();
    speakQuestion();
  }

  async function finishSession() {
    const s = state.session;
    if (!s || s.finishing) return;
    s.finishing = true;
    const total = s.questions.length;
    const score = s.score;
    const durationSec = Math.max(1, Math.round((Date.now() - s.startTime) / 1000));
    const rating = score === total ? 3 : (score / total >= 0.6 ? 2 : 1);
    const starsEarned = score + (score === total ? 2 : 0);
    const result = {
      score,
      total,
      rating,
      starsEarned,
      newBadges: [],
      totalStars: ((state.progress && state.progress.totalStars) || 0) + starsEarned,
      saveError: false,
    };

    try {
      const res = await api(`/api/profiles/${state.profile.id}/sessions`, {
        method: 'POST',
        body: JSON.stringify({ missionId: s.mission.id, score, total, durationSec }),
      });
      result.totalStars = res.totalStars;
      result.newBadges = res.newBadges || [];
      await loadProgress();
    } catch (err) {
      result.saveError = true;
      if (state.progress) state.progress.totalStars = result.totalStars;
    }

    s.result = result;
    state.view = 'result';
    render();
    sfx.fanfare();
    if (!state.settings.calm) launchConfetti();
    if (state.settings.readAloud) {
      tts.speak(score === total ? 'Sans faute ! Tu as gagné toutes les étoiles.' : 'Mission terminée ! Bravo !');
    }
  }

  function launchConfetti() {
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    const colors = ['#F2704A', '#FFC53D', '#2FB59A', '#3F8EFC', '#8D6BF5', '#F25E8A'];
    for (let i = 0; i < 26; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      piece.style.animationDuration = `${2.2 + Math.random() * 1.2}s`;
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 4200);
  }

  // -------------------------------------------------------------------------
  // Espace adulte
  // -------------------------------------------------------------------------

  async function refreshAdultData() {
    state.adultError = null;
    try {
      state.profiles = await api('/api/profiles');
      state.adultData = await Promise.all(state.profiles.map(async (p) => ({
        profile: p,
        progress: await api(`/api/profiles/${p.id}/progress`),
      })));
    } catch (err) {
      state.adultError = err.message;
      state.adultData = state.adultData || [];
    }
    if (state.view === 'adult') render();
  }

  async function openAdultPanel() {
    state.modal = null;
    state.view = 'adult';
    state.adultData = null;
    state.adultError = null;
    renderModal();
    render();
    await refreshAdultData();
  }

  function checkAdultGate(form) {
    const input = form.querySelector('input');
    const value = Number(String(input.value).trim());
    if (value === 42) {
      state.adultGateError = '';
      state.modal = null;
      openAdultPanel();
    } else {
      state.adultGateError = 'Ce n’est pas la bonne réponse. Réessaie.';
      renderModal();
    }
  }

  async function resetProfileProgress(id) {
    if (!window.confirm('Effacer toute la progression de ce joueur (étoiles, badges, historique) ?')) return;
    try {
      await api(`/api/profiles/${id}/reset`, { method: 'POST' });
      showToast('Progression effacée.');
      if (state.profile && state.profile.id === id) await loadProgress();
      await refreshAdultData();
    } catch (err) { showToast(err.message); }
  }

  async function deleteProfile(id) {
    const profile = state.profiles.find((p) => p.id === id);
    const label = profile ? `${profile.avatar} ${profile.name}` : 'ce joueur';
    if (!window.confirm(`Supprimer définitivement le profil ${label} et toute sa progression ?`)) return;
    try {
      await api(`/api/profiles/${id}`, { method: 'DELETE' });
      showToast('Profil supprimé.');
      if (state.profile && state.profile.id === id) {
        state.profile = null;
        state.progress = null;
        try { localStorage.removeItem(PROFILE_KEY); } catch { /* rien */ }
      }
      await refreshAdultData();
    } catch (err) { showToast(err.message); }
  }

  // -------------------------------------------------------------------------
  // Rendu : éléments communs
  // -------------------------------------------------------------------------

  function topbarHTML() {
    const stars = (state.progress && state.progress.totalStars) || 0;
    return `<header class="topbar">
      <button class="brand" type="button" data-action="go-home" aria-label="Héros du CE1 — retour à la carte">
        <span class="brand-mascot" aria-hidden="true">${mascotSVG(46)}</span>
        <span class="brand-name">Héros du CE1</span>
      </button>
      <div class="topbar-actions">
        <span class="star-pill" title="Étoiles gagnées"><span aria-hidden="true">⭐</span> <strong>${stars}</strong><span class="sr-only"> étoiles</span></span>
        <button class="icon-btn" type="button" data-action="open-collection" aria-label="Ma collection">🏆 <span>Collection</span></button>
        <button class="icon-btn" type="button" data-action="open-settings" aria-label="Réglages">⚙️ <span>Réglages</span></button>
        <button class="icon-btn icon-btn--soft" type="button" data-action="open-adult" aria-label="Espace adulte">👪 <span>Adultes</span></button>
      </div>
    </header>`;
  }

  function simpleHeaderHTML(backAction, backLabel, title) {
    return `<header class="simple-header">
      <button class="btn btn-secondary btn-back" type="button" data-action="${backAction}">← ${backLabel}</button>
      <h1 class="simple-title">${escapeHtml(title)}</h1>
      <span class="star-pill" title="Étoiles gagnées"><span aria-hidden="true">⭐</span> <strong>${(state.progress && state.progress.totalStars) || 0}</strong><span class="sr-only"> étoiles</span></span>
    </header>`;
  }

  // -------------------------------------------------------------------------
  // Rendu : écrans
  // -------------------------------------------------------------------------

  function renderLoading() {
    return `<main class="center-screen">
      <div class="loading-mascot">${mascotSVG(120)}</div>
      <h1>Héros du CE1</h1>
      <p>Chargement de l’aventure...</p>
    </main>`;
  }

  function renderError() {
    return `<main class="center-screen">
      <div class="loading-mascot">${mascotSVG(110)}</div>
      <h1>Oups !</h1>
      <p>${escapeHtml(state.loadError || 'Impossible de joindre le serveur.')}</p>
      <p>Vérifie que le serveur est bien lancé, puis réessaie.</p>
      <button class="btn btn-primary" type="button" data-action="retry-load">Réessayer</button>
    </main>`;
  }

  function renderProfiles() {
    const profiles = state.profiles;
    const showForm = state.showCreate || profiles.length === 0;
    if (showForm && !state.newAvatar) state.newAvatar = AVATARS[0];

    const cards = profiles.map((p) => `<button class="profile-card" type="button" data-action="select-profile" data-id="${p.id}">
        <span class="profile-avatar" aria-hidden="true">${escapeHtml(p.avatar)}</span>
        <span class="profile-name">${escapeHtml(p.name)}</span>
        <span class="profile-stars">⭐ ${p.totalStars || 0}</span>
      </button>`).join('');

    const createCard = (profiles.length > 0 && !showForm)
      ? `<button class="profile-card new-player-card" type="button" data-action="show-create">
          <span class="profile-avatar" aria-hidden="true">＋</span>
          <span class="profile-name">Nouveau joueur</span>
        </button>`
      : '';

    const avatarButtons = AVATARS.map((avatar, i) => `<button type="button" class="avatar-option ${avatar === state.newAvatar ? 'is-selected' : ''}" data-action="pick-avatar" data-avatar="${escapeHtml(avatar)}" aria-pressed="${avatar === state.newAvatar}" aria-label="Avatar ${i + 1}">${escapeHtml(avatar)}</button>`).join('');

    const form = showForm ? `<form class="create-form" data-form="create-profile" novalidate>
        <h2>${profiles.length ? 'Nouveau joueur' : 'Bienvenue !'} 👋</h2>
        <p class="form-intro">${profiles.length ? 'Crée un profil pour ce joueur.' : 'Crée ton profil pour commencer l’aventure. Aucun nom de famille n’est demandé.'}</p>
        <label class="field-label" for="player-name">Ton prénom ou ton surnom</label>
        <input id="player-name" class="text-input" name="name" type="text" maxlength="16" autocomplete="off" placeholder="Ex. : Lina" required>
        <p class="field-label">Choisis ton avatar</p>
        <div class="avatar-options" role="group" aria-label="Choix de l’avatar">${avatarButtons}</div>
        <p class="form-error" role="alert"></p>
        <div class="form-actions">
          <button class="btn btn-primary" type="submit">C’est parti ! 🚀</button>
          ${profiles.length ? '<button class="btn btn-secondary" type="button" data-action="cancel-create">Annuler</button>' : ''}
        </div>
      </form>` : '';

    return `<main class="profiles-wrap">
      <div class="profiles-head">
        <div class="profiles-mascot">${mascotSVG(104)}</div>
        <h1>Héros du CE1</h1>
        <p class="profiles-sub">Apprendre en s’amusant · Français &amp; Mathématiques</p>
        <p class="profiles-question">Qui joue aujourd’hui ?</p>
      </div>
      <div class="profile-grid">${cards}${createCard}</div>
      ${form}
      <p class="profiles-foot">Pas de chrono, pas de note : ici, on progresse à son rythme. 💛</p>
    </main>`;
  }

  function missionOfTheDay() {
    const missions = state.catalog.missions;
    const stats = (state.progress && state.progress.missionStats) || {};
    const plays = (m) => (stats[m.id] ? stats[m.id].plays : 0);
    const minPlays = Math.min(...missions.map(plays));
    const candidates = missions.filter((m) => plays(m) === minPlays);
    const now = new Date();
    const seed = ((state.profile && state.profile.id) || 1) * 17 + now.getDate() + now.getMonth() * 5;
    return candidates[seed % candidates.length];
  }

  function missionCardHTML(mission, stats, highlight = false) {
    const best = (stats[mission.id] && stats[mission.id].bestRating) || 0;
    const bestLabel = best ? `Meilleure réussite : ${best} étoile${best > 1 ? 's' : ''} sur 3` : 'Mission pas encore faite';
    return `<button class="mission-card tint-${mission.tint}" type="button" data-action="open-mission" data-id="${mission.id}" aria-label="${escapeHtml(mission.title)} — ${escapeHtml(mission.domain)}. ${bestLabel}">
      <span class="mission-icon" aria-hidden="true">${mission.icon}</span>
      <span class="mission-title">${escapeHtml(mission.title)}</span>
      <span class="mission-domain">${escapeHtml(mission.domain)}</span>
      <span class="mission-stars" aria-hidden="true">${starsHTML(best)}</span>
      ${best ? '<span class="mission-done" aria-hidden="true">✓</span>' : ''}
      ${highlight ? '<span class="mission-ribbon">Mission du jour</span>' : ''}
    </button>`;
  }

  function renderHome() {
    const p = state.profile;
    const progress = state.progress || { totalStars: 0, missionStats: {}, badges: [] };
    const stats = progress.missionStats || {};
    const missions = state.catalog.missions;
    const today = missionOfTheDay();
    const greeting = GREETINGS[((p.id || 1) + (progress.totalStars || 0)) % GREETINGS.length];
    const totalDone = missions.filter((m) => stats[m.id] && stats[m.id].bestRating > 0).length;

    const world = (subject, title, emoji, subtitle, cls) => {
      const list = missions.filter((m) => m.subject === subject);
      const done = list.filter((m) => stats[m.id] && stats[m.id].bestRating > 0).length;
      const pct = list.length ? Math.round((done / list.length) * 100) : 0;
      return `<section class="world ${cls}" aria-labelledby="world-${subject}">
        <div class="world-head">
          <span class="world-badge" aria-hidden="true">${emoji}</span>
          <div>
            <h2 class="world-title" id="world-${subject}">${title}</h2>
            <p class="world-sub">${subtitle}</p>
          </div>
          <div class="world-progress">
            <span>${done} / ${list.length} missions</span>
            <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${done}" aria-label="Progression en ${title}"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
        <div class="mission-grid">${list.map((m) => missionCardHTML(m, stats)).join('')}</div>
      </section>`;
    };

    return `<main>
      ${topbarHTML()}
      <section class="hero" aria-label="Accueil">
        <div class="hero-mascot">${mascotSVG(104)}</div>
        <div class="bubble">
          <p class="hero-hello">Bonjour ${escapeHtml(p.name)} ! 👋</p>
          <p class="hero-msg">${greeting}</p>
        </div>
        <div class="hero-total">
          <span class="hero-total-label">Missions terminées</span>
          <strong>${totalDone} / ${missions.length}</strong>
        </div>
      </section>

      <section class="today-card tint-${today.tint}" aria-label="Mission du jour">
        <span class="today-icon" aria-hidden="true">${today.icon}</span>
        <div class="today-text">
          <span class="ribbon">⭐ Mission du jour</span>
          <h2>${escapeHtml(today.title)}</h2>
          <p>${escapeHtml(today.description)}</p>
        </div>
        <button class="btn btn-primary" type="button" data-action="open-mission" data-id="${today.id}">C’est parti !</button>
      </section>

      ${world('francais', 'Français', '📚', 'Lecture, écriture, vocabulaire et langue française', 'world--fr')}
      ${world('maths', 'Mathématiques', '🧮', 'Nombres, calcul, problèmes, mesures et géométrie', 'world--maths')}

      <footer class="home-foot">Pixel t’accompagne : une question à la fois, sans chrono. Prends ton temps ! 🦊</footer>
    </main>`;
  }

  function renderIntro() {
    const m = state.mission;
    if (!m) return '';
    return `<main class="intro-wrap">
      <header class="simple-header">
        <button class="btn btn-secondary btn-back" type="button" data-action="go-home">← Carte</button>
        <span class="star-pill"><span aria-hidden="true">⭐</span> <strong>${(state.progress && state.progress.totalStars) || 0}</strong></span>
      </header>
      <section class="intro-card tint-${m.tint}">
        <div class="intro-top">
          <span class="intro-icon" aria-hidden="true">${m.icon}</span>
          <div>
            <p class="intro-domain">${escapeHtml(m.domain)}</p>
            <h1>${escapeHtml(m.title)}</h1>
          </div>
        </div>
        <p class="intro-desc">${escapeHtml(m.description)}</p>
        <ul class="intro-list">
          <li><span aria-hidden="true">📝</span> ${state.catalog.questionsPerMission || 5} questions</li>
          <li><span aria-hidden="true">⏳</span> Pas de chrono : tu prends le temps que tu veux</li>
          <li><span aria-hidden="true">🔁</span> Tu peux réessayer si tu te trompes</li>
          <li><span aria-hidden="true">⭐</span> 1 étoile par bonne réponse du premier coup, +2 si sans faute</li>
          <li><span aria-hidden="true">🔊</span> Bouton « Écouter » pour entendre la question</li>
        </ul>
        <div class="intro-mascot">${mascotSVG(92)}</div>
        <div class="intro-actions">
          <button class="btn btn-primary btn-big" type="button" data-action="begin-mission">Commencer la mission 🚀</button>
          <button class="btn btn-secondary" type="button" data-action="go-home">Retour</button>
        </div>
      </section>
    </main>`;
  }

  function renderChoices(q, s) {
    const longest = Math.max(...q.choices.map((c) => choiceText(c).length));
    const oneCol = longest > 20 && q.choices.length > 2;
    const twoCols = q.choices.length === 2 ? ' choices--two' : '';
    const buttons = q.choices.map((choice, i) => {
      const isAnswer = i === q.answer;
      const isWrong = s.wrongChoices.includes(i);
      let cls = '';
      let mark = '';
      if (s.done && isAnswer) { cls = ' is-correct'; mark = '<span class="choice-mark" aria-hidden="true">✓</span>'; }
      else if (isWrong || (s.done && !isAnswer)) { cls = ' is-wrong'; mark = isWrong ? '<span class="choice-mark" aria-hidden="true">✗</span>' : ''; }
      const disabled = s.done || isWrong;
      const isObj = choice && typeof choice === 'object';
      const emoji = isObj && choice.emoji ? `<span class="choice-emoji" aria-hidden="true">${escapeHtml(choice.emoji)}</span>` : '';
      const label = isObj ? escapeHtml(choice.text ?? '') : escapeHtml(choice);
      return `<button type="button" class="choice${cls}" data-action="choose" data-index="${i}" ${disabled ? 'disabled' : ''}>
        ${emoji}<span class="choice-label">${label}</span>${mark}
      </button>`;
    }).join('');
    return `<div class="choices${oneCol ? ' choices--one' : ''}${twoCols}" role="group" aria-label="Réponses possibles">${buttons}</div>`;
  }

  function renderPad(q, s) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0'];
    const keyButtons = keys.map((key) => `<button type="button" class="pad-key" data-action="pad-key" data-key="${key}" aria-label="${key === 'back' ? 'Effacer un chiffre' : key}" ${s.done ? 'disabled' : ''}>${key === 'back' ? '⌫' : key}</button>`).join('');
    return `<div class="pad-display" aria-live="polite"><span class="pad-value">${s.padValue ? escapeHtml(s.padValue) : '?'}</span></div>
      <div class="pad-grid">${keyButtons}</div>
      <button type="button" class="btn btn-primary pad-submit" data-action="pad-submit" ${s.done ? 'disabled' : ''}>Valider ✓</button>`;
  }

  function renderFeedback(q, s, isLast) {
    if (!s.feedback) return '';
    if (s.feedback === 'correct') {
      return `<div class="feedback feedback--ok" role="status">
        <div class="feedback-title">${s.gotStar ? '⭐ Bravo ! +1 étoile' : '✅ Bravo, c’est la bonne réponse !'}</div>
        <p>${escapeHtml(q.explain || '')}</p>
        <button type="button" class="btn btn-primary" data-action="next">${isLast ? 'Voir mes étoiles ⭐' : 'Continuer →'}</button>
      </div>`;
    }
    if (s.feedback === 'wrong') {
      return `<div class="feedback feedback--soft" role="status">
        <div class="feedback-title">Presque ! Tu peux réessayer. 💪</div>
        <p>${escapeHtml(q.hint || 'Essaie encore, tu vas trouver.')}</p>
      </div>`;
    }
    const answerText = q.choices ? choiceText(q.choices[q.answer]) : String(q.answer);
    return `<div class="feedback feedback--soft" role="status">
      <div class="feedback-title">La bonne réponse était : ${escapeHtml(answerText)}</div>
      <p>${escapeHtml(q.explain || '')}</p>
      <button type="button" class="btn btn-primary" data-action="next">${isLast ? 'Voir mes étoiles ⭐' : 'Continuer →'}</button>
    </div>`;
  }

  function renderGame() {
    const s = state.session;
    if (!s) return '';
    const q = currentQuestion();
    if (!q) return '';
    const m = s.mission;
    const total = s.questions.length;
    const isLast = s.index === total - 1;
    const isPad = !q.choices;
    const dots = s.questions.map((_, i) => `<span class="dot ${i < s.index ? 'done' : i === s.index ? 'current' : ''}"></span>`).join('');
    const visual = q.visual ? `<div class="visual-wrap">${renderVisual(q.visual)}</div>` : '';
    const passage = q.passage ? `<div class="passage">${escapeHtml(q.passage)}</div>` : '';

    const hintBox = s.hintOpen && q.hint && !s.done && s.feedback !== 'wrong'
      ? `<div class="hint-box" id="hint-box"><strong>💡 Indice :</strong> ${escapeHtml(q.hint)}</div>`
      : '';
    const hintButton = q.hint && !s.hintOpen && !s.done
      ? '<button type="button" class="tool-btn" data-action="show-hint">💡 Un indice</button>'
      : '';
    const listenButton = tts.supported
      ? '<button type="button" class="tool-btn" data-action="listen">🔊 Écouter</button>'
      : '';

    return `<main class="game-shell">
      <div class="game-top">
        <button type="button" class="btn btn-secondary btn-small" data-action="pause">← Quitter</button>
        <div class="game-mission"><span aria-hidden="true">${m.icon}</span> <span>${escapeHtml(m.title)}</span></div>
        <button type="button" class="btn btn-secondary btn-small" data-action="pause">⏸ Pause</button>
      </div>
      <div class="progress-row">
        <div class="dots" aria-hidden="true">${dots}</div>
        <span class="progress-text">Question ${s.index + 1} sur ${total}</span>
      </div>
      <section class="question-card" aria-labelledby="question-prompt">
        ${passage}
        ${visual}
        <p class="question-domain">${escapeHtml(m.domain)}</p>
        <h1 class="question-prompt" id="question-prompt">${escapeHtml(q.prompt)}</h1>
        <div class="q-tools">${listenButton}${hintButton}</div>
        ${isPad ? renderPad(q, s) : renderChoices(q, s)}
        ${hintBox}
        ${renderFeedback(q, s, isLast)}
      </section>
      <p class="game-foot">Pas de chrono. Tu peux prendre une pause quand tu veux. 🦊</p>
    </main>`;
  }

  function renderResult() {
    const s = state.session;
    if (!s || !s.result) return '';
    const r = s.result;
    const m = s.mission;
    const perfect = r.score === r.total;
    const badgeChips = r.newBadges.map((id) => {
      const info = badgeInfo(id);
      return `<span class="badge-chip"><span aria-hidden="true">${info.icon}</span> ${escapeHtml(info.title)}</span>`;
    }).join('');
    const scoreLine = perfect
      ? `Sans faute ! Les ${r.total} réponses sont justes du premier coup. Bonus : +2 étoiles 🌟`
      : `${r.score} bonne${r.score > 1 ? 's' : ''} réponse${r.score > 1 ? 's' : ''} du premier coup sur ${r.total}. Tu progresses à chaque essai !`;

    return `<main class="result-wrap">
      <section class="result-card">
        <div class="result-mascot">${mascotSVG(118, 'cheer')}</div>
        <p class="result-domain">${m.icon} ${escapeHtml(m.title)}</p>
        <h1 class="result-title">${perfect ? 'Mission réussie sans faute !' : 'Mission terminée !'}</h1>
        <div class="result-stars" aria-label="Niveau de réussite : ${r.rating} étoiles sur 3">${starsHTML(r.rating)}</div>
        <p class="result-score">${scoreLine}</p>
        <div class="result-earned"><span aria-hidden="true">⭐</span> +${r.starsEarned} étoile${r.starsEarned > 1 ? 's' : ''} · Total : ${r.totalStars} étoile${r.totalStars > 1 ? 's' : ''}</div>
        ${badgeChips ? `<div class="result-badges"><h2>Nouveau${r.newBadges.length > 1 ? 'x' : ''} badge${r.newBadges.length > 1 ? 's' : ''} !</h2><div class="badge-earned-list">${badgeChips}</div></div>` : ''}
        ${r.saveError ? '<p class="form-error" role="alert">⚠️ La progression n’a pas pu être enregistrée. Vérifie la connexion au serveur.</p>' : ''}
        <div class="result-actions">
          <button class="btn btn-primary" type="button" data-action="replay">Rejouer 🔁</button>
          <button class="btn btn-secondary" type="button" data-action="go-home">Retour à la carte 🗺️</button>
          <button class="btn btn-secondary" type="button" data-action="open-collection">Ma collection 🏆</button>
        </div>
      </section>
    </main>`;
  }

  function renderCollection() {
    const progress = state.progress || { badges: [], totalStars: 0 };
    const earned = new Set(progress.badges || []);
    const missions = state.catalog.missions;
    const milestones = state.catalog.milestones;
    const totalBadges = missions.length + milestones.length;
    const earnedCount = earned.size;

    const missionBadges = missions.map((m) => {
      const id = `mission:${m.id}`;
      const unlocked = earned.has(id);
      return `<div class="badge ${unlocked ? '' : 'is-locked'}">
        <span class="badge-icon" aria-hidden="true">${unlocked ? m.icon : '🔒'}</span>
        <span class="badge-name">${escapeHtml(m.title)}</span>
        <span class="badge-desc">${unlocked ? 'Mission terminée ✓' : 'Termine la mission pour débloquer ce badge.'}</span>
      </div>`;
    }).join('');

    const milestoneBadges = milestones.map((ms) => {
      const unlocked = earned.has(ms.id);
      return `<div class="badge ${unlocked ? '' : 'is-locked'}">
        <span class="badge-icon" aria-hidden="true">${unlocked ? ms.icon : '🔒'}</span>
        <span class="badge-name">${escapeHtml(ms.title)}</span>
        <span class="badge-desc">${unlocked ? 'Débloqué ✓' : escapeHtml(ms.description)}</span>
      </div>`;
    }).join('');

    return `<main class="collection-wrap">
      ${simpleHeaderHTML('go-home', 'Carte', 'Ma collection')}
      <div class="collection-summary">
        <div class="summary-pill"><span aria-hidden="true">⭐</span> ${progress.totalStars || 0} étoiles</div>
        <div class="summary-pill"><span aria-hidden="true">🏅</span> ${earnedCount} / ${totalBadges} badges</div>
      </div>
      <section aria-labelledby="badges-missions">
        <h2 class="section-title" id="badges-missions">Badges des missions</h2>
        <div class="badge-grid">${missionBadges}</div>
      </section>
      <section aria-labelledby="badges-defis">
        <h2 class="section-title" id="badges-defis">Badges des défis</h2>
        <div class="badge-grid">${milestoneBadges}</div>
      </section>
    </main>`;
  }

  function renderAdult() {
    let content = '';
    if (state.adultError && !state.adultData) {
      content = `<div class="adult-card"><p class="form-error">${escapeHtml(state.adultError)}</p><button class="btn btn-primary" type="button" data-action="adult-refresh">Réessayer</button></div>`;
    } else if (!state.adultData) {
      content = '<div class="adult-card"><p>Chargement des profils...</p></div>';
    } else if (!state.adultData.length) {
      content = '<div class="adult-card"><p>Aucun profil pour le moment.</p><button class="btn btn-primary" type="button" data-action="close-adult">Retour</button></div>';
    } else {
      content = state.adultData.map(({ profile, progress }) => {
        const stats = progress.missionStats || {};
        const rows = Object.entries(stats).map(([missionId, st]) => {
          const mission = missionById(missionId);
          return `<tr>
            <td>${escapeHtml(mission ? mission.title : missionId)}</td>
            <td aria-label="${st.bestRating} étoiles sur 3">${starsHTML(st.bestRating)}</td>
            <td>${st.bestScore} / ${st.total}</td>
            <td>${st.plays}</td>
            <td>${formatDate(st.lastPlayed)}</td>
          </tr>`;
        }).join('');
        const doneCount = Object.values(stats).filter((st) => st.bestRating > 0).length;
        return `<section class="adult-card">
          <div class="adult-head">
            <div class="adult-player"><span class="adult-avatar" aria-hidden="true">${escapeHtml(profile.avatar)}</span> <strong>${escapeHtml(profile.name)}</strong></div>
            <div class="adult-actions">
              <button class="btn btn-secondary btn-small" type="button" data-action="adult-reset" data-id="${profile.id}">Réinitialiser</button>
              <button class="btn btn-danger btn-small" type="button" data-action="adult-delete" data-id="${profile.id}">Supprimer</button>
            </div>
          </div>
          <div class="stat-row">
            <span class="stat-chip"><strong>${progress.totalStars || 0}</strong> étoiles</span>
            <span class="stat-chip"><strong>${doneCount}</strong> / ${state.catalog.missions.length} missions</span>
            <span class="stat-chip"><strong>${progress.sessionsCount || 0}</strong> parties</span>
            <span class="stat-chip">Temps de jeu : <strong>${formatDuration(progress.totalDurationSec || 0)}</strong></span>
            <span class="stat-chip">Dernière partie : <strong>${formatDate(profile.lastPlayed)}</strong></span>
          </div>
          ${rows ? `<details><summary>Détail par mission</summary>
            <div class="table-scroll"><table class="adult-missions">
              <thead><tr><th scope="col">Mission</th><th scope="col">Meilleure réussite</th><th scope="col">Meilleur score</th><th scope="col">Parties</th><th scope="col">Dernière fois</th></tr></thead>
              <tbody>${rows}</tbody>
            </table></div>
          </details>` : '<p class="adult-empty">Aucune mission terminée pour l’instant.</p>'}
        </section>`;
      }).join('');
    }

    return `<main class="adult-wrap">
      <header class="simple-header">
        <button class="btn btn-secondary btn-back" type="button" data-action="close-adult">← Retour</button>
        <h1 class="simple-title">Espace adulte</h1>
        <span></span>
      </header>
      <div class="adult-card adult-info">
        <p><strong>Suivi de la progression.</strong> Les profils et les résultats sont enregistrés dans une base SQLite sur cet ordinateur. Aucune donnée ne part sur Internet.</p>
        <p>Comment lire les résultats : une mission rapporte jusqu’à 3 étoiles de maîtrise. Les questions sont courtes, sans chrono, et l’enfant peut réessayer sans perdre d’étoile déjà gagnée.</p>
      </div>
      ${content}
    </main>`;
  }

  function render() {
    let html = '';
    if (state.view === 'loading') html = renderLoading();
    else if (state.view === 'error') html = renderError();
    else if (state.view === 'profiles') html = renderProfiles();
    else if (state.view === 'home') html = renderHome();
    else if (state.view === 'intro') html = renderIntro();
    else if (state.view === 'game') html = renderGame();
    else if (state.view === 'result') html = renderResult();
    else if (state.view === 'collection') html = renderCollection();
    else if (state.view === 'adult') html = renderAdult();
    $app.innerHTML = html;
    document.body.dataset.view = state.view;
    renderModal();
  }

  // -------------------------------------------------------------------------
  // Modales : réglages, pause, accès adulte
  // -------------------------------------------------------------------------

  function switchHTML(key, label, desc) {
    const checked = Boolean(state.settings[key]);
    return `<div class="setting-row">
      <div><span class="setting-label">${label}</span><p>${desc}</p></div>
      <button type="button" class="switch" role="switch" aria-checked="${checked}" aria-label="${label}" data-action="toggle-setting" data-key="${key}"></button>
    </div>`;
  }

  function settingsModalHTML() {
    const scaleButtons = Object.keys(SCALE_LABELS).map((key) => `<button type="button" class="${state.settings.fontScale === key ? 'is-selected' : ''}" data-action="set-scale" data-scale="${key}" aria-pressed="${state.settings.fontScale === key}">${SCALE_LABELS[key]}</button>`).join('');
    return `<div class="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" tabindex="-1" data-autofocus>
        <h2 id="settings-title">Réglages ⚙️</h2>
        <p class="modal-intro">Choisis ce qui t’aide le mieux pour apprendre.</p>
        ${switchHTML('dyslexiaFont', 'Police spéciale dyslexie', 'Lettres plus faciles à distinguer (OpenDyslexic) et espacement plus grand.')}
        <div class="setting-row">
          <div><span class="setting-label">Taille du texte</span><p>Agrandis les textes si tu en as besoin.</p></div>
          <div class="segmented" role="group" aria-label="Taille du texte">${scaleButtons}</div>
        </div>
        ${switchHTML('readAloud', 'Lire à voix haute', 'Les questions sont lues automatiquement. Le bouton « Écouter » reste toujours disponible.')}
        ${switchHTML('calm', 'Mode calme', 'Moins d’animations pour rester concentré.')}
        ${switchHTML('sound', 'Sons', 'Petits sons de réussite et de fin de mission.')}
        <div class="modal-actions">
          ${tts.supported ? '<button type="button" class="btn btn-secondary" data-action="test-voice">Tester la voix 🔊</button>' : '<p class="modal-note">La lecture à voix haute n’est pas disponible dans ce navigateur.</p>'}
          <button type="button" class="btn btn-primary" data-action="close-modal">Terminé</button>
        </div>
      </div>
    </div>`;
  }

  function pauseModalHTML() {
    return `<div class="modal-backdrop">
      <div class="modal modal--pause" role="dialog" aria-modal="true" aria-labelledby="pause-title" tabindex="-1" data-autofocus>
        <div class="breath-wrap">
          <div class="breath-circle" aria-hidden="true">🦊</div>
          <h2 id="pause-title">Pause calme</h2>
          <p class="breath-hint">Respire doucement avec Pixel. Tu peux reprendre quand tu veux.</p>
          <p>Rien ne presse : il n’y a pas de chrono.</p>
          <div class="result-actions">
            <button type="button" class="btn btn-primary" data-action="resume">Je reprends</button>
            <button type="button" class="btn btn-secondary" data-action="quit-mission">Arrêter la mission</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function adultGateHTML() {
    return `<div class="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="gate-title" tabindex="-1">
        <h2 id="gate-title">Espace adulte 👪</h2>
        <p>Pour entrer, réponds à cette petite question :</p>
        <form class="gate-form" data-form="adult-gate" novalidate>
          <label class="field-label" for="gate-answer">Combien font 6 × 7 ?</label>
          <input id="gate-answer" class="text-input" name="answer" type="text" inputmode="numeric" autocomplete="off" data-autofocus>
          <p class="form-error" role="alert">${escapeHtml(state.adultGateError || '')}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" data-action="close-modal">Annuler</button>
            <button type="submit" class="btn btn-primary">Entrer</button>
          </div>
        </form>
      </div>
    </div>`;
  }

  function renderModal() {
    if (!$modal) return;
    let html = '';
    if (state.modal === 'settings') html = settingsModalHTML();
    else if (state.modal === 'pause') html = pauseModalHTML();
    else if (state.modal === 'adult-gate') html = adultGateHTML();
    $modal.innerHTML = html;
    document.body.classList.toggle('modal-open', Boolean(html));
    if (html) {
      const target = $modal.querySelector('[data-autofocus]');
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
  }

  // -------------------------------------------------------------------------
  // Événements
  // -------------------------------------------------------------------------

  async function handleAction(action, data, element, event) {
    switch (action) {
      case 'retry-load':
        init();
        break;
      case 'select-profile':
        await selectProfile(Number(data.id));
        break;
      case 'show-create':
        state.showCreate = true;
        state.newAvatar = AVATARS[0];
        render();
        break;
      case 'cancel-create':
        state.showCreate = false;
        state.newAvatar = null;
        render();
        break;
      case 'pick-avatar':
        state.newAvatar = data.avatar;
        document.querySelectorAll('.avatar-option').forEach((btn) => {
          const selected = btn.dataset.avatar === state.newAvatar;
          btn.classList.toggle('is-selected', selected);
          btn.setAttribute('aria-pressed', String(selected));
        });
        break;
      case 'open-settings':
        state.modal = 'settings';
        renderModal();
        break;
      case 'close-modal':
        state.modal = null;
        renderModal();
        break;
      case 'toggle-setting': {
        const key = data.key;
        if (key in DEFAULT_SETTINGS && typeof DEFAULT_SETTINGS[key] === 'boolean') {
          state.settings[key] = !state.settings[key];
          saveSettings();
          applySettings();
          renderModal();
          if (key === 'readAloud' && state.settings[key]) tts.speak('La lecture à voix haute est activée.', { force: true });
          if (key === 'sound' && state.settings[key]) sfx.pop();
        }
        break;
      }
      case 'set-scale':
        if (data.scale in SCALE_LABELS) {
          state.settings.fontScale = data.scale;
          saveSettings();
          applySettings();
          renderModal();
        }
        break;
      case 'test-voice':
        tts.speak('Bonjour ! Voici un exemple de lecture à voix haute.', { force: true });
        break;
      case 'open-collection':
        state.view = 'collection';
        state.modal = null;
        tts.stop();
        render();
        break;
      case 'go-home':
        tts.stop();
        state.session = null;
        state.modal = null;
        state.view = 'home';
        render();
        break;
      case 'open-mission':
        tts.stop();
        openMission(data.id);
        break;
      case 'begin-mission':
        startSession(state.mission && state.mission.id);
        break;
      case 'choose':
        handleChoice(Number(data.index));
        break;
      case 'pad-key':
        handlePadKey(data.key);
        break;
      case 'pad-submit':
        handlePadSubmit();
        break;
      case 'listen': {
        const q = currentQuestion();
        if (q) tts.speak(questionSpeakText(q), { force: true });
        break;
      }
      case 'show-hint':
        if (state.session) {
          state.session.hintOpen = true;
          render();
        }
        break;
      case 'next':
        nextQuestion();
        break;
      case 'replay':
        if (state.mission) startSession(state.mission.id);
        break;
      case 'pause':
        if (state.view === 'game') {
          state.modal = 'pause';
          renderModal();
        }
        break;
      case 'resume':
        state.modal = null;
        renderModal();
        break;
      case 'quit-mission':
        tts.stop();
        state.modal = null;
        state.session = null;
        state.view = 'home';
        render();
        break;
      case 'open-adult':
        state.modal = 'adult-gate';
        state.adultGateError = '';
        renderModal();
        break;
      case 'close-adult':
        state.adultData = null;
        state.view = state.profile ? 'home' : 'profiles';
        if (state.profile) loadProgress().then(() => { if (state.view === 'home') render(); });
        render();
        break;
      case 'adult-refresh':
        refreshAdultData();
        break;
      case 'adult-reset':
        await resetProfileProgress(Number(data.id));
        break;
      case 'adult-delete':
        await deleteProfile(Number(data.id));
        break;
      default:
        break;
    }
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!target) return;
    handleAction(target.dataset.action, target.dataset, target, event);
  });

  document.addEventListener('submit', (event) => {
    const form = event.target instanceof Element ? event.target.closest('form[data-form]') : null;
    if (!form) return;
    event.preventDefault();
    if (form.dataset.form === 'create-profile') submitProfileForm(form);
    else if (form.dataset.form === 'adult-gate') checkAdultGate(form);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !state.modal) return;
    if (state.modal === 'settings' || state.modal === 'adult-gate') {
      state.modal = null;
      renderModal();
    }
  });

  window.addEventListener('beforeunload', () => tts.stop());

  init();
})();
