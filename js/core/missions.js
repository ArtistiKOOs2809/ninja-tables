/* ============================================================
   MISSÕES (painel "Seu Desempenho")
   Cada partida que chega ao fim vira uma linha: jogo, nível e pontuação.
   Assim dá para comparar uma missão com a outra sem mostrar as respostas.
   Fica salvo no localStorage (veja storage.js).
   ============================================================ */
import { getData, update } from './storage.js';

const MAX_ITEMS = 20;

/** Guarda uma missão terminada. */
export function addMission({ gameId, levelId, score }, now = new Date()) {
    update((data) => {
        data.missions.unshift({ gameId, levelId, score, at: now.toISOString() });
        if (data.missions.length > MAX_ITEMS) data.missions.length = MAX_ITEMS;
    });
}

/** As missões mais recentes primeiro. */
export function getRecentMissions(limit = 8) {
    return getData().missions.slice(0, limit);
}
