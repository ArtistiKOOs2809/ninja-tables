/* TELA: configurar a partida (nível + Plus). Serve para qualquer jogo registrado. */
import { getGame, calcMultiplier, formatMultiplier } from '../core/games.js';
import { setTopbar, gameCover } from '../core/ui.js';
import { t } from '../core/i18n.js';

export default {
    id: 'configurar',
    nav: 'jogos',
    layout: 'panels',

    render({ container, params, navigate }) {
        const game = getGame(params.gameId ?? 'tabuada');
        if (!game) { navigate('jogos'); return; }

        setTopbar({ icon: '🎯', title: game.name, subtitle: t('setup.subtitle') });

        const levelOptions = game.levels.map((l) =>
            `<option value="${l.id}" ${l.id === game.defaultLevel ? 'selected' : ''}>${l.name}</option>`).join('');

        const plusToggles = game.pluses.map((p) => `
            <label class="toggle">
                <input type="checkbox" name="plus" value="${p.id}">
                <span class="toggle__track"></span>
                <span class="toggle__text">
                    <span>${p.icon} ${p.name}</span>
                    <small>${p.description}</small>
                </span>
                <span class="toggle__bonus">${formatMultiplier(p.multiplier)}</span>
            </label>`).join('');

        container.innerHTML = `
            <form class="setup" id="setup-form">
                <div class="setup__cover inset">
                    ${gameCover(game)}
                    <strong>${game.name}</strong>
                </div>

                <div class="setup__level inset">
                    <label class="field-label" for="level">${t('setup.level')}</label>
                    <select class="select" id="level">${levelOptions}</select>
                </div>

                <fieldset class="setup__pluses inset">
                    <legend>${t('setup.pluses')}</legend>
                    ${plusToggles}
                    <p class="setup__mult">${t('setup.multiplier')} <strong id="mult">×1</strong></p>
                </fieldset>

                <div class="setup__desc inset">
                    <h3>${t('setup.about')}</h3>
                    <p>${game.description}</p>
                    <h3 id="level-title"></h3>
                    <p id="level-desc"></p>
                </div>

                <button type="submit" class="btn btn--primary setup__play">${t('setup.play')}</button>
            </form>`;

        const form = container.querySelector('#setup-form');
        const levelSelect = container.querySelector('#level');

        const selectedPluses = () =>
            [...form.querySelectorAll('input[name="plus"]:checked')].map((input) => input.value);

        // Atualiza a descrição do nível e o multiplicador conforme o jogador escolhe
        function refresh() {
            const level = game.levels.find((l) => l.id === levelSelect.value);
            container.querySelector('#level-title').textContent = t('setup.levelTitle', { name: level.name });
            container.querySelector('#level-desc').textContent = level.description;
            container.querySelector('#mult').textContent = formatMultiplier(calcMultiplier(game, selectedPluses()));
        }
        form.addEventListener('change', refresh);
        refresh();

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            navigate('partida', { gameId: game.id, level: levelSelect.value, pluses: selectedPluses() });
        });
    },
};
