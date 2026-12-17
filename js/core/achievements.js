/* ============================================================
   CATÁLOGO DE CONQUISTAS
   Para criar uma conquista nova, adicione um item na lista e escreva o nome e a
   descrição dela no dicionário (js/i18n/pt-BR.js, chaves achv.<id>.name e .description).
     secret: true  -> aparece como "Secreta" (com dica) até ser desbloqueada.
     test(ctx)     -> devolve true quando a conquista deve ser liberada.
   ctx = {
     summary  resumo da partida que acabou de terminar (veja summary() no motor)
     stats    totais já com esta partida somada (games, correct, wrong, levelsFinished...)
     hour     hora local (0 a 23) em que a partida terminou
   }
   "Terminar" uma rodada = chegar ao fim sem perder todas as vidas.
   ============================================================ */
import { getData } from './storage.js';
import { withText } from './i18n.js';

const finished = (summary) => summary.reason !== 'lives';

export const ACHIEVEMENTS = [
    withText({ id: 'first-win', icon: '⭐',
      test: ({ stats }) => stats.correct >= 1 },
      'achv.first-win', ['name', 'description']),

    withText({ id: 'speedster', icon: '⚡',
      test: ({ summary }) => summary.fastestMs !== null && summary.fastestMs < 3000 },
      'achv.speedster', ['name', 'description']),

    withText({ id: 'master', icon: '🎯',
      test: ({ summary }) => summary.perfect || (summary.reason === 'time' && summary.wrong === 0 && summary.correct > 0) },
      'achv.master', ['name', 'description']),

    withText({ id: 'on-fire', icon: '🔥',
      test: ({ summary }) => summary.bestStreak >= 5 },
      'achv.on-fire', ['name', 'description']),

    withText({ id: 'full-ninja', icon: '🥷',
      test: ({ stats }) => ['facil', 'medio', 'dificil'].every((l) => stats.levelsFinished.includes(l)) },
      'achv.full-ninja', ['name', 'description']),

    withText({ id: 'fearless', icon: '💪',
      test: ({ summary }) => finished(summary) && summary.plusIds.length > 0 },
      'achv.fearless', ['name', 'description']),

    withText({ id: 'persistent', icon: '🧗',
      test: ({ stats }) => stats.games >= 10 },
      'achv.persistent', ['name', 'description']),

    withText({ id: 'centurion', icon: '💯',
      test: ({ stats }) => stats.correct >= 100 },
      'achv.centurion', ['name', 'description']),

    withText({ id: 'night-owl', icon: '🌙', secret: true,
      test: ({ hour }) => hour < 5 },
      'achv.night-owl', ['name', 'description', 'hint']),
      
    withText({ id: 'seven-sevens', icon: '7️⃣', secret: true,
      test: ({ summary }) => summary.answers.some((a) => a.correct && a.equation === '7 × 7' && a.ms < 2000) },
      'achv.seven-sevens', ['name', 'description', 'hint']),
];

export function isUnlocked(id) {
    return id in getData().achievements;
}

export function countUnlocked() {
    return ACHIEVEMENTS.filter((a) => isUnlocked(a.id)).length;
}

/** Conquistas desbloqueadas, da mais recente para a mais antiga. */
export function getRecentUnlocked(limit = 4) {
    const unlocked = getData().achievements;
    return ACHIEVEMENTS
        .filter((a) => a.id in unlocked)
        .sort((a, b) => unlocked[b.id].localeCompare(unlocked[a.id]))
        .slice(0, limit);
}
