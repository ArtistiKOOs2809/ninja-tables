/* ============================================================
   MAIN – ponto de partida do site
   Registra jogos e telas, liga o menu e abre a primeira tela.
   ============================================================ */
import { registerView, navigate } from './core/router.js';
import { renderSidePanels } from './core/ui.js';
import { applyStatic } from './core/i18n.js';

// Jogos (cada arquivo se registra sozinho ao ser importado)
import './games/tabuada.js';

// Telas
import jogos from './views/jogos.js';
import configurar from './views/configurar.js';
import partida from './views/partida.js';
import resultado from './views/resultado.js';
import conquistas from './views/conquistas.js';
import perfil from './views/perfil.js';
import configuracoes from './views/configuracoes.js';

[jogos, configurar, partida, resultado, conquistas, perfil, configuracoes].forEach(registerView);

applyStatic(); // textos fixos do index.html vêm do dicionário
renderSidePanels();

// Menu lateral (no celular, a barra de baixo).
// Se houver uma partida em andamento, a própria tela pergunta antes de deixar sair (veja router.js).
document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
});

navigate('jogos');
