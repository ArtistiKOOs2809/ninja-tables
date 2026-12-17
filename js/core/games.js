/* ============================================================
   REGISTRO DE JOGOS
   Cada jogo (js/games/*.js) chama registerGame() com seus dados:
   nome, descrição, níveis e Plus. A tela "Jogar" só lê esta lista,
   então criar um jogo novo = criar um arquivo e registrá-lo no main.js.
   ============================================================ */

import { withText, formatNumber } from './i18n.js';

const games = new Map();

export function registerGame(game) {
    games.set(game.id, game);
}

export function getGame(id) {
    return games.get(id);
}

export function listGames() {
    return [...games.values()];
}

/* Cards "Em breve" que aparecem ao lado dos jogos reais */
export const COMING_SOON = [
    withText({ id: 'daily', icon: '📅' }, 'soon.daily'),
    withText({ id: 'weekly', icon: '🗓️' }, 'soon.weekly'),
    withText({ id: 'monthly', icon: '📝' }, 'soon.monthly'),
];

/**
 * Multiplicador de pontos dos Plus ativos.
 * Os bônus se somam: dois Plus de ×1,25 dão ×1,5 (e não ×1,5625).
 */
export function calcMultiplier(game, plusIds) {
    const bonus = plusIds.reduce((sum, id) => {
        const plus = game.pluses.find((p) => p.id === id);
        return sum + ((plus?.multiplier ?? 1) - 1);
    }, 0);
    return 1 + bonus;
}

/** Formata ×1,5 no padrão do idioma. */
export function formatMultiplier(value) {
    return '×' + formatNumber(value, { maximumFractionDigits: 2 });
}

/**
 * Converte os params recebidos por uma tela em objetos prontos para usar,
 * com valores padrão caso falte alguma coisa.
 */
export function resolveSettings(params = {}) {
    const game = getGame(params.gameId ?? 'tabuada');
    if (!game) return null;
    const level = game.levels.find((l) => l.id === params.level) ?? game.levels.find((l) => l.id === game.defaultLevel);
    const plusIds = (params.pluses ?? []).filter((id) => game.pluses.some((p) => p.id === id));
    const pluses = plusIds.map((id) => game.pluses.find((p) => p.id === id));
    return { game, level, plusIds, pluses, multiplier: calcMultiplier(game, plusIds) };
}
