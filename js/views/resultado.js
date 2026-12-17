/* TELA: resultado da partida.
   Recebe o resumo (params.summary) que o motor do jogo devolve no fim. */
import { resolveSettings, formatMultiplier } from '../core/games.js';
import { describeResult } from '../core/result-messages.js';
import { ACHIEVEMENTS } from '../core/achievements.js';
import { BELTS } from '../core/belts.js';
import { setTopbar, updateStat, formatTime, achievementTile, beltBadge } from '../core/ui.js';
import { t } from '../core/i18n.js';

export default {
    id: 'resultado',
    nav: 'jogos',
    layout: 'panels',

    render({ container, params, navigate }) {
        const settings = resolveSettings(params);
        const summary = params.summary;
        if (!settings || !summary) { navigate('jogos'); return; }
        const { game, level, plusIds } = settings;

        setTopbar({ icon: '🎯', title: game.name, subtitle: t('setup.levelTitle', { name: level.name }), stats: true });
        updateStat('time', formatTime(summary.elapsedMs / 1000));
        updateStat('score', summary.score);
        updateStat('lives', summary.livesLeft);

        const message = describeResult(summary);

        // Novidades desta partida (conquistas e faixa nova)
        const unlockedIds = params.unlockedIds ?? [];
        const unlocked = ACHIEVEMENTS.filter((a) => unlockedIds.includes(a.id));
        const newBelt = BELTS.find((b) => b.id === params.newBeltId);
        const news = unlocked.length || newBelt ? `
            <div class="inset result__news">
                ${newBelt ? `<p class="section-title">${t('result.newBelt')}</p><p>${beltBadge(newBelt)}</p>` : ''}
                ${unlocked.length ? `
                    <p class="section-title">${unlocked.length > 1 ? t('result.newAchievements') : t('result.newAchievement')}</p>
                    <div class="achv-grid">${unlocked.map(achievementTile).join('')}</div>` : ''}
            </div>` : '';

        container.innerHTML = `
            <section class="result">
                <h2 class="result__title">${message.title}</h2>
                <p class="result__sub">${message.text}</p>
                <div class="result__body">
                    <div class="result__actions">
                        <button type="button" class="btn btn--primary" data-action="again">${t('result.again')}</button>
                        <button type="button" class="btn btn--ghost" data-action="back">${t('result.back')}</button>
                    </div>
                    <div class="inset">
                        <dl class="result__list">
                            <div class="result__row"><dt>${t('result.correct')}</dt><dd>${summary.correct}</dd></div>
                            <div class="result__row"><dt>${t('result.wrong')}</dt><dd>${summary.wrong}</dd></div>
                            <div class="result__row"><dt>${t('result.time')}</dt><dd>${formatTime(summary.elapsedMs / 1000)}</dd></div>
                            <div class="result__row"><dt>${t('result.multiplier')}</dt><dd>${formatMultiplier(summary.multiplier)}</dd></div>
                            <div class="result__row result__row--total"><dt>${t('result.finalScore')}</dt><dd>${summary.score}</dd></div>
                        </dl>
                    </div>
                </div>
                ${news}
            </section>`;

        // "Jogar Novamente" repete o mesmo nível e os mesmos Plus
        container.querySelector('[data-action="again"]').addEventListener('click', () =>
            navigate('partida', { gameId: game.id, level: level.id, pluses: plusIds }));
        container.querySelector('[data-action="back"]').addEventListener('click', () => navigate('jogos'));
    },
};
