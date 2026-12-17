/* ============================================================
   FAIXAS NINJA
   A faixa depende do total de acertos. Ajuste os números à vontade.
   ============================================================ */

import { withText } from './i18n.js';

// O nome de cada faixa fica no dicionário (belt.<id>.name)
export const BELTS = [
    withText({ id: 'white', color: '#f5f5f5', minCorrect: 0 }, 'belt.white'),
    withText({ id: 'yellow', color: '#f4d03f', minCorrect: 50 }, 'belt.yellow'),
    withText({ id: 'orange', color: '#f39c12', minCorrect: 150 }, 'belt.orange'),
    withText({ id: 'green', color: '#2ecc71', minCorrect: 300 }, 'belt.green'),
    withText({ id: 'blue', color: '#3498db', minCorrect: 500 }, 'belt.blue'),
    withText({ id: 'purple', color: '#9b59b6', minCorrect: 800 }, 'belt.purple'),
    withText({ id: 'brown', color: '#8d5524', minCorrect: 1200 }, 'belt.brown'),
    withText({ id: 'black', color: '#111111', minCorrect: 2000 }, 'belt.black'),
];

export function beltFor(totalCorrect) {
    let current = BELTS[0];
    for (const belt of BELTS) {
        if (totalCorrect >= belt.minCorrect) current = belt;
    }
    return current;
}
