/* ============================================================
   DICIONÁRIO: Português (Brasil)
   Aqui ficam TODOS os textos do site. Edite à vontade os valores
   (o que vem depois dos dois pontos), mas não mude as chaves.
     {n}, {name}...   são trocados pelo valor na hora (não apague as chaves de { })
     { one, other }   é singular/plural
   ============================================================ */
export default {
    /* ---------- Página ---------- */
    'meta.title': 'Ninja Tables – Treine a tabuada como um ninja | ArtistiKOOs',
    'meta.description': 'Ninja Tables: jogo de tabuada online e gratuito. Escolha o nível, ative os Plus, ganhe conquistas e suba de faixa ninja!',

    /* ---------- Casca do site (menu, rodapé, painéis) ---------- */
    'app.logoAlt': 'Ninja Tables',
    'app.beta': 'Beta',
    'app.menuLabel': 'Menu principal',
    'app.motto': 'Estude, evolua<br>e seja um <em>ninja!</em>',
    'app.copyright': '© 2026 ArtistiKOOs',
    'app.performanceLabel': 'Seu desempenho',
    'app.achievementsLabel': 'Suas conquistas',
    'app.adLabel': 'Publicidade',
    'app.ad': 'Anúncio',
    'app.privacy': 'Privacidade',

    'nav.jogos': 'Jogar',
    'nav.conquistas': 'Conquistas',
    'nav.perfil': 'Perfil',
    'nav.configuracoes': 'Configurações',

    /* ---------- Barra do topo ---------- */
    'stat.time': 'Tempo',
    'stat.score': 'Pontuação',
    'stat.lives': 'Vidas',

    /* ---------- Painéis laterais ---------- */
    'panel.performance': 'Seu Desempenho',
    'panel.recent': 'Últimas Missões',
    'panel.mission': '{game} ({level})',
    'panel.historyEmpty': 'Nada por aqui ainda. Termine uma missão e o resultado aparece aqui!',
    'panel.points': '{n} pts',
    'panel.achievements': 'Suas Conquistas',
    'panel.unlockedCount': '{n} de {total} desbloqueadas',

    /* ---------- Tela: Jogar ---------- */
    'games.title': 'Jogar',
    'games.subtitle': 'Escolha o seu desafio',
    'games.soon': 'Em breve',
    'game.tabuada.subtitle': 'Tabuada',

    /* ---------- Tela: configurar partida ---------- */
    'setup.subtitle': 'Configure sua partida',
    'setup.level': 'Nível',
    'setup.pluses': 'Pluses+',
    'setup.multiplier': 'Multiplicador de pontos:',
    'setup.about': 'Sobre o jogo',
    'setup.levelTitle': 'Nível {name}',
    'setup.play': 'JOGAR',

    /* ---------- Jogo: Ninja Tables (tabuada) ---------- */
    'game.tabuada.description':
        'Treine a tabuada contra o relógio. Cada acerto vale 100 pontos; cada erro tira 50 ' +
        'pontos e uma das suas 3 vidas. Escolha o nível e ative os Plus para ganhar pontos ' +
        'extras, desbloqueie conquistas e suba de faixa!',
    'level.facil.name': 'Fácil',
    'level.facil.description': 'Somas e subtrações. O resultado é sempre positivo.',
    'level.medio.name': 'Médio',
    'level.medio.description': 'Multiplicações e divisões exatas: a tabuada clássica.',
    'level.dificil.name': 'Difícil',
    'level.dificil.description': 'Contas de duas etapas com as quatro operações.',
    'plus.tempo-curto.name': 'Tempo curto',
    'plus.tempo-curto.description': 'Cada questão tem {seconds} segundos. Estourou o tempo, conta como erro.',
    'plus.contra-relogio.name': 'Contra-relógio',
    'plus.contra-relogio.description': 'Sem limite de questões: responda o máximo que conseguir em {seconds} segundos.',
    'plus.vida-unica.name': 'Vida única',
    'plus.vida-unica.description': 'Um erro e a missão acaba.',

    /* ---------- Jogos que ainda vão chegar ---------- */
    'soon.daily.name': 'Desafio do Dia',
    'soon.weekly.name': 'Desafio da Semana',
    'soon.monthly.name': 'Provinha do Mês',

    /* ---------- Tela: partida ---------- */
    'match.counter': 'Questão {n} / {total}',
    'match.counterOpen': 'Questão {n}',
    'match.placeholder': 'Escreva a resposta',
    'match.answerLabel': 'Sua resposta',
    'match.quit': 'Desistir',
    'match.next': 'Próximo',
    'match.right': '✅ Correto! +{points} pts',
    'match.timeout': '⏰ Tempo esgotado! {equation} = {answer}',
    'match.wrong': '❌ Errado! {equation} = {answer}',
    'match.leaveTitle': 'Sair da partida?',
    'match.leaveText': 'Você perde o progresso desta rodada.',
    'match.stay': 'Continuar',
    'match.leave': 'Sair',

    /* ---------- Tela: resultado ---------- */
    'result.again': 'Jogar Novamente',
    'result.back': 'Voltar',
    'result.correct': 'Acertos',
    'result.wrong': 'Erros',
    'result.time': 'Tempo',
    'result.multiplier': 'Multiplicador dos Plus',
    'result.finalScore': 'Pontuação final',
    'result.newBelt': '🎉 Nova faixa!',
    'result.newAchievement': '🏆 Nova conquista!',
    'result.newAchievements': '🏆 Novas conquistas!',

    'result.perfect.title': 'Missão perfeita!',
    'result.perfect.text': 'Nenhum erro. Isso é coisa de mestre ninja!',
    'result.completed.title': 'Missão cumprida!',
    'result.completed.text': 'Você terminou as {n} questões.',
    'result.lives.title': 'Game Over',
    'result.lives.text': 'Suas vidas acabaram. Treine mais e volte mais forte, ninja!',
    'result.lives.textSingle': 'Um erro e a missão acabou. Respire fundo e tente de novo!',
    'result.time.title': 'Tempo esgotado!',
    'result.time.textNone': 'Nenhum acerto desta vez. Tente de novo!',
    'result.time.text': { one: 'Você acertou {n} questão no tempo.', other: 'Você acertou {n} questões no tempo.' },
    'result.end.title': 'Fim da partida',

    /* ---------- Tela: conquistas ---------- */
    'achv.title': 'Conquistas',
    'achv.filterLabel': 'Filtro de conquistas',
    'achv.tabAll': 'Todas',
    'achv.secret': 'Secreta',

    'achv.first-win.name': 'Primeira Vitória',
    'achv.first-win.description': 'Acerte sua primeira questão.',
    'achv.speedster.name': 'Velocista',
    'achv.speedster.description': 'Acerte uma questão em menos de 3 segundos.',
    'achv.master.name': 'Mestre das Tabuadas',
    'achv.master.description': 'Termine uma rodada sem errar nenhuma.',
    'achv.on-fire.name': 'Em Chamas',
    'achv.on-fire.description': 'Acerte 5 questões seguidas.',
    'achv.full-ninja.name': 'Ninja Completo',
    'achv.full-ninja.description': 'Termine uma rodada em cada nível.',
    'achv.fearless.name': 'Sem Medo',
    'achv.fearless.description': 'Termine uma rodada com algum Plus ativo.',
    'achv.persistent.name': 'Persistente',
    'achv.persistent.description': 'Jogue 10 rodadas.',
    'achv.centurion.name': 'Centenário',
    'achv.centurion.description': 'Acerte 100 questões no total.',
    'achv.night-owl.name': 'Coruja Ninja',
    'achv.night-owl.description': 'Jogue depois da meia-noite.',
    'achv.night-owl.hint': 'Os ninjas treinam quando todo mundo dorme...',
    'achv.seven-sevens.name': 'Sete de Sete',
    'achv.seven-sevens.description': 'Acerte 7 × 7 em menos de 2 segundos.',
    'achv.seven-sevens.hint': 'Um certo número da sorte, duas vezes.',

    /* ---------- Faixas ninja ---------- */
    'belt.white.name': 'Faixa Branca',
    'belt.yellow.name': 'Faixa Amarela',
    'belt.orange.name': 'Faixa Laranja',
    'belt.green.name': 'Faixa Verde',
    'belt.blue.name': 'Faixa Azul',
    'belt.purple.name': 'Faixa Roxa',
    'belt.brown.name': 'Faixa Marrom',
    'belt.black.name': 'Faixa Preta',

    /* ---------- Tela: perfil ---------- */
    'profile.title': 'Perfil',
    'profile.subtitle': 'Seu progresso ninja',
    'profile.hits': 'Acertos: {n}',
    'profile.best': 'Melhor pontuação: {n}',
    'profile.currentLevel': 'Nível atual',
    'profile.toNext': {
        one: 'Falta {n} acerto para a {belt}',
        other: 'Faltam {n} acertos para a {belt}',
    },
    'profile.maxBelt': 'Você chegou à faixa máxima. Respeito, mestre!',
    'profile.performance': 'Desempenho',
    'profile.matches': 'Partidas',
    'profile.hitsLabel': 'Acertos',
    'profile.errors': 'Erros',
    'profile.accuracy': 'Taxa de acerto',
    'profile.latestAchievements': 'Últimas conquistas desbloqueadas',
    'profile.noAchievements': 'Nenhuma ainda. Jogue uma partida para começar!',

    /* ---------- Tela: configurações ---------- */
    'settings.title': 'Configurações',
    'settings.subtitle': 'Ajustes gerais',
    'settings.name': 'Alterar nome',
    'settings.nameText': 'Escolha como você quer ser chamado, ninja.',
    'settings.namePlaceholder': 'Seu nome',
    'settings.save': 'Salvar',
    'settings.nameEmpty': 'Escreva pelo menos uma letra.',
    'settings.nameSaved': 'Nome salvo!',
    'settings.nameSavedNoStorage': 'Nome salvo, mas este navegador não deixa guardar depois de fechar.',
    'settings.avatar': 'Avatar',
    'settings.avatarText': 'Escolha o emoji que aparece no seu perfil.',
    'settings.avatarSaved': 'Avatar salvo!',
    'settings.sounds': 'Sons',
    'settings.soundsText': 'Efeitos sonoros do jogo.',
    'settings.soon': 'Em breve!',
    'settings.reset': 'Resetar progresso',
    'settings.resetText': 'Apaga nome, avatar, pontuação, histórico e conquistas deste navegador. Não dá para desfazer.',
    'settings.resetAsk': 'Apagar tudo',
    'settings.resetSure': 'Tem certeza? Todo o seu progresso será apagado.',
    'settings.resetYes': 'Sim, apagar tudo',
    'settings.resetNo': 'Cancelar',
    'settings.resetDone': 'Pronto! Seu progresso foi apagado.',
    'settings.info': 'Info',
    'settings.infoTitle': 'Sobre o Ninja Tables',
    'settings.infoText': 'Versão Beta. Um jogo de tabuada feito para treinar de um jeito divertido.',
    'settings.privacyLink': 'Política de Privacidade',
    'settings.infoStorage': 'Seu progresso fica salvo só neste navegador, neste aparelho.',

    /* ---------- Perfil padrão ---------- */
    'profile.defaultName': 'Ninja Aprendiz',
};
