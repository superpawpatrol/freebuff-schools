// Contenu pédagogique de mathématiques — CE1 (programme du cycle 2, annexe 4).
// Certaines missions utilisent des générateurs pour proposer des questions toujours nouvelles.
(() => {
  const { qcm, randInt, pick, shuffle } = window.CE1;
  const banks = (window.CE1_BANKS = window.CE1_BANKS || {});

  // Question à choix numériques : la bonne réponse et des propositions fausses plausibles.
  function numQ(prompt, answer, wrongs, base = {}) {
    const uniq = [];
    for (const w of wrongs) {
      if (Number.isFinite(w) && w >= 0 && w !== answer && !uniq.includes(w)) uniq.push(w);
    }
    let guard = 0;
    while (uniq.length < 3 && guard < 100) {
      guard += 1;
      const w = answer + pick([1, -1]) * randInt(1, 9);
      if (w >= 0 && w !== answer && !uniq.includes(w)) uniq.push(w);
    }
    return qcm(String(answer), uniq.slice(0, 3).map(String), { ...base, prompt });
  }

  // Question à saisir sur le pavé numérique.
  function padQ(prompt, answer, base = {}) {
    return { ...base, prompt, answer };
  }

  // -------------------------------------------------------------------------
  // math-nombres — Numération : nombres entiers jusqu'à 1000
  // -------------------------------------------------------------------------
  banks['math-nombres'] = {
    staticCount: 2,
    questions: [
      padQ('Écris en chiffres le nombre « six cent trente-cinq ».', 635, {
        hint: 'six cent = 600, trente = 30, cinq = 5.',
        explain: '600 + 30 + 5 = 635.',
      }),
      numQ('Combien y a-t-il de dizaines dans 475 ?', 47, [4, 75, 40, 74], {
        hint: '475 = 47 dizaines + 5 unités.',
        explain: '47 × 10 = 470, et il reste 5 unités. Il y a 47 dizaines dans 475.',
      }),
      qcm('2e', ['3e', '4e', '1er'], {
        prompt: 'Dans une course, Léo est arrivé juste avant le 3e. Quelle est sa place ?',
        hint: 'Juste avant la 3e place, c’est la 2e place.',
        explain: 'Léo est arrivé juste avant le 3e : il est donc 2e.',
      }),
      numQ('Dans une course, combien de coureurs sont arrivés avant le 5e ?', 4, [5, 6, 3], {
        hint: 'Avant le 5e, il y a le 1er, le 2e, le 3e et le 4e.',
        explain: 'Quatre coureurs sont arrivés avant le 5e.',
      }),
    ],
    generate() {
      const type = pick(['place', 'decompose', 'after', 'compare', 'biggest', 'between', 'before']);

      if (type === 'place') {
        const n = randInt(120, 989);
        const digits = String(n).split('');
        const pos = pick(['centaines', 'dizaines', 'unités']);
        const idx = pos === 'centaines' ? 0 : pos === 'dizaines' ? 1 : 2;
        const correct = Number(digits[idx]);
        const wrongs = [Number(digits[(idx + 1) % 3]), Number(digits[(idx + 2) % 3]), randInt(0, 9)];
        return numQ(`Dans le nombre ${n}, quel est le chiffre des ${pos} ?`, correct, wrongs, {
          hint: 'Regarde la position du chiffre : unités, dizaines, centaines.',
          explain: `${digits[0]} centaines, ${digits[1]} dizaines et ${digits[2]} unités : ${n}. Le chiffre des ${pos} est ${digits[idx]}.`,
        });
      }

      if (type === 'decompose') {
        const c = randInt(1, 9);
        const d = randInt(0, 9);
        const u = randInt(0, 9);
        const answer = c * 100 + d * 10 + u;
        const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
        return padQ(`Écris le nombre : ${plural(c, 'centaine')}, ${plural(d, 'dizaine')} et ${plural(u, 'unité')}.`, answer, {
          hint: 'Une centaine vaut 100, une dizaine vaut 10, une unité vaut 1.',
          explain: `${c * 100} + ${d * 10} + ${u} = ${answer}.`,
        });
      }

      if (type === 'after') {
        const n = randInt(10, 89) * 10 + 9;
        return numQ(`Quel nombre vient juste après ${n} ?`, n + 1, [n + 2, n + 10, n], {
          hint: 'Après 9 unités, il y a 10 unités : les unités passent à 0 et les dizaines augmentent de 1.',
          explain: `${n} + 1 = ${n + 1}.`,
        });
      }

      if (type === 'before') {
        const n = pick([100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 210, 340, 560]);
        return numQ(`Quel nombre vient juste avant ${n} ?`, n - 1, [n - 10, n + 1, n - 2], {
          hint: 'Juste avant, c’est le nombre moins 1.',
          explain: `${n} − 1 = ${n - 1}.`,
        });
      }

      if (type === 'compare') {
        const h = randInt(1, 8) * 100;
        let a = h + randInt(10, 99);
        let b = h + randInt(10, 99);
        if (a === b) b += 1;
        const sign = a < b ? '<' : '>';
        return qcm(sign, [a < b ? '>' : '<', '='], {
          prompt: `Quel signe va entre ${a} et ${b} ?`,
          hint: 'Compare d’abord les centaines, puis les dizaines, puis les unités.',
          explain: `${a} ${sign} ${b}.`,
        });
      }

      if (type === 'biggest') {
        const h = randInt(1, 8) * 100;
        const nums = [];
        while (nums.length < 4) {
          const n = h + randInt(1, 99);
          if (!nums.includes(n)) nums.push(n);
        }
        const max = Math.max(...nums);
        return qcm(String(max), nums.filter((n) => n !== max).map(String), {
          prompt: 'Quel est le plus grand nombre ?',
          hint: 'Regarde d’abord le chiffre des centaines.',
          explain: `${max} est le plus grand nombre.`,
        });
      }

      // between
      const base = randInt(100, 880);
      const low = base;
      const high = base + 10;
      const answer = low + randInt(1, 9);
      return numQ(`Quel nombre est compris entre ${low} et ${high} ?`, answer, [low - 1, high + 1, high + 10], {
        hint: `Il doit être plus grand que ${low} et plus petit que ${high}.`,
        explain: `${answer} est compris entre ${low} et ${high}.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-calcul — Calcul mental
  // -------------------------------------------------------------------------
  banks['math-calcul'] = {
    generate() {
      const type = pick([
        'addTens', 'subTens', 'addHundreds', 'subHundreds', 'add9', 'sub9',
        'times10', 'double', 'half', 'missingAdd', 'tableAdd', 'tableMul', 'missingMul',
      ]);

      if (type === 'addTens') {
        const a = randInt(120, 860);
        const k = randInt(2, 8) * 10;
        const ans = a + k;
        return numQ(`Calcule : ${a} + ${k}`, ans, [ans - 10, ans + 10, a + k / 10], {
          hint: `Ajoute ${k / 10} dizaines. Les unités ne changent pas.`,
          explain: `${a} + ${k} = ${ans}.`,
        });
      }

      if (type === 'subTens') {
        const k = randInt(2, 9) * 10;
        const a = randInt(k + 120, 980);
        const ans = a - k;
        return numQ(`Calcule : ${a} − ${k}`, ans, [ans - 10, ans + 10, ans + 100], {
          hint: `Retire ${k / 10} dizaines. Les unités ne changent pas.`,
          explain: `${a} − ${k} = ${ans}.`,
        });
      }

      if (type === 'addHundreds') {
        const a = randInt(110, 800);
        const k = randInt(1, Math.floor((1000 - a) / 100)) * 100;
        const ans = a + k;
        return numQ(`Calcule : ${a} + ${k}`, ans, [ans - 100, ans + 100, ans + 10], {
          hint: `Ajoute ${k / 100} centaine${k > 100 ? 's' : ''}.`,
          explain: `${a} + ${k} = ${ans}.`,
        });
      }

      if (type === 'subHundreds') {
        const a = randInt(300, 980);
        const k = randInt(1, Math.floor((a - 100) / 100)) * 100;
        const ans = a - k;
        return numQ(`Calcule : ${a} − ${k}`, ans, [ans - 100, ans + 100, ans + 10], {
          hint: `Retire ${k / 100} centaine${k > 100 ? 's' : ''}.`,
          explain: `${a} − ${k} = ${ans}.`,
        });
      }

      if (type === 'add9') {
        const a = randInt(25, 900);
        const k = pick([9, 19, 29]);
        const ans = a + k;
        return numQ(`Calcule : ${a} + ${k}`, ans, [ans - 1, ans + 1, ans + 10], {
          hint: `Ajoute ${k + 1}, puis retire 1.`,
          explain: `${a} + ${k + 1} = ${a + k + 1}, puis ${a + k + 1} − 1 = ${ans}.`,
        });
      }

      if (type === 'sub9') {
        const a = randInt(30, 900);
        const ans = a - 9;
        return numQ(`Calcule : ${a} − 9`, ans, [ans - 1, ans + 1, a - 19], {
          hint: 'Retire 10, puis ajoute 1.',
          explain: `${a} − 10 = ${a - 10}, puis ${a - 10} + 1 = ${ans}.`,
        });
      }

      if (type === 'times10') {
        let n = randInt(11, 98);
        if (n % 10 === 0) n += 1;
        const ans = n * 10;
        return numQ(`Calcule : ${n} × 10`, ans, [n + 10, n * 100, ans + 10], {
          hint: 'Multiplier par 10 : chaque chiffre monte d’un rang. Les unités deviennent des dizaines.',
          explain: `${n} × 10 = ${ans}.`,
        });
      }

      if (type === 'double') {
        const n = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 25, 30, 35, 40, 45, 50, 100, 150, 200, 250, 300, 500]);
        const ans = n * 2;
        return numQ(`Calcule le double de ${n}.`, ans, [ans - 2, ans + 2, ans + 10], {
          hint: 'Le double, c’est le nombre ajouté à lui-même.',
          explain: `${n} + ${n} = ${ans}.`,
        });
      }

      if (type === 'half') {
        const n = pick([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 1000]);
        const ans = n / 2;
        return numQ(`Calcule la moitié de ${n}.`, ans, [ans - 1, ans + 2, ans + 10], {
          hint: 'La moitié, c’est partager en deux parts égales.',
          explain: `${ans} + ${ans} = ${n}.`,
        });
      }

      if (type === 'missingAdd') {
        const a = randInt(2, 9);
        const target = randInt(a + 2, 18);
        const ans = target - a;
        return numQ(`Complète : ${a} + … = ${target}`, ans, [ans + 1, ans - 1, target + a], {
          hint: `Cherche combien il manque pour arriver à ${target}. Tu peux compter à partir de ${a}.`,
          explain: `${target} − ${a} = ${ans}. Donc ${a} + ${ans} = ${target}.`,
        });
      }

      if (type === 'tableAdd') {
        const a = randInt(1, 10);
        const b = randInt(1, 10);
        const ans = a + b;
        return numQ(`Calcule : ${a} + ${b}`, ans, [ans - 1, ans + 1, ans + 2], {
          hint: 'Utilise les tables d’addition.',
          explain: `${a} + ${b} = ${ans}.`,
        });
      }

      if (type === 'tableMul') {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        const ans = a * b;
        return numQ(`Calcule : ${a} × ${b}`, ans, [a + b, ans - a, ans + b], {
          hint: `C’est ${a} fois le nombre ${b}. Tu peux ajouter ${b} ${a} fois.`,
          explain: `${a} × ${b} = ${ans}.`,
        });
      }

      // missingMul
      const b = randInt(2, 9);
      const ans = randInt(2, 9);
      const target = b * ans;
      return numQ(`Complète : ${b} × … = ${target}`, ans, [ans + 1, ans - 1, b + ans], {
        hint: `Cherche dans la table de ${b} : ${b} fois combien font ${target} ?`,
        explain: `${b} × ${ans} = ${target}.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-operations — Les quatre opérations : posé, multiplication, parité
  // -------------------------------------------------------------------------
  banks['math-operations'] = {
    staticCount: 2,
    questions: [
      qcm('31', ['24', '46', '58'], {
        prompt: 'Quel nombre est impair ?',
        hint: 'Un nombre pair se termine par 0, 2, 4, 6 ou 8.',
        explain: '31 se termine par 1 : il est impair. Les autres nombres sont pairs.',
      }),
      qcm('32', ['12', '84', '28'], {
        prompt: 'Si 8 × 4 = 32, combien font 4 × 8 ?',
        hint: 'Dans une multiplication, on peut changer l’ordre des nombres.',
        explain: 'La multiplication est commutative : 8 × 4 = 4 × 8 = 32.',
      }),
    ],
    generate() {
      const type = pick(['addCol', 'subCol', 'threeTerms', 'commut', 'pair', 'multMeaning']);

      if (type === 'addCol') {
        const a = randInt(120, 540);
        const b = randInt(110, 999 - a);
        const ans = a + b;
        return padQ(`Pose et calcule : ${a} + ${b}`, ans, {
          visual: { kind: 'column', terms: [a, b], op: '+' },
          hint: 'Additionne d’abord les unités, puis les dizaines, puis les centaines. N’oublie pas les retenues !',
          explain: `${a} + ${b} = ${ans}.`,
        });
      }

      if (type === 'subCol') {
        const b = randInt(25, 280);
        const a = randInt(b + 50, 980);
        const ans = a - b;
        return padQ(`Pose et calcule : ${a} − ${b}`, ans, {
          visual: { kind: 'column', terms: [a, b], op: '−' },
          hint: 'Soustrais les unités, puis les dizaines, puis les centaines.',
          explain: `${a} − ${b} = ${ans}. Vérifie : ${ans} + ${b} = ${a}.`,
        });
      }

      if (type === 'threeTerms') {
        const a = randInt(60, 260);
        const b = randInt(5, 60);
        const c = randInt(100, 999 - a - b);
        const ans = a + b + c;
        return padQ(`Pose et calcule : ${a} + ${b} + ${c}`, ans, {
          visual: { kind: 'column', terms: [a, b, c], op: '+' },
          hint: 'Additionne les nombres l’un après l’autre. Tu peux commencer par les unités.',
          explain: `${a} + ${b} = ${a + b} ; ${a + b} + ${c} = ${ans}.`,
        });
      }

      if (type === 'commut') {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        const ans = a * b;
        return numQ(`Si ${a} × ${b} = ${ans}, combien font ${b} × ${a} ?`, ans, [ans + 1, ans - 1, a + b], {
          hint: 'Dans une multiplication, on peut changer l’ordre des nombres.',
          explain: `La multiplication est commutative : ${a} × ${b} = ${b} × ${a} = ${ans}.`,
        });
      }

      if (type === 'pair') {
        const wantPair = Math.random() < 0.5;
        const correctList = [];
        while (correctList.length < 1) {
          const n = randInt(11, 98);
          if ((n % 2 === 0) === wantPair) correctList.push(n);
        }
        const others = [];
        while (others.length < 3) {
          const n = randInt(11, 98);
          if ((n % 2 === 0) !== wantPair && !others.includes(n) && !correctList.includes(n)) others.push(n);
        }
        const correct = correctList[0];
        const list = shuffle([correct, ...others]);
        return qcm(String(correct), others.map(String), {
          prompt: wantPair ? 'Quel nombre est pair ?' : 'Quel nombre est impair ?',
          hint: 'Un nombre pair se termine par 0, 2, 4, 6 ou 8. Un nombre impair se termine par 1, 3, 5, 7 ou 9.',
          explain: `${correct} est ${wantPair ? 'pair' : 'impair'} : il se termine par ${String(correct).slice(-1)}.`,
        });
      }

      // multMeaning
      const ranges = randInt(3, 6);
      const eleves = randInt(3, 7);
      return qcm(`${ranges} × ${eleves}`, [`${ranges} + ${eleves}`, `${eleves} − ${ranges}`, `${ranges} + ${ranges}`], {
        prompt: `Dans la cour, il y a ${ranges} rangées de ${eleves} élèves. Quelle opération donne le nombre total d’élèves ?`,
        hint: `On répète ${ranges} fois le nombre ${eleves}.`,
        explain: `${ranges} rangées de ${eleves} élèves : ${ranges} × ${eleves} = ${ranges * eleves}.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-problemes — Résolution de problèmes
  // -------------------------------------------------------------------------
  banks['math-problemes'] = {
    staticCount: 2,
    questions: [
      padQ('Dans la bibliothèque, il y a 83 livres. La maîtresse en apporte 18. Les élèves en empruntent 27. Combien de livres reste-t-il ?', 74, {
        hint: 'Fais deux étapes : d’abord les livres ajoutés, puis les livres empruntés.',
        explain: '83 + 18 = 101 ; 101 − 27 = 74. Il reste 74 livres.',
      }),
      qcm('7 €', ['9 €', '33 €', '43 €'], {
        prompt: 'Mme Martin achète une tarte à 17 € et un gâteau à 26 €. Elle donne un billet de 50 €. Combien lui rend-on ?',
        hint: 'Calcule d’abord le prix total, puis la monnaie rendue.',
        explain: '17 + 26 = 43 € ; 50 − 43 = 7 €.',
      }),
      qcm('Non', ['Oui', 'On ne peut pas savoir'], {
        prompt: 'Un album peut contenir 350 photos. Lucie a 287 photos et Léo en a 72. L’album peut-il contenir toutes les photos ?',
        hint: 'Calcule le nombre total de photos, puis compare-le à 350.',
        explain: '287 + 72 = 359. 359 est plus grand que 350 : l’album ne peut pas contenir toutes les photos.',
      }),
      qcm('14,10 €', ['13,10 €', '14,90 €', '4,10 €'], {
        prompt: 'Lucie achète un pain à 1,20 €, un croissant à 90 centimes et un gâteau à 12 €. Combien dépense-t-elle ?',
        hint: 'Ajoute les trois prix. 90 centimes, c’est 0,90 €.',
        explain: '12 € + 1,20 € + 0,90 € = 14,10 €.',
      }),
      qcm('12 boîtes', ['13 boîtes', '11 boîtes', '15 boîtes'], {
        prompt: 'Un fermier a 75 œufs. Il les vend par boîtes de 6 œufs. Combien de boîtes complètes peut-il remplir ?',
        hint: 'Cherche combien de fois 6 tient dans 75. 12 × 6 = 72.',
        explain: '12 × 6 = 72. Avec 75 œufs, il remplit 12 boîtes et il reste 3 œufs.',
      }),
    ],
    generate() {
      const type = pick(['partiesTout', 'transformation', 'comparaison', 'ecart', 'multiplication', 'partage']);

      if (type === 'partiesTout') {
        const total = randInt(120, 480);
        const part1 = randInt(25, total - 25);
        const part2 = total - part1;
        return padQ(`Dans mes deux coffres, j’ai ${total} billes. J’en ai ${part1} dans le coffre vert. Combien y en a-t-il dans le coffre rouge ?`, part2, {
          hint: 'Le tout est partagé en deux parties. Pour trouver l’autre partie, fais une soustraction.',
          explain: `${total} − ${part1} = ${part2}.`,
        });
      }

      if (type === 'transformation') {
        const rest = randInt(80, 380);
        const given = randInt(15, 90);
        const before = rest + given;
        return padQ(`Dans ma boîte, il y avait des images. J’en ai distribué ${given} et il m’en reste ${rest}. Combien y en avait-il au début ?`, before, {
          hint: 'On cherche le nombre du début : ajoute les images distribuées et celles qui restent.',
          explain: `${rest} + ${given} = ${before}.`,
        });
      }

      if (type === 'comparaison') {
        const base = randInt(60, 300);
        const diff = randInt(15, 80);
        const ans = base + diff;
        return padQ(`Léo a ${base} billes. Lucie en a ${diff} de plus que Léo. Combien de billes Lucie a-t-elle ?`, ans, {
          hint: '« De plus » veut dire qu’il faut ajouter.',
          explain: `${base} + ${diff} = ${ans}.`,
        });
      }

      if (type === 'ecart') {
        const filles = randInt(160, 340);
        const garcons = randInt(60, filles - 40);
        const ans = filles - garcons;
        return padQ(`Dans l’école, il y a ${garcons} garçons et ${filles} filles. Combien y a-t-il de filles de plus que de garçons ?`, ans, {
          hint: 'Pour trouver l’écart, fais une soustraction.',
          explain: `${filles} − ${garcons} = ${ans}.`,
        });
      }

      if (type === 'multiplication') {
        const paquets = randInt(3, 9);
        const parPaquet = randInt(3, 9);
        const ans = paquets * parPaquet;
        return padQ(`Paul apporte ${paquets} paquets de ${parPaquet} biscuits. Combien de biscuits y a-t-il en tout ?`, ans, {
          hint: `Tu peux ajouter ${parPaquet} plusieurs fois, ou multiplier.`,
          explain: `${paquets} × ${parPaquet} = ${ans}.`,
        });
      }

      // partage
      const equipes = randInt(3, 9);
      const elems = randInt(3, 9);
      const total = equipes * elems;
      return padQ(`Il y a ${total} élèves. On constitue des équipes de ${equipes} élèves. Combien d’équipes obtient-on ?`, elems, {
        hint: `Cherche combien de fois ${equipes} tient dans ${total}.`,
        explain: `${equipes} × ${elems} = ${total}, donc il y a ${elems} équipes.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-fractions — Fractions d'un tout (dénominateurs 2, 3, 4, 5, 6, 8, 10)
  // -------------------------------------------------------------------------
  banks['math-fractions'] = {
    staticCount: 2,
    questions: [
      qcm('trois cinquièmes', ['trois cinquième', 'cinq tiers', 'trois et cinq'], {
        prompt: 'Comment lit-on la fraction 3/5 ?',
        hint: 'Le nombre du bas se lit avec « ième ».',
        explain: '3/5 se lit « trois cinquièmes ». Le numérateur est 3, le dénominateur est 5.',
      }),
      qcm('1', ['5/10', '1/2', '2/10'], {
        prompt: 'Combien font 2/5 + 3/5 ?',
        hint: 'Cinq cinquièmes, c’est un tout entier.',
        explain: '2/5 + 3/5 = 5/5 = 1.',
      }),
    ],
    generate() {
      const type = pick(['identify', 'denominateur', 'plusGrandSame', 'plusGrandUnit', 'addSame', 'subSame', 'complement']);
      const dens = [2, 3, 4, 5, 6, 8, 10];

      if (type === 'identify') {
        const den = pick(dens);
        const num = randInt(1, den - 1);
        return qcm(`${num}/${den}`, [`${den - num}/${den}`, `${den}/${num}`, `${num}/${den + 1}`], {
          prompt: 'Quelle fraction de la figure est coloriée ?',
          visual: { kind: 'fraction', num, den, shape: pick(['pie', 'bar']) },
          hint: 'Compte toutes les parts : c’est le dénominateur (en bas). Compte les parts coloriées : c’est le numérateur (en haut).',
          explain: `La figure est partagée en ${den} parts égales. ${num} part${num > 1 ? 's sont coloriées' : ' est coloriée'} : ${num}/${den}.`,
        });
      }

      if (type === 'denominateur') {
        const den = pick(dens);
        const num = randInt(1, den - 1);
        return numQ(`Dans la fraction ${num}/${den}, quel est le dénominateur ?`, den, [num, den + 1, num + den], {
          hint: 'Le dénominateur est le nombre du bas.',
          explain: `Dans ${num}/${den}, le dénominateur est ${den} : il indique qu’on partage le tout en ${den} parts égales.`,
        });
      }

      if (type === 'plusGrandSame') {
        const den = pick([3, 4, 5, 6, 8, 10]);
        const a = randInt(1, den - 2);
        const b = randInt(a + 1, den);
        return qcm(`${b}/${den}`, [`${a}/${den}`, 'Elles sont égales'], {
          prompt: `Quelle fraction est la plus grande : ${a}/${den} ou ${b}/${den} ?`,
          visual: { kind: 'fraction', num: b, den, shape: 'bar' },
          hint: 'Les parts ont la même taille. Celle qui en a le plus est la plus grande.',
          explain: `Avec le même dénominateur, on compare les numérateurs : ${b} est plus grand que ${a}, donc ${b}/${den} est plus grand.`,
        });
      }

      if (type === 'plusGrandUnit') {
        const [d1, d2] = shuffle(dens).slice(0, 2).sort((x, y) => x - y);
        return qcm(`1/${d1}`, [`1/${d2}`, 'Elles sont égales'], {
          prompt: `Quelle fraction est la plus grande : 1/${d1} ou 1/${d2} ?`,
          hint: `Imagine un gâteau coupé en ${d1} parts puis en ${d2} parts : quelles parts sont les plus grosses ?`,
          explain: `Plus on partage en parts, plus chaque part est petite : 1/${d1} est plus grand que 1/${d2}.`,
        });
      }

      if (type === 'addSame') {
        const den = pick([4, 5, 6, 8, 10]);
        const a = randInt(1, den - 2);
        const b = randInt(1, den - a - 1);
        return qcm(`${a + b}/${den}`, [`${a + b}/${den * 2}`, `${a + b + 1}/${den}`, `${b}/${den}`], {
          prompt: `Calcule : ${a}/${den} + ${b}/${den}`,
          visual: { kind: 'fraction', num: a + b, den, shape: 'bar' },
          hint: 'Le dénominateur ne change pas : additionne seulement les numérateurs.',
          explain: `On additionne les numérateurs et on garde le même dénominateur : ${a} + ${b} = ${a + b}, donc ${a + b}/${den}.`,
        });
      }

      if (type === 'subSame') {
        const den = pick([4, 5, 6, 8, 10]);
        const a = randInt(2, den - 1);
        const b = randInt(1, a - 1);
        return qcm(`${a - b}/${den}`, [`${a - b}/${den + b}`, `${a - b + 1}/${den}`, `${a + b}/${den}`], {
          prompt: `Calcule : ${a}/${den} − ${b}/${den}`,
          visual: { kind: 'fraction', num: a - b, den, shape: 'bar' },
          hint: 'Le dénominateur ne change pas : soustrais seulement les numérateurs.',
          explain: `On soustrait les numérateurs et on garde le même dénominateur : ${a} − ${b} = ${a - b}, donc ${a - b}/${den}.`,
        });
      }

      // complement
      const den = pick([5, 6, 8, 10]);
      const num = randInt(1, den - 2);
      return qcm(`${den - num}/${den}`, [`${num}/${den}`, `${den + num}/${den}`, `${den - num}/${den - num}`], {
        prompt: `Lucie a colorié ${num}/${den} d’une figure en bleu et le reste en rouge. Quelle fraction de la figure est coloriée en rouge ?`,
        hint: `Le tout s’écrit ${den}/${den}. Enlève la partie bleue pour trouver la partie rouge.`,
        explain: `Le tout, c’est ${den}/${den}. ${den}/${den} − ${num}/${den} = ${den - num}/${den}.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-mesures — Longueurs, masses et monnaie
  // -------------------------------------------------------------------------
  banks['math-mesures'] = {
    questions: [
      qcm('le centimètre (cm)', ['le kilomètre (km)', 'le kilogramme (kg)', 'le litre (L)'], {
        prompt: 'Quelle unité choisir pour mesurer la longueur d’un crayon ?',
        hint: 'Un crayon est petit : il mesure moins de 30 cm.',
        explain: 'Un crayon mesure environ 15 cm : on utilise le centimètre (cm).',
      }),
      qcm('le kilomètre (km)', ['le centimètre (cm)', 'le gramme (g)', 'le mètre (m)'], {
        prompt: 'Quelle unité choisir pour mesurer la distance entre Paris et Lyon ?',
        hint: 'Cette distance est très grande : plusieurs centaines de milliers de mètres.',
        explain: 'Pour une grande distance, on utilise le kilomètre (km) : 1 km = 1 000 m.',
      }),
      qcm('100 cm', ['10 cm', '1 000 cm', '60 cm'], {
        prompt: 'Combien y a-t-il de centimètres dans 1 mètre ?',
        hint: 'Le préfixe « centi » veut dire cent.',
        explain: '1 m = 100 cm.',
      }),
      qcm('1 000 m', ['100 m', '10 m', '500 m'], {
        prompt: 'Combien y a-t-il de mètres dans 1 kilomètre ?',
        hint: 'Le préfixe « kilo » veut dire mille.',
        explain: '1 km = 1 000 m.',
      }),
      qcm('146 cm', ['46 cm', '1 046 cm', '460 cm'], {
        prompt: 'Combien font 1 m + 46 cm ?',
        hint: 'Remplace 1 m par 100 cm, puis ajoute 46 cm.',
        explain: '1 m = 100 cm, donc 1 m + 46 cm = 100 cm + 46 cm = 146 cm.',
      }),
      qcm('1 m', ['90 cm', 'Elles sont égales'], {
        prompt: 'Quelle longueur est la plus grande : 1 m ou 90 cm ?',
        hint: '1 m = 100 cm. Compare 100 cm et 90 cm.',
        explain: '1 m = 100 cm. 100 cm est plus grand que 90 cm : 1 m est plus long.',
      }),
      qcm('1 000 g', ['100 g', '10 g', '500 g'], {
        prompt: 'Combien y a-t-il de grammes dans 1 kilogramme ?',
        hint: 'Un kilogramme, c’est mille grammes.',
        explain: '1 kg = 1 000 g.',
      }),
      qcm('10 g', ['1 kg', '10 kg', '100 kg'], {
        prompt: 'Quelle est la masse d’un sachet de levure ?',
        hint: 'Un sachet de levure est très léger.',
        explain: 'Un sachet de levure pèse environ 10 g.',
      }),
      qcm('2 kg et 100 g', ['1 kg et 300 g', '1 000 g', '1 kg et 100 g'], {
        prompt: 'Quelle masse est la plus lourde : 1 kg et 300 g, 1 000 g, ou 2 kg et 100 g ?',
        hint: '1 000 g = 1 kg. Compare : 1 kg et 300 g, 1 kg, 2 kg et 100 g.',
        explain: '2 kg et 100 g est la masse la plus lourde : 1 000 g = 1 kg, et 2 kg et 100 g est plus lourd que 1 kg et 300 g.',
      }),
      qcm('1 €', ['10 €', '100 €', '50 €'], {
        prompt: '100 centimes, cela fait combien d’euros ?',
        hint: '100 centimes = 1 euro.',
        explain: '100 centimes = 1 €.',
      }),
      qcm('2,05 €', ['2,50 €', '2,5 €', '25 €'], {
        prompt: 'Comment écrit-on « 2 € et 5 centimes » ?',
        hint: 'Il n’y a pas de dizaine de centimes : après la virgule, on écrit 05.',
        explain: '2 € et 5 centimes s’écrit 2,05 €. Attention : 2 € et 50 centimes s’écrit 2,50 €.',
      }),
      qcm('2,50 €', ['2,05 €', '20,50 €', '250 €'], {
        prompt: 'Comment écrit-on « 2 € et 50 centimes » ?',
        hint: '50 centimes, c’est la moitié d’un euro.',
        explain: '2 € et 50 centimes s’écrit 2,50 €.',
      }),
      qcm('80 centimes', ['1,20 €', '20 centimes', '1 €'], {
        prompt: 'Tu paies un pain à 1,20 € avec une pièce de 2 €. Combien te rend-on ?',
        hint: '2 € = 2,00 €. Calcule 2,00 − 1,20.',
        explain: '2,00 € − 1,20 € = 0,80 €, c’est-à-dire 80 centimes.',
      }),
      qcm('3 pièces de 2 €', ['50 pièces de 10 centimes', 'Les deux ont la même valeur'], {
        prompt: 'Qu’est-ce qui vaut le plus : 3 pièces de 2 € ou 50 pièces de 10 centimes ?',
        hint: '3 × 2 € = 6 €. Et 50 × 10 centimes = 500 centimes.',
        explain: '3 pièces de 2 € = 6 €. 50 pièces de 10 centimes = 500 centimes = 5 €. 6 € est plus grand que 5 €.',
      }),
      qcm('60 centimes', ['12 €', '2 €', '5,50 €'], {
        prompt: 'Quel prix est le plus petit : 12 €, 60 centimes, 2 € ou 5,50 € ?',
        hint: '60 centimes, c’est moins qu’un euro.',
        explain: '60 centimes = 0,60 € : c’est moins que 2 €, 5,50 € et 12 €.',
      }),
      qcm('17,00 €', ['1,70 €', '0,17 €', '170 €'], {
        prompt: '17 € s’écrit aussi...',
        hint: 'Il n’y a pas de centimes : on écrit 00 après la virgule.',
        explain: '17 € = 17,00 €.',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // math-temps — L'heure et les durées
  // -------------------------------------------------------------------------
  banks['math-temps'] = {
    staticCount: 3,
    questions: [
      qcm('3 h', ['12 h', '3 h 30', '6 h'], {
        prompt: 'Quelle heure est-il ?',
        visual: { kind: 'clock', h: 3, m: 0 },
        hint: 'La petite aiguille est sur le 3, la grande aiguille est sur le 12.',
        explain: 'La grande aiguille est sur le 12 et la petite sur le 3 : il est 3 h.',
      }),
      qcm('7 h 30', ['6 h 30', '7 h 15', '8 h 30'], {
        prompt: 'Quelle heure est-il ?',
        visual: { kind: 'clock', h: 7, m: 30 },
        hint: 'La grande aiguille est sur le 6 : cela veut dire 30 minutes.',
        explain: 'La grande aiguille est sur le 6 et la petite entre le 7 et le 8 : il est 7 h 30 (sept heures et demie).',
      }),
      qcm('2 h 15', ['2 h 30', '3 h 15', '2 h 45'], {
        prompt: 'Quelle heure est-il ?',
        visual: { kind: 'clock', h: 2, m: 15 },
        hint: 'La grande aiguille est sur le 3 : cela veut dire 15 minutes.',
        explain: 'La grande aiguille est sur le 3 et la petite un peu après le 2 : il est 2 h 15 (deux heures et quart).',
      }),
      qcm('le 12', ['le 4', 'le 6', 'le 3'], {
        prompt: 'Sur un cadran, sur quel nombre se trouve la grande aiguille quand il est 4 h ?',
        hint: 'À 4 h, il n’y a pas de minutes : la grande aiguille montre 0 minute.',
        explain: 'Quand il est 4 h, la grande aiguille est sur le 12.',
      }),
      qcm('15 h', ['13 h', '3 h 15', '18 h'], {
        prompt: 'L’après-midi, 3 heures s’écrit aussi...',
        hint: 'On ajoute 12 aux heures de l’après-midi.',
        explain: '3 h de l’après-midi = 12 + 3 = 15 h.',
      }),
      qcm('2 heures et quart de l’après-midi', ['2 heures du matin', '14 heures et demie', '4 heures et quart'], {
        prompt: '14 h 15, c’est...',
        hint: '14 h, c’est 2 h de l’après-midi. Et 15 minutes, c’est un quart d’heure.',
        explain: '14 h 15, c’est 2 heures et quart de l’après-midi.',
      }),
      qcm('60 minutes', ['30 minutes', '100 minutes', '15 minutes'], {
        prompt: '1 heure = combien de minutes ?',
        hint: 'Quand la grande aiguille fait un tour complet, il s’écoule une heure.',
        explain: '1 heure = 60 minutes.',
      }),
      qcm('30 minutes', ['60 minutes', '15 minutes', '45 minutes'], {
        prompt: 'Une demi-heure = combien de minutes ?',
        hint: 'Une demi-heure, c’est la moitié d’une heure.',
        explain: 'Une demi-heure = 30 minutes.',
      }),
      qcm('15 minutes', ['30 minutes', '45 minutes', '60 minutes'], {
        prompt: 'Un quart d’heure = combien de minutes ?',
        hint: 'Un quart d’heure, c’est l’heure partagée en quatre.',
        explain: 'Un quart d’heure = 15 minutes.',
      }),
      qcm('une demi-heure', ['une heure', 'deux heures', 'un quart d’heure'], {
        prompt: 'Deux quarts d’heure font...',
        hint: 'Un quart d’heure + un quart d’heure = 15 min + 15 min.',
        explain: 'Deux quarts d’heure = 30 minutes = une demi-heure.',
      }),
      qcm('15 minutes', ['30 minutes', '45 minutes', '1 heure'], {
        prompt: 'Combien de temps s’écoule entre 8 h 30 et 8 h 45 ?',
        hint: 'De 30 à 45 minutes, il y a combien de minutes ?',
        explain: 'De 8 h 30 à 8 h 45, il s’écoule 15 minutes.',
      }),
      qcm('30 minutes', ['15 minutes', '45 minutes', '1 heure'], {
        prompt: 'Combien de temps s’écoule entre 15 h 45 et 16 h 15 ?',
        hint: 'De 15 h 45 à 16 h, il y a 15 minutes. Puis encore 15 minutes jusqu’à 16 h 15.',
        explain: '15 h 45 → 16 h : 15 minutes. 16 h → 16 h 15 : 15 minutes. En tout : 30 minutes.',
      }),
      qcm('45 minutes', ['30 minutes', '15 minutes', '1 heure'], {
        prompt: 'Mamie taille ses rosiers pendant un quart d’heure, puis elle bêche pendant une demi-heure. Combien de temps reste-t-elle au jardin ?',
        hint: 'Un quart d’heure = 15 minutes. Une demi-heure = 30 minutes.',
        explain: '15 minutes + 30 minutes = 45 minutes.',
      }),
      qcm('130 minutes', ['2 heures', 'Les deux durées sont égales'], {
        prompt: 'Quelle durée est la plus longue : 2 heures ou 130 minutes ?',
        hint: '2 heures = 2 × 60 minutes = 120 minutes.',
        explain: '2 heures = 120 minutes. 130 minutes est plus long que 120 minutes.',
      }),
      qcm('12 h', ['10 h', '14 h', '24 h'], {
        prompt: 'Midi, c’est quelle heure ?',
        hint: 'Midi, c’est le milieu de la journée.',
        explain: 'Midi, c’est 12 h.',
      }),
    ],
    generate() {
      const h = randInt(1, 11);
      const m = pick([0, 15, 30]);
      const label = (hh, mm) => (mm === 0 ? `${hh} h` : `${hh} h ${mm}`);
      const correct = label(h, m);
      const same = [0, 15, 30].map((mm) => label(h, mm)).filter((text) => text !== correct);
      const wrongs = [...same, label((h % 12) + 1, m)];
      const minutePos = m === 0 ? 12 : m === 30 ? 6 : 3;
      return qcm(correct, wrongs, {
        prompt: 'Quelle heure est-il ?',
        visual: { kind: 'clock', h, m },
        hint: `La petite aiguille indique les heures. La grande indique les minutes : 12 → 0 minute, 3 → 15 minutes, 6 → 30 minutes.`,
        explain: `La petite aiguille est sur le ${h} et la grande est sur le ${minutePos} : il est ${correct}.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-geo — Solides, figures planes et repérage dans l'espace
  // -------------------------------------------------------------------------
  banks['math-geo'] = {
    questions: [
      qcm('un carré', ['un rectangle', 'un triangle', 'un disque'], {
        prompt: 'Comment s’appelle cette figure ?',
        visual: { kind: 'shape', shape: 'carre' },
        hint: 'Elle a 4 côtés de même longueur et 4 angles droits.',
        explain: 'Cette figure a 4 côtés de même longueur et 4 angles droits : c’est un carré.',
      }),
      qcm('un triangle', ['un carré', 'un rectangle', 'un disque'], {
        prompt: 'Comment s’appelle cette figure ?',
        visual: { kind: 'shape', shape: 'triangle' },
        hint: 'Compte ses côtés.',
        explain: 'Cette figure a 3 côtés : c’est un triangle.',
      }),
      qcm('un rectangle', ['un carré', 'un triangle', 'un disque'], {
        prompt: 'Comment s’appelle cette figure ?',
        visual: { kind: 'shape', shape: 'rectangle' },
        hint: 'Elle a 4 angles droits, mais ses côtés ne sont pas tous de la même longueur.',
        explain: 'Cette figure a 4 angles droits et des côtés opposés de même longueur : c’est un rectangle.',
      }),
      qcm('un disque', ['un carré', 'un triangle', 'un rectangle'], {
        prompt: 'Comment s’appelle cette figure ronde ?',
        visual: { kind: 'shape', shape: 'disque' },
        hint: 'Une figure ronde et pleine s’appelle un disque.',
        explain: 'Cette figure ronde et pleine est un disque. Le tour s’appelle le cercle.',
      }),
      qcm('4 côtés', ['3 côtés', '5 côtés', '6 côtés'], {
        prompt: 'Un carré a combien de côtés ?',
        hint: 'Un carré a autant de côtés que de sommets.',
        explain: 'Un carré a 4 côtés et 4 sommets.',
      }),
      qcm('un triangle', ['un carré', 'un rectangle', 'un disque'], {
        prompt: 'Quelle figure a 3 côtés ?',
        hint: '« Tri » veut dire trois.',
        explain: 'Un triangle a 3 côtés.',
      }),
      qcm('un carré', ['un rectangle', 'un triangle', 'un disque'], {
        prompt: 'Quelle figure a 4 côtés de même longueur et 4 angles droits ?',
        hint: 'Le rectangle a 4 angles droits, mais ses côtés ne sont pas tous égaux.',
        explain: 'Un carré a 4 côtés de même longueur et 4 angles droits.',
      }),
      qcm('6 faces', ['4 faces', '8 faces', '12 faces'], {
        prompt: 'Un cube a combien de faces ?',
        hint: 'Pense à un dé : il a 6 faces.',
        explain: 'Un cube a 6 faces carrées.',
      }),
      qcm('le cube', ['la boule', 'le cylindre', 'le cône'], {
        prompt: 'Quel solide a toutes ses faces carrées ?',
        hint: 'Pense à un dé à jouer.',
        explain: 'Le cube a 6 faces carrées.',
      }),
      qcm('un cylindre', ['un cube', 'une boule', 'un cône'], {
        prompt: 'Quel solide a la forme d’une boîte de conserve ?',
        hint: 'Elle a deux faces rondes et peut rouler couchée.',
        explain: 'Une boîte de conserve a la forme d’un cylindre.',
      }),
      qcm('une boule', ['un cylindre', 'un cube', 'une pyramide'], {
        prompt: 'Quel solide a la forme d’une balle de tennis ?',
        hint: 'Elle est toute ronde et peut rouler dans tous les sens.',
        explain: 'Une balle de tennis a la forme d’une boule.',
      }),
      qcm('un pavé', ['un cône', 'une boule', 'un cylindre'], {
        prompt: 'Quel solide a la forme d’une boîte à chaussures ?',
        hint: 'Ses faces sont des rectangles.',
        explain: 'Une boîte à chaussures a la forme d’un pavé.',
      }),
      qcm('un cube', ['un pavé', 'un cylindre', 'un cône'], {
        prompt: 'Quel solide a la forme d’un dé à jouer ?',
        hint: 'Toutes ses faces sont des carrés.',
        explain: 'Un dé à jouer a la forme d’un cube.',
      }),
      qcm('le cône', ['le cube', 'le pavé', 'la boule'], {
        prompt: 'Quel solide a une pointe et une face ronde ?',
        hint: 'Pense à un cornet de glace.',
        explain: 'Le cône a une pointe et une face ronde : sa base.',
      }),
      qcm('Tom', ['Léa', 'Personne', 'La maîtresse'], {
        prompt: 'Dans la file, Léa est devant Tom. Qui est derrière Léa ?',
        hint: 'Si Léa est devant Tom, alors Tom est derrière Léa.',
        explain: 'Tom est derrière Léa.',
      }),
      qcm('en dessous de la chaise', ['au-dessus de la chaise', 'devant la chaise', 'à gauche de la chaise'], {
        prompt: 'La balle est sous la chaise. Elle est...',
        hint: '« Sous » veut dire la même chose que « en dessous ».',
        explain: '« Sous la chaise » veut dire « en dessous de la chaise ».',
      }),
      qcm('à gauche de la porte', ['à droite de la porte', 'au-dessus de la porte', 'sous la porte'], {
        prompt: 'Sur un plan, la porte est à droite de la fenêtre. La fenêtre est donc...',
        hint: 'Si la porte est à droite, la fenêtre est de l’autre côté.',
        explain: 'Si la porte est à droite de la fenêtre, alors la fenêtre est à gauche de la porte.',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // math-donnees — Tableaux et diagrammes en barres
  // -------------------------------------------------------------------------
  const TRANSPORT_TABLE = {
    cols: ['', 'Filles', 'Garçons', 'Total'],
    rows: [
      ['À pied', '77', '65', '142'],
      ['En vélo', '29', '18', '47'],
      ['En voiture', '24', '24', '48'],
      ['En bus', '18', '27', '45'],
      ['Total', '148', '134', '282'],
    ],
  };

  banks['math-donnees'] = {
    staticCount: 3,
    questions: [
      qcm('29', ['18', '47', '24'], {
        prompt: 'Combien de filles viennent à l’école en vélo ?',
        visual: { kind: 'table', ...TRANSPORT_TABLE },
        hint: 'Cherche la ligne « En vélo », puis la colonne « Filles ».',
        explain: 'Dans la ligne « En vélo » et la colonne « Filles », on lit 29.',
      }),
      qcm('27', ['18', '45', '24'], {
        prompt: 'Combien de garçons viennent à l’école en bus ?',
        visual: { kind: 'table', ...TRANSPORT_TABLE },
        hint: 'Cherche la ligne « En bus », puis la colonne « Garçons ».',
        explain: 'Dans la ligne « En bus » et la colonne « Garçons », on lit 27.',
      }),
      qcm('142', ['77', '65', '282'], {
        prompt: 'Combien d’élèves viennent à l’école à pied en tout ?',
        visual: { kind: 'table', ...TRANSPORT_TABLE },
        hint: 'Regarde la ligne « À pied » et la colonne « Total ».',
        explain: 'Dans la ligne « À pied », la colonne « Total » indique 142 élèves.',
      }),
      qcm('à pied', ['en vélo', 'en voiture', 'en bus'], {
        prompt: 'Quel moyen de transport est le plus utilisé ?',
        visual: { kind: 'table', ...TRANSPORT_TABLE },
        hint: 'Compare la colonne « Total » de chaque moyen de transport.',
        explain: 'C’est « à pied » : 142 élèves, le plus grand nombre de la colonne « Total ».',
      }),
      qcm('148', ['134', '282', '142'], {
        prompt: 'Combien de filles y a-t-il en tout dans l’école ?',
        visual: { kind: 'table', ...TRANSPORT_TABLE },
        hint: 'Regarde la ligne « Total » et la colonne « Filles ».',
        explain: 'Dans la ligne « Total » et la colonne « Filles », on lit 148.',
      }),
      qcm('48', ['24', '18', '47'], {
        prompt: 'Combien d’élèves viennent à l’école en voiture en tout ?',
        visual: { kind: 'table', ...TRANSPORT_TABLE },
        hint: 'Regarde la ligne « En voiture » et la colonne « Total ».',
        explain: 'Dans la ligne « En voiture », la colonne « Total » indique 48 élèves.',
      }),
    ],
    generate() {
      const short = ['Pomme', 'Fraise', 'Banane', 'Kiwi'];
      const long = ['la pomme', 'la fraise', 'la banane', 'le kiwi'];
      let values;
      let guard = 0;
      do {
        guard += 1;
        values = [randInt(2, 9), randInt(2, 9), randInt(2, 9), randInt(2, 9)];
      } while (guard < 50 && (Math.max(...values) - Math.min(...values) < 2 || new Set(values).size < 3));

      const maxVal = Math.max(...values);
      const minVal = Math.min(...values);
      const maxIdx = values.indexOf(maxVal);
      const minIdx = values.indexOf(minVal);
      const visual = { kind: 'barchart', labels: short, values };
      const type = pick(['read', 'max', 'diff', 'total']);

      if (type === 'read') {
        const idx = randInt(0, 3);
        return numQ(`Combien d’élèves préfèrent ${long[idx]} ?`, values[idx], [values[(idx + 1) % 4], values[(idx + 2) % 4], values[idx] + 1], {
          visual,
          hint: 'Lis la hauteur de la barre sur l’axe de gauche.',
          explain: `La barre de ${short[idx]} monte jusqu’à ${values[idx]} : ${values[idx]} élèves.`,
        });
      }

      if (type === 'max') {
        return qcm(long[maxIdx], long.filter((_, i) => i !== maxIdx), {
          prompt: 'Quel fruit est le préféré des élèves ?',
          visual,
          hint: 'Regarde la barre la plus haute.',
          explain: `La barre la plus haute est celle de ${short[maxIdx]} : ${maxVal} élèves.`,
        });
      }

      if (type === 'diff') {
        const diff = maxVal - minVal;
        return numQ(`Combien d’élèves de plus préfèrent ${long[maxIdx]} que ${long[minIdx]} ?`, diff, [diff + 1, diff - 1, maxVal], {
          visual,
          hint: 'Soustrais le nombre d’élèves de la plus petite barre au nombre d’élèves de la plus grande.',
          explain: `${maxVal} − ${minVal} = ${diff}. Il y a ${diff} élèves de plus qui préfèrent ${long[maxIdx]}.`,
        });
      }

      const total = values.reduce((sum, v) => sum + v, 0);
      return numQ('Combien d’élèves ont répondu à l’enquête en tout ?', total, [total + 1, total - 2, maxVal], {
        visual,
        hint: 'Additionne les nombres lus sur toutes les barres.',
        explain: `${values.join(' + ')} = ${total} élèves.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-tables — Calcul mental : tables d'addition de +1 à +10
  // -------------------------------------------------------------------------
  banks['math-tables'] = {
    generate() {
      const type = pick(['table', 'missing', 'story', 'largest']);

      if (type === 'table') {
        const table = randInt(1, 10);
        const b = randInt(1, 10);
        const ans = table + b;
        return numQ(`Calcule : ${table} + ${b}`, ans, [ans - 1, ans + 1, ans + 2], {
          hint: `C’est la table de +${table}. Tu peux compter ${b} pas à partir de ${table}, ou l’inverse.`,
          explain: `${table} + ${b} = ${ans}.`,
        });
      }

      if (type === 'missing') {
        const table = randInt(2, 9);
        const b = randInt(1, 10);
        const total = table + b;
        return numQ(`Complète : ${table} + … = ${total}`, b, [b + 1, b - 1, table], {
          hint: `Cherche dans la table de +${table} : ${table} + combien font ${total} ?`,
          explain: `${total} − ${table} = ${b}. Donc ${table} + ${b} = ${total}.`,
        });
      }

      if (type === 'story') {
        const a = randInt(1, 10);
        const b = randInt(1, 10);
        const ans = a + b;
        return numQ(`Lina a ${a} billes. Elle en gagne ${b} de plus. Combien de billes a-t-elle maintenant ?`, ans, [ans - 1, ans + 1, ans + 2], {
          hint: `Ajoute les ${b} billes gagnées aux ${a} billes du départ.`,
          explain: `${a} + ${b} = ${ans}. Lina a ${ans} billes.`,
        });
      }

      // largest : quatre additions de tables différentes, résultats distincts
      const additions = [];
      let guard = 0;
      while (additions.length < 4 && guard < 300) {
        guard += 1;
        const a = randInt(1, 10);
        const b = randInt(1, 10);
        const sum = a + b;
        if (!additions.some((it) => it.sum === sum)) additions.push({ sum, text: `${a} + ${b}` });
      }
      additions.sort((x, y) => y.sum - x.sum);
      const best = additions[0];
      const others = additions.slice(1);
      return qcm(best.text, others.map((it) => it.text), {
        prompt: 'Quelle addition donne le plus grand résultat ?',
        hint: 'Calcule chaque addition dans ta tête, puis compare les résultats.',
        explain: `${best.text} = ${best.sum}. C’est le plus grand résultat ; les autres font ${others.map((it) => it.sum).join(', ')}.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-doubles — Calcul mental : les doubles et les moitiés
  // -------------------------------------------------------------------------
  banks['math-doubles'] = {
    staticCount: 2,
    questions: [
      numQ('Quel est le double de 25 ?', 50, [30, 45, 55], {
        hint: 'Le double de 25, c’est 25 + 25.',
        explain: '25 + 25 = 50. Le double de 25 est 50.',
      }),
      numQ('Quelle est la moitié de 48 ?', 24, [20, 28, 42], {
        hint: 'Partage 48 en deux parts égales.',
        explain: '24 + 24 = 48. La moitié de 48 est 24.',
      }),
    ],
    generate() {
      const type = pick(['double', 'half', 'doubleStory', 'halfStory', 'missingDouble', 'missingHalf']);
      const doubles = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25, 30, 35, 40, 45, 50, 60, 75, 100];
      const halves = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 46, 48, 50, 60, 70, 80, 90, 100, 120, 150, 200];

      if (type === 'double') {
        const n = pick(doubles);
        const ans = n * 2;
        return numQ(`Calcule le double de ${n}.`, ans, [ans - 2, ans + 2, n + 10], {
          hint: 'Le double d’un nombre, c’est ce nombre ajouté à lui-même.',
          explain: `${n} + ${n} = ${ans}. Le double de ${n} est ${ans}.`,
        });
      }

      if (type === 'half') {
        const n = pick(halves);
        const ans = n / 2;
        return numQ(`Calcule la moitié de ${n}.`, ans, [ans - 1, ans + 1, ans + 10], {
          hint: 'La moitié d’un nombre, c’est ce nombre partagé en deux parts égales.',
          explain: `${ans} + ${ans} = ${n}. La moitié de ${n} est ${ans}.`,
        });
      }

      if (type === 'doubleStory') {
        const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 25, 30]);
        const ans = n * 2;
        return numQ(`Lina a ${n} billes. Léo en a le double. Combien de billes Léo a-t-il ?`, ans, [n + 2, ans - 2, ans + 2], {
          hint: `« Le double », c’est deux fois plus : ${n} + ${n}.`,
          explain: `${n} + ${n} = ${ans}. Léo a ${ans} billes.`,
        });
      }

      if (type === 'halfStory') {
        const n = pick([8, 10, 12, 14, 16, 18, 20, 24, 26, 28, 30, 34, 36, 40, 50, 60, 80, 100]);
        const ans = n / 2;
        return numQ(`Maman partage ${n} bonbons en deux parts égales. Combien de bonbons y a-t-il dans chaque part ?`, ans, [ans - 1, ans + 1, ans + 2], {
          hint: 'Partager en deux parts égales, c’est chercher la moitié.',
          explain: `${ans} + ${ans} = ${n}. Dans chaque part, il y a ${ans} bonbons.`,
        });
      }

      if (type === 'missingDouble') {
        const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 25, 30]);
        const target = n * 2;
        return numQ(`Le double de … est ${target}. Quel est ce nombre ?`, n, [n + 1, n - 1, target], {
          hint: `Cherche le nombre qui, ajouté à lui-même, donne ${target}.`,
          explain: `${n} + ${n} = ${target}. Ce nombre est ${n}.`,
        });
      }

      // missingHalf
      const n = pick([6, 8, 10, 12, 14, 16, 18, 20, 24, 30, 40, 50, 60, 80, 100]);
      const half = n / 2;
      return numQ(`La moitié de … est ${half}. Quel est ce nombre ?`, n, [n + 2, n - 2, half], {
        hint: `Ce nombre est deux fois plus grand que ${half} : ${half} + ${half}.`,
        explain: `${half} + ${half} = ${n}. Ce nombre est ${n}.`,
      });
    },
  };

  // -------------------------------------------------------------------------
  // math-complements — Calcul mental : compléments à 10 et à 100
  // -------------------------------------------------------------------------
  banks['math-complements'] = {
    staticCount: 2,
    questions: [
      numQ('Complète : 6 + … = 10', 4, [3, 5, 6], {
        hint: 'Cherche combien il manque à 6 pour arriver à 10.',
        explain: '10 − 6 = 4. Donc 6 + 4 = 10.',
      }),
      numQ('Complète : 30 + … = 100', 70, [60, 80, 30], {
        hint: 'Ajoute des dizaines : 40, 50, 60, 70...',
        explain: '30 + 70 = 100.',
      }),
    ],
    generate() {
      const type = pick(['c10', 'c100tens', 'c100five', 'firstTerm', 'story10', 'story100', 'link100']);

      if (type === 'c10') {
        const a = randInt(1, 9);
        const ans = 10 - a;
        return numQ(`Complète : ${a} + … = 10`, ans, [ans + 1, ans - 1, a], {
          hint: `Cherche combien il manque à ${a} pour arriver à 10. Tu peux compter à partir de ${a}.`,
          explain: `10 − ${a} = ${ans}. Donc ${a} + ${ans} = 10.`,
        });
      }

      if (type === 'c100tens') {
        const a = randInt(1, 9) * 10;
        const ans = 100 - a;
        return numQ(`Complète : ${a} + … = 100`, ans, [ans + 10, ans - 10, a], {
          hint: `Ajoute des dizaines jusqu’à 100. ${a}, c’est ${a / 10} dizaines ; 100, c’est 10 dizaines.`,
          explain: `${a} + ${ans} = 100.`,
        });
      }

      if (type === 'c100five') {
        const a = pick([15, 25, 35, 45, 55, 65, 75, 85]);
        const ans = 100 - a;
        return numQ(`Complète : ${a} + … = 100`, ans, [ans + 10, ans - 10, a], {
          hint: 'Complète d’abord les unités pour arriver au nombre de dizaines suivant, puis les dizaines jusqu’à 100.',
          explain: `${a} + ${ans} = 100.`,
        });
      }

      if (type === 'firstTerm') {
        const b = pick([20, 30, 40, 50, 60, 70, 80, 15, 25, 35, 45, 55, 65, 75, 85]);
        const ans = 100 - b;
        return numQ(`Complète : … + ${b} = 100`, ans, [ans + 10, ans - 10, b], {
          hint: `Cherche ce qui manque à ${b} pour arriver à 100.`,
          explain: `100 − ${b} = ${ans}. Donc ${ans} + ${b} = 100.`,
        });
      }

      if (type === 'story10') {
        const a = randInt(1, 9);
        const ans = 10 - a;
        return numQ(`Lina a ${a} billes. Combien lui en manque-t-il pour en avoir 10 ?`, ans, [ans + 1, ans - 1, a], {
          hint: `Cherche ce qui manque à ${a} pour arriver à 10.`,
          explain: `10 − ${a} = ${ans}. Il lui manque ${ans} billes.`,
        });
      }

      if (type === 'story100') {
        const a = randInt(1, 9) * 10;
        const ans = 100 - a;
        return numQ(`Lina a ${a} €. Combien lui manque-t-il pour avoir 100 € ?`, ans, [ans + 10, ans - 10, a], {
          hint: `Cherche ce qui manque à ${a} pour arriver à 100.`,
          explain: `100 − ${a} = ${ans}. Il lui manque ${ans} €.`,
        });
      }

      // link100 : utiliser une addition jusqu'à 10 pour compléter jusqu'à 100
      const a = randInt(1, 9);
      const b = 10 - a;
      return numQ(`${a} + ${b} = 10. Que font ${a * 10} + ${b * 10} ?`, 100, [10, 110, 1000], {
        hint: `${a * 10}, ce sont ${a} dizaines, et ${b * 10}, ${b} dizaines. ${a} dizaines + ${b} dizaines = 10 dizaines.`,
        explain: `${a * 10} + ${b * 10} = 100 : comme ${a} + ${b} = 10, on obtient 10 dizaines, c’est-à-dire 100.`,
      });
    },
  };
})();
