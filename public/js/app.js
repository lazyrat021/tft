(() => {
  'use strict';

  const APP_VERSION = 'v1.4.0';
  const CDN_BASE = 'https://cdn.metatft.com/file/metatft';
  const STORAGE_FAVS = 'tft_quick_favs_v1';
  const STORAGE_PREFS = 'tft_quick_prefs_v2';
  const STORAGE_IMPORTED = 'tft_quick_imported_v1';
  const STORAGE_LOOKUP_PREFIX = 'tft_quick_lookup_v2_';
  const STORAGE_BUNDLE_PREFIX = 'tft_quick_bundle_v3_';

  const AUGMENT_TAG_LABELS = {
    combat: '戰鬥',
    econ: '經濟',
    items: '裝備',
    trait: '特性',
    scaling: '成長',
    misc: '策略'
  };

  const RARITY_LABELS = {
    Silver: '銀',
    Gold: '金',
    Prismatic: '彩'
  };

  const RARITY_ORDER = { Silver: 0, Gold: 1, Prismatic: 2 };
  const AUG_TIER_ORDER = { S: 0, A: 1, B: 2, C: 3, D: 4 };

  const RANK_CONFIG = {
    platinum:      { query: 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM', label: '白金+ (Plat+)' },
    emerald:       { query: 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER', label: '翡翠+ (Emerald+)' },
    diamond:       { query: 'CHALLENGER,DIAMOND,GRANDMASTER,MASTER', label: '鑽石+ (Dia+)' },
    master:        { query: 'CHALLENGER,GRANDMASTER,MASTER', label: '大師+ (Master+)' },
    grandmaster:   { query: 'CHALLENGER,GRANDMASTER', label: '宗師+ (GM+)' },
    challenger:    { query: 'CHALLENGER', label: '菁英 (Challenger)' },
    all:           { query: 'BRONZE,CHALLENGER,DIAMOND,EMERALD,GOLD,GRANDMASTER,IRON,MASTER,PLATINUM,SILVER', label: '全段位 (All)' },
    gold_only:     { query: 'GOLD', label: '僅金牌 (Gold)' },
    platinum_only: { query: 'PLATINUM', label: '僅白金 (Plat)' },
    emerald_only:  { query: 'EMERALD', label: '僅翡翠 (Emerald)' },
    diamond_only:  { query: 'DIAMOND', label: '僅鑽石 (Dia)' },
    master_only:   { query: 'MASTER', label: '僅大師 (Master)' }
  };

  // Common TFT item abbreviations for ultra-fast search
  const ITEM_ALIASES = {
    DA_InfinityEdge: 'ie 無盡 暴擊',
    DA_LastWhisper: 'lw 輕語 耳語 破甲',
    DA_GuinsoosRageblade: 'rb guinsoo 鬼索 羊刀 攻速',
    DA_SpearOfShojin: 'shojin 青龍 精進 矛 回魔',
    DA_BlueBuff: 'bb 藍霸 藍buff 回魔',
    DA_JeweledGauntlet: 'jg 法爆 珠光 手套',
    DA_RabadonsDeathcap: 'dc cap 死帽 大帽',
    DA_Bloodthirster: 'bt 嗜血 吸血',
    DA_HextechGunblade: 'gb 科技槍 吸血',
    DA_HandOfJustice: 'hoj 正義 手套',
    DA_GargoyleStoneplate: 'gargoyle 石像鬼 板甲 雙防',
    DA_WarmogsArmor: 'warmog 狂徒 好戰 血量',
    DA_SunfireCape: 'sunfire 日炎 燒傷 重創',
    DA_Morellonomicon: 'morello 黑書 鬼書 重創',
    DA_RedBuff: 'redbuff 紅霸 紅buff 重創',
    DA_BrambleVest: 'bramble 反甲 刺藤 物防',
    DA_DragonsClaw: 'dclaw 龍牙 龍爪 魔防',
    DA_TitansResolve: 'titan 泰坦',
    DA_EdgeOfNight: 'eon 夜刃 復活甲',
    DA_GiantSlayer: 'gs 巨殺 巨人殺手',
    DA_Deathblade: 'db 死刃 殺人劍',
    DA_Quicksilver: 'qss 水銀 免控',
    DA_ThiefsGloves: 'tg 偷竊 竊賊',
    DA_Guardbreaker: 'gb 破防',
    DA_AdaptiveHelm: 'helm 適應 頭盔',
    DA_Crownguard: 'crown 皇冠 護盾',
    DA_Evenshroud: 'evenshroud 薄暮 破甲',
    DA_IonicSpark: 'spark 離子 火花 減魔防',
    DA_VoidStaff: 'void 虛空 魔穿',
    DA_NashorsTooth: 'nashor 納什 納瑟',
    DA_ArchangelsStaff: 'aa 天使 大天使',
    DA_ProtectorsVow: 'vow 冰心 誓言',
    DA_SpiritVisage: 'sv 振奮 精靈',
    DA_SteraksGage: 'sterak 血手',
    DA_SteadfastHeart: 'heart 堅定'
  };

  const CORE_ITEM_CATEGORIES = {
    DA_InfinityEdge: 'AD',
    DA_LastWhisper: 'AD',
    DA_Deathblade: 'AD',
    DA_GiantSlayer: 'AD',
    DA_GuinsoosRageblade: 'AD',
    DA_Bloodthirster: 'AD',
    DA_EdgeOfNight: 'AD',
    DA_SteraksGage: 'AD',
    DA_TitansResolve: 'AD',
    DA_KrakensFury: 'AD',
    DA_StrikersFlail: 'AD',
    DA_RedBuff: 'AD',
    DA_JeweledGauntlet: 'AP',
    DA_RabadonsDeathcap: 'AP',
    DA_SpearOfShojin: 'AP',
    DA_BlueBuff: 'AP',
    DA_NashorsTooth: 'AP',
    DA_ArchangelsStaff: 'AP',
    DA_HextechGunblade: 'AP',
    DA_Morellonomicon: 'AP',
    DA_VoidStaff: 'AP',
    DA_IonicSpark: 'AP',
    DA_GargoyleStoneplate: 'TANK',
    DA_WarmogsArmor: 'TANK',
    DA_SunfireCape: 'TANK',
    DA_BrambleVest: 'TANK',
    DA_DragonsClaw: 'TANK',
    DA_ProtectorsVow: 'TANK',
    DA_SpiritVisage: 'TANK',
    DA_SteadfastHeart: 'TANK',
    DA_Crownguard: 'TANK',
    DA_Evenshroud: 'TANK',
    DA_AdaptiveHelm: 'TANK',
    DA_HandOfJustice: 'UTIL',
    DA_Quicksilver: 'UTIL',
    DA_ThiefsGloves: 'UTIL',
    DA_Guardbreaker: 'UTIL'
  };

  const state = {
    bundle: null,
    tab: 'comps',
    search: '',
    rank: 'platinum',
    days: 3,
    lang: 'zh',
    tier: 'ALL',
    levelling: 'ALL',
    sort: 'avg',
    prevSortBeforeMatch: 'avg',
    hideConditional: false,
    compact: false,
    onlyMatching: false,
    expandedIds: new Set(),
    favorites: new Set(),
    lookupMode: 'core', // 'core' | 'emblem'
    coreCategory: 'ALL', // 'ALL' | 'AD' | 'AP' | 'TANK' | 'UTIL'
    pickerFilter: '',
    selectedCoreItems: new Set(),
    selectedEmblems: {}, // { emblemApiName: count }
    emblemTraitMap: new Map(), // emblemApiName -> traitApiName
    selectedBaseComponent: '',
    selectedRecipeItem: '',
    selectedCost: 'ALL',
    selectedUnit: '',
    augView: 'tierlist', // 'tierlist' | 'table'
    augRarity: 'ALL',
    augStage: 'ALL',
    augTier: 'ALL',
    augTag: 'ALL',
    augSearch: '',
    augTableSort: { col: 'tier', dir: 1 },
    selectedAugment: '',
    deferredPrompt: null
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function loadPrefs() {
    try {
      const favs = JSON.parse(localStorage.getItem(STORAGE_FAVS) || '[]');
      state.favorites = new Set(Array.isArray(favs) ? favs : []);
    } catch {}
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_PREFS) || '{}');
      if (p.rank && RANK_CONFIG[p.rank]) state.rank = p.rank;
      if (p.days) state.days = Number(p.days) || 3;
      if (p.lang) state.lang = p.lang;
      if (typeof p.compact === 'boolean') state.compact = p.compact;
      if (typeof p.hideConditional === 'boolean') state.hideConditional = p.hideConditional;
    } catch {}
    $('rankSelect').value = state.rank;
    document.querySelectorAll('[data-elo]').forEach((b) => b.classList.toggle('active', b.dataset.elo === state.rank));
    $('daysSelect').value = String(state.days);
    $('langSelect').value = state.lang;
    $('sortSelect').value = state.sort;
    document.body.classList.toggle('compact-mode', state.compact);
    $('compactToggleBtn').classList.toggle('active', state.compact);
    $('conditionalToggleBtn').classList.toggle('active', state.hideConditional);
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_FAVS, JSON.stringify([...state.favorites]));
      localStorage.setItem(STORAGE_PREFS, JSON.stringify({
        rank: state.rank,
        days: state.days,
        lang: state.lang,
        compact: state.compact,
        hideConditional: state.hideConditional
      }));
    } catch {}
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function champIconUrl(apiName) {
    return `${CDN_BASE}/champions/${String(apiName || '').toLowerCase()}.png`;
  }

  function itemIconUrl(apiName) {
    return `${CDN_BASE}/items/${String(apiName || '').toLowerCase()}.png`;
  }

  function traitIconUrl(apiName) {
    return `${CDN_BASE}/traits/${String(apiName || '').toLowerCase()}.png`;
  }

  function augmentIconUrl(apiName) {
    return `${CDN_BASE}/augments/${String(apiName || '').toLowerCase()}.png`;
  }

  function getAugment(apiName) {
    return state.bundle?.lookup?.augments?.[apiName] || {
      apiName,
      name: apiName.replace(/^DA_/, ''),
      en_name: apiName.replace(/^DA_/, ''),
      desc: '',
      rarity: 'Gold',
      rounds: [],
      tags: [],
      associatedTraits: []
    };
  }

  function getUnit(apiName) {
    return state.bundle?.lookup?.units?.[apiName] || {
      apiName,
      name: apiName.replace(/^DA_/, '').replace(/19$/, ''),
      en_name: apiName.replace(/^DA_/, '').replace(/19$/, ''),
      cost: 1,
      traits: [],
      traitNames: []
    };
  }

  function getItem(apiName) {
    return state.bundle?.lookup?.items?.[apiName] || {
      apiName,
      name: apiName.replace(/^DA_/, ''),
      en_name: apiName.replace(/^DA_/, ''),
      composition: [],
      desc: '',
      isComponent: false
    };
  }

  function getTrait(apiName) {
    return state.bundle?.lookup?.traits?.[apiName] || {
      apiName,
      name: apiName.replace(/^DA_/, '').replace(/19$/, ''),
      en_name: apiName.replace(/^DA_/, '').replace(/19$/, ''),
      effects: []
    };
  }

  function labelOf(obj) {
    if (!obj) return '';
    const zh = obj.name || obj.en_name || obj.apiName || '';
    const en = obj.en_name || obj.name || obj.apiName || '';
    if (state.lang === 'en') return en;
    if (state.lang === 'bi' && zh !== en) return `${zh} (${en})`;
    return zh;
  }

  function compDisplayTitle(comp) {
    const parts = comp.nameParts || [];
    if (parts.length === 0) {
      return { primary: comp.nameString || comp.id, secondary: '' };
    }
    const zhParts = [];
    const enParts = [];
    for (const p of parts) {
      const ref = p.type === 'trait' ? getTrait(p.name) : getUnit(p.name);
      zhParts.push(ref.name || p.name);
      enParts.push(ref.en_name || ref.name || p.name);
    }
    const zh = zhParts.join(' ');
    const en = enParts.join(' ');
    if (state.lang === 'en') return { primary: en, secondary: zh !== en ? zh : '' };
    if (state.lang === 'bi') return { primary: zh, secondary: en !== zh ? en : '' };
    return { primary: zh, secondary: en !== zh ? en : '' };
  }

  function formatLevelling(lev) {
    if (!lev) return { label: 'Standard', cls: '' };
    const low = lev.toLowerCase();
    if (low.includes('fast 8')) return { label: 'Fast 8', cls: 'tag-fast8' };
    if (low.includes('fast 9')) return { label: 'Fast 9', cls: 'tag-fast9' };
    if (low.includes('lvl 5')) return { label: 'Lv 5 賭狗', cls: 'tag-reroll' };
    if (low.includes('lvl 6')) return { label: 'Lv 6 賭狗', cls: 'tag-reroll' };
    if (low.includes('lvl 7')) return { label: 'Lv 7 賭狗', cls: 'tag-reroll' };
    return { label: lev, cls: '' };
  }

  function avgClass(avg) {
    if (avg <= 4.25) return 'avg-great';
    if (avg <= 4.48) return 'avg-good';
    if (avg <= 4.70) return 'avg-mid';
    return 'avg-poor';
  }

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add('hidden'), 2400);
  }

  // ==================== CORE ITEMS & TRAIT EMBLEMS MATCHING ENGINE ====================
  function buildEmblemTraitMap() {
    state.emblemTraitMap = new Map();
    const items = Object.values(state.bundle?.lookup?.items || {});
    const traits = Object.values(state.bundle?.lookup?.traits || {});
    const traitByLower = new Map(traits.map((t) => [t.apiName.toLowerCase(), t.apiName]));

    for (const it of items) {
      if (!isEmblemItem(it)) continue;
      const cand = it.apiName.replace(/_Emblem$/i, '').toLowerCase();
      let matched = traitByLower.get(cand);
      if (!matched) {
        const cleanZh = (it.name || '').replace(/徽章|紋章/g, '').trim().toLowerCase();
        const cleanEn = (it.en_name || '').replace(/\s*Emblem$/i, '').trim().toLowerCase();
        const found = traits.find((t) =>
          (t.name && t.name.toLowerCase() === cleanZh) ||
          (t.en_name && t.en_name.toLowerCase() === cleanEn)
        );
        if (found) matched = found.apiName;
      }
      if (matched) state.emblemTraitMap.set(it.apiName, matched);
    }
  }

  function isEmblemItem(it) {
    if (!it) return false;
    return /Emblem/i.test(it.apiName || '') || /徽章|紋章/.test(it.name || '');
  }

  function getCoreItemsList() {
    const items = Object.values(state.bundle?.lookup?.items || {});
    return items
      .filter((it) =>
        it.composition &&
        it.composition.length === 2 &&
        !isEmblemItem(it) &&
        !/Tacticians/i.test(it.apiName)
      )
      .sort((a, b) => {
        const catOrder = { AD: 0, AP: 1, TANK: 2, UTIL: 3 };
        const ca = catOrder[CORE_ITEM_CATEGORIES[a.apiName] || 'UTIL'] ?? 3;
        const cb = catOrder[CORE_ITEM_CATEGORIES[b.apiName] || 'UTIL'] ?? 3;
        if (ca !== cb) return ca - cb;
        return (a.name || a.apiName).localeCompare(b.name || b.apiName, 'zh-Hant');
      });
  }

  function getEmblemItemsList() {
    const items = Object.values(state.bundle?.lookup?.items || {});
    return items
      .filter((it) => isEmblemItem(it))
      .sort((a, b) => {
        const craftA = (a.composition && a.composition.length === 2) ? 0 : 1;
        const craftB = (b.composition && b.composition.length === 2) ? 0 : 1;
        if (craftA !== craftB) return craftA - craftB;
        return (a.name || a.apiName).localeCompare(b.name || b.apiName, 'zh-Hant');
      });
  }

  function getSelectedEmblemCount() {
    return Object.values(state.selectedEmblems).reduce((a, b) => a + b, 0);
  }

  function hasAnyLookupFilter() {
    return state.selectedCoreItems.size > 0 || getSelectedEmblemCount() > 0;
  }

  function syncAutoMatchSort(hadBefore) {
    const hasNow = hasAnyLookupFilter();
    if (!hadBefore && hasNow && state.sort !== 'match') {
      state.prevSortBeforeMatch = state.sort;
      state.sort = 'match';
      $('sortSelect').value = 'match';
    } else if (hadBefore && !hasNow && state.sort === 'match') {
      state.sort = state.prevSortBeforeMatch || 'tier';
      $('sortSelect').value = state.sort;
    }
  }

  function evaluateCompFit(comp) {
    const coreTotal = state.selectedCoreItems.size;
    const emblemEntries = Object.entries(state.selectedEmblems).filter(([, cnt]) => cnt > 0);
    const emblemTotal = emblemEntries.reduce((sum, [, cnt]) => sum + cnt, 0);

    if (coreTotal === 0 && emblemTotal === 0) {
      return {
        score: 0,
        coreMatched: 0,
        coreTotal: 0,
        emblemMatched: 0,
        emblemTotal: 0,
        matchedItems: new Set(),
        matchedTraits: new Set(),
        matchedTraitLabels: []
      };
    }

    const buildItems = new Set();
    for (const b of (comp.builds || [])) {
      for (const iApi of (b.items || [])) buildItems.add(iApi);
    }
    const topItemSet = new Set((comp.topItems || []).map((ti) => ti.itemName));

    let coreScore = 0;
    let coreMatched = 0;
    const matchedItems = new Set();
    for (const iApi of state.selectedCoreItems) {
      if (buildItems.has(iApi)) {
        coreScore += 3.2;
        coreMatched += 1;
        matchedItems.add(iApi);
      } else if (topItemSet.has(iApi)) {
        coreScore += 1.8;
        coreMatched += 1;
        matchedItems.add(iApi);
      }
    }

    // Trait & Emblem matching
    const compTraitMap = new Map((comp.traits || []).map((t) => [t.apiName, t.tier || 1]));
    const primaryTraitSet = new Set((comp.nameParts || []).filter((p) => p.type === 'trait').map((p) => p.name));
    const unitTraitCounts = new Map();
    for (const uApi of (comp.units || [])) {
      const u = getUnit(uApi);
      for (const tApi of (u.traits || [])) {
        unitTraitCounts.set(tApi, (unitTraitCounts.get(tApi) || 0) + 1);
      }
    }

    let emblemScore = 0;
    let emblemMatched = 0;
    const matchedTraits = new Set();
    const matchedTraitLabels = [];

    for (const [eApi, qty] of emblemEntries) {
      const tApi = state.emblemTraitMap.get(eApi);
      const hasEmblemInMeta = buildItems.has(eApi) || topItemSet.has(eApi);
      const activeTier = tApi ? (compTraitMap.get(tApi) || 0) : 0;
      const unitHits = tApi ? (unitTraitCounts.get(tApi) || 0) : 0;

      let perEmblem = 0;
      if (activeTier > 0) {
        perEmblem += 4.5 + Math.min(activeTier, 4) * 0.45;
        if (primaryTraitSet.has(tApi)) perEmblem += 1.6;
      } else if (unitHits > 0) {
        perEmblem += 1.8 + Math.min(unitHits, 3) * 0.35;
      }
      if (hasEmblemInMeta) {
        perEmblem += 3.5;
        matchedItems.add(eApi);
      }

      if (perEmblem > 0) {
        emblemScore += perEmblem * qty;
        emblemMatched += qty;
        if (tApi) {
          matchedTraits.add(tApi);
          matchedTraitLabels.push(labelOf(getTrait(tApi)));
        } else {
          matchedTraitLabels.push(labelOf(getItem(eApi)).replace(/徽章|紋章|\s*Emblem/gi, ''));
        }
      }
    }

    // Extra synergy bonus when multiple chosen emblems fit together
    if (emblemTotal >= 2 && emblemMatched === emblemTotal) {
      emblemScore += 3.0;
    }

    return {
      score: Math.round((coreScore + emblemScore) * 100) / 100,
      coreMatched,
      coreTotal,
      emblemMatched,
      emblemTotal,
      matchedItems,
      matchedTraits,
      matchedTraitLabels
    };
  }

  // ==================== CLIENT-SIDE DIRECT METATFT FETCHER ====================
  function compactLookupData(raw, safeSet) {
    const units = {};
    for (const u of (raw.units || [])) {
      if (!u.apiName) continue;
      units[u.apiName] = {
        apiName: u.apiName,
        name: u.name || u.apiName,
        en_name: u.en_name || u.name || u.apiName,
        cost: u.cost != null ? Number(u.cost) : 1,
        traits: Array.isArray(u.traitApiNames) ? u.traitApiNames : [],
        traitNames: Array.isArray(u.traits) ? u.traits : [],
        role: u.role || ''
      };
    }

    const items = {};
    const components = [];
    for (const it of (raw.items || [])) {
      if (!it.apiName) continue;
      const compArr = Array.isArray(it.composition) ? it.composition : [];
      const isComp = it.apiName.includes('Component_') || it.isComponent === true;
      const cleanDesc = it.desc
        ? String(it.desc).replace(/<[^>]+>/g, '').replace(/\{[^}]+\}/g, '').replace(/\r\n/g, '\n').trim()
        : '';
      items[it.apiName] = {
        apiName: it.apiName,
        name: it.name || it.apiName,
        en_name: it.en_name || it.name || it.apiName,
        composition: compArr,
        desc: cleanDesc,
        isComponent: isComp,
        unique: Boolean(it.unique)
      };
      if (isComp) components.push(it.apiName);
    }

    const traits = {};
    for (const tr of (raw.traits || [])) {
      if (!tr.apiName) continue;
      traits[tr.apiName] = {
        apiName: tr.apiName,
        name: tr.name || tr.apiName,
        en_name: tr.en_name || tr.name || tr.apiName,
        effects: (tr.effects || []).map((ef) => ({
          minUnits: ef.minUnits != null ? Number(ef.minUnits) : 1,
          style: ef.style != null ? Number(ef.style) : 1
        }))
      };
    }

    const augments = {};
    for (const ag of (raw.augments || [])) {
      if (!ag.apiName) continue;
      const cleanDesc = ag.desc
        ? String(ag.desc).replace(/<[^>]+>/g, '').replace(/\{[^}]+\}/g, '').replace(/\r\n/g, '\n').trim()
        : '';
      augments[ag.apiName] = {
        apiName: ag.apiName,
        name: ag.name || ag.apiName,
        en_name: ag.en_name || ag.name || ag.apiName,
        desc: cleanDesc,
        rarity: ag.rarity || 'Gold',
        rounds: Array.isArray(ag.rounds) ? ag.rounds : [],
        tags: Array.isArray(ag.manual_tags) ? ag.manual_tags : [],
        associatedTraits: Array.isArray(ag.associatedTraits) ? ag.associatedTraits : []
      };
    }

    return {
      set: safeSet,
      patch: raw._metadata?.patch || 'current',
      generated: new Date().toISOString(),
      units,
      items,
      traits,
      augments,
      components
    };
  }

  async function fetchDirectLookup(tftSet, force = false) {
    const safeSet = String(tftSet || 'TFTSet19').replace(/[^A-Za-z0-9_]/g, '') || 'TFTSet19';
    const cacheKey = `${STORAGE_LOOKUP_PREFIX}${safeSet}`;
    if (!force) {
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (cached && cached.ts && Date.now() - cached.ts < 6 * 60 * 60 * 1000 && cached.data?.units) {
          return cached.data;
        }
      } catch {}
    }
    const resp = await fetch(`https://data.metatft.com/lookups/${safeSet}_latest_zh_tw.json`);
    if (!resp.ok) throw new Error(`Lookup HTTP ${resp.status}`);
    const raw = await resp.json();
    const compact = compactLookupData(raw, safeSet);
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: compact }));
    } catch {}
    return compact;
  }

  function normalizeDirectPayload(compsRaw, statsRaw, unitItemsRaw, augTiersRaw, lookup, source, rankLabel, days = 2, warning = '') {
    const dataNode = compsRaw?.results?.data || {};
    const tftSet = dataNode.tft_set || compsRaw?.tft_set || 'TFTSet19';

    const statsMap = new Map();
    let totalGames = 0;
    if (Array.isArray(statsRaw?.results)) {
      for (const row of statsRaw.results) {
        if (!row.cluster) {
          if (Array.isArray(row.places) && row.places.length > 0) totalGames = Number(row.places[0]) || 0;
          continue;
        }
        statsMap.set(String(row.cluster), row);
      }
    }
    if (totalGames <= 0 && compsRaw?.results?.games) totalGames = Number(compsRaw.results.games) || 0;
    if (totalGames <= 0) totalGames = 100000;

    const details = dataNode.cluster_details || {};
    const comps = [];
    for (const c of Object.values(details)) {
      const cid = String(c.Cluster);
      const units = c.units_string
        ? c.units_string.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
      const unitSet = new Set(units);

      const traits = [];
      if (c.traits_string) {
        for (const rawT of c.traits_string.split(',').map((s) => s.trim()).filter(Boolean)) {
          const idx = rawT.lastIndexOf('_');
          if (idx > 0) {
            traits.push({ apiName: rawT.slice(0, idx), tier: parseInt(rawT.slice(idx + 1), 10) || 1 });
          } else {
            traits.push({ apiName: rawT, tier: 1 });
          }
        }
      }

      const stars = (c.stars || []).filter((s) => unitSet.has(s));

      let count = 0;
      let avg = 4.5;
      let top4 = 0.5;
      let win = 0.125;
      let pick = 0.01;

      const st = statsMap.get(cid);
      if (st && Array.isArray(st.places) && st.places.length >= 8) {
        let sumCount = 0;
        let weighted = 0;
        for (let i = 0; i < 8; i++) {
          const v = Number(st.places[i]) || 0;
          sumCount += v;
          weighted += v * (i + 1);
        }
        if (sumCount > 0) {
          count = sumCount;
          avg = Math.round((weighted / sumCount) * 100) / 100;
          top4 = Math.round(((Number(st.places[0]) + Number(st.places[1]) + Number(st.places[2]) + Number(st.places[3])) / sumCount) * 10000) / 10000;
          win = Math.round((Number(st.places[0]) / sumCount) * 10000) / 10000;
          pick = Math.round(((sumCount / totalGames) * 8) * 10000) / 10000;
        }
      } else if (c.overall) {
        count = Number(c.overall.count) || 0;
        avg = Math.round((Number(c.overall.avg) || 4.5) * 100) / 100;
        pick = totalGames > 0 ? Math.round(((count / totalGames) * 8) * 10000) / 10000 : 0.05;
        top4 = Math.round(Math.max(0.15, Math.min(0.85, 0.5 + (4.5 - avg) * 0.22)) * 10000) / 10000;
        win = Math.round(Math.max(0.02, Math.min(0.45, 0.125 + (4.5 - avg) * 0.09)) * 10000) / 10000;
      }

      const builds = (c.builds || []).map((b) => ({
        unit: b.unit,
        items: Array.isArray(b.buildName) ? b.buildName : [],
        avg: b.avg != null ? Math.round(Number(b.avg) * 100) / 100 : avg,
        count: Number(b.count) || 0,
        placeChange: b.place_change != null ? Math.round(Number(b.place_change) * 100) / 100 : 0
      }));

      const topItems = (c.top_itemNames || []).map((ti) => ({
        itemName: ti.itemNames,
        avg: ti.avg != null ? Math.round(Number(ti.avg) * 100) / 100 : avg,
        pcnt: ti.pcnt != null ? Math.round(Number(ti.pcnt) * 1000) / 1000 : 0,
        count: Number(ti.count) || 0
      }));

      const nameParts = (c.name || []).map((np) => ({ name: np.name, type: np.type }));
      const isConditional = /HeroAugment/i.test(c.name_string || '') || pick < 0.06;
      const score = Math.round(((4.5 - avg) + Math.min(pick, 1.2) * 0.18) * 1000) / 1000;
      let tier = 'C';
      if (avg <= 4.24 && pick >= 0.10) tier = 'S';
      else if (avg <= 4.44 && pick >= 0.05) tier = 'A';
      else if (avg <= 4.66) tier = 'B';

      comps.push({
        id: cid,
        nameParts,
        nameString: c.name_string || '',
        isConditional,
        units,
        stars,
        traits,
        builds,
        topItems,
        levelling: c.levelling || 'Standard',
        difficulty: c.difficulty != null ? Math.round(Number(c.difficulty) * 1000) / 1000 : 0,
        stats: { avg, top4, win, pick, count, score, tier }
      });
    }

    const tierOrder = { S: 0, A: 1, B: 2, C: 3 };
    comps.sort((a, b) => (tierOrder[a.stats.tier] - tierOrder[b.stats.tier]) || (a.stats.avg - b.stats.avg));

    const unitItems = {};
    if (unitItemsRaw?.units) {
      for (const [k, uVal] of Object.entries(unitItemsRaw.units)) {
        unitItems[k] = {
          unit: k,
          avg: uVal.avg != null ? Math.round(Number(uVal.avg) * 100) / 100 : 4.5,
          pick: uVal.pick != null ? Math.round(Number(uVal.pick) * 10000) / 10000 : 0,
          count: Number(uVal.count) || 0,
          items: (uVal.items || []).slice(0, 10).map((x) => x.itemName)
        };
      }
    }

    const augmentTiers = {
      updated: augTiersRaw?.updated || null,
      author: augTiersRaw?.content?.author?.gameName || 'MetaTFT',
      tiers: { S: [], A: [], B: [], C: [], D: [] }
    };
    for (const row of (augTiersRaw?.content?.content?.tierList || [])) {
      if (!row.label) continue;
      augmentTiers.tiers[row.label] = (row.content || []).map((x) => x.id).filter(Boolean);
    }

    return {
      meta: {
        source,
        warning,
        tftSet,
        rank: rankLabel,
        days,
        totalGames,
        compCount: comps.length,
        fetchedAt: new Date().toISOString(),
        metatftUpdated: compsRaw?.updated || null
      },
      comps,
      unitItems,
      augmentTiers,
      lookup
    };
  }

  async function fetchDirectFromMetaTFT(rankKey, days = 3, force = false) {
    const rankCfg = RANK_CONFIG[rankKey] || RANK_CONFIG.platinum;
    const cacheKey = `${STORAGE_BUNDLE_PREFIX}${rankKey}_d${days}`;

    if (!force) {
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (cached && cached.ts && Date.now() - cached.ts < 10 * 60 * 1000 && cached.data?.comps?.length) {
          cached.data.meta.source = 'cached';
          return cached.data;
        }
      } catch {}
    }

    const statsUrl = `https://api-hc.metatft.com/tft-comps-api/comps_stats?queue=1100&patch=current&days=${days}&rank=${encodeURIComponent(rankCfg.query)}&permit_filter_adjustment=true`;
    const [compsRes, statsRes, unitItemsRes, augTiersRes] = await Promise.all([
      fetch('https://api-hc.metatft.com/tft-comps-api/comps_data'),
      fetch(statsUrl).catch(() => null),
      fetch('https://api-hc.metatft.com/tft-comps-api/unit_items_processed').catch(() => null),
      fetch('https://api-hc.metatft.com/tft-stat-api/augments_tiers').catch(() => null)
    ]);

    if (!compsRes.ok) throw new Error(`MetaTFT comps_data HTTP ${compsRes.status}`);
    const compsRaw = await compsRes.json();
    const statsRaw = statsRes && statsRes.ok ? await statsRes.json().catch(() => null) : null;
    const unitItemsRaw = unitItemsRes && unitItemsRes.ok ? await unitItemsRes.json().catch(() => null) : null;
    const augTiersRaw = augTiersRes && augTiersRes.ok ? await augTiersRes.json().catch(() => null) : null;

    const tftSet = compsRaw?.results?.data?.tft_set || 'TFTSet19';
    const lookup = await fetchDirectLookup(tftSet, false);
    const bundle = normalizeDirectPayload(compsRaw, statsRaw, unitItemsRaw, augTiersRaw, lookup, 'live', rankCfg.label, days);

    try {
      localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: bundle }));
    } catch {}
    return bundle;
  }

  function isLocalhostHost() {
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1';
  }

  // ==================== DATA LOADING ====================
  async function loadBundle({ force = false } = {}) {
    const badge = $('sourceBadge');
    badge.className = 'pill pill-loading';
    badge.textContent = force ? '同步中...' : '載入中...';
    $('refreshBtn').disabled = true;

    let data = null;
    let clientFallbackNote = '';

    // 1. Check browser-stored manual import unless forcing live sync
    if (!force) {
      try {
        const localImp = localStorage.getItem(STORAGE_IMPORTED);
        if (localImp) {
          const parsed = JSON.parse(localImp);
          if (parsed && parsed.comps && parsed.lookup) {
            data = parsed;
          }
        }
      } catch {}
    }

    // 2. If running on localhost, try local PowerShell proxy first
    if (!data && isLocalhostHost()) {
      try {
        const qs = new URLSearchParams({
          rank: state.rank,
          days: String(state.days),
          force: force ? '1' : '0'
        });
        const resp = await fetch(`./api/bundle?${qs.toString()}`);
        if (resp.ok) {
          data = await resp.json();
        }
      } catch {}
    }

    // 3. Browser direct live sync from MetaTFT (works directly on GitHub Pages with no localhost!)
    if (!data) {
      try {
        data = await fetchDirectFromMetaTFT(state.rank, state.days, force);
      } catch (directErr) {
        // 4. Static pre-built snapshot fallback (kept fresh by GitHub Actions)
        const candidates = [`./data/bundle-${state.rank}.json`, './data/fallback-bundle.json'];
        for (const url of candidates) {
          try {
            const fb = await fetch(url);
            if (fb.ok) {
              data = await fb.json();
              data.meta = data.meta || {};
              data.meta.source = 'offline-fallback';
              clientFallbackNote = `目前無法直連 MetaTFT（${directErr.message}），已自動載入內建快照資料。`;
              break;
            }
          } catch {}
        }

        if (!data) {
          $('compsList').innerHTML = `<div class="empty-state">無法載入資料：${esc(directErr.message)}<br/>請確認網路連線，或點擊上方「⇅ 匯入」載入備份 JSON。</div>`;
          badge.className = 'pill pill-fallback';
          badge.textContent = '載入失敗';
          $('refreshBtn').disabled = false;
          return;
        }
      }
    }

    state.bundle = data;
    buildEmblemTraitMap();
    buildSearchIndex();
    updateHeaderMeta(clientFallbackNote);
    renderLookupPickers();
    renderComps();
    initItemsViewIfNeeded();
    if (state.tab === 'items') renderItemsView();
    if (state.tab === 'augments') renderAugmentsView();
    $('refreshBtn').disabled = false;

    if (force) {
      showToast(`已更新 ${data.comps?.length || 0} 套最新陣容資料！`);
    }
  }

  function buildSearchIndex() {
    if (!state.bundle?.comps) return;
    for (const comp of state.bundle.comps) {
      const tokens = [comp.nameString || '', comp.levelling || '', comp.stats?.tier || ''];
      for (const p of (comp.nameParts || [])) {
        const ref = p.type === 'trait' ? getTrait(p.name) : getUnit(p.name);
        tokens.push(ref.name, ref.en_name);
      }
      for (const uApi of (comp.units || [])) {
        const u = getUnit(uApi);
        tokens.push(u.name, u.en_name, uApi);
      }
      for (const t of (comp.traits || [])) {
        const tr = getTrait(t.apiName);
        tokens.push(tr.name, tr.en_name);
      }
      const itemSet = new Set();
      for (const b of (comp.builds || [])) {
        for (const iApi of (b.items || [])) itemSet.add(iApi);
      }
      for (const ti of (comp.topItems || [])) itemSet.add(ti.itemName);
      for (const iApi of itemSet) {
        const it = getItem(iApi);
        tokens.push(it.name, it.en_name, ITEM_ALIASES[iApi] || '');
      }
      comp._searchText = tokens.filter(Boolean).join(' ').toLowerCase();
    }
  }

  function updateHeaderMeta(extraWarning = '') {
    const meta = state.bundle?.meta || {};
    $('setBadge').textContent = (meta.tftSet || 'TFT').replace('TFT', '');

    const badge = $('sourceBadge');
    const src = meta.source || 'live';
    if (src === 'live') {
      badge.className = 'pill pill-live';
      badge.textContent = '● LIVE 即時';
    } else if (src === 'cached') {
      badge.className = 'pill pill-cached';
      badge.textContent = '● 本機快取';
    } else if (src === 'imported') {
      badge.className = 'pill pill-imported';
      badge.textContent = '● 手動匯入';
    } else {
      badge.className = 'pill pill-fallback';
      badge.textContent = '● 備援快取';
    }

    const updated = meta.fetchedAt ? new Date(meta.fetchedAt).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }) : '';
    const gamesTxt = meta.totalGames ? `${Number(meta.totalGames).toLocaleString()} 場統計` : '';
    $('metaSubtext').textContent = [meta.rank || '', gamesTxt, updated ? `更新 ${updated}` : ''].filter(Boolean).join(' · ');

    const warn = meta.warning || extraWarning;
    const banner = $('warningBanner');
    if (warn) {
      banner.textContent = `⚠ ${warn}`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  // ==================== CORE ITEMS & EMBLEMS PICKERS ====================
  function getStandardComponents() {
    const list = state.bundle?.lookup?.components || [];
    // Sort standard 8 first, then Spatula / FryingPan
    return [...list].sort((a, b) => {
      const specialA = /Spatula|FryingPan/i.test(a) ? 1 : 0;
      const specialB = /Spatula|FryingPan/i.test(b) ? 1 : 0;
      if (specialA !== specialB) return specialA - specialB;
      return a.localeCompare(b);
    });
  }

  function renderLookupPickers() {
    const coreCount = state.selectedCoreItems.size;
    const emblemCount = getSelectedEmblemCount();
    const totalSelected = coreCount + emblemCount;

    const coreBadge = $('coreCountBadge');
    coreBadge.textContent = String(coreCount);
    coreBadge.classList.toggle('hidden', coreCount === 0);

    const embBadge = $('emblemCountBadge');
    embBadge.textContent = String(emblemCount);
    embBadge.classList.toggle('hidden', emblemCount === 0);

    $('clearLookupBtn').classList.toggle('hidden', totalSelected === 0);
    $('coreCategoryChips').classList.toggle('hidden', state.lookupMode !== 'core');
    $('coreItemPicker').classList.toggle('hidden', state.lookupMode !== 'core');
    $('emblemPicker').classList.toggle('hidden', state.lookupMode !== 'emblem');

    // Selected tray
    const tray = $('selectedTray');
    if (totalSelected > 0) {
      tray.classList.remove('hidden');
      const chips = [];
      for (const api of state.selectedCoreItems) {
        const it = getItem(api);
        chips.push(`
          <button class="craftable-icon-chip selected-chip-core" data-remove-core="${esc(api)}" data-tip-item="${esc(api)}" type="button" title="點擊移除">
            <img src="${itemIconUrl(api)}" alt="${esc(it.name)}" />
            <span>${esc(labelOf(it))}</span>
            <span class="selected-chip-x">✕</span>
          </button>
        `);
      }
      for (const [api, cnt] of Object.entries(state.selectedEmblems)) {
        if (!cnt) continue;
        const it = getItem(api);
        chips.push(`
          <button class="craftable-icon-chip selected-chip-emblem" data-remove-emblem="${esc(api)}" data-tip-item="${esc(api)}" type="button" title="點擊移除">
            <img src="${itemIconUrl(api)}" alt="${esc(it.name)}" />
            <span>${esc(labelOf(it))}${cnt > 1 ? ` ×${cnt}` : ''}</span>
            <span class="selected-chip-x">✕</span>
          </button>
        `);
      }
      $('selectedTrayChips').innerHTML = chips.join('');
    } else {
      tray.classList.add('hidden');
    }

    const pf = state.pickerFilter.trim().toLowerCase();

    // Render Core Items Picker
    if (state.lookupMode === 'core') {
      const coreItems = getCoreItemsList().filter((it) => {
        if (state.coreCategory !== 'ALL') {
          const cat = CORE_ITEM_CATEGORIES[it.apiName] || 'UTIL';
          if (cat !== state.coreCategory) return false;
        }
        if (pf) {
          const hay = `${it.name} ${it.en_name} ${ITEM_ALIASES[it.apiName] || ''}`.toLowerCase();
          if (!hay.includes(pf)) return false;
        }
        return true;
      });

      $('coreItemPicker').innerHTML = coreItems.map((it) => {
        const sel = state.selectedCoreItems.has(it.apiName);
        return `
          <button class="comp-item-btn ${sel ? 'selected' : ''}"
                  data-core-api="${esc(it.apiName)}"
                  data-tip-item="${esc(it.apiName)}"
                  type="button">
            <img src="${itemIconUrl(it.apiName)}" alt="${esc(it.name)}" loading="lazy" />
            <span>${esc(labelOf(it))}</span>
            ${sel ? '<span class="comp-count-badge">✓</span>' : ''}
          </button>
        `;
      }).join('') || '<span class="muted">找不到符合的核心裝備</span>';
    } else {
      // Render Trait Emblems Picker
      const emblems = getEmblemItemsList().filter((it) => {
        if (pf) {
          const tApi = state.emblemTraitMap.get(it.apiName);
          const tr = tApi ? getTrait(tApi) : null;
          const hay = `${it.name} ${it.en_name} ${tr?.name || ''} ${tr?.en_name || ''}`.toLowerCase();
          if (!hay.includes(pf)) return false;
        }
        return true;
      });

      $('emblemPicker').innerHTML = emblems.map((it) => {
        const cnt = state.selectedEmblems[it.apiName] || 0;
        const tApi = state.emblemTraitMap.get(it.apiName);
        const displayName = tApi ? `${labelOf(getTrait(tApi))} 紋章` : labelOf(it);
        return `
          <button class="comp-item-btn ${cnt > 0 ? 'emblem-selected' : ''}"
                  data-emblem-api="${esc(it.apiName)}"
                  data-tip-item="${esc(it.apiName)}"
                  type="button"
                  title="左鍵 +1 / 右鍵 -1">
            <img src="${itemIconUrl(it.apiName)}" alt="${esc(it.name)}" loading="lazy" />
            <span>${esc(displayName)}</span>
            ${cnt > 0 ? `<span class="comp-count-badge">${cnt}</span>` : ''}
          </button>
        `;
      }).join('') || '<span class="muted">找不到符合的特性道具</span>';
    }
  }

  // ==================== RENDER COMPS LIST ====================
  function getFilteredComps() {
    const all = state.bundle?.comps || [];
    const q = state.search.trim().toLowerCase();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];
    const anyLookup = hasAnyLookupFilter();

    const fitCache = new Map();
    const getFit = (c) => {
      if (!fitCache.has(c.id)) fitCache.set(c.id, evaluateCompFit(c));
      return fitCache.get(c.id);
    };

    let list = all.filter((c) => {
      if (state.tier === 'FAV' && !state.favorites.has(c.id)) return false;
      if (state.tier !== 'ALL' && state.tier !== 'FAV' && c.stats?.tier !== state.tier) return false;

      if (state.hideConditional) {
        const isCond = c.isConditional || /HeroAugment/i.test(c.nameString || '') || (c.stats?.pick || 0) < 0.06;
        if (isCond) return false;
      }

      if (state.levelling !== 'ALL') {
        const lv = (c.levelling || '').toLowerCase();
        if (state.levelling === 'Reroll') {
          if (!lv.includes('lvl')) return false;
        } else if (c.levelling !== state.levelling) {
          return false;
        }
      }

      if (state.onlyMatching && anyLookup) {
        if (getFit(c).score <= 0) return false;
      }

      if (terms.length > 0) {
        for (const t of terms) {
          if (!c._searchText?.includes(t)) return false;
        }
      }
      return true;
    });

    const tierRank = { S: 0, A: 1, B: 2, C: 3 };
    list.sort((a, b) => {
      switch (state.sort) {
        case 'avg':
          return (a.stats.avg || 9) - (b.stats.avg || 9);
        case 'top4':
          return (b.stats.top4 || 0) - (a.stats.top4 || 0);
        case 'win':
          return (b.stats.win || 0) - (a.stats.win || 0);
        case 'pick':
          return (b.stats.pick || 0) - (a.stats.pick || 0);
        case 'match': {
          const fa = getFit(a);
          const fb = getFit(b);
          if (fb.score !== fa.score) return fb.score - fa.score;
          return (a.stats.avg || 9) - (b.stats.avg || 9);
        }
        default: {
          const ta = tierRank[a.stats.tier] ?? 9;
          const tb = tierRank[b.stats.tier] ?? 9;
          if (ta !== tb) return ta - tb;
          return (a.stats.avg || 9) - (b.stats.avg || 9);
        }
      }
    });

    return { list, fitCache };
  }

  function renderComps() {
    const { list, fitCache } = getFilteredComps();
    const total = state.bundle?.comps?.length || 0;

    $('resultsCount').textContent = `顯示 ${list.length} / ${total} 套陣容`;

    if (list.length === 0) {
      $('compsList').innerHTML = `<div class="empty-state">找不到符合條件的陣容。<br/>試著清空搜尋關鍵字或放寬篩選條件。</div>`;
      return;
    }

    const html = list.map((comp) => {
      const title = compDisplayTitle(comp);
      const lev = formatLevelling(comp.levelling);
      const isFav = state.favorites.has(comp.id);
      const isExp = state.expandedIds.has(comp.id);
      const fit = fitCache.get(comp.id) || evaluateCompFit(comp);

      // Map unit -> best 3 items from builds
      const unitBuildMap = new Map();
      for (const b of (comp.builds || [])) {
        if (!unitBuildMap.has(b.unit)) {
          unitBuildMap.set(b.unit, b.items || []);
        }
      }
      const starSet = new Set(comp.stars || []);

      // Sort units: carry/itemized first or cost descending for super fast visual scanning
      const sortedUnits = [...(comp.units || [])].sort((a, b) => {
        const hasA = unitBuildMap.has(a) ? 1 : 0;
        const hasB = unitBuildMap.has(b) ? 1 : 0;
        if (hasA !== hasB) return hasB - hasA;
        const costA = getUnit(a).cost || 1;
        const costB = getUnit(b).cost || 1;
        if (costA !== costB) return costB - costA;
        return a.localeCompare(b);
      });

      const unitsHtml = sortedUnits.map((uApi) => {
        const u = getUnit(uApi);
        const items = (unitBuildMap.get(uApi) || []).slice(0, 3);
        const isStar = starSet.has(uApi);
        const costCls = `cost-${Math.min(5, Math.max(1, u.cost || 1))}`;
        return `
          <div class="unit-slot" data-tip-unit="${esc(uApi)}" data-jump-unit="${esc(uApi)}">
            <div class="unit-avatar-wrap ${costCls}">
              ${isStar ? '<span class="unit-stars">★★★</span>' : ''}
              <img src="${champIconUrl(uApi)}" alt="${esc(u.name)}" loading="lazy" />
            </div>
            <div class="unit-items-row">
              ${items.map((iApi) => `
                <img class="mini-item ${fit.matchedItems.has(iApi) ? 'craftable-glow' : ''}"
                     src="${itemIconUrl(iApi)}"
                     alt="${esc(getItem(iApi).name)}"
                     data-tip-item="${esc(iApi)}"
                     loading="lazy" />
              `).join('')}
            </div>
            <span class="unit-name-label">${esc(labelOf(u))}</span>
          </div>
        `;
      }).join('');

      // Traits sorted by matched-first then tier/style descending
      const traitsHtml = [...(comp.traits || [])]
        .map((t) => {
          const tr = getTrait(t.apiName);
          const eff = (tr.effects || [])[Math.max(0, (t.tier || 1) - 1)] || { minUnits: t.tier, style: 1 };
          return {
            apiName: t.apiName,
            tr,
            minUnits: eff.minUnits,
            style: eff.style || 1,
            matched: fit.matchedTraits.has(t.apiName)
          };
        })
        .sort((a, b) => (b.matched ? 1 : 0) - (a.matched ? 1 : 0) || b.style - a.style || b.minUnits - a.minUnits)
        .slice(0, 7)
        .map((t) => `
          <span class="trait-pill trait-style-${t.style} ${t.matched ? 'emblem-glow' : ''}" title="${esc(t.tr.name)} (${esc(t.tr.en_name)})">
            <img src="${traitIconUrl(t.apiName)}" alt="" loading="lazy" />
            <span>${t.minUnits} ${esc(labelOf(t.tr))}</span>
          </span>
        `).join('');

      const s = comp.stats || {};
      const avgStr = Number(s.avg || 0).toFixed(2);
      const top4Str = `${((s.top4 || 0) * 100).toFixed(1)}%`;
      const winStr = `${((s.win || 0) * 100).toFixed(1)}%`;
      const pickStr = Number(s.pick || 0).toFixed(2);
      const isCond = comp.isConditional || /HeroAugment/i.test(comp.nameString || '');

      const coreBadgeHtml = fit.coreMatched > 0
        ? `<span class="tag tag-match">核心裝 ${fit.coreMatched}/${fit.coreTotal}</span>`
        : '';
      const emblemBadgeHtml = fit.emblemMatched > 0
        ? `<span class="tag tag-emblem-match" title="符合特性：${esc(fit.matchedTraitLabels.join('、'))}">特性 ${fit.emblemMatched}/${fit.emblemTotal}${fit.matchedTraitLabels.length ? ` · ${esc(fit.matchedTraitLabels.slice(0, 2).join('/'))}${fit.matchedTraitLabels.length > 2 ? '…' : ''}` : ''}</span>`
        : '';

      return `
        <article class="comp-card ${isExp ? 'expanded' : ''}" data-comp-id="${esc(comp.id)}">
          <div class="comp-summary" data-toggle-comp="${esc(comp.id)}">
            <div class="comp-id-col">
              <div class="tier-badge tier-${esc(s.tier || 'C')}">${esc(s.tier || 'C')}</div>
              <div class="comp-title-wrap">
                <div class="comp-title">${esc(title.primary)}</div>
                ${title.secondary ? `<div class="comp-subtitle">${esc(title.secondary)}</div>` : ''}
                <div class="comp-tags">
                  <span class="tag ${lev.cls}">${esc(lev.label)}</span>
                  ${isCond ? '<span class="tag" title="英雄強化或低選用率情境陣容">情境</span>' : ''}
                  ${emblemBadgeHtml}
                  ${coreBadgeHtml}
                </div>
              </div>
            </div>

            <div class="comp-units-col">
              <div class="units-row">${unitsHtml}</div>
              <div class="traits-row">${traitsHtml}</div>
            </div>

            <div class="comp-stats-col">
              <div class="stat-grid">
                <div class="stat-cell">
                  <span class="stat-val ${avgClass(s.avg)}">${avgStr}</span>
                  <span class="stat-lbl">平均名次</span>
                </div>
                <div class="stat-cell">
                  <span class="stat-val">${top4Str}</span>
                  <span class="stat-lbl">前四率</span>
                </div>
                <div class="stat-cell stat-secondary">
                  <span class="stat-val">${winStr}</span>
                  <span class="stat-lbl">勝率</span>
                </div>
                <div class="stat-cell stat-secondary" title="平均每局出現人數（與 MetaTFT 選用率一致）">
                  <span class="stat-val">${pickStr}</span>
                  <span class="stat-lbl">選用率</span>
                </div>
              </div>
              <div class="card-controls">
                <button class="fav-btn ${isFav ? 'active' : ''}" data-fav-id="${esc(comp.id)}" type="button" title="收藏 / 取消收藏">
                  ${isFav ? '★' : '☆'}
                </button>
                <span class="expand-chevron" aria-hidden="true">▼</span>
              </div>
            </div>
          </div>

          ${isExp ? renderCompDetails(comp, fit.matchedItems) : ''}
        </article>
      `;
    }).join('');

    $('compsList').innerHTML = html;
  }

  function renderCompDetails(comp, craftable) {
    const buildsHtml = (comp.builds || []).map((b) => {
      const u = getUnit(b.unit);
      const delta = Number(b.placeChange || 0);
      const deltaTxt = delta === 0 ? '' : `${delta > 0 ? '+' : ''}${delta.toFixed(2)}`;
      const deltaCls = delta < 0 ? 'avg-great' : (delta > 0 ? 'avg-poor' : 'avg-mid');

      const itemsHtml = (b.items || []).map((iApi) => {
        const it = getItem(iApi);
        const rec = (it.composition || []).map((cApi) => `<img src="${itemIconUrl(cApi)}" alt="" />`).join('');
        return `
          <span class="build-item-pill ${craftable.has(iApi) ? 'craftable-glow' : ''}" data-tip-item="${esc(iApi)}">
            <img class="item-img" src="${itemIconUrl(iApi)}" alt="${esc(it.name)}" loading="lazy" />
            <span>${esc(labelOf(it))}</span>
            ${rec ? `<span class="recipe-mini">${rec}</span>` : ''}
          </span>
        `;
      }).join('');

      return `
        <div class="build-row">
          <div class="build-unit" data-tip-unit="${esc(b.unit)}">
            <img src="${champIconUrl(b.unit)}" alt="${esc(u.name)}" loading="lazy" />
            <span class="build-unit-name">${esc(labelOf(u))}</span>
          </div>
          <div class="build-items-group">${itemsHtml}</div>
          <span class="build-delta ${deltaCls}" title="該三件套對平均名次的影響 (負數越好)">
            Avg ${Number(b.avg || 0).toFixed(2)} ${deltaTxt ? `(${deltaTxt})` : ''}
          </span>
        </div>
      `;
    }).join('') || '<div class="muted">無特定三件套統計</div>';

    const topItemsHtml = (comp.topItems || []).slice(0, 8).map((ti) => {
      const it = getItem(ti.itemName);
      const rec = (it.composition || []).map((cApi) => `<img src="${itemIconUrl(cApi)}" alt="" />`).join('');
      return `
        <div class="top-item-card ${craftable.has(ti.itemName) ? 'craftable-glow' : ''}" data-tip-item="${esc(ti.itemName)}">
          <img class="item-img" src="${itemIconUrl(ti.itemName)}" alt="${esc(it.name)}" loading="lazy" />
          <div class="top-item-info">
            <div class="top-item-name">${esc(labelOf(it))}</div>
            <div class="top-item-meta">
              <span>Avg ${Number(ti.avg || 0).toFixed(2)}</span>
              ${rec ? `<span class="recipe-mini">${rec}</span>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="comp-details">
        <div class="detail-section">
          <h4>核心英雄推薦出裝 (Carry &amp; Tank Builds)</h4>
          <div class="builds-list">${buildsHtml}</div>
        </div>
        <div class="detail-section">
          <h4>陣容最常合成裝備</h4>
          <div class="top-items-grid">${topItemsHtml}</div>
        </div>
        <div class="detail-footer">
          <span class="muted">統計樣本：${Number(comp.stats?.count || 0).toLocaleString()} 場 · 點擊英雄頭像可跳至該英雄完整出裝</span>
          <div class="btn-row" style="margin-top:0">
            <button class="action-btn" data-copy-comp="${esc(comp.id)}" type="button">📋 複製陣容速記</button>
            <a class="action-btn" href="https://www.metatft.com/comps" target="_blank" rel="noopener">↗ 開啟 MetaTFT</a>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== AUGMENTS VIEW ====================
  function getAugmentsFlatList() {
    const tierMap = state.bundle?.augmentTiers?.tiers || {};
    const seen = new Set();
    const list = [];

    for (const tier of ['S', 'A', 'B', 'C', 'D']) {
      for (const api of (tierMap[tier] || [])) {
        if (seen.has(api)) continue;
        seen.add(api);
        const ag = getAugment(api);
        list.push({
          ...ag,
          tier,
          _search: `${ag.name} ${ag.en_name} ${ag.desc} ${api} ${(ag.tags || []).map((t) => AUGMENT_TAG_LABELS[t] || t).join(' ')}`.toLowerCase()
        });
      }
    }

    if (list.length === 0) {
      for (const ag of Object.values(state.bundle?.lookup?.augments || {})) {
        list.push({
          ...ag,
          tier: 'B',
          _search: `${ag.name} ${ag.en_name} ${ag.desc} ${ag.apiName}`.toLowerCase()
        });
      }
    }
    return list;
  }

  function filterAugments(allList) {
    const rawQuery = (state.augSearch || (state.tab === 'augments' ? state.search : '')).trim().toLowerCase();
    const orGroups = rawQuery
      ? rawQuery.split('/').map((s) => s.trim()).filter(Boolean)
      : [];

    const filtered = allList.filter((ag) => {
      if (state.augRarity !== 'ALL' && ag.rarity !== state.augRarity) return false;
      if (state.augTier !== 'ALL' && ag.tier !== state.augTier) return false;
      if (state.augStage !== 'ALL' && !(ag.rounds || []).includes(state.augStage)) return false;
      if (state.augTag !== 'ALL' && !(ag.tags || []).includes(state.augTag)) return false;

      if (orGroups.length > 0) {
        const hitAny = orGroups.some((grp) => {
          const words = grp.split(/\s+/).filter(Boolean);
          return words.every((w) => ag._search.includes(w));
        });
        if (!hitAny) return false;
      }
      return true;
    });

    return { filtered, isMultiCompare: orGroups.length >= 2 };
  }

  function renderAugmentCompareCard(ag) {
    const roundsStr = (ag.rounds || []).length ? ag.rounds.join(' / ') : '全階段';
    const tagsHtml = (ag.tags || []).map((t) => `<span class="aug-tag-pill aug-tag-${esc(t)}">${esc(AUGMENT_TAG_LABELS[t] || t)}</span>`).join('');
    const relatedComps = (ag.associatedTraits || []).length
      ? (state.bundle?.comps || []).filter((c) => (c.traits || []).some((t) => ag.associatedTraits.includes(t.apiName))).slice(0, 4)
      : [];

    return `
      <div class="aug-compare-card">
        <div class="aug-compare-head">
          <div class="tier-badge tier-${esc(ag.tier)}">${esc(ag.tier)}</div>
          <div class="aug-icon-wrap rarity-${esc(ag.rarity || 'Gold')}">
            <img src="${augmentIconUrl(ag.apiName)}" alt="${esc(ag.name)}" />
          </div>
          <div style="min-width:0;flex:1;">
            <div style="font-weight:800;font-size:14px;">${esc(labelOf(ag))}</div>
            <div class="muted" style="margin:0;">${esc(RARITY_LABELS[ag.rarity] || ag.rarity)} · 階段 ${esc(roundsStr)}</div>
          </div>
        </div>
        <div>${tagsHtml}</div>
        <div class="tooltip-desc">${esc(ag.desc || '無詳細說明')}</div>
        ${relatedComps.length ? `
          <div class="related-comps-list" style="margin-top:4px;">
            ${relatedComps.map((c) => `
              <button class="related-comp-chip" data-jump-comp="${esc(c.id)}" type="button">
                <span class="tier-badge tier-${c.stats.tier}" style="width:18px;height:18px;font-size:10px;border-radius:4px;">${c.stats.tier}</span>
                <span>${esc(compDisplayTitle(c).primary)}</span>
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderAugmentsView() {
    if (!state.bundle) return;
    const all = getAugmentsFlatList();
    const { filtered, isMultiCompare } = filterAugments(all);

    const hasFilters = state.augRarity !== 'ALL' || state.augStage !== 'ALL' || state.augTier !== 'ALL' || state.augTag !== 'ALL' || Boolean(state.augSearch.trim());
    $('clearAugFiltersBtn').classList.toggle('hidden', !hasFilters);

    $('augResultsCount').textContent = `顯示 ${filtered.length} / ${all.length} 張強化符文`;
    const author = state.bundle?.augmentTiers?.author || 'MetaTFT';
    $('augMetaInfo').innerHTML = `分級來源：<strong>${esc(author)}</strong> · 多張對比可用 <code>/</code> 分隔（例：<code>貸款/鱗光/分支</code>）`;

    const compareStrip = $('augCompareStrip');
    if (isMultiCompare && filtered.length > 0 && filtered.length <= 9) {
      compareStrip.classList.remove('hidden');
      compareStrip.innerHTML = filtered.map(renderAugmentCompareCard).join('');
    } else if (state.selectedAugment) {
      const sel = all.find((a) => a.apiName === state.selectedAugment);
      if (sel) {
        compareStrip.classList.remove('hidden');
        compareStrip.innerHTML = renderAugmentCompareCard(sel);
      } else {
        compareStrip.classList.add('hidden');
      }
    } else {
      compareStrip.classList.add('hidden');
    }

    const container = $('augContent');
    if (filtered.length === 0) {
      container.innerHTML = '<div class="empty-state">找不到符合條件的強化符文。<br/>試著清空篩選或檢查關鍵字。</div>';
      return;
    }

    if (state.augView === 'tierlist') {
      const rowsHtml = ['S', 'A', 'B', 'C', 'D'].map((tier) => {
        const items = filtered
          .filter((a) => a.tier === tier)
          .sort((a, b) => (RARITY_ORDER[a.rarity] ?? 9) - (RARITY_ORDER[b.rarity] ?? 9));
        if (items.length === 0) return '';
        return `
          <div class="aug-tier-row">
            <div class="aug-tier-label tier-${tier}">
              <div>${tier}</div>
              <span>${items.length}</span>
            </div>
            <div class="aug-tier-items">
              ${items.map((ag) => `
                <button class="aug-card ${state.selectedAugment === ag.apiName ? 'selected' : ''}"
                        data-select-aug="${esc(ag.apiName)}"
                        data-tip-augment="${esc(ag.apiName)}"
                        type="button">
                  <div class="aug-icon-wrap rarity-${esc(ag.rarity || 'Gold')}">
                    <img src="${augmentIconUrl(ag.apiName)}" alt="${esc(ag.name)}" loading="lazy" />
                  </div>
                  <span class="aug-card-name">${esc(labelOf(ag))}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');
      container.innerHTML = `<div class="aug-tier-list">${rowsHtml}</div>`;
    } else {
      const { col, dir } = state.augTableSort;
      const sorted = [...filtered].sort((a, b) => {
        let cmp = 0;
        if (col === 'tier') cmp = (AUG_TIER_ORDER[a.tier] ?? 9) - (AUG_TIER_ORDER[b.tier] ?? 9);
        else if (col === 'name') cmp = labelOf(a).localeCompare(labelOf(b), 'zh-Hant');
        else if (col === 'rarity') cmp = (RARITY_ORDER[a.rarity] ?? 9) - (RARITY_ORDER[b.rarity] ?? 9);
        else if (col === 'stage') cmp = (a.rounds?.[0] || '9').localeCompare(b.rounds?.[0] || '9');
        else if (col === 'type') cmp = (a.tags?.[0] || 'z').localeCompare(b.tags?.[0] || 'z');
        if (cmp !== 0) return cmp * dir;
        return (AUG_TIER_ORDER[a.tier] ?? 9) - (AUG_TIER_ORDER[b.tier] ?? 9);
      });

      const arrow = (c) => (col === c ? (dir > 0 ? ' ▲' : ' ▼') : '');
      container.innerHTML = `
        <div class="aug-table-wrap">
          <table class="aug-table">
            <thead>
              <tr>
                <th data-aug-sort="tier">強度${arrow('tier')}</th>
                <th data-aug-sort="name">強化符文${arrow('name')}</th>
                <th data-aug-sort="rarity">品質${arrow('rarity')}</th>
                <th data-aug-sort="stage">階段${arrow('stage')}</th>
                <th data-aug-sort="type">類型${arrow('type')}</th>
                <th>效果說明</th>
              </tr>
            </thead>
            <tbody>
              ${sorted.map((ag) => `
                <tr data-select-aug="${esc(ag.apiName)}" style="cursor:pointer;">
                  <td><div class="tier-badge tier-${esc(ag.tier)}" style="width:26px;height:26px;font-size:13px;">${esc(ag.tier)}</div></td>
                  <td>
                    <div class="aug-table-name" data-tip-augment="${esc(ag.apiName)}">
                      <div class="aug-icon-wrap rarity-${esc(ag.rarity || 'Gold')}">
                        <img src="${augmentIconUrl(ag.apiName)}" alt="${esc(ag.name)}" loading="lazy" />
                      </div>
                      <div>
                        <div style="font-weight:700;">${esc(labelOf(ag))}</div>
                        ${state.lang === 'zh' && ag.en_name && ag.en_name !== ag.name ? `<div class="muted" style="margin:0;font-size:11px;">${esc(ag.en_name)}</div>` : ''}
                      </div>
                    </div>
                  </td>
                  <td><span class="tag">${esc(RARITY_LABELS[ag.rarity] || ag.rarity)}</span></td>
                  <td style="white-space:nowrap;color:var(--text-muted);font-size:12px;">${esc((ag.rounds || []).join(', ') || '-')}</td>
                  <td style="white-space:nowrap;">${(ag.tags || []).map((t) => `<span class="aug-tag-pill aug-tag-${esc(t)}">${esc(AUGMENT_TAG_LABELS[t] || t)}</span>`).join('')}</td>
                  <td style="font-size:12px;color:#cbd5e1;max-width:420px;">${esc(ag.desc || '-')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }
  }

  function buildAugmentTooltip(api) {
    const ag = getAugment(api);
    const tierMap = state.bundle?.augmentTiers?.tiers || {};
    let tier = '';
    for (const t of ['S', 'A', 'B', 'C', 'D']) {
      if ((tierMap[t] || []).includes(api)) { tier = t; break; }
    }
    const roundsStr = (ag.rounds || []).length ? ag.rounds.join(' / ') : '全階段';
    const tagsStr = (ag.tags || []).map((t) => AUGMENT_TAG_LABELS[t] || t).join(' · ');
    return `
      <div class="tooltip-head">
        <img src="${augmentIconUrl(api)}" alt="" />
        <div>
          <div class="tooltip-title">${tier ? `[${tier}] ` : ''}${esc(ag.name)}</div>
          <div class="tooltip-sub">${esc(ag.en_name || '')} · ${esc(RARITY_LABELS[ag.rarity] || ag.rarity)} · ${esc(roundsStr)}</div>
        </div>
      </div>
      ${tagsStr ? `<div class="tooltip-recipe"><span>類型：${esc(tagsStr)}</span></div>` : ''}
      ${ag.desc ? `<div class="tooltip-desc">${esc(ag.desc)}</div>` : ''}
    `;
  }

  // ==================== ITEMS & UNITS VIEW ====================
  function initItemsViewIfNeeded() {
    if (!state.bundle) return;
    const baseComps = getStandardComponents();
    if (!state.selectedBaseComponent && baseComps.length > 0) {
      state.selectedBaseComponent = baseComps[0];
    }
    if (!state.selectedUnit) {
      const uKeys = Object.keys(state.bundle.unitItems || {});
      if (uKeys.length > 0) {
        // Pick a high-cost popular unit first
        uKeys.sort((a, b) => (getUnit(b).cost || 0) - (getUnit(a).cost || 0) || (state.bundle.unitItems[b].count || 0) - (state.bundle.unitItems[a].count || 0));
        state.selectedUnit = uKeys[0];
      }
    }
  }

  function renderItemsView() {
    if (!state.bundle) return;
    const baseComps = getStandardComponents();

    // Base component buttons
    $('itemBasePicker').innerHTML = baseComps.map((api) => {
      const it = getItem(api);
      return `
        <button class="comp-item-btn ${state.selectedBaseComponent === api ? 'selected' : ''}"
                data-base-comp="${esc(api)}"
                data-tip-item="${esc(api)}"
                type="button">
          <img src="${itemIconUrl(api)}" alt="${esc(it.name)}" />
          <span>${esc(labelOf(it))}</span>
        </button>
      `;
    }).join('');

    // Recipes containing selectedBaseComponent (or matching search)
    const q = state.search.trim().toLowerCase();
    const allCraftables = Object.values(state.bundle.lookup.items || {})
      .filter((it) => it.composition && it.composition.length === 2);

    const filteredRecipes = allCraftables.filter((it) => {
      if (q) {
        const hay = `${it.name} ${it.en_name} ${ITEM_ALIASES[it.apiName] || ''} ${it.desc || ''}`.toLowerCase();
        if (hay.includes(q)) return true;
      }
      if (!q) {
        return it.composition.includes(state.selectedBaseComponent);
      }
      return false;
    });

    $('recipeList').innerHTML = filteredRecipes.map((it) => {
      const [c1, c2] = it.composition;
      const isActive = state.selectedRecipeItem === it.apiName;
      return `
        <div class="recipe-row ${isActive ? 'active' : ''}" data-select-recipe="${esc(it.apiName)}" data-tip-item="${esc(it.apiName)}">
          <img class="main-item" src="${itemIconUrl(it.apiName)}" alt="${esc(it.name)}" loading="lazy" />
          <div class="recipe-info">
            <div class="recipe-name">${esc(labelOf(it))}</div>
            <div class="recipe-desc">${esc((it.desc || '').replace(/\{[^}]+\}/g, '').trim() || `${getItem(c1).name} + ${getItem(c2).name}`)}</div>
          </div>
          <div class="recipe-formula">
            <img src="${itemIconUrl(c1)}" alt="" title="${esc(getItem(c1).name)}" />
            <span>+</span>
            <img src="${itemIconUrl(c2)}" alt="" title="${esc(getItem(c2).name)}" />
          </div>
        </div>
      `;
    }).join('') || '<div class="empty-state">找不到符合的合成裝備</div>';

    // Selected recipe insight box
    const insightBox = $('selectedItemInsight');
    if (state.selectedRecipeItem) {
      const it = getItem(state.selectedRecipeItem);
      const holders = Object.values(state.bundle.unitItems || {})
        .filter((u) => (u.items || []).slice(0, 5).includes(state.selectedRecipeItem))
        .sort((a, b) => (a.items.indexOf(state.selectedRecipeItem)) - (b.items.indexOf(state.selectedRecipeItem)) || b.count - a.count)
        .slice(0, 8);

      const usedInComps = (state.bundle.comps || [])
        .filter((c) => (c.topItems || []).slice(0, 5).some((ti) => ti.itemName === state.selectedRecipeItem))
        .slice(0, 5);

      insightBox.classList.remove('hidden');
      insightBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <img src="${itemIconUrl(it.apiName)}" style="width:28px;height:28px;border-radius:5px;" alt="" />
            <strong>${esc(labelOf(it))} — 最適合的英雄與陣容</strong>
          </div>
          <button class="icon-btn" id="closeInsightBtn" type="button">✕</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
          ${holders.map((h) => {
            const u = getUnit(h.unit);
            return `
              <button class="related-comp-chip" data-pick-unit="${esc(h.unit)}" data-tip-unit="${esc(h.unit)}" type="button">
                <img src="${champIconUrl(h.unit)}" style="width:20px;height:20px;border-radius:4px;" alt="" />
                <span>${esc(labelOf(u))}</span>
              </button>
            `;
          }).join('') || '<span class="muted">無英雄推薦資料</span>'}
        </div>
        <div class="related-comps-list">
          ${usedInComps.map((c) => `
            <button class="related-comp-chip" data-jump-comp="${esc(c.id)}" type="button">
              <span class="tier-badge tier-${c.stats.tier}" style="width:18px;height:18px;font-size:10px;border-radius:4px;">${c.stats.tier}</span>
              <span>${esc(compDisplayTitle(c).primary)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else {
      insightBox.classList.add('hidden');
    }

    // Unit roster grid
    const unitEntries = Object.keys(state.bundle.unitItems || {})
      .map((api) => ({ api, unit: getUnit(api), stat: state.bundle.unitItems[api] }))
      .filter(({ unit, api }) => {
        if (state.selectedCost !== 'ALL') {
          if (state.selectedCost === '5') {
            if ((unit.cost || 0) < 5) return false;
          } else if (String(unit.cost) !== state.selectedCost) {
            return false;
          }
        }
        if (q) {
          const hay = `${unit.name} ${unit.en_name} ${api} ${(unit.traitNames || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.unit.cost || 0) - (a.unit.cost || 0) || (b.stat.count || 0) - (a.stat.count || 0));

    $('unitRosterGrid').innerHTML = unitEntries.map(({ api, unit }) => {
      const costCls = `cost-${Math.min(5, Math.max(1, unit.cost || 1))}`;
      return `
        <button class="roster-unit-btn ${state.selectedUnit === api ? 'active' : ''}"
                data-pick-unit="${esc(api)}"
                data-tip-unit="${esc(api)}"
                type="button">
          <div class="unit-avatar-wrap ${costCls}">
            <img src="${champIconUrl(api)}" alt="${esc(unit.name)}" loading="lazy" />
          </div>
          <span>${esc(labelOf(unit))}</span>
        </button>
      `;
    }).join('') || '<div class="muted" style="padding:10px;">找不到符合的英雄</div>';

    renderUnitDetailCard();
  }

  function renderUnitDetailCard() {
    const box = $('unitDetailCard');
    const api = state.selectedUnit;
    if (!api || !state.bundle) {
      box.innerHTML = '<div class="muted">請從上方點選任一英雄查看推薦出裝。</div>';
      return;
    }
    const u = getUnit(api);
    const stat = state.bundle.unitItems?.[api];
    const items = stat?.items || [];
    const costCls = `cost-${Math.min(5, Math.max(1, u.cost || 1))}`;

    const relatedComps = (state.bundle.comps || [])
      .filter((c) => (c.units || []).includes(api))
      .slice(0, 6);

    box.innerHTML = `
      <div class="unit-detail-head">
        <div class="unit-avatar-wrap ${costCls}">
          <img src="${champIconUrl(api)}" alt="${esc(u.name)}" />
        </div>
        <div>
          <div style="font-size:15px;font-weight:800;">${esc(labelOf(u))} <span class="muted" style="font-weight:600;">${u.cost}費</span></div>
          <div class="muted" style="margin:2px 0 0;">
            ${(u.traits || []).map((tApi) => esc(labelOf(getTrait(tApi)))).join(' · ')}
            ${stat ? ` · 全域平均名次 <strong class="${avgClass(stat.avg)}">${Number(stat.avg).toFixed(2)}</strong>` : ''}
          </div>
        </div>
      </div>

      <div class="filter-label" style="margin-bottom:6px;">Meta 推薦裝備排行 (Top BiS)</div>
      <div class="bis-grid">
        ${items.slice(0, 8).map((iApi, idx) => {
          const it = getItem(iApi);
          const rec = (it.composition || []).map((cApi) => `<img src="${itemIconUrl(cApi)}" alt="" />`).join('');
          return `
            <div class="top-item-card" data-tip-item="${esc(iApi)}">
              <img class="item-img" src="${itemIconUrl(iApi)}" alt="${esc(it.name)}" loading="lazy" />
              <div class="top-item-info">
                <div class="top-item-name">#${idx + 1} ${esc(labelOf(it))}</div>
                <div class="top-item-meta">${rec ? `<span class="recipe-mini">${rec}</span>` : '<span>特殊/紋章</span>'}</div>
              </div>
            </div>
          `;
        }).join('') || '<div class="muted">暫無出裝統計</div>'}
      </div>

      <div class="filter-label" style="margin-bottom:6px;">包含此英雄的 Meta 陣容 (${relatedComps.length})</div>
      <div class="related-comps-list">
        ${relatedComps.map((c) => `
          <button class="related-comp-chip" data-jump-comp="${esc(c.id)}" type="button">
            <span class="tier-badge tier-${c.stats.tier}" style="width:18px;height:18px;font-size:10px;border-radius:4px;">${c.stats.tier}</span>
            <span>${esc(compDisplayTitle(c).primary)}</span>
            <span class="${avgClass(c.stats.avg)}" style="font-weight:700;">${Number(c.stats.avg).toFixed(2)}</span>
          </button>
        `).join('') || '<span class="muted">目前主流陣容中較少出場</span>'}
      </div>
    `;
  }

  // ==================== TOOLTIP ENGINE ====================
  const tooltipEl = $('tooltip');

  function showTooltip(html, clientX, clientY) {
    tooltipEl.innerHTML = html;
    tooltipEl.classList.remove('hidden');
    positionTooltip(clientX, clientY);
  }

  function positionTooltip(clientX, clientY) {
    if (tooltipEl.classList.contains('hidden')) return;
    const pad = 14;
    const rect = tooltipEl.getBoundingClientRect();
    let x = clientX + pad;
    let y = clientY + pad;
    if (x + rect.width > window.innerWidth - 8) x = clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 8) y = clientY - rect.height - pad;
    tooltipEl.style.left = `${Math.max(8, x)}px`;
    tooltipEl.style.top = `${Math.max(8, y)}px`;
  }

  function hideTooltip() {
    tooltipEl.classList.add('hidden');
  }

  function buildItemTooltip(api) {
    const it = getItem(api);
    let recipeHtml = '';
    if (it.composition && it.composition.length === 2) {
      const c1 = getItem(it.composition[0]);
      const c2 = getItem(it.composition[1]);
      recipeHtml = `
        <div class="tooltip-recipe">
          <img src="${itemIconUrl(c1.apiName)}" alt="" />
          <span>${esc(c1.name)}</span>
          <span>+</span>
          <img src="${itemIconUrl(c2.apiName)}" alt="" />
          <span>${esc(c2.name)}</span>
        </div>
      `;
    }
    const cleanDesc = (it.desc || '').replace(/\{[^}]+\}/g, '').trim();
    return `
      <div class="tooltip-head">
        <img src="${itemIconUrl(api)}" alt="" />
        <div>
          <div class="tooltip-title">${esc(it.name)}</div>
          ${it.en_name && it.en_name !== it.name ? `<div class="tooltip-sub">${esc(it.en_name)}</div>` : ''}
        </div>
      </div>
      ${recipeHtml}
      ${cleanDesc ? `<div class="tooltip-desc">${esc(cleanDesc)}</div>` : ''}
    `;
  }

  function buildUnitTooltip(api) {
    const u = getUnit(api);
    const stat = state.bundle?.unitItems?.[api];
    const top3 = (stat?.items || []).slice(0, 3);
    const traitsStr = (u.traits || []).map((t) => labelOf(getTrait(t))).join(' / ');
    return `
      <div class="tooltip-head">
        <img src="${champIconUrl(api)}" alt="" />
        <div>
          <div class="tooltip-title">${esc(u.name)} (${u.cost}費)</div>
          <div class="tooltip-sub">${esc(u.en_name || '')}${traitsStr ? ` · ${esc(traitsStr)}` : ''}</div>
        </div>
      </div>
      ${top3.length > 0 ? `
        <div class="tooltip-recipe">
          <span>推薦：</span>
          ${top3.map((iApi) => `<img src="${itemIconUrl(iApi)}" alt="" title="${esc(getItem(iApi).name)}" />`).join('')}
        </div>
      ` : ''}
      <div class="tooltip-desc">點擊頭像可查看完整推薦出裝</div>
    `;
  }

  // ==================== COPY & MODAL ====================
  function copyCompSummary(compId) {
    const comp = (state.bundle?.comps || []).find((c) => c.id === compId);
    if (!comp) return;
    const title = compDisplayTitle(comp).primary;
    const units = (comp.units || []).map((u) => getUnit(u).name).join('、');
    const builds = (comp.builds || []).slice(0, 3).map((b) => {
      const uName = getUnit(b.unit).name;
      const its = (b.items || []).map((i) => getItem(i).name).join(' + ');
      return `  - ${uName}：${its}`;
    }).join('\n');
    const text = `[${comp.stats.tier}] ${title} (${comp.levelling} | Avg ${comp.stats.avg})\n陣容：${units}\n核心出裝：\n${builds}`;
    navigator.clipboard?.writeText(text).then(() => {
      showToast('已複製陣容與出裝速記到剪貼簿！');
    }).catch(() => {
      showToast('無法自動複製，請確認瀏覽器剪貼簿權限');
    });
  }

  function openDataModal() {
    const meta = state.bundle?.meta || {};
    $('modalStatusBox').innerHTML = `
      <div><strong>App 版本：</strong>${esc(APP_VERSION)}</div>
      <div><strong>目前來源：</strong>${esc(meta.source || '-')}</div>
      <div><strong>版本 / Set：</strong>${esc(meta.tftSet || '-')}</div>
      <div><strong>統計段位：</strong>${esc(meta.rank || '-')}</div>
      <div><strong>陣容數量：</strong>${esc(meta.compCount || state.bundle?.comps?.length || 0)} 套</div>
      <div><strong>更新時間：</strong>${meta.fetchedAt ? new Date(meta.fetchedAt).toLocaleString('zh-TW') : '-'}</div>
      <div><strong>統計場次：</strong>${Number(meta.totalGames || 0).toLocaleString()}</div>
    `;
    $('revertLiveBtn').classList.toggle('hidden', meta.source !== 'imported');
    $('importError').classList.add('hidden');
    $('dataModal').classList.remove('hidden');
  }

  async function submitImportJson() {
    const raw = $('importTextarea').value.trim();
    const errEl = $('importError');
    errEl.classList.add('hidden');
    if (!raw) {
      errEl.textContent = '請先貼上 JSON 或選擇 JSON 檔案。';
      errEl.classList.remove('hidden');
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      errEl.textContent = `JSON 語法錯誤：${e.message}`;
      errEl.classList.remove('hidden');
      return;
    }

    if (isLocalhostHost()) {
      try {
        const resp = await fetch('./api/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: raw
        });
        if (resp.ok) {
          const normalized = await resp.json();
          localStorage.removeItem(STORAGE_IMPORTED);
          state.bundle = normalized;
          buildEmblemTraitMap();
          buildSearchIndex();
          updateHeaderMeta();
          renderLookupPickers();
          renderComps();
          if (state.tab === 'items') renderItemsView();
          if (state.tab === 'augments') renderAugmentsView();
          $('dataModal').classList.add('hidden');
          $('importTextarea').value = '';
          showToast(`已成功匯入 ${normalized.comps?.length || 0} 套陣容！`);
          return;
        }
      } catch {}
    }

    // Pure browser / GitHub Pages mode: handle both normalized backups and raw MetaTFT comps_data
    try {
      let normalized = null;
      if (parsed.comps && parsed.lookup) {
        parsed.meta = parsed.meta || {};
        parsed.meta.source = 'imported';
        parsed.meta.fetchedAt = new Date().toISOString();
        normalized = parsed;
      } else if (parsed.results?.data?.cluster_details) {
        const tftSet = parsed.results.data.tft_set || 'TFTSet19';
        let lookup = state.bundle?.lookup;
        try { lookup = await fetchDirectLookup(tftSet, false); } catch {}
        normalized = normalizeDirectPayload(parsed, null, null, null, lookup || { units: {}, items: {}, traits: {}, augments: {}, components: [] }, 'imported', '手動匯入 (MetaTFT JSON)', 2);
      } else {
        throw new Error('JSON 格式不符：請匯入 TFT Quick Comps 備份檔，或 MetaTFT comps_data 原始 JSON。');
      }

      localStorage.setItem(STORAGE_IMPORTED, JSON.stringify(normalized));
      state.bundle = normalized;
      buildEmblemTraitMap();
      buildSearchIndex();
      updateHeaderMeta();
      renderLookupPickers();
      renderComps();
      if (state.tab === 'items') renderItemsView();
      if (state.tab === 'augments') renderAugmentsView();
      $('dataModal').classList.add('hidden');
      $('importTextarea').value = '';
      showToast(`已成功匯入 ${normalized.comps?.length || 0} 套陣容！`);
    } catch (e) {
      errEl.textContent = `匯入失敗：${e.message}`;
      errEl.classList.remove('hidden');
    }
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        $('compsView').classList.toggle('hidden', state.tab !== 'comps');
        $('augmentsView').classList.toggle('hidden', state.tab !== 'augments');
        $('itemsView').classList.toggle('hidden', state.tab !== 'items');
        if (state.tab === 'items') renderItemsView();
        if (state.tab === 'augments') renderAugmentsView();
      });
    });

    // Search
    const searchInput = $('searchInput');
    const clearSearchBtn = $('clearSearchBtn');
    searchInput.addEventListener('input', () => {
      state.search = searchInput.value;
      clearSearchBtn.classList.toggle('hidden', !state.search);
      if (state.tab === 'comps') renderComps();
      else if (state.tab === 'augments') renderAugmentsView();
      else renderItemsView();
    });
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.search = '';
      clearSearchBtn.classList.add('hidden');
      if (state.tab === 'comps') renderComps();
      else if (state.tab === 'augments') renderAugmentsView();
      else renderItemsView();
      searchInput.focus();
    });

    // Keyboard shortcuts: '/' focuses search, 'Esc' clears or closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      } else if (e.key === 'Escape') {
        if (!$('dataModal').classList.contains('hidden')) {
          $('dataModal').classList.add('hidden');
        } else if (state.search) {
          clearSearchBtn.click();
        }
      }
    });

    // Rank, Days, Language, Sort & Conditional toggle
    function setRankElo(newRank) {
      if (!RANK_CONFIG[newRank]) return;
      state.rank = newRank;
      $('rankSelect').value = newRank;
      document.querySelectorAll('[data-elo]').forEach((b) => b.classList.toggle('active', b.dataset.elo === newRank));
      savePrefs();
      loadBundle({ force: false });
    }

    $('rankSelect').addEventListener('change', (e) => {
      setRankElo(e.target.value);
    });

    document.querySelectorAll('[data-elo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setRankElo(btn.dataset.elo);
      });
    });

    $('daysSelect').addEventListener('change', (e) => {
      state.days = Number(e.target.value) || 3;
      savePrefs();
      loadBundle({ force: false });
    });

    $('conditionalToggleBtn').addEventListener('click', () => {
      state.hideConditional = !state.hideConditional;
      $('conditionalToggleBtn').classList.toggle('active', state.hideConditional);
      savePrefs();
      renderComps();
    });

    $('langSelect').addEventListener('change', (e) => {
      state.lang = e.target.value;
      savePrefs();
      renderLookupPickers();
      renderComps();
      if (state.tab === 'items') renderItemsView();
      if (state.tab === 'augments') renderAugmentsView();
    });

    $('sortSelect').addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderComps();
    });

    $('compactToggleBtn').addEventListener('click', () => {
      state.compact = !state.compact;
      document.body.classList.toggle('compact-mode', state.compact);
      $('compactToggleBtn').classList.toggle('active', state.compact);
      savePrefs();
    });

    $('refreshBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_IMPORTED);
      loadBundle({ force: true });
    });

    // Tier & Levelling chips
    document.querySelectorAll('[data-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tier = btn.dataset.tier;
        document.querySelectorAll('[data-tier]').forEach((b) => b.classList.toggle('active', b === btn));
        renderComps();
      });
    });

    document.querySelectorAll('[data-lev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.levelling = btn.dataset.lev;
        document.querySelectorAll('[data-lev]').forEach((b) => b.classList.toggle('active', b === btn));
        renderComps();
      });
    });

    // Lookup mode tabs (Core Items vs Trait Emblems)
    document.querySelectorAll('[data-lookup-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lookupMode = btn.dataset.lookupMode;
        document.querySelectorAll('[data-lookup-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        renderLookupPickers();
      });
    });

    // Core item category chips
    document.querySelectorAll('[data-core-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.coreCategory = btn.dataset.coreCat;
        document.querySelectorAll('[data-core-cat]').forEach((b) => b.classList.toggle('active', b === btn));
        renderLookupPickers();
      });
    });

    // Mini filter inside picker
    $('pickerFilterInput').addEventListener('input', (e) => {
      state.pickerFilter = e.target.value;
      renderLookupPickers();
    });

    // Core Item Picker (click toggles ON/OFF)
    $('coreItemPicker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-core-api]');
      if (!btn) return;
      const hadBefore = hasAnyLookupFilter();
      const api = btn.dataset.coreApi;
      if (state.selectedCoreItems.has(api)) state.selectedCoreItems.delete(api);
      else state.selectedCoreItems.add(api);
      syncAutoMatchSort(hadBefore);
      renderLookupPickers();
      renderComps();
    });

    // Trait Emblem Picker (left-click +1 up to 3, right-click -1)
    $('emblemPicker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-emblem-api]');
      if (!btn) return;
      const hadBefore = hasAnyLookupFilter();
      const api = btn.dataset.emblemApi;
      const cur = state.selectedEmblems[api] || 0;
      if (cur >= 3) delete state.selectedEmblems[api];
      else state.selectedEmblems[api] = cur + 1;
      syncAutoMatchSort(hadBefore);
      renderLookupPickers();
      renderComps();
    });

    $('emblemPicker').addEventListener('contextmenu', (e) => {
      const btn = e.target.closest('[data-emblem-api]');
      if (!btn) return;
      e.preventDefault();
      const hadBefore = hasAnyLookupFilter();
      const api = btn.dataset.emblemApi;
      const cur = state.selectedEmblems[api] || 0;
      if (cur > 1) state.selectedEmblems[api] = cur - 1;
      else delete state.selectedEmblems[api];
      syncAutoMatchSort(hadBefore);
      renderLookupPickers();
      renderComps();
    });

    // Remove directly from Selected Tray
    $('selectedTrayChips').addEventListener('click', (e) => {
      const coreBtn = e.target.closest('[data-remove-core]');
      if (coreBtn) {
        const hadBefore = hasAnyLookupFilter();
        state.selectedCoreItems.delete(coreBtn.dataset.removeCore);
        syncAutoMatchSort(hadBefore);
        renderLookupPickers();
        renderComps();
        return;
      }
      const embBtn = e.target.closest('[data-remove-emblem]');
      if (embBtn) {
        const hadBefore = hasAnyLookupFilter();
        delete state.selectedEmblems[embBtn.dataset.removeEmblem];
        syncAutoMatchSort(hadBefore);
        renderLookupPickers();
        renderComps();
      }
    });

    $('onlyMatchingComps').addEventListener('change', (e) => {
      state.onlyMatching = e.target.checked;
      renderComps();
    });

    $('clearLookupBtn').addEventListener('click', () => {
      const hadBefore = hasAnyLookupFilter();
      state.selectedCoreItems.clear();
      state.selectedEmblems = {};
      state.onlyMatching = false;
      $('onlyMatchingComps').checked = false;
      syncAutoMatchSort(hadBefore);
      renderLookupPickers();
      renderComps();
    });

    // Comps list delegation
    $('compsList').addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-fav-id]');
      if (favBtn) {
        e.stopPropagation();
        const id = favBtn.dataset.favId;
        if (state.favorites.has(id)) state.favorites.delete(id);
        else state.favorites.add(id);
        savePrefs();
        renderComps();
        return;
      }

      const copyBtn = e.target.closest('[data-copy-comp]');
      if (copyBtn) {
        e.stopPropagation();
        copyCompSummary(copyBtn.dataset.copyComp);
        return;
      }

      const jumpUnit = e.target.closest('[data-jump-unit]');
      if (jumpUnit && e.target.closest('.unit-avatar-wrap')) {
        e.stopPropagation();
        hideTooltip();
        state.selectedUnit = jumpUnit.dataset.jumpUnit;
        state.selectedCost = 'ALL';
        document.querySelectorAll('#costTabs [data-cost]').forEach((b) => b.classList.toggle('active', b.dataset.cost === 'ALL'));
        document.querySelector('.tab-btn[data-tab="items"]').click();
        return;
      }

      const toggle = e.target.closest('[data-toggle-comp]');
      if (toggle) {
        const id = toggle.dataset.toggleComp;
        if (state.expandedIds.has(id)) state.expandedIds.delete(id);
        else state.expandedIds.add(id);
        renderComps();
      }
    });

    // Items view delegation
    $('itemBasePicker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-base-comp]');
      if (!btn) return;
      state.selectedBaseComponent = btn.dataset.baseComp;
      renderItemsView();
    });

    $('recipeList').addEventListener('click', (e) => {
      const row = e.target.closest('[data-select-recipe]');
      if (!row) return;
      const api = row.dataset.selectRecipe;
      state.selectedRecipeItem = state.selectedRecipeItem === api ? '' : api;
      renderItemsView();
    });

    $('itemsView').addEventListener('click', (e) => {
      if (e.target.id === 'closeInsightBtn') {
        state.selectedRecipeItem = '';
        renderItemsView();
        return;
      }
      const pickUnit = e.target.closest('[data-pick-unit]');
      if (pickUnit) {
        state.selectedUnit = pickUnit.dataset.pickUnit;
        renderItemsView();
        return;
      }
      const jumpComp = e.target.closest('[data-jump-comp]');
      if (jumpComp) {
        const id = jumpComp.dataset.jumpComp;
        state.expandedIds.add(id);
        state.search = '';
        $('searchInput').value = '';
        $('clearSearchBtn').classList.add('hidden');
        state.tier = 'ALL';
        state.levelling = 'ALL';
        document.querySelectorAll('[data-tier]').forEach((b) => b.classList.toggle('active', b.dataset.tier === 'ALL'));
        document.querySelectorAll('[data-lev]').forEach((b) => b.classList.toggle('active', b.dataset.lev === 'ALL'));
        document.querySelector('.tab-btn[data-tab="comps"]').click();
        renderComps();
        setTimeout(() => {
          const el = document.querySelector(`.comp-card[data-comp-id="${CSS.escape(id)}"]`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);
      }
    });

    $('costTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cost]');
      if (!btn) return;
      state.selectedCost = btn.dataset.cost;
      document.querySelectorAll('#costTabs [data-cost]').forEach((b) => b.classList.toggle('active', b === btn));
      renderItemsView();
    });

    // Augments view controls
    document.querySelectorAll('[data-aug-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.augView = btn.dataset.augView;
        document.querySelectorAll('[data-aug-view]').forEach((b) => b.classList.toggle('active', b === btn));
        renderAugmentsView();
      });
    });

    document.querySelectorAll('[data-aug-rarity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.augRarity = btn.dataset.augRarity;
        document.querySelectorAll('[data-aug-rarity]').forEach((b) => b.classList.toggle('active', b === btn));
        renderAugmentsView();
      });
    });

    document.querySelectorAll('[data-aug-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.augStage = btn.dataset.augStage;
        document.querySelectorAll('[data-aug-stage]').forEach((b) => b.classList.toggle('active', b === btn));
        renderAugmentsView();
      });
    });

    document.querySelectorAll('[data-aug-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.augTier = btn.dataset.augTier;
        document.querySelectorAll('[data-aug-tier]').forEach((b) => b.classList.toggle('active', b === btn));
        renderAugmentsView();
      });
    });

    document.querySelectorAll('[data-aug-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.augTag = btn.dataset.augTag;
        document.querySelectorAll('[data-aug-tag]').forEach((b) => b.classList.toggle('active', b === btn));
        renderAugmentsView();
      });
    });

    $('augSearchInput').addEventListener('input', (e) => {
      state.augSearch = e.target.value;
      renderAugmentsView();
    });

    $('clearAugFiltersBtn').addEventListener('click', () => {
      state.augRarity = 'ALL';
      state.augStage = 'ALL';
      state.augTier = 'ALL';
      state.augTag = 'ALL';
      state.augSearch = '';
      state.selectedAugment = '';
      $('augSearchInput').value = '';
      document.querySelectorAll('[data-aug-rarity]').forEach((b) => b.classList.toggle('active', b.dataset.augRarity === 'ALL'));
      document.querySelectorAll('[data-aug-stage]').forEach((b) => b.classList.toggle('active', b.dataset.augStage === 'ALL'));
      document.querySelectorAll('[data-aug-tier]').forEach((b) => b.classList.toggle('active', b.dataset.augTier === 'ALL'));
      document.querySelectorAll('[data-aug-tag]').forEach((b) => b.classList.toggle('active', b.dataset.augTag === 'ALL'));
      renderAugmentsView();
    });

    $('augmentsView').addEventListener('click', (e) => {
      const sortTh = e.target.closest('[data-aug-sort]');
      if (sortTh) {
        const col = sortTh.dataset.augSort;
        if (state.augTableSort.col === col) state.augTableSort.dir *= -1;
        else state.augTableSort = { col, dir: 1 };
        renderAugmentsView();
        return;
      }

      const jumpComp = e.target.closest('[data-jump-comp]');
      if (jumpComp) {
        const id = jumpComp.dataset.jumpComp;
        state.expandedIds.add(id);
        state.search = '';
        $('searchInput').value = '';
        $('clearSearchBtn').classList.add('hidden');
        state.tier = 'ALL';
        state.levelling = 'ALL';
        document.querySelectorAll('[data-tier]').forEach((b) => b.classList.toggle('active', b.dataset.tier === 'ALL'));
        document.querySelectorAll('[data-lev]').forEach((b) => b.classList.toggle('active', b.dataset.lev === 'ALL'));
        document.querySelector('.tab-btn[data-tab="comps"]').click();
        renderComps();
        setTimeout(() => {
          const el = document.querySelector(`.comp-card[data-comp-id="${CSS.escape(id)}"]`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 40);
        return;
      }

      const selAug = e.target.closest('[data-select-aug]');
      if (selAug) {
        const api = selAug.dataset.selectAug;
        state.selectedAugment = state.selectedAugment === api ? '' : api;
        renderAugmentsView();
      }
    });

    // Global tooltip hover
    document.addEventListener('mouseover', (e) => {
      const itemEl = e.target.closest('[data-tip-item]');
      if (itemEl) {
        showTooltip(buildItemTooltip(itemEl.dataset.tipItem), e.clientX, e.clientY);
        return;
      }
      const augEl = e.target.closest('[data-tip-augment]');
      if (augEl) {
        showTooltip(buildAugmentTooltip(augEl.dataset.tipAugment), e.clientX, e.clientY);
        return;
      }
      const unitEl = e.target.closest('[data-tip-unit]');
      if (unitEl) {
        showTooltip(buildUnitTooltip(unitEl.dataset.tipUnit), e.clientX, e.clientY);
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (!tooltipEl.classList.contains('hidden')) {
        positionTooltip(e.clientX, e.clientY);
      }
    });

    document.addEventListener('mouseout', (e) => {
      const from = e.target.closest('[data-tip-item], [data-tip-unit], [data-tip-augment]');
      if (!from) return;
      const to = e.relatedTarget?.closest?.('[data-tip-item], [data-tip-unit], [data-tip-augment]');
      if (from !== to) hideTooltip();
    });

    // Modal controls
    $('dataModalBtn').addEventListener('click', openDataModal);
    $('closeModalBtn').addEventListener('click', () => $('dataModal').classList.add('hidden'));
    $('dataModal').addEventListener('click', (e) => {
      if (e.target === $('dataModal')) $('dataModal').classList.add('hidden');
    });

    $('exportJsonBtn').addEventListener('click', () => {
      if (!state.bundle) return;
      const blob = new Blob([JSON.stringify(state.bundle)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tft-quick-comps-${state.bundle.meta?.tftSet || 'backup'}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已下載 JSON 備份檔！');
    });

    $('importFileInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        $('importTextarea').value = String(reader.result || '');
      };
      reader.readAsText(file, 'utf-8');
    });

    $('importSubmitBtn').addEventListener('click', submitImportJson);

    $('revertLiveBtn').addEventListener('click', async () => {
      localStorage.removeItem(STORAGE_IMPORTED);
      if (isLocalhostHost()) {
        try { await fetch('./api/import', { method: 'DELETE' }); } catch {}
      }
      $('dataModal').classList.add('hidden');
      loadBundle({ force: true });
    });

    // PWA install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
      $('installPwaBtn').classList.remove('hidden');
    });

    $('installPwaBtn').addEventListener('click', async () => {
      if (!state.deferredPrompt) return;
      state.deferredPrompt.prompt();
      await state.deferredPrompt.userChoice;
      state.deferredPrompt = null;
      $('installPwaBtn').classList.add('hidden');
    });
  }

  // Register Service Worker for PWA (relative path works on GitHub Pages subpaths too)
  if ('serviceWorker' in navigator) {
    let swReloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloading) return;
      swReloading = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    });
  }

  // Boot
  const verEl = $('appVersionBadge');
  if (verEl) verEl.textContent = APP_VERSION;
  loadPrefs();
  bindEvents();
  loadBundle({ force: false });
})();
