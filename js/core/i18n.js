/* ============================================================
   TEXTOS – tudo que aparece escrito no site vem do dicionário
   Os textos ficam em js/i18n/<idioma>.js. Para editar uma frase,
   procure a chave dela no dicionário (ex.: 'match.next' = botão Próximo).

   Como usar nos arquivos:
     t('match.next')                       -> texto simples
     t('panel.points', { n: 10 })          -> troca {n} pelo valor
     tn('result.time.text', 3)             -> escolhe singular/plural (veja o dicionário)

   Para ADICIONAR UM IDIOMA no futuro: copie pt-BR.js para en.js, traduza os valores
   (as chaves ficam iguais), registre em LANGUAGES e chame setLanguage('en').
   ============================================================ */
import ptBR from '../i18n/pt-BR.js';

const LANGUAGES = { 'pt-BR': ptBR };
const DEFAULT_LANGUAGE = 'pt-BR';

let lang = DEFAULT_LANGUAGE;
let dict = LANGUAGES[lang];

export function getLanguage() {
    return lang;
}

/** Troca o idioma (a tela atual precisa ser desenhada de novo depois). */
export function setLanguage(code) {
    if (!LANGUAGES[code]) return false;
    lang = code;
    dict = LANGUAGES[code];
    applyStatic();
    return true;
}

function fill(text, vars) {
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

/** Texto da chave. Se a chave não existir, mostra a própria chave (e avisa no console). */
export function t(key, vars = {}) {
    const entry = dict[key];
    if (typeof entry !== 'string') {
        console.warn(`Texto "${key}" não encontrado no dicionário.`);
        return key;
    }
    return fill(entry, vars);
}

/** Texto com singular/plural: no dicionário a chave vira { one: '...', other: '...' }. */
export function tn(key, n, vars = {}) {
    const entry = dict[key];
    if (!entry || typeof entry !== 'object') {
        console.warn(`Texto plural "${key}" não encontrado no dicionário.`);
        return key;
    }
    const form = new Intl.PluralRules(lang).select(n);
    return fill(entry[form] ?? entry.other, { n, ...vars });
}

/** Formata números no padrão do idioma (ex.: 1,5 no Brasil). */
export function formatNumber(value, options = {}) {
    return value.toLocaleString(lang, options);
}

/**
 * Cria um objeto de catálogo (conquista, faixa, nível...) cujos textos
 * vêm do dicionário na hora de usar, então acompanham o idioma atual.
 *   withText({ id: 'white' }, 'belt.white', ['name'])  ->  .name = t('belt.white.name')
 */
export function withText(base, prefix, fields = ['name'], vars = {}) {
    const item = { ...base };
    for (const field of fields) {
        Object.defineProperty(item, field, { enumerable: true, get: () => t(`${prefix}.${field}`, vars) });
    }
    return item;
}

/**
 * Preenche os textos fixos do index.html:
 *   data-i18n="chave"                  troca o texto do elemento
 *   data-i18n-html="chave"             idem, aceitando <br> e <em> (só para textos nossos)
 *   data-i18n-attr="aria-label:chave"  troca atributos (separe vários com ;)
 */
export function applyStatic(root = document) {
    document.documentElement.lang = lang;
    document.title = t('meta.title');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));

    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
        el.dataset.i18nAttr.split(';').forEach((pair) => {
            const [attr, key] = pair.split(':').map((s) => s.trim());
            if (attr && key) el.setAttribute(attr, t(key));
        });
    });
}
