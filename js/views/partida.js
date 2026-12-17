/* ============================================================
   TELA: partida
   Só cuida do que aparece na tela. Contas, pontos, vidas e tempo
   ficam no motor do jogo (game.createMatch, veja tabuada-engine.js).

   Como a partida flui:
     'asking'   -> a conta está na tela esperando a resposta (relógio rodando)
     'feedback' -> mostra se acertou e a resposta certa (relógio PAUSADO,
                   então ler o feedback nunca gasta o tempo de ninguém)
   O relógio também pausa quando a aba fica escondida e quando aparece
   a pergunta "Sair da partida?".
   ============================================================ */
import { resolveSettings } from '../core/games.js';
import { recordMatch } from '../core/progress.js';
import { setTopbar, updateStat, renderSidePanels, formatTime } from '../core/ui.js';
import { t } from '../core/i18n.js';

const FEEDBACK_MS = { correct: 700, miss: 1500, last: 900 }; // quanto tempo o feedback fica na tela
const SKIP_GUARD_MS = 300;       // um Enter "sem querer" logo após responder não pula o feedback
const LOW_ROUND_MS = 10_000;     // abaixo disso o relógio do Contra-relógio fica vermelho
const LOW_QUESTION_MS = 3_000;   // abaixo disso a barrinha do Tempo curto fica vermelha

export default {
    id: 'partida',
    nav: 'jogos',
    layout: 'panels',

    render({ container, params, navigate }) {
        const settings = resolveSettings(params);
        if (!settings) { navigate('jogos'); return; }
        const { game, level, pluses, plusIds, multiplier } = settings;

        const match = game.createMatch({ levelId: level.id, plusIds, multiplier });

        const plusText = pluses.length ? ' · ' + pluses.map((p) => `${p.icon} ${p.name}`).join(', ') : '';
        setTopbar({ icon: '🎯', title: game.name, subtitle: t('setup.levelTitle', { name: level.name }) + plusText, stats: true });

        container.innerHTML = `
            <div class="match">
                <div class="match__counter" id="counter"></div>
                ${match.questionLimitMs !== null ? '<div class="timebar" id="timebar" aria-hidden="true"><span></span></div>' : ''}

                <div class="question inset" id="question-box">
                    <p class="question__text" id="question"></p>
                </div>

                <form class="answer" id="answer-form" autocomplete="off">
                    <input class="answer__input" id="answer" type="text" inputmode="numeric" pattern="[0-9]*"
                           enterkeyhint="send" maxlength="6" placeholder="${t('match.placeholder')}" aria-label="${t('match.answerLabel')}">
                    <div class="answer__actions">
                        <button type="button" class="btn btn--ghost" data-action="quit">${t('match.quit')}</button>
                        <button type="submit" class="btn btn--primary" id="next-btn">${t('match.next')}</button>
                    </div>
                </form>

                <p class="match__feedback" id="feedback" aria-live="polite"></p>
            </div>

            <div class="confirm" id="confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
                <div class="confirm__box inset">
                    <h3 id="confirm-title">${t('match.leaveTitle')}</h3>
                    <p>${t('match.leaveText')}</p>
                    <div class="confirm__actions">
                        <button type="button" class="btn btn--primary" data-confirm="stay">${t('match.stay')}</button>
                        <button type="button" class="btn btn--ghost" data-confirm="leave">${t('match.leave')}</button>
                    </div>
                </div>
            </div>`;

        const $ = (selector) => container.querySelector(selector);
        const counter = $('#counter');
        const timebar = $('#timebar > span');
        const timebarBox = $('#timebar');
        const box = $('#question-box');
        const questionEl = $('#question');
        const input = $('#answer');
        const feedback = $('#feedback');
        const confirmEl = $('#confirm');

        let phase = 'asking';
        let overlayOpen = false;
        let finishing = false;
        let needAdvance = false;      // a pergunta "Sair?" abriu durante o feedback
        let pendingProceed = null;    // o que o router quer fazer se o jogador confirmar a saída
        let feedbackTimer = null;
        let feedbackAt = 0;

        /* ---------- Relógio ---------- */

        // Quem segura o relógio: feedback, pergunta de saída ou aba escondida
        function syncPause() {
            if (overlayOpen || phase === 'feedback' || document.hidden) match.pause();
            else match.resume();
        }

        /* ---------- Desenho ---------- */

        function updateHud() {
            // Depois que a partida acaba (ou o jogador sai) a barra do topo já é de outra tela
            if (finishing) return;
            const remaining = match.remainingTotalMs();
            const timeValue = remaining !== null
                ? formatTime(Math.ceil(remaining / 1000))
                : formatTime(match.elapsedMs() / 1000);
            updateStat('time', timeValue, { warn: remaining !== null && remaining <= LOW_ROUND_MS });
            updateStat('score', match.score);
            updateStat('lives', Math.max(0, match.lives));

            if (timebar) {
                const left = match.remainingQuestionMs();
                timebar.style.transform = `scaleX(${Math.max(0, left / match.questionLimitMs)})`;
                timebarBox.classList.toggle('is-low', left <= LOW_QUESTION_MS);
            }
        }

        function showQuestion() {
            counter.textContent = match.totalQuestions === null
                ? t('match.counterOpen', { n: match.index })
                : t('match.counter', { n: match.index, total: match.totalQuestions });
            questionEl.textContent = `${match.current.text} = ?`;
            input.value = '';
            feedback.textContent = '';
            feedback.className = 'match__feedback';
            box.classList.remove('is-right', 'is-wrong');
            input.focus();
        }

        function showFeedback(ev) {
            const vars = { equation: ev.equation, answer: ev.answer, points: ev.points };
            feedback.textContent = ev.correct ? t('match.right', vars)
                : ev.timeout ? t('match.timeout', vars)
                : t('match.wrong', vars);
            feedback.className = `match__feedback ${ev.correct ? 'is-right' : 'is-wrong'}`;
            box.classList.remove('is-right', 'is-wrong');
            void box.offsetWidth; // reinicia a animação do brilho
            box.classList.add(ev.correct ? 'is-right' : 'is-wrong');
        }

        /* ---------- Fluxo ---------- */

        function finish() {
            if (finishing) return;
            finishing = true;
            const summary = match.summary();
            const { unlocked, newBelt } = recordMatch(summary, new Date(), game.id); // salva totais, missão e libera conquistas
            renderSidePanels();
            navigate('resultado', {
                gameId: game.id,
                level: level.id,
                pluses: plusIds,
                summary,
                unlockedIds: unlocked.map((a) => a.id),
                newBeltId: newBelt?.id ?? null,
            });
        }

        function advance() {
            clearTimeout(feedbackTimer);
            feedbackTimer = null;
            if (match.over) { finish(); return; }
            match.next();
            phase = 'asking';
            showQuestion();
            syncPause();
            updateHud();
        }

        function handleEvent(ev) {
            // O tempo da rodada acabou sem resposta nova: direto para o resultado
            if (ev.type === 'over') { finish(); return; }

            phase = 'feedback';
            syncPause();
            showFeedback(ev);
            updateHud();

            feedbackAt = performance.now();
            const wait = ev.over ? FEEDBACK_MS.last : ev.correct ? FEEDBACK_MS.correct : FEEDBACK_MS.miss;
            feedbackTimer = setTimeout(advance, wait);
        }

        /* ---------- Entrada do jogador ---------- */

        // Só números
        input.addEventListener('input', () => {
            input.value = phase === 'asking' ? input.value.replace(/\D/g, '').slice(0, 6) : '';
        });

        // Enter ou botão "Próximo": responde; durante o feedback, pula para a próxima conta
        $('#answer-form').addEventListener('submit', (event) => {
            event.preventDefault();
            if (finishing || overlayOpen) return;

            if (phase === 'feedback') {
                if (performance.now() - feedbackAt >= SKIP_GUARD_MS) advance();
                return;
            }

            const ev = match.submit(input.value);
            if (ev.type === 'ignored') { input.focus(); return; } // campo vazio: não conta nada
            handleEvent(ev);
        });

        // Tocar em "Próximo" não tira o foco do campo (assim o teclado do celular não fecha)
        $('#next-btn').addEventListener('pointerdown', (event) => event.preventDefault());

        // Desistir passa pela mesma pergunta de confirmação de quem tenta sair pelo menu
        $('[data-action="quit"]').addEventListener('click', () => navigate('jogos'));

        /* ---------- Pergunta "Sair da partida?" ---------- */

        function openConfirm(proceed) {
            pendingProceed = proceed;
            if (overlayOpen) return;
            overlayOpen = true;
            if (phase === 'feedback') { // o feedback pára de contar; ao continuar, vamos para a próxima conta
                clearTimeout(feedbackTimer);
                feedbackTimer = null;
                needAdvance = true;
            }
            syncPause();
            confirmEl.classList.add('is-open');
            $('[data-confirm="stay"]').focus();
        }

        function closeConfirm() {
            overlayOpen = false;
            pendingProceed = null;
            confirmEl.classList.remove('is-open');
            if (needAdvance) { needAdvance = false; advance(); } else syncPause();
            input.focus();
        }

        $('[data-confirm="stay"]').addEventListener('click', closeConfirm);
        $('[data-confirm="leave"]').addEventListener('click', () => {
            const proceed = pendingProceed;
            finishing = true;
            proceed?.();
        });
        confirmEl.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeConfirm();
        });

        /* ---------- Começa! ---------- */

        match.start();
        showQuestion();
        updateHud();

        const loop = setInterval(() => {
            if (finishing) return;
            if (phase === 'asking' && !overlayOpen) {
                const ev = match.tick(); // confere "Tempo curto" e "Contra-relógio"
                if (ev) handleEvent(ev);
            }
            updateHud();
        }, 100);

        document.addEventListener('visibilitychange', syncPause);

        return {
            cleanup() {
                finishing = true;
                clearInterval(loop);
                clearTimeout(feedbackTimer);
                document.removeEventListener('visibilitychange', syncPause);
            },
            // O router chama isto quando o jogador tenta sair (menu, Desistir...)
            canLeave(proceed) {
                if (finishing) return true;
                openConfirm(proceed);
                return false;
            },
        };
    },
};
