// Contenu pédagogique de français — CE1 (programme du cycle 2, annexe 3).
// Chaque banque de questions est associée à une mission de content/catalog.json.
(() => {
  const { qcm } = window.CE1;
  const banks = (window.CE1_BANKS = window.CE1_BANKS || {});

  // -------------------------------------------------------------------------
  // fr-sons — Lecture : décodage, syllabes, correspondances graphophonémiques
  // -------------------------------------------------------------------------
  banks['fr-sons'] = {
    questions: [
      qcm('2 syllabes', ['3 syllabes', '4 syllabes', '1 syllabe'], {
        prompt: 'Combien de syllabes entends-tu dans le mot « chapeau » ?',
        hint: 'Frappe dans tes mains pour chaque syllabe : cha - peau.',
        explain: 'On entend 2 syllabes : cha - peau.',
      }),
      qcm('gâteau', ['vélo', 'soleil', 'maison'], {
        prompt: 'Lis ce mot. Quel mot rime avec lui ?',
        visual: { kind: 'word', parts: ['ba', 'teau'] },
        hint: 'Deux mots qui riment se terminent par le même son.',
        explain: '« bateau » et « gâteau » se terminent par le son [o] : ils riment.',
      }),
      qcm('girafe', ['garçon', 'gomme', 'gâteau'], {
        prompt: 'Quel mot commence par le même son que « jardin » ?',
        hint: 'Dis les mots à voix haute : jar-din, gi-rafe.',
        explain: 'On entend le son [j] au début de « jardin » et de « girafe ». Devant i, la lettre g se prononce [j].',
      }),
      qcm({ emoji: '🎩', text: 'un chapeau' }, [
        { emoji: '🏰', text: 'un château' }, { emoji: '👟', text: 'une chaussure' }, { emoji: '🍫', text: 'du chocolat' },
      ], {
        prompt: 'Quelle image correspond au mot « chapeau » ?',
        hint: 'Regarde bien les syllabes : cha - peau.',
        explain: 'Un chapeau est ce qu’on met sur la tête. Attention, « château » s’écrit presque pareil !',
      }),
      qcm('t', ['l', 'a', 'i'], {
        prompt: 'Dans le mot « lait », quelle lettre ne s’entend pas à la fin ?',
        hint: 'Écoute le mot : lai... On n’entend pas le t.',
        explain: 'La lettre t est muette à la fin de « lait ».',
      }),
      qcm('3 syllabes', ['2 syllabes', '4 syllabes', '5 syllabes'], {
        prompt: 'Combien de syllabes entends-tu dans le mot « éléphant » ?',
        hint: 'Frappe dans tes mains : é / lé / phant.',
        explain: 'é - lé - phant : on entend 3 syllabes.',
      }),
      qcm('pont', ['pomme', 'poule', 'papa'], {
        prompt: 'Quel mot contient le son [on] ?',
        hint: 'Dis chaque mot et écoute si tu entends « on ».',
        explain: 'Dans « pont », on entend le son [on].',
      }),
      qcm('le son [s]', ['le son [k]', 'le son [ch]', 'le son [g]'], {
        prompt: 'Dans le mot « garçon », quel son fait la lettre « ç » ?',
        hint: 'Dis le mot à voix haute : gar-çon.',
        explain: 'La cédille donne le son [s] devant a, o, u : garçon.',
      }),
      qcm('ma + man', ['mam + an', 'man + man', 'ma + ma'], {
        prompt: 'Quelles syllabes forment le mot « maman » ?',
        hint: 'Découpe le mot en frappant dans tes mains.',
        explain: 'ma - man : on entend 2 syllabes.',
      }),
      qcm('1 syllabe', ['2 syllabes', '3 syllabes'], {
        prompt: 'Lis ce mot. Combien de syllabes entends-tu ?',
        visual: { kind: 'word', parts: ['montre'] },
        hint: 'Dis le mot en une seule fois : montre.',
        explain: 'Le mot « montre » se prononce d’un seul souffle : 1 syllabe.',
      }),
      qcm('vélo', ['lapin', 'soleil', 'pomme'], {
        prompt: 'Quel mot se termine par le son [o] ?',
        hint: 'Dis chaque mot et écoute la fin.',
        explain: 'On entend le son [o] à la fin de « vélo ».',
      }),
      qcm('4 syllabes', ['2 syllabes', '3 syllabes', '5 syllabes'], {
        prompt: 'Combien de syllabes entends-tu dans le mot « ordinateur » ?',
        hint: 'Découpe : or / di / na / teur.',
        explain: 'or - di - na - teur : 4 syllabes.',
      }),
      qcm('Non, elle est muette', ['Oui, on l’entend', 'Oui, elle fait le son [e]'], {
        prompt: 'Dans la phrase « il chante », entend-on la lettre « e » à la fin ?',
        hint: 'Écoute : il chant... On n’entend pas le e.',
        explain: 'À la fin de « chante », le e ne s’entend pas : il est muet.',
      }),
      qcm('saison', ['jardin', 'château', 'lumière'], {
        prompt: 'Quel mot rime avec « maison » ?',
        hint: 'Cherche le mot qui se termine par le même son.',
        explain: '« maison » et « saison » se terminent par le son [on].',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-mots — Vocabulaire : relations entre les mots, sens propre et figuré
  // -------------------------------------------------------------------------
  banks['fr-mots'] = {
    questions: [
      qcm('content', ['triste', 'fatigué', 'lent'], {
        prompt: 'Quel mot veut dire la même chose que « joyeux » ?',
        hint: 'Un synonyme veut dire la même chose.',
        explain: '« joyeux » et « content » veulent dire la même chose : ce sont des synonymes.',
      }),
      qcm('lent', ['vite', 'pressé', 'fort'], {
        prompt: 'Quel est le contraire de « rapide » ?',
        hint: 'Le contraire veut dire l’inverse.',
        explain: 'Le contraire de « rapide », c’est « lent ».',
      }),
      qcm('invisible', ['invisable', 'dévisible', 'malvisible'], {
        prompt: 'Quel est le contraire de « visible » ?',
        hint: 'On ajoute le préfixe in- devant « visible ».',
        explain: 'in- + visible = invisible. Le préfixe in- veut dire « le contraire ».',
      }),
      qcm('carotte', ['pomme', 'poire', 'fraise'], {
        prompt: 'Trouve l’intrus.',
        hint: 'Trois mots sont de la même famille de choses.',
        explain: 'La carotte est un légume. La pomme, la poire et la fraise sont des fruits.',
      }),
      qcm('chaise', ['chat', 'chien', 'cheval'], {
        prompt: 'Trouve l’intrus.',
        hint: 'Trois mots désignent des animaux.',
        explain: 'La chaise est un objet. Les autres mots désignent des animaux.',
      }),
      qcm('avoir très peur', ['être triste', 'être en colère', 'aimer le bleu'], {
        prompt: 'Que veut dire l’expression « avoir une peur bleue » ?',
        hint: 'C’est une expression : elle ne veut pas dire qu’on est bleu !',
        explain: '« Avoir une peur bleue » est une expression : cela veut dire avoir très peur.',
      }),
      qcm('habitation', ['jardin', 'cheminée', 'village'], {
        prompt: 'Quel mot est un synonyme de « maison » ?',
        hint: 'Cherche le mot qui veut dire « un endroit où l’on habite ».',
        explain: '« habitation » veut dire la même chose que « maison ».',
      }),
      qcm('chanter', ['chandelle', 'champ', 'chapeau'], {
        prompt: 'Quel mot est de la même famille que « chant » ?',
        hint: 'Les mots d’une même famille ont une partie commune et parlent de la même chose.',
        explain: '« chant » et « chanter » parlent de la même chose : ils sont de la même famille.',
      }),
      qcm('Il a très peur', ['Il est malade', 'Il aime la nature', 'Il est en colère'], {
        prompt: 'Que veut dire « Il est vert de peur » ?',
        hint: 'C’est une expression.',
        explain: '« Être vert de peur » est une expression : cela veut dire avoir très peur.',
      }),
      qcm('descendre', ['démonter', 'remonter', 'sauter'], {
        prompt: 'Quel est le contraire de « monter » ?',
        hint: 'Attention, « démonter » ne veut pas dire aller vers le bas !',
        explain: 'Le contraire de « monter », c’est « descendre ». « Démonter » veut dire défaire ce qui est monté.',
      }),
      qcm('camarade', ['un pote', 'un gars', 'un type'], {
        prompt: 'Quel mot est plus soutenu que « copain » ?',
        hint: 'Un mot soutenu est un mot plus poli, utilisé à l’écrit ou avec des adultes.',
        explain: '« Camarade » est un mot plus soutenu que « copain ».',
      }),
      qcm('le contraire', ['encore une fois', 'très grand', 'avant'], {
        prompt: 'Dans le mot « déranger », que veut dire le préfixe « dé- » ?',
        hint: 'dé- + ranger : que fait-on quand on dérange ?',
        explain: 'dé- + ranger = déranger : on défait l’ordre, on fait le contraire de ranger.',
      }),
      qcm('bicyclette', ['voiture', 'trottinette', 'moto'], {
        prompt: 'Quel mot est un synonyme de « vélo » ?',
        hint: 'Ce mot commence par « bi ».',
        explain: '« vélo » et « bicyclette » veulent dire la même chose.',
      }),
      qcm('très remplie d’arbres', ['très petite', 'sans aucun arbre', 'remplie de fleurs'], {
        prompt: 'Dans « une forêt dense », que veut dire « dense » ?',
        hint: 'Si une forêt est dense, on voit difficilement à travers.',
        explain: 'Une forêt dense est une forêt très remplie d’arbres : on voit difficilement à travers.',
      }),
      qcm('le véhicule', ['le moteur', 'la route', 'le garage'], {
        prompt: 'Quel mot peut remplacer « la voiture » et « le vélo » ?',
        hint: 'Les deux servent à se déplacer.',
        explain: 'Un véhicule est un moyen de transport : la voiture et le vélo sont des véhicules.',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-phrase — Grammaire : phrase simple, classes de mots, types de phrases
  // -------------------------------------------------------------------------
  banks['fr-phrase'] = {
    questions: [
      qcm('?', ['.', '!', ','], {
        prompt: 'Quel signe termine une phrase qui pose une question ?',
        hint: 'Pense à une question que tu poses à un adulte.',
        explain: 'Une phrase interrogative se termine par un point d’interrogation : ?',
      }),
      qcm('Où est le chat ?', ['Le chat dort.', 'Dors, le chat !', 'Le chat dort !'], {
        prompt: 'Quelle phrase est une question ?',
        hint: 'Cherche la phrase qui se termine par ?',
        explain: '« Où est le chat ? » pose une question : c’est une phrase interrogative.',
      }),
      qcm('Range ton cartable !', ['Tu ranges ton cartable.', 'Range ton cartable ?', 'Mon cartable est rangé.'], {
        prompt: 'Quelle phrase donne un ordre ?',
        hint: 'Une phrase qui donne un ordre se termine souvent par !',
        explain: '« Range ton cartable ! » donne un ordre : c’est une phrase impérative.',
      }),
      qcm('dort', ['chat', 'petit', 'Le'], {
        prompt: 'Dans la phrase « Le petit chat dort. », quel mot est le verbe ?',
        hint: 'Le verbe dit ce que fait le chat.',
        explain: '« dort » est le verbe : il dit ce que fait le chat.',
      }),
      qcm('Le petit chat', ['dort', 'petit chat', 'Le'], {
        prompt: 'Dans la phrase « Le petit chat dort. », quel est le groupe sujet ?',
        hint: 'Demande-toi : « Qui est-ce qui dort ? »',
        explain: '« Le petit chat » est le groupe sujet : c’est lui qui dort.',
      }),
      qcm('une', ['jolie', 'fleur', 'pousse'], {
        prompt: 'Dans « une jolie fleur pousse », quel mot est un déterminant ?',
        hint: 'Le déterminant se place devant le nom.',
        explain: '« une » est un déterminant : il se place devant le nom « fleur ».',
      }),
      qcm('jolie', ['une', 'fleur', 'pousse'], {
        prompt: 'Dans « une jolie fleur pousse », quel mot est un adjectif ?',
        hint: 'L’adjectif dit comment est la fleur.',
        explain: '« jolie » est un adjectif : il dit comment est la fleur.',
      }),
      qcm('chien', ['Le', 'court', 'vite'], {
        prompt: 'Dans « Le chien court vite. », quel mot est un nom commun ?',
        hint: 'Le nom commun désigne un animal, une personne, un objet ou un lieu.',
        explain: '« chien » est un nom commun : il désigne un animal.',
      }),
      qcm('Il aboie.', ['Elle aboie.', 'Ils aboient.', 'Le aboie.'], {
        prompt: 'Comment remplacer « Le chien » par un pronom ? « Le chien aboie. »',
        hint: '« Le chien » est masculin singulier. Quel pronom lui ressemble ?',
        explain: '« Le chien » est remplacé par « Il » : « Il aboie. »',
      }),
      qcm('Je n’aime pas le chocolat.', ['J’aime le chocolat.', 'J’aime beaucoup le chocolat.', 'Aimes-tu le chocolat ?'], {
        prompt: 'Quelle phrase est à la forme négative ?',
        hint: 'La forme négative utilise les mots « ne... pas ».',
        explain: '« Je n’aime pas le chocolat. » est à la forme négative : on y trouve « ne... pas ».',
      }),
      qcm('Léa', ['joue', 'cour', 'la'], {
        prompt: 'Dans « Léa joue dans la cour. », quel mot est un nom propre ?',
        hint: 'Un nom propre commence par une majuscule et désigne une personne ou un lieu en particulier.',
        explain: '« Léa » est un nom propre : il commence par une majuscule et désigne une personne en particulier.',
      }),
      qcm('!', ['.', '?', ','], {
        prompt: 'Quel signe faut-il mettre à la fin de « Viens ici__ » ?',
        hint: 'Cette phrase donne un ordre.',
        explain: 'On met un point d’exclamation pour un ordre ou une exclamation : « Viens ici ! »',
      }),
      qcm('4 mots', ['3 mots', '5 mots', '6 mots'], {
        prompt: 'Combien de mots y a-t-il dans la phrase « Le chat dort bien. » ?',
        hint: 'Compte chaque mot séparé par un espace.',
        explain: 'Il y a 4 mots : Le / chat / dort / bien.',
      }),
      qcm('Le lapin mange une carotte.', ['le lapin mange une carotte.', 'Le lapin mange une carotte', 'Le lapin Mange une carotte.'], {
        prompt: 'Quelle phrase est correctement écrite ?',
        hint: 'Une phrase commence par une majuscule et se termine par un point.',
        explain: 'On écrit une majuscule au début et un point à la fin : « Le lapin mange une carotte. »',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-accords — Orthographe grammaticale : accords, sujet-verbe, conjugaison
  // -------------------------------------------------------------------------
  banks['fr-accords'] = {
    questions: [
      qcm('jouent', ['joue', 'joues', 'jouer'], {
        prompt: 'Complète : « Les chats ___ dans le jardin. »',
        hint: 'Le sujet « les chats » est au pluriel.',
        explain: 'Le sujet « les chats » est au pluriel : le verbe s’écrit « jouent ».',
      }),
      qcm('fleur', ['fleurs', 'fleure', 'fleurir'], {
        prompt: 'Complète : « Une petite ___ rose. »',
        hint: '« Une » et « petite » sont au singulier.',
        explain: 'Avec « une petite », le nom est féminin singulier : « fleur ».',
      }),
      qcm('est', ['es', 'et', 'sont'], {
        prompt: 'Complète avec le verbe être : « Le garçon ___ content. »',
        hint: '« Le garçon » peut être remplacé par « il ».',
        explain: 'Avec « il », le verbe être s’écrit « est » : « Le garçon est content. »',
      }),
      qcm('sont', ['est', 'es', 'son'], {
        prompt: 'Complète avec le verbe être : « Les filles ___ contentes. »',
        hint: 'Le sujet « les filles » est au pluriel.',
        explain: 'Avec un sujet pluriel, être s’écrit « sont » : « Les filles sont contentes. »',
      }),
      qcm('ai', ['ais', 'est', 'as'], {
        prompt: 'Complète avec le verbe avoir : « J’___ un vélo rouge. »',
        hint: 'Avec « je », le verbe avoir au présent s’écrit avec « ai ».',
        explain: 'Avec « je », avoir au présent s’écrit « ai » : « J’ai un vélo rouge. »',
      }),
      qcm('allez', ['allons', 'allé', 'aller'], {
        prompt: 'Complète : « Vous ___ à l’école. » (verbe aller au présent)',
        hint: 'Avec « vous », les verbes du premier groupe se terminent par -ez.',
        explain: 'Avec « vous », aller au présent s’écrit « allez ».',
      }),
      qcm('chanterons', ['chantons', 'chantions', 'chanter'], {
        prompt: 'Complète : « Demain, nous ___ une chanson. » (verbe chanter au futur)',
        hint: '« Demain » indique le futur.',
        explain: 'Au futur, avec « nous » : « chanterons ».',
      }),
      qcm('jouait', ['joue', 'jouera', 'jouer'], {
        prompt: 'Complète : « Hier, il ___ dans la cour. » (verbe jouer à l’imparfait)',
        hint: '« Hier » indique le passé : à l’imparfait, la terminaison est -ait.',
        explain: 'À l’imparfait, avec « il » : « jouait ».',
      }),
      qcm('manger', ['mange', 'mangions', 'mangé'], {
        prompt: 'Quel est l’infinitif du verbe « mangeons » ?',
        hint: 'L’infinitif est le nom du verbe, comme dans « il veut... ».',
        explain: 'Le radical est « mang- » et la terminaison est -er : l’infinitif est « manger ».',
      }),
      qcm('pli-', ['-er', 'plier', 'plions'], {
        prompt: 'Quel est le radical du verbe « plier » ?',
        hint: 'Le radical est la partie du verbe qui ne change pas quand on le conjugue.',
        explain: 'Dans « plier », le radical est « pli- » et la terminaison est -er.',
      }),
      qcm('volent', ['vole', 'voles', 'voler'], {
        prompt: 'Complète : « Les oiseaux ___ dans le ciel. » (verbe voler au présent)',
        hint: 'Le sujet « les oiseaux » est au pluriel.',
        explain: 'Avec un sujet pluriel, voler au présent s’écrit « volent ».',
      }),
      qcm('grande', ['grand', 'grands', 'grandes'], {
        prompt: 'Complète : « Une ___ maison. »',
        hint: '« Maison » est un nom féminin singulier.',
        explain: '« maison » est féminin singulier : l’adjectif s’écrit « grande ».',
      }),
      qcm('jolis', ['joli', 'jolie', 'jolies'], {
        prompt: 'Complète : « Des ___ vélos. »',
        hint: '« Des » et « vélos » sont au pluriel masculin.',
        explain: '« vélos » est masculin pluriel : l’adjectif s’écrit « jolis ».',
      }),
      qcm('préparons', ['prépare', 'préparez', 'préparent'], {
        prompt: 'Complète : « Nous ___ le dîner. » (verbe préparer au présent)',
        hint: 'Avec « nous », le verbe se termine par -ons.',
        explain: 'Avec « nous », préparer au présent s’écrit « préparons ».',
      }),
      qcm('manges', ['mange', 'mangez', 'mangent'], {
        prompt: 'Complète : « Tu ___ une pomme. » (verbe manger au présent)',
        hint: 'Avec « tu », les verbes du premier groupe se terminent par -s.',
        explain: 'Avec « tu », manger au présent s’écrit « manges ».',
      }),
      qcm('le passé composé', ['le présent', 'le futur', 'l’imparfait'], {
        prompt: 'Dans « Elles ont chanté », à quel temps est le verbe ?',
        hint: 'Le verbe est formé de deux mots : « ont » et « chanté ».',
        explain: '« ont chanté » est au passé composé : auxiliaire avoir au présent + participe passé.',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-ortho — Orthographe lexicale : lettres muettes, accents, graphèmes
  // -------------------------------------------------------------------------
  banks['fr-ortho'] = {
    questions: [
      qcm('chapeau', ['chapo', 'chappeau', 'chapeaud'], {
        prompt: 'Quel mot est bien orthographié ?',
        hint: 'Le son [o] à la fin s’écrit « eau ».',
        explain: 'On écrit « chapeau » : c-h-a-p-e-a-u.',
      }),
      qcm('gâteau', ['gateau', 'gâteu', 'gatto'], {
        prompt: 'Quel mot est bien orthographié ?',
        hint: 'Il faut un accent sur le a et « eau » à la fin.',
        explain: 'On écrit « gâteau » : g-â-t-e-a-u.',
      }),
      qcm('pluie', ['plui', 'pluis', 'plut'], {
        prompt: 'Complète : « la ___ » (l’eau qui tombe du ciel)',
        hint: 'Le mot finit par le son [i], écrit avec « ie ».',
        explain: 'On écrit « la pluie » : p-l-u-i-e.',
      }),
      qcm('t', ['l', 'a', 'i'], {
        prompt: 'Dans le mot « lait », quelle lettre est muette à la fin ?',
        hint: 'Écoute : lai...',
        explain: 'Le t est muet à la fin de « lait ».',
      }),
      qcm('p', ['l', 'o', 'u'], {
        prompt: 'Dans le mot « loup », quelle lettre est muette à la fin ?',
        hint: 'Écoute : lou...',
        explain: 'Le p est muet à la fin de « loup ».',
      }),
      qcm('m', ['n'], {
        prompt: 'Complète : « une o___brelle » (avec m ou n)',
        hint: 'Devant m, b ou p, on écrit « m ».',
        explain: 'Devant b, on écrit m : o-m-b-r-e-l-l-e.',
      }),
      qcm('m', ['n'], {
        prompt: 'Complète : « le prin___temps » (avec m ou n)',
        hint: 'Quelle lettre vient juste après ?',
        explain: 'Devant p, on écrit m : p-r-i-n-t-e-m-p-s.',
      }),
      qcm('on', ['om', 'an', 'en'], {
        prompt: 'Dans « la maison », quelles lettres écrivent le son [on] ?',
        hint: 'Écoute : mai-son.',
        explain: 'Dans « maison », le son [on] s’écrit « on ».',
      }),
      qcm('ain', ['in', 'ein', 'un'], {
        prompt: 'Dans « le pain », quelles lettres écrivent le son [in] ?',
        hint: 'Écoute : p-ain.',
        explain: 'Dans « pain », le son [in] s’écrit « ain ».',
      }),
      qcm('ç', ['c', 's', 'z'], {
        prompt: 'Dans « ça », quelle lettre fait le son [s] ?',
        hint: 'Devant a, la lettre c prend une cédille pour faire [s].',
        explain: 'C’est la lettre ç qui fait le son [s] dans « ça ».',
      }),
      qcm('jardin', ['gare', 'gomme', 'guitare'], {
        prompt: 'Dans « girafe », la lettre « g » se prononce comme dans...',
        hint: 'Devant i, e ou y, la lettre g fait le son [j].',
        explain: 'Devant i, le g se prononce [j] comme dans « jardin ». On dit gi-rafe.',
      }),
      qcm('blanche', ['bleu', 'boucle', 'ballon'], {
        prompt: 'Quel mot de la même famille aide à écrire « blanc » ?',
        hint: 'Dans ce mot, on entend le son [ch].',
        explain: 'Dans « blanche », on entend [ch] : on sait que « blanc » se termine par « c ».',
      }),
      qcm('ss', ['s', 'c', 'z'], {
        prompt: 'Complète : « un poi___on » (un animal qui nage)',
        hint: 'Pour faire le son [s] entre deux voyelles, on écrit souvent deux s.',
        explain: '« poisson » prend deux s. « poison » (un produit dangereux) n’en prend qu’un !',
      }),
      qcm('beaucoup', ['beaucou', 'beaupcou', 'beucoup'], {
        prompt: 'Quel mot est bien orthographié ?',
        hint: 'Ce mot ne prend jamais de s à la fin.',
        explain: 'On écrit « beaucoup » : b-e-a-u-c-o-u-p. C’est un mot invariable.',
      }),
      qcm('cerise', ['cerrise', 'cerize', 'cereise'], {
        prompt: 'Comment s’écrit le petit fruit rouge ?',
        hint: 'Il n’y a qu’un seul r et pas d’accent.',
        explain: 'On écrit « cerise » : c-e-r-i-s-e.',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-lire — Lecture : compréhension, inférences, types de textes
  // -------------------------------------------------------------------------
  banks['fr-lire'] = {
    questions: [
      qcm('content', ['triste', 'en colère', 'effrayé'], {
        passage: 'Léo ouvre la boîte. Il sourit : à l’intérieur, un petit chiot noir remue la queue. Léo le serre fort contre lui.',
        prompt: 'Comment se sent Léo ?',
        hint: 'Regarde ce que Léo fait : il sourit et serre le chiot contre lui.',
        explain: 'Léo sourit : il est content de retrouver le chiot.',
      }),
      qcm('parce qu’il va peut-être pleuvoir', ['parce qu’il fait très chaud', 'parce qu’elle va à la piscine', 'parce qu’elle a faim'], {
        passage: 'Mia prend son parapluie et ses bottes avant de sortir. Dehors, le ciel est tout gris.',
        prompt: 'Pourquoi Mia prend-elle un parapluie ?',
        hint: 'Le ciel est tout gris. Que peut-il se passer ?',
        explain: 'Le ciel est gris : Mia pense qu’il va pleuvoir. Le texte ne le dit pas directement, c’est une inférence.',
      }),
      qcm('Mélanger', ['Chauffer le lait', 'Verser dans une tasse', 'Boire le chocolat'], {
        passage: 'Pour faire un bon chocolat chaud : 1. Fais chauffer le lait. 2. Ajoute le chocolat en poudre. 3. Mélange bien. 4. Verse dans une tasse.',
        prompt: 'Que faut-il faire juste après avoir ajouté le chocolat ?',
        hint: 'Relis l’étape numéro 3.',
        explain: 'Étape 3 : « Mélange bien ».',
      }),
      qcm('Il se roule en boule', ['Il chante', 'Il court très vite', 'Il creuse un trou'], {
        passage: 'Le hérisson sort la nuit pour chercher de la nourriture. Quand il a peur, il se roule en boule. Ses piquants le protègent des renards.',
        prompt: 'Que fait le hérisson quand il a peur ?',
        hint: 'Relis la deuxième phrase du texte.',
        explain: 'Le texte dit : « Quand il a peur, il se roule en boule. »',
      }),
      qcm('De l’inquiétude', ['De la colère', 'De l’ennui', 'De la joie'], {
        passage: 'Ce matin, Lina ne trouve plus son doudou. Elle cherche partout, son cœur bat vite. Puis elle le voit sous le lit. Elle rit de soulagement.',
        prompt: 'Qu’éprouve Lina quand elle ne trouve pas son doudou ?',
        hint: 'Son cœur bat vite : comment se sent-elle ?',
        explain: 'Lina a peur de ne plus trouver son doudou : elle est inquiète. Puis elle rit de soulagement.',
      }),
      qcm('« Le roi et l’enfant »', ['« La cuisine du roi »', '« Un château magique »', '« Le match de football »'], {
        passage: 'Il était une fois un roi qui voulait toujours avoir raison. Un jour, un enfant lui dit non. Le roi réfléchit... et lui donna raison.',
        prompt: 'Quel titre convient le mieux à ce texte ?',
        hint: 'Un titre dit de qui ou de quoi parle l’histoire.',
        explain: 'L’histoire parle d’un roi et d’un enfant : « Le roi et l’enfant » est le meilleur titre.',
      }),
      qcm('Le ballon', ['Tom', 'La rue', 'Zoé'], {
        passage: 'Dans la cour, Tom et Zoé jouent au ballon. Soudain, il roule dans la rue. Zoé court vite pour le rattraper.',
        prompt: 'Que désigne le mot « il » ?',
        hint: 'Remplace « il » par ce qui peut rouler dans la rue.',
        explain: '« il » remplace « le ballon » : c’est le ballon qui roule dans la rue.',
      }),
      qcm('De feuilles d’eucalyptus', ['De poissons', 'De bananes', 'De fromage'], {
        passage: 'Le koala vit en Australie. Il passe presque toute sa journée à dormir dans les arbres. Il se nourrit de feuilles d’eucalyptus.',
        prompt: 'De quoi se nourrit le koala ?',
        hint: 'Relis la dernière phrase.',
        explain: 'Le texte dit : « Il se nourrit de feuilles d’eucalyptus. »',
      }),
      qcm('Il rejoue', ['Il passe son tour', 'Il recule de 6 cases', 'Il gagne la partie'], {
        passage: 'Règle du jeu : chaque joueur lance le dé. S’il fait 6, il rejoue. Le premier arrivé sur la case 20 gagne.',
        prompt: 'Que fait un joueur s’il fait 6 ?',
        hint: 'Relis la deuxième phrase de la règle.',
        explain: 'La règle dit : « S’il fait 6, il rejoue. »',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-ecoute — Oral : écouter pour comprendre (texte affiché + lu à voix haute)
  // -------------------------------------------------------------------------
  banks['fr-ecoute'] = {
    questions: [
      qcm('Un soleil', ['Un chat', 'Un arbre', 'Une étoile'], {
        passage: 'Prends une feuille. Dessine un soleil en haut à droite. Puis écris ton prénom en bas.',
        prompt: 'Que faut-il dessiner ?',
        hint: 'Écoute la première consigne.',
        explain: 'La consigne dit : « Dessine un soleil en haut à droite. »',
      }),
      qcm('En bas', ['En haut', 'À droite', 'Au milieu'], {
        passage: 'Prends une feuille. Dessine un soleil en haut à droite. Puis écris ton prénom en bas.',
        prompt: 'Où faut-il écrire son prénom ?',
        hint: 'Écoute la dernière phrase de la consigne.',
        explain: 'La consigne dit : « Puis écris ton prénom en bas. »',
      }),
      qcm('Une pomme', ['Un gâteau', 'Un sandwich', 'Une poire'], {
        passage: 'Ce matin, Nino a préparé son sac. Il a pris son cahier, sa trousse et une pomme. Puis il est parti à l’école à vélo.',
        prompt: 'Qu’a pris Nino à manger ?',
        hint: 'Dans son sac, il y a un cahier, une trousse et un aliment.',
        explain: 'Nino a pris son cahier, sa trousse et une pomme. La pomme est le seul aliment.',
      }),
      qcm('Je reste immobile', ['Je danse plus vite', 'Je chante', 'Je sors du jeu'], {
        passage: 'Pour jouer au jeu des statues : 1. Mets la musique. 2. Danse. 3. Quand la musique s’arrête, reste immobile.',
        prompt: 'Que fais-tu quand la musique s’arrête ?',
        hint: 'Écoute l’étape 3.',
        explain: 'Étape 3 : quand la musique s’arrête, on reste immobile.',
      }),
      qcm('À la piscine', ['À l’école', 'Au parc', 'À la bibliothèque'], {
        passage: 'Hier, à la piscine, Inès a mis ses lunettes et son bonnet. Elle a plongé et a nagé jusqu’au grand bassin.',
        prompt: 'Où est allée Inès ?',
        hint: 'Écoute le début de l’histoire.',
        explain: 'L’histoire commence par : « Hier, à la piscine... »',
      }),
      qcm('Le jeudi', ['Le lundi', 'Le mardi', 'Le samedi'], {
        passage: 'Le lundi, je vais à la bibliothèque. Le mardi, je fais du sport. Le jeudi, je vais à la piscine.',
        prompt: 'Quel jour va-t-on à la piscine ?',
        hint: 'Écoute le dernier jour cité.',
        explain: 'Le texte dit : « Le jeudi, je vais à la piscine. »',
      }),
      qcm('On plie la feuille en deux', ['On rabat les coins', 'On découpe la feuille', 'On colorie l’avion'], {
        passage: 'Pour faire un avion en papier : plie la feuille en deux, puis rabats les coins.',
        prompt: 'Que fait-on en premier ?',
        hint: 'Le mot « puis » indique l’étape suivante.',
        explain: 'La première étape est de plier la feuille en deux. Ensuite, on rabat les coins.',
      }),
      qcm('Il s’est couché', ['Il a mangé', 'Il s’est lavé les dents', 'Il s’est levé'], {
        passage: 'D’abord, il a mangé. Ensuite, il s’est lavé les dents. Enfin, il s’est couché.',
        prompt: 'Qu’a-t-il fait en dernier ?',
        hint: 'Le mot « enfin » indique la dernière action.',
        explain: '« Enfin » introduit la dernière action : il s’est couché.',
      }),
      qcm('Bleu', ['Rouge', 'Vert', 'Noir'], {
        passage: 'La maîtresse dit : « Ouvrez votre cahier, prenez un crayon bleu, et coloriez la case. »',
        prompt: 'De quelle couleur est le crayon ?',
        hint: 'Écoute bien la couleur demandée.',
        explain: 'La consigne dit : « prenez un crayon bleu ».',
      }),
      qcm('Triste', ['Content', 'En colère', 'Fatigué'], {
        passage: 'Tom a perdu son ballon dans la rivière. Il regarde l’eau et pleure.',
        prompt: 'Comment se sent Tom ?',
        hint: 'Pourquoi Tom pleure-t-il ?',
        explain: 'Tom pleure : il est triste d’avoir perdu son ballon.',
      }),
      qcm('Parce qu’il pleut', ['Parce qu’il neige', 'Parce que c’est dimanche', 'Parce que la maîtresse est malade'], {
        passage: 'La sortie est reportée à jeudi car il pleut.',
        prompt: 'Pourquoi la sortie est-elle reportée ?',
        hint: 'Le mot « car » donne la raison.',
        explain: 'Le mot « car » donne la raison : il pleut.',
      }),
      qcm('Un roman, une bande dessinée et un documentaire', ['Trois romans', 'Un album et deux bandes dessinées', 'Un dictionnaire et deux contes'], {
        passage: 'Ce matin, Sami a pris trois livres à la bibliothèque. Il a choisi un roman, une bande dessinée et un documentaire sur les dinosaures.',
        prompt: 'Quels livres Sami a-t-il pris ?',
        hint: 'Écoute les trois types de livres.',
        explain: 'Sami a choisi un roman, une bande dessinée et un documentaire sur les dinosaures.',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-sujet-verbe — Grammaire : repérer le groupe sujet et le verbe
  // -------------------------------------------------------------------------
  banks['fr-sujet-verbe'] = {
    questions: [
      qcm('boit', ['chat', 'lait', 'Le'], {
        prompt: 'Dans « Le chat boit du lait. », quel mot est le verbe ?',
        hint: 'Le verbe dit ce que fait le chat.',
        explain: '« boit » est le verbe : il dit ce que fait le chat.',
      }),
      qcm('Le chat', ['boit', 'du lait', 'lait'], {
        prompt: 'Dans « Le chat boit du lait. », quel est le sujet ?',
        hint: 'Pose la question : « Qui est-ce qui boit du lait ? »',
        explain: '« Le chat » est le sujet : c’est lui qui boit du lait.',
      }),
      qcm('jouent', ['enfants', 'cour', 'dans'], {
        prompt: 'Dans « Les enfants jouent dans la cour. », quel mot est le verbe ?',
        hint: 'Le verbe dit ce que font les enfants.',
        explain: '« jouent » est le verbe : il dit ce que font les enfants.',
      }),
      qcm('Les enfants', ['jouent', 'dans la cour', 'cour'], {
        prompt: 'Dans « Les enfants jouent dans la cour. », quel est le sujet ?',
        hint: 'Pose la question : « Qui est-ce qui joue dans la cour ? »',
        explain: '« Les enfants » est le sujet : ce sont eux qui jouent dans la cour.',
      }),
      qcm('Qui est-ce qui court vite ?', ['Où court le chien ?', 'Que fait le chien ?', 'Quand court le chien ?'], {
        prompt: 'Pour trouver le sujet de « Le chien court vite. », quelle question poses-tu ?',
        hint: 'On demande « Qui est-ce qui... ? » pour trouver le sujet.',
        explain: 'On pose la question « Qui est-ce qui court vite ? ». La réponse est « Le chien » : c’est le sujet.',
      }),
      qcm('Ma sœur', ['prépare', 'un gâteau', 'gâteau'], {
        prompt: 'Dans « Ma sœur prépare un gâteau. », quel est le sujet ?',
        hint: 'Pose la question : « Qui est-ce qui prépare un gâteau ? »',
        explain: '« Ma sœur » est le sujet : c’est elle qui prépare un gâteau.',
      }),
      qcm('prépare', ['sœur', 'gâteau', 'un'], {
        prompt: 'Dans « Ma sœur prépare un gâteau. », quel mot est le verbe ?',
        hint: 'Le verbe dit ce que fait ma sœur.',
        explain: '« prépare » est le verbe : il dit ce que fait ma sœur.',
      }),
      qcm('Le soleil', ['brille', 'Le', 'soleil'], {
        prompt: 'Dans « Le soleil brille. », quel est le groupe sujet ?',
        hint: 'Pose la question : « Qui est-ce qui brille ? »',
        explain: '« Le soleil » est le groupe sujet : c’est lui qui brille.',
      }),
      qcm('Les oiseaux', ['chantent', 'dans les arbres', 'arbres'], {
        prompt: 'Dans « Les oiseaux chantent dans les arbres. », quel est le sujet ?',
        hint: 'Pose la question : « Qui est-ce qui chante dans les arbres ? »',
        explain: '« Les oiseaux » est le sujet : ce sont eux qui chantent dans les arbres.',
      }),
      qcm('dort', ['bébé', 'Le', 'il'], {
        prompt: 'Dans « Le bébé dort. », quel mot est le verbe ?',
        hint: 'Le verbe dit ce que fait le bébé.',
        explain: '« dort » est le verbe : il dit ce que fait le bébé.',
      }),
      qcm('mes parents', ['Demain', 'partiront', 'en vacances'], {
        prompt: 'Dans « Demain, mes parents partiront en vacances. », quel est le sujet ?',
        hint: 'Pose la question : « Qui est-ce qui partira en vacances ? »',
        explain: '« mes parents » est le sujet. « Demain » indique le temps, pas la personne qui fait l’action.',
      }),
      qcm('Elle', ['mange', 'une pomme', 'pomme'], {
        prompt: 'Dans « Elle mange une pomme. », quel est le sujet ?',
        hint: 'Le sujet peut être un pronom, comme « il », « elle », « nous »...',
        explain: '« Elle » est le sujet : c’est un pronom personnel sujet.',
      }),
      qcm('La petite fille', ['dessine', 'petite', 'fille'], {
        prompt: 'Dans « La petite fille dessine. », quel est le groupe sujet ?',
        hint: 'Pose la question : « Qui est-ce qui dessine ? »',
        explain: '« La petite fille » est le groupe sujet : c’est toute cette expression qui dit qui dessine.',
      }),
      qcm('Mon frère et moi', ['jouons', 'aux cartes', 'cartes'], {
        prompt: 'Dans « Mon frère et moi jouons aux cartes. », quel est le sujet ?',
        hint: 'Pose la question : « Qui est-ce qui joue aux cartes ? »',
        explain: '« Mon frère et moi » est le sujet : il y a deux personnes, le sujet est au pluriel.',
      }),
      qcm('Qui est-ce qui pousse vite ?', ['Où poussent les fleurs ?', 'Que font les fleurs ?', 'Comment poussent les fleurs ?'], {
        prompt: 'Pour trouver le sujet de « Les fleurs poussent vite. », quelle question poses-tu ?',
        hint: 'On demande « Qui est-ce qui... ? » pour trouver le sujet.',
        explain: 'On pose la question « Qui est-ce qui pousse vite ? ». La réponse est « Les fleurs » : c’est le sujet.',
      }),
      qcm('Le sujet', ['Le verbe', 'Le déterminant', 'L’adjectif'], {
        prompt: 'Dans une phrase, quel mot ou groupe de mots dit qui fait l’action ?',
        hint: 'C’est celui dont on parle, celui qui fait ce que dit le verbe.',
        explain: 'Le sujet dit qui fait l’action (ou de qui on parle). Le verbe dit ce qu’il fait.',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-pronoms — Grammaire : les pronoms personnels sujets
  // -------------------------------------------------------------------------
  banks['fr-pronoms'] = {
    questions: [
      qcm('Il', ['Elle', 'Ils', 'Elles'], {
        prompt: 'Remplace le sujet par un pronom : « Le chien aboie. » → « ___ aboie. »',
        hint: '« Le chien » est masculin singulier.',
        explain: '« Le chien » est masculin singulier : on le remplace par « il » → « Il aboie. »',
      }),
      qcm('Elle', ['Il', 'Ils', 'Elles'], {
        prompt: 'Remplace le sujet par un pronom : « Léa chante. » → « ___ chante. »',
        hint: '« Léa » est une fille : le sujet est féminin singulier.',
        explain: '« Léa » est féminin singulier : on le remplace par « elle » → « Elle chante. »',
      }),
      qcm('Ils', ['Il', 'Elle', 'Elles'], {
        prompt: 'Remplace le sujet par un pronom : « Les enfants rient. » → « ___ rient. »',
        hint: '« Les enfants » est masculin pluriel (même s’il y a des filles et des garçons).',
        explain: '« Les enfants » est masculin pluriel : on le remplace par « ils » → « Ils rient. »',
      }),
      qcm('Elles', ['Il', 'Elle', 'Ils'], {
        prompt: 'Remplace le sujet par un pronom : « Les filles dansent. » → « ___ dansent. »',
        hint: '« Les filles » est féminin pluriel.',
        explain: '« Les filles » est féminin pluriel : on les remplace par « elles » → « Elles dansent. »',
      }),
      qcm('Nous', ['Vous', 'Ils', 'Je'], {
        prompt: 'Remplace le sujet par un pronom : « Papa et moi préparons un gâteau. » → « ___ préparons un gâteau. »',
        hint: 'Il y a la personne qui parle (moi) et quelqu’un d’autre avec elle.',
        explain: 'Quand je parle de moi et d’une autre personne, j’utilise « nous » → « Nous préparons un gâteau. »',
      }),
      qcm('Vous', ['Nous', 'Ils', 'Tu'], {
        prompt: 'Remplace le sujet par un pronom : « Toi et Léo rangez la chambre. » → « ___ rangez la chambre. »',
        hint: 'On parle à plusieurs personnes : toi et Léo.',
        explain: 'Quand on parle à plusieurs personnes (toi et Léo), on utilise « vous » → « Vous rangez la chambre. »',
      }),
      qcm('Ils', ['Elles', 'Il', 'Elle'], {
        prompt: 'Quel pronom peut remplacer « les livres » ?',
        hint: '« Les livres » est masculin pluriel.',
        explain: '« Les livres » est masculin pluriel : on le remplace par « ils ».',
      }),
      qcm('Je', ['mange', 'une', 'pomme'], {
        prompt: 'Dans « Je mange une pomme. », quel mot est le pronom personnel sujet ?',
        hint: 'Le pronom personnel sujet est devant le verbe.',
        explain: '« Je » est le pronom personnel sujet : il est devant le verbe « mange ».',
      }),
      qcm('Nous', ['jouons', 'dehors', 'joue'], {
        prompt: 'Dans « Nous jouons dehors. », quel mot est le pronom personnel sujet ?',
        hint: 'Cherche le mot qui dit qui joue.',
        explain: '« Nous » est le pronom personnel sujet : il dit qui joue.',
      }),
      qcm('Nous', ['Vous', 'Elles', 'Je'], {
        prompt: 'Quel pronom peut remplacer « ma sœur et moi » ?',
        hint: 'Il y a « moi » : c’est la personne qui parle avec quelqu’un d’autre.',
        explain: '« Ma sœur et moi », c’est moi avec une autre personne : on utilise « nous ».',
      }),
      qcm('je, tu, il, elle, nous, vous, ils, elles', ['un, deux, trois, quatre', 'hier, aujourd’hui, demain', 'le, la, les, des'], {
        prompt: 'Quels mots sont des pronoms personnels sujets ?',
        hint: 'Ce sont les petits mots qui remplacent le sujet devant le verbe.',
        explain: 'Les pronoms personnels sujets sont : je, tu, il, elle, nous, vous, ils, elles.',
      }),
      qcm('un nom masculin singulier', ['un nom féminin singulier', 'un nom pluriel', 'un verbe'], {
        prompt: 'Le pronom « il » remplace...',
        hint: 'Pense à « Le chien aboie. » → « Il aboie. »',
        explain: '« Il » remplace un nom masculin singulier. « Elle » remplace un nom féminin singulier.',
      }),
      qcm('Il', ['Elle', 'Ils', 'Elles'], {
        prompt: 'Remplace le sujet par un pronom : « Le vélo roule vite. » → « ___ roule vite. »',
        hint: '« Le vélo » est masculin singulier.',
        explain: '« Le vélo » est masculin singulier : on le remplace par « il » → « Il roule vite. »',
      }),
      qcm('Elle', ['Il', 'Ils', 'Elles'], {
        prompt: 'Remplace le sujet par un pronom : « Maman lit un livre. » → « ___ lit un livre. »',
        hint: '« Maman » est féminin singulier.',
        explain: '« Maman » est féminin singulier : on le remplace par « elle » → « Elle lit un livre. »',
      }),
      qcm('Tu', ['Je', 'Il', 'Nous'], {
        prompt: 'Complète : « ___ as un joli cartable. » (on parle à l’enfant)',
        hint: 'Quand on parle à quelqu’un, on utilise « tu ».',
        explain: 'Quand on parle à quelqu’un, on dit « tu » → « Tu as un joli cartable. »',
      }),
      qcm('Nous', ['Vous', 'Ils', 'Tu'], {
        prompt: 'Complète : « ___ sommes dans la cour. » (notre groupe et moi)',
        hint: '« Moi et les autres », c’est « nous ».',
        explain: 'Quand on parle de soi et des autres, on utilise « nous » → « Nous sommes dans la cour. »',
      }),
    ],
  };

  // -------------------------------------------------------------------------
  // fr-c-s — Orthographe : la lettre c et la lettre s
  // -------------------------------------------------------------------------
  banks['fr-c-s'] = {
    questions: [
      qcm('le son [s]', ['le son [k]', 'le son [ch]', 'elle ne s’entend pas'], {
        prompt: 'Dans le mot « cerise », comment se prononce la lettre c ?',
        hint: 'Dis le mot à voix haute : ce-ri-se.',
        explain: 'Devant e, la lettre c se prononce [s] : ce-ri-se.',
      }),
      qcm('le son [k]', ['le son [s]', 'le son [ch]', 'elle ne s’entend pas'], {
        prompt: 'Dans le mot « cartable », comment se prononce la lettre c ?',
        hint: 'Dis le mot à voix haute : car-table.',
        explain: 'Devant a, la lettre c se prononce [k] : car-table.',
      }),
      qcm('comme [s]', ['comme [k]', 'comme [ch]', 'comme [z]'], {
        prompt: 'Devant i, e ou y, la lettre c se prononce...',
        hint: 'Pense à « citron », « cerise » et « cygne ».',
        explain: 'Devant i, e ou y, la lettre c se prononce [s] : citron, cerise, cygne.',
      }),
      qcm('ç', ['c', 's', 'z'], {
        prompt: 'Dans le mot « garçon », quelle lettre fait le son [s] ?',
        hint: 'La lettre c prend une cédille devant o.',
        explain: 'C’est la lettre ç qui fait le son [s] dans « garçon ».',
      }),
      qcm('le son [s]', ['le son [z]', 'le son [ch]', 'elle ne s’entend pas'], {
        prompt: 'Dans le mot « soleil », comment se prononce la lettre s ?',
        hint: 'Dis le mot à voix haute : so-leil.',
        explain: 'Au début du mot, la lettre s fait le son [s] : so-leil.',
      }),
      qcm('le son [z]', ['le son [s]', 'le son [ch]', 'elle ne s’entend pas'], {
        prompt: 'Dans le mot « maison », comment se prononce la lettre s ?',
        hint: 'Dis le mot à voix haute : mai-son. Écoute bien le bruit du s.',
        explain: 'Entre deux voyelles, la lettre s se prononce [z] : mai-son.',
      }),
      qcm('comme [z]', ['comme [s]', 'comme [ch]', 'elle ne s’entend pas'], {
        prompt: 'Entre deux voyelles, la lettre s se prononce...',
        hint: 'Pense à « rose », « maison » ou « oiseau ».',
        explain: 'Entre deux voyelles, la lettre s se prononce [z] : rose, maison, oiseau.',
      }),
      qcm('ss', ['s', 'c', 'z'], {
        prompt: 'Pour faire le son [s] entre deux voyelles, quelles lettres écrit-on souvent ?',
        hint: 'Pense au mot « poisson ».',
        explain: 'Entre deux voyelles, on écrit souvent « ss » pour faire le son [s] : poisson, classe.',
      }),
      qcm('ss', ['s', 'c', 'z'], {
        prompt: 'Complète : « un poi___on » (un animal qui nage)',
        hint: 'Le son [s] est entre deux voyelles : o et o.',
        explain: 'On écrit « poisson » avec deux s : p-o-i-s-s-o-n.',
      }),
      qcm('s', ['ss', 'c', 'ç'], {
        prompt: 'Complète : « une mai___on » (l’endroit où l’on habite)',
        hint: 'On entend le son [z] : un seul s suffit entre deux voyelles.',
        explain: 'On écrit « maison » avec un seul s : il fait le son [z].',
      }),
      qcm('ss', ['c', 's', 'z'], {
        prompt: 'Dans le mot « classe », quelles lettres font le son [s] ?',
        hint: 'La lettre c est juste devant le l : elle fait le son [k].',
        explain: 'Dans « classe », le c fait [k] et les deux s font [s] : c-l-a-s-s-e.',
      }),
      qcm('elle ne s’entend pas', ['le son [k]', 'le son [s]', 'le son [ch]'], {
        prompt: 'Dans le mot « blanc », que fait la lettre c à la fin ?',
        hint: 'Écoute : blan... On n’entend pas le c.',
        explain: 'À la fin de « blanc », la lettre c est muette : elle ne s’entend pas.',
      }),
      qcm('le son [k]', ['le son [s]', 'le son [ch]', 'elle ne s’entend pas'], {
        prompt: 'Dans le mot « école », comment se prononce la lettre c ?',
        hint: 'Dis le mot à voix haute : é-co-le.',
        explain: 'Devant o, la lettre c se prononce [k] : é-co-le.',
      }),
      qcm('le son [z]', ['le son [s]', 'le son [ch]', 'elle ne s’entend pas'], {
        prompt: 'Dans le mot « oiseau », comment se prononce la lettre s ?',
        hint: 'Dis le mot à voix haute : oi-seau.',
        explain: 'Entre deux voyelles, la lettre s se prononce [z] : oi-seau.',
      }),
      qcm('ç', ['c', 's', 'ss'], {
        prompt: 'Complète : « la le___on » (ce que la maîtresse explique)',
        hint: 'Devant o, la lettre c a besoin d’une cédille pour faire [s].',
        explain: 'On écrit « leçon » : l-e-ç-o-n. La cédille donne le son [s].',
      }),
      qcm('garçon', ['garcon', 'garson', 'garsson'], {
        prompt: 'Quel mot est bien orthographié ?',
        hint: 'Devant o, il faut une cédille pour faire le son [s].',
        explain: 'On écrit « garçon » : g-a-r-ç-o-n.',
      }),
    ],
  };
})();
