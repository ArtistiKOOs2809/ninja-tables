/* ============================================================
   TABUADA – gerador de contas
   Regras que valem para TODOS os níveis:
     - a resposta é sempre um número inteiro e positivo (nada de -5 ou 7,5)
     - divisões são sempre exatas
     - a mesma conta nunca aparece duas vezes seguidas
   Para mudar a dificuldade de um nível, ajuste os números (min, max) abaixo.
   ============================================================ */

/** Sorteia um inteiro entre min e max (incluindo os dois). */
const int = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));

/* ---------- Fácil: somas e subtrações ---------- */
function facil(rng) {
    if (rng() < 0.5) {
        const a = int(rng, 2, 20);
        const b = int(rng, 2, 20);
        return { text: `${a} + ${b}`, answer: a + b };
    }
    const a = int(rng, 6, 30);
    const b = int(rng, 2, a - 1); // b < a: o resultado nunca é negativo
    return { text: `${a} − ${b}`, answer: a - b };
}

/* ---------- Médio: a tabuada clássica (× e ÷) ---------- */
function medio(rng) {
    const a = int(rng, 2, 10);
    const b = int(rng, 2, 10);
    if (rng() < 0.5) return { text: `${a} × ${b}`, answer: a * b };
    return { text: `${a * b} ÷ ${a}`, answer: b }; // divisão exata por construção
}

/* ---------- Difícil: contas de duas etapas com as quatro operações ---------- */
const DIFICIL = [
    (rng) => { // a × b + c
        const a = int(rng, 3, 12), b = int(rng, 3, 12), c = int(rng, 2, 30);
        return { text: `${a} × ${b} + ${c}`, answer: a * b + c };
    },
    (rng) => { // a × b − c
        const a = int(rng, 3, 12), b = int(rng, 3, 12);
        const c = int(rng, 2, Math.min(40, a * b - 1)); // c < a × b: nunca negativo
        return { text: `${a} × ${b} − ${c}`, answer: a * b - c };
    },
    (rng) => { // (a + b) × c
        const a = int(rng, 2, 12), b = int(rng, 2, 12), c = int(rng, 2, 9);
        return { text: `(${a} + ${b}) × ${c}`, answer: (a + b) * c };
    },
    (rng) => { // (a − b) × c
        const a = int(rng, 6, 20);
        const b = int(rng, 1, a - 1);
        const c = int(rng, 2, 9);
        return { text: `(${a} − ${b}) × ${c}`, answer: (a - b) * c };
    },
    (rng) => { // a ÷ b + c
        const b = int(rng, 2, 9), q = int(rng, 2, 12), c = int(rng, 2, 20);
        return { text: `${b * q} ÷ ${b} + ${c}`, answer: q + c };
    },
];

function dificil(rng) {
    return DIFICIL[int(rng, 0, DIFICIL.length - 1)](rng);
}

const GENERATORS = { facil, medio, dificil };

/**
 * Cria uma conta nova.
 * @param {string}   levelId       'facil' | 'medio' | 'dificil'
 * @param {Function} rng           gerador de números aleatórios (Math.random por padrão)
 * @param {string}   previousText  conta anterior, para não repetir
 * @returns {{ text: string, answer: number }}
 */
export function makeQuestion(levelId, rng = Math.random, previousText = null) {
    const make = GENERATORS[levelId] ?? GENERATORS.medio;
    let question = make(rng);
    for (let tries = 0; tries < 6 && question.text === previousText; tries++) {
        question = make(rng);
    }
    return question;
}
