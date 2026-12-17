/* ============================================================
   TABUADA – regras da partida (sem nada de tela aqui)
   Esta classe cuida de: questões, pontos, vidas, tempo e Plus.
   A tela (js/games/tabuada.js) só pergunta "o que aconteceu?" e desenha.

   Valores ajustáveis:
     QUESTION_LIMIT_MS   tempo por questão no Plus "Tempo curto"
     ROUND_LIMIT_MS      duração da rodada no Plus "Contra-relógio"
   ============================================================ */
import { makeQuestion } from './tabuada-questions.js';

export const QUESTION_LIMIT_MS = 10_000;
export const ROUND_LIMIT_MS = 60_000;
export const POINTS_CORRECT = 100;
export const POINTS_WRONG = -50;
export const DEFAULT_QUESTIONS = 10;
export const DEFAULT_LIVES = 3;

export class TabuadaMatch {
    /**
     * @param {object}   options
     * @param {string}   options.levelId   'facil' | 'medio' | 'dificil'
     * @param {string[]} options.plusIds   Plus ativos ('tempo-curto', 'contra-relogio', 'vida-unica')
     * @param {number}   options.multiplier multiplicador de pontos dos Plus
     * @param {Function} options.rng       (para testes) gerador de números aleatórios
     * @param {Function} options.now       (para testes) relógio em milissegundos
     */
    constructor({ levelId, plusIds = [], multiplier = 1, totalQuestions = DEFAULT_QUESTIONS,
                  rng = Math.random, now = () => performance.now() }) {
        this.levelId = levelId;
        this.plusIds = [...plusIds];
        this.multiplier = multiplier;
        this.rng = rng;
        this.now = now;

        // Regras vindas dos Plus
        this.contraRelogio = this.plusIds.includes('contra-relogio');
        this.totalQuestions = this.contraRelogio ? null : totalQuestions; // null = sem limite
        this.totalLimitMs = this.contraRelogio ? ROUND_LIMIT_MS : null;
        this.questionLimitMs = this.plusIds.includes('tempo-curto') ? QUESTION_LIMIT_MS : null;
        this.maxLives = this.plusIds.includes('vida-unica') ? 1 : DEFAULT_LIVES;

        // Estado da partida
        this.index = 0;          // número da questão atual (1, 2, 3...)
        this.current = null;     // { text, answer }
        this.score = 0;
        this.lives = this.maxLives;
        this.correct = 0;
        this.wrong = 0;          // erros + estouros de tempo
        this.streak = 0;
        this.bestStreak = 0;
        this.fastestMs = null;   // resposta certa mais rápida
        this.history = [];       // da mais nova para a mais antiga
        this.over = false;
        this.reason = null;      // 'completed' | 'lives' | 'time'
        this.locked = true;      // true entre uma resposta e a próxima questão

        // Relógio (as pausas não contam)
        this.t0 = null;
        this.pausedAt = null;
        this.pausedTotal = 0;
        this.finalMs = null;
        this.questionStart = 0;
        this.lockedAt = 0;
    }

    /* ---------- Relógio ---------- */

    get paused() { return this.pausedAt !== null; }

    /** Tempo de jogo em ms, sem contar pausas. */
    elapsedMs() {
        if (this.t0 === null) return 0;
        if (this.finalMs !== null) return this.finalMs;
        return (this.pausedAt ?? this.now()) - this.t0 - this.pausedTotal;
    }

    /** Quanto falta da rodada (Contra-relógio), ou null se o Plus está desligado. */
    remainingTotalMs() {
        if (this.totalLimitMs === null) return null;
        return Math.max(0, this.totalLimitMs - this.elapsedMs());
    }

    /** Quanto falta da questão atual (Tempo curto), ou null se o Plus está desligado. */
    remainingQuestionMs() {
        if (this.questionLimitMs === null) return null;
        const at = this.locked ? this.lockedAt : this.elapsedMs();
        return Math.max(0, this.questionLimitMs - (at - this.questionStart));
    }

    pause() {
        if (this.over || this.t0 === null || this.paused) return;
        this.pausedAt = this.now();
    }

    resume() {
        if (!this.paused) return;
        this.pausedTotal += this.now() - this.pausedAt;
        this.pausedAt = null;
    }

    /* ---------- Fluxo ---------- */

    /** Começa a partida e mostra a questão 1. */
    start() {
        this.t0 = this.now();
        this.#showNext();
    }

    /** Passa para a próxima questão (chamado depois do feedback). */
    next() {
        if (this.over || !this.locked) return;
        this.#showNext();
    }

    #showNext() {
        this.index += 1;
        this.current = makeQuestion(this.levelId, this.rng, this.current?.text);
        this.questionStart = this.elapsedMs();
        this.locked = false;
    }

    /**
     * Confere os limites de tempo. A tela chama isto várias vezes por segundo.
     * Devolve um evento ({ type: 'timeout' } ou { type: 'over' }) ou null.
     */
    tick() {
        if (this.over || this.paused || this.t0 === null) return null;
        if (this.totalLimitMs !== null && this.elapsedMs() >= this.totalLimitMs) {
            this.#finish('time');
            return { type: 'over', reason: 'time' };
        }
        if (!this.locked && this.questionLimitMs !== null
            && this.elapsedMs() - this.questionStart >= this.questionLimitMs) {
            return this.#resolve(null);
        }
        return null;
    }

    /**
     * Envia uma resposta (texto digitado).
     * Devolve { type: 'correct' | 'wrong' | 'timeout' | 'over' | 'ignored', ... }
     */
    submit(text) {
        if (this.over || this.locked || this.paused) return { type: 'ignored' };
        const raw = String(text).trim();
        if (!/^\d{1,6}$/.test(raw)) return { type: 'ignored' };

        // Se o tempo já estourou mas a tela ainda não percebeu, o tempo vale mais que a resposta
        const event = this.tick();
        if (event) return event;

        return this.#resolve(Number(raw), raw);
    }

    #resolve(given, raw = '') {
        const answer = this.current.answer;
        const ms = this.elapsedMs() - this.questionStart;
        const timeout = given === null;
        const isCorrect = !timeout && given === answer;
        const points = isCorrect ? Math.round(POINTS_CORRECT * this.multiplier) : POINTS_WRONG;

        this.score = Math.max(0, this.score + points); // a pontuação nunca fica negativa
        this.locked = true;
        this.lockedAt = this.elapsedMs();

        if (isCorrect) {
            this.correct += 1;
            this.streak += 1;
            this.bestStreak = Math.max(this.bestStreak, this.streak);
            if (this.fastestMs === null || ms < this.fastestMs) this.fastestMs = ms;
        } else {
            this.wrong += 1;
            this.streak = 0;
            this.lives -= 1;
        }

        const entry = { equation: this.current.text, given: raw, answer, correct: isCorrect, timeout, points, ms };
        this.history.unshift(entry);

        if (this.lives <= 0) this.#finish('lives');
        else if (this.totalQuestions !== null && this.index >= this.totalQuestions) this.#finish('completed');

        return { type: timeout ? 'timeout' : isCorrect ? 'correct' : 'wrong', ...entry, over: this.over, reason: this.reason };
    }

    #finish(reason) {
        if (this.over) return;
        const elapsed = this.elapsedMs();
        this.over = true;
        this.reason = reason;
        this.locked = true;
        this.finalMs = reason === 'time' ? Math.min(elapsed, this.totalLimitMs) : elapsed;
    }

    /** Resumo da partida (usado pela tela de resultado e, na Etapa 3, para salvar e liberar conquistas). */
    summary() {
        return {
            levelId: this.levelId,
            plusIds: [...this.plusIds],
            reason: this.reason,
            correct: this.correct,
            wrong: this.wrong,
            answered: this.correct + this.wrong,
            score: this.score,
            multiplier: this.multiplier,
            maxLives: this.maxLives,
            livesLeft: Math.max(0, this.lives),
            elapsedMs: this.elapsedMs(),
            bestStreak: this.bestStreak,
            fastestMs: this.fastestMs,
            totalQuestions: this.totalQuestions,
            perfect: this.reason === 'completed' && this.wrong === 0,
            answers: [...this.history].reverse(), // da primeira para a última
        };
    }
}
