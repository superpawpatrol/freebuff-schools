// Petits utilitaires partagés par le contenu et l'application.
window.CE1 = (() => {
  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function sample(list, count) {
    return shuffle(list).slice(0, Math.max(0, count));
  }

  // Construit une question à choix multiples : la bonne réponse est placée au hasard,
  // `answer` contient l'index de la bonne réponse.
  function qcm(correct, wrongs, base = {}) {
    const key = (value) => JSON.stringify(value);
    const options = [];
    for (const option of [correct, ...wrongs]) {
      if (!options.some((o) => key(o) === key(option))) options.push(option);
    }
    const mixed = shuffle(options);
    return {
      ...base,
      choices: mixed,
      answer: mixed.findIndex((o) => key(o) === key(correct)),
    };
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  return { shuffle, randInt, pick, sample, qcm, escapeHtml };
})();
