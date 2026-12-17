/* TELA: configurações gerais. Lista à esquerda, opções da escolhida à direita.
   Cada opção é uma função que desenha o seu painel e liga os botões. */
import { setTopbar, renderSidePanels, escapeHtml } from '../core/ui.js';
import { getProfile, setName, setAvatar, cleanName } from '../core/progress.js';
import { resetAll, canPersist } from '../core/storage.js';
import { t } from '../core/i18n.js';

const AVATARS = ['🥷', '🐱', '🐯', '🦊', '🐼', '🐸', '🦉', '🐲', '🤖', '👾', '🦁', '🐺'];

function message(el, text, kind) {
    el.textContent = text;
    el.className = `form-msg ${kind ? 'is-' + kind : ''}`;
}

const OPTIONS = [
    {
        id: 'nome',
        label: () => t('settings.name'),
        draw(detail) {
            detail.innerHTML = `
                <h3>${t('settings.name')}</h3>
                <p>${t('settings.nameText')}</p>
                <form id="name-form" autocomplete="off">
                    <input class="text-input" id="name-input" type="text" maxlength="20"
                           placeholder="${t('settings.namePlaceholder')}" aria-label="${t('settings.namePlaceholder')}" value="${escapeHtml(getProfile().name)}">
                    <button type="submit" class="btn btn--primary">${t('settings.save')}</button>
                </form>
                <p class="form-msg" id="name-msg" aria-live="polite"></p>`;
            const input = detail.querySelector('#name-input');
            const msg = detail.querySelector('#name-msg');
            detail.querySelector('#name-form').addEventListener('submit', (event) => {
                event.preventDefault();
                if (!cleanName(input.value)) { message(msg, t('settings.nameEmpty'), 'error'); return; }
                setName(input.value);
                input.value = getProfile().name;
                message(msg, canPersist() ? t('settings.nameSaved') : t('settings.nameSavedNoStorage'), canPersist() ? 'ok' : 'error');
            });
        },
    },
    {
        id: 'avatar',
        label: () => t('settings.avatar'),
        draw(detail) {
            const current = getProfile().avatar;
            detail.innerHTML = `
                <h3>${t('settings.avatar')}</h3>
                <p>${t('settings.avatarText')}</p>
                <div class="avatar-grid" role="radiogroup" aria-label="${t('settings.avatar')}">
                    ${AVATARS.map((a) => `
                        <button type="button" class="avatar-option ${a === current ? 'is-selected' : ''}"
                                role="radio" aria-checked="${a === current}" data-avatar="${a}">${a}</button>`).join('')}
                </div>
                <p class="form-msg" id="avatar-msg" aria-live="polite"></p>`;
            const buttons = detail.querySelectorAll('[data-avatar]');
            buttons.forEach((btn) => btn.addEventListener('click', () => {
                setAvatar(btn.dataset.avatar);
                buttons.forEach((b) => {
                    const on = b === btn;
                    b.classList.toggle('is-selected', on);
                    b.setAttribute('aria-checked', String(on));
                });
                message(detail.querySelector('#avatar-msg'), t('settings.avatarSaved'), 'ok');
            }));
        },
    },
    {
        id: 'sons',
        label: () => t('settings.sounds'),
        draw(detail) {
            detail.innerHTML = `
                <h3>${t('settings.sounds')}</h3>
                <p>${t('settings.soundsText')}</p>
                <p><strong>${t('settings.soon')}</strong></p>`;
        },
    },
    {
        id: 'resetar',
        label: () => t('settings.reset'),
        draw(detail) {
            detail.innerHTML = `
                <h3>${t('settings.reset')}</h3>
                <p>${t('settings.resetText')}</p>
                <div class="btn-row" id="reset-actions">
                    <button type="button" class="btn btn--ghost" id="reset-ask">${t('settings.resetAsk')}</button>
                </div>
                <p class="form-msg" id="reset-msg" aria-live="polite"></p>`;
            const actions = detail.querySelector('#reset-actions');
            const msg = detail.querySelector('#reset-msg');

            const ask = () => {
                actions.innerHTML = `
                    <button type="button" class="btn btn--primary" id="reset-yes">${t('settings.resetYes')}</button>
                    <button type="button" class="btn btn--ghost" id="reset-no">${t('settings.resetNo')}</button>`;
                message(msg, t('settings.resetSure'), 'error');
                actions.querySelector('#reset-no').focus();
                actions.querySelector('#reset-no').addEventListener('click', idle);
                actions.querySelector('#reset-yes').addEventListener('click', () => {
                    resetAll();
                    renderSidePanels();
                    idle();
                    message(msg, t('settings.resetDone'), 'ok');
                });
            };
            const idle = () => {
                actions.innerHTML = `<button type="button" class="btn btn--ghost" id="reset-ask">${t('settings.resetAsk')}</button>`;
                message(msg, '', '');
                actions.querySelector('#reset-ask').addEventListener('click', ask);
            };
            actions.querySelector('#reset-ask').addEventListener('click', ask);
        },
    },
    {
        id: 'info',
        label: () => t('settings.info'),
        draw(detail) {
            detail.innerHTML = `
                <h3>${t('settings.infoTitle')}</h3>
                <p>${t('settings.infoText')}</p>
                <p>${t('settings.infoStorage')}</p>
                <p><a class="link" href="privacidade.html">${t('settings.privacyLink')}</a></p>
                <p>${t('app.copyright')}</p>`;
        },
    },
];

export default {
    id: 'configuracoes',
    nav: 'configuracoes',
    layout: 'wide',

    render({ container }) {
        setTopbar({ icon: '⚙️', title: t('settings.title'), subtitle: t('settings.subtitle') });

        container.innerHTML = `
            <div class="settings">
                <div class="settings__menu">
                    ${OPTIONS.map((o) => `<button type="button" class="settings__option" data-option="${o.id}">${o.label()}</button>`).join('')}
                </div>
                <div class="settings__detail inset" id="settings-detail"></div>
            </div>`;

        const detail = container.querySelector('#settings-detail');
        const buttons = container.querySelectorAll('[data-option]');

        function show(id) {
            OPTIONS.find((o) => o.id === id).draw(detail);
            buttons.forEach((b) => b.classList.toggle('is-active', b.dataset.option === id));
        }

        buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.option)));
        show('nome');
    },
};
