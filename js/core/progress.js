/* ============================================================
   PROGRESSO – o que muda quando uma partida termina
   Soma os totais, guarda a melhor pontuação, libera conquistas
   e avisa se o jogador subiu de faixa.
   Só partidas que chegaram ao fim entram aqui (quem desiste no meio não conta).
   ============================================================ */
import { getData, update } from './storage.js';
import { ACHIEVEMENTS } from './achievements.js';
import { beltFor } from './belts.js';
import { addMission } from './missions.js';
import { t } from './i18n.js';

/**
 * Registra uma partida terminada (totais, conquistas, faixa e a linha do painel de missões).
 * @returns {{ unlocked: object[], newBelt: object|null }}
 */
export function recordMatch(summary, now = new Date(), gameId = 'tabuada') {
    const unlocked = [];
    let newBelt = null;

    update((data) => {
        const { stats } = data;
        const beltBefore = beltFor(stats.correct);

        stats.games += 1;
        stats.correct += summary.correct;
        stats.wrong += summary.wrong;
        stats.bestScore = Math.max(stats.bestScore, summary.score);
        if (summary.reason !== 'lives' && !stats.levelsFinished.includes(summary.levelId)) {
            stats.levelsFinished.push(summary.levelId);
        }

        const ctx = { summary, stats, hour: now.getHours() };
        for (const achievement of ACHIEVEMENTS) {
            if (achievement.id in data.achievements) continue;
            if (achievement.test(ctx)) {
                data.achievements[achievement.id] = now.toISOString();
                unlocked.push(achievement);
            }
        }

        const beltAfter = beltFor(stats.correct);
        if (beltAfter.id !== beltBefore.id) newBelt = beltAfter;
    });

    addMission({ gameId, levelId: summary.levelId, score: summary.score }, now);

    return { unlocked, newBelt };
}

/* ---------- Leitura para as telas ---------- */

export function getProfile() {
    const { profile } = getData();
    return { name: profile.name || t('profile.defaultName'), avatar: profile.avatar };
}

export function getStats() {
    const { stats } = getData();
    const answered = stats.correct + stats.wrong;
    return {
        ...stats,
        answered,
        accuracy: answered ? Math.round((stats.correct / answered) * 100) : null,
    };
}

/** Limpa o nome (sem espaços sobrando, até 20 letras). Devolve '' se não sobrou nada. */
export function cleanName(text) {
    return String(text).replace(/\s+/g, ' ').trim().slice(0, 20);
}

export function setName(text) {
    const name = cleanName(text);
    if (!name) return false;
    update((data) => { data.profile.name = name; });
    return true;
}

export function setAvatar(emoji) {
    update((data) => { data.profile.avatar = emoji; });
}

/** Próxima faixa e quantos acertos faltam (null se já é a última). */
export function nextBeltInfo(totalCorrect, belts) {
    const next = belts.find((b) => b.minCorrect > totalCorrect);
    if (!next) return null;
    const current = beltFor(totalCorrect);
    return {
        next,
        missing: next.minCorrect - totalCorrect,
        percent: Math.round(((totalCorrect - current.minCorrect) / (next.minCorrect - current.minCorrect)) * 100),
    };
}
