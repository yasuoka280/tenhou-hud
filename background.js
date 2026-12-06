let scaleCache = null;

async function getScale() {
    if (scaleCache) return scaleCache;
    try {
        const res = await fetch('https://nodocchi.moe/s/phoenix_scale_all.js');
        const text = await res.text();
        scaleCache = JSON.parse(text);
        return scaleCache;
    } catch(e) {
        console.error('scale取得失敗:', e);
        return null;
    }
}

// ========== 鳳凰卓の詳細統計 ==========
async function getPhoenixStatus(playerId) {
    const url = `https://nodocchi.moe/api/phoenix_status.php?all=1&username=${encodeURIComponent(playerId)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
}

// ========== 鳳凰卓以外の基本成績（順位系のみ） ==========
const basicCache = new Map(); // key -> { ts, data }
const BASIC_TTL = 12 * 60 * 60 * 1000; // 12時間

async function fetchGameList(name, start) {
    let url = `https://nodocchi.moe/api/listuser.php?name=${encodeURIComponent(name)}`;
    if (start) url += `&start=${start}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    return Array.isArray(json.list) ? json.list : [];
}

function gameRank(g, name, playernum) {
    const n = playernum === 3 ? 3 : 4;
    const entries = [];
    for (let s = 1; s <= n; s++) {
        const nm = g['player' + s];
        const ptr = parseFloat(g['player' + s + 'ptr']);
        if (nm === undefined || isNaN(ptr)) return null;
        entries.push({ nm, ptr, s });
    }
    const me = entries.find(e => e.nm === name);
    if (!me) return null;
    // 同点は席順（プレイヤー番号）で上位
    entries.sort((a, b) => (b.ptr - a.ptr) || (a.s - b.s));
    return { rank: entries.indexOf(me) + 1, ptr: me.ptr };
}

function summarizeBasic(list, name, playernum, level) {
    const ranks = [0, 0, 0, 0, 0];
    let sumRank = 0;
    let sumPtr = 0;
    let total = 0;

    for (const g of list) {
        if (Number(g.playernum) !== playernum) continue;
        if (level !== null && Number(g.playerlevel) !== level) continue;
        const r = gameRank(g, name, playernum);
        if (!r) continue;
        ranks[r.rank]++;
        sumRank += r.rank;
        sumPtr += r.ptr;
        total++;
    }

    if (!total) return null;

    const r1 = ranks[1];
    const r2 = ranks[2];
    const lastRank = playernum === 3 ? 3 : 4;
    const last = ranks[lastRank];

    // 段位効率（安定段位の概算）。卓レベルごとのポイント配分で計算。
    // 例: 鳳凰4p = ((1位回数*60 + 2位回数*30) / 4位回数 - 20) / 10
    let stableRank = null;
    if (last > 0) {
        if (playernum === 4) {
            const firstPt = [20, 40, 50, 60][level] || 40;
            const secondPt = [10, 10, 20, 30][level] || 10;
            stableRank = ((r1 * firstPt + r2 * secondPt) / last - 20) / 10;
        } else {
            const firstPt = [30, 50, 70, 90][level] || 50;
            stableRank = ((r1 * firstPt) / last - 20) / 10;
        }
    }

    return {
        total,
        avgRank: sumRank / total,
        topRate: r1 / total,
        rentaiRate: (r1 + r2) / total,
        lastRate: last / total,
        avgScore: sumPtr / total,
        stableRank,
        playernum,
        level,
        room: level === null ? '全卓' : ['一般', '上級', '特上', '鳳凰'][level]
    };
}

async function getBasicStats(playerId, playernum, level) {
    const key = `${playerId}|${playernum}|${level}`;
    const cached = basicCache.get(key);
    if (cached && Date.now() - cached.ts < BASIC_TTL) return cached.data;

    const now = Math.floor(Date.now() / 1000);
    const oneYearAgo = now - 365 * 24 * 3600;

    let list = await fetchGameList(playerId, oneYearAgo);
    if (list.length < 20) {
        // 最近の対局が少ない場合は全期間から取得
        list = await fetchGameList(playerId, 0);
    }

    // まず現在の卓レベル、少なければ同じ人数の全レベルで集計
    let data = summarizeBasic(list, playerId, playernum, level);
    if (!data || data.total < 20) {
        const allLevels = summarizeBasic(list, playerId, playernum, null);
        if (allLevels && (!data || allLevels.total > data.total)) data = allLevels;
    }

    basicCache.set(key, { ts: Date.now(), data });
    return data;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'FETCH_STATS') {
        const playerId = message.playerId;

        Promise.all([
            getPhoenixStatus(playerId),
            getScale()
        ])
        .then(([data, scale]) => {
            console.log('HUD: phoenix_status', playerId,
                Array.isArray(data) ? '(データなし)' : Object.keys(data));
            sendResponse({ success: true, data: data, scale: scale });
        })
        .catch(err => {
            console.error('HUD: phoenix_status 取得失敗', playerId, err);
            sendResponse({ success: false, error: err.message });
        });

        return true;
    }

    if (message.type === 'FETCH_BASIC') {
        const { playerId, playernum, level } = message;

        getBasicStats(playerId, playernum === 3 ? 3 : 4, level == null ? 0 : level)
        .then(data => {
            console.log('HUD: 基本成績', playerId, data);
            sendResponse({ success: true, data: data });
        })
        .catch(err => {
            console.error('HUD: 基本成績 取得失敗', playerId, err);
            sendResponse({ success: false, error: err.message });
        });

        return true;
    }
});
