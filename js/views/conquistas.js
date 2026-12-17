/* TELA: conquistas. Hoje só a aba "Todas"; os filtros (fácil, média, difícil, secretas) entram depois. */
import { ACHIEVEMENTS, countUnlocked } from '../core/achievements.js';
import { setTopbar, achievementTile } from '../core/ui.js';
import { t } from '../core/i18n.js';

export default {
    id: 'conquistas',
    nav: 'conquistas',
    layout: 'wide',

    render({ container }) {
        setTopbar({
            icon: '🏆',
            title: t('achv.title'),
            subtitle: t('panel.unlockedCount', { n: countUnlocked(), total: ACHIEVEMENTS.length }),
        });

        container.innerHTML = `
            <div class="tabs" role="tablist" aria-label="${t('achv.filterLabel')}">
                <button type="button" class="tab is-active" role="tab" aria-selected="true">${t('achv.tabAll')}</button>
            </div>
            <div class="inset">
                <div class="achv-grid">${ACHIEVEMENTS.map(achievementTile).join('')}</div>
            </div>`;
    },
};
