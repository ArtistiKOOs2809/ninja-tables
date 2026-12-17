/* TELA: lista de jogos (aba "Jogar") */
import { listGames, COMING_SOON } from '../core/games.js';
import { setTopbar, gameCover } from '../core/ui.js';
import { t } from '../core/i18n.js';

export default {
    id: 'jogos',
    nav: 'jogos',
    layout: 'panels',

    render({ container, navigate }) {
        setTopbar({ icon: '🎮', title: t('games.title'), subtitle: t('games.subtitle') });

        const playable = listGames().map((game) => `
            <button type="button" class="game-card" data-game="${game.id}">
                ${gameCover(game)}
                <span class="game-card__name">${game.name}</span>
                <span class="game-card__tag">${game.subtitle}</span>
            </button>`).join('');

        const soon = COMING_SOON.map((game) => `
            <div class="game-card is-locked" aria-disabled="true">
                <span class="game-card__cover" aria-hidden="true">${game.icon}</span>
                <span class="game-card__name">${game.name}</span>
                <span class="game-card__tag">${t('games.soon')}</span>
            </div>`).join('');

        container.innerHTML = `<div class="inset"><div class="game-grid">${playable}${soon}</div></div>`;

        container.querySelectorAll('[data-game]').forEach((btn) => {
            btn.addEventListener('click', () => navigate('configurar', { gameId: btn.dataset.game }));
        });
    },
};
