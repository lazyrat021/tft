import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('public/data');
const RANKS = {
  platinum:   { query: 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER,PLATINUM', label: '白金+ (Platinum+)' },
  emerald:    { query: 'CHALLENGER,DIAMOND,EMERALD,GRANDMASTER,MASTER', label: '翡翠+ (Emerald+)' },
  diamond:    { query: 'CHALLENGER,DIAMOND,GRANDMASTER,MASTER', label: '鑽石+ (Diamond+)' },
  master:     { query: 'CHALLENGER,GRANDMASTER,MASTER', label: '大師+ (Master+)' },
  challenger: { query: 'CHALLENGER', label: '菁英 (Challenger)' },
  all:        { query: 'BRONZE,CHALLENGER,DIAMOND,EMERALD,GOLD,GRANDMASTER,IRON,MASTER,PLATINUM,SILVER', label: '全段位 (All)' }
};

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'TFTQuickComps-GHA/1.0', Accept: 'application/json' }
  });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

function compactLookup(raw, safeSet) {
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

function normalizePayload(compsRaw, statsRaw, unitItemsRaw, augTiersRaw, lookup, rankLabel) {
  const dataNode = compsRaw?.results?.data || {};
  const tftSet = dataNode.tft_set || compsRaw?.tft_set || 'TFTSet19';

  const statsMap = new Map();
  let totalGames = 0;
  for (const row of (statsRaw?.results || [])) {
    if (!row.cluster) {
      if (Array.isArray(row.places) && row.places.length > 0) totalGames = Number(row.places[0]) || 0;
      continue;
    }
    statsMap.set(String(row.cluster), row);
  }
  if (totalGames <= 0) totalGames = Number(compsRaw?.results?.games) || 100000;

  const comps = [];
  for (const c of Object.values(dataNode.cluster_details || {})) {
    const cid = String(c.Cluster);
    const units = c.units_string ? c.units_string.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const unitSet = new Set(units);

    const traits = [];
    for (const rawT of (c.traits_string || '').split(',').map((s) => s.trim()).filter(Boolean)) {
      const idx = rawT.lastIndexOf('_');
      if (idx > 0) traits.push({ apiName: rawT.slice(0, idx), tier: parseInt(rawT.slice(idx + 1), 10) || 1 });
      else traits.push({ apiName: rawT, tier: 1 });
    }

    const stars = (c.stars || []).filter((s) => unitSet.has(s));

    let count = 0, avg = 4.5, top4 = 0.5, win = 0.125, pick = 0.01;
    const st = statsMap.get(cid);
    if (st && Array.isArray(st.places) && st.places.length >= 8) {
      let sumCount = 0, weighted = 0;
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
      pick = Math.round(((count / totalGames) * 8) * 10000) / 10000;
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
  for (const [k, uVal] of Object.entries(unitItemsRaw?.units || {})) {
    unitItems[k] = {
      unit: k,
      avg: uVal.avg != null ? Math.round(Number(uVal.avg) * 100) / 100 : 4.5,
      pick: uVal.pick != null ? Math.round(Number(uVal.pick) * 10000) / 10000 : 0,
      count: Number(uVal.count) || 0,
      items: (uVal.items || []).slice(0, 10).map((x) => x.itemName)
    };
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
      source: 'cached',
      warning: '',
      tftSet,
      rank: rankLabel,
      days: 3,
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

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  try {
    console.log('Fetching live MetaTFT data for GitHub Pages static snapshots...');
    const [compsRaw, unitItemsRaw, augTiersRaw] = await Promise.all([
      fetchJson('https://api-hc.metatft.com/tft-comps-api/comps_data'),
      fetchJson('https://api-hc.metatft.com/tft-comps-api/unit_items_processed').catch(() => null),
      fetchJson('https://api-hc.metatft.com/tft-stat-api/augments_tiers').catch(() => null)
    ]);

    const tftSet = compsRaw?.results?.data?.tft_set || 'TFTSet19';
    const safeSet = tftSet.replace(/[^A-Za-z0-9_]/g, '') || 'TFTSet19';
    const lookupRaw = await fetchJson(`https://data.metatft.com/lookups/${safeSet}_latest_zh_tw.json`);
    const lookup = compactLookup(lookupRaw, safeSet);

    for (const [key, cfg] of Object.entries(RANKS)) {
      const statsUrl = `https://api-hc.metatft.com/tft-comps-api/comps_stats?queue=1100&patch=current&days=3&rank=${encodeURIComponent(cfg.query)}&permit_filter_adjustment=true`;
      const statsRaw = await fetchJson(statsUrl).catch(() => null);
      const bundle = normalizePayload(compsRaw, statsRaw, unitItemsRaw, augTiersRaw, lookup, cfg.label);
      const outPath = path.join(OUT_DIR, `bundle-${key}.json`);
      await fs.writeFile(outPath, JSON.stringify(bundle), 'utf8');
      if (key === 'platinum') {
        await fs.writeFile(path.join(OUT_DIR, 'fallback-bundle.json'), JSON.stringify(bundle), 'utf8');
      }
      console.log(`  Wrote ${path.basename(outPath)} (${bundle.comps.length} comps)`);
    }
    console.log('Done updating static snapshots.');
  } catch (err) {
    console.warn('Warning: Live snapshot refresh failed, keeping existing fallback-bundle.json:', err.message);
  }
}

main();
