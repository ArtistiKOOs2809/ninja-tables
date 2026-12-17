/* ============================================================
   MENSAGENS DE FIM DE PARTIDA
   Qualquer jogo pode reutilizar: basta mandar um resumo com
   reason ('completed' | 'lives' | 'time'), correct, wrong, answered...
   Os textos ficam no dicionário (chaves result.*).
   ============================================================ */
import { t, tn } from './i18n.js';

export function describeResult(summary) {
    switch (summary.reason) {
        case 'completed':
            return summary.wrong === 0
                ? { title: t('result.perfect.title'), text: t('result.perfect.text') }
                : { title: t('result.completed.title'), text: t('result.completed.text', { n: summary.answered }) };

        case 'lives':
            return {
                title: t('result.lives.title'),
                text: summary.maxLives === 1 ? t('result.lives.textSingle') : t('result.lives.text'),
            };

        case 'time':
            return {
                title: t('result.time.title'),
                text: summary.correct === 0 ? t('result.time.textNone') : tn('result.time.text', summary.correct),
            };

        default:
            return { title: t('result.end.title'), text: '' };
    }
}
