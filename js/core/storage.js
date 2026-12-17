/* ============================================================
   ARMAZENAMENTO – tudo que o site lembra fica aqui (localStorage)
   Um único "pacote" de dados, guardado na chave KEY.
   Se o navegador bloquear o localStorage (aba anônima, por exemplo),
   o jogo continua funcionando, só que sem lembrar depois de fechar.

   Forma dos dados:
     profile       { name, avatar }  (name vazio = nome padrão do idioma)
     stats         { games, correct, wrong, bestScore, levelsFinished[] }
     achievements  { idDaConquista: "data em que foi desbloqueada" }
     missions      últimas missões terminadas (painel "Seu Desempenho"): { gameId, levelId, score, at }
   Se um dia mudar o formato, aumente VERSION e converta em load().
   ============================================================ */

const KEY = 'ninja-tables:v1';
const VERSION = 1;

export const DEFAULT_AVATAR = '🥷';

function defaults() {
    return {
        v: VERSION,
        profile: { name: '', avatar: DEFAULT_AVATAR }, // name vazio = usa o nome padrão do dicionário
        stats: { games: 0, correct: 0, wrong: 0, bestScore: 0, levelsFinished: [] },
        achievements: {},
        missions: [],
    };
}

const num = (value) => (Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0);

/** Aceita só o que tem a forma esperada (o dado salvo pode ter sido mexido à mão). */
function sanitize(raw) {
    const base = defaults();
    if (!raw || typeof raw !== 'object') return base;

    const profile = raw.profile ?? {};
    if (typeof profile.name === 'string') base.profile.name = profile.name.trim().slice(0, 20);
    if (typeof profile.avatar === 'string' && profile.avatar) base.profile.avatar = profile.avatar.slice(0, 8);

    const stats = raw.stats ?? {};
    base.stats.games = num(stats.games);
    base.stats.correct = num(stats.correct);
    base.stats.wrong = num(stats.wrong);
    base.stats.bestScore = num(stats.bestScore);
    if (Array.isArray(stats.levelsFinished)) {
        base.stats.levelsFinished = stats.levelsFinished.filter((l) => typeof l === 'string').slice(0, 20);
    }

    if (raw.achievements && typeof raw.achievements === 'object') {
        for (const [id, when] of Object.entries(raw.achievements)) {
            if (typeof when === 'string') base.achievements[id] = when;
        }
    }

    if (Array.isArray(raw.missions)) {
        base.missions = raw.missions
            .filter((m) => m && typeof m.gameId === 'string' && typeof m.levelId === 'string')
            .slice(0, 20)
            .map((m) => ({
                gameId: m.gameId,
                levelId: m.levelId,
                score: num(m.score),
                at: typeof m.at === 'string' ? m.at : '',
            }));
    }
    return base;
}

let cache = null;
let persistent = true;

function load() {
    if (cache) return cache;
    let raw = null;
    try {
        const text = localStorage.getItem(KEY);
        if (text) raw = JSON.parse(text);
    } catch {
        // dado corrompido ou localStorage bloqueado: começa do zero
    }
    cache = sanitize(raw);
    return cache;
}

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(cache));
        persistent = true;
    } catch {
        persistent = false;
    }
}

/** Os dados atuais (não mexa direto: use update). */
export function getData() {
    return load();
}

/** Muda os dados e já salva. Ex.: update((d) => { d.stats.games += 1; }) */
export function update(change) {
    change(load());
    save();
}

/** Apaga tudo e volta ao começo. */
export function resetAll() {
    cache = defaults();
    try { localStorage.removeItem(KEY); } catch { /* sem localStorage: nada a apagar */ }
}

/** false se o navegador não deixou salvar (os dados valem só até fechar a página). */
export function canPersist() {
    return persistent;
}
