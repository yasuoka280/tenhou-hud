console.log('天鳳HUD起動！');

// ========== 全項目定義 ==========
const ALL_ITEMS = {
    general: {
        name: '一般',
        items: {
            fuuroC:        { label: '副露率',         higherIsBad: false, format: 'percent' },
            tobiZ:         { label: '飛び率',         higherIsBad: true,  format: 'percent' },
            nagareVT:      { label: '流局平均得点',   higherIsBad: false, format: 'raw' },
            nagaretenpaiV: { label: '流局テンパイ率', higherIsBad: false, format: 'percent' },
            kaisenC:       { label: '回線切り率',     higherIsBad: true,  format: 'percent' },
            kyoutakuVT:    { label: '平均供託',       higherIsBad: false, format: 'raw' },
        }
    },
    order: {
        name: '順位',
        items: {
            order_top_Z:          { label: 'トップ率',     higherIsBad: false, format: 'percent' },
            order_last_Z:         { label: 'ラス率',       higherIsBad: true,  format: 'percent' },
            exacta_Z:             { label: '連対率',       higherIsBad: false, format: 'percent' },
            al_nyaku_up_Z:        { label: 'AL逆転率',     higherIsBad: false, format: 'percent' },
            al_nyaku_down_Z:      { label: 'AL逆転され率', higherIsBad: true,  format: 'percent' },
            order_Z:              { label: '平均順位',     higherIsBad: true,  format: 'raw2' },
            stablerank_phoenix_X: { label: '安定段位',     higherIsBad: false, format: 'raw2' },
        }
    },
    agari: {
        name: 'アガリ',
        items: {
            agariC:   { label: '和了率',           higherIsBad: false, format: 'percent' },
            agariVT:  { label: '和了平均得点',     higherIsBad: false, format: 'raw' },
            agariVJ:  { label: '平均和了点',       higherIsBad: false, format: 'raw' },
            agariVFT: { label: '副露和了平均得点', higherIsBad: false, format: 'raw' },
            tsumoV:   { label: 'ツモ率',           higherIsBad: false, format: 'percent' },
            damaV:    { label: 'ダマ率',           higherIsBad: false, format: 'percent' },
            yakumanV: { label: '役満率',           higherIsBad: false, format: 'percent' },
        }
    },
    riichi: {
        name: 'リーチ',
        items: {
            riichC:         { label: 'リーチ率',     higherIsBad: false, format: 'percent' },
            riichsenV:      { label: 'リーチ先制率', higherIsBad: false, format: 'percent' },
            riich_seikou_V: { label: 'リーチ成功率', higherIsBad: false, format: 'percent' },
        }
    },
    houjuu: {
        name: '放銃',
        items: {
            houjuuC:              { label: '放銃率',         higherIsBad: true, format: 'percent' },
            houjuuVT:             { label: '放銃平均失点',   higherIsBad: true, format: 'raw' },
            houjuu_after_riich_V: { label: 'リーチ後放銃率', higherIsBad: true, format: 'percent' },
        }
    },
    yaku: {
        name: '役',
        items: {
            ippatsuV:  { label: '一発率',     higherIsBad: false, format: 'percent' },
            someV:     { label: '染め手率',   higherIsBad: false, format: 'percent' },
            tanyaoV:   { label: 'タンヤオ率', higherIsBad: false, format: 'percent' },
            chantaiV:  { label: 'チャンタ率', higherIsBad: false, format: 'percent' },
            toituV:    { label: '対々率',     higherIsBad: false, format: 'percent' },
            chiitoiV:  { label: '七対率',     higherIsBad: false, format: 'percent' },
            pinfuV:    { label: '平和率',     higherIsBad: false, format: 'percent' },
            sanshokuV: { label: '三色率',     higherIsBad: false, format: 'percent' },
        }
    },
    dora: {
        name: 'ドラ',
        items: {
            akaV:  { label: '平均赤',   higherIsBad: false, format: 'raw2' },
            uraV:  { label: '平均裏',   higherIsBad: false, format: 'raw2' },
            doraV: { label: '平均ドラ', higherIsBad: false, format: 'raw2' },
            nukiC: { label: '抜き率',   higherIsBad: false, format: 'percent' },
        }
    },
    other: {
        name: 'その他',
        items: {
            fuuro_minus_houjuu_C:  { label: '鳴き防御',     higherIsBad: false, format: 'percent' },
            agari_minus_houjuu_C:  { label: '和了放銃差',   higherIsBad: false, format: 'percent' },
            agari_minus_houjuu_CT: { label: '和了放銃点差', higherIsBad: false, format: 'raw' },
            shuushiCT:             { label: '局収支',       higherIsBad: false, format: 'raw' },
            rinshan_V:             { label: '嶺上率',       higherIsBad: false, format: 'percent' },
        }
    }
};

// デフォルトの表示項目（現状の8項目）
const DEFAULT_SELECTED = [
    'agariC', 'houjuuC', 'riichC', 'fuuroC',
    'fuuro_minus_houjuu_C', 'someV', 'damaV', 'stablerank_phoenix_X'
];

// ========== 設定の取得/保存 ==========
function getSettings() {
    const saved = JSON.parse(localStorage.getItem('hud-settings') || 'null');
    if (saved && Array.isArray(saved.selected)) return saved;
    return { selected: DEFAULT_SELECTED.slice() };
}

function saveSettings(settings) {
    localStorage.setItem('hud-settings', JSON.stringify(settings));
}

// キーから項目情報を取得
function findItemInfo(key) {
    for (const groupKey in ALL_ITEMS) {
        if (ALL_ITEMS[groupKey].items[key]) {
            return ALL_ITEMS[groupKey].items[key];
        }
    }
    return null;
}

// ========== ゲーム種別/プレイヤー取得 ==========
let currentPlayerNum = 4;
let currentLevel = 0; // 0:一般 1:上級 2:特上 3:鳳凰

window.addEventListener('tenhou-gametype', function(e) {
    currentPlayerNum = e.detail.playernum;
    if (typeof e.detail.level === 'number') currentLevel = e.detail.level;
});

function decodeName(n) {
    if (!n) return null;
    try { return decodeURIComponent(n); } catch (e) { return n; }
}

window.addEventListener('tenhou-players', function(e) {
    const { n0, n1, n2, n3 } = e.detail || {};

    // 再接続時の UN は1人分だけなので無視する
    if (!n0) return;

    removeAllHUD();

    // currentPlayerNum が initial value (4) の場合のみ n3 に基づいて設定、
    // tenhou-gametype で already 決定されている場合は上書きしない。
    // これにより、GOメッセージでの3人判定が優先され、誤って4人判定されるのを防ぐ。
    if (currentPlayerNum === 4) {
        currentPlayerNum = n3 ? 4 : 3;
    }

    const players = [n0, n1, n2, n3].map(decodeName);

    console.log('★プレイヤー:', players, '人数:', currentPlayerNum, '卓レベル:', currentLevel);

    players.forEach((name, i) => {
        if (name && name !== 'COM') {
            chrome.runtime.sendMessage(
                { type: 'FETCH_STATS', playerId: name },
                response => {
                    if (response && response.success && showHUD(i, name, response.data, response.scale)) {
                        return;
                    }
                    // 鳳凰卓データが無い場合は基本成績（順位系）にフォールバック
                    requestBasic(i, name);
                }
            );
        }
    });
});

window.addEventListener('tenhou-end', function() {
    removeAllHUD();
});

function removeAllHUD() {
    [0,1,2,3].forEach(i => {
        const hud = document.getElementById(`hud-${i}`);
        if (hud) {
            hud._resizeObserver && hud._resizeObserver.disconnect();
            hud.remove();
        }
    });
    const panel = document.getElementById('hud-settings-panel');
    if (panel) panel.remove();
}

// ========== HUDデータ管理 ==========
const hudDataCache = {};

function showHUD(seat, name, data, scale) {
    const statsKey = currentPlayerNum === 3 ? 's3' : 's4';
    const stats = data ? data[statsKey] : null;
    const avg = scale ? scale[statsKey] : null;

    if (!stats || !stats.agariC) {
        console.info('HUD: 鳳凰卓データなし', name, 'key=' + statsKey, 'response=', data);
        return false;
    }

    const games = stats.totalrecord || '-';
    hudDataCache[seat] = { name, stats, avg, games };
    renderHUD(seat);
    return true;
}

// 鳳凰卓データが無いときの基本成績（順位系）取得
function requestBasic(seat, name) {
    hudDataCache[seat] = { name, stats: null, avg: null, games: '-', loading: true };
    renderHUD(seat);

    chrome.runtime.sendMessage(
        { type: 'FETCH_BASIC', playerId: name, playernum: currentPlayerNum, level: currentLevel },
        response => {
            if (response && response.success && response.data) {
                showBasicHUD(seat, name, response.data);
            } else if (response && response.success) {
                showHUDError(seat, name, 'no-data');
            } else {
                console.warn('HUD: 基本成績取得失敗', name, response && response.error);
                showHUDError(seat, name, 'fetch-error');
            }
        }
    );
}

function showBasicHUD(seat, name, basic) {
    hudDataCache[seat] = { name, stats: null, avg: null, games: basic.total, basic };
    renderHUD(seat);
}

function showHUDError(seat, name, reason) {
    hudDataCache[seat] = { name, stats: null, avg: null, games: '-', error: reason || 'no-data' };
    renderHUD(seat);
}

function getHUDPosition(seat) {
    switch(seat) {
        case 0: return 'top: 62%; left: 62%;';
        case 1: return 'top: 18%; left: 62%;';
        case 2: return 'top: 18%; left: 35%;';
        case 3: return 'top: 62%; left: 35%;';
    }
}

// ========== 色/矢印計算 ==========
function calcStyle(avg, key, value, higherIsBad) {
    if (!avg || !avg[key]) return '';
    const data = avg[key].data;
    if (!data || data.length === 0) return '';

    const p10 = parseFloat(data[Math.floor(data.length * 0.10)]);
    const p20 = parseFloat(data[Math.floor(data.length * 0.20)]);
    const p80 = parseFloat(data[Math.floor(data.length * 0.80)]);
    const p90 = parseFloat(data[Math.floor(data.length * 0.90)]);

    const isBad10  = higherIsBad ? value > p90 : value < p10;
    const isBad20  = higherIsBad ? value > p80 : value < p20;
    const isGood10 = higherIsBad ? value < p10 : value > p90;
    const isGood20 = higherIsBad ? value < p20 : value > p80;

    if (isBad10 || isGood10) return `font-weight:900; font-size:1.15em; color:#FF4444;`;
    if (isBad20 || isGood20) return `color:#FFD700;`;
    return `color:#44FF44;`;
}

function getArrow(avg, key, value) {
    if (!avg || !avg[key]) return '';
    const data = avg[key].data;
    if (!data || data.length === 0) return '';

    const p20 = parseFloat(data[Math.floor(data.length * 0.20)]);
    const p80 = parseFloat(data[Math.floor(data.length * 0.80)]);
    if (value >= p20 && value <= p80) return '';

    const mean = data.reduce((sum, v) => sum + parseFloat(v), 0) / data.length;
    return value > mean ? ' ↑' : ' ↓';
}

function formatValue(value, format) {
    if (value === null || value === undefined) return '-';
    if (format === 'percent') return (value * 100).toFixed(1);
    if (format === 'raw') return Math.round(value).toString();
    if (format === 'raw2') return parseFloat(value).toFixed(2);
    return value.toString();
}

// ========== HUD描画 ==========
function renderHUD(seat) {
    const cache = hudDataCache[seat];
    if (!cache) return;

    let hud = document.getElementById(`hud-${seat}`);
    if (hud) {
        updateHUDContent(hud, seat);
        return;
    }

    const savedKey = `hud-state-${seat}`;
    const savedState = JSON.parse(localStorage.getItem(savedKey) || 'null');

    hud = document.createElement('div');
    hud.id = `hud-${seat}`;
    hud.style.cssText = `
        position: fixed;
        ${savedState
            ? `top: ${savedState.topPct}%; left: ${savedState.leftPct}%; width: ${savedState.widthPx}px; font-size: ${savedState.fontSize}px;`
            : getHUDPosition(seat) + ' width: 180px; font-size: 12px;'
        }
        background: rgba(0,0,0,0.6);
        color: white;
        padding: 8px 12px;
        border-radius: 8px;
        z-index: 9999;
        line-height: 1.8;
        border: 1px solid rgba(255,255,255,0.2);
        text-align: center;
        cursor: grab;
        overflow: hidden;
        user-select: none;
    `;

    const content = document.createElement('div');
    content.className = 'hud-content';
    hud.appendChild(content);

    // 歯車アイコン（座席0のみに表示）
    if (seat === 0) {
        const gear = document.createElement('div');
        gear.textContent = '⚙';
        gear.style.cssText = `
            position: absolute; top: 2px; right: 4px;
            cursor: pointer; font-size: 1.3em; opacity: 0.6;
            z-index: 2; padding: 2px 4px;
        `;
        gear.addEventListener('mouseenter', () => gear.style.opacity = '1');
        gear.addEventListener('mouseleave', () => gear.style.opacity = '0.6');
        gear.addEventListener('mousedown', e => { e.stopPropagation(); });
        gear.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleSettingsPanel();
        });
        hud.appendChild(gear);
    }

    // リサイズハンドル
    const corners = [
        { pos: 'top: 0; left: 0;', cursor: 'nwse-resize', id: 'nw' },
        { pos: 'top: 0; right: 0;', cursor: 'nesw-resize', id: 'ne' },
        { pos: 'bottom: 0; left: 0;', cursor: 'nesw-resize', id: 'sw' },
        { pos: 'bottom: 0; right: 0;', cursor: 'nwse-resize', id: 'se' },
    ];
    const cornerHandles = {};
    corners.forEach(({ pos, cursor, id }) => {
        const handle = document.createElement('div');
        handle.style.cssText = `position: absolute; ${pos} width: 12px; height: 12px; cursor: ${cursor}; z-index: 1;`;
        hud.appendChild(handle);
        cornerHandles[id] = handle;
    });

    const resizeHandleTop = document.createElement('div');
    resizeHandleTop.style.cssText = `position: absolute; left: 12px; top: 0; width: calc(100% - 24px); height: 6px; cursor: ns-resize;`;
    hud.appendChild(resizeHandleTop);

    const resizeHandleBottom = document.createElement('div');
    resizeHandleBottom.style.cssText = `position: absolute; left: 12px; bottom: 0; width: calc(100% - 24px); height: 6px; cursor: ns-resize;`;
    hud.appendChild(resizeHandleBottom);

    const resizeHandleLeft = document.createElement('div');
    resizeHandleLeft.style.cssText = `position: absolute; left: 0; top: 12px; width: 6px; height: calc(100% - 24px); cursor: ew-resize;`;
    hud.appendChild(resizeHandleLeft);

    const resizeHandleRight = document.createElement('div');
    resizeHandleRight.style.cssText = `position: absolute; right: 0; top: 12px; width: 6px; height: calc(100% - 24px); cursor: ew-resize;`;
    hud.appendChild(resizeHandleRight);

    function saveState() {
        const rect = hud.getBoundingClientRect();
        localStorage.setItem(savedKey, JSON.stringify({
            topPct: rect.top / window.innerHeight * 100,
            leftPct: rect.left / window.innerWidth * 100,
            widthPct: rect.width / window.innerWidth * 100,
            widthPx: rect.width,
            fontSize: parseFloat(hud.style.fontSize) || 12
        }));
    }

    let isDragging = false;
    let dragOffsetX, dragOffsetY;

    hud.addEventListener('mousedown', function(e) {
        const handles = [resizeHandleTop, resizeHandleBottom, resizeHandleLeft, resizeHandleRight, ...Object.values(cornerHandles)];
        if (handles.includes(e.target)) return;
        isDragging = true;
        dragOffsetX = e.clientX - hud.getBoundingClientRect().left;
        dragOffsetY = e.clientY - hud.getBoundingClientRect().top;
        hud.style.cursor = 'grabbing';
        e.preventDefault();
    });

    let isResizingTop = false, resizeTopStartY, resizeTopStartFontSize, resizeTopStartTop;
    resizeHandleTop.addEventListener('mousedown', function(e) {
        isResizingTop = true;
        resizeTopStartY = e.clientY;
        resizeTopStartFontSize = parseFloat(hud.style.fontSize) || 12;
        resizeTopStartTop = hud.getBoundingClientRect().top;
        e.preventDefault(); e.stopPropagation();
    });

    let isResizingBottom = false, resizeBottomStartY, resizeBottomStartFontSize;
    resizeHandleBottom.addEventListener('mousedown', function(e) {
        isResizingBottom = true;
        resizeBottomStartY = e.clientY;
        resizeBottomStartFontSize = parseFloat(hud.style.fontSize) || 12;
        e.preventDefault(); e.stopPropagation();
    });

    let isResizingLeft = false, resizeLeftStartX, resizeLeftStartW, resizeLeftStartLeft;
    resizeHandleLeft.addEventListener('mousedown', function(e) {
        isResizingLeft = true;
        resizeLeftStartX = e.clientX;
        resizeLeftStartW = hud.getBoundingClientRect().width;
        resizeLeftStartLeft = hud.getBoundingClientRect().left;
        e.preventDefault(); e.stopPropagation();
    });

    let isResizingRight = false, resizeRightStartX, resizeRightStartW;
    resizeHandleRight.addEventListener('mousedown', function(e) {
        isResizingRight = true;
        resizeRightStartX = e.clientX;
        resizeRightStartW = hud.getBoundingClientRect().width;
        e.preventDefault(); e.stopPropagation();
    });

    let activeCorner = null, cornerStartX, cornerStartY, cornerStartW, cornerStartFontSize, cornerStartLeft, cornerStartTop;
    Object.entries(cornerHandles).forEach(([id, handle]) => {
        handle.addEventListener('mousedown', function(e) {
            activeCorner = id;
            cornerStartX = e.clientX;
            cornerStartY = e.clientY;
            const rect = hud.getBoundingClientRect();
            cornerStartW = rect.width;
            cornerStartFontSize = parseFloat(hud.style.fontSize) || 12;
            cornerStartLeft = rect.left;
            cornerStartTop = rect.top;
            e.preventDefault(); e.stopPropagation();
        });
    });

    document.addEventListener('mousemove', function(e) {
        if (isDragging) {
            hud.style.left = (e.clientX - dragOffsetX) + 'px';
            hud.style.top = (e.clientY - dragOffsetY) + 'px';
            hud.style.right = 'auto';
            hud.style.bottom = 'auto';
            hud.style.transform = 'none';
        }
        if (isResizingTop) {
            const delta = e.clientY - resizeTopStartY;
            const newFontSize = Math.max(8, resizeTopStartFontSize - delta * 0.1);
            hud.style.fontSize = newFontSize + 'px';
            hud.style.top = (resizeTopStartTop + (resizeTopStartFontSize - newFontSize) * 2) + 'px';
        }
        if (isResizingBottom) {
            const delta = e.clientY - resizeBottomStartY;
            hud.style.fontSize = Math.max(8, resizeBottomStartFontSize + delta * 0.1) + 'px';
        }
        if (isResizingLeft) {
            const newWidth = Math.max(80, resizeLeftStartW - (e.clientX - resizeLeftStartX));
            hud.style.width = newWidth + 'px';
            hud.style.left = (resizeLeftStartLeft + resizeLeftStartW - newWidth) + 'px';
        }
        if (isResizingRight) {
            hud.style.width = Math.max(80, resizeRightStartW + (e.clientX - resizeRightStartX)) + 'px';
        }
        if (activeCorner) {
            const dx = e.clientX - cornerStartX;
            const dy = e.clientY - cornerStartY;
            if (activeCorner === 'se') {
                hud.style.width = Math.max(80, cornerStartW + dx) + 'px';
                hud.style.fontSize = Math.max(8, cornerStartFontSize + dy * 0.1) + 'px';
            } else if (activeCorner === 'sw') {
                const newWidth = Math.max(80, cornerStartW - dx);
                hud.style.width = newWidth + 'px';
                hud.style.left = (cornerStartLeft + cornerStartW - newWidth) + 'px';
                hud.style.fontSize = Math.max(8, cornerStartFontSize + dy * 0.1) + 'px';
            } else if (activeCorner === 'ne') {
                hud.style.width = Math.max(80, cornerStartW + dx) + 'px';
                const newFontSize = Math.max(8, cornerStartFontSize - dy * 0.1);
                hud.style.fontSize = newFontSize + 'px';
                hud.style.top = (cornerStartTop + (cornerStartFontSize - newFontSize) * 2) + 'px';
            } else if (activeCorner === 'nw') {
                const newWidth = Math.max(80, cornerStartW - dx);
                hud.style.width = newWidth + 'px';
                hud.style.left = (cornerStartLeft + cornerStartW - newWidth) + 'px';
                const newFontSize = Math.max(8, cornerStartFontSize - dy * 0.1);
                hud.style.fontSize = newFontSize + 'px';
                hud.style.top = (cornerStartTop + (cornerStartFontSize - newFontSize) * 2) + 'px';
            }
        }
    });

    document.addEventListener('mouseup', function() {
        if (isDragging) {
            isDragging = false;
            hud.style.cursor = 'grab';
            saveState();
        }
        if (isResizingTop || isResizingBottom || isResizingLeft || isResizingRight || activeCorner) {
            isResizingTop = false;
            isResizingBottom = false;
            isResizingLeft = false;
            isResizingRight = false;
            activeCorner = null;
            saveState();
        }
    });

    hud._resizeObserver = { disconnect: () => {} };
    document.body.appendChild(hud);
    updateHUDContent(hud, seat);
}

function updateHUDContent(hud, seat) {
    const cache = hudDataCache[seat];
    if (!cache) return;
    const { name, stats, avg, games } = cache;

    const content = hud.querySelector('.hud-content');
    if (!content) return;

    if (cache.loading) {
        content.innerHTML = `
            <div style="font-weight:bold; font-size:1.1em; margin-bottom:4px; color:#FFD700; text-align:center;">${name}</div>
            <div style="color:#aaa; font-size:0.95em; text-align:center;">読み込み中...</div>
        `;
        return;
    }

    if (cache.basic) {
        const b = cache.basic;
        const pct = v => (v * 100).toFixed(1) + '%';
        const rows = [
            ['対局数', b.total],
            ['平均順位', b.avgRank.toFixed(2)],
            ['トップ率', pct(b.topRate)],
            ['連対率', pct(b.rentaiRate)],
            ['ラス率', pct(b.lastRate)],
            ['平均pt', (b.avgScore >= 0 ? '+' : '') + b.avgScore.toFixed(1)],
            ['段位効率', b.stableRank == null ? '-' : b.stableRank.toFixed(2)]
        ];
        content.innerHTML = `
            <div style="font-weight:bold; font-size:1.1em; margin-bottom:2px; color:#FFD700; text-align:center;">${name}</div>
            <div style="font-size:0.72em; color:#FFB; text-align:center; margin-bottom:4px;">基本成績（${b.room}）</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:1px 8px; text-align:left; font-size:0.9em;">
                ${rows.map(([k, v]) => `<div>${k}<br><span style="color:#8CF;">${v}</span></div>`).join('')}
            </div>
        `;
        return;
    }

    if (cache.error) {
        const messages = {
            'no-data':     ['統計データなし', currentLevel === 3
                                ? '鳳凰卓のデータがありません'
                                : '上級卓以下では詳細統計がありません'],
            'no-mode':     ['この人数のデータなし', '4人打ち/3人打ちのデータがありません'],
            'fetch-error': ['統計の取得に失敗', 'コンソールを確認してください']
        };
        const [title, sub] = messages[cache.error] || messages['no-data'];
        content.innerHTML = `
            <div style="font-weight:bold; font-size:1.1em; margin-bottom:4px; color:#FFD700; text-align:center;">${name}</div>
            <div style="color:#ccc; font-size:0.95em; text-align:center;">${title}</div>
            <div style="color:#888; font-size:0.78em; text-align:center;">${sub}</div>
        `;
        return;
    }

    const settings = getSettings();
    const selectedKeys = settings.selected;

    // 各項目のHTMLを組み立て
    const itemsHtml = selectedKeys.map(key => {
        const info = findItemInfo(key);
        if (!info) return '';

        // 安定段位は常に紫色で表示（特別扱い）
        if (key === 'stablerank_phoenix_X') {
            const value = stats && stats[key] ? parseFloat(stats[key]).toFixed(2) : '-';
            return `<div>${info.label}<br><span style="color:#DDA0DD">${value}</span></div>`;
        }

        if (!stats || stats[key] === undefined || stats[key] === null) {
            return `<div>${info.label}<br><span>-</span></div>`;
        }

        const rawValue = stats[key];
        const displayValue = formatValue(rawValue, info.format);
        const style = calcStyle(avg, key, rawValue, info.higherIsBad);
        const arrow = getArrow(avg, key, rawValue);

        return `<div>${info.label}<br><span style="${style}">${displayValue}${arrow}</span></div>`;
    }).join('');

    content.innerHTML = `
        <div style="font-weight:bold; font-size:1.1em; margin-bottom:6px; color:#FFD700; text-align:center;">
            ${name} <span style="font-size:0.8em; color:#aaa">(${games})</span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:2px 8px; text-align:left;">
            ${itemsHtml}
        </div>
    `;
}

// ========== 設定パネル ==========
function toggleSettingsPanel() {
    const existing = document.getElementById('hud-settings-panel');
    if (existing) {
        existing.remove();
        return;
    }
    openSettingsPanel();
}

function openSettingsPanel() {
    const settings = getSettings();
    const panel = document.createElement('div');
    panel.id = 'hud-settings-panel';
    panel.style.cssText = `
        position: fixed;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(20,20,20,0.95);
        color: white;
        padding: 16px;
        border-radius: 8px;
        z-index: 10000;
        border: 1px solid rgba(255,255,255,0.3);
        max-height: 80vh;
        width: 600px;
        max-width: 90vw;
        overflow-y: auto;
        font-size: 10px;
        user-select: none;
        font-family: sans-serif;
    `;

    panel.innerHTML = renderSettingsPanelContent(settings);
    document.body.appendChild(panel);

    attachSettingsHandlers(panel);
}

function renderSettingsPanelContent(settings) {
    const selected = settings.selected;

    // 選択中の項目（順序付き）
    let selectedHtml = '<div style="margin-bottom:12px;"><b style="font-size:1.15em;">表示項目（上から順に表示）</b><div style="margin-top:6px;">';
    if (selected.length === 0) {
        selectedHtml += '<div style="color:#888;">項目が選択されていません</div>';
    } else {
        selected.forEach((key, idx) => {
            const info = findItemInfo(key);
            if (!info) return;
            selectedHtml += `
                <div style="display:flex; align-items:center; gap:6px; padding:3px 0;">
                    <span style="flex:1; font-size:2em;">${idx + 1}. ${info.label}</span>
                    <button data-action="up" data-key="${key}" style="padding:2px 8px; background:transparent; color:white; border:1px solid rgba(255,255,255,0.2); border-radius:4px; cursor:pointer;" ${idx === 0 ? 'disabled' : ''}>↑</button>
                    <button data-action="down" data-key="${key}" style="padding:2px 8px; background:transparent; color:white; border:1px solid rgba(255,255,255,0.2); border-radius:4px; cursor:pointer;" ${idx === selected.length - 1 ? 'disabled' : ''}>↓</button>
                    <button data-action="remove" data-key="${key}" style="padding:2px 8px; color:#FF6666; background:transparent; border:1px solid rgba(255,255,255,0.2); border-radius:4px; cursor:pointer;">×</button>
                </div>
            `;
        });
    }
    selectedHtml += '</div></div>';

    // 追加可能な項目（分類別）
    let availableHtml = '<div><b>追加できる項目</b>';
    for (const groupKey in ALL_ITEMS) {
        const group = ALL_ITEMS[groupKey];
        const available = Object.entries(group.items).filter(([k]) => !selected.includes(k));
        if (available.length === 0) continue;

        availableHtml += `<div style="margin-top:10px;"><div style="color:#FFD700; font-weight:bold; margin-bottom:4px;">${group.name}</div>`;
        availableHtml += '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:4px;">';
        available.forEach(([k, info]) => {
            availableHtml += `<button data-action="add" data-key="${k}" style="text-align:left; padding:4px 8px; background:rgba(255,255,255,0.1); color:white; border:1px solid rgba(255,255,255,0.2); border-radius:4px; cursor:pointer;">+ ${info.label}</button>`;
        });
        availableHtml += '</div></div>';
    }
    availableHtml += '</div>';

    const buttonsHtml = `
        <div style="margin-top:16px; display:flex; gap:8px; justify-content:flex-end;">
            <button data-action="reset" style="padding:6px 12px; background:#555; color:white; border:none; border-radius:4px; cursor:pointer;">デフォルトに戻す</button>
            <button data-action="close" style="padding:6px 12px; background:#44AA44; color:white; border:none; border-radius:4px; cursor:pointer;">閉じる</button>
        </div>
    `;

    return `
        <div style="position:relative; font-size:1.2em; font-weight:bold; margin-bottom:12px; text-align:center;">
            HUD表示項目の設定
            <button data-action="close" style="position:absolute; top:-4px; right:0; background:transparent; color:white; border:none; font-size:1.4em; cursor:pointer; padding:0 6px; line-height:1;">×</button>
        </div>
        ${selectedHtml}
        ${availableHtml}
        ${buttonsHtml}
    `;
}

function attachSettingsHandlers(panel) {
    panel.addEventListener('click', function(e) {
        const btn = e.target.closest('button');
        if (!btn) return;
        const action = btn.dataset.action;
        const key = btn.dataset.key;
        const settings = getSettings();

        if (action === 'up') {
            const idx = settings.selected.indexOf(key);
            if (idx > 0) {
                [settings.selected[idx - 1], settings.selected[idx]] = [settings.selected[idx], settings.selected[idx - 1]];
            }
        } else if (action === 'down') {
            const idx = settings.selected.indexOf(key);
            if (idx < settings.selected.length - 1 && idx !== -1) {
                [settings.selected[idx], settings.selected[idx + 1]] = [settings.selected[idx + 1], settings.selected[idx]];
            }
        } else if (action === 'remove') {
            settings.selected = settings.selected.filter(k => k !== key);
        } else if (action === 'add') {
            if (!settings.selected.includes(key)) settings.selected.push(key);
        } else if (action === 'reset') {
            settings.selected = DEFAULT_SELECTED.slice();
        } else if (action === 'close') {
            panel.remove();
            return;
        }

        saveSettings(settings);
        panel.innerHTML = renderSettingsPanelContent(settings);

        // 全HUDを再描画
        [0,1,2,3].forEach(i => {
            const hud = document.getElementById(`hud-${i}`);
            if (hud) updateHUDContent(hud, i);
        });
    });
}

// ========== リサイズ対応 ==========
window.addEventListener('resize', function() {
    [0,1,2,3].forEach(i => {
        const hud = document.getElementById(`hud-${i}`);
        if (!hud) return;
        const savedKey = `hud-state-${i}`;
        const savedState = JSON.parse(localStorage.getItem(savedKey) || 'null');
        if (!savedState) return;

        hud.style.left = (savedState.leftPct / 100 * window.innerWidth) + 'px';
        hud.style.top = (savedState.topPct / 100 * window.innerHeight) + 'px';
        hud.style.width = (savedState.widthPct / 100 * window.innerWidth) + 'px';
        hud.style.fontSize = savedState.fontSize + 'px';
    });
});
