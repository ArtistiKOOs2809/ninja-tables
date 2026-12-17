/* TELA: perfil. Tudo vem do que foi salvo (veja core/progress.js e core/storage.js). */
import { setTopbar, beltBadge, achievementTile, escapeHtml } from '../core/ui.js';
import { BELTS, beltFor } from '../core/belts.js';
import { getRecentUnlocked } from '../core/achievements.js';
import { getProfile, getStats, nextBeltInfo } from '../core/progress.js';
import { t, tn } from '../core/i18n.js';

export default {
    id: 'perfil',
    nav: 'perfil',
    layout: 'wide',

    render({ container }) {
        setTopbar({ icon: '🥷', title: t('profile.title'), subtitle: t('profile.subtitle') });

        const profile = getProfile();
        const stats = getStats();
        const belt = beltFor(stats.correct);
        const next = nextBeltInfo(stats.correct, BELTS);
        const recent = getRecentUnlocked(4);

        container.innerHTML = `
            <div class="profile">
                <section class="profile__side inset">
                    <div class="avatar" aria-hidden="true">${profile.avatar}</div>
                    <p class="pill"><strong>${escapeHtml(profile.name)}</strong></p>
                    <p class="pill">${t('profile.hits', { n: '<strong>' + stats.correct + '</strong>' })}</p>
                    <p class="pill">${t('profile.best', { n: '<strong>' + stats.bestScore + '</strong>' })}</p>
                </section>

                <section class="profile__main">
                    <div class="inset">
                        <p class="section-title muted">${t('profile.currentLevel')}</p>
                        ${beltBadge(belt)}
                        ${next ? `
                        <div class="belt-progress">
                            <div class="belt-progress__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"
                                 aria-valuenow="${next.percent}"><span style="width:${next.percent}%"></span></div>
                            <small>${tn('profile.toNext', next.missing, { belt: next.next.name })}</small>
                        </div>` : `<div class="belt-progress"><small>${t('profile.maxBelt')}</small></div>`}
                    </div>

                    <div class="inset">
                        <h2 class="section-title">${t('profile.performance')}</h2>
                        <dl class="kpis">
                            <div class="kpi"><dt>${t('profile.matches')}</dt><dd>${stats.games}</dd></div>
                            <div class="kpi"><dt>${t('profile.hitsLabel')}</dt><dd>${stats.correct}</dd></div>
                            <div class="kpi"><dt>${t('profile.errors')}</dt><dd>${stats.wrong}</dd></div>
                            <div class="kpi"><dt>${t('profile.accuracy')}</dt><dd>${stats.accuracy === null ? '—' : stats.accuracy + '%'}</dd></div>
                        </dl>
                    </div>

                    <div class="inset">
                        <h2 class="section-title">${t('profile.latestAchievements')}</h2>
                        ${recent.length
                            ? `<div class="achv-grid achv-grid--compact">${recent.map(achievementTile).join('')}</div>`
                            : `<p class="empty">${t('profile.noAchievements')}</p>`}
                    </div>
                </section>
            </div>`;
    },
};
