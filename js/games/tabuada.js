/* ============================================================
   JOGO: NINJA TABLES (tabuada)
   Registra o jogo: nome, descrição, níveis, Plus e o motor da partida.
   As regras de verdade ficam em tabuada-engine.js e as contas em
   tabuada-questions.js.

   Para criar outro jogo no futuro: copie este arquivo, troque os dados
   e o createMatch, e importe-o no js/main.js. O motor de qualquer jogo
   precisa ter a mesma "cara" do TabuadaMatch (start, tick, submit, next,
   pause, resume, summary...), assim as telas de partida e resultado
   funcionam sem mudar nada.

   Os multiplicadores dos Plus são valores iniciais, dá para ajustar.
   ============================================================ */
import { registerGame } from '../core/games.js';
import { withText } from '../core/i18n.js';
import { TabuadaMatch, QUESTION_LIMIT_MS, ROUND_LIMIT_MS } from './tabuada-engine.js';

const seconds = (ms) => ms / 1000;

// Todos os textos (descrição, níveis, Plus) ficam no dicionário: js/i18n/pt-BR.js
registerGame(withText({
    id: 'tabuada',
    name: 'Ninja Tables', // nome da marca: igual em todos os idiomas
    icon: '🥷',
    image: 'assets/img/favicon-192.png',

    defaultLevel: 'medio',
    levels: [
        withText({ id: 'facil', mark: '🟩' }, 'level.facil', ['name', 'description']),
        withText({ id: 'medio', mark: '🟨' }, 'level.medio', ['name', 'description']),
        withText({ id: 'dificil', mark: '🟥' }, 'level.dificil', ['name', 'description']),
    ],

    pluses: [
        withText({ id: 'tempo-curto', icon: '⏱️', multiplier: 1.25 }, 'plus.tempo-curto', ['name', 'description'],
            { seconds: seconds(QUESTION_LIMIT_MS) }),
        withText({ id: 'contra-relogio', icon: '⏳', multiplier: 1.25 }, 'plus.contra-relogio', ['name', 'description'],
            { seconds: seconds(ROUND_LIMIT_MS) }),
        withText({ id: 'vida-unica', icon: '💔', multiplier: 1.5 }, 'plus.vida-unica', ['name', 'description']),
    ],

    /** Cria o motor de uma partida. options: { levelId, plusIds, multiplier } */
    createMatch: (options) => new TabuadaMatch(options),
}, 'game.tabuada', ['subtitle', 'description']));
