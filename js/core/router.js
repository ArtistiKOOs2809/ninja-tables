/* ============================================================
   ROUTER – troca o miolo do site sem recarregar a página.
   Cada tela é um objeto { id, nav, layout, render } registrado aqui.

   O render pode devolver:
     - uma função           -> é chamada ao sair da tela (limpeza de timers etc.)
     - { cleanup, canLeave } -> canLeave(proceed) é chamado quando o jogador tenta sair.
                                Devolva true para deixar sair, ou false para segurar
                                (e chame proceed() depois, se ele confirmar).
   ============================================================ */

const views = new Map();
let current = null; // { id, cleanup, canLeave }
let navToken = 0;   // detecta quando uma tela redireciona para outra dentro do render

export function registerView(view) {
    views.set(view.id, view);
}

/**
 * Vai para uma tela.
 * @param {string} id      id da tela (ex.: 'jogos', 'partida')
 * @param {object} params  dados para a tela (ex.: { gameId, level, pluses })
 */
export function navigate(id, params = {}) {
    const view = views.get(id);
    if (!view) {
        console.warn(`Tela "${id}" não encontrada.`);
        return;
    }

    // A tela atual pode pedir confirmação antes de o jogador sair (ex.: partida em andamento)
    if (current?.canLeave && !current.canLeave(() => go(view, params))) return;

    go(view, params);
}

function go(view, params) {
    current?.cleanup?.();
    current = null;
    const token = ++navToken;

    const app = document.getElementById('app');
    const container = document.getElementById('view');

    // O CSS usa estes dois atributos para decidir quais painéis aparecem
    app.dataset.layout = view.layout ?? 'panels';
    app.dataset.view = view.id;

    // Foco no miolo ANTES de desenhar, assim a tela pode focar um campo (ex.: resposta)
    container.replaceChildren();
    container.focus({ preventScroll: true });

    const result = view.render({ container, params, navigate });
    const handlers = typeof result === 'function' ? { cleanup: result } : (result ?? {});

    // Se a tela redirecionou para outra dentro do render, só limpa e sai
    if (token !== navToken) {
        handlers.cleanup?.();
        return;
    }
    current = { id: view.id, cleanup: handlers.cleanup, canLeave: handlers.canLeave };

    // Marca o item do menu (várias telas pertencem ao "Jogar")
    const activeNav = view.nav ?? view.id;
    document.querySelectorAll('[data-nav]').forEach((btn) => {
        const isActive = btn.dataset.nav === activeNav;
        btn.classList.toggle('is-active', isActive);
        if (isActive) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
    });

    window.scrollTo({ top: 0 });
}
