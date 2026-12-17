/* ============================================================
   UI – pequenas peças reutilizadas por várias telas
   ============================================================ */
import { ACHIEVEMENTS, isUnlocked, countUnlocked, getRecentUnlocked } from './achievements.js';
import { getRecentMissions } from './missions.js';
import { getGame } from './games.js';
import { t } from './i18n.js';

/** Protege textos digitados pelo jogador antes de colocar no HTML. */
export function escapeHtml(text) {
    return String(text)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

/* ---------- Barra do topo ---------- */

/**
 * Preenche a barra do topo.
 * stats: true mostra Tempo, Pontuação e Vidas (usadas na partida e no resultado).
 */
export function setTopbar({ icon = '🎯', title, subtitle = '', stats = false }) {
    const bar = document.getElementById('topbar');
    bar.innerHTML = `
        <div class="topbar__info">
            <span class="topbar__icon" aria-hidden="true">${icon}</span>
            <div>
                <h1 class="topbar__title">${escapeHtml(title)}</h1>
                <p class="topbar__sub">${escapeHtml(subtitle)}</p>
            </div>
        </div>
        ${stats ? `
        <div class="stats">
            <div class="stat"><span class="stat__icon" aria-hidden="true">⏱️</span>
                <div><small>${t('stat.time')}</small><strong data-stat="time">00:00</strong></div></div>
            <div class="stat"><span class="stat__icon" aria-hidden="true">⭐</span>
                <div><small>${t('stat.score')}</small><strong data-stat="score">0</strong></div></div>
            <div class="stat"><span class="stat__icon" aria-hidden="true">❤️</span>
                <div><small>${t('stat.lives')}</small><strong data-stat="lives">3</strong></div></div>
        </div>` : ''}
    `;
}

/**
 * Atualiza um dos números da barra do topo: 'time', 'score' ou 'lives'.
 * warn: true deixa o número vermelho (ex.: poucos segundos restantes).
 */
export function updateStat(name, value, { warn = false } = {}) {
    const el = document.querySelector(`[data-stat="${name}"]`);
    if (!el) return;
    if (el.textContent !== String(value)) el.textContent = value;
    el.closest('.stat')?.classList.toggle('is-warn', warn);
}

/** Segundos -> "MM:SS". */
export function formatTime(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------- Peças de HTML ---------- */

/** Imagem ou emoji da "capa" de um jogo. */
export function gameCover(game) {
    return `<span class="game-card__cover" aria-hidden="true">${
        game.image ? `<img src="${game.image}" alt="">` : game.icon
    }</span>`;
}

/** Faixa ninja desenhada em CSS. */
export function beltBadge(belt) {
    return `<span class="belt" style="--belt:${belt.color}"><span class="belt__bar"></span>${belt.name}</span>`;
}

/** Cartão de conquista da tela "Conquistas". Secretas bloqueadas mostram só uma dica. */
export function achievementTile(ach) {
    const unlocked = isUnlocked(ach.id);
    const hidden = ach.secret && !unlocked;
    const classes = ['achv', unlocked ? 'is-unlocked' : 'is-locked', hidden ? 'achv--secret' : ''].join(' ');
    return `
        <div class="${classes}" ${hidden ? 'tabindex="0"' : ''}>
            <span class="achv__icon" aria-hidden="true">${hidden ? '❓' : ach.icon}</span>
            <span class="achv__name">${hidden ? t('achv.secret') : ach.name}</span>
            ${hidden ? '' : `<span class="achv__desc">${ach.description}</span>`}
            ${hidden ? `<span class="achv__tip">${ach.hint}</span>` : ''}
        </div>`;
}

/* ---------- Coluna da direita ---------- */

/** Redesenha a lista "Últimas Missões": cor do nível, jogo, nível e pontos de cada partida. */
export function renderHistory() {
    const list = document.getElementById('history-list');
    if (!list) return;
    const items = getRecentMissions();
    list.innerHTML = items.length
        ? items.map((m) => {
            const game = getGame(m.gameId);
            const level = game?.levels.find((l) => l.id === m.levelId);
            const label = t('panel.mission', { game: game?.name ?? m.gameId, level: level?.name ?? m.levelId });
            return `
            <li class="history__item">
                <span aria-hidden="true">${level?.mark ?? '⬜'}</span>
                <span class="eq">${escapeHtml(label)}</span>
                <span class="pts ${m.score > 0 ? 'pts--up' : ''}">${m.score > 0 ? '+' : ''}${t('panel.points', { n: m.score })}</span>
            </li>`;
        }).join('')
        : `<li class="empty">${t('panel.historyEmpty')}</li>`;
}

export function renderSidePanels() {
    document.getElementById('panel-performance').innerHTML = `
        <h2 class="panel__title"><span aria-hidden="true">📊</span> ${t('panel.performance')}</h2>
        <h3 class="panel__subtitle">${t('panel.recent')}</h3>
        <ul class="history" id="history-list"></ul>`;
    renderHistory();

    // Mostra as últimas desbloqueadas; se ainda não há, mostra as primeiras para dar vontade
    const recent = getRecentUnlocked(3);
    const preview = recent.length ? recent : ACHIEVEMENTS.filter((a) => !a.secret).slice(0, 3);
    document.getElementById('panel-achievements').innerHTML = `
        <h2 class="panel__title"><span aria-hidden="true">🏆</span> ${t('panel.achievements')}</h2>
        <div class="achv-mini-row">
            ${preview.map((a) => `
                <div class="achv-mini ${isUnlocked(a.id) ? '' : 'is-locked'}">
                    <span class="achv-mini__icon" aria-hidden="true">${a.icon}</span>
                    <span>${a.name}</span>
                </div>`).join('')}
        </div>
        <p class="count">${t('panel.unlockedCount', { n: countUnlocked(), total: ACHIEVEMENTS.length })}</p>`;
}
